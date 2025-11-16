document.addEventListener("DOMContentLoaded", () => {
  loadInternshipPosts();
});

/* -------------------------------
   1. Load Internship Posts
---------------------------------*/
async function loadInternshipPosts() {
  try {
    const response = await fetch("/api/internships");
    const posts = await response.json();

    const tableBody = document.getElementById("internshipTableBody");
    tableBody.innerHTML = "";

    if (posts.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" class="no-data">No internship posts available</td></tr>`;
      return;
    }

    posts.forEach((post, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${post.title}</td>
        <td>${post.category}</td>
        <td>${post.location}</td>
        <td>${post.stipend || "N/A"}</td>
        <td>${post.duration || "N/A"}</td>
        <td>${formatDate(post.createdAt)}</td>
        <td>
          <div class="action-menu">
            <div class="action-dropdown">
              <button class="edit-btn" data-id="${post._id}">Edit</button>
              <button class="delete-btn" data-id="${post._id}">Delete</button>
            </div>
          </div>
        </td>
      `;

      tableBody.appendChild(tr);
    });

  } catch (error) {
    console.error("Error fetching internship posts:", error);
  }
}

/* Format date nicely */
function formatDate(dateString) {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}


/* -------------------------------
   3. Edit Internship
---------------------------------*/
document.addEventListener("click", async (event) => {
  if (!event.target.classList.contains("edit-btn")) return;

  const id = event.target.dataset.id;

  // Fetch internship details
  const res = await fetch(`/api/internships/${id}`);
  const post = await res.json();

  // Fill modal form
  document.getElementById("modalTitle").textContent = "Edit Internship";
  document.getElementById("internshipId").value = id;
  document.getElementById("title").value = post.title;
  document.getElementById("category").value = post.category;
  document.getElementById("description").value = post.description;
  document.getElementById("location").value = post.location;
  document.getElementById("duration").value = post.duration;
  document.getElementById("stipend").value = post.stipend || "";
  document.getElementById("qualification").value = post.qualification;
  document.getElementById("internshipModal").style.display = "block";
});

/* -------------------------------
   4. Delete Internship
---------------------------------*/
document.addEventListener("click", async (event) => {
  if (!event.target.classList.contains("delete-btn")) return;

  const id = event.target.dataset.id;

  if (!confirm("Are you sure you want to delete this internship?")) return;

  await fetch(`/api/internships/${id}`, {
    method: "DELETE"
  });

  loadInternshipPosts(); // refresh table
});

/* -------------------------------
   5. Save Internship (Create or Update)
---------------------------------*/
document.getElementById("internshipForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("internshipId").value;

  const data = {
    title: document.getElementById("title").value,
    category: document.getElementById("category").value,
    description: document.getElementById("description").value,
    location: document.getElementById("location").value,
    duration: document.getElementById("duration").value,
    stipend: document.getElementById("stipend").value,
    qualification: document.getElementById("qualification").value
  };

  const method = id ? "PUT" : "POST";
  const url = id ? `/api/internships/${id}` : `/api/internships`;

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  document.getElementById("internshipModal").style.display = "none";

  loadInternshipPosts(); // refresh
});

/* Close modal */
document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("internshipModal").style.display = "none";
});

// OPEN "Add Internship" Modal
document.getElementById("openAddModal").addEventListener("click", () => {
  document.getElementById("modalTitle").textContent = "Add Internship";
  document.getElementById("internshipId").value = "";  // ensure create mode
  document.getElementById("internshipForm").reset();   // clear form
  document.getElementById("internshipModal").style.display = "block";
});
