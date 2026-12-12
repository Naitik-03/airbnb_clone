# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project overview

MERN-stack web application built with basic MVC architecture. The React frontend talks to an Express REST API, which uses MySQL through stored procedures.

## Stack

- Frontend: React.js with Tailwind CSS
- Backend: Node.js and Express
- Database: MySQL 8, accessed only through stored procedures
- Language: JavaScript everywhere (no TypeScript)

## Commands

Fill these in for the project:

- Install: `npm install` in `backend/` and `frontend/`
- Run backend: `npm run dev` in `backend/`
- Run frontend: `npm run dev` in `frontend/`
- Run tests: `npm test`
- Apply schema and procedures: `node backend/database/migrate.js`

## Architecture

```
backend/
  server.js
  config/db.js            # mysql2 pool, sets session time_zone to +05:30
  routes/                 # URL to controller mapping
  controllers/            # request/response only, no SQL
  models/                 # wrappers around stored procedures
  middlewares/            # auth, validation, error handling
  database/
    procedures/           # one .sql file per stored procedure
    migrations/           # numbered schema files
frontend/
  src/
    views/                # pages
    components/           # shared UI
    services/             # all API calls
    index.css             # Tailwind directives, minimal plain CSS
```

Layer rules:
- Models own all database access and call stored procedures only.
- Controllers never contain SQL or call `pool.query` directly.
- Views never call the database; they use `services/`.

## Hard rules

- **JavaScript only.** Do not create `.ts` or `.tsx` files, `tsconfig.json`, or type annotations.
- **MySQL with stored procedures only.** No MongoDB, Mongoose, or ORM query builders. Never concatenate SQL strings; always pass parameters through `CALL`.
- **Tailwind first.** Use Tailwind utility classes for styling. Plain CSS only in `index.css`, and only where Tailwind cannot do the job.
- **No automatic git commits or pushes.** Do not run `git commit`, `git push`, `git tag`, or create branches unless the user explicitly asks in the current message. Showing `git status` and `git diff` is fine.
- **Soft deletes only.** Set `status_flag = 0`. Never run `DELETE FROM` on application data.

## Database conventions

Every table must include these columns at the end of its definition:

- `status_flag TINYINT(1) NOT NULL DEFAULT 1` (1 = active, 0 = inactive or soft-deleted)
- `created_by BIGINT UNSIGNED NULL`
- `updated_by BIGINT UNSIGNED NULL`
- `created_at DATETIME NOT NULL`
- `updated_at DATETIME NOT NULL`

Timestamps are stored in IST (Asia/Kolkata, UTC+05:30):
- Use `DATETIME`, not `TIMESTAMP`.
- Set audit timestamps with `NOW()` inside procedures. The pool sets `SET time_zone = '+05:30'` on each connection.
- Never accept timestamps from the client.
- API responses return offset-aware ISO strings, such as `2026-11-13T18:30:00+05:30`.

Procedure naming: `sp_<entity>_<action>` (e.g. `sp_item_soft_delete`). Parameters are prefixed with `p_`. Each procedure lives in its own file under `backend/database/procedures/` and is recreated with `DROP PROCEDURE IF EXISTS` followed by `CREATE PROCEDURE`.

## Backend conventions

- Use the module system already in the project (CommonJS by default) and stay consistent within a file.
- Success responses: `{ success: true, data }`. Error responses: `{ success: false, message, code }`.
- Validate input in controllers before calling models.
- Set `created_by` and `updated_by` from `req.user.id`, never from the request body.

## Frontend conventions

- Functional components and hooks only.
- Components are `.jsx`; plain modules are `.js`.
- Brand colours and fonts are Tailwind theme tokens in `tailwind.config.js`, not hardcoded hex values.
- Format timestamps for display with `Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata' })`.
- Network calls go through `services/`, never inline `fetch` in components.

## Workflow for Claude

- Read the relevant files before editing them, and follow the existing patterns in the codebase.
- Keep changes small and focused on the request.
- Before finishing a task, check: no TypeScript files added, audit columns present on any new table, deletes are soft, all DB access goes through procedures, and no git commit was created.
- Do not add dependencies without saying why and asking when the choice is non-obvious.
