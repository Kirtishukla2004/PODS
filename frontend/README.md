# PODS Frontend

React + JavaScript + Vite frontend styled with Tailwind CSS. It connects to the Azure Functions HTTP API for document listing, uploads, processing status, and extraction results. Azure Blob Storage is used for both source attachments and the lightweight processing records; no database is introduced.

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
- Processed order dashboard with live backend status, search, status filter, and summary cards.
- Attachment upload sends the document bytes to the backend. The UI reports request errors, then refreshes queued/processing/failed/processed states from the API every seven seconds.
- Purchase order detail view based on the extraction schema in the backend prompts, including structured fields, line items, raw JSON, and JSON export.
- Order assistant UI with preview answers from the selected order. It is not connected to the planned RAG service.

## Backend integration points

The existing email ingestion flow stores attachments in Blob Storage and publishes queue messages. `backend/functions/orders_api.py` adds Function-key protected endpoints: `GET /api/orders`, `GET /api/orders/{id}`, and `POST /api/orders/upload?filename=...` (raw file bytes). The upload route stores the file and queues it. The queue trigger extracts every attachment, validates the JSON, and writes `Queued`, `Processing`, `Processed`, or `Failed` records under `pods-orders/` in the configured Blob container. Failures are returned in the order record and shown in the detail page. The frontend polls the list endpoint while open.

The `admin` / `1234` check is a frontend-only demo gate. Keep Function keys server-side and use a real identity provider and API gateway before exposing sensitive order data in production.
