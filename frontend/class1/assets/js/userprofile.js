async function loadProfile() {
    try {
        const user = await apiRequest("/users/me");
        const bookings = await apiRequest("/bookings/my");
        const rooms = await apiRequest("/rooms");

        showUserInfo(user);
        showStats(bookings);
        showNextStay(bookings, rooms);
        showRecentBookings(bookings);
    } catch (error) {
        showToast(error.message, "error");
    }
}

function showUserInfo(user) {
    const fullName = user.firstName + " " + user.lastName;
    let year = new Date().getFullYear();
    if (user.registrationAt) {
        year = new Date(user.registrationAt).getFullYear();
    }

    document.getElementById("avatar").textContent = user.firstName.charAt(0).toUpperCase();
    document.getElementById("profileName").textContent = fullName;
    document.getElementById("profileEmail").textContent = user.email;
    document.getElementById("infoFirst").textContent = user.firstName;
    document.getElementById("infoLast").textContent = user.lastName;
    document.getElementById("infoPhone").textContent = user.phone || "Not added";
    document.getElementById("infoSince").textContent = formatDate(user.registrationAt);

    let roleBadge = makeBadge("ACTIVE");
    if (user.role === "ADMIN") {
        roleBadge = makeBadge("ADMIN");
    }
    document.getElementById("profileTags").innerHTML = roleBadge + '<span class="badge">Since ' + year + "</span>";
}

function showStats(bookings) {
    let count = 0;
    let nights = 0;
    let spent = 0;

    for (let i = 0; i < bookings.length; i++) {
        const booking = bookings[i];
        if (booking.status !== "CANCELLED") {
            count++;
            spent += booking.totalAmount;
            if (booking.status === "CHECKED_OUT" || booking.checkOutDate < getToday(0)) {
                nights += getNights(booking.checkInDate, booking.checkOutDate);
            }
        }
    }

    let level = "Silver";
    if (count >= 3) {
        level = "Gold";
    }
    if (count >= 6) {
        level = "Platinum";
    }

    document.getElementById("statBookings").textContent = count;
    document.getElementById("statNights").textContent = nights;
    document.getElementById("statSpent").textContent = formatMoney(spent);
    document.getElementById("statLevel").textContent = level;
}

function showNextStay(bookings, rooms) {
    let nextBooking = null;

    for (let i = 0; i < bookings.length; i++) {
        const booking = bookings[i];
        const isActive = booking.status !== "CANCELLED" && booking.status !== "CHECKED_OUT";
        if (isActive && booking.checkOutDate >= getToday(0)) {
            if (nextBooking === null || booking.checkInDate < nextBooking.checkInDate) {
                nextBooking = booking;
            }
        }
    }

    const box = document.getElementById("nextStay");

    if (nextBooking === null) {
        box.innerHTML = `
            <div class="no-stay card">
                <p>You have no upcoming stays.</p>
                <a href="viewrooms.html" class="btn btn-gold btn-sm">Plan a Trip</a>
            </div>
        `;
        return;
    }

    const room = rooms.find(function (r) {
        return r.id === nextBooking.roomId;
    });

    const daysLeft = getNights(getToday(0), nextBooking.checkInDate);
    let countdownText = "Your stay is happening now";
    if (daysLeft > 0) {
        countdownText = "Check-in in " + daysLeft + " days";
    }

    box.innerHTML = `
        <div class="next-card card">
            <img src="${getRoomImage(room)}" alt="Room">
            <div class="next-body">
                ${makeBadge(nextBooking.status)}
                <h3>${cleanText(nextBooking.roomType)} Room ${room ? cleanText(room.roomNumber) : ""}</h3>
                <span class="countdown"><i class="fa-regular fa-clock"></i> ${countdownText}</span>
                <p>
                    ${formatDate(nextBooking.checkInDate)} - ${formatDate(nextBooking.checkOutDate)}
                    &middot; ${getNights(nextBooking.checkInDate, nextBooking.checkOutDate)} nights
                    &middot; ${nextBooking.numberOfGuests} guests
                </p>
            </div>
        </div>
    `;
}

function showRecentBookings(bookings) {
    const box = document.getElementById("recentList");

    if (bookings.length === 0) {
        box.innerHTML = '<div class="empty"><p>No bookings yet.</p></div>';
        return;
    }

    let html = "";
    for (let i = 0; i < bookings.length && i < 4; i++) {
        const booking = bookings[i];
        html += `
            <div class="recent-item">
                <div>
                    <strong>${cleanText(booking.roomType)} Room</strong>
                    <small>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)} &middot; ${formatMoney(booking.totalAmount)}</small>
                </div>
                ${makeBadge(booking.status)}
            </div>
        `;
    }
    box.innerHTML = html;
}

document.getElementById("logoutBtn").addEventListener("click", logout);

if (checkLogin()) {
    loadProfile();
}
