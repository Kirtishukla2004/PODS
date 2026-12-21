"""Shape transient processing results for the frontend API."""

from datetime import datetime, timezone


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


def create_order_record(order_id, file_name, file_size, sender, subject="", received_at=None):
    created_at = received_at or datetime.now(timezone.utc).isoformat()
    try:
        received = datetime.fromisoformat(created_at).astimezone().strftime("%b %d, %Y - %I:%M %p")
    except (TypeError, ValueError):
        received = str(created_at)
    size_mb = f"{file_size / (1024 * 1024):.2f} MB" if file_size else "-"
    extension = file_name.rsplit(".", 1)[-1].upper() if "." in file_name else "FILE"
    return {
        "id": order_id,
        "fileName": file_name,
        "fileType": extension,
        "fileSize": size_mb,
        "emailSubject": subject,
        "sender": sender or "Unknown sender",
        "received": received,
        "createdAt": created_at,
        "status": "Queued",
        "purchase_order": empty_purchase_order(),
        "error": None,
        "processingLogs": [],
    }
