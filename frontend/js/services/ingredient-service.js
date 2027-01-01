/*
 * IngredientService - all requests for: ingredients.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const IngredientService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("ingredients", onSuccess, onError);
    },
    create: function (ingredient, onSuccess, onError) {
        RestClient.post("ingredients", ingredient, onSuccess, onError);
    },
    update: function (id, ingredient, onSuccess, onError) {
        RestClient.put("ingredients/" + id, ingredient, onSuccess, onError);
    },
    remove: function (id, onSuccess, onError) {
        RestClient.delete("ingredients/" + id, onSuccess, onError);
    }
};
