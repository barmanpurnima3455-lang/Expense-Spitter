# Expense Splitter Full Stack

A responsive shared-expense tracking app built with React, Vite, React Router, Express and a lightweight JSON-file data store.

## Features
- Dashboard with group, people, expense and activity summaries
- Create groups and add members
- Add expenses, choose payer, category, date and split participants
- Per-person balances and simplified settle-up suggestions
- Mark a suggested transfer as paid
- Delete an expense
- Persistent server-side data in `server/data.json`
- Responsive layout for desktop, tablet and mobile

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173. The API runs on http://localhost:4000.

For production frontend build:
```bash
npm run build
npm start
```
`npm start` runs the API server. Serve the generated `dist` folder with a static host or configure your preferred production web server to serve it and proxy `/api` to port 4000.

## Project structure
```text
Expense-Splitter-Full-Stack/
├── server/
│   └── index.js
├── src/
│   ├── components/
│   ├── pages/
│   ├── styles/
│   ├── utils/
│   ├── api.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Architecture notes
- React components are split by responsibility and composed in `App.jsx`.
- `useState`, `useEffect`, and `useMemo` manage local UI and derived data.
- `map`, `filter`, `flatMap`, and `reduce` power dynamic rendering and summaries.
- React Router handles dashboard and group detail routes.
- Styling combines global CSS, page-level CSS, and inline styles for member avatar colors.
- Express exposes REST endpoints; the JSON store is initialized with a sample Goa group on first run.

## API
- `GET /api/health`
- `GET /api/groups`
- `POST /api/groups`
- `GET /api/groups/:id`
- `POST /api/groups/:id/members`
- `POST /api/groups/:id/expenses`
- `DELETE /api/groups/:id/expenses/:expenseId`
- `POST /api/groups/:id/settlements`
- `DELETE /api/groups/:id`

## Notes
This is a learning/demo application. It has no authentication or multi-user access control; do not expose it publicly with real financial or personal data without adding authentication, authorization, validation, and a production database.
