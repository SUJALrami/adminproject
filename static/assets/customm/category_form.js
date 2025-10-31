"use strict";

var KTCategoryForm = function () {
    // Shared variables
    let form;
    let submitButton;
    let validator;
    let formsetContainer;

    // Helper function to get CSRF token
    const getCookie = (name) => {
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
    };

    // --- Main Validation & Submission Logic ---
    const _initValidation = () => {
        validator = FormValidation.formValidation(
            form,
            {
                fields: {
                    'name': {
                        validators: {
                            notEmpty: { message: 'Category name is required' },
                            remote: {
                                message: 'This category name already exists',
                                method: 'GET',
                                url: '/categories/check-name/',
                                data: function() { return { name: form.querySelector('[name="name"]').value, id: form.dataset.categoryId }; },
                                delay: 500
                            }
                        }
                    }
                },
                plugins: {
                    trigger: new FormValidation.plugins.Trigger(),
                    bootstrap5: new FormValidation.plugins.Bootstrap5({ rowSelector: '.fv-row', eleInvalidClass: 'is-invalid', eleValidClass: '' })
                }
            }
        );

        // Handle existing subcategory fields
        formsetContainer.querySelectorAll('input[name$="-name"]').forEach(input => {
            validator.addField(input.getAttribute('name'), { validators: { notEmpty: { message: 'Option name is required' } } });
        });

        // ✨ THE FIX IS HERE ✨
        // 1. Create a single handler function for validation.
        const handleValidation = (e) => {
            // Prevent the default form submission (for the "Enter key" case)
            if (e) { e.preventDefault(); }

            validator.validate().then(function (status) {
                if (status === 'Valid') {
                    submitButton.setAttribute('data-kt-indicator', 'on');
                    submitButton.disabled = true;
                    form.submit();
                }
            });
        };

        // 2. Attach this single handler to BOTH the button click and the form submit event.
        submitButton.addEventListener('click', handleValidation);
        form.addEventListener('submit', handleValidation);
    };
    
    // (The rest of the file remains the same)

    const _removeSubcategoryValidators = (container) => {
        const inputs = container.querySelectorAll('input[name$="-name"]');
        inputs.forEach(input => {
            if (validator && validator.getFields()[input.getAttribute('name')]) {
                validator.removeField(input.getAttribute('name'));
            }
        });
    };

    const _handleDynamicRows = () => {
        const addFormButton = document.querySelector('#add-form');
        const totalForms = document.querySelector('input[name="subcategories-TOTAL_FORMS"]');
        const listContainer = document.querySelector('#subcategory-list');
        const emptyFormEl = document.getElementById('empty-form');
        if (!addFormButton || !totalForms || !listContainer || !emptyFormEl) return;
        const emptyFormTemplate = emptyFormEl.innerHTML;

        const addForm = (e) => {
            if (e) e.preventDefault();
            const formIndex = totalForms.value;
            const newFormRow = document.createElement('div');
            newFormRow.innerHTML = emptyFormTemplate.replace(/__prefix__/g, formIndex);
            const newFormElement = newFormRow.firstElementChild;
            listContainer.appendChild(newFormElement);
            totalForms.value = parseInt(formIndex) + 1;
            
            const newField = newFormElement.querySelector('input[name$="-name"]');
            if (newField) {
                validator.addField(newField.getAttribute('name'), { validators: { notEmpty: { message: 'Option name is required' } } });
            }
        };
        
        if (totalForms.value == 0) addForm();
        addFormButton.addEventListener('click', addForm);
    };

    const _handleBulkDelete = () => {
        const toolbar = document.querySelector('[data-kt-subcategory-toolbar="selected"]');
        const deleteBtn = document.querySelector('[data-kt-subcategory-select="delete_selected"]');
        const countEl = document.querySelector('[data-kt-subcategory-select="selected_count"]');
        const selectAll = formsetContainer.querySelector('[data-kt-check="true"]');
        if (!toolbar || !deleteBtn || !countEl || !selectAll) return;

        const toggleToolbar = () => {
            const checked = formsetContainer.querySelectorAll('.subcategory-checkbox:checked');
            toolbar.classList.toggle('d-none', checked.length === 0);
            if (checked.length > 0) { countEl.innerHTML = checked.length; }
        };

        formsetContainer.addEventListener('change', (e) => {
            if (e.target.matches('.subcategory-checkbox, [data-kt-check="true"]')) {
                if (e.target.matches('[data-kt-check="true"]')) {
                    formsetContainer.querySelectorAll('.subcategory-checkbox').forEach(c => { c.checked = e.target.checked; });
                }
                toggleToolbar();
            }
        });

        deleteBtn.addEventListener('click', () => {
            Swal.fire({
                text: "Are you sure you want to delete the selected options?",
                icon: "warning", showCancelButton: true, buttonsStyling: false, confirmButtonText: "Yes, delete!",
                customClass: { confirmButton: "btn fw-bold btn-danger", cancelButton: "btn fw-bold btn-active-light-primary" }
            }).then((result) => {
                if (result.isConfirmed) {
                    const idsToDelete = []; const rowsToRemove = [];
                    formsetContainer.querySelectorAll('.subcategory-checkbox:checked').forEach(checkbox => {
                        const row = checkbox.closest('.subcategory-form');
                        if (checkbox.dataset.isNew === 'true') {
                            _removeSubcategoryValidators(row); rowsToRemove.push(row);
                        } else { idsToDelete.push(checkbox.value); }
                    });
                    
                    rowsToRemove.forEach(row => row.remove());
                    if (idsToDelete.length > 0) {
                        fetch('/categories/subcategories/bulk-delete/', {
                            method: 'POST',
                            headers: { 'X-CSRFToken': getCookie('csrftoken'), 'Content-Type': 'application/json' },
                            body: JSON.stringify({ ids: idsToDelete })
                        }).then(response => response.json())
                        .then(res => {
                            Swal.fire({ text: res.message, icon: res.success ? "success" : "error" })
                                .then(() => { if (res.success) location.reload(); });
                        }).catch(() => Swal.fire({ text: "An error occurred.", icon: "error" }));
                    } else { toggleToolbar(); }
                }
            });
        });
    };

    // --- Public methods ---
    return {
        init: function () {
            form = document.getElementById('category_form');
            submitButton = document.getElementById('category_form_submit');
            formsetContainer = document.getElementById('subcategory-forms-container');
            if (!form || !submitButton || !formsetContainer) { return; }
            _initValidation(); _handleDynamicRows(); _handleBulkDelete();
        }
    };
}();

// --- Entry Point ---
KTUtil.onDOMContentLoaded(function () {
    setTimeout(function() { KTCategoryForm.init(); }, 50);
});