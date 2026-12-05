<?php
/**
 * PRESENTATION LAYER - categories
 * Routes only read the request, call the service and send JSON. Errors are turned into JSON
 * by ErrorMiddleware (see index.php).
 * Every route here is inside the protected group in index.php -> AuthMiddleware already ran,
 * so Flight::get('user') is the logged-in user (from the JWT, never from the request body).
 * Permissions: everybody reads; only ADMINS create, change and delete (RoleMiddleware -> 403).
 * OpenAPI documentation: public/v1/docs/paths/CategoryPaths.php
 */

Flight::route('GET /categories', function () {
    Flight::json(Flight::category_service()->get_all());
});

Flight::route('GET /categories/@id:[0-9]+', function ($id) {
    Flight::json(Flight::category_service()->get_by_id($id));
});

Flight::route('POST /categories', function () {
    Flight::json(Flight::category_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /categories/@id:[0-9]+', function ($id) {
    Flight::json(Flight::category_service()->update(Flight::request()->data->getData(), $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /categories/@id:[0-9]+', function ($id) {
    Flight::category_service()->delete($id);
    Flight::json(['message' => 'Category deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
