// document.addEventListener('DOMContentLoaded', function (ev) {
//   console.log("domconetentloaded", ev)
//   const form = document.getElementById('registrationForm');
//   form.addEventListener('submit', function (event) {
//     // Remove previous errors
//     const inputs = form.querySelectorAll('input');
//     inputs.forEach(input => {
//       const error = input.nextElementSibling;
//       if (error && error.classList.contains('error-message')) {
//         error.remove();
//       }
//     });

//     let hasErrors = false;

//     inputs.forEach(input => {
//       if (input.value.trim() === '') {
//         hasErrors = true;
//         input.classList.add('is-invalid');

//         // Show error message
//         const errorDiv = document.createElement('div');

//         errorDiv.className = 'error-message';
//         errorDiv.textContent = `${input.placeholder} is required.`;
//         input.parentNode.appendChild(errorDiv);
//       }

//       if (input.name === 'email' && input.value.trim() !== '') {
//         const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//         if (!emailRegex.test(input.value)) {
//           hasErrors = true;
//           input.classList.add('is-invalid');
//           const errorDiv = document.createElement('div');
//           errorDiv.className = 'error-message';
//           errorDiv.textContent = 'Enter a valid email address.';
//           input.parentNode.appendChild(errorDiv);
//         }
//       }

//       if (input.name === 'password1' && input.value.length < 8) {
//         hasErrors = true;
//         input.classList.add('is-invalid');
//         const errorDiv = document.createElement('div');
//         errorDiv.className = 'error-message';
//         errorDiv.textContent = 'Password must be at least 8 characters.';
//         input.parentNode.appendChild(errorDiv);
//       }
//     });

//     if (hasErrors) {
//       event.preventDefault();
//     }
//   });
// });

document.addEventListener('DOMContentLoaded', function () {
  // Grab elements once
  const form = document.getElementById('kt_sign_up_form');
  // console.log(form)
  const submitButton = document.getElementById('kt_sign_up_submit');

  // 1️⃣  Build the validator ----------------------------------------------------
  const validator = FormValidation.formValidation(form, {
    fields: {
      username: {
        validators: {
          notEmpty: { message: 'Username is required' },
          stringLength: {
            min: 3,
            max: 20,
            message: '3–20 characters'
          },
          regexp: {
            regexp: /^[a-zA-Z0-9_]+$/,
            message: 'Only letters, numbers & “_”'
          }
        }
      },

      first_name: {
        validators: {
          notEmpty: { message: 'First name is required' },
          regexp: {
            regexp: /^[A-Za-z\s'-]+$/,
            message: 'Letters only'
          }
        }
      },

      last_name: {
        validators: {
          notEmpty: { message: 'Last name is required' },
          regexp: {
            regexp: /^[A-Za-z\s'-]+$/,
            message: 'Letters only'
          }
        }
      },

      email: {
        validators: {
          notEmpty: { message: 'E‑mail is required' },
          emailAddress: { message: 'Invalid e‑mail address' }
        }
      },

      password1: {
        validators: {
          notEmpty: { message: 'Password is required' },
          callback: {
            message: 'Use 8+ chars, upper, lower, digit',
            callback: function (input) {
              const value = input.value;
              return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value);
            }
          }
        }
      },

      password2: {
        validators: {
          notEmpty: { message: 'Please confirm the password' },
          identical: {
            compare: function () {
              return form.querySelector('[name="password1"]').value;
            },
            message: 'Passwords do not match'
          }
        }
      }
    },

    plugins: {
      // 🔌 Required Metronic helpers
      trigger: new FormValidation.plugins.Trigger(),
      bootstrap: new FormValidation.plugins.Bootstrap5({
        rowSelector: '.fv-row',
        eleInvalidClass: '',   // Metronic already styles invalid inputs
        eleValidClass: ''    // Metronic already styles valid inputs
      })
    }
  });

  // 2️⃣  Submit handler ---------------------------------------------------------
  submitButton.addEventListener('click', function (e) {
    e.preventDefault();                   // Stop the form for now

    validator.validate().then(function (status) {
      if (status === 'Valid') {
        // Fancy Metronic indicator
        submitButton.setAttribute('data-kt-indicator', 'on');
        submitButton.disabled = true;

        // Simulate server request (2 s)
        setTimeout(() => {
          submitButton.removeAttribute('data-kt-indicator');
          submitButton.disabled = false;

          Swal.fire({
            text: 'Account created successfully!',
            icon: 'success',
            buttonsStyling: false,
            confirmButtonText: 'Awesome 👍',
            customClass: { confirmButton: 'btn btn-primary' }
          });

          form.submit();  // <‑‑ real submission
        }, 2000);
      }
    });
  });
});