let rooms = [];
let editRoomId = null;
let selectedFile = null;

const roomNumberInput = document.getElementById("roomNumber");
const roomTypeInput = document.getElementById("roomType");
const capacityInput = document.getElementById("capacity");
const priceInput = document.getElementById("price");
const descriptionInput = document.getElementById("description");
const availableInput = document.getElementById("available");
const imageLinkInput = document.getElementById("imageLink");
const imageFileInput = document.getElementById("imageFile");

function findRoom(roomId) {
    for (let i = 0; i < rooms.length; i++) {
        if (rooms[i].id === roomId) {
            return rooms[i];
        }
    }
    return null;
}

function showStats() {
    let available = 0;
    let totalPrice = 0;
    for (let i = 0; i < rooms.length; i++) {
        totalPrice += rooms[i].pricePerNight;
        if (rooms[i].available) {
            available++;
        }
    }

    let averagePrice = 0;
    if (rooms.length > 0) {
        averagePrice = totalPrice / rooms.length;
    }

    document.getElementById("totalRooms").textContent = rooms.length;
    document.getElementById("availableRooms").textContent = available;
    document.getElementById("closedRooms").textContent = rooms.length - available;
    document.getElementById("avgPrice").textContent = formatMoney(averagePrice);
}

function fillTypeFilter() {
    const select = document.getElementById("typeFilter");
    const types = [];
    for (let i = 0; i < rooms.length; i++) {
        if (!types.includes(rooms[i].roomType)) {
            types.push(rooms[i].roomType);
        }
    }

    let html = '<option value="all">All types</option>';
    for (let i = 0; i < types.length; i++) {
        html += `<option value="${cleanText(types[i])}">${cleanText(types[i])}</option>`;
    }
    select.innerHTML = html;
}

function getFilteredRooms() {
    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const type = document.getElementById("typeFilter").value;
    const status = document.getElementById("availFilter").value;

    return rooms.filter(function (room) {
        const text = (room.roomNumber + " " + room.roomType + " " + room.description).toLowerCase();
        if (!text.includes(searchText)) return false;
        if (type !== "all" && room.roomType !== type) return false;
        if (status === "yes" && !room.available) return false;
        if (status === "no" && room.available) return false;
        return true;
    });
}

function makeSwitch(room) {
    let checked = "";
    if (room.available) {
        checked = "checked";
    }
    return `<label class="switch"><input type="checkbox" ${checked} onchange="changeAvailable(${room.id}, this.checked)"><span></span></label>`;
}

function makeButtons(room) {
    return `
        <div class="actions">
            <button class="icon-btn" title="Edit" onclick="openEditRoom(${room.id})"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn danger" title="Delete" onclick="deleteRoom(${room.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
    `;
}

function showRooms() {
    showStats();
    const list = getFilteredRooms();

    let gridHtml = "";
    let tableHtml = "";

    for (let i = 0; i < list.length; i++) {
        const room = list[i];
        let status = "UNAVAILABLE";
        if (room.available) {
            status = "AVAILABLE";
        }

        gridHtml += `
            <div class="a-room">
                <div class="a-room-img">
                    <img src="${getRoomImage(room)}" alt="Room">
                    ${makeBadge(status)}
                </div>
                <div class="a-room-body">
                    <h4>Room ${cleanText(room.roomNumber)} &middot; ${cleanText(room.roomType)}</h4>
                    <div class="meta">
                        <span><i class="fa-solid fa-user-group"></i> ${room.capacity} guests</span>
                        <strong>${formatMoney(room.pricePerNight)}</strong>
                    </div>
                    <div class="a-room-foot">${makeSwitch(room)} ${makeButtons(room)}</div>
                </div>
            </div>
        `;

        tableHtml += `
            <tr>
                <td>
                    <div class="room-cell">
                        <img class="table-img" src="${getRoomImage(room)}" alt="">
                        <strong>Room ${cleanText(room.roomNumber)}</strong>
                    </div>
                </td>
                <td>${cleanText(room.roomType)}</td>
                <td>${room.capacity}</td>
                <td>${formatMoney(room.pricePerNight)}</td>
                <td>${makeSwitch(room)}</td>
                <td>${makeButtons(room)}</td>
            </tr>
        `;
    }

    if (list.length === 0) {
        gridHtml = '<div class="empty"><i class="fa-solid fa-bed"></i><p>No rooms found.</p></div>';
        tableHtml = '<tr><td colspan="6" class="table-empty">No rooms found</td></tr>';
    }

    document.getElementById("roomGrid").innerHTML = gridHtml;
    document.getElementById("roomBody").innerHTML = tableHtml;
}

function changeView(viewName, button) {
    const buttons = document.querySelectorAll(".view-toggle button");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }
    button.classList.add("active");

    if (viewName === "grid") {
        document.getElementById("roomGrid").style.display = "grid";
        document.getElementById("tableView").style.display = "none";
    } else {
        document.getElementById("roomGrid").style.display = "none";
        document.getElementById("tableView").style.display = "block";
    }
}

async function loadRooms() {
    try {
        rooms = await apiRequest("/rooms");
        fillTypeFilter();
        showRooms();
    } catch (error) {
        showToast(error.message, "error");
    }
}

function showPreview(imageSrc) {
    const picker = document.getElementById("imagePicker");
    if (imageSrc) {
        document.getElementById("imagePreview").src = imageSrc;
        picker.classList.add("has-image");
    } else {
        picker.classList.remove("has-image");
    }
}

function openAddRoom() {
    editRoomId = null;
    selectedFile = null;
    document.getElementById("roomForm").reset();
    clearErrors(document.getElementById("roomForm"));
    document.getElementById("modalTitle").textContent = "Add New Room";
    availableInput.checked = true;
    showPreview("");
    openModal("roomModal");
}

function openEditRoom(roomId) {
    const room = findRoom(roomId);
    editRoomId = roomId;
    selectedFile = null;
    clearErrors(document.getElementById("roomForm"));

    document.getElementById("modalTitle").textContent = "Edit Room " + room.roomNumber;
    roomNumberInput.value = room.roomNumber;
    roomTypeInput.value = room.roomType;
    capacityInput.value = room.capacity;
    priceInput.value = room.pricePerNight;
    descriptionInput.value = room.description || "";
    availableInput.checked = room.available;
    imageFileInput.value = "";
    imageLinkInput.value = "";
    if (room.imageUrls.length > 0) {
        imageLinkInput.value = room.imageUrls[0];
    }
    showPreview(getRoomImage(room));
    openModal("roomModal");
}

async function changeAvailable(roomId, isAvailable) {
    const room = findRoom(roomId);
    room.available = isAvailable;

    try {
        await apiRequest("/rooms/" + roomId, "PUT", room);
        if (isAvailable) {
            showToast("Room " + room.roomNumber + " is now available");
        } else {
            showToast("Room " + room.roomNumber + " is now unavailable");
        }
    } catch (error) {
        showToast(error.message, "error");
    }
    showRooms();
}

async function deleteRoom(roomId) {
    const room = findRoom(roomId);
    if (!confirm("Delete room " + room.roomNumber + "? This cannot be undone.")) {
        return;
    }

    try {
        await apiRequest("/rooms/" + roomId, "DELETE");
        showToast("Room deleted");
        loadRooms();
    } catch (error) {
        showToast(error.message, "error");
    }
}

document.getElementById("imagePicker").addEventListener("click", function () {
    imageFileInput.click();
});

imageFileInput.addEventListener("change", function () {
    const file = imageFileInput.files[0];
    if (!file) {
        return;
    }
    selectedFile = file;
    imageLinkInput.value = "";
    showPreview(URL.createObjectURL(file));
});

imageLinkInput.addEventListener("input", function () {
    selectedFile = null;
    const link = imageLinkInput.value.trim();
    if (link === "") {
        showPreview("");
    } else {
        showPreview(getRoomImage({ imageUrls: [link] }));
    }
});

document.getElementById("roomForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(this);

    let isValid = true;
    if (roomNumberInput.value.trim() === "") {
        showError(roomNumberInput, "Room number is required");
        isValid = false;
    }
    if (roomTypeInput.value.trim() === "") {
        showError(roomTypeInput, "Room type is required");
        isValid = false;
    }
    if (Number(capacityInput.value) < 1) {
        showError(capacityInput, "At least 1 guest");
        isValid = false;
    }
    if (Number(priceInput.value) <= 0) {
        showError(priceInput, "Enter a valid price");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    const button = document.getElementById("saveBtn");
    setButtonLoading(button, true, "Saving...");

    try {
        let imageUrl = imageLinkInput.value.trim();
        if (selectedFile) {
            imageUrl = await uploadImage(selectedFile);
        }

        const roomData = {
            roomNumber: roomNumberInput.value.trim(),
            roomType: roomTypeInput.value.trim(),
            capacity: Number(capacityInput.value),
            pricePerNight: Number(priceInput.value),
            description: descriptionInput.value.trim(),
            available: availableInput.checked,
            imageUrls: []
        };
        if (imageUrl !== "") {
            roomData.imageUrls.push(imageUrl);
        }

        if (editRoomId) {
            await apiRequest("/rooms/" + editRoomId, "PUT", roomData);
            showToast("Room updated");
        } else {
            await apiRequest("/rooms", "POST", roomData);
            showToast("Room added");
        }

        closeModal("roomModal");
        loadRooms();
    } catch (error) {
        showToast(error.message, "error");
    }

    setButtonLoading(button, false);
});

document.getElementById("searchInput").addEventListener("input", showRooms);
document.getElementById("typeFilter").addEventListener("change", showRooms);
document.getElementById("availFilter").addEventListener("change", showRooms);
document.getElementById("addBtn").addEventListener("click", openAddRoom);

if (checkAdmin()) {
    loadAdminLayout("Rooms");
    loadRooms();
    if (window.location.search.includes("new=1")) {
        openAddRoom();
    }
}
