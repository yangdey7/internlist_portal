document.addEventListener("DOMContentLoaded", () => {
  loadInternshipPosts();
});

// Fetch and display internship posts
async function loadInternshipPosts() {
  try {
    const response = await fetch("/api/internships"); // your backend API
    const posts = await response.json();

    const tableBody = document.getElementById("internshipTableBody");
    tableBody.innerHTML = "";

    if (posts.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" class="no-data">No internship posts available</td></tr>`;
      return;
    }

    posts.forEach((post, index) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${post.title}</td>
        <td>${post.company}</td>
        <td>${post.location}</td>
        <td>${post.stipend || "N/A"}</td>
        <td>${post.duration || "N/A"}</td>
        <td>${new Date(post.createdAt).toLocaleDateString()}</td>
      `;

      tableBody.appendChild(tr);
    });
  } catch (error) {
    console.error("Error fetching internship posts:", error);
  }
}
