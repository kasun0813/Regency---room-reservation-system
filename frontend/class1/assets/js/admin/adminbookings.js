let bookings = [];
let rooms = [];
let bills = [];
let selectedStatus = "all";
let editBookingId = null;

const statusList = ["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"];

const guestNameInput = document.getElementById("guestName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const nicInput = document.getElementById("nic");
const addressInput = document.getElementById("address");
const roomSelect = document.getElementById("roomId");
const guestsInput = document.getElementById("guests");
const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const statusSelect = document.getElementById("status");
const requestsInput = document.getElementById("requests");

function findRoom(roomId) {
    for (let i = 0; i < rooms.length; i++) {
        if (rooms[i].id === roomId) {
            return rooms[i];
        }
    }
    return null;
}

function findBooking(bookingId) {
    for (let i = 0; i < bookings.length; i++) {
        if (bookings[i].id === bookingId) {
            return bookings[i];
        }
    }
    return null;
}

function findBill(bookingId) {
    for (let i = 0; i < bills.length; i++) {
        if (bills[i].bookingId === bookingId) {
            return bills[i];
        }
    }
    return null;
}

function getRoomName(roomId) {
    const room = findRoom(roomId);
    if (room) {
        return "Room " + room.roomNumber;
    }
    return "Room";
}

function showCounts() {
    document.getElementById("c-all").textContent = bookings.length;
    for (let i = 0; i < statusList.length; i++) {
        let count = 0;
        for (let j = 0; j < bookings.length; j++) {
            if (bookings[j].status === statusList[i]) {
                count++;
            }
        }
        document.getElementById("c-" + statusList[i]).textContent = count;
    }
}

function selectStatus(status, button) {
    selectedStatus = status;
    const buttons = document.querySelectorAll("#statusTabs button");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }
    button.classList.add("active");
    showBookings();
}

function makeStatusDropdown(booking) {
    let options = "";
    for (let i = 0; i < statusList.length; i++) {
        let selected = "";
        if (statusList[i] === booking.status) {
            selected = "selected";
        }
        options += `<option value="${statusList[i]}" ${selected}>${statusList[i].replace("_", " ")}</option>`;
    }
    const colorClass = "s-" + booking.status.toLowerCase();
    return `<select class="status-select ${colorClass}" onchange="changeStatus(${booking.id}, this.value)">${options}</select>`;
}

function showBookings() {
    showCounts();

    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const dateFilter = document.getElementById("dateFilter").value;
    const today = getToday(0);
    let html = "";

    for (let i = bookings.length - 1; i >= 0; i--) {
        const booking = bookings[i];
        const text = ("#REG-" + booking.id + " " + booking.guestName + " " + booking.email + " " + booking.phone).toLowerCase();

        if (selectedStatus !== "all" && booking.status !== selectedStatus) continue;
        if (!text.includes(searchText)) continue;
        if (dateFilter === "today" && !(booking.checkInDate <= today && booking.checkOutDate > today)) continue;
        if (dateFilter === "upcoming" && booking.checkInDate <= today) continue;
        if (dateFilter === "past" && booking.checkOutDate >= today) continue;

        const bill = findBill(booking.id);
        let paymentHtml = '<span class="badge">NONE</span>';
        if (bill) {
            paymentHtml = makeBadge(bill.status) + "<small>" + cleanText(bill.method) + "</small>";
        }

        html += `
            <tr>
                <td><strong>#REG-${booking.id}</strong><small>${formatDate(booking.dateTime)}</small></td>
                <td>${cleanText(booking.guestName)}<small>${cleanText(booking.phone)}</small></td>
                <td>${getRoomName(booking.roomId)}<small>${cleanText(booking.roomType)}</small></td>
                <td>${formatDate(booking.checkInDate)}<small>${getNights(booking.checkInDate, booking.checkOutDate)} nights &middot; ${booking.numberOfGuests} guests</small></td>
                <td><strong>${formatMoney(booking.totalAmount)}</strong></td>
                <td>${paymentHtml}</td>
                <td>${makeStatusDropdown(booking)}</td>
                <td>
                    <div class="actions">
                        <button class="icon-btn" title="View" onclick="viewBooking(${booking.id})"><i class="fa-regular fa-eye"></i></button>
                        <button class="icon-btn" title="Edit" onclick="openEditBooking(${booking.id})"><i class="fa-solid fa-pen"></i></button>
                        <button class="icon-btn danger" title="Delete" onclick="deleteBooking(${booking.id})"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }

    if (html === "") {
        showTableMessage("bookingBody", 8, "No bookings match your filters");
    } else {
        document.getElementById("bookingBody").innerHTML = html;
    }
}

function fillRoomSelect() {
    let html = "";
    for (let i = 0; i < rooms.length; i++) {
        const room = rooms[i];
        let closedText = "";
        if (!room.available) {
            closedText = " - closed";
        }
        html += `<option value="${room.id}">Room ${cleanText(room.roomNumber)} - ${cleanText(room.roomType)} (${formatMoney(room.pricePerNight)})${closedText}</option>`;
    }
    roomSelect.innerHTML = html;
}

async function loadData() {
    try {
        bookings = await apiRequest("/bookings");

        for (let i = 0; i < bookings.length; i++) {
            if (!bookings[i].status) {
                bookings[i].status = "PENDING";
            }
        }
        rooms = await apiRequest("/rooms");
        bills = await apiRequest("/billings");
        fillRoomSelect();
        showBookings();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function changeStatus(bookingId, newStatus) {
    try {
        await apiRequest("/bookings/" + bookingId + "/status", "PUT", { status: newStatus });

        const bill = findBill(bookingId);
        if (newStatus === "CHECKED_OUT" && bill && bill.status !== "PAID") {
            await apiRequest("/billings/" + bill.id + "/status", "PUT", { status: "PAID" });
            showToast("Guest checked out and bill marked as paid");
        } else {
            showToast("Booking #REG-" + bookingId + " updated");
        }
    } catch (error) {
        showToast(error.message, "error");
    }
    loadData();
}

function viewBooking(bookingId) {
    const booking = findBooking(bookingId);
    const bill = findBill(bookingId);

    let paymentText = "Not recorded";
    let paidText = "-";
    if (bill) {
        paymentText = cleanText(bill.method) + " " + makeBadge(bill.status);
        paidText = formatMoney(bill.advanceAmount);
    }

    document.getElementById("viewTitle").textContent = "Booking #REG-" + bookingId;
    document.getElementById("viewBody").innerHTML = `
        <p><span>Status</span><strong>${makeBadge(booking.status)}</strong></p>
        <p><span>Guest</span><strong>${cleanText(booking.guestName)}</strong></p>
        <p><span>Email</span><strong>${cleanText(booking.email)}</strong></p>
        <p><span>Phone</span><strong>${cleanText(booking.phone)}</strong></p>
        <p><span>NIC / Passport</span><strong>${cleanText(booking.nicNumber) || "-"}</strong></p>
        <p><span>Address</span><strong>${cleanText(booking.address) || "-"}</strong></p>
        <p><span>Room</span><strong>${getRoomName(booking.roomId)} (${cleanText(booking.roomType)})</strong></p>
        <p><span>Check In</span><strong>${formatDate(booking.checkInDate)}</strong></p>
        <p><span>Check Out</span><strong>${formatDate(booking.checkOutDate)}</strong></p>
        <p><span>Nights</span><strong>${getNights(booking.checkInDate, booking.checkOutDate)}</strong></p>
        <p><span>Guests</span><strong>${booking.numberOfGuests}</strong></p>
        <p><span>Special Requests</span><strong>${cleanText(booking.specialRequest) || "None"}</strong></p>
        <p><span>Total</span><strong>${formatMoney(booking.totalAmount)}</strong></p>
        <p><span>Payment</span><strong>${paymentText}</strong></p>
        <p><span>Paid</span><strong>${paidText}</strong></p>
        <p><span>Booked On</span><strong>${formatDate(booking.dateTime)}</strong></p>
    `;
    openModal("viewModal");
}

function calculateTotal() {
    const room = findRoom(Number(roomSelect.value));
    const nights = getNights(checkInInput.value, checkOutInput.value);
    let subtotal = 0;
    if (room) {
        subtotal = room.pricePerNight * nights;
    }
    const total = subtotal + Math.round(subtotal * 0.1);

    document.getElementById("totalNights").textContent = nights + " nights incl. 10% tax";
    document.getElementById("totalAmount").textContent = formatMoney(total);
    return total;
}

function openNewBooking() {
    editBookingId = null;
    document.getElementById("bookingForm").reset();
    clearErrors(document.getElementById("bookingForm"));
    document.getElementById("modalTitle").textContent = "New Booking";
    document.getElementById("methodGroup").style.display = "block";
    document.getElementById("paidGroup").style.display = "block";
    document.getElementById("addressGroup").style.display = "block";
    checkInInput.value = getToday(0);
    checkOutInput.value = getToday(1);
    statusSelect.value = "CONFIRMED";
    calculateTotal();
    openModal("bookingModal");
}

function openEditBooking(bookingId) {
    const booking = findBooking(bookingId);
    editBookingId = bookingId;
    clearErrors(document.getElementById("bookingForm"));
    document.getElementById("modalTitle").textContent = "Edit Booking #REG-" + bookingId;
    document.getElementById("methodGroup").style.display = "none";
    document.getElementById("paidGroup").style.display = "none";
    document.getElementById("addressGroup").style.display = "none";

    guestNameInput.value = booking.guestName;
    emailInput.value = booking.email;
    phoneInput.value = booking.phone;
    nicInput.value = booking.nicNumber || "";
    addressInput.value = booking.address || "";
    roomSelect.value = booking.roomId;
    guestsInput.value = booking.numberOfGuests;
    checkInInput.value = booking.checkInDate;
    checkOutInput.value = booking.checkOutDate;
    statusSelect.value = booking.status;
    requestsInput.value = booking.specialRequest || "";
    calculateTotal();
    openModal("bookingModal");
}

async function deleteBooking(bookingId) {
    if (!confirm("Delete booking #REG-" + bookingId + "? This cannot be undone.")) {
        return;
    }

    try {
        await apiRequest("/bookings/" + bookingId, "DELETE");
        const bill = findBill(bookingId);
        if (bill) {
            await apiRequest("/billings/" + bill.id, "DELETE");
        }
        showToast("Booking deleted");
        loadData();
    } catch (error) {
        showToast(error.message, "error");
    }
}

function checkBookingForm() {
    clearErrors(document.getElementById("bookingForm"));
    const room = findRoom(Number(roomSelect.value));
    let isValid = true;

    if (guestNameInput.value.trim().length < 2) {
        showError(guestNameInput, "Enter guest name");
        isValid = false;
    }
    if (!isValidEmail(emailInput.value)) {
        showError(emailInput, "Enter a valid email");
        isValid = false;
    }
    if (phoneInput.value.trim().length < 9) {
        showError(phoneInput, "Enter a valid phone");
        isValid = false;
    }
    if (Number(guestsInput.value) < 1) {
        showError(guestsInput, "At least 1 guest");
        isValid = false;
    } else if (room && Number(guestsInput.value) > room.capacity) {
        showError(guestsInput, "Max " + room.capacity + " guests for this room");
        isValid = false;
    }
    if (getNights(checkInInput.value, checkOutInput.value) < 1) {
        showError(checkOutInput, "Check-out must be after check-in");
        isValid = false;
    }

    return isValid;
}

document.getElementById("bookingForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!checkBookingForm()) {
        return;
    }

    const total = calculateTotal();
    const bookingData = {
        guestName: guestNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        nicNumber: nicInput.value.trim(),
        address: addressInput.value.trim(),
        roomId: Number(roomSelect.value),
        checkInDate: checkInInput.value,
        checkOutDate: checkOutInput.value,
        numberOfGuests: Number(guestsInput.value),
        specialRequest: requestsInput.value.trim(),
        status: statusSelect.value,
        totalAmount: total
    };

    const button = document.getElementById("saveBtn");
    setButtonLoading(button, true, "Saving...");

    try {
        if (editBookingId) {
            await apiRequest("/bookings/" + editBookingId, "PUT", bookingData);
            showToast("Booking updated");
        } else {
            const newBooking = await apiRequest("/bookings", "POST", bookingData);

            let paid = Number(document.getElementById("paid").value);
            if (paid > total) {
                paid = total;
            }
            let paymentStatus = "PENDING";
            if (paid >= total) {
                paymentStatus = "PAID";
            } else if (paid > 0) {
                paymentStatus = "PARTIAL";
            }

            await apiRequest("/billings", "POST", {
                bookingId: newBooking.id,
                totalAmount: total,
                advanceAmount: paid,
                method: document.getElementById("method").value,
                status: paymentStatus
            });
            showToast("Booking #REG-" + newBooking.id + " created");
        }

        closeModal("bookingModal");
        loadData();
    } catch (error) {
        showToast(error.message, "error");
    }

    setButtonLoading(button, false);
});

roomSelect.addEventListener("change", calculateTotal);
checkInInput.addEventListener("change", calculateTotal);
checkOutInput.addEventListener("change", calculateTotal);
document.getElementById("searchInput").addEventListener("input", showBookings);
document.getElementById("dateFilter").addEventListener("change", showBookings);
document.getElementById("addBtn").addEventListener("click", openNewBooking);

if (checkAdmin()) {
    loadAdminLayout("Bookings");
    showTableMessage("bookingBody", 8, "Loading...");
    loadData().then(function () {
        if (window.location.search.includes("new=1")) {
            openNewBooking();
        }
    });
}
