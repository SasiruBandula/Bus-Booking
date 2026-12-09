const API_BASE = "https://api.freeprojectapi.com/api/BusBooking/searchBus";

const busList = document.getElementById("busList");

const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");

const busCount = document.getElementById("busCount");

const fromLocationElement = document.getElementById("fromLocation");    
const toLocationElement = document.getElementById("toLocation");
const travelDateElement = document.getElementById("travelDate");

let allBuses = [];


// GET SEARCH INFORMATION
const searchData = JSON.parse(
    sessionStorage.getItem("busSearchData") || "{}"
);

const savedResults = JSON.parse(
    sessionStorage.getItem("busSearchResults") || "null"
);


// DISPLAY SEARCH DETAILS
function displaySearchDetails() {

    fromLocationElement.textContent =
        searchData.fromName || "Departure";

    toLocationElement.textContent =
        searchData.toName || "Destination";

    if (searchData.travelDate) {

        const date = new Date(searchData.travelDate + "T00:00:00");

        travelDateElement.textContent =
            date.toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });

    }

}


// FORMAT TIME
function formatTime(time) {

    if (!time) return "--:--";

    const date = new Date(time);

    if (isNaN(date)) return time;

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });

}


// FORMAT PRICE
function formatPrice(price) {

    return Number(price || 0).toLocaleString("en-LK");

}


// GET BUS IMAGE
function getBusImage(bus) {

    if (bus.busImage) {
        return bus.busImage;
    }

    if (bus.image) {
        return bus.image;
    }

    return "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRsvf5czyCgmqh0AXDcO0I4mzf6Cs-qsKh383nVw1Sxow&s=10";

}


// GET BUS TYPE
function getBusType(bus) {

    const name = (
        bus.busName ||
        bus.busType ||
        ""
    ).toLowerCase();

    if (name.includes("luxury")) {
        return "Luxury";
    }

    if (name.includes("ac")) {
        return "AC";
    }

    return "Non-AC";

}


// GET AVAILABLE SEATS
function getAvailableSeats(bus) {

    if (bus.availableSeats !== undefined) {
        return bus.availableSeats;
    }

    if (bus.totalSeats !== undefined) {
        return bus.totalSeats;
    }

    return "Check Seats";

}


// DISPLAY BUS CARDS
function displayBuses(buses) {

    busList.innerHTML = "";

    loadingState.classList.add("hide");

    emptyState.classList.remove("show");

    busCount.textContent = buses.length;

    if (buses.length === 0) {

        emptyState.classList.add("show");

        return;

    }


    buses.forEach((bus, index) => {

        const busName =
            bus.busName || "Passenger Bus";

        const vehicleNumber =
            bus.busVehicleNo || "Not Available";

        const departure =
            bus.departureTime || bus.startTime;

        const arrival =
            bus.arrivalTime || bus.endTime;

        const price =
            bus.price || 0;

        const totalSeats =
            getAvailableSeats(bus);

        const busType =
            getBusType(bus);


        const busCard = document.createElement("div");

        busCard.className = "bus-card";


        busCard.innerHTML = `

            <div class="bus-card-top">

                <img
                    src="${getBusImage(bus)}"
                    class="bus-image"
                    alt="Bus"
                    onerror="this.src='https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=600&q=80'"
                >

                <div class="bus-information">

                    <h3 class="bus-name">
                        ${busName}
                    </h3>

                    <span class="bus-type">
                        ${busType}
                    </span>

                    <p class="bus-number">
                        <i class="fa-solid fa-bus"></i>
                        ${vehicleNumber}
                    </p>


                    <div class="bus-timing">

                        <div class="time-block">

                            <h3>
                                ${formatTime(departure)}
                            </h3>

                            <p>
                                ${searchData.fromName || "Departure"}
                            </p>

                        </div>


                        <div class="time-middle">

                            <span>Bus Journey</span>

                            <div class="time-line"></div>

                            <span>
                                Direct Journey
                            </span>

                        </div>


                        <div class="time-block">

                            <h3>
                                ${formatTime(arrival)}
                            </h3>

                            <p>
                                ${searchData.toName || "Arrival"}
                            </p>

                        </div>

                    </div>

                </div>

            </div>


            <div class="bus-card-bottom">

                <div class="bus-features">

                    <div class="bus-feature">

                        <i class="fa-solid fa-chair"></i>

                        <span>
                            ${totalSeats} Seats
                        </span>

                    </div>

                    <div class="bus-feature">

                        <i class="fa-solid fa-shield-halved"></i>

                        <span>
                            Safe Travel
                        </span>

                    </div>

                    <div class="bus-feature">

                        <i class="fa-solid fa-ticket"></i>

                        <span>
                            Online Booking
                        </span>

                    </div>

                </div>


                <div class="bus-price">

                    <p>Price per passenger</p>

                    <h2>
                        Rs. ${formatPrice(price)}
                    </h2>

                </div>


                <button
                    class="book-btn"
                    onclick="selectBus(${index})">

                    View Seats

                    <i class="fa-solid fa-arrow-right"></i>

                </button>

            </div>

        `;


        busList.appendChild(busCard);

    });

}


// SELECT BUS AND OPEN SEAT SELECTION
function selectBus(index) {

    const selectedBus = allBuses[index];

    if (!selectedBus) {
        alert("Bus information not found!");
        return;
    }

    // Save selected bus
    sessionStorage.setItem(
        "selectedBus",
        JSON.stringify(selectedBus)
    );

    // Save journey information
    sessionStorage.setItem(
        "busSearchData",
        JSON.stringify(searchData)
    );

    // Open seat selection page
    window.location.href = "seats.html";
}


// FILTER BUS
function filterBuses() {

    let filteredBuses = [...allBuses];


    // BUS TYPE FILTER
    const selectedTypes = Array.from(
        document.querySelectorAll(".busTypeFilter:checked")
    ).map(input => input.value);


    if (selectedTypes.length > 0) {

        filteredBuses = filteredBuses.filter(bus => {

            const type = getBusType(bus);

            return selectedTypes.includes(type);

        });

    }


    // PRICE FILTER
    const maximumPrice =
        document.getElementById("priceFilter").value;


    if (maximumPrice !== "all") {

        filteredBuses = filteredBuses.filter(bus => {

            return Number(bus.price) <= Number(maximumPrice);

        });

    }


    // SORT
    const sortValue =
        document.getElementById("sortFilter").value;


    if (sortValue === "low") {

        filteredBuses.sort(
            (a, b) => Number(a.price) - Number(b.price)
        );

    }

    else if (sortValue === "high") {

        filteredBuses.sort(
            (a, b) => Number(b.price) - Number(a.price)
        );

    }

    else if (sortValue === "departure") {

        filteredBuses.sort(
            (a, b) =>
                new Date(a.departureTime) -
                new Date(b.departureTime)
        );

    }


    displayBuses(filteredBuses);

}


// CLEAR FILTERS
document.getElementById("clearFilters").addEventListener("click", function () {

    document.querySelectorAll(".busTypeFilter").forEach(input => {

        input.checked = false;

    });

    document.getElementById("priceFilter").value = "all";

    document.getElementById("sortFilter").value = "default";

    displayBuses(allBuses);

});


// FILTER EVENT LISTENERS
document.querySelectorAll(".busTypeFilter").forEach(input => {

    input.addEventListener("change", filterBuses);

});

document.getElementById("priceFilter").addEventListener("change", filterBuses);

document.getElementById("sortFilter").addEventListener("change", filterBuses);


// MODIFY SEARCH
document.getElementById("modifySearch").addEventListener("click", function () {

    window.location.href = "index.html";

});


// SIDEBAR
document.getElementById("menuToggle").addEventListener("click", function () {

    document.getElementById("sidebar").classList.toggle("show");

});


// LOAD SEARCH RESULTS
function loadSearchResults() {

    displaySearchDetails();


    if (savedResults && Array.isArray(savedResults)) {

        allBuses = savedResults;

        displayBuses(allBuses);

        return;

    }


    // If results were not saved, fetch from API
    searchBusesFromAPI();

}


// API SEARCH
async function searchBusesFromAPI() {

    try {

        const url = `${API_BASE}/BusBooking/searchBus?fromLocation=${searchData.fromLocation}&toLocation=${searchData.toLocation}&travelDate=${searchData.travelDate}`;

        const response = await fetch(url);

        const data = await response.json();


        if (response.ok) {

            allBuses = Array.isArray(data)
                ? data
                : data.data || data.result || [];

            sessionStorage.setItem(
                "busSearchResults",
                JSON.stringify(allBuses)
            );

            displayBuses(allBuses);

        } else {

            displayBuses([]);

        }

    } catch (error) {

        console.error("Bus Search Error:", error);

        displayBuses([]);

    }

}


// START
loadSearchResults();