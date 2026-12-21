"""Process Gmail-ingested attachments from Service Bus without storing PO JSON."""

import hashlib
import json
import logging
from datetime import datetime

import azure.functions as func

from function_app import app
from services.blob_downloader import download_blob
from services.dataextractergeminiAi import extract_document
from services.datavalidationgpt import validate_extraction
from services.order_presenter import create_order_record
from services.process_state import record_log, remember_order


def _source_filename(blob_name, email_id):
    filename = blob_name.rsplit("/", 1)[-1]
    try:
        datetime.strptime(filename[:15], "%Y%m%d_%H%M%S")
        filename = filename[16:]
    except ValueError:
        pass
    if email_id and filename.startswith(f"{email_id}_"):
        filename = filename[len(email_id) + 1:]
    return filename


def _primary_purchase_order(parsed_json):
    if isinstance(parsed_json, list):
        if not parsed_json:
            return {}
        first_order = parsed_json[0]
        return first_order.get("purchase_order", first_order) if isinstance(first_order, dict) else {}
    if isinstance(parsed_json, dict):
        return parsed_json.get("purchase_order", parsed_json)
    return {}


@app.service_bus_queue_trigger(
    arg_name="msg",
    queue_name="%SERVICE_BUS_QUEUE_NAME%",
    connection="SERVICE_BUS_CONNECTION_STRING",
)
def PodsMessageExtract(msg: func.ServiceBusMessage):
    logging.info("Received message from Service Bus")
    data = json.loads(msg.get_body().decode("utf-8"))

    for blob_name in data.get("blob_names", []):
        email_id = data.get("email_id", "")
        file_name = _source_filename(blob_name, email_id)
        order_id = hashlib.sha256(blob_name.encode("utf-8")).hexdigest()[:24]
        order = create_order_record(
            order_id=order_id,
            file_name=file_name,
            file_size=0,
            sender=data.get("sender", "Unknown sender"),
            subject=data.get("subject", ""),
        )
        order["status"] = "Processing"
        remember_order(order)
        stage = "Blob download"

        try:
            file_bytes = download_blob(blob_name)
            order["fileSize"] = f"{len(file_bytes) / (1024 * 1024):.2f} MB"
            stage = "Gemini"
            record_log(order_id, stage, f"Starting extraction for {file_name}")
            gemini_json = extract_document(file_bytes, blob_name)
            record_log(order_id, stage, f"Gemini returned {len(gemini_json)} JSON characters")
            stage = "Microsoft Foundry"
            record_log(order_id, stage, "Validating Gemini extraction JSON")
            validated_json = validate_extraction(gemini_json)
            parsed_json = json.loads(validated_json)
            order["purchase_order"] = _primary_purchase_order(parsed_json)
            order["extractionJson"] = parsed_json
            order["status"] = "Processed"
            order["error"] = None
            record_log(order_id, "Complete", "Validated purchase order JSON is available in memory")
            remember_order(order)
        except Exception as error:
            order["status"] = "Failed"
            order["error"] = f"{stage} failed: {error}"
            record_log(order_id, stage, str(error), level="exception")
            order["processingLogs"] = [event for event in order.get("processingLogs", [])]
            remember_order(order)
