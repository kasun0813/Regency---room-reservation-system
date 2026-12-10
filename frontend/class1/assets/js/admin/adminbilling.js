let bills = [];
let bookings = [];

function findBooking(bookingId) {
    for (let i = 0; i < bookings.length; i++) {
        if (bookings[i].id === bookingId) {
            return bookings[i];
        }
    }
    return {};
}

function findBill(billId) {
    for (let i = 0; i < bills.length; i++) {
        if (bills[i].id === billId) {
            return bills[i];
        }
    }
    return null;
}

function getBalance(bill) {
    if (bill.status === "REFUNDED") {
        return 0;
    }
    return bill.totalAmount - bill.advanceAmount;
}

function showStats() {
    let billed = 0;
    let collected = 0;

    for (let i = 0; i < bills.length; i++) {
        if (bills[i].status !== "REFUNDED") {
            billed += bills[i].totalAmount;
            collected += bills[i].advanceAmount;
        }
    }

    document.getElementById("billed").textContent = formatMoney(billed);
    document.getElementById("collected").textContent = formatMoney(collected);
    document.getElementById("outstanding").textContent = formatMoney(billed - collected);
    document.getElementById("invoiceCount").textContent = bills.length;
}

function makeStatusDropdown(bill) {
    const statuses = ["PENDING", "PARTIAL", "PAID", "REFUNDED"];
    let options = "";
    for (let i = 0; i < statuses.length; i++) {
        let selected = "";
        if (statuses[i] === bill.status) {
            selected = "selected";
        }
        options += `<option value="${statuses[i]}" ${selected}>${statuses[i]}</option>`;
    }
    return `<select class="status-select" onchange="changeBillStatus(${bill.id}, this.value)">${options}</select>`;
}

function showBills() {
    showStats();

    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const statusFilter = document.getElementById("statusFilter").value;
    const methodFilter = document.getElementById("methodFilter").value;
    let html = "";

    for (let i = bills.length - 1; i >= 0; i--) {
        const bill = bills[i];
        const booking = findBooking(bill.bookingId);
        const text = ("INV-" + bill.id + " #REG-" + bill.bookingId + " " + booking.guestName + " " + bill.method).toLowerCase();

        if (!text.includes(searchText)) continue;
        if (statusFilter !== "all" && bill.status !== statusFilter) continue;
        if (methodFilter !== "all" && bill.method !== methodFilter) continue;

        const balance = getBalance(bill);
        let balanceClass = "balance-clear";
        if (balance > 0) {
            balanceClass = "balance-due";
        }

        html += `
            <tr>
                <td><strong>INV-${bill.id}</strong><small>${formatDate(bill.billingDate)}</small></td>
                <td>#REG-${bill.bookingId}<small>${cleanText(booking.status)}</small></td>
                <td>${cleanText(booking.guestName) || "-"}</td>
                <td>${cleanText(bill.method)}</td>
                <td>${formatMoney(bill.totalAmount)}</td>
                <td>${formatMoney(bill.advanceAmount)}</td>
                <td class="${balanceClass}">${formatMoney(balance)}</td>
                <td>${makeStatusDropdown(bill)}</td>
                <td><button class="icon-btn" title="Invoice" onclick="showInvoice(${bill.id})"><i class="fa-solid fa-file-lines"></i></button></td>
            </tr>
        `;
    }

    if (html === "") {
        showTableMessage("billBody", 9, "No invoices found");
    } else {
        document.getElementById("billBody").innerHTML = html;
    }
}

async function loadBills() {
    try {
        bills = await apiRequest("/billings");
        bookings = await apiRequest("/bookings");
        showBills();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function changeBillStatus(billId, newStatus) {
    if (newStatus === "REFUNDED" && !confirm("Mark this invoice as refunded?")) {
        showBills();
        return;
    }

    try {
        await apiRequest("/billings/" + billId + "/status", "PUT", { status: newStatus });
        showToast("Invoice INV-" + billId + " updated");
        loadBills();
    } catch (error) {
        showToast(error.message, "error");
    }
}

function showInvoice(billId) {
    const bill = findBill(billId);
    const booking = findBooking(bill.bookingId);
    const nights = getNights(booking.checkInDate, booking.checkOutDate);
    const roomCharges = Math.round(bill.totalAmount / 1.1);
    const tax = bill.totalAmount - roomCharges;

    document.getElementById("invoiceBody").innerHTML = `
        <div class="invoice-head">
            <div>
                <span class="logo">THE <span>REGENCY</span></span>
                <small>21 Beach Road, Galle</small>
            </div>
            <div class="right">
                <strong>INV-${bill.id}</strong>
                <small>${formatDate(bill.billingDate)}</small>
                ${makeBadge(bill.status)}
            </div>
        </div>
        <div class="detail-list">
            <p><span>Guest</span><strong>${cleanText(booking.guestName)}</strong></p>
            <p><span>Booking</span><strong>#REG-${bill.bookingId}</strong></p>
            <p><span>Room</span><strong>${cleanText(booking.roomType)}</strong></p>
            <p><span>Stay</span><strong>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)} (${nights} nights)</strong></p>
            <p><span>Room charges</span><strong>${formatMoney(roomCharges)}</strong></p>
            <p><span>Service & tax</span><strong>${formatMoney(tax)}</strong></p>
            <p><span>Paid (${cleanText(bill.method)})</span><strong>${formatMoney(bill.advanceAmount)}</strong></p>
        </div>
        <div class="invoice-total">
            <span>Balance Due</span>
            <span>${formatMoney(getBalance(bill))}</span>
        </div>
    `;
    openModal("invoiceModal");
}

document.getElementById("searchInput").addEventListener("input", showBills);
document.getElementById("statusFilter").addEventListener("change", showBills);
document.getElementById("methodFilter").addEventListener("change", showBills);

if (checkAdmin()) {
    loadAdminLayout("Billing");
    showTableMessage("billBody", 9, "Loading...");
    loadBills();
}
