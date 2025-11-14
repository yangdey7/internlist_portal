const modal = document.getElementById("studentModal");
const openAddBtn = document.getElementById("openAddModal");
const closeModal = document.getElementById("closeModal");
const form = document.getElementById("studentForm");
const tableBody = document.getElementById("studentTableBody");

let editMode = false;

// OPEN modal
openAddBtn.onclick = () => {
  editMode = false;
  document.getElementById("modalTitle").innerText = "Add Student";
  form.reset();
  modal.style.display = "flex";
};

// CLOSE modal
closeModal.onclick = () => modal.style.display = "none";
window.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };

// Load Students
async function loadStudents() {
  const res = await fetch("/api/users/students");
  const students = await res.json();

  tableBody.innerHTML = "";

  students.forEach((s, index) => {
    tableBody.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td>${s.department}</td>
        <td class="action-btns">
          <button class="edit-btn" onclick="editStudent('${s._id}', '${s.name}', '${s.email}', '${s.department}')">Edit</button>
          <button class="delete-btn" onclick="deleteStudent('${s._id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

loadStudents();

// Edit Student
function editStudent(id, name, email, department) {
  editMode = true;
  modal.style.display = "flex";

  document.getElementById("modalTitle").innerText = "Edit Student";
  document.getElementById("studentId").value = id;
  document.getElementById("name").value = name;
  document.getElementById("email").value = email;
  document.getElementById("department").value = department;
}

// Submit Form
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    name: form.name.value,
    email: form.email.value,
    department: form.department.value,
  };

  if (editMode) {
    const id = document.getElementById("studentId").value;
    await fetch(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  } else {
    await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  }

  modal.style.display = "none";
  loadStudents();
});

// Delete Student
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  await fetch(`/api/users/${id}`, { method: "DELETE" });
  loadStudents();
}
