# Feature Suggestions

Potential features to extend the library system beyond the current implementation.

## Core Library Features

- **Book reservations** — Members reserve unavailable books; auto-notify when a copy is returned
- **Fine calculation** — Compute overdue fines based on days past due date (e.g. $0.25/day)
- **Loan renewals** — Extend a due date once, if no reservations exist on that book
- **Book inventory management** — Add new books, edit copy counts, retire titles

## Member Features

- **Member loan history** — Per-member page showing all past and active loans
- **Member search** — Search/filter the members table by name or email
- **Borrowing limits** — Enforce a max number of simultaneous active loans per member (e.g. 5)

## Discovery & UX

- **Book detail page** — Expanded view with full metadata, current availability, and who has it out
- **Multi-select genre filtering** — Extend the existing genre filter to support multiple selections
- **Sort controls** — Sort books by title, author, year, or availability

## Operational

- **Overdue report** — Dedicated view listing all overdue loans grouped by member
- **Audit log** — Append-only event log of all borrow/return/member actions with timestamps
- **CSV export** — Export loans or member list as a downloadable CSV

## Persistence & Auth (when ready to move off in-memory)

- **SQLite or PostgreSQL** — Swap the in-memory store for a real DB using `prisma` or `drizzle`
- **Authentication** — Librarian login to protect mutating actions (add member, create loan, etc.)
