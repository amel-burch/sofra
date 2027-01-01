# Sofra

Recipe-sharing single-page application focused on Bosnian cuisine (IT 2001 Web Programming, IBU 2026/27).
Users publish recipes with ingredients, rate and review them and keep a list of favorites.
Admins manage categories, ingredients and users and moderate reviews.

> **Status:** Milestone 5 - frontend MVC (services, controllers, views), client and server validation, deployment.

## Entities
users, categories, recipes, ingredients, recipe_ingredients, reviews, favorites.
See [docs/ERD.md](docs/ERD.md) for the diagram and relationships.

## Roles
| Role  | Can do |
|-------|--------|
| admin | Everything: CRUD on all entities, manage users, moderate reviews |
| user  | Browse recipes, CRUD on own recipes, reviews and favorites; read-only for categories and ingredients |

Test accounts (from `database/sofra.sql`):

| Email | Password | Role |
|-------|----------|------|
| amel@sofra.ba | Admin123! | admin |
| amra@sofra.ba | User123! | user |
| emina@sofra.ba | User123! | user |
| lejla@sofra.ba | User123! | user |

## External API
[TheMealDB](https://www.themealdb.com/api.php) powers the **World kitchen** page: search international
recipes by name or category, open a meal's details or get a random one for inspiration.
The frontend never calls TheMealDB directly: `MealDbService` (backend) calls it with a 5 s timeout, writes failures
to the error log and answers `503` with a friendly message, so the rest of Sofra keeps working.
Base URL, API key (`1` = public test key) and timeout are in `backend/config/config.php`.

| Endpoint | What it does |
|----------|--------------|
| `GET /world/search?q=burek` | search meals by name |
| `GET /world/categories` | category names for the filter |
| `GET /world/categories/{category}` | meals of one category |
| `GET /world/meals/{id}` | full meal: ingredients, instructions, video |
| `GET /world/random` | random meal ("Surprise me") |

## Run locally
Needs PHP 8.4+ (some locked Composer packages require it), Composer and MySQL 8+.
```bash
mysql -u root -p < database/sofra.sql                            # creates the "sofra" database with sample data
cp backend/config/config.example.php backend/config/config.php   # then set your DB user/password and a long random JWT_SECRET
(cd backend && composer install)                                 # FlightPHP, php-jwt, swagger-php (vendor/ is not committed)
php backend/rest/dao/test.php                                    # optional: CRUD smoke test of every DAO
php -S localhost:8000 server.php
```
- Frontend: http://localhost:8000/frontend/
- Backend: http://localhost:8000/backend/
- Swagger: http://localhost:8000/backend/public/v1/docs/

XAMPP: clone into `htdocs`, import `database/sofra.sql` in phpMyAdmin and open `http://localhost/sofra/frontend/`.

## Data access layer (milestone 2)
`backend/rest/dao/BaseDao.php` has the reusable CRUD (`get_all`, `get_by_id`, `add`, `update`, `delete`,
`count_all`) plus transactions. Every entity has its own DAO that extends it:
`UserDao`, `CategoryDao`, `IngredientDao`, `RecipeDao`, `RecipeIngredientDao`, `ReviewDao`, `FavoriteDao`.
- All SQL uses PDO prepared statements; `add`/`update` only write whitelisted columns.
- Read methods JOIN the related names (author, category, ingredient, rating) so the frontend needs one request.
- DB credentials come from `backend/config/config.php` (not committed).

## Business logic and REST API (milestone 3)
Request flow: **route** (`backend/rest/routes`) → **service** (`backend/rest/services`) → **DAO** → MySQL.
- `BaseService` has the shared CRUD (404 when an id does not exist, validation before every write).
  `PUT` changes only the sent fields, but the rules are checked on the whole entity.
- One service per entity with its rules (`utils/Validator.php`), for example:
  unique emails, category and ingredient names; bcrypt passwords that are never returned; the last admin cannot
  be deleted or demoted; categories/ingredients still in use cannot be deleted; a recipe and its ingredient list
  are saved in one transaction; the same ingredient only once per recipe; ratings 1-5; one review per user per
  recipe and no reviews of your own recipe; a recipe is saved to favorites only once; author/owner ids cannot be
  changed on update.
- Errors are JSON `{"error": "..."}` from one handler in `backend/index.php`: `400` invalid data or broken rule
  (also broken JSON), `404` unknown id or endpoint, `503` TheMealDB down, `500` everything else (details only in
  the error log, never SQL or stack traces), `401` not logged in, `403` not allowed (see milestone 4 below).

| Resource | Endpoints |
|----------|-----------|
| auth | `POST /auth/register`, `POST /auth/login` (public), `GET/PUT /auth/me` |
| dashboard | `GET /dashboard` |
| users | `GET/POST /users`, `GET/PUT/DELETE /users/{id}`, `GET /users/{id}/favorites` |
| categories | `GET/POST /categories`, `GET/PUT/DELETE /categories/{id}` |
| ingredients | `GET/POST /ingredients` (`?search=`), `GET/PUT/DELETE /ingredients/{id}` |
| recipes | `GET/POST /recipes` (`?search=`, `?category_id=`, `?user_id=`), `GET/PUT/DELETE /recipes/{id}`, `GET /recipes/top-rated`, `GET /recipes/{id}/ingredients`, `GET /recipes/{id}/reviews` |
| recipe-ingredients | `GET/POST /recipe-ingredients`, `GET/PUT/DELETE /recipe-ingredients/{id}` |
| reviews | `GET/POST /reviews`, `GET/PUT/DELETE /reviews/{id}` |
| favorites | `GET/POST /favorites`, `GET/PUT/DELETE /favorites/{id}` |
| world kitchen | see External API above |

Every endpoint is documented with swagger-php attributes in `backend/public/v1/docs/` (`doc_setup.php` for
schemas, `paths/*.php` one file per route file) and can be tried out in Swagger UI.

## Authentication, authorization, middleware and logs (milestone 4)
Request flow: **middleware** → route → service → DAO → MySQL.

**Authentication (JWT).** `POST /auth/register` and `POST /auth/login` are the only public endpoints. Passwords are
stored as bcrypt hashes. Login returns a JWT (HS256, signed with `JWT_SECRET`, valid `JWT_EXPIRATION` seconds) that
carries the user's id, name, email and role. Every other route is inside one protected group in `backend/index.php`,
so `AuthMiddleware` checks the token before the route runs and puts the user into `Flight::get('user')`.
A missing, changed or expired token is answered with `401`.

**Authorization.** Who the user is always comes from the token, never from the request body.
- `RoleMiddleware([Roles::ADMIN])` on a route = admins only, otherwise `403`.
- "Is this yours?" is checked in the services with `BaseService::check_owner()`, otherwise `403`.

| Resource | user | admin |
|----------|------|-------|
| recipes | read all; create; edit/delete own | everything |
| recipe-ingredients | read all; change rows of own recipes | everything |
| reviews | read per recipe; create; edit/delete own | everything + full list (moderation) |
| favorites | own only | everything |
| categories, ingredients | read | everything |
| users | own profile through `/auth/me` | everything |
| world kitchen, dashboard | yes | yes (+ admin numbers) |

**Middleware** (`backend/middleware/`, registered in `backend/index.php`, not copied into routes):
`AuthMiddleware` (401), `RoleMiddleware` (403), `RequestLogMiddleware` (every request → info log),
`ErrorMiddleware` (every unhandled exception → JSON error without stack traces, SQL or file paths).

**Logs** (`backend/logs/`, not committed), written by `backend/utils/Logger.php`:
- `info.log`: every request (time, method, route, status, user, role, duration), logins, registrations and
  calls to TheMealDB.
- `error.log`: unhandled exceptions and database errors (class, message, file and line), failed logins,
  rejected requests (401/403) and TheMealDB failures.
```
[2026-12-04 13:59:13] INFO GET /world/search 200 user=2 role=user 1189ms
[2026-12-04 13:59:14] INFO EXTERNAL TheMealDB GET list.php 200 117ms
[2026-12-04 13:57:58] ERROR PUT /recipes/1 403 user=2 role=user You can only change your own recipes.
```

**Connected frontend** (`frontend/js/`): `rest-client.js` is the only file that calls `$.ajax`. It adds the JWT to
every request, sends the user to the login page on `401` and shows a message on `403`. `auth.js` keeps the token,
`app.js` guards the views and switches the role-based UI (admin menu, admin panel on the dashboard, edit/delete
buttons only on your own recipes and reviews), and `controllers/*.js` has one file per view (see milestone 5). All data on every page
comes from the API.

## Frontend MVC, validation and deployment (milestone 5)
**Frontend MVC.** view (`views/*.html`, only HTML) → controller (`js/controllers/`, events and DOM) → service
(`js/services/`, one function per request) → `rest-client.js` (the only `$.ajax`). Controllers never know a URL,
services never touch the page.

**Validation.** Every form is checked twice with the same rules:
- browser: `js/validation.js` (jQuery Validation), one entry in `Validation.RULES` per form; an invalid form sends no request;
- server: `utils/Validator.php` + the services answer `400`. Rules that need the database (unique email, last admin...)
  exist only here and their message is shown as a toast.

**Security.** Values from the API are escaped before they become HTML, `SecurityHeadersMiddleware` adds four headers to
every response, and `backend/.htaccess` blocks logs, config, source code and `vendor/` from the web.

**Deployment.** `Dockerfile` (Apache + PHP 8.4) on Railway with a Railway MySQL database.

## Links
- Swagger docs: http://localhost:8000/backend/public/v1/docs/ (local)
- Deployed app: https://sofra-production-6d35d886.up.railway.app (steps: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md))

## Project structure
```
frontend/   index.html, views/, css/, js/ (config, auth, rest-client, utils, validation, app, services/, controllers/), assets/
backend/    index.php, config/, middleware/, rest/{routes,services,dao}, utils/, public/v1/docs/ (Swagger), logs/
database/   sofra.sql (schema + sample data)
docs/       ERD.md, AI_LOG.md, DEPLOYMENT.md
docker/     start script and redirect page of the Dockerfile
AGENTS.md   context for AI assistants
```
