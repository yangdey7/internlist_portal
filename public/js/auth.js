const API_URL = "http://localhost:5000"; // backend port

// On load, check login state
document.addEventListener("DOMContentLoaded", () => {
    updateAuthButton();
});

// Redirect to login page
function goToLogin() {
    window.location.href = "login.html";
}

// Update navbar button based on token
function updateAuthButton() {
    const authBtn = document.getElementById("authBtn");
    const token = localStorage.getItem("token");

    if (!authBtn) return;

    if (token) {
        authBtn.textContent = "Logout";
        authBtn.onclick = logoutUser;
    } else {
        authBtn.textContent = "Login";
        authBtn.onclick = goToLogin;
    }
}

// Logout function
async function logoutUser() {
    try {
        const token = localStorage.getItem("token");
        if (!token) {
            console.log("No token, user already logged out.");
            window.location.href = "login.html";
            return;
        }

        await fetch(`${API_URL}/logout`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        // Remove token from browser
        localStorage.removeItem("token");

        // Update button UI
        updateAuthButton();

        // Redirect to home page
        window.location.href = "index.html";
        
    } catch (error) {
        console.error("Logout failed:", error);
    }
}

