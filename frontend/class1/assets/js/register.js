const registerForm = document.getElementById("registerForm");
const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");
const termsBox = document.getElementById("terms");

function togglePassword(button) {
    const input = document.getElementById(button.dataset.target);
    if (input.type === "password") {
        input.type = "text";
        button.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
    } else {
        input.type = "password";
        button.innerHTML = '<i class="fa-regular fa-eye"></i>';
    }
}

const toggleButtons = document.querySelectorAll(".toggle-pass");
for (let i = 0; i < toggleButtons.length; i++) {
    toggleButtons[i].addEventListener("click", function () {
        togglePassword(this);
    });
}

passwordInput.addEventListener("input", function () {
    const password = passwordInput.value;
    const bar = document.getElementById("strengthBar");
    const text = document.getElementById("strengthText");

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (password !== password.toLowerCase()) score++;
    if (/[0-9]/.test(password)) score++;

    if (password.length === 0) {
        bar.style.width = "0%";
        text.textContent = "";
    } else if (score <= 1) {
        bar.style.width = "25%";
        bar.style.background = "#d64545";
        text.textContent = "Weak";
    } else if (score === 2) {
        bar.style.width = "50%";
        bar.style.background = "#e39b2d";
        text.textContent = "Okay";
    } else if (score === 3) {
        bar.style.width = "75%";
        bar.style.background = "#7dbb4a";
        text.textContent = "Strong";
    } else {
        bar.style.width = "100%";
        bar.style.background = "#2f9e6e";
        text.textContent = "Very strong";
    }
});

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(registerForm);

    let isValid = true;
    if (firstNameInput.value.trim().length < 2) {
        showError(firstNameInput, "Enter your first name");
        isValid = false;
    }
    if (lastNameInput.value.trim().length < 2) {
        showError(lastNameInput, "Enter your last name");
        isValid = false;
    }
    if (!isValidEmail(emailInput.value)) {
        showError(emailInput, "Enter a valid email");
        isValid = false;
    }
    if (passwordInput.value.length < 6) {
        showError(passwordInput, "Password must be at least 6 characters");
        isValid = false;
    }
    if (confirmInput.value !== passwordInput.value) {
        showError(confirmInput, "Passwords do not match");
        isValid = false;
    }
    if (!termsBox.checked) {
        showError(termsBox, "Please accept the terms");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    const button = document.getElementById("registerBtn");
    setButtonLoading(button, true, "Creating account...");

    try {
        await apiRequest("/users/register", "POST", {
            firstName: firstNameInput.value.trim(),
            lastName: lastNameInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value
        });

        const loginData = await apiRequest("/users/login", "POST", {
            email: emailInput.value.trim(),
            password: passwordInput.value
        });

        saveLogin(loginData);
        showToast("Account created. Welcome to The Regency!");

        setTimeout(function () {
            window.location.href = "home.html";
        }, 1000);
    } catch (error) {
        showToast(error.message, "error");
        setButtonLoading(button, false);
    }
});
