const API_BASE = "https://your-api-domain.com/api";

const registerForm = document.getElementById("registerForm");

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

const registerBtn = document.getElementById("registerBtn");

const alertOverlay = document.getElementById("alertOverlay");
const alertIcon = document.getElementById("alertIcon");
const alertTitle = document.getElementById("alertTitle");
const alertMessage = document.getElementById("alertMessage");
const alertBtn = document.getElementById("alertBtn");

let registrationSuccess = false;


// SHOW ALERT
function showAlert(title, message, success = true) {

    alertTitle.textContent = title;
    alertMessage.textContent = message;

    registrationSuccess = success;

    if (success) {

        alertIcon.className = "alert-icon";

        alertIcon.innerHTML = `
            <i class="fa-solid fa-check"></i>
        `;

        alertBtn.textContent = "Go to Login";

    } else {

        alertIcon.className = "alert-icon error";

        alertIcon.innerHTML = `
            <i class="fa-solid fa-xmark"></i>
        `;

        alertBtn.textContent = "Try Again";

    }

    alertOverlay.classList.add("show");

}


// CLOSE ALERT
alertBtn.addEventListener("click", function () {

    alertOverlay.classList.remove("show");

    if (registrationSuccess) {

        window.location.href = "login.html";

    }

});


// CLICK OUTSIDE ALERT
alertOverlay.addEventListener("click", function (event) {

    if (event.target === alertOverlay) {

        alertOverlay.classList.remove("show");

    }

});


// SHOW/HIDE PASSWORD
function setupPasswordToggle(inputId, buttonId) {

    const input = document.getElementById(inputId);
    const button = document.getElementById(buttonId);

    button.addEventListener("click", function () {

        if (input.type === "password") {

            input.type = "text";

            button.innerHTML = `
                <i class="fa-regular fa-eye-slash"></i>
            `;

        } else {

            input.type = "password";

            button.innerHTML = `
                <i class="fa-regular fa-eye"></i>
            `;

        }

    });

}

setupPasswordToggle("password", "togglePassword");

setupPasswordToggle("confirmPassword", "toggleConfirmPassword");


// REGISTER
registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    const termsAccepted = document.getElementById("terms").checked;


    // PASSWORD VALIDATION
    if (password !== confirmPassword) {

        showAlert(
            "Password Mismatch!",
            "Your password and confirm password do not match. Please check them.",
            false
        );

        return;

    }


    // PASSWORD LENGTH
    if (password.length < 6) {

        showAlert(
            "Weak Password!",
            "Your password must contain at least 6 characters.",
            false
        );

        return;

    }


    // TERMS VALIDATION
    if (!termsAccepted) {

        showAlert(
            "Terms Required!",
            "Please agree to the Terms & Conditions before registering.",
            false
        );

        return;

    }


    // LOADING
    registerBtn.disabled = true;

    registerBtn.innerHTML = `
        <span>Creating Account...</span>
        <i class="fa-solid fa-spinner"></i>
    `;


    try {

        const response = await fetch(
            `${API_BASE}/BusBooking/AddNewUser`,
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    userName: fullName,
                    email: email,
                    phone: phone,
                    password: password

                })

            }
        );


        const data = await response.json();


        if (response.ok) {

            showAlert(
                "Registration Successful!",
                "Welcome to SL BusGo! Your account has been created successfully. You can now login and book your bus tickets.",
                true
            );

            registerForm.reset();

        } else {

            showAlert(
                "Registration Failed!",
                data.message || "Unable to create your account. Please check your details and try again.",
                false
            );

        }


    } catch (error) {

        showAlert(
            "Connection Error!",
            "Unable to connect to the server. Please check your internet connection and try again.",
            false
        );

    }


    finally {

        registerBtn.disabled = false;

        registerBtn.innerHTML = `
            <span>Create Account</span>
            <i class="fa-solid fa-arrow-right"></i>
        `;

    }

});