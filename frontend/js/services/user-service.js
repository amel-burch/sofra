/*
 * UserService - all requests for: users.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const UserService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("users", onSuccess, onError);
    },
    create: function (user, onSuccess, onError) {
        RestClient.post("users", user, onSuccess, onError);
    },
    update: function (id, user, onSuccess, onError) {
        RestClient.put("users/" + id, user, onSuccess, onError);
    },
    remove: function (id, onSuccess, onError) {
        RestClient.delete("users/" + id, onSuccess, onError);
    }
};
