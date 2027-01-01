/*
 * ReviewService - all requests for: reviews of recipes.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const ReviewService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("reviews", onSuccess, onError);
    },
    getByRecipe: function (recipeId, onSuccess, onError) {
        RestClient.get("recipes/" + recipeId + "/reviews", onSuccess, onError);
    },
    create: function (review, onSuccess, onError) {
        RestClient.post("reviews", review, onSuccess, onError);
    },
    update: function (id, review, onSuccess, onError) {
        RestClient.put("reviews/" + id, review, onSuccess, onError);
    },
    remove: function (id, onSuccess, onError) {
        RestClient.delete("reviews/" + id, onSuccess, onError);
    }
};
