"use strict";
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let posts = Array.isArray(window.POSTS) ? window.POSTS.map(p => Object.assign({}, p)) : [];
let editId = null;
const today = () => new Date().toISOString().slice(0, 10);
const sorted = () => posts.slice().sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));

function refresh() {
  $("#out").value = "window.POSTS = " + JSON.stringify(sorted(), null, 2) + ";\n";
  const box = $("#list"); box.textContent = "";
  if (!posts.length) box.append(el("p", "", "Nog geen berichten."));
  sorted().forEach(p => {
    const c = el("div", "post"), row = el("div", "row"), tx = el("div"), acts = el("div");
    tx.append(el("strong", "", p.title), el("div", "meta", p.date));
    const e = el("button", "btn sec", "Aanpassen"), d = el("button", "btn red", "Verwijderen");
    e.type = d.type = "button"; d.style.marginLeft = ".5rem";
    e.onclick = () => { editId = p.id; $("#t").value = p.title; $("#d").value = p.date; $("#x").value = p.text; $("#ft").textContent = "Bericht aanpassen"; $("#save").textContent = "Opslaan"; $("#cancel").hidden = false; scrollTo(0, 0); };
    d.onclick = () => { if (confirm("Dit bericht verwijderen?")) { posts = posts.filter(q => q.id !== p.id); reset(); } };
    acts.append(e, d); row.append(tx, acts); c.append(row); box.append(c);
  });
}
function reset() {
  editId = null; $("#t").value = ""; $("#x").value = ""; $("#d").value = today();
  $("#ft").textContent = "Nieuw bericht"; $("#save").textContent = "Toevoegen"; $("#cancel").hidden = true; refresh();
}
$("#save").onclick = () => {
  const t = $("#t").value.trim(), x = $("#x").value.trim(), d = $("#d").value || today();
  if (!t || !x) { $("#msg").textContent = "Vul een titel en een tekst in."; return; }
  const cur = posts.find(p => p.id === editId);
  if (cur) { cur.title = t; cur.text = x; cur.date = d; } else posts.push({ id: "p" + Date.now(), title: t, date: d, text: x });
  $("#msg").textContent = "Gelukt. Download nu posts.js onderaan."; reset();
};
$("#cancel").onclick = reset;
$("#dl").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([$("#out").value], { type: "text/javascript" }));
  a.download = "posts.js"; document.body.append(a); a.click(); a.remove();
};
$("#cp").onclick = async () => {
  try { await navigator.clipboard.writeText($("#out").value); } catch (e) { $("#out").select(); document.execCommand("copy"); }
  $("#msg").textContent = "Tekst gekopieerd.";
};
reset();
