<?php
/**
 * PRESENTATION LAYER - favorites
 * Routes only read the request, call the service and send JSON. Errors are turned into JSON
 * by ErrorMiddleware (see index.php).
 * Every route here is inside the protected group in index.php -> AuthMiddleware already ran,
 * so Flight::get('user') is the logged-in user (from the JWT, never from the request body).
 * Permissions: users see and change only their OWN favorites, admins all (checked in the service).
 * The owner is always the logged-in user (from the token).
 * OpenAPI documentation: public/v1/docs/paths/FavoritePaths.php
 */

Flight::route('GET /favorites', function () {
    // same URL, different data: admin -> all favorites, user -> only their own
    Flight::json(Flight::favorite_service()->get_all(Flight::get('user')));
});

Flight::route('GET /favorites/@id:[0-9]+', function ($id) {
    Flight::json(Flight::favorite_service()->get_by_id($id, Flight::get('user')));
});

Flight::route('POST /favorites', function () {
    Flight::json(Flight::favorite_service()->add(Flight::request()->data->getData(), Flight::get('user')), 201);
});

Flight::route('PUT /favorites/@id:[0-9]+', function ($id) {
    Flight::json(Flight::favorite_service()->update(Flight::request()->data->getData(), $id, Flight::get('user')));
});

Flight::route('DELETE /favorites/@id:[0-9]+', function ($id) {
    Flight::favorite_service()->delete($id, Flight::get('user'));
    Flight::json(['message' => 'Favorite deleted.']);
});
