/*
 * Application bootstrap.
 *
 * spapp shows one <section> per URL hash (#recipes, #favorites...). For every view we register
 * an onReady callback: it runs EVERY time the view is shown and loads fresh data with AJAX.
 */
const App = {
    PUBLIC_VIEWS: ["login", "register"],                              // no login needed, full-screen layout
    ADMIN_VIEWS: ["categories", "ingredients", "reviews", "users"],   // admins only

    /** Is the current user allowed to see this view? If not, send them somewhere else. */
    canOpen: function (view) {
        if (App.PUBLIC_VIEWS.includes(view)) {
            if (Auth.isLoggedIn()) {                 // already logged in -> no login page
                window.location.hash = "#dashboard";
                return false;
            }
            return true;
        }
        if (!Auth.isLoggedIn()) {
            window.location.hash = "#login";
            return false;
        }
        if (App.ADMIN_VIEWS.includes(view) && !Auth.isAdmin()) {
            toastr.error("This page is only available to administrators.");
            window.location.hash = "#dashboard";
            return false;
        }
        return true;
    },

    /** Layout, menu and user chip - depend on the view and on the logged-in user. */
    updateLayout: function () {
        const view = location.hash.slice(1) || "dashboard";
        const user = Auth.getUser();

        $("body")
            .toggleClass("auth-mode", App.PUBLIC_VIEWS.includes(view) || user === null)
            .toggleClass("role-admin", user !== null && user.role === Constants.ADMIN_ROLE)
            .toggleClass("role-user", user !== null && user.role === Constants.USER_ROLE);

        if (user) {
            $("#user-initials").text(Utils.initials(user));
            $("#user-name").text(user.first_name + " " + user.last_name);
            $("#user-role").text(user.role);
        }

        $("#main-nav .nav-link").removeClass("active").filter('[href="#' + view + '"]').addClass("active");
        const title = $('#main-nav .nav-link[href="#' + view + '"]').text().trim();
        $("#page-title").text(title || "Sofra");

        // Close the sidebar on mobile after navigation
        const sidebar = bootstrap.Offcanvas.getInstance("#sidebar");
        if (sidebar) sidebar.hide();
        window.scrollTo(0, 0);
    }
};

$(document).ready(function () {
    // view id -> controller with an init() function
    const CONTROLLERS = {
        "login": LoginController,
        "register": RegisterController,
        "dashboard": DashboardController,
        "recipes": RecipesController,
        "recipe-details": RecipeDetailsController,
        "favorites": FavoritesController,
        "world-kitchen": WorldKitchenController,
        "categories": CategoriesController,
        "ingredients": IngredientsController,
        "reviews": ReviewsController,
        "users": UsersController,
        "profile": ProfileController
    };

    toastr.options = { positionClass: "toast-bottom-right", timeOut: 3500, escapeHtml: true };

    const app = $.spapp({
        templateDir: "./views/",
        defaultView: "dashboard",
        pageNotFound: "error_404"
    });

    Object.keys(CONTROLLERS).forEach(function (view) {
        app.route({
            view: view,
            onReady: function () {
                if (App.canOpen(view)) CONTROLLERS[view].init();
            }
        });
    });

    // "Log out" in the sidebar and in the user menu
    $(document).on("click", ".logout-link", function (event) {
        event.preventDefault();
        Auth.logout();
    });

    // Any element with class "open-recipe" and data-id opens the recipe details page
    $(document).on("click", ".open-recipe", function (event) {
        event.preventDefault();
        Utils.openRecipe($(this).data("id"));
    });

    window.addEventListener("hashchange", App.updateLayout);
    App.updateLayout();

    app.run();
});
