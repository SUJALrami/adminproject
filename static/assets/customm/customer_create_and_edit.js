// document.addEventListener("DOMContentLoaded", function () {
//     const form = document.getElementById("kt_customer_form");

//     const validator = FormValidation.formValidation(form, {
//         fields: {
//             name: {
//                 validators: {
//                     notEmpty: { message: "Name is required" },
//                     stringLength: { min: 3, message: "Name must be at least 3 characters" },
//                 },
//             },
//             email: {
//                 validators: {
//                     notEmpty: { message: "Email is required" },
//                     emailAddress: { message: "Enter a valid email address" },
//                     remote: {
//                         message: "Email already exists",
//                         method: "GET",
//                         url: "/customers/check-email/",   // Django API
//                         data: function () {
//                             return {
//                                 email: form.querySelector('[name="email"]').value,
//                             };
//                         },
//                         delay: 500, // wait 0.5s after typing before request
//                     },
//                 },
//             },
//         },
//         plugins: {
//             trigger: new FormValidation.plugins.Trigger(),
//             bootstrap5: new FormValidation.plugins.Bootstrap5({
//                 rowSelector: ".fv-row",
//                 eleInvalidClass: "is-invalid",
//                 eleValidClass: "is-valid",
//             }),
//             submitButton: new FormValidation.plugins.SubmitButton(),
//             defaultSubmit: new FormValidation.plugins.DefaultSubmit(),
//             // remote: new FormValidation.plugins.Remote(),
//         },
//     });
// });

// document.addEventListener("DOMContentLoaded", function () {
//     const form = document.getElementById("kt_customer_form");

//     // Initialize FormValidation
//     const validator = FormValidation.formValidation(form, {
//         fields: {
//             name: {
//                 validators: {
//                     notEmpty: { message: "Name is required" },
//                     stringLength: { min: 3, message: "Name must be at least 3 characters" },
//                 },
//             },
//             email: {
//                 validators: {
//                     notEmpty: { message: "Email is required" },
//                     emailAddress: { message: "Enter a valid email address" },
//                     remote: {
//                         message: "Email already exists",
//                         method: "GET",
//                         url: "/customers/check-email/",
//                         data: function () {
//                             return {
//                                 email: form.querySelector('[name="email"]').value,
//                                 id: form.querySelector('[name="id"]').value   // ✅ include id
//                             };
//                         },
//                         delay: 500,
//                     },
//                 },
//             },
//         },
//         plugins: {
//             trigger: new FormValidation.plugins.Trigger(),
//             bootstrap5: new FormValidation.plugins.Bootstrap5({
//                 rowSelector: ".fv-row",
//                 eleInvalidClass: "is-invalid",
//                 eleValidClass: "is-valid",
//             }),
//             submitButton: new FormValidation.plugins.SubmitButton(),
//             defaultSubmit: new FormValidation.plugins.DefaultSubmit(),
//         },
//     });
// });

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("kt_customer_form");

    const validator = FormValidation.formValidation(form, {
        fields: {
            name: {
                validators: {
                    notEmpty: { message: "Name is required" },
                    stringLength: { min: 3, message: "Name must be at least 3 characters" },
                },
            },
            email: {
                validators: {
                    notEmpty: { message: "Email is required" },
                    emailAddress: { message: "Enter a valid email address" },
                    remote: {
                        message: "Email already exists",
                        method: "GET",
                        url: "/customers/check-email/",
                        data: function () {
                            return {
                                email: form.querySelector('[name="email"]').value,
                                // Only send id if editing
                                id: form.querySelector('[name="id"]')
                                    ? form.querySelector('[name="id"]').value
                                    : "",
                            };
                        },
                        delay: 500,
                    },
                },
            },
        },
        plugins: {
            trigger: new FormValidation.plugins.Trigger(),
            bootstrap5: new FormValidation.plugins.Bootstrap5({
                rowSelector: ".fv-row",
                eleInvalidClass: "is-invalid",
                eleValidClass: "is-valid",
            }),
            submitButton: new FormValidation.plugins.SubmitButton(),
            defaultSubmit: new FormValidation.plugins.DefaultSubmit(),
        },
    });
});
