const faqs = [
    { category: "booking", question: "How do I book a room?", answer: "Go to the Rooms page, choose a room and click Book Now. Fill in your details, choose a payment method and confirm. You need an account to book." },
    { category: "booking", question: "Can I cancel my booking?", answer: "Yes. Open My Bookings and press Cancel on any pending or confirmed booking before the check-in date. Cancellation is free up to 48 hours before arrival." },
    { category: "booking", question: "Can I change my dates after booking?", answer: "Please contact our front desk with your booking number and we will update your dates if the room is free." },
    { category: "booking", question: "What are the check-in and check-out times?", answer: "Check-in starts at 2:00 PM and check-out is at 12:00 noon. Early check-in and late check-out depend on availability." },
    { category: "payment", question: "Which payment methods do you accept?", answer: "You can pay at the hotel, by card or by bank transfer. Card and bank payments can be a 30% advance or the full amount." },
    { category: "payment", question: "Are taxes included in the price?", answer: "Room prices are shown per night. A 10% service charge and tax is added and shown clearly before you confirm." },
    { category: "payment", question: "When will I get a refund?", answer: "Refunds for eligible cancellations are processed within 5 to 7 working days to your original payment method." },
    { category: "stay", question: "Is breakfast included?", answer: "Yes, a buffet breakfast is included for all guests and served from 7:00 AM to 10:30 AM." },
    { category: "stay", question: "Do you offer airport pickup?", answer: "Yes. Add it to your special requests while booking or contact us and we will arrange a car for you." },
    { category: "stay", question: "Is Wi-Fi free?", answer: "Free high-speed Wi-Fi is available in all rooms and public areas." },
    { category: "stay", question: "Are pets allowed?", answer: "Sorry, pets are not allowed, except for registered assistance animals." },
    { category: "account", question: "How do I update my profile?", answer: "Log in, open the menu at the top right and choose Settings. There you can update your name, phone and password." },
    { category: "account", question: "I forgot my password. What should I do?", answer: "Please contact the front desk and our team will help you reset your password after confirming your identity." }
];

let selectedCategory = "all";

function showFaqs() {
    const searchText = document.getElementById("faqSearch").value.toLowerCase();
    let html = "";

    for (let i = 0; i < faqs.length; i++) {
        const faq = faqs[i];
        const text = (faq.question + " " + faq.answer).toLowerCase();

        if (selectedCategory !== "all" && faq.category !== selectedCategory) {
            continue;
        }
        if (!text.includes(searchText)) {
            continue;
        }

        html += `
            <div class="faq-item">
                <button class="faq-question" onclick="toggleFaq(this)">
                    <span>${faq.question}</span>
                    <i class="fa-solid fa-plus"></i>
                </button>
                <div class="faq-answer"><p>${faq.answer}</p></div>
            </div>
        `;
    }

    if (html === "") {
        html = '<div class="empty"><i class="fa-regular fa-circle-question"></i><p>No questions found. Try another word.</p></div>';
    }
    document.getElementById("faqList").innerHTML = html;
}

function toggleFaq(button) {
    const item = button.parentElement;
    const answer = item.querySelector(".faq-answer");
    const isOpen = item.classList.contains("open");

    const allItems = document.querySelectorAll(".faq-item");
    for (let i = 0; i < allItems.length; i++) {
        allItems[i].classList.remove("open");
        allItems[i].querySelector(".faq-answer").style.maxHeight = null;
    }

    if (!isOpen) {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
    }
}

function selectCategory(category, button) {
    selectedCategory = category;
    const buttons = document.querySelectorAll("#faqCats .cat");
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.remove("active");
    }
    button.classList.add("active");
    showFaqs();
}

document.getElementById("faqSearch").addEventListener("input", showFaqs);

showFaqs();
