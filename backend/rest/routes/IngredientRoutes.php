<?php
/**
 * PRESENTATION LAYER - ingredients
 * Routes only read the request, call the service and send JSON. Errors are turned into JSON
 * by ErrorMiddleware (see index.php).
 * Every route here is inside the protected group in index.php -> AuthMiddleware already ran,
 * so Flight::get('user') is the logged-in user (from the JWT, never from the request body).
 * Permissions: everybody reads; only ADMINS create, change and delete (RoleMiddleware -> 403).
 * OpenAPI documentation: public/v1/docs/paths/IngredientPaths.php
 */

Flight::route('GET /ingredients', function () {
    // ?search=on -> autocomplete in the recipe form
    Flight::json(Flight::ingredient_service()->search(Flight::request()->query['search'] ?? ''));
});

Flight::route('GET /ingredients/@id:[0-9]+', function ($id) {
    Flight::json(Flight::ingredient_service()->get_by_id($id));
});

Flight::route('POST /ingredients', function () {
    Flight::json(Flight::ingredient_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /ingredients/@id:[0-9]+', function ($id) {
    Flight::json(Flight::ingredient_service()->update(Flight::request()->data->getData(), $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /ingredients/@id:[0-9]+', function ($id) {
    Flight::ingredient_service()->delete($id);
    Flight::json(['message' => 'Ingredient deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
