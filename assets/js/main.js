// Theme toggle + small helpers
(function () {
  const THEME_KEY = "madebyislom_theme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.classList.remove("theme-dark", "theme-light");
    root.classList.add(theme === "light" ? "theme-light" : "theme-dark");
    if (toggleBtn) {
      toggleBtn.textContent = theme === "light" ? "🌙" : "☀️";
    }
  }

  function detectInitialTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") return stored;
    } catch (e) {
      // ignore
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  let currentTheme = detectInitialTheme();
  applyTheme(currentTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      currentTheme = currentTheme === "light" ? "dark" : "light";
      applyTheme(currentTheme);
      try {
        localStorage.setItem(THEME_KEY, currentTheme);
      } catch (e) {
        // ignore
      }
    });
  }

  // Smooth scroll to subjects section on homepage
  window.scrollToSubjects = function () {
    const el = document.getElementById("subjects");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };
})();


