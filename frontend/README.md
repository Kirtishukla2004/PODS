# PODS Frontend

React + JavaScript + Vite frontend styled with Tailwind CSS. The UI currently uses local sample data because the Azure Functions backend has no HTTP endpoints for listing processed attachments, uploading documents, or retrieving extraction results.

## Source structure

```text
src/
  App.jsx                         Application composition and top-level navigation state
  components/
    layout/                       Shared brand, sidebar, header, and workspace shell
    ui/                            Reusable presentation components
  data/sampleOrders.js             Local fixture data only
  domain/                          PO schema, login demo policy, assistant preview logic
  features/
    auth/                           Login page
    orders/                         Order list, upload, detail, fields, and state hook
    assistant/                      Assistant page and chat presentation
  services/orderService.js         Demo repository; replace with API implementation
  utils/                            Formatting helpers
```

Pages own their page-specific state and composition. Shared layout and display components handle presentation. `useOrders` receives an order repository, so the demo implementation can be replaced with an API-backed repository without making the page components depend on transport details. PO field formatting and preview assistant responses are outside the views.

## Run locally

```sh
npm install
npm run dev
```

Sign in with user ID `admin` and password `1234`.

## Current screens

- Login screen with the requested temporary credentials.
- Processed order dashboard with search, status filter, summary cards, and sample attachment cards.
- Attachment upload interaction for PDF and image formats supported by the current ingestion pipeline. Since there is no upload API yet, files are added as session-only queued records and are not sent to the backend.
- Purchase order detail view based on the extraction schema in the backend prompts, including structured fields, line items, raw JSON, and JSON export.
- Order assistant UI with sample answers from the selected order data. It is a frontend placeholder and is not connected to a RAG service or database.

## Backend integration points

The current backend is a timer-triggered Gmail ingestion flow plus a Service Bus queue trigger. It stores source files in Blob Storage and runs Gemini extraction followed by Foundry validation. `backend/functions/pods_extractor.py` currently logs the validated JSON but does not persist it or expose an HTTP route. To connect this UI, add authenticated API endpoints for listing processed documents, uploading attachments, getting a document and its validated extraction JSON, and submitting an assistant question with order context. Then provide an API-backed repository in `src/services` and wire it at the application composition root in `src/App.jsx`.

The `admin` / `1234` check is only a temporary frontend demonstration and must be replaced with backend authentication before deployment.
