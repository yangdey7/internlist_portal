document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const emailField = document.getElementById("email");
  const passwordField = document.getElementById("password");
  const otpContainer = document.getElementById("otpContainer");
  const otpField = document.getElementById("otp");

  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");
  const otpError = document.getElementById("otpError");

  let otpStep = false; // tracks if OTP step is active

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailField.value.trim();
    const password = passwordField.value.trim();
    const otp = otpField.value.trim();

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
    // Validate Password (only first step)
    // ----------------------------
    if (!otpStep && password === "") {
      passwordError.textContent = "Password cannot be blank.";
      passwordField.classList.add("invalid");
      valid = false;
    } else {
      passwordError.textContent = "";
      passwordField.classList.remove("invalid");
    }

    // ----------------------------
    // Validate OTP (second step)
    // ----------------------------
    if (otpStep && otp === "") {
      otpError.textContent = "Please enter the OTP.";
      otpField.classList.add("invalid");
      valid = false;
    } else if (otpStep) {
      otpError.textContent = "";
      otpField.classList.remove("invalid");
    }

    if (!valid) return;

    try {
      if (!otpStep) {
        // Step 1: check email/password and request OTP
        const res = await fetch("http://localhost:5000/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          alert(data.message || JSON.stringify(data));
          return;
        }

        otpStep = true;

        // Show OTP container
        otpContainer.style.display = "block";
        alert("OTP sent to your email. Enter it below to complete login.");

      } else {
        // Step 2: verify OTP
        const res = await fetch("http://localhost:5000/api/otp/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include", // send HttpOnly cookies
          body: JSON.stringify({ email, otp }),
        });

        const data = await res.json();

        if (!res.ok) {
          otpError.textContent = data.message || "Invalid OTP";
          otpField.classList.add("invalid");
          return;
        }

        // Success → JWT cookies set, redirect based on role
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user.role === "admin") {
          window.location.href = "dashboard.html";
        } else {
          window.location.href = "studentHome.html";
        }
      }
    } catch (err) {
      console.error("Login/OTP Error:", err);
      let message = "Something went wrong. Check console for details.";
      if (err instanceof TypeError) message = "Network error or server not reachable.";
      alert(message);
    }
  });
});
