let myBookings = [];
let myBills = [];
let allRooms = [];
let currentTab = "upcoming";
let selectedRating = 5;
let reviewBookingId = null;

function findRoom(roomId) {
    for (let i = 0; i < allRooms.length; i++) {
        if (allRooms[i].id === roomId) {
            return allRooms[i];
        }
    }
    return { roomNumber: "", roomType: "Room", imageUrls: [] };
}

function findBill(bookingId) {
    for (let i = 0; i < myBills.length; i++) {
        if (myBills[i].bookingId === bookingId) {
            return myBills[i];
        }
    }
    return null;
}

function getBookingGroup(booking) {
    if (booking.status === "CANCELLED") {
        return "cancelled";
    }
    if (booking.status === "CHECKED_OUT" || booking.checkOutDate < getToday(0)) {
        return "past";
    }
    return "upcoming";
}

function showSummary() {
    let upcoming = 0;
    let nights = 0;
    let spent = 0;

    for (let i = 0; i < myBookings.length; i++) {
        const booking = myBookings[i];
        const group = getBookingGroup(booking);
        if (group === "upcoming") {
            upcoming++;
        }
        if (group === "past") {
            nights += getNights(booking.checkInDate, booking.checkOutDate);
        }
        if (group !== "cancelled") {
            spent += booking.totalAmount;
        }
    }

    document.getElementById("countAll").textContent = myBookings.length;
    document.getElementById("countUpcoming").textContent = upcoming;
    document.getElementById("countNights").textContent = nights;
    document.getElementById("countSpent").textContent = formatMoney(spent);
}

function showBookings() {
    const list = document.getElementById("bookingList");
    let html = "";

    for (let i = 0; i < myBookings.length; i++) {
        const booking = myBookings[i];
        const group = getBookingGroup(booking);

        if (currentTab !== "all" && currentTab !== group) {
            continue;
        }

        const room = findRoom(booking.roomId);
        const bill = findBill(booking.id);

        let paymentText = "Payment: Not recorded";
        if (bill) {
            paymentText = "Payment: " + bill.method + " " + makeBadge(bill.status) + " &middot; Paid " + formatMoney(bill.advanceAmount);
        }

        let buttons = "";
        if (group !== "cancelled") {
            buttons += `<button class="btn btn-light btn-sm" onclick="openReview(${booking.id})"><i class="fa-regular fa-star"></i> Review</button>`;
        }
        if ((booking.status === "PENDING" || booking.status === "CONFIRMED") && booking.checkInDate >= getToday(0)) {
            buttons += `<button class="btn btn-cancel btn-sm" onclick="cancelBooking(${booking.id})"><i class="fa-solid fa-ban"></i> Cancel</button>`;
        }

        html += `
            <div class="booking-card card">
                <img src="${getRoomImage(room)}" alt="Room">
                <div class="booking-info">
                    <div class="booking-top">
                        <div>
                            <h3>${cleanText(booking.roomType)} Room ${cleanText(room.roomNumber)}</h3>
                            <small>Booking #REG-${booking.id} &middot; Booked on ${formatDate(booking.dateTime)}</small>
                        </div>
                        ${makeBadge(booking.status)}
                    </div>
                    <div class="booking-details">
                        <div><small>Check In</small><strong>${formatDate(booking.checkInDate)}</strong></div>
                        <div><small>Check Out</small><strong>${formatDate(booking.checkOutDate)}</strong></div>
                        <div><small>Guests</small><strong>${booking.numberOfGuests}</strong></div>
                        <div><small>Total</small><strong>${formatMoney(booking.totalAmount)}</strong></div>
                    </div>
                    <div class="booking-bottom">
                        <div class="pay-info">${paymentText}</div>
                        <div class="booking-actions">${buttons}</div>
                    </div>
                </div>
            </div>
        `;
    }

    if (html === "") {
        html = `
            <div class="empty card">
                <i class="fa-regular fa-calendar-xmark"></i>
                <p>No bookings here yet.</p><br>
                <a href="viewrooms.html" class="btn btn-gold btn-sm">Find a Room</a>
            </div>
        `;
    }
    list.innerHTML = html;
}

function changeTab(tabName, button) {
    currentTab = tabName;
    const tabs = document.querySelectorAll("#bookingTabs .tab");
    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove("active");
    }
    button.classList.add("active");
    showBookings();
}

async function loadMyBookings() {
    try {
        myBookings = await apiRequest("/bookings/my");
        myBills = await apiRequest("/billings/my");
        allRooms = await apiRequest("/rooms");
        showSummary();
        showBookings();
    } catch (error) {
        document.getElementById("bookingList").innerHTML = `<div class="empty card"><p>${cleanText(error.message)}</p></div>`;
    }
}

async function cancelBooking(bookingId) {
    if (!confirm("Are you sure you want to cancel this booking?")) {
        return;
    }

    try {
        await apiRequest("/bookings/" + bookingId + "/cancel", "PUT");
        showToast("Booking cancelled");
        loadMyBookings();
    } catch (error) {
        showToast(error.message, "error");
    }
}

function showStars(rating) {
    const stars = document.querySelectorAll("#starInput i");
    for (let i = 0; i < stars.length; i++) {
        if (i < rating) {
            stars[i].classList.add("on");
        } else {
            stars[i].classList.remove("on");
        }
    }
}

function openReview(bookingId) {
    reviewBookingId = bookingId;
    selectedRating = 5;
    showStars(5);
    document.getElementById("feedbackForm").reset();
    document.getElementById("feedbackFor").textContent = "Booking #REG-" + bookingId;
    openModal("feedbackModal");
}

const starIcons = document.querySelectorAll("#starInput i");
for (let i = 0; i < starIcons.length; i++) {
    starIcons[i].addEventListener("click", function () {
        selectedRating = i + 1;
        showStars(selectedRating);
    });
}

document.getElementById("feedbackForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const messageInput = document.getElementById("message");
    clearErrors(this);

    if (messageInput.value.trim().length < 5) {
        showError(messageInput, "Please write a few words");
        return;
    }

    const user = getUser();
    const button = document.getElementById("feedbackBtn");
    setButtonLoading(button, true, "Sending...");

    try {
        await apiRequest("/feedbacks", "POST", {
            userId: user.id,
            userName: user.firstName + " " + user.lastName,
            email: user.email,
            category: document.getElementById("category").value,
            message: messageInput.value.trim(),
            rating: selectedRating
        });
        closeModal("feedbackModal");
        showToast("Thank you for your feedback!");
    } catch (error) {
        showToast(error.message, "error");
    }

    setButtonLoading(button, false);
});

if (checkLogin()) {
    loadMyBookings();
}
