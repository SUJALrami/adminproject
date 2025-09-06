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
                    form.submit(); // 🔁 real login
                }, 1000);
            }
        });
    });
});
