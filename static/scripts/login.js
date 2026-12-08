document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form");
  const username = document.getElementById("login-username");
  const password = document.getElementById("login-password");
  const message = document.getElementById("message");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const userVal = username ? username.value.trim() : "";
    const passVal = password ? password.value.trim() : "";

    if (!userVal || !passVal) {
      if (message) {
        message.textContent = "من فضلك املأ جميع الحقول.";
        message.style.color = "red";
      }
      return;
    }

    if (passVal.length < 6) {
      if (message) {
        message.textContent = "كلمة المرور يجب ألا تقل عن 6 أحرف.";
        message.style.color = "red";
      }
      return;
    }

    if (message) {
      message.textContent = "تم تسجيل الدخول بنجاح!";
      message.style.color = "green";
    }
  });
});