/* Apply saved theme, pet mode, style preset, and language before first paint (CSP-safe external script). */
(function () {
  try {
    var d = document.documentElement;
    var t = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    d.dataset.theme = t === "dark" ? "dark" : "light";
    var p = localStorage.getItem("pet");
    if (p === "dog" || p === "cat") d.dataset.pet = p;
    var s = localStorage.getItem("style");
    d.dataset.style = s === "formal" ? "formal" : "cute";
    var m = localStorage.getItem("portraitMood");
    if (m === "0" || m === "1" || m === "2") d.dataset.portraitMood = m;
    var l = localStorage.getItem("lang");
    if (l === "th" || l === "en") d.lang = l;
  } catch (e) {}
})();
