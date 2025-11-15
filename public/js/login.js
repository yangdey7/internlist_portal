document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form");
  const emailField = form.querySelector('input[type="email"]');
  const passwordField = form.querySelector('input[type="password"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailField.value.trim();
    const password = passwordField.value.trim();

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Invalid credentials");
        return;
      }

      // Save user info for frontend use
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login successful!");

      // Redirect based on role
      if (data.user.role === "admin") {
        window.location.href = "dashboard.html"; // admin view
      } else {
        window.location.href = "index.html"; // student view
      }

    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong.");
    }
  });
});
