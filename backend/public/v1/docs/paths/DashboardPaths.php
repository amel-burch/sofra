<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of rest/routes/DashboardRoutes.php.
 * swagger-php reads the #[OA\...] attributes; the methods are empty - they only carry the documentation.
 */
class DashboardPaths
{
    #[OA\Get(
        path: '/dashboard',
        tags: ['dashboard'],
        summary: 'Numbers for the dashboard of the logged-in user',
        description: 'Same URL, different data: "my_recipes" and "my_favorites" belong to the user from the token, and the "admin" block is only sent to admins.',
        responses: [
            new OA\Response(response: 200, description: 'Dashboard numbers', content: new OA\JsonContent(ref: '#/components/schemas/DashboardStats')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function getDashboard() {}
}
