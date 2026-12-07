// Builds dist/ from content.json + src/. No framework: node build.mjs
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, existsSync } from "node:fs";

const c = JSON.parse(readFileSync("content.json", "utf8"));
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const url = c.site.url.endsWith("/") ? c.site.url : c.site.url + "/";
const hasPhoto = existsSync("public/profile.jpg");
// Email never appears as plain text in the HTML: reversed + base64, decoded on click.
const emailCode = Buffer.from([...`${c.contact.emailUser}@${c.contact.emailDomain}`].reverse().join("")).toString("base64");

const nav = ["About", "Experience", "Projects", "Skills", "Lab", "Contact"];
const resumeLinks = c.resumes.map((r) => `<a class="btn btn-ghost" href="${esc(r.file)}" download>${esc(r.label)}</a>`).join("");

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: c.hero.name,
  jobTitle: "Controls, SCADA & Systems Integration Leader",
  description: c.site.description,
  url,
  ...(hasPhoto && { image: url + "profile.jpg" }),
  sameAs: [c.contact.linkedin],
  alumniOf: { "@type": "CollegeOrUniversity", name: "NSS College Nemmara (University of Calicut)" },
  knowsLanguage: c.languages.split(",").map((s) => s.trim()),
  knowsAbout: c.skills.flatMap((g) => g.items),
};

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.site.title)}</title>
<meta name="description" content="${esc(c.site.description)}">
<link rel="canonical" href="${url}">
<meta name="color-scheme" content="light dark">
<script>try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<meta name="theme-color" content="#0f2a44">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(c.site.title)}">
<meta property="og:description" content="${esc(c.site.description)}">
<meta property="og:url" content="${url}">
${hasPhoto ? `<meta property="og:image" content="${url}profile.jpg">\n<meta name="twitter:image" content="${url}profile.jpg">` : ""}
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(c.site.title)}">
<meta name="twitter:description" content="${esc(c.site.description)}">
<link rel="preload" href="fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
${c.site.plausibleDomain ? `<script defer data-domain="${esc(c.site.plausibleDomain)}" src="https://plausible.io/js/script.js"></script>` : ""}
<style>${readFileSync("src/style.css", "utf8")}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap nav-in">
    <a class="brand" href="#top">${esc(c.hero.name)}</a>
    <nav aria-label="Sections"><ul>${nav.map((n) => `<li><a href="#${n.toLowerCase()}">${n}</a></li>`).join("")}</ul></nav>
    <button class="theme" type="button" aria-label="Switch to dark mode">☾</button>
  </div>
</header>
<main id="main">
<section id="top" class="hero">
  <div class="wrap hero-in">
    <div>
      <h1>${esc(c.hero.name)}</h1>
      <p class="headline">${esc(c.hero.headline)}</p>
      <p class="value">${esc(c.hero.value)}</p>
      <p class="status"><span class="dot" aria-hidden="true"></span>${esc(c.hero.status)}</p>
      <div class="actions">
        <a class="btn" href="${esc(c.resumes[0].file)}" download>Download Resume</a>
        <a class="btn btn-ghost" href="${esc(c.contact.linkedin)}" rel="noopener" target="_blank">LinkedIn</a>
      </div>
    </div>
    ${hasPhoto ? `<img class="photo" src="profile.jpg" width="240" height="240" alt="Portrait of ${esc(c.hero.name)}" fetchpriority="high">` : ""}
  </div>
  <div class="wrap"><ul class="stats">${c.stats.map((s) => `<li><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`).join("")}</ul></div>
</section>

<section id="about" class="fade"><div class="wrap">
  <h2>About</h2>
  <p class="lead">${esc(c.about)}</p>
  <dl class="facts">
    <div><dt>Education</dt><dd>${esc(c.education)}</dd></div>
    <div><dt>Languages</dt><dd>${esc(c.languages)}</dd></div>
    <div><dt>Interests</dt><dd>${esc(c.interests)}</dd></div>
  </dl>
</div></section>

<section id="experience" class="fade"><div class="wrap">
  <div class="sec-head"><h2>Experience</h2><button class="expand-all" type="button" hidden>Expand all</button></div>
  <ol class="timeline">${c.experience.map((e) => `
    <li>
      <p class="when">${esc(e.dates)} · ${esc(e.place)}</p>
      <h3>${esc(e.role)}</h3>
      <p class="org">${esc(e.company)}</p>
      <p class="sum">${esc(e.summary)}</p>${e.details?.length ? `
      <details><summary><span class="more">More details ▾</span><span class="less">Show less ▴</span></summary>
        <ul>${e.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
      </details>` : ""}
    </li>`).join("")}
  </ol>
</div></section>

<section id="projects" class="fade"><div class="wrap">
  <h2>Featured projects</h2>
  <ul class="cards">${c.projects.map((p) => `
    <li class="card">${p.stat ? `<p class="num">${esc(p.stat)}</p>` : ""}<h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join("")}
  </ul>
</div></section>

<section id="skills" class="fade"><div class="wrap">
  <h2>Skills</h2>
  ${c.skills.map((g) => `<h3 class="group">${esc(g.group)}</h3><ul class="chips">${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("\n  ")}
</div></section>

<section id="lab" class="fade"><div class="wrap">
  <p class="badge">Personal hobby</p>
  <h2>${esc(c.lab.title)}</h2>
  <p class="lead">${esc(c.lab.intro)}</p>
  <div class="lab-groups">${c.lab.groups.map((g) => `
    <div><h3 class="group">${esc(g.title)}</h3>
    <ul class="lab">${g.items.map((i) => `<li>${esc(i.text)}${i.tag ? ` <span class="tag">(${esc(i.tag)})</span>` : ""}</li>`).join("")}</ul></div>`).join("")}
  </div>
  <h3 class="group">Tools</h3>
  <ul class="chips">${c.lab.tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
</div></section>

<section id="contact" class="fade"><div class="wrap">
  <h2>Contact</h2>
  <ul class="contact">
    <li><a href="${esc(c.contact.linkedin)}" rel="noopener" target="_blank">LinkedIn profile</a></li>
    <li><a href="#contact" class="email" data-e="${emailCode}">Show email address</a></li>
    ${c.contact.showPhone && c.contact.phone ? `<li><a href="tel:${esc(c.contact.phone.replace(/\s/g, ""))}">${esc(c.contact.phone)}</a></li>` : ""}
  </ul>
  <h3 class="group">Download a resume</h3>
  <div class="actions">${resumeLinks}</div>
</div></section>
</main>
<footer><div class="wrap">© ${new Date().getFullYear()} ${esc(c.hero.name)} · No cookies, no tracking.</div></footer>
<script>${readFileSync("src/script.js", "utf8")}</script>
</body>
</html>
`;

rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
mkdirSync("dist/fonts", { recursive: true });
cpSync("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "dist/fonts/inter.woff2");
writeFileSync("dist/index.html", html);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`);
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);

// Self-check: the strict content rules and the email obfuscation.
const banned = [/kuwait/i, /jewel/i, `${c.contact.emailUser}@`];
for (const b of banned) if (typeof b === "string" ? html.includes(b) : b.test(html)) throw new Error(`Banned text in page: ${b}`);
console.log(`Built dist/ (${(html.length / 1024).toFixed(1)} KB html, photo: ${hasPhoto ? "yes" : "no"})`);
