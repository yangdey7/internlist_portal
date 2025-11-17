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

      // Use lowercase for comparison and store as capitalized in <option> value
      const status = app.status; // 'pending' | 'accepted' | 'rejected'

      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${app.applicant?.name || "N/A"}</td>
        <td>${app.internship?.title || "N/A"}</td>
        <td>
          <select class="status-select" data-id="${app._id}">
            <option value="pending" ${status === "pending" ? "selected" : ""}>Pending</option>
            <option value="accepted" ${status === "accepted" ? "selected" : ""}>Accepted</option>
            <option value="rejected" ${status === "rejected" ? "selected" : ""}>Rejected</option>
          </select>
        </td>
        <td>${app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "N/A"}</td>
        <td>
          <button class="btn-delete" onclick="deleteApplication('${app._id}')">Delete</button>
        </td>
      `;

      tbody.appendChild(row);

      // ------------------- Status color + change handler -------------------
      const statusSelect = row.querySelector(".status-select");

      // Set initial color
      updateStatusColor(statusSelect);

      // Update color and backend when changed
      statusSelect.addEventListener("change", async (e) => {
        const newStatus = e.target.value; // already lowercase
        const id = e.target.dataset.id;

        try {
          await fetch(`/api/applications/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
          });

          // Update color immediately
          updateStatusColor(e.target);
        } catch (err) {
          console.error("Error updating status:", err);
        }
      });
    });
  } catch (err) {
    console.error("Error loading applications:", err);
  }
}

// ------------------- Status color helper -------------------
function updateStatusColor(select) {
  const value = select.value;
  if (value === "pending") select.style.backgroundColor = "#ffaa00";
  else if (value === "accepted") select.style.backgroundColor = "#28a745";
  else if (value === "rejected") select.style.backgroundColor = "#e63946";
  select.style.color = "#fff"; // text stays white
}



// ----------------------- DELETE -----------------------
async function deleteApplication(id) {
  if (!confirm("Are you sure you want to delete this application?")) return;

  try {
    await fetch(`/api/applications/${id}`, { method: "DELETE" });
    loadApplications();
  } catch (err) {
    console.error("Error deleting application:", err);
  }
}

