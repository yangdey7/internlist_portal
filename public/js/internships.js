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

      // Sanitize all user-generated content before inserting
      tr.innerHTML = `
        <td>${DOMPurify.sanitize(String(index + 1))}</td>
        <td>${DOMPurify.sanitize(post.title)}</td>
        <td>${DOMPurify.sanitize(post.category)}</td>
        <td>${DOMPurify.sanitize(post.location)}</td>
        <td>${DOMPurify.sanitize(post.stipend) || "N/A"}</td>
        <td>${DOMPurify.sanitize(post.duration) || "N/A"}</td>
        <td>${DOMPurify.sanitize(formatDate(post.createdAt))}</td>
        <td>
          <div class="action-menu">
            <div class="action-dropdown">
              <button class="edit-btn" data-id="${DOMPurify.sanitize(post._id)}">Edit</button>
              <button class="delete-btn" data-id="${DOMPurify.sanitize(post._id)}">Delete</button>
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

  const res = await fetch(`/api/internships/${id}`);
  const post = await res.json();

  // Fill modal form with sanitized values
  document.getElementById("modalTitle").textContent = "Edit Internship";
  document.getElementById("internshipId").value = DOMPurify.sanitize(post._id);
  document.getElementById("title").value = DOMPurify.sanitize(post.title);
  document.getElementById("category").value = DOMPurify.sanitize(post.category);
  document.getElementById("description").value = DOMPurify.sanitize(post.description);
  document.getElementById("location").value = DOMPurify.sanitize(post.location);
  document.getElementById("duration").value = DOMPurify.sanitize(post.duration);
  document.getElementById("stipend").value = DOMPurify.sanitize(post.stipend || "");
  document.getElementById("qualification").value = DOMPurify.sanitize(post.qualification);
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

  loadInternshipPosts();
});

/* -------------------------------
   5. Save Internship (Create or Update)
---------------------------------*/
document.getElementById("internshipForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("internshipId").value;

  const data = {
    title: DOMPurify.sanitize(document.getElementById("title").value),
    category: DOMPurify.sanitize(document.getElementById("category").value),
    description: DOMPurify.sanitize(document.getElementById("description").value),
    location: DOMPurify.sanitize(document.getElementById("location").value),
    duration: DOMPurify.sanitize(document.getElementById("duration").value),
    stipend: DOMPurify.sanitize(document.getElementById("stipend").value),
    qualification: DOMPurify.sanitize(document.getElementById("qualification").value)
  };

  const method = id ? "PUT" : "POST";
  const url = id ? `/api/internships/${id}` : `/api/internships`;

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  document.getElementById("internshipModal").style.display = "none";
  loadInternshipPosts();
});

/* Close modal */
document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("internshipModal").style.display = "none";
});

/* Open "Add Internship" Modal */
document.getElementById("openAddModal").addEventListener("click", () => {
  document.getElementById("modalTitle").textContent = "Add Internship";
  document.getElementById("internshipId").value = "";
  document.getElementById("internshipForm").reset();
  document.getElementById("internshipModal").style.display = "block";
});
