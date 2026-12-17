# REST API

All requests use JSON. Private routes require `Authorization: Bearer TOKEN`. Responses use `{error: string}` on failure.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Database readiness |
| POST | /api/auth/register | name, email, password |
| POST | /api/auth/login | email, password |
| GET | /api/tasks | List own tasks |
| POST | /api/tasks | Create task |
| GET | /api/tasks/:id | Read own task |
| PATCH | /api/tasks/:id | Update own task |
| DELETE | /api/tasks/:id | Delete own task |
| POST | /api/ai/suggest | title and optional context |

Task fields: title, description, priority (low/medium/high), status (pending/in-progress/completed), category, deadline (YYYY-MM-DD or null), subtasks (string array).

MongoDB User has name, unique email, passwordHash and timestamps. Task has owner ObjectId referencing User plus task fields and timestamps. Owner is set on server from validated JWT. Queries scope by owner and id. Indexes support unique email and owner/time sorting.
