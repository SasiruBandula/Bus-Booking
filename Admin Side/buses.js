const API_BASE = "";

let buses = [];
let vendors = [];
let locations = [];

const busFormSection = document.getElementById("busFormSection");
const busForm = document.getElementById("busForm");
const busTableBody = document.getElementById("busTableBody");


// Sri Lankan bus photographs
const busImages = [
    "https://commons.wikimedia.org/wiki/Special:FilePath/Sri_Lanka_Bus.jpg",
    "https://commons.wikimedia.org/wiki/Special:FilePath/SLTB_inter-city_bus_%287568869668%29.jpg",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Lanka_Ashok_Leyland_bus_on_Colombo_road_02.jpg",
    "https://commons.wikimedia.org/wiki/Special:FilePath/Trip_buses_in_Sri_Lanka.jpg"
];

function getBusImage(index) {
    return busImages[index % busImages.length];
}


// API response helper
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error("API request failed. Status: " + response.status);
    }

    const result = await response.json();

    if (result && result.result === false) {
        throw new Error(result.message || "API operation failed.");
    }

    return result;
}


// Extract array from API response
function getArray(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.result)) return data.result;
    return [];
}


// Load initial data
async function loadInitialData() {
    try {
        await Promise.all([
            loadVendors(),
            loadLocations()
        ]);

        await loadBuses();

    } catch (error) {
        console.error(error);
        showAlert("Error", error.message, "error");
    }
}


// Load vendors
async function loadVendors() {
    const response = await apiRequest(
        `${API_BASE}/BusBooking/GetBusVendors`
    );

    vendors = getArray(response);

    const select = document.getElementById("vendorId");

    select.innerHTML = `<option value="">Select Vendor</option>`;

    vendors.forEach(vendor => {
        const id = vendor.vendorId ?? vendor.id;
        const name = vendor.vendorName ?? vendor.name ?? `Vendor ${id}`;

        select.innerHTML += `
            <option value="${id}">${escapeHTML(name)}</option>
        `;
    });
}


// Load locations
async function loadLocations() {
    const response = await apiRequest(
        `${API_BASE}/BusBooking/GetBusLocations`
    );

    locations = getArray(response);

    const selects = [
        document.getElementById("fromLocation"),
        document.getElementById("toLocation")
    ];

    selects.forEach(select => {
        select.innerHTML = `<option value="">Select Location</option>`;

        locations.forEach(location => {
            const id = location.locationId ?? location.id;
            const name = location.locationName ?? location.name;

            select.innerHTML += `
                <option value="${id}">${escapeHTML(name || "Location")}</option>
            `;
        });
    });
}


// Load bus schedules
async function loadBuses() {
    busTableBody.innerHTML = `
        <tr><td colspan="8" class="loading">Loading buses...</td></tr>
    `;

    try {
        // The API documentation requires a vendorId for this endpoint.
        // Load schedules for every registered vendor.
        const responses = await Promise.all(
            vendors.map(vendor => {
                const id = vendor.vendorId ?? vendor.id;

                return apiRequest(
                    `${API_BASE}/BusBooking/GetBusSchedules?vendorId=${encodeURIComponent(id)}`
                );
            })
        );

        buses = responses.flatMap(response => getArray(response));

        displayBuses(buses);
        updateStatistics();


// Display bus schedules
function displayBuses(data) {

    if (!data.length) {
        busTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    No bus schedules found.
                </td>
            </tr>
        `;
        return;
    }

    busTableBody.innerHTML = data.map((bus, index) => {

        const scheduleId = bus.scheduleId ?? bus.id ?? "";
        const busName = bus.busName ?? "Unnamed Bus";
        const vehicleNo = bus.busVehicleNo ?? "Not Available";

        const fromName = getLocationName(bus.fromLocation);
        const toName = getLocationName(bus.toLocation);

        const travelDate = formatDate(bus.scheduleDate);
        const departure = formatTime(bus.departureTime);

        const price = Number(bus.price || 0);
        const seats = bus.totalSeats ?? 0;

        return `
            <tr>

                <td>
                    <div class="bus-info">
                        <img src="${getBusImage(index)}"
                             alt="Sri Lankan bus"
                             onerror="this.src='https://placehold.co/150x100?text=Bus'">

                        <div>
                            <strong>${escapeHTML(busName)}</strong>
                            <small>Schedule ID: ${escapeHTML(scheduleId)}</small>
                        </div>
                    </div>
                </td>

                <td>${escapeHTML(vehicleNo)}</td>

                <td>
                    <span class="route-text">
                        ${escapeHTML(fromName)} → ${escapeHTML(toName)}
                    </span>
                </td>

                <td>${travelDate}</td>

                <td>${departure}</td>

                <td>
                    <span class="price-text">
                        Rs. ${price.toLocaleString("en-LK")}
                    </span>
                </td>

                <td>${seats}</td>

                <td>
                    <div class="action-buttons">

                        <button class="edit-btn"
                                title="Edit Bus"
                                onclick="editBus('${escapeJS(scheduleId)}')">
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button class="delete-btn"
                                title="Delete Bus"
                                onclick="deleteBus('${escapeJS(scheduleId)}')">
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>
                </td>

            </tr>
        `;
    }).join("");
}


// Find location name
function getLocationName(id) {
    const location = locations.find(item =>
        String(item.locationId ?? item.id) === String(id)
    );

    return location
        ? location.locationName ?? location.name ?? "Location"
        : "Location " + id;
}


// Statistics
function updateStatistics() {

    document.getElementById("totalBuses").textContent =
        new Set(buses.map(bus => bus.busVehicleNo)).size;

    document.getElementById("totalSchedules").textContent =
        buses.length;

    const seats = buses.reduce(
        (total, bus) => total + Number(bus.totalSeats || 0), 0
    );

    document.getElementById("totalSeats").textContent = seats;
}


// Open form
document.getElementById("openFormBtn").addEventListener("click", () => {
    resetForm();
    busFormSection.classList.add("show");
    busFormSection.scrollIntoView({ behavior: "smooth" });
});


// Close form
function closeForm() {
    busFormSection.classList.remove("show");
    resetForm();
}

document.getElementById("closeFormBtn").addEventListener("click", closeForm);
document.getElementById("cancelBtn").addEventListener("click", closeForm);


// Reset form
function resetForm() {
    busForm.reset();
    document.getElementById("scheduleId").value = "";
    document.getElementById("formTitle").textContent = "Add New Bus";
}


// Add or update bus
busForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const scheduleId = document.getElementById("scheduleId").value;

    const departureTime = document.getElementById("departureTime").value;
    const arrivalTime = document.getElementById("arrivalTime").value;

    if (new Date(arrivalTime) <= new Date(departureTime)) {
        showAlert("Invalid Time", "Arrival must be later than departure.", "error");
        return;
    }

    const busData = {
        vendorId: Number(document.getElementById("vendorId").value),
        busName: document.getElementById("busName").value.trim(),
        busVehicleNo: document.getElementById("vehicleNo").value.trim(),
        fromLocation: Number(document.getElementById("fromLocation").value),
        toLocation: Number(document.getElementById("toLocation").value),
        departureTime: new Date(departureTime).toISOString(),
        arrivalTime: new Date(arrivalTime).toISOString(),
        scheduleDate: new Date(
            document.getElementById("scheduleDate").value + "T00:00:00"
        ).toISOString(),
        price: Number(document.getElementById("price").value),
        totalSeats: Number(document.getElementById("totalSeatsInput").value)
    };

    if (busData.fromLocation === busData.toLocation) {
        showAlert("Invalid Route", "Starting and destination locations must be different.", "error");
        return;
    }

    try {

        if (scheduleId) {

            // Update existing schedule
            await apiRequest(
                `${API_BASE}/BusBooking/PutBusSchedule`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...busData,
                        scheduleId: Number(scheduleId)
                    })
                }
            );

            showAlert("Updated!", "Bus schedule updated successfully.");

        } else {

            // Add new schedule
            await apiRequest(
                `${API_BASE}/BusBooking/PostBusSchedule`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(busData)
                }
            );

            showAlert("Success!", "New bus schedule added successfully.");
        }

        closeForm();
        await loadBuses();

    } catch (error) {
        console.error(error);
        showAlert("Error", error.message, "error");
    }

});


// Edit bus
function editBus(id) {

    const bus = buses.find(item =>
        String(item.scheduleId ?? item.id) === String(id)
    );

    if (!bus) return;

    document.getElementById("scheduleId").value =
        bus.scheduleId ?? bus.id;

    document.getElementById("busName").value = bus.busName || "";
    document.getElementById("vehicleNo").value = bus.busVehicleNo || "";

    document.getElementById("vendorId").value = bus.vendorId ?? "";
    document.getElementById("fromLocation").value = bus.fromLocation ?? "";
    document.getElementById("toLocation").value = bus.toLocation ?? "";

    document.getElementById("departureTime").value =
        toDateTimeInput(bus.departureTime);

    document.getElementById("arrivalTime").value =
        toDateTimeInput(bus.arrivalTime);

    document.getElementById("scheduleDate").value =
        toDateInput(bus.scheduleDate);

    document.getElementById("price").value = bus.price ?? "";
    document.getElementById("totalSeatsInput").value = bus.totalSeats ?? "";

    document.getElementById("formTitle").textContent = "Update Bus Details";

    busFormSection.classList.add("show");
    busFormSection.scrollIntoView({ behavior: "smooth" });
}


// Delete bus
async function deleteBus(id) {

    if (!confirm("Are you sure you want to delete this bus schedule?")) {
        return;
    }

    try {

        await apiRequest(
            `${API_BASE}/BusBooking/DeleteBusSchedule`,
            {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    scheduleId: Number(id)
                })
            }
        );

        showAlert("Deleted!", "Bus schedule deleted successfully.");

        await loadBuses();

    } catch (error) {
        console.error(error);
        showAlert("Delete Failed", error.message, "error");
    }
}


// Search buses
document.getElementById("searchBus").addEventListener("input", function () {

    const search = this.value.toLowerCase();

    const filtered = buses.filter(bus => {

        const name = (bus.busName || "").toLowerCase();
        const vehicle = (bus.busVehicleNo || "").toLowerCase();

        return name.includes(search) || vehicle.includes(search);
    });

    displayBuses(filtered);
});


// Date formatting
function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
}

function formatTime(date) {
    if (!date) return "-";

    return new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function toDateTimeInput(value) {
    if (!value) return "";

    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset)
        .toISOString()
        .slice(0, 16);
}

function toDateInput(value) {
    if (!value) return "";

    return new Date(value).toISOString().slice(0, 10);
}


// Escape text before displaying API values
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
    return String(value ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}


// Alert modal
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

    document.getElementById("alertOverlay").classList.add("show");
}

document.getElementById("alertOkBtn").addEventListener("click", () => {
    document.getElementById("alertOverlay").classList.remove("show");
});


// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("admin");
    sessionStorage.removeItem("admin");
});


// Start page
loadInitialData();
