const API_BASE = "";


// =====================================
// ELEMENTS
// =====================================

const bookingTableBody = document.getElementById("bookingTableBody");

const totalBookings = document.getElementById("totalBookings");
const totalPassengers = document.getElementById("totalPassengers");
const todayBookings = document.getElementById("todayBookings");

const searchBooking = document.getElementById("searchBooking");

const detailsModal = document.getElementById("detailsModal");
const bookingDetailsContent = document.getElementById("bookingDetailsContent");

const alertOverlay = document.getElementById("alertOverlay");
const alertIcon = document.getElementById("alertIcon");
const alertTitle = document.getElementById("alertTitle");
const alertMessage = document.getElementById("alertMessage");

let bookings = [];


// =====================================
// API REQUEST
// =====================================

async function apiRequest(endpoint, method = "GET") {

    const response = await fetch(`${API_BASE}/${endpoint}`, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    });

    const result = await response.json();

    if (!response.ok || result.result === false) {
        throw new Error(result.message || "API request failed.");
    }

    return result;
}


// =====================================
// RESPONSE DATA
// =====================================

function getResponseData(response) {

    if (Array.isArray(response)) return response;

    if (Array.isArray(response.data)) return response.data;

    if (Array.isArray(response.result)) return response.result;

    return [];

}


// =====================================
// LOAD BOOKINGS
// =====================================

async function loadBookings() {

    bookingTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading">Loading bookings...</td>
        </tr>
    `;

    try {

        // The documentation describes this endpoint as
        // returning bookings for a vendor.
        const response = await apiRequest("GetAllBusBookings");

        bookings = getResponseData(response);

        renderBookings(bookings);

        updateStatistics();

    } catch (error) {

        console.error("Booking loading error:", error);

        bookingTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    Unable to load bookings. Check your API connection.
                </td>
            </tr>
        `;

    }

}


// =====================================
// RENDER BOOKINGS
// =====================================

function renderBookings(data) {

    if (!data.length) {

        bookingTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading">
                    No bookings found.
                </td>
            </tr>
        `;

        return;
    }

    bookingTableBody.innerHTML = "";

    data.forEach(booking => {

        const id = booking.bookingId ?? booking.id ?? "";

        const customerId = booking.custId ?? booking.customerId ?? "N/A";

        const scheduleId = booking.scheduleId ?? "N/A";

        const date = booking.bookingDate
            ? new Date(booking.bookingDate).toLocaleDateString()
            : "N/A";

        const passengers = getPassengers(booking);

        const row = document.createElement("tr");

        row.innerHTML = `

            <td><strong>${escapeHTML(String(id))}</strong></td>

            <td>${escapeHTML(String(customerId))}</td>

            <td>${escapeHTML(String(scheduleId))}</td>

            <td>${escapeHTML(date)}</td>

            <td>${passengers.length}</td>

            <td>

                <button class="action-btn view-btn"
                    title="View Details"
                    onclick="viewBooking('${escapeHTML(String(id))}')">

                    <i class="fa-solid fa-eye"></i>

                </button>

                <button class="action-btn delete-btn"
                    title="Cancel Booking"
                    onclick="deleteBooking('${escapeHTML(String(id))}')">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </td>

        `;

        bookingTableBody.appendChild(row);

    });

}


// =====================================
// GET PASSENGERS
// =====================================

function getPassengers(booking) {

    return (
        booking.busBookingPassenger ??
        booking.passengers ??
        booking.bookingPassengers ??
        []
    );

}


// =====================================
// STATISTICS
// =====================================

function updateStatistics() {

    totalBookings.textContent = bookings.length;

    let passengerCount = 0;
    let todayCount = 0;

    const today = new Date().toDateString();

    bookings.forEach(booking => {

        const passengers = getPassengers(booking);

        passengerCount += passengers.length;

        if (booking.bookingDate) {

            const bookingDate = new Date(booking.bookingDate);

            if (!isNaN(bookingDate.getTime()) &&
                bookingDate.toDateString() === today) {

                todayCount++;

            }

        }

    });

    totalPassengers.textContent = passengerCount;

    todayBookings.textContent = todayCount;

}


// =====================================
// VIEW BOOKING DETAILS
// =====================================

async function viewBooking(id) {

    detailsModal.classList.add("show");

    bookingDetailsContent.innerHTML = `
        <p class="loading">Loading booking details...</p>
    `;

    try {

        // Assumes bookingId is the query parameter.
        const response = await apiRequest(
            `GetBusBooking?bookingId=${encodeURIComponent(id)}`
        );

        let booking = response.data ?? response;

        if (Array.isArray(booking)) {
            booking = booking[0];
        }

        if (booking && booking.data) {
            booking = booking.data;
        }

        if (!booking || typeof booking !== "object") {
            throw new Error("Booking details not found.");
        }

        displayBookingDetails(booking);

    } catch (error) {

        console.error("Booking details error:", error);

        // Fall back to the booking already loaded in the table.
        const existing = bookings.find(item =>
            String(item.bookingId ?? item.id) === String(id)
        );

        if (existing) {
            displayBookingDetails(existing);
        } else {
            bookingDetailsContent.innerHTML = `
                <p class="loading">Unable to load booking details.</p>
            `;
        }

    }

}


function displayBookingDetails(booking) {

    const id = booking.bookingId ?? booking.id ?? "N/A";

    const customerId = booking.custId ?? booking.customerId ?? "N/A";

    const scheduleId = booking.scheduleId ?? "N/A";

    const date = booking.bookingDate
        ? new Date(booking.bookingDate).toLocaleString()
        : "N/A";

    const passengers = getPassengers(booking);

    let passengerHTML = "";

    if (passengers.length) {

        passengers.forEach((passenger, index) => {

            passengerHTML += `
                <div class="passenger-card">

                    <h4>Passenger ${index + 1}</h4>

                    <p>
                        <strong>Name:</strong>
                        ${escapeHTML(String(passenger.passengerName ?? "N/A"))}
                    </p>

                    <p>
                        <strong>Age:</strong>
                        ${escapeHTML(String(passenger.age ?? "N/A"))}
                    </p>

                    <p>
                        <strong>Gender:</strong>
                        ${escapeHTML(String(passenger.gender ?? "N/A"))}
                    </p>

                    <p>
                        <strong>Seat Number:</strong>
                        ${escapeHTML(String(passenger.seatNo ?? "N/A"))}
                    </p>

                </div>
            `;

        });

    } else {

        passengerHTML = `<p class="loading">No passenger information available.</p>`;

    }


    bookingDetailsContent.innerHTML = `

        <div class="detail-grid">

            <div class="detail-item">
                <p>Booking ID</p>
                <h4>${escapeHTML(String(id))}</h4>
            </div>

            <div class="detail-item">
                <p>Customer ID</p>
                <h4>${escapeHTML(String(customerId))}</h4>
            </div>

            <div class="detail-item">
                <p>Schedule ID</p>
                <h4>${escapeHTML(String(scheduleId))}</h4>
            </div>

            <div class="detail-item">
                <p>Booking Date</p>
                <h4>${escapeHTML(date)}</h4>
            </div>

        </div>

        <h3 class="passenger-heading">Passenger Information</h3>

        ${passengerHTML}

    `;

}


// =====================================
// CLOSE DETAILS MODAL
// =====================================

document.getElementById("closeDetailsBtn").addEventListener("click", () => {

    detailsModal.classList.remove("show");

});

detailsModal.addEventListener("click", event => {

    if (event.target === detailsModal) {
        detailsModal.classList.remove("show");
    }

});


// =====================================
// DELETE / CANCEL BOOKING
// =====================================

async function deleteBooking(id) {

    const confirmed = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {

        // Assumes bookingId is the query parameter.
        await apiRequest(
            `DeleteBusBooking?bookingId=${encodeURIComponent(id)}`,
            "DELETE"
        );

        showAlert(
            "Cancelled!",
            "Booking has been cancelled successfully.",
            true
        );

        await loadBookings();

    } catch (error) {

        console.error("Cancel booking error:", error);

        showAlert(
            "Error!",
            error.message || "Unable to cancel booking.",
            false
        );

    }

}


// =====================================
// SEARCH BOOKINGS
// =====================================

searchBooking.addEventListener("input", function () {

    const value = this.value.toLowerCase().trim();

    const filtered = bookings.filter(booking => {

        const id = String(booking.bookingId ?? booking.id ?? "");

        const customer = String(
            booking.custId ?? booking.customerId ?? ""
        );

        const schedule = String(booking.scheduleId ?? "");

        const date = String(booking.bookingDate ?? "");

        return (
            id.toLowerCase().includes(value) ||
            customer.toLowerCase().includes(value) ||
            schedule.toLowerCase().includes(value) ||
            date.toLowerCase().includes(value)
        );

    });

    renderBookings(filtered);

});


// =====================================
// REFRESH
// =====================================

document.getElementById("refreshBtn").addEventListener("click", loadBookings);


// =====================================
// ALERT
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

loadBookings();