/*
 * Reviews (admin): moderation - edit or delete any review.
 * (Users write their reviews on the recipe details page.)
 */
const ReviewsPage = {
    reviews: [],

    init: function () {
        ReviewsPage.load();

        $("#review-edit-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            ReviewsPage.save(Utils.formData("#review-edit-form"));
        });
        $("#confirm-delete-review").off("click").on("click", ReviewsPage.remove);

        $("#reviews-table").off("click")
            .on("click", ".btn-edit", function () { ReviewsPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { ReviewsPage.openDeleteModal($(this).data("id")); })
            .on("click", ".open-recipe", function () { /* handled globally in app.js */ });
    },

    load: function () {
        RestClient.get("reviews", function (reviews) {
            ReviewsPage.reviews = reviews;
            Utils.datatable("reviews-table", [
                {
                    data: "recipe_title", title: "Recipe",
                    render: (title, type, review) => `<a href="#" class="text-decoration-none fw-semibold open-recipe" data-id="${review.recipe_id}">${Utils.escape(title)}</a>`
                },
                { data: "user_name", title: "User", render: name => Utils.escape(name) },
                { data: "rating", title: "Rating", render: rating => '<span class="rating">' + Utils.stars(rating) + "</span>" },
                { data: "comment", title: "Comment", render: comment => Utils.escape(comment) || "–" },
                { data: "created_at", title: "Date", render: date => Utils.formatDate(date) },
                {
                    data: "id", title: "Actions", render: id => `
                        <button class="btn btn-sm btn-light btn-edit" data-id="${id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-light text-danger btn-delete" data-id="${id}" title="Delete"><i class="bi bi-trash"></i></button>`
                }
            ], reviews);
        });
    },

    find: function (id) {
        return ReviewsPage.reviews.find(review => Number(review.id) === Number(id));
    },

    openEditModal: function (id) {
        const review = ReviewsPage.find(id);
        Utils.fillForm("#review-edit-form", { id: review.id, rating: review.rating, comment: review.comment });
        $("#review-modal-title").text("Edit review by " + review.user_name);
        Utils.showModal("#review-modal");
    },

    save: function (review) {
        RestClient.put("reviews/" + review.id, { rating: review.rating, comment: review.comment }, function () {
            Utils.hideModal("#review-modal");
            toastr.success("Review saved.");
            ReviewsPage.load();
        });
    },

    openDeleteModal: function (id) {
        const review = ReviewsPage.find(id);
        $("#delete-review-name").text("the review by " + review.user_name);
        $("#confirm-delete-review").data("id", id);
        Utils.showModal("#delete-review-modal");
    },

    remove: function () {
        RestClient.delete("reviews/" + $("#confirm-delete-review").data("id"), function () {
            Utils.hideModal("#delete-review-modal");
            toastr.success("Review deleted.");
            ReviewsPage.load();
        }, function (message) {
            Utils.hideModal("#delete-review-modal");
            toastr.error(message);
        });
    }
};
