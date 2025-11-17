document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const emailField = form.querySelector('input[type="email"]');
  const passwordField = form.querySelector('input[type="password"]');

  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailField.value.trim();
    const password = passwordField.value.trim();

    let valid = true;

    // ----------------------------
    // Validate Email
    // ----------------------------
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      emailError.textContent = "Please enter a valid email.";
      emailField.classList.add("invalid");
      valid = false;
    } else {
      emailError.textContent = "";
      emailField.classList.remove("invalid");
    }

    // ----------------------------
    // Validate Password
    // ----------------------------
    if (password === "") {
      passwordError.textContent = "Password cannot be blank.";
      passwordField.classList.add("invalid");
      valid = false;
    } else {
      passwordError.textContent = "";
      passwordField.classList.remove("invalid");
    }

    if (!valid) return; // stop if validation fails

    // ----------------------------
    // Submit to API
    // ----------------------------
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // sends cookies
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Invalid credentials");
        return;
      }

      // Store user in localStorage
      localStorage.setItem("user", JSON.stringify(data.user));

      // Update navbar login/logout button dynamically
      if (typeof updateAuthButton === "function") {
        updateAuthButton();
      }

      // ----------------------------
      // Redirect based on role
      // ----------------------------
      if (data.user.role === "admin") {
        window.location.href = "dashboard.html";
      } else {
        window.location.href = "studentHome.html";
      }

    } catch (err) {
      console.error("Login Error:", err);
      alert("Something went wrong.");
    }
  });
});
