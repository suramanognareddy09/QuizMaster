
// ==========================================
// QUIZMASTER - MAIN APPLICATION
// ==========================================


// ==========================================
// QUIZ CATEGORIES
// ==========================================

const quizCategories = {
    "general-knowledge": {
        name: "General Knowledge",
        icon: "🌍",
        description: "Explore the world and test what you know."
    },

    "programming": {
        name: "Programming",
        icon: "💻",
        description: "Test your coding and computer knowledge."
    },

    "mathematics": {
        name: "Mathematics",
        icon: "📐",
        description: "Challenge your mathematical skills."
    },

    "logical-reasoning": {
        name: "Logical Reasoning",
        icon: "🧠",
        description: "Improve your thinking and problem-solving."
    },

    "number-guessing": {
        name: "Number Guessing",
        icon: "🔢",
        description: "Challenge your number skills."
    }
};


// ==========================================
// PAGE NAVIGATION
// ==========================================

function hideAllPages() {
    document.getElementById("dashboard-page").classList.add("hidden");
    document.getElementById("category-page").classList.add("hidden");
    document.getElementById("quiz-section").classList.add("hidden");
    document.getElementById("results-section").classList.add("hidden");
}

function showDashboard() {
    const username = localStorage.getItem("quizCurrentUser");

    if (!username) {
        showAuthPage();
        return;
    }

    document.getElementById("auth-section").classList.add("hidden");
    document.getElementById("main-app").classList.remove("hidden");

    hideAllPages();

    document.getElementById("dashboard-page").classList.remove("hidden");

    document.getElementById("welcome-heading").textContent =
        `Welcome back, ${username}!`;

    document.getElementById("sidebar-username").textContent = username;

    document.getElementById("profile-panel").classList.add("hidden");

    updateActiveNavigation("dashboard");
}


// ==========================================
// AUTHENTICATION PAGE
// ==========================================

function showAuthPage() {
    document.getElementById("main-app").classList.add("hidden");
    document.getElementById("auth-section").classList.remove("hidden");
}


// ==========================================
// ACTIVE SIDEBAR NAVIGATION
// ==========================================

function updateActiveNavigation(category) {
    document.querySelectorAll(".sidebar-nav button").forEach(button => {
        button.classList.remove("active");
    });

    const activeButton = document.querySelector(
        `.sidebar-nav button[data-category="${category}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }

    if (category === "dashboard") {
        const dashboardButton = document.querySelector(
            '[data-page="dashboard"]'
        );

        if (dashboardButton) {
            dashboardButton.classList.add("active");
        }
    }
}


// ==========================================
// CATEGORY PAGE
// ==========================================

function showCategoryPage(category) {
    if (!quizCategories[category]) {
        return;
    }

    currentCategory = category;

    hideAllPages();

    document.getElementById("category-page").classList.remove("hidden");

    document.getElementById("category-title").textContent =
        quizCategories[category].name;

    document.getElementById("profile-panel").classList.add("hidden");

    updateActiveNavigation(category);

    displayCategoryHistory(category);
}


// ==========================================
// CATEGORY HISTORY
// ==========================================

function displayCategoryHistory(category) {
    const historyContainer = document.getElementById("category-history");

    const history = getUserQuizHistory().filter(
        result => result.category === category
    );

    if (history.length === 0) {
        historyContainer.innerHTML = `
            <p class="empty-history">
                No quiz attempts yet. Complete your first quiz to see your history!
            </p>
        `;

        return;
    }

    historyContainer.innerHTML = `
        <h3>Your ${quizCategories[category].name} History</h3>

        ${history.slice().reverse().map(result => `
            <div class="history-item">
                <div>
                    <strong>${escapeHTML(result.level.toUpperCase())}</strong>
                    <p>${formatDate(result.date)}</p>
                </div>

                <div class="history-score">
                    <strong>${result.score}/150</strong>
                    <small>${result.correctAnswers}/15 correct</small>
                </div>
            </div>
        `).join("")}
    `;
}


// ==========================================
// PROFILE PANEL
// ==========================================

function toggleProfile() {
    const panel = document.getElementById("profile-panel");

    if (panel.classList.contains("hidden")) {
        updateProfile();
        panel.classList.remove("hidden");
    } else {
        panel.classList.add("hidden");
    }
}

function updateProfile() {
    const username = localStorage.getItem("quizCurrentUser");
    const history = getUserQuizHistory();

    document.getElementById("profile-username").textContent =
        username || "User";

    document.getElementById("profile-attempts").textContent =
        history.length;

    const average = history.length > 0
        ? Math.round(
            history.reduce((total, item) => total + item.score, 0) /
            history.length
        )
        : 0;

    document.getElementById("profile-average").textContent =
        `${average}/150`;

    const historyContainer = document.getElementById("profile-history");

    if (history.length === 0) {
        historyContainer.innerHTML = `
            <p class="empty-history">You haven't completed any quizzes yet.</p>
        `;

        return;
    }

    historyContainer.innerHTML = history.slice().reverse().map(result => {
        const categoryName =
            quizCategories[result.category]?.name || result.category;

        return `
            <div class="history-item">
                <div>
                    <strong>${escapeHTML(categoryName)}</strong>
                    <p>${escapeHTML(result.level.toUpperCase())} · ${formatDate(result.date)}</p>
                </div>

                <div class="history-score">
                    <strong>${result.score}/150</strong>
                    <small>${result.correctAnswers}/15 correct</small>
                </div>
            </div>
        `;
    }).join("");
}


// ==========================================
// LOGOUT
// ==========================================

function logout() {
    const shouldLogout = confirm("Are you sure you want to log out?");

    if (!shouldLogout) {
        return;
    }

    localStorage.removeItem("quizCurrentUser");

    document.getElementById("profile-panel").classList.add("hidden");

    showAuthPage();

    document.getElementById("loginForm").reset();
    document.getElementById("registerForm").reset();
}


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// ==========================================
// DASHBOARD CATEGORY CARDS
// ==========================================

document.querySelectorAll(".category-start").forEach(button => {
    button.addEventListener("click", () => {
        const category = button.dataset.category;
        showCategoryPage(category);
    });
});


// ==========================================
// SIDEBAR CATEGORY NAVIGATION
// ==========================================

document.querySelectorAll(".sidebar-nav [data-category]").forEach(button => {
    button.addEventListener("click", () => {
        const category = button.dataset.category;

        if (category === "dashboard") {
            showDashboard();
        } else {
            showCategoryPage(category);
        }
    });
});


// ==========================================
// DASHBOARD NAVIGATION
// ==========================================

const dashboardButton = document.querySelector(
    '[data-page="dashboard"]'
);

if (dashboardButton) {
    dashboardButton.addEventListener("click", showDashboard);
}


// ==========================================
// DIFFICULTY LEVEL BUTTONS
// ==========================================

document.querySelectorAll(".level-start").forEach(button => {
    button.addEventListener("click", () => {
        const level = button.dataset.level;

        if (currentCategory && level) {
            startQuiz(currentCategory, level);
        }
    });
});


// ==========================================
// BACK TO DASHBOARD
// ==========================================

document.getElementById("back-dashboard").addEventListener("click", () => {
    showDashboard();
});

document.getElementById("result-dashboard").addEventListener("click", () => {
    showDashboard();
});


// ==========================================
// PROFILE BUTTONS
// ==========================================

document.getElementById("profile-button").addEventListener("click", toggleProfile);

document.getElementById("close-profile").addEventListener("click", () => {
    document.getElementById("profile-panel").classList.add("hidden");
});


// ==========================================
// LOGOUT BUTTON
// ==========================================

document.getElementById("logout-button").addEventListener("click", logout);


// ==========================================
// APPLICATION STARTUP
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    const username = localStorage.getItem("quizCurrentUser");

    if (username) {
        showDashboard();
    } else {
        showAuthPage();
    }
});
