/*
 * Small helpers used by many pages.
 */
const Utils = {
    /**
     * Text that came from users (titles, comments, names) must never be inserted as HTML:
     * "<script>" in a comment would run in every visitor's browser (XSS).
     */
    escape: function (value) {
        return String(value === null || value === undefined ? "" : value)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    },

    /** (Re)create a DataTable with new data. */
    datatable: function (tableId, columns, data, pageLength = 10) {
        if ($.fn.dataTable.isDataTable("#" + tableId)) {
            $("#" + tableId).DataTable().destroy();
            $("#" + tableId).empty();
        }
        $("#" + tableId).DataTable({
            data: data,
            columns: columns,
            pageLength: pageLength,
            order: [],
            columnDefs: [{ targets: -1, orderable: false, className: "text-end text-nowrap" }]
        });
    },

    /** Read all fields of a <form> into an object: { title: "...", servings: "4" } */
    formData: function (formSelector) {
        return Object.fromEntries(new FormData($(formSelector)[0]).entries());
    },

    /** Put the values of an object into the fields of a form (by name). */
    fillForm: function (formSelector, data) {
        const form = $(formSelector);
        Object.keys(data).forEach(function (key) {
            form.find('[name="' + key + '"]').val(data[key] === null ? "" : data[key]);
        });
    },

    showModal: function (selector) {
        bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)).show();
    },

    hideModal: function (selector) {
        bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)).hide();
    },

    /** Grey overlay while a request is running. */
    block: function () {
        $.blockUI({
            message: '<div class="spinner-border text-light" role="status"></div>',
            css: { border: "none", background: "transparent" }
        });
    },

    unblock: function () {
        $.unblockUI();
    },

    /** MySQL "2026-10-09 19:00:00" -> "9 Oct 2026" */
    formatDate: function (value) {
        if (!value) return "–";
        return new Date(String(value).replace(" ", "T"))
            .toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    },

    /** "Amra Hadžić" or { first_name, last_name } -> "AH" */
    initials: function (user) {
        const name = typeof user === "string" ? user : user.first_name + " " + user.last_name;
        return name.split(" ").filter(Boolean).map(part => part[0]).slice(0, 2).join("").toUpperCase();
    },

    /** 4 -> "★★★★☆" */
    stars: function (rating) {
        const full = Math.round(Number(rating));
        return "★".repeat(full) + "☆".repeat(5 - full);
    },

    /** "4.5" -> star icon + 4.5, null -> "No reviews yet" */
    ratingBadge: function (average) {
        return average === null || average === undefined
            ? '<span class="text-muted">No reviews yet</span>'
            : '<span class="rating"><i class="bi bi-star-fill"></i> ' + Number(average).toFixed(1) + "</span>";
    },

    /** "500.00" -> "500", "1.50" -> "1.5" (MySQL DECIMAL arrives as text) */
    quantity: function (value) {
        return String(Number(value));
    },

    /** Colour and icon of a recipe card - known categories have their own, new ones get a neutral style. */
    categoryStyle: function (categoryName) {
        const styles = {
            "pita": { css: "cat-pita", icon: "bi-circle-square" },
            "meat": { css: "cat-meat", icon: "bi-fire" },
            "stew": { css: "cat-stew", icon: "bi-cup-hot" },
            "dessert": { css: "cat-dessert", icon: "bi-cake2" },
            "vegetarian": { css: "cat-veg", icon: "bi-flower1" }
        };
        return styles[String(categoryName).toLowerCase()] || { css: "cat-other", icon: "bi-egg-fried" };
    },

    /** The recipe details page reads the id from localStorage (the URL hash is only the view name). */
    openRecipe: function (recipeId) {
        localStorage.setItem("sofra_recipe_id", recipeId);
        if (window.location.hash === "#recipe-details") {
            RecipeDetailsController.init();                 // already on the page -> just load the other recipe
        } else {
            window.location.hash = "#recipe-details";
        }
    }
};
