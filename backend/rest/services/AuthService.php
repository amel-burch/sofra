<?php
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../../utils/Roles.php';
require_once __DIR__ . '/../../config/config.php';

use Firebase\JWT\JWT;

/**
 * Registration, login and the logged-in user's own profile.
 * Creating/checking users is done by UserService and UserDao - this class adds the JWT part.
 */
class AuthService
{
    private $user_service;
    private $user_dao;

    public function __construct($user_service = null, $user_dao = null)
    {
        $this->user_service = $user_service ?? new UserService();
        $this->user_dao = $user_dao ?? new UserDao();
    }

    /** Create a normal user account and log the user in immediately. */
    public function register($data)
    {
        if (!is_array($data)) {
            throw new ValidationException('The request body must be a JSON object.');
        }
        Validator::required($data, ['first_name', 'last_name', 'email', 'password']);
        if (isset($data['password_repeat']) && $data['password_repeat'] !== $data['password']) {
            throw new ValidationException('Passwords do not match.');
        }

        // Rule: everybody who registers is a normal USER - never trust a "role" sent by the client
        $data['role'] = Roles::USER;
        $data['email'] = strtolower(trim($data['email']));
        $user = $this->user_service->add($data);     // validates + hashes the password (bcrypt)

        Logger::info("REGISTER user={$user['id']} email={$user['email']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function login($data)
    {
        if (!is_array($data)) {
            throw new ValidationException('The request body must be a JSON object.');
        }
        Validator::required($data, ['email', 'password']);
        $email = strtolower(trim($data['email']));
        $user = $this->user_dao->get_by_email($email);       // the only query that returns the password hash

        // Same message for "unknown email" and "wrong password" - do not tell attackers which emails exist
        if (!$user || !password_verify($data['password'], $user['password'])) {
            Logger::error("LOGIN FAILED email=$email");
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password']);                            // never send the hash to the client
        Logger::info("LOGIN user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    /** The logged-in user's own account. */
    public function get_profile($user_id)
    {
        return $this->user_service->get_by_id($user_id);
    }

    /**
     * Users may change their name, city and password - NOT their email or role.
     * A new token is returned, because the name shown in the UI is read from the token.
     */
    public function update_profile($user_id, $data)
    {
        if (!is_array($data)) {
            throw new ValidationException('The request body must be a JSON object.');
        }
        if (!empty($data['password']) && ($data['password_repeat'] ?? null) !== $data['password']) {
            throw new ValidationException('Passwords do not match.');
        }
        $changes = [];
        foreach (['first_name', 'last_name', 'city', 'password'] as $field) {     // whitelist
            if (array_key_exists($field, $data)) {
                $changes[$field] = $data[$field];
            }
        }
        $user = $this->user_service->update($changes, $user_id);
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    /**
     * A JWT has 3 parts: header.payload.signature
     * The payload is only Base64 encoded (anybody can READ it) - never put secrets in it.
     * The signature (made with JWT_SECRET) proves that WE created it and nobody changed it.
     */
    private function create_token($user)
    {
        $payload = [
            'user' => [
                'id' => (int) $user['id'],
                'email' => $user['email'],
                'first_name' => $user['first_name'],
                'last_name' => $user['last_name'],
                'role' => $user['role']
            ],
            'iat' => time(),                                   // issued at
            'exp' => time() + (int) Config::JWT_EXPIRATION()   // expires - without it a token is valid forever
        ];
        return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }
}
