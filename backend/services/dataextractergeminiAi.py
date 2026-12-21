import os
import logging
from pathlib import Path
from google import genai
from google.genai import types, errors
from tenacity import (
    retry,
    retry_if_exception_type,
    wait_exponential,
    stop_after_attempt,
    before_sleep_log,
)

logger = logging.getLogger(__name__)

_client = None

def _model_id(value):
    """Accept either an API model ID or a full `models/{id}` resource name."""
    return value.removeprefix("models/").strip()


PRIMARY_MODEL = _model_id(os.environ.get("GEMINI_MODEL", "gemini-3.8-flash"))
FALLBACK_MODEL = _model_id(os.environ.get("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite"))

MIME_TYPES = {
    "pdf": "application/pdf",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "webp": "image/webp",
    "tiff": "image/tiff",
    "bmp": "image/bmp",
}


PROMPT_FILE = Path(__file__).resolve().parents[1] / "prompts" / "geminipromptextraction.txt"

if not PROMPT_FILE.is_file():
    raise FileNotFoundError(
        f"Prompt file not found: {PROMPT_FILE}"
    )

PROMPT = PROMPT_FILE.read_text(encoding="utf-8").strip()


@retry(
    # only retry on 5xx (e.g. 503 overload)
    retry=retry_if_exception_type(errors.ServerError),
    wait=wait_exponential(multiplier=2, min=4, max=60),
    stop=stop_after_attempt(4),
    before_sleep=before_sleep_log(logger, logging.WARNING),
    reraise=True,
)
def _call_gemini(model: str, contents, config):
    global _client
    if _client is None:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured for the Functions host")
        _client = genai.Client(api_key=api_key)
    return _client.models.generate_content(model=model, contents=contents, config=config)


def extract_document(file_bytes: bytes, blob_name: str) -> str:
    extension = blob_name.lower().split(".")[-1]

    if extension not in MIME_TYPES:
        raise ValueError(f"Unsupported file type: {extension}")

    contents = [
        PROMPT,
        types.Part.from_bytes(
            data=file_bytes, mime_type=MIME_TYPES[extension]),
    ]
    config = types.GenerateContentConfig(response_mime_type="application/json")

    try:
        logger.info("Starting Gemini extraction for %s with model %s", blob_name, PRIMARY_MODEL)
        response = _call_gemini(PRIMARY_MODEL, contents, config)
    except errors.ServerError:
        # Primary model kept returning 503s after retries — try the fallback model once.
        logger.warning(
            f"{PRIMARY_MODEL} unavailable after retries, falling back to {FALLBACK_MODEL}"
        )
        response = _call_gemini(FALLBACK_MODEL, contents, config)
    except errors.ClientError as e:
        if e.code == 404:
            logger.error(
                f"Model {PRIMARY_MODEL} not found — it may have been deprecated. "
                "Check https://ai.google.dev/gemini-api/docs/models for the current model name "
                "and update the GEMINI_MODEL app setting."
            )
        logger.error(
            "Gemini API rejected the extraction request (code=%s, status=%s, message=%s)",
            e.code,
            e.status,
            e.message,
        )
        raise

    result = response.text
    if not result or not result.strip():
        raise ValueError(f"Gemini returned an empty extraction for {blob_name}")
    logger.info("Gemini returned extraction JSON for %s (%d characters)", blob_name, len(result))
    return result
