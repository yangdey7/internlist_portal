document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const internshipId = urlParams.get("internshipId");

  const form = document.getElementById("applicationForm");
  const msg = document.getElementById("msg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const resumeUrl = document.getElementById("resumeUrl").value;
    const token = localStorage.getItem("token");

    if (!token) {
      msg.innerText = "User not logged in!";
      msg.style.color = "red";
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          internship: internshipId,
          resumeUrl
        })
      });

      const data = await res.json();

      if (res.ok) {
        msg.innerText = "Application submitted successfully!";
        msg.style.color = "green";
      } else {
        msg.innerText = data.message || "Error occurred.";
        msg.style.color = "red";
      }

    } catch (error) {
      msg.innerText = "Network error.";
      msg.style.color = "red";
    }
  });
});
