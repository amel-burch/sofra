/*
 * Ingredients (admin): DataTable + add/edit/delete modals.
 */
const IngredientsPage = {
    ingredients: [],

    init: function () {
        IngredientsPage.load();

        $("#add-ingredient-button").off("click").on("click", function () {
            $("#ingredient-form")[0].reset();
            $("#ingredient-form [name=id]").val("");
            $("#ingredient-modal-title").text("Add ingredient");
            Utils.showModal("#ingredient-modal");
        });
        $("#ingredient-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            IngredientsPage.save(Utils.formData("#ingredient-form"));
        });
        $("#confirm-delete-ingredient").off("click").on("click", IngredientsPage.remove);

        $("#ingredients-table").off("click")
            .on("click", ".btn-edit", function () { IngredientsPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { IngredientsPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("ingredients", function (ingredients) {
            IngredientsPage.ingredients = ingredients;
            Utils.datatable("ingredients-table", [
                { data: "name", title: "Name", render: name => "<strong>" + Utils.escape(name) + "</strong>" },
                { data: "unit", title: "Unit", render: unit => Utils.escape(unit) },
                { data: "calories_per_100", title: "kcal / 100", render: kcal => kcal === null ? "–" : Number(kcal) },
                { data: "recipe_count", title: "Used in", render: count => '<span class="badge text-bg-light">' + Number(count) + "</span>" },
                {
                    data: "id", title: "Actions", render: id => `
                        <button class="btn btn-sm btn-light btn-edit" data-id="${id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-light text-danger btn-delete" data-id="${id}" title="Delete"><i class="bi bi-trash"></i></button>`
                }
            ], ingredients);
        });
    },

    find: function (id) {
        return IngredientsPage.ingredients.find(ingredient => Number(ingredient.id) === Number(id));
    },

    openEditModal: function (id) {
        const ingredient = IngredientsPage.find(id);
        Utils.fillForm("#ingredient-form", {
            id: ingredient.id, name: ingredient.name, unit: ingredient.unit, calories_per_100: ingredient.calories_per_100
        });
        $("#ingredient-modal-title").text("Edit ingredient");
        Utils.showModal("#ingredient-modal");
    },

    save: function (ingredient) {
        const id = ingredient.id;
        delete ingredient.id;
        const done = function () {
            Utils.hideModal("#ingredient-modal");
            toastr.success("Ingredient saved.");
            IngredientsPage.load();
        };
        if (id) {
            RestClient.put("ingredients/" + id, ingredient, done);
        } else {
            RestClient.post("ingredients", ingredient, done);
        }
    },

    openDeleteModal: function (id) {
        $("#delete-ingredient-name").text(IngredientsPage.find(id).name);
        $("#confirm-delete-ingredient").data("id", id);
        Utils.showModal("#delete-ingredient-modal");
    },

    remove: function () {
        RestClient.delete("ingredients/" + $("#confirm-delete-ingredient").data("id"), function () {
            Utils.hideModal("#delete-ingredient-modal");
            toastr.success("Ingredient deleted.");
            IngredientsPage.load();
        }, function (message) {
            Utils.hideModal("#delete-ingredient-modal");
            toastr.error(message);                   // e.g. "This ingredient is used in 3 recipe(s)..."
        });
    }
};
