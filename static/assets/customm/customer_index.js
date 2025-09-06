$(document).ready(function () {
    const datatable = $('#kt_customers_table').DataTable({
        serverSide: true,
        'ajax': '/api/customers/?format=datatables',
        'columns': [
            {
                data: 'id',
                orderable: false,
                searchable: false,
                render: function (data, type, row) {
                    return `<div class="form-check form-check-sm form-check-custom form-check-solid">
                                <input class="form-check-input row-checkbox" type="checkbox" value="${data}" />
                            </div>`;
                }
            },
            { data: 'id', visible: false },
            { data: 'name' },
            { data: 'email' },
            {
                data: 'status',
                render: function (data, type, row) {
                    if (data == "active") {
                        return `<span class="badge badge-success">Active</span>`;
                    } else {
                        return `<span class="badge badge-danger">Inactive</span>`;
                    }
                }
            },
            {
                data: null,
                orderable: false,
                searchable: false,
                render: function (data, type, row) {
                    return `
                        <a href="/customers/${row.id}/update/" class="btn btn-sm btn-light-primary me-2">
                            <i class="fa fa-pen"></i>
                        </a>
                        <form method="post" action="/customers/${row.id}/delete/" class="delete-form d-inline">
                            <input type="hidden" name="csrfmiddlewaretoken" value="${getCookie('csrftoken')}">
                            <button type="button" class="btn btn-sm btn-light-danger me-2 delete-btn">
                                <i class="fa fa-trash"></i>
                            </button>
                        </form>
                    `;
                }
            }
        ],
        order: [[2, "desc"]],
        'drawCallback': function (settings) {
            // Uncheck the "select-all" checkbox after every draw
            $('#select-all').prop('checked', false);
            // Ensure the toolbar is in the correct state
            toggleDeleteButton();
        }
    });

    const searchInput = document.querySelector("[data-kt-customer-table-filter='search']");
    searchInput.addEventListener("keyup", function (e) {
        datatable.search(e.target.value).draw();
    });

    // Checkbox logic
    const selectAll = $("#select-all");
    // const deleteBtn = $("#delete-selected");

    function toggleDeleteButton() {
        const selected = $(".row-checkbox:checked").length;
        const baseToolbar = $("[data-kt-customer-table-toolbar='base']");
        const selectedToolbar = $("[data-kt-customer-table-toolbar='selected']");

        if (selected > 0) {
            // Show delete button and hide add button
            baseToolbar.addClass('d-none');
            selectedToolbar.removeClass('d-none');
            $("#selected-count").text(selected);
        } else {
            // Hide delete button and show add button
            baseToolbar.removeClass('d-none');
            selectedToolbar.addClass('d-none');
        }
    }

    // Select/Deselect all
    selectAll.on("change", function () {
        $(".row-checkbox").prop("checked", this.checked);
        toggleDeleteButton();
        console.log("this", this)
        console.log("thisischecked", this.checked)

    });

    // Row checkbox toggle
    $(document).on("change", ".row-checkbox", function () {
        toggleDeleteButton();
    });

    // ✅ UNIFIED: Bulk delete with SweetAlert
    $('#delete-selected').on("click", function () {
        let selectedIds = $(".row-checkbox:checked").map(function () {
            return $(this).val();
        }).get();

        if (selectedIds.length > 0) {
            Swal.fire({
                text: "Are you sure you want to delete selected customers?",
                icon: "warning",
                showCancelButton: true,
                buttonsStyling: false,
                confirmButtonText: "Yes, delete!",
                cancelButtonText: "No, cancel",
                customClass: {
                    confirmButton: "btn fw-bold btn-danger",
                    cancelButton: "btn fw-bold btn-active-light-primary"
                }
            }).then(function (result) {
                if (result.isConfirmed) {
                    $.ajax({
                        url: "/customers/bulk-delete/",
                        method: "POST",
                        headers: { "X-CSRFToken": getCookie("csrftoken") },
                        data: JSON.stringify({ ids: selectedIds }),
                        contentType: "application/json",
                        success: function (data) {
                            if (data.success) {
                                Swal.fire({
                                    text: "You have deleted all selected customers!",
                                    icon: "success",
                                    buttonsStyling: false,
                                    confirmButtonText: "Ok, got it!",
                                    customClass: {
                                        confirmButton: "btn fw-bold btn-primary",
                                    }
                                }).then(function () {
                                    datatable.ajax.reload(null, false);
                                });
                            }
                        }
                    });
                }
            });
        }
    });

    // ✅ UNIFIED: Single delete with SweetAlert
    $('#kt_customers_table').on("click", ".delete-btn", function () {
        const form = $(this).closest("form");

        Swal.fire({
            text: "Are you sure you want to delete this customer?",
            icon: "warning",
            showCancelButton: true,
            buttonsStyling: false,
            confirmButtonText: "Yes, delete!",
            cancelButtonText: "No, cancel",
            customClass: {
                confirmButton: "btn fw-bold btn-danger",
                cancelButton: "btn fw-bold btn-active-light-primary"
            }
        }).then(function (result) {
            if (result.isConfirmed) {
                $.post(form.attr("action"), form.serialize(), function () {
                    Swal.fire({
                        text: "The customer has been deleted.",
                        icon: "success",
                        buttonsStyling: false,
                        confirmButtonText: "Ok, got it!",
                        customClass: {
                            confirmButton: "btn fw-bold btn-primary",
                        }
                    }).then(function () {
                        datatable.ajax.reload(null, false);
                    });
                });
            }
        });
    });
});