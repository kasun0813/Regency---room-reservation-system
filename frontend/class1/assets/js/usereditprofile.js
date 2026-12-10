const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");

let currentUser = null;

function showPanel(panelId, button) {
    const links = document.querySelectorAll(".side-link");
    for (let i = 0; i < links.length; i++) {
        links[i].classList.remove("active");
    }
    const panels = document.querySelectorAll(".edit-panel");
    for (let i = 0; i < panels.length; i++) {
        panels[i].classList.remove("active");
    }
    button.classList.add("active");
    document.getElementById(panelId).classList.add("active");
}

async function loadUser() {
    try {
        currentUser = await apiRequest("/users/me");
        firstNameInput.value = currentUser.firstName;
        lastNameInput.value = currentUser.lastName;
        emailInput.value = currentUser.email;
        phoneInput.value = currentUser.phone || "";
        document.getElementById("avatar").textContent = currentUser.firstName.charAt(0).toUpperCase();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function saveUser(data, button) {
    setButtonLoading(button, true, "Saving...");

    try {
        currentUser = await apiRequest("/users/me", "PUT", data);

        const savedUser = getUser();
        savedUser.firstName = currentUser.firstName;
        savedUser.lastName = currentUser.lastName;
        localStorage.setItem("user", JSON.stringify(savedUser));

        loadNavbar();
        document.getElementById("avatar").textContent = currentUser.firstName.charAt(0).toUpperCase();
        setButtonLoading(button, false);
        return true;
    } catch (error) {
        showToast(error.message, "error");
        setButtonLoading(button, false);
        return false;
    }
}

document.getElementById("profileForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(this);

    let isValid = true;
    if (firstNameInput.value.trim().length < 2) {
        showError(firstNameInput, "Enter your first name");
        isValid = false;
    }
    if (lastNameInput.value.trim().length < 2) {
        showError(lastNameInput, "Enter your last name");
        isValid = false;
    }
    if (phoneInput.value.trim() !== "" && phoneInput.value.trim().length < 9) {
        showError(phoneInput, "Enter a valid phone number");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    const saved = await saveUser({
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim(),
        phone: phoneInput.value.trim()
    }, document.getElementById("saveBtn"));

    if (saved) {
        showToast("Profile updated");
    }
});

document.getElementById("passwordForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(this);

    let isValid = true;
    if (passwordInput.value.length < 6) {
        showError(passwordInput, "Password must be at least 6 characters");
        isValid = false;
    }
    if (passwordInput.value !== confirmInput.value) {
        showError(confirmInput, "Passwords do not match");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    const saved = await saveUser({
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        phone: currentUser.phone,
        password: passwordInput.value
    }, document.getElementById("passBtn"));

    if (saved) {
        this.reset();
        showToast("Password changed");
    }
});

document.getElementById("showPass").addEventListener("change", function () {
    if (this.checked) {
        passwordInput.type = "text";
        confirmInput.type = "text";
    } else {
        passwordInput.type = "password";
        confirmInput.type = "password";
    }
});

if (checkLogin()) {
    loadUser();
}
