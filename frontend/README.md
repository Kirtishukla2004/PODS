# PODS Frontend

React + JavaScript + Vite frontend styled with Tailwind CSS. Frontend uploads are sent directly to Azure Functions for Gemini extraction and Microsoft Foundry validation. The validated JSON and processing logs return in the HTTP response. Extraction JSON is not written to Blob Storage. The existing Gmail ingestion path still stores source attachments in Blob Storage for its Service Bus trigger.

## Source structure

```text
src/
  App.jsx                         Application composition and top-level navigation state
  components/
    layout/                       Shared brand, sidebar, header, and workspace shell
    ui/                            Reusable presentation components
  domain/                          PO schema, login demo policy, assistant preview logic
  features/
    auth/                           Login page
    orders/                         Order list, upload, detail, fields, and state hook
    assistant/                      Assistant page and chat presentation
  services/orderService.js         HTTP repository for the Azure Functions API
  utils/                            Formatting helpers
```

Pages own their page-specific state and composition. Shared layout and display components handle presentation. `useOrders` receives an order repository, so the demo implementation can be replaced with an API-backed repository without making the page components depend on transport details. PO field formatting and preview assistant responses are outside the views.

## Run locally

```sh
npm install
npm run dev
```

Start the Functions host separately from `backend/` with `func start`. The Vite dev server proxies `/api` to `http://localhost:7071`. Copy `.env.example` to `.env.local` and set `PODS_FUNCTION_KEY` to a Function key accepted by the local host; Vite adds it server-side to proxied API requests, so it is not placed in the browser bundle. Set `VITE_PODS_API_BASE_URL` if the API is hosted at a different origin; configure Function App CORS and a server-side auth gateway for that deployment. Sign in with user ID `admin` and password `1234`.

## Current screens

- Login screen with the requested temporary credentials.
- Processed order dashboard with search, status filter, summary cards, and duplicate filenames collapsed to the newest record. The current Functions worker keeps a bounded in-memory list; it is not durable across worker restarts or scale-out.
- Attachment upload sends bytes directly to the backend and waits for Gemini plus Foundry to return validated JSON. Request failures include the processing stage and backend logs.
- Purchase order detail view based on the extraction schema in the backend prompts, including structured fields, line items, raw JSON, and JSON export.
- Order assistant UI with preview answers from the selected order. It is not connected to the planned RAG service.

## Backend integration points

`backend/functions/orders_api.py` exposes Function-key protected endpoints: `GET /api/orders`, `GET /api/orders/{id}`, `GET /api/orders/{id}/logs`, and `POST /api/orders/upload?filename=...` (raw file bytes). The upload route calls Gemini, validates through Microsoft Foundry, and returns the validated JSON directly. Processing logs are visible in the Functions output and in the frontend order detail. Results are only held in bounded process memory; they are not persisted to Blob Storage or a database. Gmail-ingested source files still use Blob Storage and Service Bus as before, and their worker logs are recorded in the current process memory when available.

The `admin` / `1234` check is a frontend-only demo gate. Keep Function keys server-side and use a real identity provider and API gateway before exposing sensitive order data in production.
