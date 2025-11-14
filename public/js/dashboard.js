const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));
document.getElementById("userName").textContent = user?.name || "";

if (!token || user.role !== "admin") {
  window.location.href = "login.html";
}

async function loadUsers() {
  const res = await fetch("http://localhost:5000/api/admin/users", {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();

  if (!res.ok) {
    alert("Failed to load users");
    return;
  }

  const tbody = document.querySelector("#userTable tbody");
  tbody.innerHTML = "";

  data.users.forEach((u) => {
    tbody.innerHTML += `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td><button onclick="deleteUser('${u._id}')">Delete</button></td>
      </tr>
    `;
  });
}

async function deleteUser(id) {
  if (!confirm("Delete this user?")) return;

  const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.ok) loadUsers();
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "login.html";
});

loadUsers();
