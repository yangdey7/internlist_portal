const form = document.getElementById("registerForm");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userData = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
    role: document.getElementById("role").value,
  };

  try {
    const res = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    const data = await res.json();

    if (!res.ok) {
      msg.textContent = data.message || "Registration failed";
      msg.style.color = "red";
      return;
    }

    msg.textContent = "Registration successful!";
    msg.style.color = "green";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  } catch (err) {
    msg.textContent = "Server error";
  }
});
