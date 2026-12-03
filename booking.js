// API URL
const API_BASE = "";

// Stored booking information
const bookingDetails = JSON.parse(
    sessionStorage.getItem("bookingDetails") || "null"
);

const selectedBus = JSON.parse(
    sessionStorage.getItem("selectedBus") || "null"
);

const searchData = JSON.parse(
    sessionStorage.getItem("busSearchData") || "{}"
);

// HTML elements
const passengerForms = document.getElementById("passengerForms");
const confirmBooking = document.getElementById("confirmBooking");

const alertModal = document.getElementById("alertModal");
const modalTitle = document.getElementById("modalTitle");
const modalMessage = document.getElementById("modalMessage");
const modalButton = document.getElementById("modalButton");

// Format currency
function formatPrice(price) {
    return "LKR " + Number(price || 0).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Display alert
function showAlert(title, message, success = true) {

    modalTitle.textContent = title;
    modalMessage.textContent = message;

    document.getElementById("modalIcon").innerHTML = success
        ? '<i class="fa-solid fa-check"></i>'
        : '<i class="fa-solid fa-exclamation"></i>';

    document.getElementById("modalIcon").style.background =
        success ? "#e9f8ef" : "#fff0f0";

    document.getElementById("modalIcon").style.color =
        success ? "#219653" : "#e5222a";

    alertModal.style.display = "flex";
}

// Get selected seats
function getSeats() {

    if (!bookingDetails) return [];

    const seats =
        bookingDetails.selectedSeats ||
        bookingDetails.seats ||
        [];

    return seats.map(seat => {
        if (typeof seat === "object") {
            return seat.seatNo ?? seat.seatNumber ?? seat.number;
        }

        return seat;
    });
}

// Load booking information
function loadBookingDetails() {

    if (!bookingDetails || !selectedBus) {

        passengerForms.innerHTML = `
            <div class="form-note">
                Booking information not found.
                Please select a bus and seats again.
            </div>
        `;

        confirmBooking.disabled = true;
        confirmBooking.style.opacity = "0.5";
        return;
    }

    const seats = getSeats();

    if (seats.length === 0) {
        showAlert(
            "No Seats Selected",
            "Please select your seats before continuing.",
            false
        );

        confirmBooking.disabled = true;
        return;
    }

    // Bus information
    document.getElementById("busName").textContent =
        selectedBus.busName || "Bus";

    document.getElementById("vehicleNo").textContent =
        selectedBus.busVehicleNo || "Vehicle number unavailable";

    document.getElementById("fromLocation").textContent =
        searchData.fromName || selectedBus.fromLocationName || "---";

    document.getElementById("toLocation").textContent =
        searchData.toName || selectedBus.toLocationName || "---";

    document.getElementById("travelDate").textContent =
        searchData.travelDate || selectedBus.scheduleDate || "---";

    document.getElementById("departureTime").textContent =
        selectedBus.departureTime
            ? new Date(selectedBus.departureTime).toLocaleTimeString(
                "en-LK",
                { hour: "2-digit", minute: "2-digit" }
            )
            : "---";

    // Seat information
    document.getElementById("selectedSeats").textContent =
        seats.join(", ");

    document.getElementById("passengerCount").textContent =
        seats.length;

    document.getElementById("seatCount").textContent =
        seats.length;

    const price = Number(selectedBus.price || 0);
    const total = price * seats.length;

    document.getElementById("pricePerSeat").textContent =
        formatPrice(price);

    document.getElementById("totalAmount").textContent =
        formatPrice(total);

    // Generate passenger forms
    passengerForms.innerHTML = "";

    seats.forEach((seat, index) => {

        passengerForms.innerHTML += `

            <div class="passenger-card">

                <div class="passenger-title">
                    <h3>
                        <i class="fa-solid fa-user"></i>
                        Passenger ${index + 1}
                    </h3>

                    <span class="seat-label">
                        Seat ${seat}
                    </span>
                </div>

                <div class="form-group">
                    <label>Full Name</label>
                    <input
                        type="text"
                        class="passenger-name"
                        placeholder="Enter passenger full name"
                        maxlength="100"
                        required
                    >
                </div>

                <div class="form-row">

                    <div class="form-group">
                        <label>Age</label>
                        <input
                            type="number"
                            class="passenger-age"
                            placeholder="Enter age"
                            min="1"
                            max="120"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label>Gender</label>
                        <select class="passenger-gender" required>
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                </div>

            </div>

        `;
    });
}

// Get customer ID
function getCustomerId() {

    const possibleUsers = [
        localStorage.getItem("user"),
        sessionStorage.getItem("user"),
        localStorage.getItem("userData"),
        sessionStorage.getItem("userData")
    ];

    for (const item of possibleUsers) {

        if (!item) continue;

        try {
            const user = JSON.parse(item);

            const id =
                user.userId ??
                user.custId ??
                user.id;

            if (id !== undefined && id !== null) {
                return Number(id);
            }

        } catch (error) {
            console.error("User data parsing error:", error);
        }
    }

    return null;
}

// Confirm booking
async function submitBooking() {

    if (!bookingDetails || !selectedBus) {
        showAlert("Error", "Booking information is missing.", false);
        return;
    }

    const seats = getSeats();

    const passengerCards = document.querySelectorAll(".passenger-card");

    const passengers = [];

    for (let i = 0; i < passengerCards.length; i++) {

        const card = passengerCards[i];

        const name = card.querySelector(".passenger-name").value.trim();
        const age = Number(card.querySelector(".passenger-age").value);
        const gender = card.querySelector(".passenger-gender").value;

        if (!name || !age || age < 1 || age > 120 || !gender) {
            showAlert(
                "Missing Information",
                `Please complete all details for Passenger ${i + 1}.`,
                false
            );
            return;
        }

        passengers.push({
            passengerName: name,
            age: age,
            gender: gender,
            seatNo: Number(seats[i])
        });
    }

    // Customer ID from login
    const customerId = getCustomerId();

    if (!Number.isInteger(customerId) || customerId <= 0) {
        showAlert(
            "Login Required",
            "Please log in to your customer account before confirming your booking.",
            false
        );

        modalButton.textContent = "Go to Login";
        modalButton.onclick = () => {
            window.location.href = "login.html";
        };

        return;
    }

    // Schedule ID
    const scheduleId = Number(
        selectedBus.scheduleId ?? selectedBus.id
    );

    if (!Number.isInteger(scheduleId) || scheduleId <= 0) {
        showAlert(
            "Booking Error",
            "The bus schedule ID is missing. Please select your bus again.",
            false
        );
        return;
    }

    // API request body based on the documentation
    const bookingData = {
        custId: customerId,
        bookingDate: new Date().toISOString(),
        scheduleId: scheduleId,
        busBookingPassenger: passengers
    };

    confirmBooking.disabled = true;
    confirmBooking.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

    try {

        const response = await fetch(
            `${API_BASE}/BusBooking/PostBusBooking`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(bookingData)
            }
        );

        const result = await response.json();

        if (!response.ok || result.result === false) {

            throw new Error(
                result.message || "Unable to complete your booking."
            );
        }

        // Save successful booking response for confirmation page
        sessionStorage.setItem(
            "confirmedBooking",
            JSON.stringify({
                bookingData: bookingData,
                apiResponse: result
            })
        );

        // Clear temporary seat selection data
        sessionStorage.removeItem("bookingDetails");
        sessionStorage.removeItem("selectedBus");
        sessionStorage.removeItem("busSearchResults");

        showAlert(
            "Booking Successful!",
            "Your booking has been submitted successfully. Thank you for choosing SL BusGo!"
        );

        modalButton.textContent = "View My Bookings";

        modalButton.onclick = () => {
            window.location.href = "my-bookings.html";
        };

    } catch (error) {

        console.error("Booking Error:", error);

        showAlert(
            "Booking Failed",
            error.message || "Something went wrong. Please try again.",
            false
        );

    } finally {

        confirmBooking.disabled = false;

        confirmBooking.innerHTML =
            'Confirm Booking <i class="fa-solid fa-arrow-right"></i>';
    }
}

// Button event
confirmBooking.addEventListener("click", submitBooking);

// Initial loading
loadBookingDetails();

// Close modal default action
modalButton.addEventListener("click", () => {
    alertModal.style.display = "none";
});