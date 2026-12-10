const params = new URLSearchParams(window.location.search);
const roomId = params.get("id");
let room = null;

const guestNameInput = document.getElementById("guestName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const nicInput = document.getElementById("nic");
const addressInput = document.getElementById("address");
const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const guestsInput = document.getElementById("guests");

function goToStep(stepNumber) {
    const panels = document.querySelectorAll(".panel");
    for (let i = 0; i < panels.length; i++) {
        panels[i].classList.remove("active");
    }
    document.getElementById("step" + stepNumber).classList.add("active");

    const steps = document.querySelectorAll(".step");
    for (let i = 0; i < steps.length; i++) {
        const number = i + 1;
        steps[i].classList.remove("active");
        steps[i].classList.remove("done");
        if (number === stepNumber) {
            steps[i].classList.add("active");
        }
        if (number < stepNumber) {
            steps[i].classList.add("done");
        }
    }
    window.scrollTo(0, 0);
}

function getPaymentMethod() {
    return document.querySelector('input[name="method"]:checked').value;
}

function getAmountType() {
    return document.querySelector('input[name="amountType"]:checked').value;
}

function calculateTotal() {
    const nights = getNights(checkInInput.value, checkOutInput.value);
    let price = 0;
    if (room) {
        price = room.pricePerNight;
    }
    const subtotal = price * nights;
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;

    let dueNow = 0;
    if (getPaymentMethod() !== "Cash") {
        if (getAmountType() === "full") {
            dueNow = total;
        } else {
            dueNow = Math.round(total * 0.3);
        }
    }

    return { nights: nights, price: price, subtotal: subtotal, tax: tax, total: total, dueNow: dueNow };
}

function updateSummary() {
    const bill = calculateTotal();
    document.getElementById("sumIn").textContent = formatDate(checkInInput.value);
    document.getElementById("sumOut").textContent = formatDate(checkOutInput.value);
    document.getElementById("sumNightsLabel").textContent = formatMoney(bill.price) + " x " + bill.nights + " nights";
    document.getElementById("sumSubtotal").textContent = formatMoney(bill.subtotal);
    document.getElementById("sumTax").textContent = formatMoney(bill.tax);
    document.getElementById("sumTotal").textContent = formatMoney(bill.total);
    document.getElementById("sumDue").textContent = formatMoney(bill.dueNow);
}

async function loadRoom() {
    if (!roomId) {
        showToast("Please choose a room first", "error");
        setTimeout(function () {
            window.location.href = "viewrooms.html";
        }, 1500);
        return;
    }

    try {
        room = await apiRequest("/rooms/" + roomId);
        document.getElementById("sumImage").src = getRoomImage(room);
        document.getElementById("sumTitle").textContent = room.roomType + " Room " + room.roomNumber;
        document.getElementById("sumMeta").textContent = "Up to " + room.capacity + " guests | " + formatMoney(room.pricePerNight) + " per night";
        document.getElementById("capacityHint").textContent = "Maximum " + room.capacity + " guests";
        if (!room.available) {
            showToast("This room is not available right now", "error");
        }
        updateSummary();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function fillUserDetails() {
    const user = getUser();
    guestNameInput.value = user.firstName + " " + user.lastName;
    emailInput.value = user.email;

    try {
        const profile = await apiRequest("/users/me");
        if (profile.phone) {
            phoneInput.value = profile.phone;
        }
    } catch (error) {
        console.log(error.message);
    }
}

function setupDates() {
    checkInInput.min = getToday(0);
    checkOutInput.min = getToday(1);
    checkInInput.value = params.get("checkIn") || getToday(0);
    checkOutInput.value = params.get("checkOut") || getToday(1);

    if (params.get("guests")) {
        guestsInput.value = params.get("guests");
    }

    checkInInput.addEventListener("change", function () {
        if (checkOutInput.value <= checkInInput.value) {
            const nextDay = new Date(checkInInput.value);
            nextDay.setDate(nextDay.getDate() + 1);
            checkOutInput.value = nextDay.toISOString().split("T")[0];
        }
        updateSummary();
    });

    checkOutInput.addEventListener("change", updateSummary);
}

function changeGuests(amount) {
    let guests = Number(guestsInput.value) + amount;
    let maxGuests = 10;
    if (room) {
        maxGuests = room.capacity;
    }

    if (guests < 1) {
        guests = 1;
    }
    if (guests > maxGuests) {
        guests = maxGuests;
        showToast("This room allows maximum " + maxGuests + " guests", "error");
    }
    guestsInput.value = guests;
}

function checkDetailsForm() {
    const form = document.getElementById("detailsForm");
    clearErrors(form);
    let isValid = true;

    if (guestNameInput.value.trim().length < 3) {
        showError(guestNameInput, "Please enter your full name");
        isValid = false;
    }
    if (!isValidEmail(emailInput.value)) {
        showError(emailInput, "Please enter a valid email");
        isValid = false;
    }
    if (phoneInput.value.trim().length < 9) {
        showError(phoneInput, "Please enter a valid phone number");
        isValid = false;
    }
    if (nicInput.value.trim().length < 5) {
        showError(nicInput, "Please enter your NIC or passport number");
        isValid = false;
    }
    if (addressInput.value.trim().length < 5) {
        showError(addressInput, "Please enter your address");
        isValid = false;
    }
    if (checkInInput.value < getToday(0)) {
        showError(checkInInput, "Check-in date cannot be in the past");
        isValid = false;
    }
    if (getNights(checkInInput.value, checkOutInput.value) < 1) {
        showError(checkOutInput, "Check-out must be after check-in");
        isValid = false;
    }

    return isValid;
}

function checkCardForm() {
    const cardName = document.getElementById("cardName");
    const cardNumber = document.getElementById("cardNumber");
    const cardExpiry = document.getElementById("cardExpiry");
    const cardCvv = document.getElementById("cardCvv");

    clearErrors(document.getElementById("cardBox"));
    let isValid = true;

    if (cardName.value.trim().length < 3) {
        showError(cardName, "Enter the name on the card");
        isValid = false;
    }
    if (cardNumber.value.replaceAll(" ", "").length !== 16) {
        showError(cardNumber, "Card number must be 16 digits");
        isValid = false;
    }
    if (cardExpiry.value.length !== 5 || !cardExpiry.value.includes("/")) {
        showError(cardExpiry, "Use MM/YY format");
        isValid = false;
    }
    if (cardCvv.value.length < 3) {
        showError(cardCvv, "Enter 3 or 4 digits");
        isValid = false;
    }

    return isValid;
}

function changePaymentMethod() {
    const method = getPaymentMethod();

    const methodBoxes = document.querySelectorAll(".method");
    for (let i = 0; i < methodBoxes.length; i++) {
        methodBoxes[i].classList.remove("active");
    }
    document.querySelector('input[name="method"]:checked').parentElement.classList.add("active");

    document.getElementById("cardBox").classList.remove("show");
    document.getElementById("bankBox").classList.remove("show");
    document.getElementById("payOption").style.display = "flex";

    if (method === "Card") {
        document.getElementById("cardBox").classList.add("show");
    } else if (method === "Bank Transfer") {
        document.getElementById("bankBox").classList.add("show");
    } else {
        document.getElementById("payOption").style.display = "none";
    }

    updateSummary();
}

async function confirmBooking() {
    const method = getPaymentMethod();
    if (method === "Card" && !checkCardForm()) {
        return;
    }

    const bill = calculateTotal();
    const button = document.getElementById("confirmBtn");
    setButtonLoading(button, true, "Booking...");

    const bookingData = {
        guestName: guestNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        nicNumber: nicInput.value.trim(),
        address: addressInput.value.trim(),
        roomId: room.id,
        checkInDate: checkInInput.value,
        checkOutDate: checkOutInput.value,
        numberOfGuests: Number(guestsInput.value),
        specialRequest: document.getElementById("requests").value.trim(),
        totalAmount: bill.total
    };

    try {
        const booking = await apiRequest("/bookings", "POST", bookingData);

        let paymentStatus = "PENDING";
        if (method === "Card" && getAmountType() === "full") {
            paymentStatus = "PAID";
        } else if (method === "Card") {
            paymentStatus = "PARTIAL";
        }

        await apiRequest("/billings", "POST", {
            bookingId: booking.id,
            totalAmount: bill.total,
            advanceAmount: bill.dueNow,
            method: method,
            status: paymentStatus
        });

        document.getElementById("bookingRef").textContent = "#REG-" + booking.id;
        document.getElementById("successDetails").innerHTML = `
            <p><span>Room</span><strong>${cleanText(room.roomType)} ${cleanText(room.roomNumber)}</strong></p>
            <p><span>Dates</span><strong>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}</strong></p>
            <p><span>Guests</span><strong>${booking.numberOfGuests}</strong></p>
            <p><span>Payment</span><strong>${method} (${paymentStatus})</strong></p>
            <p><span>Total</span><strong>${formatMoney(bill.total)}</strong></p>
        `;
        document.getElementById("summary").style.display = "none";
        goToStep(3);
        showToast("Your booking is confirmed!");
    } catch (error) {
        showToast(error.message, "error");
        goToStep(1);
    }

    setButtonLoading(button, false);
}

document.getElementById("detailsForm").addEventListener("submit", function (event) {
    event.preventDefault();

    if (!room) {
        showToast("Room details are still loading", "error");
        return;
    }
    if (!room.available) {
        showToast("This room is not available right now", "error");
        return;
    }

    if (checkDetailsForm()) {
        updateSummary();
        goToStep(2);
    } else {
        showToast("Please fix the highlighted fields", "error");
    }
});

const methodRadios = document.querySelectorAll('input[name="method"]');
for (let i = 0; i < methodRadios.length; i++) {
    methodRadios[i].addEventListener("change", changePaymentMethod);
}

const amountRadios = document.querySelectorAll('input[name="amountType"]');
for (let i = 0; i < amountRadios.length; i++) {
    amountRadios[i].addEventListener("change", updateSummary);
}

document.getElementById("minusGuest").addEventListener("click", function () {
    changeGuests(-1);
});

document.getElementById("plusGuest").addEventListener("click", function () {
    changeGuests(1);
});

document.getElementById("backBtn").addEventListener("click", function () {
    goToStep(1);
});

document.getElementById("confirmBtn").addEventListener("click", confirmBooking);

document.getElementById("cardNumber").addEventListener("input", function () {
    let numbers = this.value.replaceAll(" ", "").slice(0, 16);
    let formatted = "";
    for (let i = 0; i < numbers.length; i++) {
        if (i > 0 && i % 4 === 0) {
            formatted += " ";
        }
        formatted += numbers[i];
    }
    this.value = formatted;
});

document.getElementById("cardExpiry").addEventListener("input", function () {
    let value = this.value.replace("/", "").slice(0, 4);
    if (value.length > 2) {
        value = value.slice(0, 2) + "/" + value.slice(2);
    }
    this.value = value;
});

if (checkLogin()) {
    document.getElementById("payOption").style.display = "none";
    setupDates();
    loadRoom();
    fillUserDetails();
}
