const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
let currentSlide = 0;
let sliderTimer = null;

function goToSlide(index) {
    if (index < 0) {
        index = slides.length - 1;
    }
    if (index >= slides.length) {
        index = 0;
    }

    slides[currentSlide].classList.remove("active");
    dots[currentSlide].classList.remove("active");

    currentSlide = index;

    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
    document.getElementById("slideNumber").textContent = "0" + (currentSlide + 1);

    restartTimer();
}

function changeSlide(step) {
    goToSlide(currentSlide + step);
}

function restartTimer() {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(function () {
        changeSlide(1);
    }, 5000);
}

restartTimer();

const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");

checkInInput.min = getToday(0);
checkInInput.value = getToday(0);
checkOutInput.min = getToday(1);
checkOutInput.value = getToday(1);

checkInInput.addEventListener("change", function () {
    if (checkOutInput.value <= checkInInput.value) {
        const nextDay = new Date(checkInInput.value);
        nextDay.setDate(nextDay.getDate() + 1);
        checkOutInput.value = nextDay.toISOString().split("T")[0];
    }
    checkOutInput.min = checkInInput.value;
});

document.getElementById("searchForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const guests = document.getElementById("guests").value;
    window.location.href = "viewrooms.html?checkIn=" + checkInInput.value + "&checkOut=" + checkOutInput.value + "&guests=" + guests;
});

async function loadFeaturedRooms() {
    const box = document.getElementById("featuredRooms");

    try {
        const rooms = await apiRequest("/rooms");
        let html = "";
        let count = 0;

        for (let i = 0; i < rooms.length; i++) {
            const room = rooms[i];
            if (room.available && count < 3) {
                count++;
                html += `
                    <div class="room-card">
                        <div class="room-img">
                            <img src="${getRoomImage(room)}" alt="Room">
                            <span class="room-price">${formatMoney(room.pricePerNight)} <small>/ night</small></span>
                        </div>
                        <div class="room-body">
                            <h3>${cleanText(room.roomType)} Room</h3>
                            <div class="room-meta">
                                <span><i class="fa-solid fa-door-open"></i>No. ${cleanText(room.roomNumber)}</span>
                                <span><i class="fa-solid fa-user-group"></i>${room.capacity} Guests</span>
                            </div>
                            <p>${cleanText(room.description)}</p>
                            <a href="booking.html?id=${room.id}" class="btn btn-sm">Book Now <i class="fa-solid fa-arrow-right"></i></a>
                        </div>
                    </div>
                `;
            }
        }

        if (count === 0) {
            html = '<div class="empty"><i class="fa-solid fa-bed"></i><p>No rooms available right now.</p></div>';
        }
        box.innerHTML = html;
    } catch (error) {
        box.innerHTML = `<div class="empty"><i class="fa-solid fa-plug-circle-xmark"></i><p>${cleanText(error.message)}</p></div>`;
    }
}

async function loadReviews() {
    let reviews = [];

    try {
        const feedbacks = await apiRequest("/feedbacks");
        for (let i = 0; i < feedbacks.length; i++) {
            if (feedbacks[i].rating >= 4 && feedbacks[i].category !== "Contact" && reviews.length < 3) {
                reviews.push(feedbacks[i]);
            }
        }
    } catch (error) {
        reviews = [];
    }

    const sampleReviews = [
        { userName: "Anna Fernando", category: "Stay", rating: 5, message: "The ocean view from our room was breathtaking and the staff made us feel at home." },
        { userName: "James Miller", category: "Dining", rating: 5, message: "Best seafood dinner we had in Sri Lanka. The pool area is simply beautiful." },
        { userName: "Priya Raman", category: "Service", rating: 4, message: "Clean rooms, friendly team and a very relaxing spa. We will definitely return." }
    ];

    let sampleIndex = 0;
    while (reviews.length < 3) {
        reviews.push(sampleReviews[sampleIndex]);
        sampleIndex++;
    }

    let html = "";
    for (let i = 0; i < reviews.length; i++) {
        const review = reviews[i];
        html += `
            <div class="review-card">
                <div class="quote-icon"><i class="fa-solid fa-quote-left"></i></div>
                <p>${cleanText(review.message)}</p>
                <div class="review-person">
                    <span class="avatar">${cleanText(review.userName.charAt(0))}</span>
                    <div>
                        <strong>${cleanText(review.userName)}</strong>
                        <div class="stars">${makeStars(review.rating)}</div>
                    </div>
                </div>
            </div>
        `;
    }
    document.getElementById("reviewList").innerHTML = html;
}

let countersStarted = false;

function startCounters() {
    const statsBand = document.querySelector(".stats-band");
    const position = statsBand.getBoundingClientRect().top;

    if (countersStarted || position > window.innerHeight) {
        return;
    }
    countersStarted = true;

    const counters = document.querySelectorAll(".counter");
    for (let i = 0; i < counters.length; i++) {
        countUp(counters[i]);
    }
}

function countUp(element) {
    const target = Number(element.dataset.target);
    let value = 0;
    const step = Math.ceil(target / 60);

    const timer = setInterval(function () {
        value = value + step;
        if (value >= target) {
            value = target;
            clearInterval(timer);
        }
        element.textContent = value.toLocaleString();
    }, 25);
}

window.addEventListener("scroll", startCounters);

loadFeaturedRooms();
loadReviews();
startCounters();
