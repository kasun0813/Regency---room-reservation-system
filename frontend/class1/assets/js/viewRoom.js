let allRooms = [];
let selectedType = "all";

const urlParams = new URLSearchParams(window.location.search);
const searchCheckIn = urlParams.get("checkIn");
const searchCheckOut = urlParams.get("checkOut");
const searchGuests = urlParams.get("guests");

function getBookingLink(roomId) {
    let link = "booking.html?id=" + roomId;
    if (searchCheckIn && searchCheckOut) {
        link = link + "&checkIn=" + searchCheckIn + "&checkOut=" + searchCheckOut;
    }
    if (searchGuests) {
        link = link + "&guests=" + searchGuests;
    }
    return link;
}

function showTypeTabs() {
    const types = [];
    for (let i = 0; i < allRooms.length; i++) {
        if (!types.includes(allRooms[i].roomType)) {
            types.push(allRooms[i].roomType);
        }
    }

    let html = `<button class="tab-btn active" onclick="selectType('all', this)">All Rooms</button>`;
    for (let i = 0; i < types.length; i++) {
        html += `<button class="tab-btn" onclick="selectType('${cleanText(types[i])}', this)">${cleanText(types[i])}</button>`;
    }
    document.getElementById("typeTabs").innerHTML = html;
}

function selectType(type, button) {
    selectedType = type;
    const buttons = document.querySelectorAll(".tab-btn");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }
    button.classList.add("active");
    showRooms();
}

function setupPriceSlider() {
    let maxPrice = 10000;
    for (let i = 0; i < allRooms.length; i++) {
        if (allRooms[i].pricePerNight > maxPrice) {
            maxPrice = allRooms[i].pricePerNight;
        }
    }
    const slider = document.getElementById("priceRange");
    slider.max = maxPrice;
    slider.value = maxPrice;
    document.getElementById("priceLabel").textContent = formatMoney(maxPrice);
}

function showRooms() {
    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const minGuests = Number(document.getElementById("guestFilter").value);
    const sortBy = document.getElementById("sortSelect").value;
    const maxPrice = Number(document.getElementById("priceRange").value);

    const rooms = allRooms.filter(function (room) {
        const text = (room.roomType + " " + room.roomNumber + " " + room.description).toLowerCase();
        if (selectedType !== "all" && room.roomType !== selectedType) return false;
        if (!text.includes(searchText)) return false;
        if (room.capacity < minGuests) return false;
        if (room.pricePerNight > maxPrice) return false;
        return true;
    });

    if (sortBy === "low") {
        rooms.sort(function (a, b) { return a.pricePerNight - b.pricePerNight; });
    } else if (sortBy === "high") {
        rooms.sort(function (a, b) { return b.pricePerNight - a.pricePerNight; });
    } else if (sortBy === "capacity") {
        rooms.sort(function (a, b) { return b.capacity - a.capacity; });
    }

    document.getElementById("resultCount").textContent = "Showing " + rooms.length + " of " + allRooms.length + " rooms";

    const grid = document.getElementById("roomGrid");
    if (rooms.length === 0) {
        grid.innerHTML = '<div class="empty"><i class="fa-solid fa-magnifying-glass"></i><p>No rooms match your filters.</p></div>';
        return;
    }

    let html = "";
    for (let i = 0; i < rooms.length; i++) {
        const room = rooms[i];
        let soldOut = "";
        let bookButton = `<a href="${getBookingLink(room.id)}" class="btn btn-gold btn-sm">Book Now</a>`;
        let cardClass = "room-card";

        if (!room.available) {
            soldOut = '<span class="sold-out">NOT AVAILABLE</span>';
            bookButton = '<button class="btn btn-sm" disabled>Unavailable</button>';
            cardClass = "room-card not-available";
        }

        html += `
            <div class="${cardClass}">
                <div class="room-img">
                    <img src="${getRoomImage(room)}" alt="Room">
                    ${soldOut}
                    <span class="room-price">${formatMoney(room.pricePerNight)} <small>/ night</small></span>
                </div>
                <div class="room-body">
                    <h3>${cleanText(room.roomType)} Room</h3>
                    <div class="room-meta">
                        <span><i class="fa-solid fa-door-open"></i>No. ${cleanText(room.roomNumber)}</span>
                        <span><i class="fa-solid fa-user-group"></i>Up to ${room.capacity}</span>
                    </div>
                    <p>${cleanText(room.description)}</p>
                    <div class="room-actions">
                        <button class="btn btn-light btn-sm" onclick="showDetails(${room.id})">Details</button>
                        ${bookButton}
                    </div>
                </div>
            </div>
        `;
    }
    grid.innerHTML = html;
}

function showDetails(roomId) {
    const room = allRooms.find(function (r) {
        return r.id === roomId;
    });

    let status = "AVAILABLE";
    let bookButton = `<a href="${getBookingLink(room.id)}" class="btn btn-gold btn-block">Book This Room</a>`;
    if (!room.available) {
        status = "UNAVAILABLE";
        bookButton = '<button class="btn btn-block" disabled>Currently Unavailable</button>';
    }

    document.getElementById("roomModalBody").innerHTML = `
        <img class="modal-img" src="${getRoomImage(room)}" alt="Room">
        <div class="modal-body">
            ${makeBadge(status)}
            <h3>${cleanText(room.roomType)} Room ${cleanText(room.roomNumber)}</h3>
            <div class="modal-price">${formatMoney(room.pricePerNight)} <small>per night</small></div>
            <p>${cleanText(room.description)}</p>
            <div class="modal-features">
                <div><i class="fa-solid fa-user-group"></i>${room.capacity} Guests</div>
                <div><i class="fa-solid fa-wifi"></i>Free Wi-Fi</div>
                <div><i class="fa-solid fa-snowflake"></i>Air Conditioning</div>
                <div><i class="fa-solid fa-tv"></i>Smart TV</div>
                <div><i class="fa-solid fa-mug-hot"></i>Breakfast</div>
                <div><i class="fa-solid fa-bath"></i>Private Bath</div>
            </div>
            ${bookButton}
        </div>
    `;
    openModal("roomModal");
}

async function loadRooms() {
    try {
        allRooms = await apiRequest("/rooms");
        showTypeTabs();
        setupPriceSlider();
        showRooms();
    } catch (error) {
        document.getElementById("roomGrid").innerHTML = `<div class="empty"><p>${cleanText(error.message)}</p></div>`;
    }
}

if (searchCheckIn && searchCheckOut) {
    const note = document.getElementById("dateNote");
    note.innerHTML = 'Your dates: <strong>' + formatDate(searchCheckIn) + '</strong> to <strong>' + formatDate(searchCheckOut) +
        '</strong> (' + getNights(searchCheckIn, searchCheckOut) + ' nights)';
    note.classList.add("show");
}

if (searchGuests) {
    document.getElementById("guestFilter").value = searchGuests;
}

document.getElementById("searchInput").addEventListener("input", showRooms);
document.getElementById("guestFilter").addEventListener("change", showRooms);
document.getElementById("sortSelect").addEventListener("change", showRooms);
document.getElementById("priceRange").addEventListener("input", function () {
    document.getElementById("priceLabel").textContent = formatMoney(this.value);
    showRooms();
});

loadRooms();
