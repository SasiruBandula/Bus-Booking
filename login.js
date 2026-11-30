const API_BASE = "https://your-api-domain.com/api";

const loginForm = document.getElementById("loginForm");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const loginBtn = document.getElementById("loginBtn");

const alertOverlay = document.getElementById("alertOverlay");
const alertIcon = document.getElementById("alertIcon");
const alertTitle = document.getElementById("alertTitle");
const alertMessage = document.getElementById("alertMessage");
const alertBtn = document.getElementById("alertBtn");


// SHOW ALERT
function showAlert(title, message, success = true) {

    alertTitle.textContent = title;
    alertMessage.textContent = message;

    if (success) {

        alertIcon.className = "alert-icon";

        alertIcon.innerHTML = `
            <i class="fa-solid fa-check"></i>
        `;

    } else {

        alertIcon.className = "alert-icon error";

        alertIcon.innerHTML = `
            <i class="fa-solid fa-xmark"></i>
        `;

    }

    alertOverlay.classList.add("show");
}


// CLOSE ALERT
alertBtn.addEventListener("click", function () {

    alertOverlay.classList.remove("show");

    if (alertTitle.textContent === "Login Successful!") {

        window.location.href = "index.html";

    }

});


// CLOSE WHEN CLICKING OUTSIDE
alertOverlay.addEventListener("click", function (event) {

    if (event.target === alertOverlay) {

        alertOverlay.classList.remove("show");

    }

});


// PASSWORD SHOW/HIDE
document.getElementById("togglePassword").addEventListener("click", function () {

    const password = passwordInput;

    if (password.type === "password") {

        password.type = "text";

        this.innerHTML = `
            <i class="fa-regular fa-eye-slash"></i>
        `;

    } else {

        password.type = "password";

        this.innerHTML = `
            <i class="fa-regular fa-eye"></i>
        `;

    }

});


// LOGIN
loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {

        showAlert(
            "Missing Details",
            "Please enter your email address and password.",
            false
        );

        return;

    }

    loginBtn.disabled = true;

    loginBtn.innerHTML = `
        <span>Logging in...</span>
        <i class="fa-solid fa-spinner"></i>
    `;

    try {

        const response = await fetch(`${API_BASE}/BusBooking/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                email: email,
                password: password

            })

        });

        const data = await response.json();

        if (response.ok) {

            // SAVE LOGIN INFORMATION
            localStorage.setItem("loggedInUser", JSON.stringify(data));

            showAlert(
                "Login Successful!",
                "Welcome back to SL BusGo! You have successfully logged into your account.",
                true
            );

        } else {

            showAlert(
                "Login Failed!",
                data.message || "Invalid email address or password. Please try again.",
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

        loginBtn.disabled = false;

        loginBtn.innerHTML = `
            <span>Login</span>
            <i class="fa-solid fa-arrow-right"></i>
        `;

    }

});