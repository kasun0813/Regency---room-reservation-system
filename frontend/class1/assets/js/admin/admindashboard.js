let rooms = [];
let bookings = [];
let users = [];
let bills = [];
let feedbacks = [];

function getRoomName(roomId) {
    for (let i = 0; i < rooms.length; i++) {
        if (rooms[i].id === roomId) {
            return rooms[i].roomType + " " + rooms[i].roomNumber;
        }
    }
    return "Room";
}

function isStayingToday(booking) {
    const today = getToday(0);
    if (booking.status === "CANCELLED" || booking.status === "CHECKED_OUT") {
        return false;
    }
    return booking.checkInDate <= today && booking.checkOutDate > today;
}

function showWelcome() {
    const hour = new Date().getHours();
    let greeting = "Good evening";
    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 17) {
        greeting = "Good afternoon";
    }
    document.getElementById("welcomeText").textContent = greeting + ", " + getUser().firstName;
}

function showStatCards() {
    let collected = 0;
    for (let i = 0; i < bills.length; i++) {
        if (bills[i].status !== "REFUNDED") {
            collected += bills[i].advanceAmount;
        }
    }

    const busyRooms = [];
    for (let i = 0; i < bookings.length; i++) {
        if (isStayingToday(bookings[i]) && !busyRooms.includes(bookings[i].roomId)) {
            busyRooms.push(bookings[i].roomId);
        }
    }

    let guestCount = 0;
    for (let i = 0; i < users.length; i++) {
        if (users[i].role === "USER") {
            guestCount++;
        }
    }

    document.getElementById("statRevenue").textContent = formatMoney(collected);
    document.getElementById("statBookings").textContent = bookings.length;
    document.getElementById("statOccupancy").textContent = busyRooms.length + " / " + rooms.length;
    document.getElementById("statUsers").textContent = guestCount;
}

function showRevenueChart() {
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthNumber = String(date.getMonth() + 1).padStart(2, "0");
        months.push({
            key: date.getFullYear() + "-" + monthNumber,
            name: date.toLocaleDateString("en-GB", { month: "short" }),
            total: 0
        });
    }

    for (let i = 0; i < bookings.length; i++) {
        if (bookings[i].status === "CANCELLED") {
            continue;
        }
        const bookingMonth = bookings[i].checkInDate.slice(0, 7);
        for (let j = 0; j < months.length; j++) {
            if (months[j].key === bookingMonth) {
                months[j].total += bookings[i].totalAmount;
            }
        }
    }

    let maxValue = 1;
    let sixMonthTotal = 0;
    for (let i = 0; i < months.length; i++) {
        sixMonthTotal += months[i].total;
        if (months[i].total > maxValue) {
            maxValue = months[i].total;
        }
    }
    document.getElementById("revenueTotal").textContent = formatMoney(sixMonthTotal);

    let barsHtml = "";
    let labelsHtml = "";
    for (let i = 0; i < months.length; i++) {
        const height = (months[i].total / maxValue) * 85;
        let valueText = "";
        if (months[i].total > 0) {
            valueText = Math.round(months[i].total / 1000) + "k";
        }
        barsHtml += `
            <div class="bar-col">
                <span class="bar-tip">${months[i].name}: ${formatMoney(months[i].total)}</span>
                <span class="bar-value">${valueText}</span>
                <div class="bar" style="height: ${height}%"></div>
            </div>
        `;
        labelsHtml += `<span>${months[i].name}</span>`;
    }

    document.getElementById("revenueChart").innerHTML = barsHtml;
    document.getElementById("revenueLabels").innerHTML = labelsHtml;
}

function showStatusChart() {
    const statuses = ["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"];
    let total = bookings.length;
    if (total === 0) {
        total = 1;
    }

    let html = "";
    for (let i = 0; i < statuses.length; i++) {
        let count = 0;
        for (let j = 0; j < bookings.length; j++) {
            if (bookings[j].status === statuses[i]) {
                count++;
            }
        }
        const width = (count / total) * 100;
        html += `
            <div class="status-row">
                <div class="row-top"><span>${statuses[i].replace("_", " ")}</span><strong>${count}</strong></div>
                <div class="track"><div class="fill" style="width: ${width}%"></div></div>
            </div>
        `;
    }
    document.getElementById("statusChart").innerHTML = html;
}

function makePersonRow(booking) {
    return `
        <div class="mini-item">
            <span class="avatar">${cleanText(booking.guestName.charAt(0))}</span>
            <div>
                <strong>${cleanText(booking.guestName)}</strong>
                <small>${cleanText(getRoomName(booking.roomId))} &middot; ${booking.numberOfGuests} guests</small>
            </div>
        </div>
    `;
}

function showTodayLists() {
    const today = getToday(0);
    let arrivalsHtml = "";
    let departuresHtml = "";
    let arrivalCount = 0;
    let departureCount = 0;

    for (let i = 0; i < bookings.length; i++) {
        const booking = bookings[i];
        if (booking.status === "CANCELLED") {
            continue;
        }
        if (booking.checkInDate === today) {
            arrivalsHtml += makePersonRow(booking);
            arrivalCount++;
        }
        if (booking.checkOutDate === today) {
            departuresHtml += makePersonRow(booking);
            departureCount++;
        }
    }

    if (arrivalCount === 0) {
        arrivalsHtml = '<p class="mini-empty">No arrivals today</p>';
    }
    if (departureCount === 0) {
        departuresHtml = '<p class="mini-empty">No departures today</p>';
    }

    document.getElementById("arrivals").innerHTML = arrivalsHtml;
    document.getElementById("departures").innerHTML = departuresHtml;
    document.getElementById("arrivalCount").textContent = arrivalCount;
    document.getElementById("departureCount").textContent = departureCount;
}

function showRoomStatus() {
    let html = "";

    for (let i = 0; i < rooms.length; i++) {
        const room = rooms[i];
        let boxClass = "free";
        let text = "Free";

        if (!room.available) {
            boxClass = "off";
            text = "Closed";
        } else {
            for (let j = 0; j < bookings.length; j++) {
                if (bookings[j].roomId === room.id && isStayingToday(bookings[j])) {
                    boxClass = "busy";
                    text = "Occupied";
                }
            }
        }

        html += `<div class="room-box ${boxClass}">${cleanText(room.roomNumber)}<small>${text}</small></div>`;
    }

    html += `
        <div class="legend">
            <span><i class="fa-solid fa-square" style="color:#2f9e6e"></i>Free</span>
            <span><i class="fa-solid fa-square" style="color:#3b7dd8"></i>Occupied</span>
            <span><i class="fa-solid fa-square" style="color:#c5c9d0"></i>Closed</span>
        </div>
    `;
    document.getElementById("roomStatus").innerHTML = html;
}

function showRecentBookings() {
    if (bookings.length === 0) {
        showTableMessage("recentBody", 5, "No bookings yet");
        return;
    }

    let html = "";
    for (let i = bookings.length - 1; i >= 0 && i >= bookings.length - 6; i--) {
        const booking = bookings[i];
        html += `
            <tr>
                <td><strong>#REG-${booking.id}</strong></td>
                <td>${cleanText(booking.guestName)}<small>${cleanText(booking.email)}</small></td>
                <td>${cleanText(getRoomName(booking.roomId))}</td>
                <td>${formatDate(booking.checkInDate)}<small>to ${formatDate(booking.checkOutDate)}</small></td>
                <td>${makeBadge(booking.status)}</td>
            </tr>
        `;
    }
    document.getElementById("recentBody").innerHTML = html;
}

function showReviews() {
    let total = 0;
    let count = 0;
    let html = "";

    for (let i = 0; i < feedbacks.length; i++) {
        const item = feedbacks[i];
        if (item.rating > 0) {
            total += item.rating;
            count++;
            if (count <= 4) {
                html += `
                    <div class="review-item">
                        <div class="top">
                            <strong>${cleanText(item.userName)}</strong>
                            <span class="gold-stars">${makeStars(item.rating)}</span>
                        </div>
                        <p>${cleanText(item.message)}</p>
                    </div>
                `;
            }
        }
    }

    let average = 0;
    if (count > 0) {
        average = total / count;
    }
    if (html === "") {
        html = '<p class="mini-empty">No reviews yet</p>';
    }

    document.getElementById("avgRating").textContent = average.toFixed(1);
    document.getElementById("avgStars").innerHTML = makeStars(Math.round(average));
    document.getElementById("reviewCount").textContent = count + " reviews";
    document.getElementById("latestReviews").innerHTML = html;
}

async function loadDashboard() {
    try {
        rooms = await apiRequest("/rooms");
        bookings = await apiRequest("/bookings");
        users = await apiRequest("/users");
        bills = await apiRequest("/billings");
        feedbacks = await apiRequest("/feedbacks");

        showStatCards();
        showRevenueChart();
        showStatusChart();
        showTodayLists();
        showRoomStatus();
        showRecentBookings();
        showReviews();
    } catch (error) {
        showToast(error.message, "error");
    }
}

if (checkAdmin()) {
    loadAdminLayout("Dashboard");
    showWelcome();
    showTableMessage("recentBody", 5, "Loading...");
    loadDashboard();
}
