document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  const nameField = document.getElementById("name");
  const emailField = document.getElementById("email");
  const passwordField = document.getElementById("password");
  const confirmPasswordField = document.getElementById("confirmPassword");

  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");
  const confirmPasswordError = document.getElementById("confirmPasswordError");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let valid = true;

    // Full Name validation
    if (nameField.value.trim() === "") {
      nameError.textContent = "Full name cannot be blank.";
      nameField.classList.add("invalid");
      valid = false;
    } else {
      nameError.textContent = "";
      nameField.classList.remove("invalid");
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailField.value.trim())) {
      emailError.textContent = "Please enter a valid email.";
      emailField.classList.add("invalid");
      valid = false;
    } else {
      emailError.textContent = "";
      emailField.classList.remove("invalid");
    }

    // Password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    if (!passwordRegex.test(passwordField.value)) {
      passwordError.textContent =
        "Password must have 8+ chars, upper, lower, number, special.";
      passwordField.classList.add("invalid");
      valid = false;
    } else {
      passwordError.textContent = "";
      passwordField.classList.remove("invalid");
    }

    // Confirm Password validation
    if (confirmPasswordField.value !== passwordField.value) {
      confirmPasswordError.textContent = "Passwords do not match.";
      confirmPasswordField.classList.add("invalid");
      valid = false;
    } else {
      confirmPasswordError.textContent = "";
      confirmPasswordField.classList.remove("invalid");
    }

    if (!valid) return; // Stop if validation fails

    // Send registration request to API
    const payload = {
      name: nameField.value.trim(),
      email: emailField.value.trim(),
      password: passwordField.value.trim(),
    };

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        credentials: "include", // send cookies if needed
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Registration failed");
        return;
      }

      // Store user info in localStorage
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Registration successful! Redirecting to login page...");
      form.reset();
      window.location.href = "login.html"; // redirect after success

    } catch (error) {
      console.error("Registration error:", error);
      alert("Something went wrong. Try again.");
    }
  });
});
