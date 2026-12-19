import azure.functions as func
import logging
import json
from datetime import datetime

from function_app import app
from services.blob_downloader import download_blob
from services.dataextractergeminiAi import extract_document
from services.datavalidationgpt import validate_extraction
from services.order_repository import upsert_order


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


@app.service_bus_queue_trigger(
    arg_name="msg",
    queue_name="%SERVICE_BUS_QUEUE_NAME%",
    connection="SERVICE_BUS_CONNECTION_STRING"
)
def PodsMessageExtract(msg: func.ServiceBusMessage):

    logging.info("Received message from Service Bus")

    body = msg.get_body().decode("utf-8")
    data = json.loads(body)

    for blob_name in data.get("blob_names", []):
        email_id = data.get("email_id", "")
        file_name = _source_filename(blob_name, email_id)
        base_record = {
            "file_name": file_name,
            "email_subject": data.get("subject", ""),
            "sender": data.get("sender", "Unknown sender"),
            "error": None,
        }

        try:
            file_bytes = download_blob(blob_name)
            upsert_order(blob_name, {**base_record, "file_size": len(file_bytes), "status": "Processing"})
            gemini_result = extract_document(file_bytes, blob_name)
            validated_json = validate_extraction(gemini_result)
            purchase_order = json.loads(validated_json)
            upsert_order(blob_name, {
                **base_record,
                "file_size": len(file_bytes),
                "purchase_order": purchase_order.get("purchase_order", purchase_order),
                "status": "Processed",
                "error": None,
            })
            logging.info("Validated purchase order stored for %s", blob_name)
        except Exception as error:
            logging.exception("Purchase order processing failed for %s", blob_name)
            try:
                upsert_order(blob_name, {**base_record, "status": "Failed", "error": str(error)})
            except Exception:
                logging.exception("Unable to persist failure status for %s", blob_name)
