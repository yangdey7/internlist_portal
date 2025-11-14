const user = JSON.parse(localStorage.getItem("user"));
if (!user) window.location.href = "/";

document.getElementById("userName").textContent = user.name;
document.getElementById("userEmail").textContent = user.email;
document.getElementById("userRole").textContent = user.role;

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("user");
  window.location.href = "/";
});
