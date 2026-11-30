// API Configuration

const API_BASE = "https://your-api-domain.com/api";


// HTML Elements

const fromLocation = document.getElementById("fromLocation");
const toLocation = document.getElementById("toLocation");

const searchForm = document.getElementById("searchForm");
const travelDate = document.getElementById("travelDate");
const searchMessage = document.getElementById("searchMessage");


// Set Today's Date as Minimum Date

const today = new Date().toISOString().split("T")[0];

travelDate.min = today;
travelDate.value = today;


// Load Bus Locations

async function loadLocations() {

    try {

        const response = await fetch(
            `${API_BASE}/BusBooking/GetBusLocations`
        );

        if (!response.ok) {
            throw new Error("Unable to load locations.");
        }

        const data = await response.json();

        const locations = Array.isArray(data)
            ? data
            : data.data || [];

        locations.forEach(location => {

            const id = location.locationId ?? location.id;
            const name = location.locationName ?? location.name;

            if (id == null || !name) return;

            const option1 = document.createElement("option");
            option1.value = id;
            option1.textContent = name;

            const option2 = document.createElement("option");
            option2.value = id;
            option2.textContent = name;

            fromLocation.appendChild(option1);
            toLocation.appendChild(option2);

        });

    } catch (error) {

        console.error("Location API Error:", error);

        searchMessage.textContent =
            "Unable to load locations. Please check your API connection.";

    }

}


// Swap Locations

document.getElementById("swapLocations").addEventListener("click", () => {

    const temp = fromLocation.value;

    fromLocation.value = toLocation.value;
    toLocation.value = temp;

});


// Search Buses

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const from = fromLocation.value;
    const to = toLocation.value;
    const date = travelDate.value;

    if (from === to) {

        searchMessage.textContent =
            "Starting point and destination cannot be the same.";

        return;
    }

    if (!from || !to || !date) {

        searchMessage.textContent =
            "Please select all search details.";

        return;
    }

    searchMessage.textContent = "Searching for available buses...";

    try {

        const url =
            `${API_BASE}/BusBooking/searchBus?fromLocation=${encodeURIComponent(from)}&toLocation=${encodeURIComponent(to)}&travelDate=${encodeURIComponent(date)}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Bus search failed.");
        }

        const data = await response.json();

        // Save search results

        sessionStorage.setItem("busSearchResults", JSON.stringify(data));

        sessionStorage.setItem("searchDetails", JSON.stringify({
            from,
            to,
            date
        }));

        window.location.href = "bus-results.html";

    } catch (error) {

        console.error("Bus Search Error:", error);

        searchMessage.textContent =
            "Unable to search buses. Please check your API connection.";

    }

});


// Popular Route Buttons

document.querySelectorAll(".route-card").forEach(card => {

    card.querySelector(".route-button").addEventListener("click", () => {

        const fromName = card.dataset.from;
        const toName = card.dataset.to;

        const findOption = (select, name) => {
            return [...select.options].find(option =>
                option.textContent.trim().toLowerCase() === name.toLowerCase()
            );
        };

        const fromOption = findOption(fromLocation, fromName);
        const toOption = findOption(toLocation, toName);

        if (!fromOption || !toOption) {

            searchMessage.textContent =
                "This route is not available in the current API locations.";

            return;
        }

        fromLocation.value = fromOption.value;
        toLocation.value = toOption.value;

        document.querySelector(".search-section").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// Mobile Sidebar

document.getElementById("menuToggle").addEventListener("click", () => {

    document.getElementById("sidebar").classList.toggle("show");

});


// Start Application

loadLocations();