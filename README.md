# LibraryOS

A library management system built with React + TypeScript (frontend) and Node.js + Express + TypeScript (backend).

## Features

- **Dashboard** — Overview stats and recent loan activity
- **Book Catalog** — Browse and search books by title, author, ISBN, or genre
- **Members** — View members and register new ones
- **Loans** — Borrow books, return them, and view loan history

## Project Structure

```
library-system/
├── backend/    # Express API (port 4000)
└── frontend/   # React app (port 5173)
```

## Getting Started

Both the backend and frontend need to be running at the same time. Open two terminal windows.

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

The API will be available at `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

> The frontend proxies all `/api/*` requests to the backend automatically via Vite's dev server config.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/books` | List books (supports `?search=` and `?genre=`) |
| GET | `/api/books/genres` | List all genres |
| GET | `/api/members` | List all members |
| POST | `/api/members` | Create a new member |
| GET | `/api/loans` | List loans (supports `?status=active\|returned\|overdue`) |
| POST | `/api/loans` | Borrow a book (`{ bookId, memberId }`) |
| PATCH | `/api/loans/:id/return` | Return a book |
| GET | `/api/stats` | Dashboard statistics |

## Notes

- All data is stored **in-memory** — it resets when the backend restarts.
- Loan period is **14 days**.
