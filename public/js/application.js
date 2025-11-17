document.addEventListener("DOMContentLoaded", () => {
  const msg = document.getElementById("msg");
  const internshipDetailsBox = document.getElementById("internshipDetails");
  const form = document.getElementById("applicationForm");

  // Get internship ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const internshipId = urlParams.get("internshipId"); // ✅ match index.js

  if (!internshipId) {
    msg.textContent = "No internship selected. Please go back.";
    return;
  }

  // Load logged-in student
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || user.role !== "student") {
    alert("You must log in as a student to apply.");
    window.location.href = "login.html";
    return;
  }

  const studentId = user._id;

  // -----------------------------------------------------
  // FETCH SELECTED INTERNSHIP DETAILS
  // -----------------------------------------------------
  async function loadInternshipDetails() {
    try {
      const res = await fetch(`http://localhost:5000/api/internships/${internshipId}`);
      const data = await res.json();

      if (!res.ok || !data) {
        internshipDetailsBox.innerHTML = "<p>Could not load internship details.</p>";
        return;
      }

      // Render details
      internshipDetailsBox.innerHTML = `
        <h3>${data.title}</h3>
        <p><strong>Company:</strong> ${data.company}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Category:</strong> ${data.category}</p>
        <p><strong>Duration:</strong> ${data.duration}</p>
        <p><strong>Qualifications:</strong> ${data.qualification}</p>
        <p><strong>Description:</strong> ${data.description}</p>
      `;
    } catch (error) {
      console.error(error);
      internshipDetailsBox.innerHTML = "<p>Error loading internship details.</p>";
    }
  }

  loadInternshipDetails();

  // -----------------------------------------------------
  // HANDLE APPLICATION SUBMISSION
  // -----------------------------------------------------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    msg.style.color = "red";

    const fileInput = document.getElementById("resumeFile");
    const resume = fileInput.files[0];

    if (!resume) {
      msg.textContent = "Please upload your PDF resume.";
      return;
    }

    // Validate PDF & size (max 2MB)
    if (resume.type !== "application/pdf") {
      msg.textContent = "Only PDF files are allowed.";
      return;
    }

    if (resume.size > 2 * 1024 * 1024) {
      msg.textContent = "PDF must be under 2MB.";
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("studentId", studentId);
    formData.append("internshipId", internshipId);

    try {
      const res = await fetch("http://localhost:5000/api/applications/upload", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        msg.textContent = data.message || "Application submission failed.";
        return;
      }

      msg.style.color = "green";
      msg.textContent = "Application submitted successfully!";
      form.reset();
    } catch (error) {
      console.error(error);
      msg.textContent = "Server error while submitting application.";
    }
  });
});
