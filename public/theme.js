// Run before the stylesheet so a saved theme is applied on the first paint.
(() => {
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  function apply(value) {
    const choice = value === "white" || value === "dark" ? value : "system";
    root.dataset.preference = choice;
    root.dataset.theme =
      choice === "system" ? (system.matches ? "dark" : "white") : choice;
  }
  function restore() {
    let saved;
    try {
      saved = localStorage.getItem("ccs-theme");
    } catch {
      // System mode still works when the browser blocks storage.
    }
    apply(saved);
  }
  restore();
  system.addEventListener("change", () => apply(root.dataset.preference));
  window.addEventListener("storage", restore);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  window.addEventListener("ccs-theme", (event) => {
    apply(event.detail);
    try {
      localStorage.setItem("ccs-theme", root.dataset.preference);
    } catch {
      // The choice remains in effect on this page.
    }
  });
})();
