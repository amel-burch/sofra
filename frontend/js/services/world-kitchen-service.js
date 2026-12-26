/*
 * WorldKitchenService - all requests for: TheMealDB meals through OUR backend (/world/...).
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const WorldKitchenService = {
    getCategories: function (onSuccess, onError) {
        RestClient.get("world/categories", onSuccess, onError);
    },
    search: function (term, onSuccess, onError) {
        RestClient.get("world/search?q=" + encodeURIComponent(term), onSuccess, onError);
    },
    getByCategory: function (category, onSuccess, onError) {
        RestClient.get("world/categories/" + encodeURIComponent(category), onSuccess, onError);
    },
    getMeal: function (id, onSuccess, onError) {
        RestClient.get("world/meals/" + id, onSuccess, onError);
    },
    getRandom: function (onSuccess, onError) {
        RestClient.get("world/random", onSuccess, onError);
    }
};
