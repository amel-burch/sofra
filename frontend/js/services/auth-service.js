/*
 * AuthService - all requests for: login, register and the own profile.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const AuthService = {
    login: function (credentials, onSuccess, onError) {
        RestClient.post("auth/login", credentials, onSuccess, onError);
    },
    register: function (account, onSuccess, onError) {
        RestClient.post("auth/register", account, onSuccess, onError);
    },
    me: function (onSuccess, onError) {
        RestClient.get("auth/me", onSuccess, onError);
    },
    updateProfile: function (profile, onSuccess, onError) {
        RestClient.put("auth/me", profile, onSuccess, onError);
    }
};
