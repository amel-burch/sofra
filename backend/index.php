<?php
/*
 * Entry point of the REST API. Every request to /backend/... ends here (see .htaccess / server.php).
 *
 *   HTTP request -> [middleware] -> routes (presentation) -> services (business logic) -> dao (data access) -> MySQL
 */
require __DIR__ . '/vendor/autoload.php';

// PHP's own error output (fatal errors, warnings) contains file paths and stack traces.
// It must never reach the client - it goes to the server's PHP error log instead.
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// Log lines and MySQL timestamps should show the same (local) time
date_default_timezone_set('Europe/Sarajevo');

if (!file_exists(__DIR__ . '/config/config.php')) {
    http_response_code(500);
    header('Content-Type: application/json');
    exit(json_encode(['error' => 'Missing backend/config/config.php - copy config.example.php to config.php.']));
}

require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/CategoryService.php';
require_once __DIR__ . '/rest/services/IngredientService.php';
require_once __DIR__ . '/rest/services/RecipeService.php';
require_once __DIR__ . '/rest/services/RecipeIngredientService.php';
require_once __DIR__ . '/rest/services/ReviewService.php';
require_once __DIR__ . '/rest/services/FavoriteService.php';
require_once __DIR__ . '/rest/services/MealDbService.php';
require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/rest/services/DashboardService.php';

require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
require_once __DIR__ . '/middleware/SecurityHeadersMiddleware.php';
require_once __DIR__ . '/utils/Roles.php';

// Register services once, use them in every route: Flight::recipe_service()->...
Flight::register('user_service', 'UserService');
Flight::register('category_service', 'CategoryService');
Flight::register('ingredient_service', 'IngredientService');
Flight::register('recipe_service', 'RecipeService');
Flight::register('recipe_ingredient_service', 'RecipeIngredientService');
Flight::register('review_service', 'ReviewService');
Flight::register('favorite_service', 'FavoriteService');
Flight::register('mealdb_service', 'MealDbService');
Flight::register('auth_service', 'AuthService');
Flight::register('dashboard_service', 'DashboardService');

/* ---------- Global middleware (runs for EVERY request) ---------- */

// 1. Request logging: every request -> logs/info.log
$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

// Security headers on every response (also on 401, 404 and 500)
$security_headers = new SecurityHeadersMiddleware();
Flight::before('start', function () use ($security_headers) {
    $security_headers->before();
});

// 2. Error handling: every unhandled exception -> JSON response (+ logs/error.log)
$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

/*
 * 3. Broken JSON in the body would silently become an empty array ("Field 'x' is required").
 *    Tell the client the real problem instead.
 */
Flight::before('start', function () {
    $body = Flight::request()->getBody();
    if (in_array(Flight::request()->method, ['POST', 'PUT', 'PATCH']) && trim($body) !== '') {
        json_decode($body);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new ValidationException('The request body is not valid JSON.');
        }
    }
});

/* ---------- Public routes (no token needed) ---------- */

Flight::route('GET /', function () {
    Flight::json(['app' => 'Sofra API', 'message' => 'The backend is running.', 'docs' => 'public/v1/docs/']);
});
require_once __DIR__ . '/rest/routes/AuthRoutes.php';

/* ---------- Protected routes ----------
 * AuthMiddleware runs before EVERY route in this group: written once, impossible to forget (401).
 * Admin-only routes additionally have  ->addMiddleware(new RoleMiddleware([Roles::ADMIN]))  (403).
 * "Is this YOUR recipe/review/favorite?" is checked in the services (check_owner -> 403).
 */
Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/UserRoutes.php';
    require_once __DIR__ . '/rest/routes/CategoryRoutes.php';
    require_once __DIR__ . '/rest/routes/IngredientRoutes.php';
    require_once __DIR__ . '/rest/routes/RecipeRoutes.php';
    require_once __DIR__ . '/rest/routes/RecipeIngredientRoutes.php';
    require_once __DIR__ . '/rest/routes/ReviewRoutes.php';
    require_once __DIR__ . '/rest/routes/FavoriteRoutes.php';
    require_once __DIR__ . '/rest/routes/WorldKitchenRoutes.php';
    require_once __DIR__ . '/rest/routes/DashboardRoutes.php';
}, [new AuthMiddleware()]);

Flight::start();
