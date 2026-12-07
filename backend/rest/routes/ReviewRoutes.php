<?php
/**
 * PRESENTATION LAYER - reviews
 * Routes only read the request, call the service and send JSON. Errors are turned into JSON
 * by ErrorMiddleware (see index.php).
 * Every route here is inside the protected group in index.php -> AuthMiddleware already ran,
 * so Flight::get('user') is the logged-in user (from the JWT, never from the request body).
 * Permissions: the full list is for ADMINS (moderation); everybody writes reviews, the author is
 * taken from the token; only the author or an admin edits/deletes (checked in the service).
 * (The reviews of one recipe: GET /recipes/{id}/reviews.)
 * OpenAPI documentation: public/v1/docs/paths/ReviewPaths.php
 */

Flight::route('GET /reviews', function () {
    Flight::json(Flight::review_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /reviews/@id:[0-9]+', function ($id) {
    Flight::json(Flight::review_service()->get_by_id($id));
});

Flight::route('POST /reviews', function () {
    Flight::json(Flight::review_service()->add(Flight::request()->data->getData(), Flight::get('user')), 201);
});

Flight::route('PUT /reviews/@id:[0-9]+', function ($id) {
    Flight::json(Flight::review_service()->update(Flight::request()->data->getData(), $id, Flight::get('user')));
});

Flight::route('DELETE /reviews/@id:[0-9]+', function ($id) {
    Flight::review_service()->delete($id, Flight::get('user'));
    Flight::json(['message' => 'Review deleted.']);
});
