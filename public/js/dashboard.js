// js/dashboard.js

document.addEventListener("DOMContentLoaded", async () => {
  // Check authentication
  const user = await checkAuth();
  if (!user) return; // redirect handled in checkAuth

  // Only allow admin role
  if (user.role !== "admin") {
    alert("Access denied");
    window.location.href = "login.html";
    return;
  }

  initLogout(); // attach logout button

  // Load users table
  loadUsers();
});

async function checkAuth() {
  try {
    const res = await fetch("http://localhost:5000/api/users/profile", {
      credentials: "include" // send HttpOnly cookies
    });

    if (!res.ok) {
      window.location.href = "login.html";
      return null;
    }

    const data = await res.json();
    return data.user;
  } catch (err) {
    console.error("Auth check failed:", err);
    window.location.href = "login.html";
    return null;
  }
}

function initLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  }
}

async function logout() {
  try {
    const res = await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include"
    });
    window.location.href = "login.html";
  } catch (err) {
    console.error("Logout failed:", err);
    alert("Something went wrong during logout");
  }
}

async function loadUsers() {
  try {
    const res = await fetch("http://localhost:5000/api/admin/getAllUser", {
      credentials: "include"
    });

    if (!res.ok) {
      console.error("Failed to fetch users:", res.status);
      return;
    }

    const data = await res.json();
    populateUserTable(data);
  } catch (error) {
    console.error("Error fetching users:", error);
  }
}

function populateUserTable(users) {
  const tableBody = document.querySelector("#recentUsersTable tbody");
  tableBody.innerHTML = "";

  users.forEach(user => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${formatDate(user.createdAt)}</td>
      <td>
        <button class="delete-btn" data-id="${user._id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  attachDeleteEvents();
}

function attachDeleteEvents() {
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const userId = e.target.dataset.id;
      const row = e.target.closest("tr");
      deleteUser(userId, row);
    });
  });
}

async function deleteUser(id, rowElement) {
  if (!confirm("Are you sure you want to delete this user?")) return;

  try {
    const res = await fetch(`http://localhost:5000/api/users/${id}`, {
      method: "DELETE",
      credentials: "include"
    });

    if (res.ok) {
      rowElement.remove();
      alert("User deleted successfully");
    } else {
      const data = await res.json();
      alert(data.message || "Failed to delete user");
    }
  } catch (err) {
    console.error("Delete error:", err);
    alert("Error deleting user");
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
