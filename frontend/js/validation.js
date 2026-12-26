/*
 * Client-side validation with jQuery Validation (https://jqueryvalidation.org).
 *
 * The rules MIRROR the backend rules (backend/utils/Validator.php + rest/services):
 *  - browser = fast feedback, an invalid form sends no request
 *  - server  = the real protection (anybody can skip the browser and call the API directly)
 * Rules that need the database (email already exists...) are checked only by the server.
 */

/* Bootstrap look: red border on the field, message below it */
$.validator.setDefaults({
    errorElement: "div",
    errorClass: "invalid-feedback",
    highlight: function (element) { $(element).addClass("is-invalid"); },
    unhighlight: function (element) { $(element).removeClass("is-invalid"); },
    errorPlacement: function (error, element) {
        const group = element.parent(".input-group");
        error.insertAfter(group.length ? group : element);
    },
    // The backend trims text, so "   " must count as empty here too. Passwords are never trimmed.
    normalizer: function (value) {
        return typeof value === "string" && this.type !== "password" ? value.trim() : value;
    }
});

/* Custom rules - the same as Validator::password() and Validator::url() */
$.validator.addMethod("strongPassword", function (value, element) {
    return this.optional(element) || (value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value));
}, "At least 8 characters, including a letter and a number.");

$.validator.addMethod("httpUrl", function (value, element) {
    return this.optional(element) || /^https?:\/\//i.test(value);
}, "The link must start with http:// or https://");

const Validation = {
    /**
     * onValid(data) is called only when every rule passes.
     * init() of a controller runs on every visit, but a form gets its validator only once.
     */
    attach: function (formSelector, rules, onValid) {
        const form = $(formSelector);
        if (form.data("validator")) return;
        form.validate({
            rules: rules,
            messages: { password_repeat: { equalTo: "Passwords do not match." } },
            submitHandler: function () {
                onValid(Utils.formData(formSelector));
                return false;                            // no page reload
            }
        });
        // Remove a message as soon as the value is correct (also after paste or autofill). If it disappeared only
        // when the field loses focus, the modal would shrink during the click and "Save" would move away.
        form.on("input", ".is-invalid", function () { $(this).valid(); });
    },

    /** Clear values, messages and red borders (e.g. when a modal is opened again). */
    reset: function (formSelector) {
        const form = $(formSelector);
        form[0].reset();
        if (form.data("validator")) form.validate().resetForm();
        form.find(".is-invalid").removeClass("is-invalid");
    },

    /** One entry per form, one key per "name" attribute. */
    RULES: {
        login: {
            email: { required: true, email: true },
            password: { required: true }
        },
        register: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            email: { required: true, email: true, maxlength: 100 },
            city: { minlength: 2, maxlength: 60 },
            password: { required: true, strongPassword: true },
            password_repeat: { required: true, equalTo: "#reg-password" }
        },
        profile: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            city: { minlength: 2, maxlength: 60 },
            password: { strongPassword: true },                      // empty = keep the current one
            password_repeat: { equalTo: "#profile-password" }
        },
        user: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            email: { required: true, email: true, maxlength: 100 },
            role: { required: true },
            city: { minlength: 2, maxlength: 60 },
            // required only for a NEW user (the hidden id field is empty)
            password: { required: () => !$("#user-form [name=id]").val(), strongPassword: true }
        },
        category: {
            name: { required: true, minlength: 2, maxlength: 60 },
            description: { maxlength: 255 }
        },
        ingredient: {
            name: { required: true, minlength: 2, maxlength: 80 },
            unit: { required: true },
            calories_per_100: { digits: true, range: [0, 900] }
        },
        recipe: {
            title: { required: true, minlength: 3, maxlength: 150 },
            category_id: { required: true },
            prep_minutes: { digits: true, range: [0, 1440] },
            cook_minutes: { digits: true, range: [0, 1440] },
            servings: { digits: true, range: [1, 50] },
            difficulty: { required: true },
            description: { maxlength: 2000 },
            instructions: { required: true, minlength: 10, maxlength: 10000 },
            image_url: { url: true, httpUrl: true, maxlength: 255 }
        },
        review: {
            rating: { required: true, digits: true, range: [1, 5] },
            comment: { maxlength: 1000 }
        },
        worldSearch: {
            q: { required: true, minlength: 2 }
        }
    }
};
