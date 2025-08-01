// console.log(document)
// document.addEventListener("DOMContentLoaded", function () {
//     const form = document.getElementById("loginForm");
//     if (!form) return;

//     form.addEventListener("submit", function (event) {
//         let hasError = false;

//         // Clear previous errors
//         const inputs = form.querySelectorAll("input");
//         inputs.forEach(input => {
//             input.classList.remove("error");
//             const errorDiv = input.nextElementSibling;
//             if (errorDiv) errorDiv.textContent = "";
//         });

//         const usernameInput = document.getElementById("id_username");
//         const passwordInput = document.getElementById("id_password");

//         if (usernameInput.value.trim() === "") {
//             showError(usernameInput, "Username is required.");
//             hasError = true;
//         }

//         if (passwordInput.value.trim() === "") {
//             showError(passwordInput, "Password is required.");
//             hasError = true;
//         }

//         if (hasError) {
//             event.preventDefault();
//         }

//         function showError(input, message) {
//             input.classList.add("error");
//             const errorDiv = input.nextElementSibling;
//             if (errorDiv) {
//                 errorDiv.textContent = message;
//             }
//         }
//     });
// });


document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('loginForm');
    const submitButton = document.getElementById('kt_login_submit');

    const validator = FormValidation.formValidation(form, {
        fields: {
            username: {
                validators: {
                    notEmpty: {
                        message: 'Username is required'
                    }
                }
            },
            password: {
                validators: {
                    notEmpty: {
                        message: 'Password is required'
                    }
                }
            }
        },
        plugins: {
            trigger: new FormValidation.plugins.Trigger(),
            bootstrap: new FormValidation.plugins.Bootstrap5({
                rowSelector: '.fv-row',
                eleInvalidClass: '',
                eleValidClass: ''
            })
        }
    });

    submitButton.addEventListener('click', function (e) {
        // e.preventDefault();

        validator.validate().then(function (status) {
            if (status === 'Valid') {
                submitButton.setAttribute('data-kt-indicator', 'on');
                submitButton.disabled = true;

                // Simulate delay
                setTimeout(() => {
                    submitButton.removeAttribute('data-kt-indicator');
                    submitButton.disabled = false;

                    // Optional: success message (fake login)
                    // Swal.fire({
                    //   text: 'Login successful!',
                    //   icon: 'success',
                    //   confirmButtonText: 'Go',
                    //   customClass: { confirmButton: 'btn btn-primary' }
                    // });

                    form.submit(); // 🔁 real login
                }, 1000);
            }
        });
    });
});
