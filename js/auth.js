
// ======================================
// QUIZMASTER - AUTHENTICATION SYSTEM
// ======================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginSection = document.getElementById("login-form");
const registerSection = document.getElementById("register-form");

const authMessage = document.getElementById("auth-message");

const showRegisterButton = document.getElementById("show-register");
const showLoginButton = document.getElementById("show-login");

// Show authentication messages
function showAuthMessage(message, color = "#ff647c") {
    authMessage.textContent = message;
    authMessage.style.color = color;
}

// Clear authentication messages
function clearAuthMessage() {
    authMessage.textContent = "";
}

// Switch to registration
showRegisterButton.addEventListener("click", function () {
    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");

    clearAuthMessage();
});

// Switch to login
showLoginButton.addEventListener("click", function () {
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    clearAuthMessage();
});

// ======================================
// USER REGISTRATION
// ======================================

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document
        .getElementById("registerUsername")
        .value.trim();

    const password = document
        .getElementById("registerPassword")
        .value;

    const confirmPassword = document
        .getElementById("confirmPassword")
        .value;

    if (!username || !password || !confirmPassword) {
        showAuthMessage("Please fill in all fields.");
        return;
    }

    if (username.length < 3) {
        showAuthMessage("Username must contain at least 3 characters.");
        return;
    }

    if (password.length < 4) {
        showAuthMessage("Password must contain at least 4 characters.");
        return;
    }

    if (password !== confirmPassword) {
        showAuthMessage("Passwords do not match.");
        return;
    }

    // Get existing users
    const users = JSON.parse(
        localStorage.getItem("quizUsers") || "[]"
    );

    // Check duplicate usernames
    const existingUser = users.find(function (user) {
        return user.username.toLowerCase() === username.toLowerCase();
    });

    if (existingUser) {
        showAuthMessage("This username is already registered.");
        return;
    }

    // Create new account
    const newUser = {
        username: username,
        password: password
    };

    users.push(newUser);

    localStorage.setItem("quizUsers", JSON.stringify(users));

    // Clear registration form
    registerForm.reset();

    showAuthMessage(
        "Account created successfully! Please log in.",
        "#36d399"
    );

    // Switch to login
    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    document.getElementById("loginUsername").value = username;
});

// ======================================
// USER LOGIN
// ======================================

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document
        .getElementById("loginUsername")
        .value.trim();

    const password = document
        .getElementById("loginPassword")
        .value;

    if (!username || !password) {
        showAuthMessage("Please enter your username and password.");
        return;
    }

    // Get registered users
    const users = JSON.parse(
        localStorage.getItem("quizUsers") || "[]"
    );

    // Find matching user
    const user = users.find(function (registeredUser) {
        return (
            registeredUser.username.toLowerCase() === username.toLowerCase() &&
            registeredUser.password === password
        );
    });

    if (!user) {
        showAuthMessage("Invalid username or password.");
        return;
    }

    // Save current logged-in user
    localStorage.setItem("quizCurrentUser", user.username);

    loginForm.reset();
    clearAuthMessage();

    // Open dashboard
    showDashboard();
});
