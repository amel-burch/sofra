<?php
/**
 * SECURITY HEADERS middleware - adds HTTP headers that tell the browser to be careful.
 *
 * Registered once in index.php:  Flight::before('start', ...)
 */
class SecurityHeadersMiddleware
{
    public function before()
    {
        $response = Flight::response();

        // Do not guess the content type (a JSON answer must never be run as HTML/JS)
        $response->header('X-Content-Type-Options', 'nosniff');
        // Our API must not be shown inside a frame on another site (click-jacking)
        $response->header('X-Frame-Options', 'DENY');
        // Do not send our URLs to other sites
        $response->header('Referrer-Policy', 'no-referrer');
        // API answers contain personal data - browsers and proxies must not store them
        $response->header('Cache-Control', 'no-store');
    }
}
