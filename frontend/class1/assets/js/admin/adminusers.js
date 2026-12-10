let users = [];
let bookings = [];
const loggedAdmin = getUser();

function findUser(userId) {
    for (let i = 0; i < users.length; i++) {
        if (users[i].id === userId) {
            return users[i];
        }
    }
    return null;
}

function getUserBookings(userId) {
    const list = [];
    for (let i = 0; i < bookings.length; i++) {
        if (bookings[i].userId == userId) {
            list.push(bookings[i]);
        }
    }
    return list;
}

function showStats() {
    let active = 0;
    let blocked = 0;
    let admins = 0;

    for (let i = 0; i < users.length; i++) {
        if (users[i].blocked) {
            blocked++;
        } else {
            active++;
        }
        if (users[i].role === "ADMIN") {
            admins++;
        }
    }

    document.getElementById("totalUsers").textContent = users.length;
    document.getElementById("activeUsers").textContent = active;
    document.getElementById("blockedUsers").textContent = blocked;
    document.getElementById("adminUsers").textContent = admins;
}

function showUsers() {
    showStats();

    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const roleFilter = document.getElementById("roleFilter").value;
    const stateFilter = document.getElementById("stateFilter").value;
    let html = "";

    for (let i = 0; i < users.length; i++) {
        const user = users[i];
        const text = (user.firstName + " " + user.lastName + " " + user.email).toLowerCase();

        if (!text.includes(searchText)) continue;
        if (roleFilter !== "all" && user.role !== roleFilter) continue;
        if (stateFilter === "active" && user.blocked) continue;
        if (stateFilter === "blocked" && !user.blocked) continue;

        const isMe = user.id === loggedAdmin.id;
        const bookingCount = getUserBookings(user.id).length;

        let youTag = "";
        let disabled = "";
        let deleteButton = `<button class="icon-btn danger" title="Delete" onclick="deleteUser(${user.id})"><i class="fa-solid fa-trash"></i></button>`;
        if (isMe) {
            youTag = '<span class="you-tag">YOU</span>';
            disabled = "disabled";
            deleteButton = "";
        }

        let userSelected = "";
        let adminSelected = "";
        if (user.role === "ADMIN") {
            adminSelected = "selected";
        } else {
            userSelected = "selected";
        }

        let activeChecked = "checked";
        let rowClass = "";
        if (user.blocked) {
            activeChecked = "";
            rowClass = "blocked-row";
        }

        let avatarClass = "avatar";
        if (user.role === "ADMIN") {
            avatarClass = "avatar admin-av";
        }

        html += `
            <tr class="${rowClass}">
                <td>
                    <div class="user-cell">
                        <span class="${avatarClass}">${cleanText(user.firstName.charAt(0))}</span>
                        <div>
                            <strong>${cleanText(user.firstName)} ${cleanText(user.lastName)} ${youTag}</strong>
                            <small>${cleanText(user.email)}</small>
                        </div>
                    </div>
                </td>
                <td>${cleanText(user.phone) || "-"}</td>
                <td>${formatDate(user.registrationAt)}</td>
                <td><button class="btn btn-light btn-sm" onclick="showUserBookings(${user.id})">${bookingCount} bookings</button></td>
                <td>
                    <select class="status-select" ${disabled} onchange="changeRole(${user.id}, this.value)">
                        <option value="USER" ${userSelected}>Guest</option>
                        <option value="ADMIN" ${adminSelected}>Admin</option>
                    </select>
                </td>
                <td>
                    <label class="switch">
                        <input type="checkbox" ${activeChecked} ${disabled} onchange="changeBlock(${user.id}, this.checked)">
                        <span></span>
                    </label>
                </td>
                <td><div class="actions">${deleteButton}</div></td>
            </tr>
        `;
    }

    if (html === "") {
        showTableMessage("userBody", 7, "No users found");
    } else {
        document.getElementById("userBody").innerHTML = html;
    }
}

async function loadUsers() {
    try {
        users = await apiRequest("/users");
        bookings = await apiRequest("/bookings");
        showUsers();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function changeRole(userId, newRole) {
    const user = findUser(userId);
    if (!confirm("Change the role of " + user.email + " to " + newRole + "?")) {
        showUsers();
        return;
    }

    try {
        await apiRequest("/users/" + userId, "PUT", { role: newRole, blocked: user.blocked });
        showToast("Role updated");
        loadUsers();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function changeBlock(userId, isActive) {
    const user = findUser(userId);

    if (!isActive && !confirm("Block " + user.email + "? They will not be able to log in.")) {
        showUsers();
        return;
    }

    try {
        if (isActive) {
            await apiRequest("/users/" + userId + "/unblock", "PUT");
            showToast("User unblocked");
        } else {
            await apiRequest("/users/" + userId + "/block", "PUT");
            showToast("User blocked");
        }
        loadUsers();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function deleteUser(userId) {
    const user = findUser(userId);
    if (!confirm("Delete " + user.email + "? This cannot be undone.")) {
        return;
    }

    try {
        await apiRequest("/users/" + userId, "DELETE");
        showToast("User deleted");
        loadUsers();
    } catch (error) {
        showToast(error.message, "error");
    }
}

function showUserBookings(userId) {
    const user = findUser(userId);
    const list = getUserBookings(userId);
    let html = "";

    for (let i = 0; i < list.length; i++) {
        const booking = list[i];
        html += `
            <div class="history-item">
                <div>
                    <strong>#REG-${booking.id} &middot; ${cleanText(booking.roomType)}</strong>
                    <small>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)} &middot; ${formatMoney(booking.totalAmount)}</small>
                </div>
                ${makeBadge(booking.status)}
            </div>
        `;
    }

    if (html === "") {
        html = '<div class="empty"><p>No bookings yet.</p></div>';
    }

    document.getElementById("historyTitle").textContent = "Bookings of " + user.firstName;
    document.getElementById("historyBody").innerHTML = html;
    openModal("historyModal");
}

document.getElementById("userForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(this);

    const firstName = document.getElementById("firstName");
    const lastName = document.getElementById("lastName");
    const email = document.getElementById("email");
    const password = document.getElementById("password");

    let isValid = true;
    if (firstName.value.trim().length < 2) {
        showError(firstName, "Enter first name");
        isValid = false;
    }
    if (lastName.value.trim().length < 2) {
        showError(lastName, "Enter last name");
        isValid = false;
    }
    if (!isValidEmail(email.value)) {
        showError(email, "Enter a valid email");
        isValid = false;
    }
    if (password.value.length < 6) {
        showError(password, "At least 6 characters");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    const button = document.getElementById("saveBtn");
    setButtonLoading(button, true, "Creating...");

    try {
        await apiRequest("/users", "POST", {
            firstName: firstName.value.trim(),
            lastName: lastName.value.trim(),
            email: email.value.trim(),
            password: password.value,
            role: document.getElementById("role").value
        });
        closeModal("userModal");
        showToast("User created");
        loadUsers();
    } catch (error) {
        showToast(error.message, "error");
    }

    setButtonLoading(button, false);
});

document.getElementById("addBtn").addEventListener("click", function () {
    document.getElementById("userForm").reset();
    clearErrors(document.getElementById("userForm"));
    openModal("userModal");
});

document.getElementById("searchInput").addEventListener("input", showUsers);
document.getElementById("roleFilter").addEventListener("change", showUsers);
document.getElementById("stateFilter").addEventListener("change", showUsers);

if (checkAdmin()) {
    loadAdminLayout("Users");
    showTableMessage("userBody", 7, "Loading...");
    loadUsers();
}
