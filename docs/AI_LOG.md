# AI usage log

One section per milestone: AI tools used, the most important prompts, and at least two cases
where the AI was wrong - what was wrong, how it was noticed and how it was fixed.

## Milestone 1 - Setup, static frontend, ERD

**Tools used:** Claude Code (Claude Opus) in the terminal - folder skeleton, static Bootstrap views,
draft ERD in Mermaid. Every view was opened in the browser (desktop and 390 px mobile width) and
reviewed by hand. The SPA shell and spapp setup follow the course reference project (week 01).

**Most important prompts**
- "Read the project requirements and the course reference repo (week-01). Set up the frontend/backend
  folder structure, .gitignore and config.example.php for a recipe-sharing app called Sofra."
- "Create static spapp views for: login, register, dashboard, recipes (cards + add/edit modal),
  recipe details, favorites, world kitchen (TheMealDB placeholder), categories, ingredients,
  reviews, users (admin tables with DataTables) and profile. Bootstrap 5 only, responsive."
- "Draw a Mermaid ERD for users, categories, recipes, ingredients, recipe_ingredients, reviews, favorites."

**Cases where the AI was wrong**
1. *What:* the favorite (heart) button on recipe cards was huge and pushed outside the card.
   *How noticed:* screenshot of the recipes page at mobile width.
   *Fix:* the button sits inside `.recipe-banner`, which sets `font-size: 2.6rem` for the big
   category icon, so the heart inherited it. Added `font-size: 1rem` (and centering) to `.fav-btn`.
2. *What:* the "Edit recipe" button on the recipe details page opened `#recipe-modal`, which
   lives in `recipes.html`. If the user opens the details page first, that view was never loaded
   by spapp, so the button did nothing.
   *How noticed:* reviewing which view each `data-bs-target` points to.
   *Fix:* the button now links to `#recipes`. In M4 the edit modal will be shared or loaded per view.
3. *What:* DataTables pagination stayed Bootstrap blue while the theme is orange.
   *How noticed:* users table screenshot.
   *Fix:* overrode the `--bs-pagination-*` variables in `css/style.css`.

## Milestone 2 - Database and DAO layer

**Tools used:** Claude Code (Claude Opus) in the terminal - MySQL schema from the M1 ERD, sample data,
`BaseDao` and one DAO per entity, and `backend/rest/dao/test.php`. The DAO structure follows the course
reference project (week 03, `BaseDao` with a column whitelist). Everything was run against a local
MySQL 9 server with PHP 8.5: the SQL file was imported and `test.php` ran CRUD on all 7 DAOs.

**Most important prompts**
- "Turn docs/ERD.md into database/sofra.sql for MySQL: primary and foreign keys, ON DELETE rules,
  unique and check constraints, and Bosnian sample data that matches the static views."
- "Write BaseDao like the week-03 reference (shared PDO connection, generic add/update/delete with a
  column whitelist, transactions) and a DAO for every entity, with JOINs for author, category and rating."
- "Write test.php that does add/read/update/delete on every DAO, tests the constraints and a rolled-back
  transaction, and cleans up after itself."

**Cases where the AI was wrong**
1. *What:* `BaseDao::update()` returned `0` when a form was saved without changes. MySQL counts only
   *changed* rows by default, so in milestone 3 the service would treat an unchanged save as "not found".
   *How noticed:* tested `update(['name' => 'Pita'], 1)` on a category that is already called Pita.
   *Fix:* turned on the `ATTR_FOUND_ROWS` PDO option, so `rowCount()` returns matched rows (now `1`;
   a missing id still returns `0`).
2. *What:* the first version of that fix used `PDO::MYSQL_ATTR_FOUND_ROWS`, which prints a deprecation
   warning on PHP 8.5. The replacement `Pdo\Mysql::ATTR_FOUND_ROWS` does not exist before PHP 8.4,
   and `composer.json` allows PHP 8.2.
   *How noticed:* the warning showed up in the `test.php` output.
   *Fix:* use `Pdo\Mysql::ATTR_FOUND_ROWS` when that class exists, otherwise the old constant.

## Milestone 3 - Services, routes, OpenAPI, external API

**Tools used:** Claude Code (Claude Opus) in the terminal - `BaseService` and the 7 entity services,
FlightPHP routes, the error handler, `MealDbService` for TheMealDB, and the swagger-php attributes.
The structure follows the course reference project (weeks 04-06: `BaseService`, `utils/Validator.php`,
`utils/exceptions.php`, `Flight::map('error')`, `OpenMeteoService`, `public/v1/docs`). Everything was tested
against local MySQL with a curl script that calls every endpoint with valid data and with each broken rule
(about 90 requests), plus TheMealDB with an unreachable URL and a wrong URL, a wrong DB name for the 500 case,
and "Try it out" in Swagger UI.

**Most important prompts**
- "Write BaseService like the week-04 reference and one service per entity with real business rules
  (unique names/emails, last admin, delete only unused categories/ingredients, one review per user and recipe,
  no review of your own recipe, recipe + ingredients in one transaction). Services are the only DAO callers."
- "Write thin FlightPHP routes for full CRUD of all entities and one error handler that maps the exceptions
  to 400/404/503/500 JSON without leaking SQL or stack traces."
- "Write MealDbService for TheMealDB (search, categories, filter, lookup, random) with a timeout from Config,
  error_log on failure and a friendly 503; map the 20 strIngredient/strMeasure columns into a list."
- "Document every endpoint with swagger-php attributes, one Paths class per route file, and add Swagger UI."

**Cases where the AI was wrong**
1. *What:* "Try it out" in Swagger UI would have called `http://localhost:8000/backend//categories/1` (two
   slashes), which FlightPHP answers with 404. `swagger.php` (taken over from the reference project) built the
   server URL with a trailing slash, and every documented path starts with `/`.
   *How noticed:* the generated JSON showed `"url": "http://localhost:8000/backend/"`; `curl .../backend//categories/1`
   returned `{"error":"Endpoint not found."}`.
   *Fix:* `rtrim($path, '/')` when defining `API_BASE_URL`; checked in the browser that Swagger now calls
   `/backend/categories/1` and gets 200.
2. *What:* in the curl test script, the "recipe without instructions" test passed for the wrong reason. The body
   was written in single quotes with `$CID` inside, so the shell did not replace the variable and the JSON was
   invalid. The API correctly answered 400 "The request body is not valid JSON", so the expected status matched,
   but the "instructions" rule was never tested.
   *How noticed:* read the response text next to the status instead of only the OK/FAIL column.
   *Fix:* ran the request again with valid JSON and got 400 "Field 'instructions' is required.". Lesson: a test
   for an error case must check the message, not only the status code.

## Milestone 4 - Authentication, authorization, middleware, logging, connected frontend

**Tools used:** Claude Code in the terminal - `AuthService` and the JWT login, the four middleware classes,
`Logger`, the role and ownership rules in the services, and the frontend JavaScript (`rest-client.js`, `auth.js`,
`app.js`, one page file per view). The structure follows the course reference project (weeks 07-10:
`AuthMiddleware`, `RoleMiddleware`, `RequestLogMiddleware`, `ErrorMiddleware`, `Logger`, `check_owner()`,
`RestClient`, `Auth`, `pages/*.js`). Tested against local MySQL with curl (401 without/with a changed token, 403 by
role and by owner, ids taken from the token) and in a real browser as a user and as an admin (every page, every
add/edit/delete, 390 px mobile width).

**Most important prompts**
- "Read the M4 requirements and the reference repo weeks 07-10. Add register/login with bcrypt and JWT, an
  AuthMiddleware on one protected route group, a reusable RoleMiddleware, request-logging and error-handling
  middleware and a Logger for info.log and error.log."
- "Write the permission matrix for Sofra: admins everything; users read everything, change only their own recipes,
  reviews and favorites. The owner always comes from the token, never from the body."
- "Connect every view to the API with AJAX through one RestClient: JWT on every request, 401 goes to login, 403
  shows a message, admin-only menu and buttons, no static data left in the views."
- "Test it in the browser as amra (user) and amel (admin) and report what fails."

**Cases where the AI was wrong**
1. *What:* the recipe details page showed a recipe without its instructions and without the number of servings.
   The details view used `id="recipe-instructions"` and `id="recipe-servings"`, and the recipe form in `recipes.html`
   already had fields with the same ids. spapp keeps every loaded view in the DOM, so `$("#recipe-instructions")`
   found the hidden form field instead of the details page.
   *How noticed:* browser test - opening a recipe after visiting the recipes page showed 0 paragraphs of instructions.
   *Fix:* renamed the ids in the details view to `details-*`, checked all views for duplicate ids with a small script
   and added rule 19 to AGENTS.md.
2. *What:* a PHP fatal error could still reach the client as an HTML page with a stack trace, file paths and status
   200, although `ErrorMiddleware` is supposed to hide all of that. `ErrorMiddleware` only sees exceptions; a fatal
   error (here: "Maximum execution time exceeded" while a DNS lookup for TheMealDB was hanging) is printed by PHP itself.
   *How noticed:* ran `GET /world/search` from a shell without network access and read the raw response instead of
   only the status code.
   *Fix:* `display_errors` is switched off and `log_errors` on at the top of `backend/index.php`, so PHP's own
   messages go to the server log and never into a response.
3. *What:* log lines were one hour behind the `created_at` values in MySQL (PHP used UTC, MySQL local time), which
   would make it hard to match a log entry to an action at the defense.
   *How noticed:* compared the time of a `POST /favorites` line in `info.log` with the row it created.
   *Fix:* `date_default_timezone_set('Europe/Sarajevo')` in `backend/index.php`.
4. *What:* choosing a category on the World kitchen page drew every meal of that category at once (168 cards with
   pictures for "Dessert").
   *How noticed:* browser test counted the result cards.
   *Fix:* the page shows the first 24 and a note "Showing 24 of 168 meals".

## Milestone 5 - Frontend MVC, validation, deployment

**Tools used:** Claude Code in the terminal - split of the page scripts into services and controllers, `validation.js`,
the security headers, the `Dockerfile` and `docs/DEPLOYMENT.md`. The structure follows the course reference project
(weeks 11-13). Tested with the production image and a MySQL container: curl for the server rules and an automated browser
run through the forms as a user and as an admin, checking which requests were sent.

**Most important prompts**
- "Do milestone 5: read the requirements, find out what is missing and prepare the best way to deploy it."

**Cases where the AI was wrong**
1. *What:* the first `Dockerfile` used `php:8.3-apache` like the reference project, and the build failed.
   `composer.lock` was created on PHP 8.5 and contains Symfony packages that need PHP 8.4.1 or newer.
   *How noticed:* `composer install` stopped the image build.
   *Fix:* the image uses PHP 8.4 and the README names the real minimum version.
2. *What:* the `.htaccess` from milestone 4 sent only non-existing files to `index.php`, so on Apache anybody could open
   `/backend/logs/info.log` and `error.log` (which contain email addresses).
   *How noticed:* requested the file from the running container and got `200` with the log lines.
   *Fix:* `.htaccess` answers `403` for config, logs, source code, `vendor/` and the Composer files.
3. *What:* after an invalid submit, the next click on "Save" did nothing. The error message disappeared when the field lost
   focus, the modal became smaller and the button moved away during the click.
   *How noticed:* the browser test sent no `POST /categories` after the name was corrected.
   *Fix:* `Validation.attach()` checks a red field again on every `input` event, so the message is gone before the click.
