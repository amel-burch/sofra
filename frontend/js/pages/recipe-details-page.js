/*
 * Recipe details: recipe + ingredients + reviews + favorite button.
 * The id of the recipe comes from the page that opened it (localStorage, see Utils.openRecipe).
 * Users write one review per recipe; if they already did, the form edits it (PUT).
 */
const RecipeDetailsPage = {
    recipeId: null,
    recipe: null,
    favoriteId: null,       // id of MY favorite row for this recipe, null when it is not saved

    init: function () {
        RecipeDetailsPage.recipeId = localStorage.getItem("sofra_recipe_id");
        if (!RecipeDetailsPage.recipeId) {
            window.location.hash = "#recipes";
            return;
        }

        $("#review-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            RecipeDetailsPage.saveReview(Utils.formData("#review-form"));
        });
        $("#review-list").off("click").on("click", ".btn-delete-review", function () {
            RecipeDetailsPage.deleteReview($(this).data("id"));
        });
        $("#recipe-favorite-button").off("click").on("click", RecipeDetailsPage.toggleFavorite);
        $("#recipe-edit-button").off("click").on("click", function () {
            localStorage.setItem("sofra_edit_recipe_id", RecipeDetailsPage.recipeId);
            window.location.hash = "#recipes";
        });

        RecipeDetailsPage.loadRecipe();
    },

    loadRecipe: function () {
        RestClient.get("recipes/" + RecipeDetailsPage.recipeId, function (recipe) {
            RecipeDetailsPage.recipe = recipe;
            RecipeDetailsPage.renderRecipe(recipe);
            RecipeDetailsPage.loadReviews();
            RecipeDetailsPage.loadFavorite();
        }, function (message) {
            toastr.error(message);              // e.g. the recipe was deleted in the meantime (404)
            window.location.hash = "#recipes";
        });
    },

    renderRecipe: function (recipe) {
        const style = Utils.categoryStyle(recipe.category_name);
        const banner = recipe.image_url
            ? `<img src="${Utils.escape(recipe.image_url)}" alt="">`
            : `<i class="bi ${style.icon}"></i>`;

        $("#details-header").html(`
            <div class="recipe-banner recipe-banner-lg ${style.css} mb-3">${banner}</div>
            <span class="badge text-bg-light mb-2">${Utils.escape(recipe.category_name)}</span>
            <h1 class="page-title mb-1">${Utils.escape(recipe.title)}</h1>
            <p class="text-muted">${Utils.escape(recipe.description)}</p>
            <div class="d-flex flex-wrap gap-3 mb-4 recipe-meta">
                <span><i class="bi bi-person me-1"></i>${Utils.escape(recipe.author_name)}</span>
                <span><i class="bi bi-clock me-1"></i>${Number(recipe.prep_minutes)} min prep · ${Number(recipe.cook_minutes)} min cook</span>
                <span><i class="bi bi-people me-1"></i>${Number(recipe.servings)} servings</span>
                <span><i class="bi bi-bar-chart me-1"></i>${Utils.escape(recipe.difficulty)}</span>
                <span><i class="bi bi-calendar3 me-1"></i>${Utils.formatDate(recipe.created_at)}</span>
            </div>`);

        // One paragraph per line of the instructions
        $("#details-instructions").html(String(recipe.instructions).split(/\n+/)
            .filter(line => line.trim() !== "")
            .map(line => "<p>" + Utils.escape(line) + "</p>").join(""));

        $("#details-servings").text("· " + Number(recipe.servings) + " servings");
        $("#details-ingredients").html(recipe.ingredients.length === 0
            ? '<li class="text-muted">No ingredients listed.</li>'
            : recipe.ingredients.map(row => `
                <li class="d-flex justify-content-between">
                    <span>${Utils.escape(row.ingredient_name)}${row.note ? ' <span class="text-muted small">(' + Utils.escape(row.note) + ")</span>" : ""}</span>
                    <span class="text-muted">${Utils.quantity(row.quantity)} ${Utils.escape(row.unit)}</span>
                </li>`).join(""));

        // Role-based UI: only the author and admins can edit; the author cannot review the own recipe
        $("#recipe-edit-button").toggleClass("d-none", !Auth.canEdit(recipe.user_id));
        $("#review-form").toggleClass("d-none", Number(recipe.user_id) === Number(Auth.getUser().id));
    },

    /* ---------- Reviews ---------- */

    loadReviews: function () {
        RestClient.get("recipes/" + RecipeDetailsPage.recipeId + "/reviews", function (reviews) {
            const user = Auth.getUser();

            if (reviews.length === 0) {
                $("#recipe-review-summary").html('<span class="text-muted">No reviews yet</span>');
            } else {
                const average = reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length;
                $("#recipe-review-summary").html(Utils.ratingBadge(average) + " (" + reviews.length + ")");
            }

            // Already reviewed? Then the form shows my review and saving it is an update
            $("#review-form")[0].reset();
            $("#review-form [name=id]").val("");
            $("#review-submit").text("Post");
            const mine = reviews.find(review => Number(review.user_id) === Number(user.id));
            if (mine) {
                Utils.fillForm("#review-form", { id: mine.id, rating: mine.rating, comment: mine.comment });
                $("#review-submit").text("Update");
            }

            $("#review-list").html(reviews.length === 0
                ? '<p class="text-muted mb-0">Be the first to review this recipe.</p>'
                : reviews.map(review => `
                    <div class="d-flex gap-3 mb-3">
                        <span class="avatar">${Utils.escape(Utils.initials(review.user_name))}</span>
                        <div class="flex-grow-1">
                            <div class="fw-semibold">${Utils.escape(review.user_name)} <span class="rating small ms-1">${Utils.stars(review.rating)}</span></div>
                            <div class="text-muted small mb-1">${Utils.formatDate(review.created_at)}</div>
                            <div>${Utils.escape(review.comment)}</div>
                        </div>
                        ${Auth.canEdit(review.user_id)
                            ? `<button class="btn btn-sm btn-light text-danger align-self-start btn-delete-review" data-id="${review.id}" title="Delete"><i class="bi bi-trash"></i></button>`
                            : ""}
                    </div>`).join(""));
        });
    },

    saveReview: function (review) {
        const done = function () {
            toastr.success("Review saved.");
            RecipeDetailsPage.loadReviews();
        };
        if (review.id) {
            RestClient.put("reviews/" + review.id, { rating: review.rating, comment: review.comment }, done);
        } else {
            // No user_id in the body: the backend takes the author from the token
            RestClient.post("reviews", { recipe_id: RecipeDetailsPage.recipeId, rating: review.rating, comment: review.comment }, done);
        }
    },

    deleteReview: function (id) {
        RestClient.delete("reviews/" + id, function () {
            toastr.success("Review deleted.");
            RecipeDetailsPage.loadReviews();
        });
    },

    /* ---------- Favorite ---------- */

    loadFavorite: function () {
        RestClient.get("users/" + Auth.getUser().id + "/favorites", function (favorites) {
            const mine = favorites.find(favorite => Number(favorite.recipe_id) === Number(RecipeDetailsPage.recipeId));
            RecipeDetailsPage.favoriteId = mine ? mine.id : null;
            $("#recipe-favorite-button").html(mine
                ? '<i class="bi bi-heart-fill me-1"></i> Saved - remove from favorites'
                : '<i class="bi bi-heart me-1"></i> Save to favorites');
        });
    },

    toggleFavorite: function () {
        if (RecipeDetailsPage.favoriteId !== null) {
            RestClient.delete("favorites/" + RecipeDetailsPage.favoriteId, function () {
                toastr.info("Removed from favorites.");
                RecipeDetailsPage.loadFavorite();
            });
        } else {
            RestClient.post("favorites", { recipe_id: RecipeDetailsPage.recipeId }, function () {
                toastr.success("Saved to favorites.");
                RecipeDetailsPage.loadFavorite();
            });
        }
    }
};
