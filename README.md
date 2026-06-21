# Document Search RAG

A Retrieval-Augmented Generation application for uploading and querying documents.

## Project Structure

```
rag-document-search/
├── backend/
│   ├── src/
│   │   ├── routes/       # Express route handlers
│   │   ├── services/     # Business logic and external integrations
│   │   └── index.js      # Server entry point
│   ├── uploads/          # Temporary storage for uploaded PDFs
│   └── package.json
├── frontend/             # Frontend application (coming soon)
└── README.md
```

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

The server starts on `http://localhost:3001`.

### Endpoints

- `GET /health` — Returns `{ status: "ok" }`
