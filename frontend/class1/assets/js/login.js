const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberBox = document.getElementById("remember");

if (getToken()) {
    const user = getUser();
    if (user.role === "ADMIN") {
        window.location.href = "admin/admindashboard.html";
    } else {
        window.location.href = "home.html";
    }
}

const savedEmail = localStorage.getItem("rememberEmail");
if (savedEmail) {
    emailInput.value = savedEmail;
    rememberBox.checked = true;
}

function getRedirectPage() {
    const redirect = new URLSearchParams(window.location.search).get("redirect");
    if (redirect && !redirect.includes("http") && !redirect.includes("//")) {
        return redirect;
    }
    return "home.html";
}

document.querySelector(".toggle-pass").addEventListener("click", function () {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        this.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
    } else {
        passwordInput.type = "password";
        this.innerHTML = '<i class="fa-regular fa-eye"></i>';
    }
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(loginForm);

    let isValid = true;
    if (!isValidEmail(emailInput.value)) {
        showError(emailInput, "Please enter a valid email");
        isValid = false;
    }
    if (passwordInput.value === "") {
        showError(passwordInput, "Please enter your password");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    const button = document.getElementById("loginBtn");
    setButtonLoading(button, true, "Signing in...");

    try {
        const data = await apiRequest("/users/login", "POST", {
            email: emailInput.value.trim(),
            password: passwordInput.value
        });

        saveLogin(data);

        if (rememberBox.checked) {
            localStorage.setItem("rememberEmail", emailInput.value.trim());
        } else {
            localStorage.removeItem("rememberEmail");
        }

        showToast("Welcome back, " + data.firstName + "!");

        setTimeout(function () {
            if (data.role === "ADMIN") {
                window.location.href = "admin/admindashboard.html";
            } else {
                window.location.href = getRedirectPage();
            }
        }, 800);
    } catch (error) {
        showToast(error.message, "error");
        setButtonLoading(button, false);
    }
});
