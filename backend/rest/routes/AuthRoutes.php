<?php
/**
 * PRESENTATION LAYER - authentication
 * register and login are PUBLIC (no token yet); /auth/me needs a valid token (route-level middleware).
 * OpenAPI documentation: public/v1/docs/paths/AuthPaths.php
 */

Flight::route('POST /auth/register', function () {
    Flight::json(Flight::auth_service()->register(Flight::request()->data->getData()), 201);
});

Flight::route('POST /auth/login', function () {
    Flight::json(Flight::auth_service()->login(Flight::request()->data->getData()));
});

Flight::route('GET /auth/me', function () {
    Flight::json(Flight::auth_service()->get_profile(Flight::get('user')['id']));
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /auth/me', function () {
    Flight::json(Flight::auth_service()->update_profile(Flight::get('user')['id'], Flight::request()->data->getData()));
})->addMiddleware(new AuthMiddleware());
