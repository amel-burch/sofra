/*
 * My profile: the logged-in user's own account (GET/PUT /auth/me) and own recipes.
 * Email and role cannot be changed here - the backend ignores them even if they were sent.
 */
const ProfileController = {
    init: function () {
        ProfileController.load();
        ProfileController.loadRecipes();

        Validation.attach("#profile-form", Validation.RULES.profile, ProfileController.save);
    },

    load: function () {
        AuthService.me(function (user) {
            $("#profile-initials").text(Utils.initials(user));
            $("#profile-name").text(user.first_name + " " + user.last_name);
            $("#profile-email-text").text(user.email);
            $("#profile-role").text(user.role);
            $("#profile-since").text(Utils.formatDate(user.created_at));
            $("#profile-email").val(user.email);
            Validation.reset("#profile-form");
            Utils.fillForm("#profile-form", { first_name: user.first_name, last_name: user.last_name, city: user.city });
        });
        DashboardService.getStats(function (stats) {
            $("#profile-recipe-count").text(stats.my_recipes);
            $("#profile-favorite-count").text(stats.my_favorites);
        });
    },

    loadRecipes: function () {
        RecipeService.getByUser(Auth.getUser().id, function (recipes) {
            if (recipes.length === 0) {
                $("#profile-recipes").html('<li class="list-group-item text-muted">You have not published a recipe yet.</li>');
                return;
            }
            $("#profile-recipes").html(recipes.map(recipe => `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <a href="#" class="text-decoration-none fw-semibold open-recipe" data-id="${recipe.id}">${Utils.escape(recipe.title)}</a>
                    <span class="small">${Utils.ratingBadge(recipe.average_rating)}</span>
                </li>`).join(""));
        });
    },

    save: function (profile) {
        if (profile.password === "") {              // empty = keep the current password
            delete profile.password;
            delete profile.password_repeat;
        }
        Utils.block();
        AuthService.updateProfile(profile, function (response) {
            Utils.unblock();
            Auth.saveToken(response.token);         // the new token carries the new name
            toastr.success("Profile saved.");
            App.updateLayout();
            ProfileController.load();
        }, function (message) {
            Utils.unblock();
            toastr.error(message);
        });
    }
};
