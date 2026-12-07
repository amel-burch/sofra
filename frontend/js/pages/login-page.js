/*
 * Login page: POST /auth/login -> the JWT is saved and sent with every later request.
 */
const LoginPage = {
    init: function () {
        $("#login-form").off("submit").on("submit", function (event) {
            event.preventDefault();                       // no page reload!
            const credentials = Utils.formData("#login-form");

            Utils.block();
            RestClient.post("auth/login", credentials, function (response) {
                Utils.unblock();
                Auth.saveToken(response.token);
                $("#login-form")[0].reset();
                toastr.success("Welcome back, " + response.user.first_name + "!");
                window.location.hash = "#dashboard";
            }, function (message) {
                Utils.unblock();
                toastr.error(message);                   // "Invalid email or password."
            });
        });
    }
};
