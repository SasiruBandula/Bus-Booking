const API_BASE = "";


// Current Date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-LK", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


// Get API Data
async function fetchData(endpoint) {

    try {

        const response = await fetch(`${API_BASE}/BusBooking/${endpoint}`);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const result = await response.json();

        // Handle API response wrapper
        if (result.result === false) {
            throw new Error(result.message || "API returned an error");
        }

        if (Array.isArray(result)) {
            return result;
        }

        if (Array.isArray(result.data)) {
            return result.data;
        }

        return [];

    } catch (error) {

        console.error(endpoint + ":", error);

        return null;
    }
}


// Load Dashboard
async function loadDashboard() {

    const [users, vendors, locations, bookings] = await Promise.all([

        fetchData("GetAllUsers"),

        fetchData("GetBusVendors"),

        fetchData("GetBusLocations"),

        fetchData("GetAllBusBookings")

    ]);


    if (users !== null) {
        document.getElementById("totalUsers").textContent = users.length;
    }

    if (vendors !== null) {
        document.getElementById("totalVendors").textContent = vendors.length;
    }

    if (locations !== null) {
        document.getElementById("totalLocations").textContent = locations.length;
    }

    if (bookings !== null) {

        document.getElementById("totalBookings").textContent =
            bookings.length;

        displayRecentBookings(bookings);

    } else {

        document.getElementById("recentBookings").innerHTML = `
            <tr>
                <td colspan="5" class="loading">
                    Unable to load booking records.
                </td>
            </tr>
        `;
    }

}


// Display Recent Bookings
function displayRecentBookings(bookings) {

    const tableBody = document.getElementById("recentBookings");

    tableBody.innerHTML = "";

    if (!bookings || bookings.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading">
                    No booking records found.
                </td>
            </tr>
        `;

        return;
    }

    // Display latest records first
    const recent = [...bookings].reverse().slice(0, 5);

    recent.forEach(booking => {

        const bookingId =
            booking.bookingId ?? booking.id ?? "N/A";

        const customer =
            booking.custId ?? booking.customerName ?? "N/A";

        const scheduleId =
            booking.scheduleId ?? "N/A";

        const bookingDate =
            booking.bookingDate
                ? new Date(booking.bookingDate).toLocaleDateString("en-LK")
                : "N/A";

        const passengers =
            booking.busBookingPassenger ||
            booking.passengers || [];

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>#${bookingId}</td>
            <td>${customer}</td>
            <td>${scheduleId}</td>
            <td>${bookingDate}</td>
            <td>${passengers.length}</td>
        `;

        tableBody.appendChild(row);

    });

}


// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {

    localStorage.removeItem("admin");
    sessionStorage.removeItem("admin");

});


// Start Dashboard
loadDashboard();