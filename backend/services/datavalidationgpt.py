"""Validate and normalize purchase-order JSON returned by Gemini."""

import json
import logging
import os
from pathlib import Path

from openai import OpenAI

logger = logging.getLogger(__name__)

PROMPT_FILE = Path(__file__).resolve().parents[1] / "prompts" / "gptvalidationprompt.txt"
VALIDATION_INSTRUCTIONS = PROMPT_FILE.read_text(encoding="utf-8").strip()


def validate_extraction(extraction_json: str) -> str:
    """Validate Gemini's JSON through the configured Microsoft Foundry deployment."""
    api_key = os.environ.get("AZURE_OPENAI_API_KEY") or os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError(
            "Set AZURE_OPENAI_API_KEY (or OPENAI_API_KEY) to your Microsoft Foundry key"
        )

    endpoint = (
        os.environ.get("AZURE_OPENAI_ENDPOINT")
        or os.environ.get("AZURE_AI_FOUNDRY_ENDPOINT")
        or os.environ.get("AZURE_INFERENCE_ENDPOINT")
        or os.environ.get("AZURE_ENDPOINT")
    )
    if not endpoint:
        raise RuntimeError(
            "Microsoft Foundry endpoint is missing. Set AZURE_OPENAI_ENDPOINT in "
            "backend/local.settings.json to the endpoint shown for your model "
            "deployment (for example, https://<resource>.services.ai.azure.com)"
        )

    # Azure Foundry routes requests to the deployment named in the `model` field.
    deployment = (
        os.environ.get("OPENAI_VALIDATION_DEPLOYMENT")
        or os.environ.get("OPENAI_VALIDATION_MODEL")
    )
    if not deployment or deployment.strip().upper() in {"YOUR_ACTUAL_DEPLOYMENT_NAME", "YOUR_DEPLOYMENT_NAME"}:
        raise RuntimeError(
            "Set OPENAI_VALIDATION_DEPLOYMENT to the actual Microsoft Foundry deployment name (the current value is empty or a placeholder)"
        )

    base_url = endpoint.rstrip("/")
    if not base_url.endswith("/openai/v1"):
        base_url += "/openai/v1"

    client = OpenAI(api_key=api_key, base_url=base_url + "/")
    response = client.chat.completions.create(
        model=deployment,
        temperature=0,
        messages=[
            {"role": "system", "content": VALIDATION_INSTRUCTIONS},
            {
                "role": "user",
                "content": extraction_json,
            },
        ],
    )

    validated_json = response.choices[0].message.content
    if not validated_json:
        raise ValueError("GPT returned an empty purchase-order validation result")

    # Do not allow a malformed model response to continue through the pipeline.
    parsed_result = json.loads(validated_json)
    if not isinstance(parsed_result, (dict, list)):
        raise ValueError("GPT validation result must be a JSON object or array")
    logger.info("GPT validated Gemini purchase-order extraction")
    return validated_json
