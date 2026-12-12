# AGENTS.md

Instructions for AI coding agents (including Antigravity) working in this repository.

## Project overview

Full-stack web application built with the MERN stack and a basic MVC architecture. The React frontend calls an Express REST API. The API uses MySQL, and all database access goes through stored procedures.

## Stack

- Frontend: React.js, Tailwind CSS
- Backend: Node.js, Express
- Database: MySQL 8, stored procedures only
- Language: JavaScript everywhere. Do not use TypeScript.

## Setup and commands

Replace these placeholders with the project's real commands:

- Install backend dependencies: `cd backend && npm install`
- Install frontend dependencies: `cd frontend && npm install`
- Run backend: `cd backend && npm run dev`
- Run frontend: `cd frontend && npm run dev`
- Run tests: `npm test` in the relevant folder
- Apply schema and stored procedures: `node backend/database/migrate.js`

## Folder structure

```
backend/
  server.js
  config/db.js              # mysql2 pool; sets session time_zone to +05:30
  routes/                   # URL to controller mapping
  controllers/              # request and response handling only; no SQL
  models/                   # all database access, via stored procedures
  middlewares/              # auth, validation, error handling
  database/
    procedures/             # one .sql file per stored procedure
    migrations/             # numbered schema files
frontend/
  src/
    views/                  # pages
    components/             # shared UI components
    services/               # all API calls
    index.css               # Tailwind directives and minimal plain CSS
```

## Architecture rules (MVC)

- **Model:** owns every database call. Calls stored procedures and returns plain objects.
- **Controller:** reads the request, validates input, calls models, and sends the response. Contains no SQL and does not call `pool.query`.
- **Route:** maps paths and verbs to controllers and attaches middleware.
- **View (React):** renders state and calls the API through `services/`. Never touches the database.

## Non-negotiable rules

1. **JavaScript only.** Do not create `.ts` or `.tsx` files, `tsconfig.json`, or type annotations.
2. **MySQL with stored procedures only.** Do not use MongoDB, Mongoose, or ORM query builders. Never build SQL with string concatenation. Pass parameters through `CALL`.
3. **Tailwind first.** Style with Tailwind utility classes. Use plain CSS only in `index.css`, and only where Tailwind cannot do the job.
4. **No automatic git commits or pushes.** Do not run `git commit`, `git push`, `git tag`, or create branches unless the user explicitly asks for that action in the current request. Viewing `git status` and `git diff` is fine.
5. **Soft deletes only.** Set `status_flag = 0`. Never run `DELETE FROM` on application data.

## Database conventions

Every table must have these columns at the end of its definition:

| Column       | Definition                                      | Purpose                              |
|--------------|-------------------------------------------------|--------------------------------------|
| `status_flag`| `TINYINT(1) NOT NULL DEFAULT 1`                 | 1 = active, 0 = inactive or deleted  |
| `created_by` | `BIGINT UNSIGNED NULL`                          | User id who created the row          |
| `updated_by` | `BIGINT UNSIGNED NULL`                          | User id who last updated the row     |
| `created_at` | `DATETIME NOT NULL`                             | Set once on insert, in IST           |
| `updated_at` | `DATETIME NOT NULL`                             | Set on every update, in IST          |

Timezone (IST, Asia/Kolkata, UTC+05:30):
- Use `DATETIME`, not `TIMESTAMP`.
- Set audit timestamps with `NOW()` inside procedures. The pool runs `SET time_zone = '+05:30'` on every connection.
- Never accept timestamps from the client.
- API responses use offset-aware ISO strings, for example `2026-11-13T18:30:00+05:30`.

Stored procedure naming: `sp_<entity>_<action>` (for example `sp_item_soft_delete`). Parameters use the `p_` prefix. Each procedure is in its own file under `backend/database/procedures/` and is recreated with `DROP PROCEDURE IF EXISTS` followed by `CREATE PROCEDURE`.

## Backend conventions

- Use the module system the project already uses (CommonJS by default) and stay consistent within a file.
- Success responses: `{ success: true, data }`. Error responses: `{ success: false, message, code }`.
- Validate input in controllers before calling models.
- Set `created_by` and `updated_by` from the authenticated user (`req.user.id`), never from the request body.

## Frontend conventions

- Functional components and hooks only. No class components.
- Components are `.jsx`. Plain modules are `.js`.
- Put brand colours and fonts in `tailwind.config.js` as theme tokens. Do not hardcode hex values in components.
- Format timestamps for display with `Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata' })`.
- Make all network calls through `services/`. Do not call `fetch` inline in components.

## Working style for agents

- Read the existing code and follow its patterns before writing new code.
- Keep each change small and limited to what the task asks for.
- After changing UI, run the frontend and check the affected page in the browser when the environment allows it.
- Do not add a new dependency without stating why. Ask first if the choice is not obvious.
- Before reporting a task as done, confirm: no TypeScript files were added, new tables have the audit columns, deletes are soft, all database access goes through procedures, and no git commit was made.
