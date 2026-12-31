// Light/dark switch, from the Alcor theme.
document.querySelector("[data-theme-switch]").addEventListener("click", function () {
  const root = document.documentElement;
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("alcor-theme", root.dataset.theme); } catch (e) {}
});
