<?php
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/exceptions.php';

/**
 * ERROR HANDLING middleware - catches every exception that was not handled elsewhere.
 *
 * Registered once in index.php:  Flight::map('error', [new ErrorMiddleware(), 'handle'])
 *
 *  - HttpException (thrown on purpose by services/middleware) -> its status code + its message
 *  - duplicate / foreign key violation that slipped past the service rules -> 400
 *  - anything else (PDOException, bug) -> 500 + a GENERIC message
 *  - 401/403 (rejected requests), database errors and 500s are written to logs/error.log
 *  - the client NEVER sees stack traces, SQL or file paths
 */
class ErrorMiddleware
{
    public function handle(Throwable $e)
    {
        if ($e instanceof HttpException) {
            $status = $e->get_status();
            $message = $e->getMessage();
            if (in_array($status, [401, 403])) {
                $this->log($status, $message);          // rejected requests
            }
        } elseif ($e instanceof PDOException && $e->getCode() === '23000') {
            $status = 400;
            $message = 'The data conflicts with existing records (duplicate or missing related entity).';
            $this->log($status, $this->describe($e));   // database error
        } else {
            $status = 500;
            $message = 'Something went wrong on the server. Please try again later.';
            $this->log($status, $this->describe($e));   // full details only in OUR log
        }

        $this->send_json($status, ['error' => $message]);
    }

    public function not_found()
    {
        $this->send_json(404, ['error' => 'Endpoint not found.']);
    }

    /** "PDOException: SQLSTATE[...] (RecipeDao.php:42)" - class, message, file and line */
    private function describe(Throwable $e)
    {
        return sprintf('%s: %s (%s:%d)', get_class($e), $e->getMessage(), basename($e->getFile()), $e->getLine());
    }

    private function log($status, $message)
    {
        $request = Flight::request();
        $user = Flight::has('user') ? Flight::get('user') : null;
        Logger::error(sprintf(
            '%s %s %d user=%s role=%s %s',
            $request->method,
            parse_url($request->url, PHP_URL_PATH),
            $status,
            $user['id'] ?? '-',
            $user['role'] ?? '-',
            $message
        ));
    }

    private function send_json($status, $body)
    {
        Flight::response()
            ->clearBody()
            ->status($status)
            ->header('Content-Type', 'application/json')
            ->write(json_encode($body))
            ->send();
    }
}
