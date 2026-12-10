const galleryImages = document.querySelectorAll("#gallery img");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
let currentImage = 0;

function showImage(index) {
    if (index < 0) {
        index = galleryImages.length - 1;
    }
    if (index >= galleryImages.length) {
        index = 0;
    }
    currentImage = index;
    lightboxImg.src = galleryImages[index].src;
}

function openLightbox(index) {
    showImage(index);
    lightbox.classList.add("show");
}

function closeLightbox() {
    lightbox.classList.remove("show");
}

for (let i = 0; i < galleryImages.length; i++) {
    galleryImages[i].addEventListener("click", function () {
        openLightbox(i);
    });
}

document.querySelector(".lb-close").addEventListener("click", closeLightbox);

document.querySelector(".lb-prev").addEventListener("click", function () {
    showImage(currentImage - 1);
});

document.querySelector(".lb-next").addEventListener("click", function () {
    showImage(currentImage + 1);
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeLightbox();
    }
});

function countUp(element) {
    const target = Number(element.dataset.count);
    let value = 0;
    const step = Math.ceil(target / 50);

    const timer = setInterval(function () {
        value = value + step;
        if (value >= target) {
            value = target;
            clearInterval(timer);
        }
        element.textContent = value.toLocaleString();
    }, 30);
}

const numbers = document.querySelectorAll("[data-count]");
for (let i = 0; i < numbers.length; i++) {
    countUp(numbers[i]);
}
