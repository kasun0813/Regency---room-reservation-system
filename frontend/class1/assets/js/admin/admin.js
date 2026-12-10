function checkAdmin() {
    const user = getUser();
    if (!getToken() || !user || user.role !== "ADMIN") {
        window.location.href = "../login.html";
        return false;
    }
    return true;
}

function loadAdminLayout(title) {
    const user = getUser();
    const pageName = window.location.pathname.split("/").pop();

    const links = [
        { page: "admindashboard.html", icon: "fa-gauge-high", text: "Dashboard" },
        { page: "adminrooms.html", icon: "fa-bed", text: "Rooms" },
        { page: "adminbookings.html", icon: "fa-calendar-check", text: "Bookings" },
        { page: "adminusers.html", icon: "fa-users", text: "Users" },
        { page: "adminbilling.html", icon: "fa-file-invoice-dollar", text: "Billing" },
        { page: "adminfeedback.html", icon: "fa-comments", text: "Feedback" }
    ];

    let linksHtml = "";
    for (let i = 0; i < links.length; i++) {
        let activeClass = "";
        if (links[i].page === pageName) {
            activeClass = "active";
        }
        linksHtml += `<a href="${links[i].page}" class="${activeClass}"><i class="fa-solid ${links[i].icon}"></i><span>${links[i].text}</span></a>`;
    }

    document.getElementById("sidebar").innerHTML = `
        <a href="admindashboard.html" class="admin-logo">THE <span>REGENCY</span><small>Admin Panel</small></a>
        <nav class="side-nav">${linksHtml}</nav>
        <div class="side-bottom">
            <a href="../home.html"><i class="fa-solid fa-globe"></i><span>View Website</span></a>
            <a href="#" onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i><span>Logout</span></a>
        </div>
    `;

    const todayText = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

    document.getElementById("topbar").innerHTML = `
        <div class="top-left">
            <button class="side-toggle" onclick="toggleSidebar()"><i class="fa-solid fa-bars"></i></button>
            <div>
                <h1>${title}</h1>
                <small>${todayText}</small>
            </div>
        </div>
        <div class="top-user">
            <span class="avatar">${cleanText(user.firstName.charAt(0))}</span>
            <div>
                <strong>${cleanText(user.firstName)} ${cleanText(user.lastName)}</strong>
                <small>Administrator</small>
            </div>
        </div>
    `;
}

function toggleSidebar() {
    document.body.classList.toggle("side-open");
}

function showTableMessage(tbodyId, columns, message) {
    document.getElementById(tbodyId).innerHTML = `<tr><td colspan="${columns}" class="table-empty">${message}</td></tr>`;
}
