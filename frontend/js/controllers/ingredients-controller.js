/*
 * Ingredients (admin): DataTable + add/edit/delete modals.
 */
const IngredientsController = {
    ingredients: [],

    init: function () {
        IngredientsController.load();

        $("#add-ingredient-button").off("click").on("click", function () {
            Validation.reset("#ingredient-form");
            $("#ingredient-form [name=id]").val("");
            $("#ingredient-modal-title").text("Add ingredient");
            Utils.showModal("#ingredient-modal");
        });
        Validation.attach("#ingredient-form", Validation.RULES.ingredient, IngredientsController.save);
        $("#confirm-delete-ingredient").off("click").on("click", IngredientsController.remove);

        $("#ingredients-table").off("click")
            .on("click", ".btn-edit", function () { IngredientsController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { IngredientsController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        IngredientService.getAll(function (ingredients) {
            IngredientsController.ingredients = ingredients;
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
        return IngredientsController.ingredients.find(ingredient => Number(ingredient.id) === Number(id));
    },

    openEditModal: function (id) {
        const ingredient = IngredientsController.find(id);
        Validation.reset("#ingredient-form");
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
            Utils.unblock();
            Utils.hideModal("#ingredient-modal");
            toastr.success("Ingredient saved.");
            IngredientsController.load();
        };
        const failed = function (message) {
            Utils.unblock();
            toastr.error(message);                   // rule that only the server can check - the modal stays open
        };
        Utils.block();
        if (id) {
            IngredientService.update(id, ingredient, done, failed);
        } else {
            IngredientService.create(ingredient, done, failed);
        }
    },

    openDeleteModal: function (id) {
        $("#delete-ingredient-name").text(IngredientsController.find(id).name);
        $("#confirm-delete-ingredient").data("id", id);
        Utils.showModal("#delete-ingredient-modal");
    },

    remove: function () {
        IngredientService.remove($("#confirm-delete-ingredient").data("id"), function () {
            Utils.hideModal("#delete-ingredient-modal");
            toastr.success("Ingredient deleted.");
            IngredientsController.load();
        }, function (message) {
            Utils.hideModal("#delete-ingredient-modal");
            toastr.error(message);                   // e.g. "This ingredient is used in 3 recipe(s)..."
        });
    }
};
