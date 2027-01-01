/*
 * Register page: POST /auth/register creates a normal user and logs them in immediately.
 * (The role is decided by the backend - a "role" sent from here would be ignored.)
 */
const RegisterController = {
    init: function () {
        Validation.attach("#register-form", Validation.RULES.register, RegisterController.register);
    },

    register: function (account) {
        Utils.block();
        AuthService.register(account, function (response) {
            Utils.unblock();
            Auth.saveToken(response.token);
            Validation.reset("#register-form");
            toastr.success("Welcome to Sofra, " + response.user.first_name + "!");
            window.location.hash = "#dashboard";
        }, function (message) {
            Utils.unblock();
            toastr.error(message);                       // e.g. "An account with this email address already exists."
        });
    }
};
