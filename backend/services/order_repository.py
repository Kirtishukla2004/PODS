"""Persist document processing state and validated purchase orders in Blob Storage."""

import hashlib
import json
from datetime import datetime, timezone

from azure.storage.blob import ContentSettings

from services.blob_uploader import get_container_client

ORDER_PREFIX = "pods-orders/"


def _now():
    return datetime.now(timezone.utc).isoformat()


def _order_id(blob_name):
    return hashlib.sha256(blob_name.encode("utf-8")).hexdigest()[:24]


def _order_blob_name(blob_name):
    return f"{ORDER_PREFIX}{_order_id(blob_name)}.json"


def empty_purchase_order():
    missing = "not provided"
    return {
        "source": {"sender_name": missing, "sender_email": missing, "sender_company": missing,
                   "license_or_certificate": {"type": missing, "number": missing}},
        "company_name": missing,
        "purchase_order_date": missing,
        "purchase_order_owner": {"name": missing, "email": missing, "phone": missing},
        "purchase_order_id": missing,
        "reference_number": missing,
        "total_number_of_items": missing,
        "items": [{"item_name": missing, "product_id": missing, "quantity": missing, "unit": missing}],
        "delivery_destination": {"company_name": missing, "address": missing, "city": missing,
                                 "state": missing, "postal_code": missing, "country": missing},
        "contact_information": {"name": missing, "email": missing, "phone": missing},
        "order_type": missing,
        "payment": {"method": missing, "status": missing, "terms": missing, "currency": missing,
                    "total_order_value": missing},
        "notes": missing,
    }


def upsert_order(blob_name, values):
    container = get_container_client()
    client = container.get_blob_client(_order_blob_name(blob_name))
    if client.exists():
        current = json.loads(client.download_blob().readall())
    else:
        current = {
            "id": _order_id(blob_name),
            "blob_name": blob_name,
            "created_at": _now(),
            "status": "Queued",
            "purchase_order": empty_purchase_order(),
            "error": None,
        }
    current.update(values)
    current["updated_at"] = _now()
    container.upload_blob(
        name=_order_blob_name(blob_name),
        data=json.dumps(current, ensure_ascii=False).encode("utf-8"),
        overwrite=True,
        content_settings=ContentSettings(content_type="application/json; charset=utf-8"),
    )
    return current


def list_orders():
    container = get_container_client()
    records = []
    for item in container.list_blobs(name_starts_with=ORDER_PREFIX):
        blob = container.get_blob_client(item.name)
        records.append(json.loads(blob.download_blob().readall()))
    records.sort(key=lambda order: order.get("created_at", ""), reverse=True)
    return [to_api_order(record) for record in records]


def get_order(order_id):
    container = get_container_client()
    client = container.get_blob_client(f"{ORDER_PREFIX}{order_id}.json")
    if not client.exists():
        return None
    return to_api_order(json.loads(client.download_blob().readall()))


def to_api_order(record):
    blob_name = record.get("blob_name", "")
    filename = record.get("file_name") or blob_name.rsplit("/", 1)[-1]
    extension = filename.rsplit(".", 1)[-1].upper() if "." in filename else "FILE"
    try:
        size_bytes = int(record.get("file_size", 0))
        file_size = f"{size_bytes / (1024 * 1024):.2f} MB" if size_bytes else "—"
    except (TypeError, ValueError):
        file_size = "—"
    created_at = record.get("created_at", _now())
    try:
        received = datetime.fromisoformat(created_at).astimezone().strftime("%b %d, %Y - %I:%M %p")
    except ValueError:
        received = created_at
    return {
        "id": record.get("id", _order_id(blob_name)),
        "fileName": filename,
        "fileType": extension,
        "fileSize": file_size,
        "emailSubject": record.get("email_subject", ""),
        "sender": record.get("sender", "Unknown sender"),
        "received": received,
        "status": record.get("status", "Queued"),
        "purchase_order": record.get("purchase_order") or empty_purchase_order(),
        "error": record.get("error"),
    }
