/*
 * Dashboard: personal numbers, chart of recipes per category, top rated recipes.
 * Admins additionally get the numbers of the admin panel (the backend sends them only to admins).
 */
const DashboardController = {
    init: function () {
        $("#dashboard-name").text(Auth.getUser().first_name);
        DashboardController.loadStats();
        DashboardController.loadChart();
        DashboardController.loadTopRated();
    },

    loadStats: function () {
        DashboardService.getStats(function (stats) {
            $("#stat-recipes").text(stats.recipes);
            $("#stat-cooks").text(stats.cooks);
            $("#stat-rating").text(stats.average_rating === null ? "–" : stats.average_rating.toFixed(1));
            $("#stat-favorites").text(stats.my_favorites);
            if (stats.admin) {
                $("#admin-reviews").text(stats.admin.reviews);
                $("#admin-categories").text(stats.admin.categories);
                $("#admin-ingredients").text(stats.admin.ingredients);
                $("#admin-admins").text(stats.admin.admins);
            }
        });
    },

    loadChart: function () {
        CategoryService.getAll(function (categories) {
            Highcharts.chart("recipes-chart", {
                chart: { type: "column", backgroundColor: "transparent", style: { fontFamily: "Inter" } },
                title: { text: null },
                credits: { enabled: false },
                legend: { enabled: false },
                xAxis: { categories: categories.map(category => category.name) },
                yAxis: { title: { text: "Recipes" }, allowDecimals: false },
                series: [{ name: "Recipes", data: categories.map(category => Number(category.recipe_count)), color: "#c2410c", borderRadius: 6 }]
            });
        });
    },

    loadTopRated: function () {
        RecipeService.getTopRated(5, function (recipes) {
            if (recipes.length === 0) {
                $("#top-rated-list").html('<li class="list-group-item text-muted">No reviews yet.</li>');
                return;
            }
            $("#top-rated-list").html(recipes.map(recipe => `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <a href="#" class="fw-semibold text-decoration-none open-recipe" data-id="${recipe.id}">${Utils.escape(recipe.title)}</a><br>
                        <small class="text-muted">${Utils.escape(recipe.category_name)} · by ${Utils.escape(recipe.author_name)}</small>
                    </div>
                    ${Utils.ratingBadge(recipe.average_rating)}
                </li>`).join(""));
        });
    }
};
