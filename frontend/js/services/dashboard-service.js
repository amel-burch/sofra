/*
 * DashboardService - all requests for: numbers of the dashboard.
 * Knows URLs and HTTP methods, but nothing about the page (no $(), no toastr).
 */
const DashboardService = {
    getStats: function (onSuccess, onError) {
        RestClient.get("dashboard", onSuccess, onError);
    }
};
