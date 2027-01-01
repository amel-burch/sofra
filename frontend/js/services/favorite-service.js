/*
 * FavoriteService - all requests for: recipes saved by a user.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const FavoriteService = {
    getByUser: function (userId, onSuccess, onError) {
        RestClient.get("users/" + userId + "/favorites", onSuccess, onError);
    },
    create: function (recipeId, onSuccess, onError) {
        RestClient.post("favorites", { recipe_id: recipeId }, onSuccess, onError);
    },
    remove: function (id, onSuccess, onError) {
        RestClient.delete("favorites/" + id, onSuccess, onError);
    }
};
