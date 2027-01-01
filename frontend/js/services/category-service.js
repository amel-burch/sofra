/*
 * CategoryService - all requests for: categories.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const CategoryService = {
    getAll: function (onSuccess, onError) {
        RestClient.get("categories", onSuccess, onError);
    },
    create: function (category, onSuccess, onError) {
        RestClient.post("categories", category, onSuccess, onError);
    },
    update: function (id, category, onSuccess, onError) {
        RestClient.put("categories/" + id, category, onSuccess, onError);
    },
    remove: function (id, onSuccess, onError) {
        RestClient.delete("categories/" + id, onSuccess, onError);
    }
};
