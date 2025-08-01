$(document).ready(function () {
    $('#kt_customers_table').DataTable({
        processing: true,
        serverSide: false,
        ajax: {
            url: "/api/customers/?format=datatables",
            type: "GET",
            dataSrc: ""
        },
        'columns': [
            { 'data': 'name' },
            { 'data': 'photo' },
            { 'data': 'email' },
            { 'data': 'gender' },
            { 'data': 'status' },
        ]

    });
});
