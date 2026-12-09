// =========================
// HQ: Login-SIMULATION
// Nur zum Testen des Aussehens! Die echte Prüfung von
// E-Mail und Passwort passiert später im Backend (Phase 3).
// =========================
const loginForm = document.querySelector("#login-form");
const logoutBtn = document.querySelector("#logout-btn");
const hqPanel = document.querySelector("#hq-panel");
const nameFields = document.querySelectorAll(".operator-name");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = loginForm.elements.email.value;
  const name = email.split("@")[0];

  nameFields.forEach((field) => {
    field.textContent = name;
  });

  document.body.classList.add("is-logged-in");
  loginForm.reset();
  hqPanel.hidePopover();
});

logoutBtn.addEventListener("click", () => {
  document.body.classList.remove("is-logged-in");
  hqPanel.hidePopover();
});
