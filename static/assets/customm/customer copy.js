$(document).ready(function () {
    const table = $('#kt_customers_table').DataTable({
        ajax: {
            url: 'api/customer/', // adjust to your actual Django URL
            dataSrc: 'data'
        },
        columns: [
            { data: 'name' },
            { data: 'photo' },  // should match field in serializer
            { data: 'email' },
            { data: 'gender' },
            { data: 'status' }
        ]
    });

    // Submit form
    $('#addCustomerForm').on('submit', function (e) {
        e.preventDefault();

        var formData = new FormData(this);

        $.ajax({
            url: addCustomerUrl, // your Django POST url
            method: "POST",
            data: formData,
            processData: false,
            contentType: false,
            success: function (response) {
                if (response.success) {
                    alert('Customer added!');
                    table.ajax.reload();       // ✅ use saved table instance
                    $('#addCustomerForm')[0].reset();
                } else {
                    for (let field in response.errors) {
                        alert(field + ": " + response.errors[field][0]);
                    }
                }
            }
        });
    });
});
