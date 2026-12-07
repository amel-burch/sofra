/*
 * Recipes page: cards + search/filters + add/edit/delete modals + favorite (heart) button.
 * Edit and delete buttons are shown only to the author of a recipe and to admins;
 * the backend checks the same rule again (403).
 */
const RecipesPage = {
    recipes: [],            // result of the last GET /recipes
    favorites: {},          // recipe id -> favorite id (recipes saved by the logged-in user)
    formIngredients: [],    // ingredient rows of the recipe that is open in the modal
    ingredients: [],        // all ingredients (drop-down in the modal)
    searchTimer: null,

    init: function () {
        RecipesPage.loadCategories();
        RecipesPage.loadIngredients();
        RecipesPage.load();

        // Search: wait until the user stops typing, then ask the backend
        $("#recipe-search").off("input").on("input", function () {
            clearTimeout(RecipesPage.searchTimer);
            RecipesPage.searchTimer = setTimeout(RecipesPage.load, 300);
        });
        // Category and difficulty filter the already loaded list in the browser
        $("#recipe-category-filter, #recipe-difficulty-filter").off("change").on("change", RecipesPage.render);

        $("#add-recipe-button").off("click").on("click", RecipesPage.openAddModal);
        $("#recipe-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            RecipesPage.save();
        });
        $("#recipe-ingredient-add").off("click").on("click", RecipesPage.addIngredientRow);
        $("#recipe-ingredient-list").off("click").on("click", ".btn-remove-ingredient", function () {
            RecipesPage.formIngredients.splice($(this).data("index"), 1);
            RecipesPage.renderIngredientRows();
        });
        $("#confirm-delete-recipe").off("click").on("click", RecipesPage.remove);

        $("#recipe-list").off("click")
            .on("click", ".fav-btn", function () { RecipesPage.toggleFavorite($(this).data("id")); })
            .on("click", ".btn-edit", function () { RecipesPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { RecipesPage.openDeleteModal($(this).data("id")); });

        // "Edit recipe" on the details page sends the user here with the id of the recipe to edit
        const pendingEdit = localStorage.getItem("sofra_edit_recipe_id");
        if (pendingEdit) {
            localStorage.removeItem("sofra_edit_recipe_id");
            RecipesPage.openEditModal(pendingEdit);
        }
    },

    /* ---------- Loading ---------- */

    loadCategories: function () {
        RestClient.get("categories", function (categories) {
            const options = categories.map(c => `<option value="${c.id}">${Utils.escape(c.name)}</option>`).join("");
            const selected = $("#recipe-category-filter").val();
            $("#recipe-category-filter").html('<option value="">All categories</option>' + options).val(selected || "");
            $("#recipe-category").html(options);
        });
    },

    loadIngredients: function () {
        RestClient.get("ingredients", function (ingredients) {
            RecipesPage.ingredients = ingredients;
            $("#recipe-ingredient-select").html(ingredients.map(
                i => `<option value="${i.id}">${Utils.escape(i.name)} (${Utils.escape(i.unit)})</option>`
            ).join(""));
        });
    },

    /** First my favorites (to draw the hearts), then the recipes. */
    load: function () {
        RestClient.get("users/" + Auth.getUser().id + "/favorites", function (favorites) {
            RecipesPage.favorites = {};
            favorites.forEach(favorite => { RecipesPage.favorites[favorite.recipe_id] = favorite.id; });

            const search = $("#recipe-search").val().trim();
            RestClient.get("recipes" + (search ? "?search=" + encodeURIComponent(search) : ""), function (recipes) {
                RecipesPage.recipes = recipes;
                RecipesPage.render();
            });
        });
    },

    render: function () {
        const categoryId = $("#recipe-category-filter").val();
        const difficulty = $("#recipe-difficulty-filter").val();
        const recipes = RecipesPage.recipes.filter(recipe =>
            (!categoryId || String(recipe.category_id) === categoryId) &&
            (!difficulty || recipe.difficulty === difficulty));

        if (recipes.length === 0) {
            $("#recipe-list").html('<div class="col-12"><div class="empty-state"><i class="bi bi-journal-x"></i>No recipes found.</div></div>');
            return;
        }
        $("#recipe-list").html(recipes.map(RecipesPage.card).join(""));
    },

    card: function (recipe) {
        const style = Utils.categoryStyle(recipe.category_name);
        const saved = RecipesPage.favorites[recipe.id] !== undefined;
        const minutes = Number(recipe.prep_minutes) + Number(recipe.cook_minutes);
        const banner = recipe.image_url
            ? `<img src="${Utils.escape(recipe.image_url)}" alt="">`
            : `<i class="bi ${style.icon}"></i>`;
        // Only the author and admins get the edit/delete buttons
        const actions = Auth.canEdit(recipe.user_id) ? `
            <button class="btn btn-sm btn-light btn-edit" data-id="${recipe.id}" title="Edit"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-light text-danger btn-delete" data-id="${recipe.id}" title="Delete"><i class="bi bi-trash"></i></button>` : "";

        return `
            <div class="col-12 col-sm-6 col-xl-4 col-xxl-3">
                <div class="card recipe-card">
                    <div class="recipe-banner ${style.css}">
                        ${banner}
                        <button class="fav-btn" data-id="${recipe.id}" title="${saved ? "Remove from favorites" : "Save to favorites"}">
                            <i class="bi ${saved ? "bi-heart-fill" : "bi-heart"}"></i>
                        </button>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <span class="badge text-bg-light align-self-start mb-2">${Utils.escape(recipe.category_name)}</span>
                        <div class="recipe-title">${Utils.escape(recipe.title)}</div>
                        <div class="recipe-meta mb-1"><i class="bi bi-person me-1"></i>${Utils.escape(recipe.author_name)}</div>
                        <div class="recipe-meta mb-2"><i class="bi bi-clock me-1"></i>${minutes} min · ${Utils.escape(recipe.difficulty)}</div>
                        <div class="small mt-auto mb-2">${Utils.ratingBadge(recipe.average_rating)}</div>
                        <div class="d-flex gap-1">
                            <a href="#" class="btn btn-sm btn-outline-primary flex-grow-1 open-recipe" data-id="${recipe.id}">View recipe</a>
                            ${actions}
                        </div>
                    </div>
                </div>
            </div>`;
    },

    /* ---------- Favorites ---------- */

    toggleFavorite: function (recipeId) {
        const favoriteId = RecipesPage.favorites[recipeId];
        if (favoriteId !== undefined) {
            RestClient.delete("favorites/" + favoriteId, function () {
                toastr.info("Removed from favorites.");
                RecipesPage.load();
            });
        } else {
            // No user_id in the body: the backend takes the owner from the token
            RestClient.post("favorites", { recipe_id: recipeId }, function () {
                toastr.success("Saved to favorites.");
                RecipesPage.load();
            });
        }
    },

    /* ---------- Add / edit ---------- */

    openAddModal: function () {
        $("#recipe-form")[0].reset();
        $("#recipe-form [name=id]").val("");
        $("#recipe-difficulty").val("medium");
        RecipesPage.formIngredients = [];
        RecipesPage.renderIngredientRows();
        $("#recipe-modal-title").text("Add recipe");
        Utils.showModal("#recipe-modal");
    },

    /** The list only has summary data - the ingredient rows come from GET /recipes/{id}. */
    openEditModal: function (id) {
        RestClient.get("recipes/" + id, function (recipe) {
            $("#recipe-form")[0].reset();
            Utils.fillForm("#recipe-form", {
                id: recipe.id, title: recipe.title, category_id: recipe.category_id,
                prep_minutes: recipe.prep_minutes, cook_minutes: recipe.cook_minutes, servings: recipe.servings,
                difficulty: recipe.difficulty, description: recipe.description,
                instructions: recipe.instructions, image_url: recipe.image_url
            });
            RecipesPage.formIngredients = recipe.ingredients.map(row => ({
                ingredient_id: row.ingredient_id, quantity: Number(row.quantity), note: row.note,
                name: row.ingredient_name, unit: row.unit
            }));
            RecipesPage.renderIngredientRows();
            $("#recipe-modal-title").text("Edit recipe");
            Utils.showModal("#recipe-modal");
        });
    },

    addIngredientRow: function () {
        const ingredient = RecipesPage.ingredients.find(i => String(i.id) === $("#recipe-ingredient-select").val());
        const quantity = Number($("#recipe-ingredient-qty").val());
        if (!ingredient) {
            toastr.error("Choose an ingredient.");
            return;
        }
        if (!(quantity > 0)) {
            toastr.error("Enter a quantity greater than 0.");
            return;
        }
        if (RecipesPage.formIngredients.some(row => Number(row.ingredient_id) === Number(ingredient.id))) {
            toastr.error("This ingredient is already in the list.");
            return;
        }
        RecipesPage.formIngredients.push({
            ingredient_id: ingredient.id, quantity: quantity, note: $("#recipe-ingredient-note").val().trim(),
            name: ingredient.name, unit: ingredient.unit
        });
        $("#recipe-ingredient-qty, #recipe-ingredient-note").val("");
        RecipesPage.renderIngredientRows();
    },

    renderIngredientRows: function () {
        if (RecipesPage.formIngredients.length === 0) {
            $("#recipe-ingredient-list").html('<li class="list-group-item text-muted">No ingredients added yet.</li>');
            return;
        }
        $("#recipe-ingredient-list").html(RecipesPage.formIngredients.map((row, index) => `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <span>${Utils.quantity(row.quantity)} ${Utils.escape(row.unit)} ${Utils.escape(row.name)}
                    ${row.note ? '<span class="text-muted">· ' + Utils.escape(row.note) + "</span>" : ""}</span>
                <button type="button" class="btn btn-sm btn-link text-danger p-0 btn-remove-ingredient" data-index="${index}" title="Remove"><i class="bi bi-x-lg"></i></button>
            </li>`).join(""));
    },

    save: function () {
        const recipe = Utils.formData("#recipe-form");
        const id = recipe.id;
        delete recipe.id;
        // Empty number fields are left out, so the backend uses the default values
        ["prep_minutes", "cook_minutes", "servings"].forEach(function (field) {
            if (recipe[field] === "") delete recipe[field];
        });
        recipe.ingredients = RecipesPage.formIngredients.map(row => ({
            ingredient_id: row.ingredient_id, quantity: row.quantity, note: row.note || null
        }));

        const done = function () {
            Utils.unblock();
            Utils.hideModal("#recipe-modal");
            toastr.success("Recipe saved.");
            RecipesPage.load();
        };
        const failed = function (message) {
            Utils.unblock();
            toastr.error(message);              // validation message from the backend, the modal stays open
        };
        Utils.block();
        if (id) {
            RestClient.put("recipes/" + id, recipe, done, failed);
        } else {
            RestClient.post("recipes", recipe, done, failed);
        }
    },

    /* ---------- Delete ---------- */

    openDeleteModal: function (id) {
        const recipe = RecipesPage.recipes.find(r => Number(r.id) === Number(id));
        $("#delete-recipe-name").text(recipe.title);
        $("#confirm-delete-recipe").data("id", id);
        Utils.showModal("#delete-recipe-modal");
    },

    remove: function () {
        RestClient.delete("recipes/" + $("#confirm-delete-recipe").data("id"), function () {
            Utils.hideModal("#delete-recipe-modal");
            toastr.success("Recipe deleted.");
            RecipesPage.load();
        }, function (message) {
            Utils.hideModal("#delete-recipe-modal");
            toastr.error(message);
        });
    }
};
