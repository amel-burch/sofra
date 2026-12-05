/*
 * Users (admin): DataTable + add/edit/delete modals.
 * The password is required for a new user and optional when editing (empty = keep the old one).
 */
const UsersPage = {
    users: [],

    init: function () {
        UsersPage.load();

        $("#add-user-button").off("click").on("click", function () {
            $("#user-form")[0].reset();
            $("#user-form [name=id]").val("");
            $("#user-modal-title").text("Add user");
            $("#users-password-help").text("At least 8 characters, with a letter and a number.");
            Utils.showModal("#user-modal");
        });
        $("#user-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            UsersPage.save(Utils.formData("#user-form"));
        });
        $("#confirm-delete-user").off("click").on("click", UsersPage.remove);

        $("#users-table").off("click")
            .on("click", ".btn-edit", function () { UsersPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { UsersPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("users", function (users) {
            UsersPage.users = users;
            const me = Auth.getUser();
            Utils.datatable("users-table", [
                {
                    data: "first_name", title: "Name",
                    render: (firstName, type, user) => "<strong>" + Utils.escape(firstName + " " + user.last_name) + "</strong>"
                        + (Number(user.id) === Number(me.id) ? ' <span class="text-muted small">(you)</span>' : "")
                },
                { data: "email", title: "Email", render: email => Utils.escape(email) },
                {
                    data: "role", title: "Role",
                    render: role => `<span class="badge ${role === Constants.ADMIN_ROLE ? "text-bg-primary" : "text-bg-light"}">${Utils.escape(role)}</span>`
                },
                { data: "city", title: "City", render: city => Utils.escape(city) || "–" },
                { data: "created_at", title: "Joined", render: date => Utils.formatDate(date) },
                {
                    data: "id", title: "Actions", render: id => `
                        <button class="btn btn-sm btn-light btn-edit" data-id="${id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-light text-danger btn-delete" data-id="${id}" title="Delete"><i class="bi bi-trash"></i></button>`
                }
            ], users);
        });
    },

    find: function (id) {
        return UsersPage.users.find(user => Number(user.id) === Number(id));
    },

    openEditModal: function (id) {
        const user = UsersPage.find(id);
        $("#user-form")[0].reset();
        Utils.fillForm("#user-form", {
            id: user.id, first_name: user.first_name, last_name: user.last_name,
            email: user.email, role: user.role, city: user.city
        });
        $("#user-modal-title").text("Edit user");
        $("#users-password-help").text("Leave empty to keep the current password.");
        Utils.showModal("#user-modal");
    },

    save: function (user) {
        const id = user.id;
        delete user.id;
        const done = function () {
            Utils.hideModal("#user-modal");
            toastr.success("User saved.");
            UsersPage.load();
        };
        if (id) {
            RestClient.put("users/" + id, user, done);
        } else {
            RestClient.post("users", user, done);
        }
    },

    openDeleteModal: function (id) {
        const user = UsersPage.find(id);
        $("#delete-user-name").text(user.first_name + " " + user.last_name);
        $("#confirm-delete-user").data("id", id);
        Utils.showModal("#delete-user-modal");
    },

    remove: function () {
        RestClient.delete("users/" + $("#confirm-delete-user").data("id"), function () {
            Utils.hideModal("#delete-user-modal");
            toastr.success("User deleted.");
            UsersPage.load();
        }, function (message) {
            Utils.hideModal("#delete-user-modal");
            toastr.error(message);                   // e.g. "You cannot delete your own account."
        });
    }
};
