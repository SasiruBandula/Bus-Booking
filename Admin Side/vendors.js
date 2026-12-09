const API_BASE = "https://api.freeprojectapi.com/api/BusBooking/GetBusVendors";

let vendors = [];

const vendorForm = document.getElementById("vendorForm");
const vendorTableBody = document.getElementById("vendorTableBody");


// GET ARRAY
function getArray(data) {

    if (Array.isArray(data)) return data;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.result)) return data.result;

    return [];
}


// LOAD VENDORS
async function loadVendors() {

    try {

        vendorTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading">Loading vendors...</td>
            </tr>
        `;

        const response = await apiRequest(
            `${API_BASE}/BusBooking/GetBusVendors`
        );

        vendors = getArray(response);

        displayVendors(vendors);
        updateStatistics();

// DISPLAY VENDORS
function displayVendors(data) {

    if (data.length === 0) {

        vendorTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty">
                    No vendors found.
                </td>
            </tr>
        `;

        return;
    }

    vendorTableBody.innerHTML = data.map(vendor => {

        const id = vendor.vendorId ?? vendor.id ?? "";

        const name = vendor.vendorName ?? vendor.name ?? "N/A";
        const contact = vendor.vendorContact ?? vendor.contactNumber ?? vendor.phone ?? "-";
        const email = vendor.vendorEmail ?? vendor.email ?? "-";
        const address = vendor.vendorAddress ?? vendor.address ?? "-";

        return `
            <tr>

                <td class="vendor-id">#${escapeHTML(id)}</td>

                <td class="vendor-name">${escapeHTML(name)}</td>

                <td>${escapeHTML(contact)}</td>

                <td>${escapeHTML(email)}</td>

                <td>${escapeHTML(address)}</td>

                <td>
                    <div class="action-buttons">

                        <button class="edit-btn"
                            onclick="editVendor('${escapeJS(id)}')"
                            title="Edit Vendor">
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button class="delete-btn"
                            onclick="deleteVendor('${escapeJS(id)}')"
                            title="Delete Vendor">
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>
                </td>

            </tr>
        `;

    }).join("");
}


// UPDATE STATISTICS
function updateStatistics() {

    document.getElementById("totalVendors").textContent =
        vendors.length;

    document.getElementById("busProviders").textContent =
        vendors.length;
}


// OPEN FORM
document.getElementById("openFormBtn").addEventListener("click", () => {

    resetForm();

    document.getElementById("vendorFormSection").classList.add("show");

    document.getElementById("vendorFormSection")
        .scrollIntoView({ behavior: "smooth" });

});


// CLOSE FORM
function closeForm() {

    document.getElementById("vendorFormSection")
        .classList.remove("show");

    resetForm();
}

document.getElementById("closeFormBtn")
    .addEventListener("click", closeForm);

document.getElementById("cancelBtn")
    .addEventListener("click", closeForm);


// RESET FORM
function resetForm() {

    vendorForm.reset();

    document.getElementById("vendorId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Vendor";
}


// ADD / UPDATE VENDOR
vendorForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const vendorId = document.getElementById("vendorId").value;

    // Confirm these property names with your API documentation.
    const vendorData = {
        vendorName: document.getElementById("vendorName").value.trim(),
        vendorContact: document.getElementById("vendorContact").value.trim(),
        vendorEmail: document.getElementById("vendorEmail").value.trim(),
        vendorAddress: document.getElementById("vendorAddress").value.trim()
    };

    try {

        if (vendorId) {

            await apiRequest(
                `${API_BASE}/BusBooking/PutBusVendors`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        ...vendorData,
                        vendorId: Number(vendorId)
                    })
                }
            );

            showAlert("Updated!", "Vendor updated successfully.");

        } else {

            await apiRequest(
                `${API_BASE}/BusBooking/PostBusVendor`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(vendorData)
                }
            );

            showAlert("Success!", "New vendor added successfully.");
        }

        closeForm();

        await loadVendors();

    } catch (error) {

        console.error(error);

        showAlert("Error", error.message, "error");
    }

});


// EDIT VENDOR
function editVendor(id) {

    const vendor = vendors.find(item =>
        String(item.vendorId ?? item.id) === String(id)
    );

    if (!vendor) return;

    document.getElementById("vendorId").value =
        vendor.vendorId ?? vendor.id;

    document.getElementById("vendorName").value =
        vendor.vendorName ?? vendor.name ?? "";

    document.getElementById("vendorContact").value =
        vendor.vendorContact ?? vendor.contactNumber ?? vendor.phone ?? "";

    document.getElementById("vendorEmail").value =
        vendor.vendorEmail ?? vendor.email ?? "";

    document.getElementById("vendorAddress").value =
        vendor.vendorAddress ?? vendor.address ?? "";

    document.getElementById("formTitle").textContent =
        "Update Vendor Details";

    document.getElementById("vendorFormSection")
        .classList.add("show");

    document.getElementById("vendorFormSection")
        .scrollIntoView({ behavior: "smooth" });
}


// DELETE VENDOR
async function deleteVendor(id) {

    if (!confirm("Are you sure you want to delete this vendor?")) {
        return;
    }

    try {

        // Confirm the DELETE endpoint's expected parameter in Swagger.
        await apiRequest(
            `${API_BASE}/BusBooking/DeleteBusVendor?vendorId=${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        showAlert("Deleted!", "Vendor deleted successfully.");

        await loadVendors();

    } catch (error) {

        console.error(error);

        showAlert("Delete Failed", error.message, "error");
    }
}


// SEARCH VENDORS
document.getElementById("searchVendor")
    .addEventListener("input", function() {

        const search = this.value.toLowerCase();

        const filtered = vendors.filter(vendor => {

            const name = (
                vendor.vendorName ?? vendor.name ?? ""
            ).toLowerCase();

            const id = String(vendor.vendorId ?? vendor.id ?? "");

            const email = (
                vendor.vendorEmail ?? vendor.email ?? ""
            ).toLowerCase();

            return name.includes(search) ||
                id.includes(search) ||
                email.includes(search);
        });

        displayVendors(filtered);
    });


// ESCAPE HTML
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function escapeJS(value) {

    return String(value ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'");
}


// ALERT
function showAlert(title, message, type = "success") {

    document.getElementById("alertTitle").textContent = title;

    document.getElementById("alertMessage").textContent = message;

    const icon = document.getElementById("alertIcon");

    if (type === "error") {

        icon.innerHTML = `<i class="fa-solid fa-xmark"></i>`;
        icon.style.background = "#ffe5e5";
        icon.style.color = "#e5222a";

    } else {

        icon.innerHTML = `<i class="fa-solid fa-check"></i>`;
        icon.style.background = "#e1f7eb";
        icon.style.color = "#159b64";
    }

    document.getElementById("alertOverlay")
        .classList.add("show");
}


document.getElementById("alertOkBtn")
    .addEventListener("click", () => {

        document.getElementById("alertOverlay")
            .classList.remove("show");

    });


// LOGOUT
document.getElementById("logoutBtn")
    .addEventListener("click", () => {

        localStorage.removeItem("admin");
        sessionStorage.removeItem("admin");

    });


// START
loadVendors();
