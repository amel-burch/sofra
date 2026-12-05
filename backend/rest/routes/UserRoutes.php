<?php
/**
 * PRESENTATION LAYER - users
 * Routes only read the request, call the service and send JSON. Errors are turned into JSON
 * by ErrorMiddleware (see index.php).
 * Every route here is inside the protected group in index.php -> AuthMiddleware already ran,
 * so Flight::get('user') is the logged-in user (from the JWT, never from the request body).
 * Permissions: managing accounts is ADMIN only (users change their own data through /auth/me).
 * OpenAPI documentation: public/v1/docs/paths/UserPaths.php
 */

Flight::route('GET /users', function () {
    Flight::json(Flight::user_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_service()->get_by_id($id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('POST /users', function () {
    Flight::json(Flight::user_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /users/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_service()->update(Flight::request()->data->getData(), $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
    Flight::user_service()->delete($id, Flight::get('user'));
    Flight::json(['message' => 'User deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

// Not admin-only: the service lets users read only their OWN list (403 otherwise)
Flight::route('GET /users/@id:[0-9]+/favorites', function ($id) {
    Flight::json(Flight::favorite_service()->get_by_user($id, Flight::get('user')));
});
