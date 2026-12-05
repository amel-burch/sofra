<?php
/**
 * PRESENTATION LAYER - dashboard numbers
 * Personalised: "my recipes / my favorites" come from the token; admins get an extra "admin" block.
 * OpenAPI documentation: public/v1/docs/paths/DashboardPaths.php
 */

Flight::route('GET /dashboard', function () {
    Flight::json(Flight::dashboard_service()->get_stats(Flight::get('user')));
});
