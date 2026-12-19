"""HTTP endpoints used by the PODS React frontend."""

import json
import logging
import uuid
from pathlib import PurePosixPath

import azure.functions as func

from function_app import app
from services.blob_uploader import upload_file
from services.order_repository import get_order, list_orders, to_api_order, upsert_order
from services.service_bus_sender import send_to_queue

MAX_UPLOAD_BYTES = 20 * 1024 * 1024
ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png", "webp"}


def _json_response(payload, status_code=200):
    return func.HttpResponse(
        json.dumps(payload, ensure_ascii=False),
        status_code=status_code,
        mimetype="application/json",
        headers={"Cache-Control": "no-store"},
    )


@app.route(route="api/orders", methods=["GET"], auth_level=func.AuthLevel.FUNCTION)
def get_orders(_req: func.HttpRequest):
    try:
        return _json_response({"orders": list_orders()})
    except Exception as error:
        logging.exception("Unable to list PODS orders")
        return _json_response({"error": f"Could not load orders: {error}"}, 503)


@app.route(route="api/orders/{order_id}", methods=["GET"], auth_level=func.AuthLevel.FUNCTION)
def get_order_by_id(req: func.HttpRequest):
    try:
        order = get_order(req.route_params.get("order_id", ""))
        if order is None:
            return _json_response({"error": "Order was not found."}, 404)
        return _json_response({"order": order})
    except Exception as error:
        logging.exception("Unable to load PODS order")
        return _json_response({"error": f"Could not load order: {error}"}, 503)


@app.route(route="api/orders/upload", methods=["POST"], auth_level=func.AuthLevel.FUNCTION)
def upload_order(req: func.HttpRequest):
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

    email_id = f"manual-{uuid.uuid4().hex}"
    blob_name = None
    try:
        blob_name = upload_file(file_bytes, email_id, filename, extension)
        order = upsert_order(blob_name, {
            "file_name": filename,
            "file_size": len(file_bytes),
            "email_subject": "Manual upload",
            "sender": "Uploaded by Administrator",
            "status": "Queued",
            "error": None,
        })
        send_to_queue(email_id, f"Manual upload: {filename}", "Uploaded by Administrator", [blob_name])
        return _json_response({"order": _public_order(order)}, 202)
    except Exception as error:
        logging.exception("Unable to queue uploaded PODS document")
        try:
            if blob_name is None:
                raise RuntimeError("The attachment could not be stored in Blob Storage.")
            failed_order = upsert_order(blob_name, {
                "file_name": filename,
                "file_size": len(file_bytes),
                "email_subject": "Manual upload",
                "sender": "Uploaded by Administrator",
                "status": "Failed",
                "error": f"The document could not be queued: {error}",
            })
            return _json_response({"order": _public_order(failed_order), "error": failed_order["error"]}, 503)
        except Exception:
            return _json_response({"error": f"The backend could not accept this document: {error}"}, 503)


def _public_order(record):
    return to_api_order(record)
