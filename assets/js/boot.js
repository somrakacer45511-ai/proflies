/* Apply saved theme, pet mode, and language before first paint (CSP-safe external script). */
(function () {
  try {
    var d = document.documentElement;
    var t = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    d.dataset.theme = t === "dark" ? "dark" : "light";
    var p = localStorage.getItem("pet");
    if (p === "dog" || p === "cat") d.dataset.pet = p;
    var l = localStorage.getItem("lang");
    if (l === "th" || l === "en") d.lang = l;
  } catch (e) {}
})();
