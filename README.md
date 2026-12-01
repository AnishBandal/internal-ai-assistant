# AI Internal Assistant for MSMEs

AI Internal Assistant is a PolicyPal AI web application for asking questions about internal company knowledge such as HR policies, standard operating procedures, and onboarding guidance. Administrators can register a company, manage users and documents, and monitor assistant activity. Employees can ask questions and receive answers with document source references when the external AI service returns them.

The repository contains the web client and the Node.js API that connects MongoDB-backed application data to an externally hosted AI service.

## Key Features

- Company and user registration with `admin` and `employee` roles.
- JWT authentication with bcrypt password hashing.
- Company-scoped document and chat data.
- Admin document upload, listing, metadata update, soft deletion, and ingestion status tracking.
- Local file storage for uploaded documents before forwarding them to the AI service.
- Employee chat with session IDs, answer status, confidence, and returned source references.
- Chat history, feedback, and deletion endpoints.
- Admin-only document statistics and MongoDB aggregation-based analytics endpoints.
- React pages for the landing page, employee chat, admin login, document management, dashboard, chat history, and analytics.
- Helmet, CORS, compression, request validation, and API rate limiting in the backend.

## How It Works

```mermaid
flowchart LR
    Browser[React and Vite frontend]
    API[Express backend]
    Mongo[(MongoDB)]
    Files[Local uploads directory]
    AI[External AI service]

    Browser -->|JWT API requests| API
    API -->|users, companies, documents, chats| Mongo
    Browser -->|multipart document upload| API
    API -->|store original file| Files
    API -->|POST /upload| AI
    Browser -->|question| API
    API -->|POST /chat| AI
    AI -->|answer and source metadata| API
    API -->|persist and return chat| Mongo
    API -->|answer and sources| Browser
```

### Document ingestion

1. An authenticated administrator uploads a PDF, DOCX, TXT, or supported image file to `POST /api/documents/upload`.
2. Multer stores the file in `backend/uploads/` using a generated filename.
3. The backend creates a MongoDB `Document` record with `pending` ingestion status and file metadata.
4. Ingestion is triggered asynchronously. The backend sends the file as multipart form data to the configured external AI service at `/upload`.
5. On success, the returned `file_id` or `id` is saved as `vectorStoreId` and the document is marked `completed`. Failures mark the document `failed` and store an error message.

The repository does not implement the external service's parsing, chunking, embedding, retrieval algorithm, model, or vector database. It only calls the service and stores the returned identifier and metadata.

### Question answering

1. An authenticated user sends a question to `POST /api/chat`.
2. The backend first checks that the user's company has at least one active document with `completed` ingestion status.
3. The question is forwarded to the external AI service at `/chat`.
4. The backend maps returned source document IDs to local MongoDB documents where possible.
5. The question, answer, confidence, source references, response time, token count, model value, and optional session ID are stored in MongoDB.
6. The frontend renders the answer and any returned document name, page number, and snippet.

## Architecture

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| Frontend | React 18, TypeScript, Vite | Employee chat, admin workflows, routing, JWT storage, and API calls |
| API | Node.js, Express 4 | Authentication, authorization, validation, uploads, persistence, analytics, and AI-service integration |
| Application database | MongoDB through Mongoose | Companies, users, documents, chats, feedback, and ingestion metadata |
| File storage | Local `backend/uploads/` directory | Temporary/original uploaded files handled by the backend |
| AI integration | Axios and multipart `form-data` | Calls the external `/upload` and `/chat` endpoints |
| UI | Tailwind CSS, Radix UI primitives, Lucide React | Layout, forms, tables, navigation, dialogs, and visual components |

## Technology Stack

### Frontend

- React 18.3 with TypeScript
- Vite 5
- React Router 6
- Axios
- TanStack React Query provider
- Tailwind CSS 3 with `tailwindcss-animate`
- Radix UI primitives and Lucide React icons
- React Hook Form, Zod, Recharts, Sonner, and related UI dependencies present in `frontend/package.json`

### Backend

- Node.js using ES modules
- Express 4
- Mongoose 8 for MongoDB access
- JWT and bcryptjs authentication
- Multer for multipart uploads
- Axios and `form-data` for external AI-service requests
- Helmet, CORS, compression, and `express-rate-limit`
- `express-validator` for request validation
- Nodemon for development

### External dependencies

- A reachable MongoDB instance configured through `MONGODB_URI`.
- A reachable external AI service configured through `AI_SERVICE_URL` and `AI_SERVICE_API_KEY`.

The external AI service's provider and internal vector-store implementation are not defined in this repository.

## Project Structure

```text
.
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js                 # Express middleware, health check, and route mounting
│   │   ├── server.js              # Environment loading, MongoDB connection, and server startup
│   │   ├── config/database.js     # Mongoose connection
│   │   ├── controllers/           # Auth, document, chat, and analytics handlers
│   │   ├── middleware/            # Auth, role checks, validation, and errors
│   │   ├── models/                # Company, User, Document, and Chat schemas
│   │   ├── routes/                # API route definitions
│   │   └── utils/                 # AI-service client and upload configuration
│   └── uploads/                   # Runtime upload directory; ignored except .gitkeep
├── frontend/
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.ts             # Vite server and /api proxy configuration
│   └── src/
│       ├── App.tsx                # React providers and application routes
│       ├── lib/api.ts             # Axios client and API wrappers
│       ├── components/            # Navigation, admin layout, and UI primitives
│       └── pages/                 # Landing, chat, login, documents, and admin pages
└── README.md
```

## Prerequisites

- Node.js and npm.
- A running MongoDB instance or a MongoDB connection string.
- Access to the external AI service used by the backend.
- A terminal capable of running two development processes.

No Docker configuration, CI configuration, or deployment configuration is included in the repository.

## Installation

### 1. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env` with the MongoDB URI, JWT secret, and external AI-service settings. Do not commit `.env` or real credentials.

### 2. Configure the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
```

The provided frontend example points the API client at `http://localhost:5000/api`, which matches the backend default port.

## Environment Variables

### Backend

The backend reads these variables from `backend/.env`:

| Variable | Purpose | Example or default in repository |
| --- | --- | --- |
| `PORT` | Express listening port | `5000` |
| `NODE_ENV` | Runtime mode and development error logging | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/ai-internal-assistant` in `.env.example` |
| `JWT_SECRET` | JWT signing secret | Must be replaced with a private value |
| `JWT_EXPIRE` | JWT expiration | `7d` |
| `AI_SERVICE_URL` | External AI service base URL | Defined in `.env.example` |
| `AI_SERVICE_API_KEY` | Credential sent to the external AI service | Must be supplied privately |
| `AI_COMPANY_ID` | Company ID sent in the external service `X-Company-Id` header | Optional code fallback exists |
| `MAX_FILE_SIZE` | Upload size limit in bytes | `10485760` (10 MB) |
| `ALLOWED_FILE_TYPES` | Comma-separated accepted MIME types | PDF, DOCX, TXT, JPEG/JPG, and PNG in `.env.example` |
| `FRONTEND_URL` | Additional allowed CORS origin | `http://localhost:5173` in `.env.example` |
| `RATE_LIMIT_WINDOW_MS` | API rate-limit window | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Maximum API requests per window | `100` |

`AI_SERVICE_API_KEY`, `JWT_SECRET`, and any other credentials must never be copied into documentation or committed to source control.

### Frontend

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_URL` | Axios base URL for the backend API | `http://localhost:5000/api` |

The checked-in Vite configuration also defines a development `/api` proxy targeting `http://localhost:5001`. The frontend API client uses `VITE_API_URL` when it is set, so the `.env.example` value is the consistent local setup for the backend's default port. Change both settings if you intentionally run the backend on another port.

## Running the Project

Start MongoDB and ensure the external AI service is reachable before starting the backend.

### Backend

```bash
cd backend
npm start
```

For automatic restart during development:

```bash
cd backend
npm run dev
```

The backend listens on `PORT`, defaulting to `http://localhost:5000`. Verify it with:

```bash
curl http://localhost:5000/health
```

### Frontend

```bash
cd frontend
npm run dev
```

Vite is configured for port `8080`, so the development UI is normally available at `http://localhost:8080`.

Production build and preview commands are also defined:

```bash
cd frontend
npm run build
npm run preview
```

Linting is available with `npm run lint`.

## API Reference

All `/api` routes are rate-limited. Protected routes require:

```http
Authorization: Bearer <jwt>
```

Responses use a JSON envelope containing `success` and, when applicable, `data`, `message`, or validation `errors`.

### Health

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Returns server status and timestamp |

### Authentication

| Method | Endpoint | Access | Body or query |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `name`, `email`, `password`, and either `companyId` or `companyName` plus `companyEmail`; optional `role` (`admin` or `employee`) |
| `POST` | `/api/auth/login` | Public | `email`, `password` |
| `GET` | `/api/auth/me` | Authenticated | Returns the current user and company details |
| `PUT` | `/api/auth/me` | Authenticated | Optional `name`, `department`, `employeeId` |
| `PUT` | `/api/auth/change-password` | Authenticated | `currentPassword`, `newPassword` |

Registration requires passwords of at least eight characters containing an uppercase letter, lowercase letter, and number.

### Documents

| Method | Endpoint | Access | Body or query |
| --- | --- | --- | --- |
| `POST` | `/api/documents/upload` | Admin | Multipart field `file`; optional `description`, `category`, and JSON-encoded `tags` |
| `GET` | `/api/documents` | Authenticated | Optional `page`, `limit`, `status`, `fileType` |
| `GET` | `/api/documents/stats` | Admin | None |
| `GET` | `/api/documents/:id` | Authenticated | MongoDB document ID |
| `PUT` | `/api/documents/:id` | Admin | Optional `description`, `category`, `tags` |
| `DELETE` | `/api/documents/:id` | Admin | MongoDB document ID; soft-deletes the record and attempts to remove the local file |

The backend accepts PDF, DOCX, TXT, JPEG/JPG, and PNG MIME types by default, with a 10 MB default limit. The current frontend upload control exposes PDF, DOCX, and TXT.

### Chat

| Method | Endpoint | Access | Body or query |
| --- | --- | --- | --- |
| `POST` | `/api/chat` | Authenticated | `question` (1-2000 characters); optional `sessionId` |
| `GET` | `/api/chat/history` | Authenticated | Optional `page`, `limit`, `sessionId` |
| `GET` | `/api/chat/:id` | Authenticated | MongoDB chat ID; admins can access company chats, employees can access their own |
| `POST` | `/api/chat/:id/feedback` | Authenticated | Optional `isHelpful`, `rating` (1-5), `comment` |
| `DELETE` | `/api/chat/:id` | Authenticated | Deletes the requesting user's chat |

Example request:

```bash
curl -X POST http://localhost:5000/api/chat \
  -H 'Authorization: Bearer <jwt>' \
  -H 'Content-Type: application/json' \
  -d '{"question":"What is the leave policy?","sessionId":"session-demo"}'
```

### Analytics

All analytics endpoints require an authenticated admin:

| Method | Endpoint | Optional query |
| --- | --- | --- |
| `GET` | `/api/analytics/overview` | `startDate`, `endDate` |
| `GET` | `/api/analytics/unanswered` | `page`, `limit` |
| `GET` | `/api/analytics/faq` | `limit` |
| `GET` | `/api/analytics/user-activity` | `startDate`, `endDate` |
| `GET` | `/api/analytics/document-usage` | None |
| `GET` | `/api/analytics/feedback` | None |

## AI and RAG Pipeline

The backend is an integration layer around an external AI service:

- `POST <AI_SERVICE_URL>/upload` receives the uploaded file with an authorization header and `X-Company-Id` header.
- `POST <AI_SERVICE_URL>/chat` receives `{ "question": "..." }` with the same service headers.
- The backend reads `answer`, `isAnswered`, `confidence`, `sources`, `tokenCount`, and `model` from the AI response.
- Returned sources may include `documentId`, `documentName`, `pageNumber`, `snippet`, and `relevanceScore`.
- The local `Document` record stores the external identifier as `vectorStoreId`.

No embeddings, chunk records, retrieval queries, vector database client, prompt template, or model configuration are present in this repository. Those details cannot be determined from the codebase.

## Database and Storage

MongoDB is accessed through Mongoose and contains these application models:

- `Company`: company identity, domain, plan, employee/document limits, and active state.
- `User`: company membership, role, profile fields, active state, and bcrypt-hashed password.
- `Document`: local file metadata, ingestion status, external `vectorStoreId`, and document metadata.
- `Chat`: question, answer, confidence, sources, feedback, response metrics, model value, and session ID.

Most document and chat queries include the authenticated user's `companyId`. Uploaded originals are written to the local `backend/uploads/` directory. Runtime uploads are ignored by Git.

## Usage

1. Start MongoDB and the external AI service configuration.
2. Register an admin account from `/admin/login`.
3. Upload company documents from the admin document-management page.
4. Wait for each document's ingestion status to become `completed`.
5. Open `/chat` and ask a question about the uploaded material.
6. Review returned source references in the chat response.

The frontend stores the JWT and user object in browser `localStorage`; the Axios client adds the token to API requests and redirects to `/admin/login` after a `401` response.

## Known Limitations

- The external AI service is required for ingestion and question answering; its implementation and availability are outside this repository.
- The backend has an `updateIngestionStatus` helper intended for webhook-style updates, but no webhook route uses it.
- The admin overview, analytics, and chat-history pages currently display hard-coded demo data. The backend analytics endpoints are implemented, but these pages do not currently call them.
- The employee chat route is protected by the backend, but the employee-facing page has no login flow of its own.
- External AI requests use the configured `AI_COMPANY_ID` header rather than deriving that header from the authenticated MongoDB company ID.
- The backend accepts image uploads by default while the current frontend upload control only allows PDF, DOCX, and TXT.
- Public registration accepts an optional `role`, including `admin`, so administrator creation is not restricted to an invitation flow.
- `npm test` in the backend is the package placeholder that exits with `no test specified`; no automated test suite is included.
- The current code contains fallback values for external AI configuration. Production deployments should provide environment variables and rotate any credentials that may have been exposed.

## License

The backend package metadata declares the `ISC` license. No repository license file is included.
