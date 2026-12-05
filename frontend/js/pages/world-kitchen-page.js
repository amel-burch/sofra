/*
 * World kitchen: the external API feature (TheMealDB).
 * The page never calls TheMealDB itself - it calls OUR backend (/world/...), which adds the
 * timeout, the error handling and the logging. If TheMealDB is down, the backend answers 503
 * with a friendly message, we show it here, and the rest of Sofra keeps working.
 */
const WorldKitchenPage = {
    categoriesLoaded: false,
    MAX_RESULTS: 24,

    init: function () {
        $("#world-search-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            WorldKitchenPage.search($("#world-search").val().trim());
        });
        $("#world-category").off("change").on("change", function () {
            if ($(this).val()) WorldKitchenPage.byCategory($(this).val());
        });
        $("#world-random-button").off("click").on("click", WorldKitchenPage.random);
        $("#world-results").off("click").on("click", ".btn-show-meal", function () {
            WorldKitchenPage.showMeal($(this).data("id"));
        });

        if (!WorldKitchenPage.categoriesLoaded) {
            WorldKitchenPage.loadCategories();
            WorldKitchenPage.showHint("Search for a dish, browse a category or let us surprise you.");
        }
    },

    loadCategories: function () {
        RestClient.get("world/categories", function (categories) {
            WorldKitchenPage.categoriesLoaded = true;
            $("#world-category").html('<option value="">Browse a category...</option>'
                + categories.map(c => `<option>${Utils.escape(c)}</option>`).join(""));
        }, WorldKitchenPage.showError);
    },

    search: function (term) {
        if (term.length < 2) {
            toastr.error("Please enter at least 2 characters to search.");
            return;
        }
        $("#world-category").val("");
        Utils.block();
        RestClient.get("world/search?q=" + encodeURIComponent(term), function (meals) {
            Utils.unblock();
            WorldKitchenPage.render(meals, 'Nothing found for "' + term + '".');
        }, WorldKitchenPage.showError);
    },

    byCategory: function (category) {
        $("#world-search").val("");
        Utils.block();
        RestClient.get("world/categories/" + encodeURIComponent(category), function (meals) {
            Utils.unblock();
            WorldKitchenPage.render(meals, "No meals in this category.");
        }, WorldKitchenPage.showError);
    },

    random: function () {
        Utils.block();
        RestClient.get("world/random", function (meal) {
            Utils.unblock();
            WorldKitchenPage.openMealModal(meal);
        }, WorldKitchenPage.showError);
    },

    showMeal: function (id) {
        Utils.block();
        RestClient.get("world/meals/" + id, function (meal) {
            Utils.unblock();
            WorldKitchenPage.openMealModal(meal);
        }, WorldKitchenPage.showError);
    },

    render: function (meals, emptyMessage) {
        $("#world-alert").addClass("d-none").removeClass("d-flex");
        if (meals.length === 0) {
            WorldKitchenPage.showHint(emptyMessage);
            return;
        }
        // A category can have more than 100 meals (each with a picture) - show the first ones only
        const shown = meals.slice(0, WorldKitchenPage.MAX_RESULTS);
        const note = meals.length > shown.length
            ? `<div class="col-12 text-muted small">Showing ${shown.length} of ${meals.length} meals. Use the search to narrow it down.</div>`
            : "";
        $("#world-results").html(note + shown.map(function (meal) {
            // The category list of TheMealDB returns only id, name and picture - no category/area
            const label = [meal.category, meal.area].filter(Boolean).join(" · ");
            return `
                <div class="col-12 col-sm-6 col-xl-4">
                    <div class="card recipe-card">
                        <img class="world-thumb" src="${Utils.escape(meal.thumbnail)}" alt="">
                        <div class="card-body d-flex flex-column">
                            ${label ? `<span class="badge text-bg-light align-self-start mb-2">${Utils.escape(label)}</span>` : ""}
                            <div class="recipe-title mb-3">${Utils.escape(meal.name)}</div>
                            <button class="btn btn-sm btn-outline-primary mt-auto btn-show-meal" data-id="${meal.id}">Show recipe</button>
                        </div>
                    </div>
                </div>`;
        }).join(""));
    },

    openMealModal: function (meal) {
        $("#world-meal-title").text(meal.name);
        $("#world-meal-body").html(`
            <div class="row g-3">
                <div class="col-md-5">
                    <img class="img-fluid rounded mb-3" src="${Utils.escape(meal.thumbnail)}" alt="">
                    <div class="mb-2">${[meal.category, meal.area].filter(Boolean).map(text => `<span class="badge text-bg-light me-1">${Utils.escape(text)}</span>`).join("")}</div>
                    <h3 class="h6">Ingredients</h3>
                    <ul class="list-unstyled ingredient-list mb-0">
                        ${meal.ingredients.map(item => `
                            <li class="d-flex justify-content-between"><span>${Utils.escape(item.name)}</span><span class="text-muted">${Utils.escape(item.measure)}</span></li>`).join("")}
                    </ul>
                </div>
                <div class="col-md-7 instructions">
                    <h3 class="h6">Instructions</h3>
                    ${String(meal.instructions || "").split(/\n+/).filter(line => line.trim() !== "").map(line => "<p>" + Utils.escape(line) + "</p>").join("")}
                    ${meal.youtube && /^https?:\/\//i.test(meal.youtube) ? `<a class="btn btn-sm btn-outline-primary" href="${Utils.escape(meal.youtube)}" target="_blank" rel="noopener"><i class="bi bi-youtube me-1"></i> Watch video</a>` : ""}
                </div>
            </div>`);
        Utils.showModal("#world-meal-modal");
    },

    showHint: function (text) {
        $("#world-results").html('<div class="col-12"><div class="empty-state"><i class="bi bi-globe2"></i>' + Utils.escape(text) + "</div></div>");
    },

    /** 503 (TheMealDB down), 400 (bad search) or 404 (nothing found): show the backend's message, stay on the page. */
    showError: function (message) {
        Utils.unblock();
        $("#world-alert-text").text(message);
        $("#world-alert").removeClass("d-none").addClass("d-flex");
    }
};
