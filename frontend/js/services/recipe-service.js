/*
 * RecipeService - all requests for: recipes.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const RecipeService = {
    search: function (term, onSuccess, onError) {
        RestClient.get("recipes" + (term ? "?search=" + encodeURIComponent(term) : ""), onSuccess, onError);
    },
    getByUser: function (userId, onSuccess, onError) {
        RestClient.get("recipes?user_id=" + userId, onSuccess, onError);
    },
    getTopRated: function (limit, onSuccess, onError) {
        RestClient.get("recipes/top-rated?limit=" + limit, onSuccess, onError);
    },
    getById: function (id, onSuccess, onError) {
        RestClient.get("recipes/" + id, onSuccess, onError);
    },
    create: function (recipe, onSuccess, onError) {
        RestClient.post("recipes", recipe, onSuccess, onError);
    },
    update: function (id, recipe, onSuccess, onError) {
        RestClient.put("recipes/" + id, recipe, onSuccess, onError);
    },
    remove: function (id, onSuccess, onError) {
        RestClient.delete("recipes/" + id, onSuccess, onError);
    }
};
