/*
 * Categories (admin): DataTable + add/edit/delete modals.
 */
const CategoriesController = {
    categories: [],

    init: function () {
        CategoriesController.load();

        $("#add-category-button").off("click").on("click", function () {
            Validation.reset("#category-form");
            $("#category-form [name=id]").val("");
            $("#category-modal-title").text("Add category");
            Utils.showModal("#category-modal");
        });
        Validation.attach("#category-form", Validation.RULES.category, CategoriesController.save);
        $("#confirm-delete-category").off("click").on("click", CategoriesController.remove);

        $("#categories-table").off("click")
            .on("click", ".btn-edit", function () { CategoriesController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { CategoriesController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        CategoryService.getAll(function (categories) {
            CategoriesController.categories = categories;
            Utils.datatable("categories-table", [
                { data: "name", title: "Name", render: name => "<strong>" + Utils.escape(name) + "</strong>" },
                { data: "description", title: "Description", render: text => Utils.escape(text) || "–" },
                { data: "recipe_count", title: "Recipes", render: count => '<span class="badge text-bg-light">' + Number(count) + "</span>" },
                {
                    data: "id", title: "Actions", render: id => `
                        <button class="btn btn-sm btn-light btn-edit" data-id="${id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-light text-danger btn-delete" data-id="${id}" title="Delete"><i class="bi bi-trash"></i></button>`
                }
            ], categories);
        });
    },

    find: function (id) {
        return CategoriesController.categories.find(category => Number(category.id) === Number(id));
    },

    openEditModal: function (id) {
        const category = CategoriesController.find(id);
        Validation.reset("#category-form");
        Utils.fillForm("#category-form", { id: category.id, name: category.name, description: category.description });
        $("#category-modal-title").text("Edit category");
        Utils.showModal("#category-modal");
    },

    save: function (category) {
        const id = category.id;
        delete category.id;
        const done = function () {
            Utils.unblock();
            Utils.hideModal("#category-modal");
            toastr.success("Category saved.");
            CategoriesController.load();
        };
        const failed = function (message) {
            Utils.unblock();
            toastr.error(message);                   // rule that only the server can check - the modal stays open
        };
        Utils.block();
        if (id) {
            CategoryService.update(id, category, done, failed);
        } else {
            CategoryService.create(category, done, failed);
        }
    },

    openDeleteModal: function (id) {
        $("#delete-category-name").text(CategoriesController.find(id).name);
        $("#confirm-delete-category").data("id", id);
        Utils.showModal("#delete-category-modal");
    },

    remove: function () {
        CategoryService.remove($("#confirm-delete-category").data("id"), function () {
            Utils.hideModal("#delete-category-modal");
            toastr.success("Category deleted.");
            CategoriesController.load();
        }, function (message) {
            Utils.hideModal("#delete-category-modal");
            toastr.error(message);                   // e.g. "This category still has 2 recipe(s)..."
        });
    }
};
