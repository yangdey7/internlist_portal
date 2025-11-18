const API_BASE = "http://localhost:5000/api/users";

// DOM elements
const userNameEl = document.getElementById("user-name");
const userEmailEl = document.getElementById("user-email");
const userRoleEl = document.getElementById("user-role");
const applicationsTableBody = document.querySelector("#applications-table tbody");

async function fetchProfile() {
    try {
        const res = await fetch(`${API_BASE}/profile`, {
            credentials: "include"   // 👈 sends the cookies!!!
        });

        if (res.status === 401) {
            alert("Session expired. Please login again.");
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();
        console.log("PROFILE RESPONSE:", data);

        // If backend does NOT include { success: true }
        if (!data.user) {
            alert("Failed to load profile");
            return;
        }

        // Display user info
        userNameEl.textContent = data.user.name;
        userEmailEl.textContent = data.user.email;
        userRoleEl.textContent = data.user.role;

        // Display applications
        applicationsTableBody.innerHTML = "";
        data.applications.forEach(app => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${app.internship?.title || "Untitled"}</td>
                <td>${app.status}</td>
                <td>
                    <a href="http://localhost:5000${app.resumeUrl}" target="_blank">
                        View Resume
                    </a>
                </td>
            `;

            applicationsTableBody.appendChild(row);
        });

    } catch (error) {
        console.error(error);
        alert("Error fetching profile");
    }
}

window.addEventListener("DOMContentLoaded", fetchProfile);
