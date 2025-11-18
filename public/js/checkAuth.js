// js/checkAuth.js

// Check if user is logged in by calling a protected route
async function checkAuth() {
  try {
    const res = await fetch("http://localhost:5000/api/users/profile", {
      credentials: "include", // send HttpOnly cookies
    });

    if (!res.ok) {
      // Not logged in → redirect to login
      window.location.href = "login.html";
      return null;
    }

    const data = await res.json();
    return data.user; // returns {id, name, email, role}
  } catch (err) {
    console.error("Auth check failed:", err);
    window.location.href = "login.html";
    return null;
  }
}

// Logout function
async function logout() {
  try {
    const res = await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include"
    });
    const data = await res.json();
    localStorage.removeItem("user");
    window.location.href = "login.html";
  } catch (err) {
    console.error("Logout failed:", err);
    alert("Something went wrong during logout");
  }
}

// Attach logout button
function initLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  }
}
