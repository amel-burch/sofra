<?php
/**
 * PRESENTATION LAYER - recipe ingredients (M:N rows)
 * Routes only read the request, call the service and send JSON. Errors are turned into JSON
 * by ErrorMiddleware (see index.php).
 * Every route here is inside the protected group in index.php -> AuthMiddleware already ran,
 * so Flight::get('user') is the logged-in user (from the JWT, never from the request body).
 * Permissions: everybody reads; only the AUTHOR of the recipe or an admin changes its rows
 * (checked in the service, because the owner is known only after loading the recipe).
 * OpenAPI documentation: public/v1/docs/paths/RecipeIngredientPaths.php
 */

Flight::route('GET /recipe-ingredients', function () {
    Flight::json(Flight::recipe_ingredient_service()->get_all());
});

Flight::route('GET /recipe-ingredients/@id:[0-9]+', function ($id) {
    Flight::json(Flight::recipe_ingredient_service()->get_by_id($id));
});

Flight::route('POST /recipe-ingredients', function () {
    Flight::json(Flight::recipe_ingredient_service()->add(Flight::request()->data->getData(), Flight::get('user')), 201);
});

Flight::route('PUT /recipe-ingredients/@id:[0-9]+', function ($id) {
    Flight::json(Flight::recipe_ingredient_service()->update(Flight::request()->data->getData(), $id, Flight::get('user')));
});

Flight::route('DELETE /recipe-ingredients/@id:[0-9]+', function ($id) {
    Flight::recipe_ingredient_service()->delete($id, Flight::get('user'));
    Flight::json(['message' => 'Recipe ingredient deleted.']);
});
