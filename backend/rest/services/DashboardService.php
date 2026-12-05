<?php
require_once __DIR__ . '/../dao/RecipeDao.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../dao/ReviewDao.php';
require_once __DIR__ . '/../dao/FavoriteDao.php';
require_once __DIR__ . '/../dao/CategoryDao.php';
require_once __DIR__ . '/../dao/IngredientDao.php';
require_once __DIR__ . '/../../utils/Roles.php';

/**
 * Numbers for the dashboard: general ones for everybody, personal ones for the logged-in user
 * and an extra "admin" block that only admins receive.
 */
class DashboardService
{
    private $recipe_dao;
    private $user_dao;
    private $review_dao;
    private $favorite_dao;
    private $category_dao;
    private $ingredient_dao;

    public function __construct()
    {
        $this->recipe_dao = new RecipeDao();
        $this->user_dao = new UserDao();
        $this->review_dao = new ReviewDao();
        $this->favorite_dao = new FavoriteDao();
        $this->category_dao = new CategoryDao();
        $this->ingredient_dao = new IngredientDao();
    }

    public function get_stats($current_user)
    {
        $average = $this->review_dao->average_rating();
        $stats = [
            'recipes' => $this->recipe_dao->count_all(),
            'cooks' => $this->user_dao->count_all(),
            'average_rating' => $average === null ? null : (float) $average,
            'my_recipes' => $this->recipe_dao->count_by_user($current_user['id']),
            'my_favorites' => $this->favorite_dao->count_by_user($current_user['id'])
        ];
        if ($current_user['role'] === Roles::ADMIN) {
            $stats['admin'] = [
                'reviews' => $this->review_dao->count_all(),
                'categories' => $this->category_dao->count_all(),
                'ingredients' => $this->ingredient_dao->count_all(),
                'admins' => $this->user_dao->count_by_role(Roles::ADMIN)
            ];
        }
        return $stats;
    }
}
