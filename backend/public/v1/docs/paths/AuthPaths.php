<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of rest/routes/AuthRoutes.php.
 * swagger-php reads the #[OA\...] attributes; the methods are empty - they only carry the documentation.
 * Keep it in sync with the routes: one method per endpoint.
 */
class AuthPaths
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['auth'],
        summary: 'Create an account (the role is always "user") and log in',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['first_name', 'last_name', 'email', 'password'],
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', example: 'Lejla'),
                    new OA\Property(property: 'last_name', type: 'string', example: 'Begić'),
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'lejla.b@sofra.ba'),
                    new OA\Property(property: 'city', type: 'string', nullable: true, example: 'Sarajevo'),
                    new OA\Property(property: 'password', type: 'string', format: 'password', example: 'Secret123'),
                    new OA\Property(property: 'password_repeat', type: 'string', format: 'password', example: 'Secret123')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'The new user and a JWT', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data, passwords do not match or the email is already used', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function postAuthRegister() {}

    #[OA\Post(
        path: '/auth/login',
        tags: ['auth'],
        summary: 'Log in and get a JWT',
        description: 'Copy the "token" from the response and click "Authorize" at the top of this page.',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email', 'password'],
                properties: [
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'amra@sofra.ba'),
                    new OA\Property(property: 'password', type: 'string', format: 'password', example: 'User123!')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'The user and a JWT', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Email or password missing', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Invalid email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function postAuthLogin() {}

    #[OA\Get(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'The logged-in user\'s own account',
        responses: [
            new OA\Response(response: 200, description: 'The user from the token', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function getAuthMe() {}

    #[OA\Put(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Change your own name, city or password',
        description: 'Email and role cannot be changed here - they are ignored if sent. Returns a new token, because the name is part of it.',
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', example: 'Amra'),
                    new OA\Property(property: 'last_name', type: 'string', example: 'Hadžić'),
                    new OA\Property(property: 'city', type: 'string', nullable: true, example: 'Mostar'),
                    new OA\Property(property: 'password', type: 'string', format: 'password', description: 'Optional - only when changing it'),
                    new OA\Property(property: 'password_repeat', type: 'string', format: 'password')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'The updated user and a new JWT', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or passwords do not match', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function putAuthMe() {}
}
