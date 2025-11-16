document.addEventListener("DOMContentLoaded", loadInternships);

async function loadInternships() {
  const container = document.getElementById("internshipList");

  try {
    const res = await fetch("http://localhost:5000/api/internships");
    const data = await res.json();

    container.innerHTML = ""; // clear loading text

    if (!data.length) {
      container.innerHTML = "<p>No internships available at the moment.</p>";
      return;
    }

    data.forEach((item) => {
      const card = document.createElement("div");
      card.className = "internship-card";

      card.innerHTML = `
        <h3>${item.title}</h3>
        <p><strong>Category:</strong> ${item.category}</p>
        <p><strong>Location:</strong> ${item.location}</p>
        <p><strong>Duration:</strong> ${item.duration}</p>
        <p><strong>Qualifications:</strong> ${item.qualification}</p>
        <p class="desc">${item.description.slice(0, 120)}...</p>

        <button class="apply-btn" onclick="applyNow('${item._id}')">
          Apply Now
        </button>
      `;

      container.appendChild(card);
    });

  } catch (error) {
    console.error("Error fetching internships:", error);
    container.innerHTML = "<p>Error loading internships. Try again later.</p>";
  }
}

function applyNow(internshipId) {
  const user = localStorage.getItem("user");

  if (!user) {
    window.location.href = "login.html";
    return;
  }

// Go to application form page
  window.location.href = `application-form.html?internshipId=${internshipId}`;
}
