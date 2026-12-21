# PODS - Purchase Order Detection System

## Stage 1: Email Ingestion
Fetches PO emails from Outlook, converts to PDF, 
stores in Blob Storage and queues in Service Bus.

## Setup
1. Clone the repo
2. cd backend
3. python -m venv venv
4. venv\Scripts\activate
5. pip install -r requirements.txt
6. Add your local.settings.json with credentials

## Frontend

The React frontend lives in `frontend/`. Start the Azure Functions host from `backend/`, configure `PODS_FUNCTION_KEY` in `frontend/.env.local`, then run `npm install` and `npm run dev` from `frontend/`. Frontend uploads are processed synchronously by Azure Functions; validated JSON is returned directly in the HTTP response and is not written to Blob Storage. See `frontend/README.md` for API routes and setup details.

The purchase-order extraction pipeline uses Gemini for extraction and Microsoft
Foundry for JSON validation. Configure `GEMINI_API_KEY`, your Foundry key as
`AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT` (the endpoint shown for your
Foundry model deployment), and `OPENAI_VALIDATION_DEPLOYMENT` (the deployment
name) in the Azure Functions application settings or `backend/local.settings.json`
for local development. For example, the endpoint may look like
`https://<resource>.services.ai.azure.com` or
`https://<resource>.openai.azure.com`; use the exact endpoint shown in your
Foundry deployment details. The code adds `/openai/v1`. `OPENAI_API_KEY`,
`AZURE_AI_FOUNDRY_ENDPOINT`, `AZURE_INFERENCE_ENDPOINT`, `AZURE_ENDPOINT`, and
`OPENAI_VALIDATION_MODEL` are also accepted as compatibility aliases.
