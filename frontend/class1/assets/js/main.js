const SERVER_URL = "https://regency-room-reservation-system.onrender.com";
const API_URL = SERVER_URL + "/api";

const isAdminPage = window.location.pathname.includes("/admin/");
const ROOT_PATH = isAdminPage ? "../../" : "../";
const PAGES_PATH = isAdminPage ? "../" : "";

function getToken() {
    return localStorage.getItem("token");
}

function getUser() {
    const userText = localStorage.getItem("user");
    if (userText) {
        return JSON.parse(userText);
    }
    return null;
}

function saveLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data));
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = PAGES_PATH + "login.html";
}

function checkLogin() {
    if (!getToken()) {
        const pageName = window.location.pathname.split("/").pop();
        const backPage = encodeURIComponent(pageName + window.location.search);
        window.location.href = PAGES_PATH + "login.html?redirect=" + backPage;
        return false;
    }
    return true;
}

async function apiRequest(url, method, data) {
    const options = {
        method: method || "GET",
        headers: {}
    };

    const token = getToken();
    if (token) {
        options.headers["Authorization"] = "Bearer " + token;
    }

    if (data) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
    }

    let response;
    try {
        response = await fetch(API_URL + url, options);
    } catch (error) {
        throw new Error("Cannot connect to server. Is the backend running?");
    }

    const text = await response.text();
    let result = null;
    if (text) {
        try {
            result = JSON.parse(text);
        } catch (error) {
            result = text;
        }
    }

    if ((response.status === 401 || response.status === 403) && token && url !== "/users/login") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        showToast("Your session has expired. Please log in again.", "error");
        setTimeout(function () {
            window.location.href = PAGES_PATH + "login.html";
        }, 1500);
        throw new Error("Session expired");
    }

    if (!response.ok) {
        if (result && result.message) {
            throw new Error(result.message);
        }
        throw new Error("Something went wrong");
    }

    return result;
}

async function uploadImage(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(API_URL + "/upload", {
        method: "POST",
        headers: { "Authorization": "Bearer " + getToken() },
        body: formData
    });

    if (!response.ok) {
        throw new Error("Image upload failed");
    }

    const result = await response.json();
    return result.url;
}

function getRoomImage(room) {
    let url = "assets/images/10.jpg";
    if (room && room.imageUrls && room.imageUrls.length > 0) {
        url = room.imageUrls[0];
    }
    if (url.startsWith("http")) {
        return url;
    }
    if (url.startsWith("/uploads") || url.startsWith("uploads/")) {
        return SERVER_URL + "/" + url.replace(/^\//, "");
    }
    return ROOT_PATH + url;
}

function formatMoney(amount) {
    return "Rs. " + Math.round(amount || 0).toLocaleString();
}

function formatDate(dateText) {
    if (!dateText) {
        return "-";
    }
    const date = new Date(dateText);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function getNights(checkIn, checkOut) {
    if (!checkIn || !checkOut) {
        return 0;
    }
    const days = (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24);
    if (days < 0) {
        return 0;
    }
    return Math.round(days);
}

function getToday(addDays) {
    const date = new Date();
    date.setDate(date.getDate() + (addDays || 0));
    return date.toISOString().split("T")[0];
}

function cleanText(text) {
    if (text === null || text === undefined) {
        return "";
    }
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function makeStars(rating) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            html += '<i class="fa-solid fa-star"></i>';
        } else {
            html += '<i class="fa-regular fa-star"></i>';
        }
    }
    return html;
}

function makeBadge(status) {
    if (!status) {
        status = "PENDING";
    }
    const className = "badge badge-" + status.toLowerCase().replace("_", "-");
    return `<span class="${className}">${status.replace("_", " ")}</span>`;
}

function isValidEmail(email) {
    return email.includes("@") && email.includes(".") && email.length > 5;
}

function showToast(message, type) {
    let box = document.querySelector(".toast-box");
    if (!box) {
        box = document.createElement("div");
        box.className = "toast-box";
        document.body.appendChild(box);
    }

    let icon = "fa-circle-check";
    if (type === "error") {
        icon = "fa-circle-xmark";
    }

    const toast = document.createElement("div");
    toast.className = "toast toast-" + (type || "success");
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${cleanText(message)}</span>`;
    box.appendChild(toast);

    setTimeout(function () {
        toast.classList.add("show");
    }, 10);

    setTimeout(function () {
        toast.remove();
    }, 3500);
}

function openModal(id) {
    document.getElementById(id).classList.add("show");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

function showError(input, message) {
    input.classList.add("invalid");
    const group = input.closest(".form-group");
    const errorText = group.querySelector(".error-text");
    if (errorText) {
        errorText.textContent = message;
    }
}

function clearErrors(form) {
    const inputs = form.querySelectorAll(".invalid");
    for (let i = 0; i < inputs.length; i++) {
        inputs[i].classList.remove("invalid");
    }
    const texts = form.querySelectorAll(".error-text");
    for (let i = 0; i < texts.length; i++) {
        texts[i].textContent = "";
    }
}

function setButtonLoading(button, isLoading, text) {
    if (isLoading) {
        button.dataset.oldText = button.innerHTML;
        button.innerHTML = '<span class="spinner"></span> ' + text;
        button.disabled = true;
    } else {
        button.innerHTML = button.dataset.oldText;
        button.disabled = false;
    }
}

function toggleMenu() {
    document.querySelector(".navbar").classList.toggle("open");
}

function toggleUserMenu(event) {
    event.stopPropagation();
    document.querySelector(".user-menu").classList.toggle("open");
}

function loadNavbar() {
    const navbar = document.getElementById("navbar");
    if (!navbar) {
        return;
    }

    const pageName = window.location.pathname.split("/").pop();
    const links = [
        { page: "home.html", text: "Home" },
        { page: "viewrooms.html", text: "Rooms" },
        { page: "aboutus.html", text: "About Us" },
        { page: "contactus.html", text: "Contact" },
        { page: "FAQ.html", text: "FAQ" }
    ];

    let linksHtml = "";
    for (let i = 0; i < links.length; i++) {
        let activeClass = "";
        if (links[i].page === pageName) {
            activeClass = "active";
        }
        linksHtml += `<li><a href="${links[i].page}" class="${activeClass}">${links[i].text}</a></li>`;
    }

    const user = getUser();
    let rightHtml = `
        <a href="login.html" class="nav-login">Login</a>
        <a href="viewrooms.html" class="btn btn-gold btn-sm">Book Now</a>
    `;

    if (user) {
        let adminLink = "";
        if (user.role === "ADMIN") {
            adminLink = '<a href="admin/admindashboard.html"><i class="fa-solid fa-gauge"></i> Admin Dashboard</a>';
        }
        rightHtml = `
            <div class="user-menu">
                <button class="user-btn" onclick="toggleUserMenu(event)">
                    <span class="avatar">${cleanText(user.firstName.charAt(0))}</span>
                    <span>${cleanText(user.firstName)}</span>
                    <i class="fa-solid fa-chevron-down"></i>
                </button>
                <div class="user-dropdown">
                    ${adminLink}
                    <a href="userprofile.html"><i class="fa-regular fa-user"></i> My Profile</a>
                    <a href="userbookings.html"><i class="fa-regular fa-calendar-check"></i> My Bookings</a>
                    <a href="usereditprofile.html"><i class="fa-solid fa-gear"></i> Settings</a>
                    <a href="#" onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
                </div>
            </div>
        `;
    }

    navbar.innerHTML = `
        <nav class="navbar">
            <a href="home.html" class="logo">THE <span>REGENCY</span></a>
            <ul class="nav-links">${linksHtml}</ul>
            <div class="nav-actions">${rightHtml}</div>
            <button class="menu-toggle" onclick="toggleMenu()"><i class="fa-solid fa-bars"></i></button>
        </nav>
    `;
}

function loadFooter() {
    const footer = document.getElementById("footer");
    if (!footer) {
        return;
    }

    const year = new Date().getFullYear();

    footer.innerHTML = `
        <footer class="footer">
            <div class="footer-grid">
                <div>
                    <a href="home.html" class="logo">THE <span>REGENCY</span></a>
                    <p>A quiet escape by the ocean where warm Sri Lankan hospitality meets modern comfort.</p>
                    <div class="socials">
                        <a href="#"><i class="fa-brands fa-facebook-f"></i></a>
                        <a href="#"><i class="fa-brands fa-instagram"></i></a>
                        <a href="#"><i class="fa-brands fa-x-twitter"></i></a>
                        <a href="#"><i class="fa-brands fa-youtube"></i></a>
                    </div>
                </div>
                <div>
                    <h4>Explore</h4>
                    <a href="viewrooms.html">Rooms & Suites</a>
                    <a href="aboutus.html">About Us</a>
                    <a href="FAQ.html">FAQ</a>
                    <a href="contactus.html">Contact</a>
                </div>
                <div>
                    <h4>Contact</h4>
                    <p><i class="fa-solid fa-location-dot"></i> 21 Beach Road, Galle, Sri Lanka</p>
                    <p><i class="fa-solid fa-phone"></i> +94 91 222 3344</p>
                    <p><i class="fa-regular fa-envelope"></i> stay@theregency.lk</p>
                </div>
                <div>
                    <h4>Newsletter</h4>
                    <p>Get seasonal offers straight to your inbox.</p>
                    <form class="newsletter" onsubmit="subscribe(event)">
                        <input type="email" placeholder="Your email" required>
                        <button type="submit"><i class="fa-solid fa-paper-plane"></i></button>
                    </form>
                </div>
            </div>
            <div class="footer-bottom">&copy; ${year} The Regency. All rights reserved.</div>
        </footer>
    `;
}

function subscribe(event) {
    event.preventDefault();
    event.target.reset();
    showToast("Thanks for subscribing!");
}

document.addEventListener("click", function () {
    const menu = document.querySelector(".user-menu");
    if (menu) {
        menu.classList.remove("open");
    }
});

window.addEventListener("scroll", function () {
    const nav = document.querySelector(".navbar");
    if (nav) {
        if (window.scrollY > 40) {
            nav.classList.add("scrolled");
        } else {
            nav.classList.remove("scrolled");
        }
    }
});

loadNavbar();
loadFooter();
