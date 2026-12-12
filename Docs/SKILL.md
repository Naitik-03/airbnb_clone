---
name: mern-mvc-project
description: Project rules and architecture for this MERN app. Use for any code, schema, API, or UI work in the repo: basic MVC structure, MySQL stored procedures only, audit columns on every table, IST timestamps, Tailwind-first styling, JavaScript only, and no automatic git commits.
---

# MERN MVC Project Skill

## 1. Stack at a glance

| Layer     | Technology                                                           |
|-----------|----------------------------------------------------------------------|
| Frontend  | React.js (JavaScript only, `.js` / `.jsx`), Tailwind CSS             |
| Backend   | Node.js + Express (JavaScript only)                                  |
| Database  | MySQL 8, all access through stored procedures (no MongoDB, no ORM)  |
| Driver    | `mysql2` promise API, invoked as `CALL sp_name(...)`                 |

Hard rules:
- **JavaScript only.** No TypeScript: no `.ts` / `.tsx` files, no `tsconfig.json`, no type annotations.
- **MySQL only.** No MongoDB, Mongoose, or other document stores.
- **Tailwind first.** Use Tailwind utility classes for layout, spacing, colour, typography, and responsive design. Plain CSS is allowed only where Tailwind cannot express the need cleanly (custom keyframes, complex gradients, third-party overrides), and it lives in one file, `index.css`.
- **No automatic git commits or pushes.** Never run `git commit`, `git push`, `git tag`, or create branches unless the user explicitly asks for that action in the current message. Showing `git status` or `git diff` is fine.

## 2. Architecture: basic MVC

The backend follows MVC. The React app is the View layer and talks to the backend only through the REST API.

```
backend/
  server.js                 # app bootstrap, middleware, route mounting
  config/
    db.js                   # mysql2 pool + per-connection time_zone setup
    env.js
  routes/                   # URL to controller mapping, attaches middleware
  controllers/              # request/response handling only, no SQL
  models/                   # data access: wrappers around stored procedures
  middlewares/              # auth, role check, validation, error handler
  database/
    procedures/             # one .sql file per stored procedure
    migrations/             # numbered schema DDL

frontend/
  src/
    views/                  # pages (View layer)
    components/             # shared UI
    services/               # API calls (fetch/axios wrappers)
    index.css               # Tailwind directives + minimal plain CSS
```

Layer responsibilities:
- **Model**: owns every database call. It calls a stored procedure and returns plain JavaScript objects. It never touches `req` or `res`.
- **Controller**: reads `req`, validates input, calls model methods, and sends the response. It never writes SQL and never calls `pool.query` directly.
- **Route**: maps HTTP verbs and paths to controllers and attaches middleware.
- **View (React)**: renders state and calls the API through `services/`. It never talks to the database.

## 3. Model rules: mandatory audit and status columns

Every table must end with these five columns:

```sql
status_flag  TINYINT(1)      NOT NULL DEFAULT 1,  -- 1 = active, 0 = inactive / soft-deleted
created_by   BIGINT UNSIGNED NULL,                 -- user id who created the row
updated_by   BIGINT UNSIGNED NULL,                 -- user id who last updated the row
created_at   DATETIME        NOT NULL,             -- IST, see section 4
updated_at   DATETIME        NOT NULL,             -- IST, see section 4
```

Rules:
- `status_flag` is `0` or `1` only. Deletes are soft deletes: set `status_flag = 0`, never `DELETE FROM`. Read procedures filter `status_flag = 1` unless the procedure is explicitly an "include inactive" variant.
- `created_by` and `updated_by` come from the authenticated user on every insert and update. Use `NULL` only for system-generated rows (seed data, scheduled jobs).
- `created_at` is set once on insert. `updated_at` is set on every update, inside the procedure.
- Business limits, point values, and timers belong in a settings or config table, not hardcoded in SQL or JavaScript.

## 4. Timezone: all timestamps are IST

All `created_at` and `updated_at` values represent **Asia/Kolkata (UTC+05:30)**.

1. Use `DATETIME`, not `TIMESTAMP`. `TIMESTAMP` converts to and from UTC, which makes IST harder to reason about.
2. Pin the session time zone on every pooled connection so `NOW()` and `CURRENT_TIMESTAMP` return IST:

```js
// backend/config/db.js
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  timezone: '+05:30',            // JS Date <-> DATETIME conversion in IST
});

pool.on('connection', (conn) => {
  conn.query("SET time_zone = '+05:30'");   // NOW() returns IST on this connection
});

module.exports = pool;
```

3. Stored procedures set audit timestamps with `NOW()`. Never accept timestamps from the client.
4. API responses return offset-aware ISO strings, for example `2026-11-13T18:30:00+05:30`. The frontend formats them for display only, using `Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata' })`.

## 5. Stored procedure conventions

All reads and writes go through stored procedures.

Naming and layout:
- `sp_<entity>_<action>`, for example `sp_user_create`, `sp_user_get_by_id`, `sp_item_list_active`, `sp_item_soft_delete`.
- Parameters are prefixed with `p_`, for example `p_item_id`, `p_updated_by`.
- One `.sql` file per procedure in `backend/database/procedures/`. A migration script re-creates them with `DROP PROCEDURE IF EXISTS` followed by `CREATE PROCEDURE`.

Example procedure:

```sql
-- backend/database/procedures/sp_item_soft_delete.sql
DROP PROCEDURE IF EXISTS sp_item_soft_delete;
DELIMITER $$
CREATE PROCEDURE sp_item_soft_delete(
  IN p_item_id    BIGINT UNSIGNED,
  IN p_updated_by BIGINT UNSIGNED
)
BEGIN
  UPDATE items
     SET status_flag = 0,
         updated_by  = p_updated_by,
         updated_at  = NOW()
   WHERE id = p_item_id
     AND status_flag = 1;

  SELECT ROW_COUNT() AS affected_rows;
END$$
DELIMITER ;
```

Matching model wrapper:

```js
// backend/models/item.model.js
const pool = require('../config/db');

async function softDeleteItem({ itemId, updatedBy }) {
  const [rows] = await pool.query('CALL sp_item_soft_delete(?, ?)', [itemId, updatedBy]);
  return rows[0][0].affected_rows > 0;
}

module.exports = { softDeleteItem };
```

Rules:
- Controllers contain no SQL and do not call `pool.query`.
- Never build SQL by string concatenation. Always pass values as parameters to `CALL`.
- Keep each procedure single-purpose. Compose operations in the model layer, not inside SQL.

## 6. Backend conventions

- Use one module system per project (CommonJS `require` by default). Stay consistent within a file.
- Wrap async controllers in an error-handling helper or an async error middleware.
- Success responses: `{ success: true, data }`. Error responses: `{ success: false, message, code }`.
- Validate input at the controller boundary before calling a model.
- Auth middleware sets `req.user` with `id` and `role`. Use `req.user.id` for `created_by` and `updated_by`. Never trust those values from the request body.

## 7. Frontend conventions

- Functional components and hooks only. No class components.
- JavaScript only. Components are `.jsx`, plain modules are `.js`.
- Tailwind classes for styling. Define brand colours and fonts as tokens in `tailwind.config.js` rather than hardcoding hex values across components.
- Plain CSS only in `index.css`, for the exceptions listed in section 1.
- Each page lives in `views/`. Shared UI goes in `components/`. All network calls go through `services/`, never inline `fetch` inside a component.

## 8. Git workflow

- Make changes and leave them uncommitted in the working tree.
- Do not create commits, tags, branches, or pushes automatically. Do so only when the user explicitly requests it in the current message.
- Before any commit the user asks for, show `git status` and a short summary of changes for review.

## 9. Checklist before finishing any task

- [ ] Files are `.js` / `.jsx` only, with no TypeScript artifacts.
- [ ] Every new or altered table has `status_flag`, `created_by`, `updated_by`, `created_at`, and `updated_at`.
- [ ] Deletes are soft (`status_flag = 0`), and reads filter `status_flag = 1`.
- [ ] All database access goes through a stored procedure called from a model.
- [ ] Controllers contain no SQL.
- [ ] Timestamps use `DATETIME`, `NOW()` on an IST session, and IST-aware display.
- [ ] Styling is Tailwind first, with plain CSS only where Tailwind cannot do the job.
- [ ] No git commit, push, or tag was created.
