"use strict";
/* Instellingen */
const TICKET_URL = "";                 // plak hier de link van je ticketverkoop (begint met https://)
const EVENT_DATE = "2027-09-15T10:00"; // start van de eerste wedstrijd

const VIEWS = ["home", "tickets", "eten", "parking", "blog", "faq"];
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const posts = Array.isArray(window.POSTS) ? window.POSTS : [];
const fmt = d => { try { return new Date(d).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return d; } };
const sorted = () => posts.slice().sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));

/* Ticketknop */
(function () {
  const b = $("#buy");
  if (/^https:\/\//.test(TICKET_URL)) { b.href = TICKET_URL; b.target = "_blank"; b.rel = "noopener"; }
  else { b.setAttribute("aria-disabled", "true"); b.textContent = "Ticketverkoop opent binnenkort"; }
})();

/* Blogberichten */
function renderPosts() {
  const bl = $("#blog-list"), hp = $("#home-posts");
  if (!posts.length) { bl.append(el("p", "", "Nog geen berichten.")); hp.append(el("p", "", "Nog geen berichten.")); }
  sorted().forEach((p, i) => {
    const d = el("details"); d.append(el("summary", "", p.title), el("div", "meta", fmt(p.date)));
    String(p.text).split(/\n\n+/).forEach(t => d.append(el("p", "", t)));
    if (i === 0) d.open = true;
    bl.append(d);
  });
  sorted().slice(0, 3).forEach(p => {
    const c = el("div", "post"), a = el("a", "", p.title), h = el("h3");
    a.href = "#blog"; h.append(a);
    const t = String(p.text);
    c.append(h, el("div", "meta", fmt(p.date)), el("p", "", t.length > 160 ? t.slice(0, 160) + "…" : t));
    hp.append(c);
  });
}

/* Pagina's wisselen */
function route() {
  let v = (location.hash || "#home").slice(1);
  if (!VIEWS.includes(v)) v = "home";
  VIEWS.forEach(n => { $("#v-" + n).hidden = n !== v; });
  document.querySelectorAll("nav a").forEach(a => {
    if (a.getAttribute("href") === "#" + v) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
}

/* Aftelklok */
(function () {
  const c = $("#cd"), t = Date.parse(EVENT_DATE);
  if (!t) { c.hidden = true; return; }
  const u = [["dagen", 864e5], ["uren", 36e5], ["min", 6e4], ["sec", 1e3]];
  const tick = () => {
    let d = t - Date.now(); c.textContent = "";
    if (d < 0) { c.hidden = true; return; }
    u.forEach(([n, m]) => { const v = Math.floor(d / m); d -= v * m; const b = el("div"); b.append(el("b", "", String(v)), el("small", "", n)); c.append(b); });
  };
  tick(); setInterval(tick, 1000);
})();

renderPosts(); route();
addEventListener("hashchange", route);
addEventListener("scroll", () => $("header").classList.toggle("s", scrollY > 10), { passive: true });

/* Zacht in beeld komen */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".item,.facts div,.post,.note,.tk,details").forEach((n, i) => { n.classList.add("rv"); n.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(n); });
}
