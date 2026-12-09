
const API_BASE = "";

const userFormSection = document.getElementById("userFormSection");
const userForm = document.getElementById("userForm");

const userIdInput = document.getElementById("userId");
const fullNameInput = document.getElementById("fullName");
const userNameInput = document.getElementById("userName");
const emailIdInput = document.getElementById("emailId");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");

const userTableBody = document.getElementById("userTableBody");

const totalUsers = document.getElementById("totalUsers");
const activeUsers = document.getElementById("activeUsers");

const searchUser = document.getElementById("searchUser");

const alertOverlay = document.getElementById("alertOverlay");
const alertIcon = document.getElementById("alertIcon");
const alertTitle = document.getElementById("alertTitle");
const alertMessage = document.getElementById("alertMessage");

let users = [];


// =====================================
// API HELPER
// =====================================

async function apiRequest(endpoint, method = "GET", body = null) {

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}/${endpoint}`, options);

    const result = await response.json();

    if (!response.ok || result.result === false) {
        throw new Error(result.message || "API request failed.");
    }

    return result;
}


function getResponseData(response) {

    if (Array.isArray(response)) return response;

    if (Array.isArray(response.data)) return response.data;

    if (Array.isArray(response.result)) return response.result;

    return [];
}


// =====================================
// LOAD USERS
// =====================================

async function loadUsers() {

    userTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading">Loading users...</td>
        </tr>
    `;

    try {

        const response = await apiRequest("GetAllUsers");

        users = getResponseData(response);

        renderUsers(users);

        updateStatistics();

    } catch (error) {

        console.error("Users loading error:", error);

        userTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    Unable to load users. Check your API connection.
                </td>
            </tr>
        `;

    }

}


// =====================================
// RENDER USERS
// =====================================

function renderUsers(data) {

    if (!data.length) {

        userTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    No users found.
                </td>
            </tr>
        `;

        return;
    }

    userTableBody.innerHTML = "";

    data.forEach(user => {

        const id = user.userId ?? user.id ?? "";

        const name =
            user.fullName ??
            user.customerName ??
            user.name ??
            "N/A";

        const username =
            user.userName ??
            user.username ??
            "N/A";

        const email =
            user.emailId ??
            user.email ??
            "N/A";

        const phone =
            user.phone ??
            user.contactNumber ??
            user.mobile ??
            "N/A";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(String(id))}</td>

            <td>
                <strong>${escapeHTML(String(name))}</strong>
            </td>

            <td>${escapeHTML(String(username))}</td>

            <td>${escapeHTML(String(email))}</td>

            <td>${escapeHTML(String(phone))}</td>

            <td>
                <button class="action-btn edit-btn"
                    title="Edit"
                    onclick="editUser('${escapeHTML(String(id))}')">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="action-btn delete-btn"
                    title="Delete"
                    onclick="deleteUser('${escapeHTML(String(id))}')">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        userTableBody.appendChild(row);

    });

}


// =====================================
// STATISTICS
// =====================================

function updateStatistics() {

    totalUsers.textContent = users.length;

    // The API does not document an account-status field.
    // Therefore, this displays the total registered customers.
    activeUsers.textContent = users.length;

}


// =====================================
// OPEN FORM
// =====================================

document.getElementById("openFormBtn").addEventListener("click", () => {

    resetForm();

    document.getElementById("formTitle").textContent = "Add New User";

    passwordInput.required = true;

    document.getElementById("passwordHint").textContent =
        "Required when creating a new user.";

    userFormSection.classList.add("show");

    userFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// =====================================
// CLOSE FORM
// =====================================

function closeForm() {

    userFormSection.classList.remove("show");

    resetForm();

}

document.getElementById("closeFormBtn").addEventListener("click", closeForm);

document.getElementById("cancelBtn").addEventListener("click", closeForm);


function resetForm() {

    userForm.reset();

    userIdInput.value = "";

    passwordInput.required = true;

}


// =====================================
// ADD / UPDATE USER
// =====================================

userForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const id = userIdInput.value;

    const fullName = fullNameInput.value.trim();
    const userName = userNameInput.value.trim();
    const emailId = emailIdInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;

    if (!fullName || !userName || !emailId) {

        showAlert("Error!", "Please fill in all required fields.", false);

        return;
    }

    if (!id && !password) {

        showAlert("Error!", "Please enter a password for the new user.", false);

        return;
    }

    try {

        if (id) {

            // UPDATE USER

            const updateData = {
                userId: Number(id),
                fullName: fullName,
                userName: userName,
                emailId: emailId,
                phone: phone
            };

            // Only include password if a new one was entered.
            if (password) {
                updateData.password = password;
            }

            await apiRequest("UpdateUser", "POST", updateData);

            showAlert("Updated!", "User information updated successfully.", true);

        } else {

            // ADD NEW USER

            const newUser = {
                fullName: fullName,
                userName: userName,
                emailId: emailId,
                phone: phone,
                password: password
            };

            await apiRequest("AddNewUser", "POST", newUser);

            showAlert("Success!", "New user registered successfully.", true);

        }

        closeForm();

        await loadUsers();

    } catch (error) {

        console.error("Save user error:", error);

        showAlert("Error!", error.message || "Unable to save user.", false);

    }

});


// =====================================
// EDIT USER
// =====================================

function editUser(id) {

    const user = users.find(item => {

        return String(item.userId ?? item.id) === String(id);

    });

    if (!user) return;

    userIdInput.value = id;

    fullNameInput.value =
        user.fullName ??
        user.customerName ??
        user.name ??
        "";

    userNameInput.value =
        user.userName ??
        user.username ??
        "";

    emailIdInput.value =
        user.emailId ??
        user.email ??
        "";

    phoneInput.value =
        user.phone ??
        user.contactNumber ??
        user.mobile ??
        "";

    passwordInput.value = "";

    passwordInput.required = false;

    document.getElementById("passwordHint").textContent =
        "Leave empty to keep the existing password.";

    document.getElementById("formTitle").textContent = "Update User";

    userFormSection.classList.add("show");

    userFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// =====================================
// DELETE USER
// =====================================

async function deleteUser(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this user?"
    );

    if (!confirmed) return;

    try {

        await apiRequest(
            `DeleteUserByUserId?userId=${encodeURIComponent(id)}`,
            "DELETE"
        );

        showAlert("Deleted!", "User deleted successfully.", true);

        await loadUsers();

    } catch (error) {

        console.error("Delete user error:", error);

        showAlert("Error!", error.message || "Unable to delete user.", false);

    }

}


// =====================================
// SEARCH USERS
// =====================================

searchUser.addEventListener("input", function () {

    const searchValue = this.value.toLowerCase().trim();

    const filteredUsers = users.filter(user => {

        const id = String(user.userId ?? user.id ?? "");

        const name = String(
            user.fullName ??
            user.customerName ??
            user.name ??
            ""
        );

        const username = String(
            user.userName ??
            user.username ??
            ""
        );

        const email = String(
            user.emailId ??
            user.email ??
            ""
        );

        const phone = String(
            user.phone ??
            user.contactNumber ??
            user.mobile ??
            ""
        );

        return (
            id.toLowerCase().includes(searchValue) ||
            name.toLowerCase().includes(searchValue) ||
            username.toLowerCase().includes(searchValue) ||
            email.toLowerCase().includes(searchValue) ||
            phone.toLowerCase().includes(searchValue)
        );

    });

    renderUsers(filteredUsers);

});


// =====================================
// ALERT MODAL
// =====================================

function showAlert(title, message, success = true) {

    alertTitle.textContent = title;

    alertMessage.textContent = message;

    if (success) {

        alertIcon.innerHTML = `<i class="fa-solid fa-check"></i>`;

        alertIcon.style.background = "#eaf8ef";
        alertIcon.style.color = "#28a65a";

    } else {

        alertIcon.innerHTML = `<i class="fa-solid fa-xmark"></i>`;

        alertIcon.style.background = "#ffecec";
        alertIcon.style.color = "#e5222a";

    }

    alertOverlay.classList.add("show");

}


document.getElementById("alertOkBtn").addEventListener("click", () => {

    alertOverlay.classList.remove("show");

});


// =====================================
// HTML ESCAPE
// =====================================

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// =====================================
// INITIAL LOAD
// =====================================

loadUsers();