/*
 * My favorites: recipes saved by the logged-in user (GET /users/{me}/favorites).
 */
const FavoritesPage = {
    init: function () {
        FavoritesPage.load();
        $("#favorite-list").off("click").on("click", ".btn-remove-favorite", function () {
            FavoritesPage.remove($(this).data("id"));
        });
    },

    load: function () {
        RestClient.get("users/" + Auth.getUser().id + "/favorites", function (favorites) {
            if (favorites.length === 0) {
                $("#favorite-list").html('<div class="col-12"><div class="empty-state"><i class="bi bi-heart"></i>No favorites yet. Tap the heart on a recipe to save it.</div></div>');
                return;
            }
            $("#favorite-list").html(favorites.map(function (favorite) {
                const style = Utils.categoryStyle(favorite.category_name);
                return `
                    <div class="col-12 col-sm-6 col-xl-4 col-xxl-3">
                        <div class="card recipe-card">
                            <div class="recipe-banner ${style.css}"><i class="bi ${style.icon}"></i></div>
                            <div class="card-body d-flex flex-column">
                                <span class="badge text-bg-light align-self-start mb-2">${Utils.escape(favorite.category_name)}</span>
                                <div class="recipe-title">${Utils.escape(favorite.recipe_title)}</div>
                                <div class="recipe-meta mb-3"><i class="bi bi-heart-fill me-1"></i>Saved ${Utils.formatDate(favorite.created_at)}</div>
                                <div class="d-flex gap-1 mt-auto">
                                    <a href="#" class="btn btn-sm btn-outline-primary flex-grow-1 open-recipe" data-id="${favorite.recipe_id}">View recipe</a>
                                    <button class="btn btn-sm btn-light text-danger btn-remove-favorite" data-id="${favorite.id}" title="Remove from favorites"><i class="bi bi-heartbreak"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>`;
            }).join(""));
        });
    },

    remove: function (id) {
        RestClient.delete("favorites/" + id, function () {
            toastr.info("Removed from favorites.");
            FavoritesPage.load();
        });
    }
};
