const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const subjectInput = document.getElementById("subject");
const messageInput = document.getElementById("message");

const loggedUser = getUser();
if (loggedUser) {
    nameInput.value = loggedUser.firstName + " " + loggedUser.lastName;
    emailInput.value = loggedUser.email;
}

messageInput.addEventListener("input", function () {
    document.getElementById("charCount").textContent = messageInput.value.length;
});

contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(contactForm);

    let isValid = true;
    if (nameInput.value.trim().length < 2) {
        showError(nameInput, "Please enter your name");
        isValid = false;
    }
    if (!isValidEmail(emailInput.value)) {
        showError(emailInput, "Please enter a valid email");
        isValid = false;
    }
    if (messageInput.value.trim().length < 10) {
        showError(messageInput, "Message should be at least 10 characters");
        isValid = false;
    }
    if (!isValid) {
        return;
    }

    let userId = null;
    if (loggedUser) {
        userId = loggedUser.id;
    }

    const button = document.getElementById("sendBtn");
    setButtonLoading(button, true, "Sending...");

    try {
        await apiRequest("/feedbacks", "POST", {
            userId: userId,
            userName: nameInput.value.trim(),
            email: emailInput.value.trim(),
            category: "Contact",
            message: subjectInput.value + ": " + messageInput.value.trim(),
            rating: 0
        });
        contactForm.reset();
        document.getElementById("charCount").textContent = "0";
        showToast("Message sent! We will get back to you soon.");
    } catch (error) {
        showToast(error.message, "error");
    }

    setButtonLoading(button, false);
});
