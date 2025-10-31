"use strict";

// Helper function to get the CSRF token from cookies, which is required for secure POST requests.
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Use a self-executing anonymous function to encapsulate the logic and avoid polluting the global scope.
var KTCategoriesList = function () {
    // Shared variables
    var datatable;
    var table;
    
    // Private functions
    var initCategoryList = function () {
        // Initialize the DataTable with server-side processing.
        datatable = $(table).DataTable({
            "info": false, // Hide the "Showing X of Y entries" text
            'order': [],   // Disable initial ordering
            'pageLength': 10,
            'columnDefs': [
                { orderable: false, targets: 0 }, // Disable sorting for the checkbox column
                { orderable: false, targets: 2 }, // Disable sorting for the options column
                { orderable: false, targets: 3 }, // Disable sorting for the actions column
            ],
            serverSide: true, // Enable server-side processing
            ajax: {
                url: '/api/categories/?format=datatables', // The API endpoint
            },
            columns: [
                {
                    data: 'id',
                    render: function (data, type, row) {
                        // Render the checkbox for each row
                        return `<div class="form-check form-check-sm form-check-custom form-check-solid">
                                    <input class="form-check-input" type="checkbox" value="${data}" />
                                </div>`;
                    }
                },
                { data: 'name' },    // Data for the 'Category Name' column
                { data: 'options' }, // Data for the 'Options' column
                {
                    data: null,      // The 'Actions' column is not tied to a single data field
                    render: function (data, type, row) {
                        // Render the Edit and Delete buttons for each row
                        return `<div class="text-end">
                                    <a href="/categories/${row.id}/update/" class="btn btn-icon btn-active-light-primary w-30px h-30px me-2" title="Edit">
                                        <i class="ki-duotone ki-pencil fs-3"><span class="path1"></span><span class="path2"></span></i>
                                    </a>
                                    <form method="post" action="/categories/${row.id}/delete/" class="delete-form d-inline">
                                        <input type="hidden" name="csrfmiddlewaretoken" value="${getCookie('csrftoken')}">
                                        <button type="button" class="btn btn-icon btn-active-light-primary w-30px h-30px delete-btn" title="Delete">
                                            <i class="ki-duotone ki-trash fs-3"><span class="path1"></span><span class="path2"></span><span class="path3"></span><span class="path4"></span><span class="path5"></span></i>
                                        </button>
                                    </form>
                                </div>`;
                    }
                }
            ]
        });

        // Add an event listener to re-initialize toolbars on each table draw.
        datatable.on('draw', function () {
            initToggleToolbar();
            handleDeleteRows();
            toggleToolbars();
        });
    }

    // Function to handle the bulk delete toolbar.
    var initToggleToolbar = () => {
        const container = document.querySelector('#kt_categories_table');
        const selectAll = container.querySelector('[data-kt-check="true"]');
        const checkboxes = container.querySelectorAll('tbody [type="checkbox"]');
        const deleteSelectedBtn = document.querySelector('[data-kt-category-table-select="delete_selected"]');

        // Handle the "select all" checkbox
        selectAll.addEventListener('click', function(e) {
            checkboxes.forEach(c => {
                c.checked = e.target.checked;
            });
            setTimeout(toggleToolbars, 50);
        });

        // Handle individual row checkboxes
        checkboxes.forEach(c => {
            c.addEventListener('click', function () {
                setTimeout(toggleToolbars, 50);
            });
        });

        // Handle the "Delete Selected" button click event.
        deleteSelectedBtn.addEventListener('click', function () {
            Swal.fire({
                text: "Are you sure you want to delete selected categories?",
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
                if (result.value) {
                    const selectedIds = [];
                    container.querySelectorAll('tbody [type="checkbox"]:checked').forEach(c => {
                        selectedIds.push(c.value);
                    });

                    // Send the AJAX request to the bulk delete endpoint
                    $.ajax({
                        url: '/categories/bulk-delete/',
                        method: 'POST',
                        headers: { 'X-CSRFToken': getCookie('csrftoken') },
                        data: JSON.stringify({ ids: selectedIds }),
                        contentType: 'application/json',
                        success: function (response) {
                            if (response.success) {
                                Swal.fire({
                                    text: "You have deleted all selected categories!",
                                    icon: "success",
                                    buttonsStyling: false,
                                    confirmButtonText: "Ok, got it!",
                                    customClass: { confirmButton: "btn fw-bold btn-primary" }
                                }).then(function () {
                                    datatable.ajax.reload(); // Reload the table data
                                });
                            } else {
                                Swal.fire({ text: response.message, icon: "error" });
                            }
                        },
                        error: function () {
                            Swal.fire({ text: "An error occurred during the request.", icon: "error" });
                        }
                    });
                }
            });
        });
    }

    // Function to show or hide the correct toolbar based on checkbox selection.
    const toggleToolbars = () => {
        const toolbarBase = document.querySelector('[data-kt-category-table-toolbar="base"]');
        const toolbarSelected = document.querySelector('[data-kt-category-table-toolbar="selected"]');
        const selectedCount = document.querySelector('[data-kt-category-table-select="selected_count"]');
        const checkedCheckboxes = document.querySelectorAll('#kt_categories_table tbody [type="checkbox"]:checked');
        
        if (checkedCheckboxes.length > 0) {
            toolbarBase.classList.add('d-none');
            toolbarSelected.classList.remove('d-none');
            selectedCount.innerHTML = checkedCheckboxes.length;
        } else {
            toolbarBase.classList.remove('d-none');
            toolbarSelected.classList.add('d-none');
        }
    }

    // Function to handle single row deletion.
    var handleDeleteRows = () => {
         $('#kt_categories_table').on('click', '.delete-btn', function () {
            const form = $(this).closest('form');
            Swal.fire({
                text: "Are you sure you want to delete this category?",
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
                    // Submit the form to the single delete URL
                    $.post(form.attr('action'), form.serialize(), function () {
                        datatable.ajax.reload(null, false);
                    });
                }
            });
        });
    }

    return {
        // Public functions
        init: function () {
            table = document.querySelector('#kt_categories_table');

            if (!table) {
                return;
            }

            initCategoryList();
            initToggleToolbar();
            handleDeleteRows();
        }
    }
}();

// Initialize the script once the DOM is fully loaded.
KTUtil.onDOMContentLoaded(function () {
    KTCategoriesList.init();
});

