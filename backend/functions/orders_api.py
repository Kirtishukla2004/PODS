"""Synchronous document processing API used by the React frontend."""

import json
import logging
import uuid
from pathlib import PurePosixPath

import azure.functions as func

from function_app import app
from services.dataextractergeminiAi import extract_document
from services.datavalidationgpt import validate_extraction
from services.order_presenter import create_order_record
from services.process_state import get_logs, get_order, get_orders, record_log, remember_order

MAX_UPLOAD_BYTES = 20 * 1024 * 1024
ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png", "webp"}


def _json_response(payload, status_code=200):
    return func.HttpResponse(
        json.dumps(payload, ensure_ascii=False),
        status_code=status_code,
        mimetype="application/json",
        headers={"Cache-Control": "no-store"},
    )


def _primary_purchase_order(parsed_json):
    if isinstance(parsed_json, list):
        if not parsed_json:
            return {}
        first_order = parsed_json[0]
        return first_order.get("purchase_order", first_order) if isinstance(first_order, dict) else {}
    if isinstance(parsed_json, dict):
        return parsed_json.get("purchase_order", parsed_json)
    return {}


@app.route(route="api/orders", methods=["GET"], auth_level=func.AuthLevel.FUNCTION)
def list_recent_orders(_req: func.HttpRequest):
    return _json_response({"orders": get_orders()})


@app.route(route="api/orders/{order_id}", methods=["GET"], auth_level=func.AuthLevel.FUNCTION)
def get_recent_order(req: func.HttpRequest):
    order = get_order(req.route_params.get("order_id", ""))
    if order is None:
        return _json_response({"error": "Order is not in this Functions instance's recent in-memory results."}, 404)
    return _json_response({"order": order})


@app.route(route="api/orders/{order_id}/logs", methods=["GET"], auth_level=func.AuthLevel.FUNCTION)
def get_order_logs(req: func.HttpRequest):
    order_id = req.route_params.get("order_id", "")
    return _json_response({"logs": get_logs(order_id)})


@app.route(route="api/orders/upload", methods=["POST"], auth_level=func.AuthLevel.FUNCTION)
def process_uploaded_order(req: func.HttpRequest):
    filename = PurePosixPath(req.params.get("filename", "purchase-order.pdf").replace("\\", "/")).name
    extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if extension not in ALLOWED_EXTENSIONS:
        return _json_response({"error": "Upload a PDF, JPG, PNG, or WEBP document."}, 415)

    file_bytes = req.get_body()
    if not file_bytes:
        return _json_response({"error": "The uploaded file is empty."}, 400)
    if len(file_bytes) > MAX_UPLOAD_BYTES:
        return _json_response({"error": "Files must be 20 MB or smaller."}, 413)
    if extension == "pdf" and not file_bytes.startswith(b"%PDF"):
        return _json_response({"error": "The file contents are not a valid PDF."}, 415)

    order = create_order_record(
        order_id=uuid.uuid4().hex,
        file_name=filename,
        file_size=len(file_bytes),
        sender="Uploaded by Administrator",
        subject="Manual upload",
    )
    order["status"] = "Processing"
    remember_order(order)
    order_logs = []

    def log_stage(stage, message):
        event = record_log(order["id"], stage, message)
        order_logs.append(event)

    try:
        log_stage("Gemini", f"Starting extraction with configured model for {filename}")
        gemini_json = extract_document(file_bytes, filename)
        log_stage("Gemini", f"Extraction returned {len(gemini_json)} JSON characters")

        log_stage("Microsoft Foundry", "Validating Gemini extraction JSON")
        validated_json = validate_extraction(gemini_json)
        parsed_json = json.loads(validated_json)

        order["purchase_order"] = _primary_purchase_order(parsed_json)
        order["extractionJson"] = parsed_json
        order["status"] = "Processed"
        order["error"] = None
        log_stage("Complete", "Validated purchase order JSON returned to the frontend")
        remember_order(order)
        return _json_response({"order": order, "logs": order_logs})
    except Exception as error:
        failed_stage = "Microsoft Foundry" if any(event["stage"] == "Microsoft Foundry" for event in order_logs) else "Gemini"
        order["status"] = "Failed"
        order["error"] = f"{failed_stage} failed: {error}"
        record_log(order["id"], failed_stage, str(error), level="exception")
        order["processingLogs"] = get_logs(order["id"])
        remember_order(order)
        return _json_response({"error": order["error"], "order": order, "logs": order["processingLogs"]}, 502)
