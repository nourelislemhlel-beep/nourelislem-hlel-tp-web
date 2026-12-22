const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const backToTop = document.getElementById("back-to-top");
const contactForm = document.getElementById("contact-form");

// Menu responsive : ouverture et fermeture sur mobile.
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
});

// Fermer le menu après le clic sur un lien.
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
  });
});

// Mode clair / sombre, avec mémorisation dans localStorage.
const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark-theme");
  themeIcon.textContent = "☀";
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-theme");
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", isDark ? "Activer le mode clair" : "Activer le mode sombre");
  localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
});

// Afficher le bouton de retour en haut après un défilement.
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 400);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Animation des barres de compétences lorsqu'elles entrent dans l'écran.
const skillSection = document.getElementById("competences");
const skillObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      document.querySelectorAll(".skill-progress").forEach((bar) => {
        bar.style.width = `${bar.dataset.level}%`;
      });
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.25 });

skillObserver.observe(skillSection);

// Validation côté client du formulaire de contact.
function showError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  document.getElementById(errorId).textContent = message;
  field.classList.toggle("invalid", message !== "");
  field.setAttribute("aria-invalid", String(message !== ""));
  return message === "";
}

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nom = document.getElementById("nom").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  const nomValid = showError("nom", "nom-error",
    nom.length < 2 ? "Veuillez saisir un nom d'au moins 2 caractères." : "");

  const emailValid = showError("email", "email-error",
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Veuillez saisir une adresse e-mail valide.");

  const messageValid = showError("message", "message-error",
    message.length < 10 ? "Votre message doit contenir au moins 10 caractères." : "");

  const feedback = document.getElementById("form-feedback");

  if (nomValid && emailValid && messageValid) {
    feedback.textContent = "Formulaire valide ! Pour recevoir les messages, il faudra connecter un service d'envoi.";
    contactForm.reset();
  } else {
    feedback.textContent = "Veuillez corriger les champs signalés.";
  }
});

// Année automatique dans le pied de page.
document.getElementById("year").textContent = new Date().getFullYear();
