// Fade-in on scroll; page stays fully visible if JS is off.
document.documentElement.classList.add("js");
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
document.querySelectorAll(".fade").forEach((el) => io.observe(el));

// Email is stored reversed + base64 so scrapers don't find it; revealed on click.
document.querySelectorAll(".email").forEach((a) => a.addEventListener("click", (ev) => {
  if (a.dataset.shown) return;
  ev.preventDefault();
  const addr = [...atob(a.dataset.e)].reverse().join("");
  a.href = "mailto:" + addr; a.textContent = addr; a.dataset.shown = "1";
}));
