const modal = document.getElementById("studentModal");
const openAddBtn = document.getElementById("openAddModal");
const closeModal = document.getElementById("closeModal");
const form = document.getElementById("studentForm");
const tableBody = document.getElementById("studentTableBody");

let editMode = false;

// ------------------------
// Open Modal
// ------------------------
openAddBtn?.addEventListener("click", () => {
  editMode = false;
  document.getElementById("modalTitle").innerText = "Add Student";
  form.reset();
  modal.style.display = "flex";
});

// ------------------------
// Close Modal
// ------------------------
closeModal?.addEventListener("click", () => modal.style.display = "none");
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

// ------------------------
// Load Students
// ------------------------
async function loadStudents() {
  try {
    const res = await fetch("/api/users"); // fetch all users (or /students if your API has that)
    const data = await res.json();

    tableBody.innerHTML = "";

    if (!Array.isArray(data)) return;

    data.forEach((s, index) => {
      tableBody.innerHTML += `
        <tr>
          <td>${index + 1}</td>
          <td>${s.name}</td>
          <td>${s.email}</td>
          <td class="action-btns">
            <button class="edit-btn" onclick="editStudent('${s._id}', '${s.name}', '${s.email}')">Edit</button>
            <button class="delete-btn" onclick="deleteStudent('${s._id}')">Delete</button>
          </td>
        </tr>
      `;
    });
  } catch (err) {
    console.error("Error loading users:", err);
  }
}

// ------------------------
// Edit Student
// ------------------------
function editStudent(id, name, email) {
  editMode = true;
  modal.style.display = "flex";
  document.getElementById("modalTitle").innerText = "Edit Student";
  document.getElementById("studentId").value = id;
  form.name.value = name;
  form.email.value = email;
}

// ------------------------
// Submit Form
// ------------------------
form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: form.name.value,
    email: form.email.value,
  };

  try {
    if (editMode) {
      const id = document.getElementById("studentId").value;
      await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } else {
      await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    }
  } catch (err) {
    console.error("Error saving user:", err);
  }

  modal.style.display = "none";
  loadStudents();
});

// ------------------------
// Delete Student
// ------------------------
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this user?")) return;

  try {
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    loadStudents();
  } catch (err) {
    console.error("Error deleting user:", err);
  }
}

// Load on page load
window.addEventListener("DOMContentLoaded", loadStudents);
