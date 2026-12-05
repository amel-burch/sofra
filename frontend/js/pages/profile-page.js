/*
 * My profile: the logged-in user's own account (GET/PUT /auth/me) and own recipes.
 * Email and role cannot be changed here - the backend ignores them even if they were sent.
 */
const ProfilePage = {
    init: function () {
        ProfilePage.load();
        ProfilePage.loadRecipes();

        $("#profile-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            ProfilePage.save(Utils.formData("#profile-form"));
        });
    },

    load: function () {
        RestClient.get("auth/me", function (user) {
            $("#profile-initials").text(Utils.initials(user));
            $("#profile-name").text(user.first_name + " " + user.last_name);
            $("#profile-email-text").text(user.email);
            $("#profile-role").text(user.role);
            $("#profile-since").text(Utils.formatDate(user.created_at));
            $("#profile-email").val(user.email);
            $("#profile-form")[0].reset();
            Utils.fillForm("#profile-form", { first_name: user.first_name, last_name: user.last_name, city: user.city });
        });
        RestClient.get("dashboard", function (stats) {
            $("#profile-recipe-count").text(stats.my_recipes);
            $("#profile-favorite-count").text(stats.my_favorites);
        });
    },

    loadRecipes: function () {
        RestClient.get("recipes?user_id=" + Auth.getUser().id, function (recipes) {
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
        if (profile.password !== profile.password_repeat) {
            toastr.error("Passwords do not match.");
            return;
        }
        if (profile.password === "") {              // empty = keep the current password
            delete profile.password;
            delete profile.password_repeat;
        }
        Utils.block();
        RestClient.put("auth/me", profile, function (response) {
            Utils.unblock();
            Auth.saveToken(response.token);         // the new token carries the new name
            toastr.success("Profile saved.");
            App.updateLayout();
            ProfilePage.load();
        }, function (message) {
            Utils.unblock();
            toastr.error(message);
        });
    }
};
