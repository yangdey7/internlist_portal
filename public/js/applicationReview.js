document.addEventListener("DOMContentLoaded", () => {
  loadApplications();
  setupModal();
});

// ----------------------- LOAD APPLICATIONS -----------------------
async function loadApplications() {
  try {
    const res = await fetch("/api/applications");
    const apps = await res.json();

    const tbody = document.getElementById("applicationTableBody");
    tbody.innerHTML = "";

    apps.forEach((app, i) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${app.studentName}</td>
        <td>${app.internshipTitle}</td>
        <td>${app.companyName}</td>
        <td>
          <span class="status-badge status-${app.status.toLowerCase()}">${app.status}</span>
        </td>
        <td>${new Date(app.submittedAt).toLocaleDateString()}</td>
        <td>
          <button class="btn-edit" onclick="editApplication('${app._id}')">Edit</button>
          <button class="btn-delete" onclick="deleteApplication('${app._id}')">Delete</button>
        </td>
      `;

      tbody.appendChild(row);
    });

  } catch (err) {
    console.log("Error loading applications", err);
  }
}

// ----------------------- MODAL HANDLING -----------------------
function setupModal() {
  const modal = document.getElementById("applicationModal");
  document.getElementById("openAddModal").onclick = () => {
    resetForm();
    document.getElementById("modalTitle").innerText = "Add Application";
    modal.style.display = "flex";
  };
  document.getElementById("closeModal").onclick = () => {
    modal.style.display = "none";
  };
}

// Reset form fields
function resetForm() {
  document.getElementById("applicationForm").reset();
  document.getElementById("applicationId").value = "";
}

// ----------------------- ADD / UPDATE APPLICATION -----------------------
document.getElementById("applicationForm").addEventListener("submit", async e => {
  e.preventDefault();

  const id = document.getElementById("applicationId").value;
  const data = {
    studentName: document.getElementById("studentName").value,
    internshipTitle: document.getElementById("internshipTitle").value,
    companyName: document.getElementById("companyName").value,
    status: document.getElementById("status").value
  };

  const url = id ? `/api/applications/${id}` : "/api/applications";
  const method = id ? "PUT" : "POST";

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  document.getElementById("applicationModal").style.display = "none";
  loadApplications();
});

// ----------------------- EDIT -----------------------
async function editApplication(id) {
  const res = await fetch(`/api/applications/${id}`);
  const app = await res.json();

  document.getElementById("applicationId").value = id;
  document.getElementById("studentName").value = app.studentName;
  document.getElementById("internshipTitle").value = app.internshipTitle;
  document.getElementById("companyName").value = app.companyName;
  document.getElementById("status").value = app.status;

  document.getElementById("modalTitle").innerText = "Edit Application";
  document.getElementById("applicationModal").style.display = "flex";
}

// ----------------------- DELETE -----------------------
async function deleteApplication(id) {
  if (!confirm("Are you sure you want to delete this application?")) return;

  await fetch(`/api/applications/${id}`, { method: "DELETE" });
  loadApplications();
}
