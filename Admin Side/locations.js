const API_BASE = "https://api.freeprojectapi.com/api/BusBooking/GetBusLocations";


// =====================================
// ELEMENTS
// =====================================

const locationFormSection = document.getElementById("locationFormSection");
const locationForm = document.getElementById("locationForm");

const locationIdInput = document.getElementById("locationId");
const locationNameInput = document.getElementById("locationName");
const locationAddressInput = document.getElementById("locationAddress");

const locationTableBody = document.getElementById("locationTableBody");

const totalLocations = document.getElementById("totalLocations");
const totalAddresses = document.getElementById("totalAddresses");

const searchLocation = document.getElementById("searchLocation");

const alertOverlay = document.getElementById("alertOverlay");
const alertIcon = document.getElementById("alertIcon");
const alertTitle = document.getElementById("alertTitle");
const alertMessage = document.getElementById("alertMessage");

let locations = [];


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
// LOAD LOCATIONS
// =====================================

async function loadLocations() {

    locationTableBody.innerHTML = `
        <tr>
            <td colspan="4" class="loading">Loading locations...</td>
        </tr>
    `;

    try {

        const response = await apiRequest("GetBusLocations");

        locations = getResponseData(response);

        renderLocations(locations);

        updateStatistics();

    } catch (error) {

        console.error("Location loading error:", error);

        locationTableBody.innerHTML = `
            <tr>
                <td colspan="4" class="loading">
                    Unable to load locations. Check your API connection.
                </td>
            </tr>
        `;
    }
}


// =====================================
// RENDER LOCATION TABLE
// =====================================

function renderLocations(data) {

    if (!data.length) {

        locationTableBody.innerHTML = `
            <tr>
                <td colspan="4" class="loading">
                    No locations found.
                </td>
            </tr>
        `;

        return;
    }

    locationTableBody.innerHTML = "";

    data.forEach(location => {

        const id = location.locationId ?? location.id ?? "";
        const name = location.locationName ?? location.name ?? "N/A";

        const address =
            location.address ??
            location.locationAddress ??
            location.addressName ??
            "Not available";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(String(id))}</td>

            <td>
                <strong>${escapeHTML(String(name))}</strong>
            </td>

            <td>${escapeHTML(String(address))}</td>

            <td>
                <button class="action-btn edit-btn"
                    title="Edit"
                    onclick="editLocation('${escapeHTML(String(id))}')">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="action-btn delete-btn"
                    title="Delete"
                    onclick="deleteLocation('${escapeHTML(String(id))}')">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;

        locationTableBody.appendChild(row);

    });

}


// =====================================
// UPDATE STATISTICS
// =====================================

function updateStatistics() {

    totalLocations.textContent = locations.length;

    const addressCount = locations.filter(location => {

        return Boolean(
            location.address ||
            location.locationAddress ||
            location.addressName
        );

    }).length;

    totalAddresses.textContent = addressCount;
}


// =====================================
// OPEN FORM
// =====================================

document.getElementById("openFormBtn").addEventListener("click", () => {

    resetForm();

    document.getElementById("formTitle").textContent = "Add New Location";

    locationFormSection.classList.add("show");

    locationFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// =====================================
// CLOSE FORM
// =====================================

function closeForm() {

    locationFormSection.classList.remove("show");

    resetForm();
}

document.getElementById("closeFormBtn").addEventListener("click", closeForm);

document.getElementById("cancelBtn").addEventListener("click", closeForm);


function resetForm() {

    locationForm.reset();

    locationIdInput.value = "";

}


// =====================================
// ADD / UPDATE LOCATION
// =====================================

locationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const id = locationIdInput.value;

    const locationName = locationNameInput.value.trim();

    const address = locationAddressInput.value.trim();

    if (!locationName) {

        showAlert("Error!", "Please enter a location name.", false);

        return;
    }

    try {

        if (id) {

            // UPDATE LOCATION

            const updateData = {
                locationId: Number(id),
                locationName: locationName
            };

            await apiRequest("PutBusLocation", "PUT", updateData);

            showAlert("Updated!", "Location updated successfully.", true);

        } else {

            // ADD LOCATION

            const newLocation = {
                locationName: locationName
            };

            const response = await apiRequest(
                "PostBusLocation",
                "POST",
                newLocation
            );

            // Address creation is a separate API operation.
            if (address) {

                const returnedId =
                    response.data?.locationId ??
                    response.data?.id ??
                    response.locationId ??
                    response.id;

                if (!returnedId) {
                    throw new Error(
                        "Location was created, but its ID was not returned. Address could not be saved."
                    );
                }

                const addressData = {
                    locationId: returnedId,
                    address: address
                };

                await apiRequest(
                    "PostBusLocationAddress",
                    "POST",
                    addressData
                );

            }

            showAlert("Success!", "New location added successfully.", true);

        }

        closeForm();

        await loadLocations();

    } catch (error) {

        console.error("Save location error:", error);

        showAlert("Error!", error.message || "Unable to save location.", false);

    }

});


// =====================================
// EDIT LOCATION
// =====================================

async function editLocation(id) {

    const location = locations.find(item => {

        return String(item.locationId ?? item.id) === String(id);

    });

    if (!location) return;

    locationIdInput.value = id;

    locationNameInput.value =
        location.locationName ?? location.name ?? "";

    locationAddressInput.value =
        location.address ??
        location.locationAddress ??
        location.addressName ??
        "";

    document.getElementById("formTitle").textContent = "Update Location";

    locationFormSection.classList.add("show");

    locationFormSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// =====================================
// DELETE LOCATION
// =====================================

async function deleteLocation(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this location?"
    );

    if (!confirmed) return;

    try {

        await apiRequest(
            `DeleteBusLocation?locationId=${encodeURIComponent(id)}`,
            "DELETE"
        );

        showAlert("Deleted!", "Location deleted successfully.", true);

        await loadLocations();

    } catch (error) {

        console.error("Delete location error:", error);

        showAlert("Error!", error.message || "Unable to delete location.", false);

    }

}


// =====================================
// SEARCH LOCATIONS
// =====================================

searchLocation.addEventListener("input", function () {

    const searchValue = this.value.toLowerCase().trim();

    const filteredLocations = locations.filter(location => {

        const id = String(location.locationId ?? location.id ?? "");

        const name = String(
            location.locationName ?? location.name ?? ""
        );

        const address = String(
            location.address ??
            location.locationAddress ??
            location.addressName ??
            ""
        );

        return (
            id.toLowerCase().includes(searchValue) ||
            name.toLowerCase().includes(searchValue) ||
            address.toLowerCase().includes(searchValue)
        );

    });

    renderLocations(filteredLocations);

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

loadLocations();