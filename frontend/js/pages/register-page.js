/*
 * Register page: POST /auth/register creates a normal user and logs them in immediately.
 * (The role is decided by the backend - a "role" sent from here would be ignored.)
 */
const RegisterPage = {
    init: function () {
        $("#register-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            const account = Utils.formData("#register-form");

            if (account.password !== account.password_repeat) {
                toastr.error("Passwords do not match.");
                return;
            }

            Utils.block();
            RestClient.post("auth/register", account, function (response) {
                Utils.unblock();
                Auth.saveToken(response.token);
                $("#register-form")[0].reset();
                toastr.success("Welcome to Sofra, " + response.user.first_name + "!");
                window.location.hash = "#dashboard";
            }, function (message) {
                Utils.unblock();
                toastr.error(message);
            });
        });
    }
};
