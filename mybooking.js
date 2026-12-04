const bookingList = document.getElementById("bookingList");
const bookingFilter = document.getElementById("bookingFilter");

let bookings = [];

// Get saved bookings
function loadBookings() {

    const savedBookings = JSON.parse(
        localStorage.getItem("bookingHistory") || "[]"
    );

    // Include the latest booking saved during this session
    const latestBooking = JSON.parse(
        sessionStorage.getItem("confirmedBooking") || "null"
    );

    bookings = [...savedBookings];

    if (latestBooking) {
        const latestId = latestBooking.bookingId ?? latestBooking.id;

        const exists = bookings.some(item =>
            (item.bookingId ?? item.id) === latestId
        );

        if (!exists) {
            bookings.push(latestBooking);
        }
    }

    displayBookings(bookings);
}


// Display bookings
function displayBookings(data) {

    bookingList.innerHTML = "";

    document.getElementById("totalBookings").textContent = data.length;

    const confirmed = data.filter(b =>
        (b.status || "Confirmed").toLowerCase() === "confirmed"
    );

    document.getElementById("confirmedBookings").textContent =
        confirmed.length;

    const upcoming = data.filter(b => {
        const date = getTravelDate(b);
        return date && new Date(date) >= new Date();
    });

    document.getElementById("upcomingBookings").textContent =
        upcoming.length;

    if (data.length === 0) {

        bookingList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-ticket"></i>
                <h3>No Bookings Found</h3>
                <p>You haven't made any bus reservations yet.</p>
                <a href="index.html">Book Your First Bus</a>
            </div>
        `;

        return;
    }

    data.forEach((booking, index) => {

        const bus = booking.bus || booking.busSchedule || {};
        const passengers =
            booking.busBookingPassenger ||
            booking.passengers || [];

        const seats = passengers
            .map(p => p.seatNo)
            .filter(seat => seat !== undefined && seat !== null);

        const status = booking.status || "Confirmed";
        const travelDate = getTravelDate(booking);

        const price = Number(
            booking.totalPrice ??
            booking.totalAmount ??
            (bus.price || 0) * passengers.length
        );

        const bookingId =
            booking.bookingId ??
            booking.id ??
            `LOCAL-${index + 1}`;

        const card = document.createElement("div");
        card.className = "booking-card";

        card.innerHTML = `
            <div class="booking-top">

                <div>
                    <strong>SLBusRoute Booking</strong>
                    <p class="booking-id">
                        Booking ID: ${bookingId}
                    </p>
                </div>

                <span class="booking-status">
                    ${status}
                </span>

            </div>

            <div class="booking-info">

                <div class="info-item">
                    <small>Bus Name</small>
                    <strong>${bus.busName || booking.busName || "Bus"}</strong>
                </div>

                <div class="info-item">
                    <small>Travel Date</small>
                    <strong>${formatDate(travelDate)}</strong>
                </div>

                <div class="info-item">
                    <small>Selected Seats</small>
                    <strong>${seats.length ? seats.join(", ") : "Not available"}</strong>
                </div>

            </div>

            <div class="booking-bottom">

                <div>
                    <small>Total Amount</small>
                    <div class="booking-price">
                        Rs. ${price.toLocaleString("en-LK")}
                    </div>
                </div>

                <button class="details-btn"
                    onclick="showDetails(${index})">
                    View Details
                    <i class="fa-solid fa-arrow-right"></i>
                </button>

            </div>
        `;

        bookingList.appendChild(card);

    });

}


// Get travel date
function getTravelDate(booking) {

    const bus = booking.bus || booking.busSchedule || {};

    return booking.scheduleDate ||
        booking.travelDate ||
        bus.scheduleDate ||
        bus.departureTime ||
        null;
}


// Format date
function formatDate(date) {

    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate)) return "Not available";

    return parsedDate.toLocaleDateString("en-LK", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}


// View booking details
function showDetails(index) {

    const booking = bookings[index];

    const bus = booking.bus || booking.busSchedule || {};

    const passengers =
        booking.busBookingPassenger ||
        booking.passengers || [];

    const seats = passengers.map(p => p.seatNo).join(", ");

    const modalDetails = document.getElementById("modalDetails");

    modalDetails.innerHTML = `
        <div class="modal-row">
            <span>Booking ID</span>
            <strong>${booking.bookingId ?? booking.id ?? "Local booking"}</strong>
        </div>

        <div class="modal-row">
            <span>Bus Name</span>
            <strong>${bus.busName || booking.busName || "Not available"}</strong>
        </div>

        <div class="modal-row">
            <span>Vehicle Number</span>
            <strong>${bus.busVehicleNo || "Not available"}</strong>
        </div>

        <div class="modal-row">
            <span>Travel Date</span>
            <strong>${formatDate(getTravelDate(booking))}</strong>
        </div>

        <div class="modal-row">
            <span>Selected Seats</span>
            <strong>${seats || "Not available"}</strong>
        </div>

        <div class="modal-row">
            <span>Passengers</span>
            <strong>${passengers.length}</strong>
        </div>

        <h3 style="margin-top:20px;">Passenger Details</h3>

        ${passengers.map(p => `
            <div class="modal-row">
                <span>${p.passengerName || "Passenger"}</span>
                <strong>
                    Seat ${p.seatNo ?? "-"} |
                    Age ${p.age ?? "-"} |
                    ${p.gender || "-"}
                </strong>
            </div>
        `).join("")}
    `;

    document.getElementById("detailsModal").style.display = "flex";
}


// Close modal
function closeDetails() {
    document.getElementById("detailsModal").style.display = "none";
}


// Filter bookings
bookingFilter.addEventListener("change", function () {

    const value = this.value;

    if (value === "all") {
        displayBookings(bookings);
    }

    else if (value === "upcoming") {

        const filtered = bookings.filter(b => {
            const date = getTravelDate(b);
            return date && new Date(date) >= new Date();
        });

        displayBookings(filtered);
    }

    else if (value === "completed") {

        const filtered = bookings.filter(b => {
            const date = getTravelDate(b);
            return date && new Date(date) < new Date();
        });

        displayBookings(filtered);
    }

});


// Start
loadBookings();