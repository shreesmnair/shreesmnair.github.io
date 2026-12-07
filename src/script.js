// Fade-in on scroll; page stays fully visible if JS is off.
document.documentElement.classList.add("js");
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
document.querySelectorAll(".fade").forEach((el) => io.observe(el));

// Theme toggle: follows the device until clicked, then remembers the choice (localStorage, no cookie).
const root = document.documentElement, btn = document.querySelector(".theme"), mq = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme || (mq.matches ? "dark" : "light")) === "dark";
const syncBtn = () => { const d = isDark(); btn.textContent = d ? "☀" : "☾"; btn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode"); };
btn.addEventListener("click", () => { root.dataset.theme = isDark() ? "light" : "dark"; try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {} syncBtn(); });
mq.addEventListener("change", syncBtn);
syncBtn();

// "Expand all" for the experience details; hidden without JS since it needs it.
const all = document.querySelector(".expand-all"), jobs = [...document.querySelectorAll(".timeline details")];
const syncAll = () => { const open = jobs.every((d) => d.open); all.textContent = open ? "Collapse all" : "Expand all"; all.setAttribute("aria-expanded", open); };
all.hidden = false;
all.addEventListener("click", () => { const open = !jobs.every((d) => d.open); jobs.forEach((d) => (d.open = open)); syncAll(); });
jobs.forEach((d) => d.addEventListener("toggle", syncAll));
syncAll();

// Email is stored reversed + base64 so scrapers don't find it; revealed on click.
document.querySelectorAll(".email").forEach((a) => a.addEventListener("click", (ev) => {
  if (a.dataset.shown) return;
  ev.preventDefault();
  const addr = [...atob(a.dataset.e)].reverse().join("");
  a.href = "mailto:" + addr; a.textContent = addr; a.dataset.shown = "1";
}));
