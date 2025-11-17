// auth.js
const API_URL = "http://localhost:5000"; // backend

// On page load, update navbar & hero
document.addEventListener("DOMContentLoaded", updateAuthState);

async function updateAuthState() {
    await updateAuthButton();
    await updateHeroSection();
}

/* -------------------------------
   NAVBAR HANDLING
--------------------------------*/
async function updateAuthButton() {
    const authBtn = document.getElementById("authBtn");
    const profileLink = document.getElementById("profileLink");
    if (!authBtn) return;

    try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.ok) {
            // Logged in
            authBtn.textContent = "Logout";
            authBtn.onclick = logoutUser;
            authBtn.href = "#";

            if (profileLink) profileLink.style.display = "inline";

        } else {
            // Not logged in
            authBtn.textContent = "Login";
            authBtn.onclick = () => window.location.href = "login.html";
            authBtn.href = "login.html";

            if (profileLink) profileLink.style.display = "none";
        }
    } catch (err) {
        console.error("Error checking login state:", err);
    }
}

/* -------------------------------
   UPDATE HERO SECTION
--------------------------------*/
async function updateHeroSection() {
    const heroTitle = document.querySelector(".hero h1");
    const heroSubtitle = document.querySelector(".hero p");

    if (!heroTitle) return;

    try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
            method: "GET",
            credentials: "include"
        });

        if (res.ok) {
            const data = await res.json();
            const user = data.user;

            // Replace hero heading with user name
            heroTitle.textContent = `Welcome, ${user.name}!`;
            heroSubtitle.textContent = 
                "Manage your internship applications, track progress, and explore new opportunities.";
        } 
        else {
            // Default text for guests
            heroTitle.textContent = "Welcome to the BTL Internship Portal";
            heroSubtitle.textContent =
                "Your gateway to managing your internship applications, tracking progress, and connecting with opportunities—all in one platform.";
        }

    } catch (err) {
        console.error("Error updating hero section:", err);
    }
}

/* -------------------------------
   LOGOUT FUNCTION
--------------------------------*/
async function logoutUser() {
    try {
        const res = await fetch(`${API_URL}/api/auth/logout`, {
            method: "POST",
            credentials: "include"
        });

        if (res.ok) {
            alert("Logged out successfully");
            window.location.href = "index.html"; // Reload to reset hero text
        } else {
            const data = await res.json();
            alert(data.message || "Logout failed");
        }
    } catch (err) {
        console.error("Logout failed:", err);
        alert("Error logging out");
    }
}
