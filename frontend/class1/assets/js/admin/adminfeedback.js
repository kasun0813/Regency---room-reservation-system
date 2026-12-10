let feedbacks = [];

function showSummary() {
    let total = 0;
    let reviewCount = 0;
    let contactCount = 0;
    const starCounts = [0, 0, 0, 0, 0, 0];

    for (let i = 0; i < feedbacks.length; i++) {
        const item = feedbacks[i];
        if (item.category === "Contact") {
            contactCount++;
        } else if (item.rating > 0) {
            total += item.rating;
            reviewCount++;
            starCounts[item.rating]++;
        }
    }

    let average = 0;
    if (reviewCount > 0) {
        average = total / reviewCount;
    }

    document.getElementById("avgRating").textContent = average.toFixed(1);
    document.getElementById("avgStars").innerHTML = makeStars(Math.round(average));
    document.getElementById("reviewTotal").textContent = reviewCount + " reviews";
    document.getElementById("contactCount").textContent = contactCount;

    let html = "";
    for (let star = 5; star >= 1; star--) {
        let width = 0;
        if (reviewCount > 0) {
            width = (starCounts[star] / reviewCount) * 100;
        }
        html += `
            <div class="break-row">
                <span>${star} <i class="fa-solid fa-star"></i></span>
                <div class="break-track"><div class="break-fill" style="width: ${width}%"></div></div>
                <span>${starCounts[star]}</span>
            </div>
        `;
    }
    document.getElementById("breakdown").innerHTML = html;
}

function showFeedback() {
    const searchText = document.getElementById("searchInput").value.toLowerCase();
    const typeFilter = document.getElementById("typeFilter").value;
    const ratingFilter = Number(document.getElementById("ratingFilter").value);
    let html = "";

    for (let i = 0; i < feedbacks.length; i++) {
        const item = feedbacks[i];
        const isContact = item.category === "Contact";
        const text = (item.userName + " " + item.email + " " + item.message).toLowerCase();

        if (!text.includes(searchText)) continue;
        if (typeFilter === "review" && isContact) continue;
        if (typeFilter === "contact" && !isContact) continue;
        if (ratingFilter > 0 && item.rating !== ratingFilter) continue;

        let cardClass = "fb-card";
        let typeHtml = `<span class="gold-stars">${makeStars(item.rating)}</span> <span class="badge">${cleanText(item.category)}</span>`;
        if (isContact) {
            cardClass = "fb-card contact";
            typeHtml = '<span class="badge badge-checked-in">CONTACT</span>';
        }

        html += `
            <div class="${cardClass}">
                <div class="fb-head">
                    <span class="avatar">${cleanText(item.userName.charAt(0))}</span>
                    <div>
                        <strong>${cleanText(item.userName)}</strong>
                        <small>${cleanText(item.email)}</small>
                    </div>
                </div>
                <p>${cleanText(item.message)}</p>
                <div class="fb-foot">
                    <div>
                        ${typeHtml}
                        <small class="fb-date">${formatDate(item.createdAt)}</small>
                    </div>
                    <div class="actions">
                        <a class="icon-btn" title="Reply" href="mailto:${cleanText(item.email)}"><i class="fa-solid fa-reply"></i></a>
                        <button class="icon-btn danger" title="Delete" onclick="deleteFeedback(${item.id})"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            </div>
        `;
    }

    if (html === "") {
        html = '<div class="empty"><i class="fa-regular fa-comments"></i><p>No feedback found.</p></div>';
    }
    document.getElementById("feedbackGrid").innerHTML = html;
}

async function loadFeedback() {
    try {
        feedbacks = await apiRequest("/feedbacks");
        showSummary();
        showFeedback();
    } catch (error) {
        showToast(error.message, "error");
    }
}

async function deleteFeedback(feedbackId) {
    if (!confirm("Delete this feedback? This cannot be undone.")) {
        return;
    }

    try {
        await apiRequest("/feedbacks/" + feedbackId, "DELETE");
        showToast("Feedback deleted");
        loadFeedback();
    } catch (error) {
        showToast(error.message, "error");
    }
}

document.getElementById("searchInput").addEventListener("input", showFeedback);
document.getElementById("typeFilter").addEventListener("change", showFeedback);
document.getElementById("ratingFilter").addEventListener("change", showFeedback);

if (checkAdmin()) {
    loadAdminLayout("Guest Feedback");
    document.getElementById("feedbackGrid").innerHTML = '<div class="loader">Loading feedback...</div>';
    loadFeedback();
}
