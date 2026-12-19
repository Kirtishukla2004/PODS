import azure.functions as func
import logging
import json

from function_app import app
from services.blob_downloader import download_blob
from services.dataextractergeminiAi import extract_document
from services.datavalidationgpt import validate_extraction


@app.service_bus_queue_trigger(
    arg_name="msg",
    queue_name="%SERVICE_BUS_QUEUE_NAME%",
    connection="SERVICE_BUS_CONNECTION_STRING"
)
def PodsMessageExtract(msg: func.ServiceBusMessage):

    logging.info("Received message from Service Bus")

    body = msg.get_body().decode("utf-8")
    data = json.loads(body)

    blob_name = data["blob_names"][0]

    file_bytes = download_blob(blob_name)

    gemini_result = extract_document(file_bytes, blob_name)
    result = validate_extraction(gemini_result)

    logging.info(result)
