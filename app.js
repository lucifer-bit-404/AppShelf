"use strict";

/* ===== 1. EDIT THESE ===== */
const CONFIG = {
  hubName: "AppShelf",
  ownerName: "Your Name",                          // shown in the footer
  portfolioUrl: "https://portfolio-black-hat19.vercel.app",
  contactEmail: "you@example.com",                 // used by the email fallback
  feedback: {
    endpoint: "",   // Web3Forms: "https://api.web3forms.com/submit"  |  Formspree: your form URL
    accessKey: ""   // Web3Forms access key (leave empty for Formspree)
  }
};

/* ===== 2. ADD NEW PROJECTS HERE =====
   category: "android" | "desktop" | "web"     status: "available" | "soon" */
const PROJECTS = [
  {
    id: "tic-tac-toe", name: "Tic-Tac-Toe", initials: "TT", color: "#f0b84a",
    category: "android", status: "available", featured: true,
    badge: "Android APK", version: "v1.0.0",
    description: "A clean, offline Tic-Tac-Toe game. Play solo against the app or with a friend on the same phone.",
    features: ["Works offline", "No ads", "Lightweight"],
    downloadLabel: "Download APK",
    downloadUrl: "https://github.com/lucifer-bit-404/TicTacToe-Android-Java/releases/download/v1.0.0/TicTacToe-v1.0.apk" // replace REPO_NAME and file name
  },
  {
    id: "desktop-utility", name: "Desktop Utility", initials: "DU", color: "#7cc4ff",
    category: "desktop", status: "soon", statusLabel: "In active development",
    badge: "Desktop", description: "A small desktop tool is being built. It will appear here as a ready-to-run download."
  },
  {
    id: "web-tool", name: "Web Tool", initials: "WT", color: "#8ee0b0",
    category: "web", status: "soon", statusLabel: "Coming soon",
    badge: "Web", description: "A browser-based tool is planned. Nothing to install."
  }
];

/* ===== 3. APP LOGIC ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const FILTERS = [["all", "All"], ["android", "Android"], ["desktop", "Desktop"], ["soon", "Upcoming"]];
let active = "all";

const matches = (p, f) => f === "all" || (f === "soon" ? p.status === "soon" : p.category === f);

function cardHTML(p) {
  const soon = p.status === "soon";
  const tags = `<span class="tag hl">${esc(p.badge)}</span>${p.version ? `<span class="tag">${esc(p.version)}</span>` : ""}`;
  const feats = (p.features || []).length ? `<ul class="chips">${p.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : "";
  const action = soon
    ? `<span class="btn off" aria-disabled="true">${esc(p.statusLabel || "Coming soon")}</span>`
    : `<a class="btn primary" href="${esc(p.downloadUrl)}" rel="noopener">${esc(p.downloadLabel || "Download")}</a>
       <a class="link" href="#install">How to install</a>`;
  return `<article class="card${p.featured ? " feat" : ""}${soon ? " soon" : ""}">
    <div class="cardhead">
      <div class="ic" style="--c:${esc(p.color)}" aria-hidden="true">${esc(p.initials)}</div>
      <div><h3>${esc(p.name)}</h3><div class="tags">${tags}</div></div>
    </div>
    <p>${esc(p.description)}</p>${feats}
    <div class="act">${action}</div>
  </article>`;
}

function renderGrid() {
  const list = PROJECTS.filter(p => matches(p, active));
  $("#grid").innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">Nothing here yet. Check back soon.</p>`;
  document.querySelectorAll(".pill").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === active));
}

function renderFilters() {
  $("#filters").innerHTML = FILTERS.map(([id, label]) => `<button class="pill" type="button" data-f="${id}">${label}</button>`).join("");
  $("#filters").addEventListener("click", e => {
    const b = e.target.closest(".pill");
    if (b) { active = b.dataset.f; renderGrid(); }
  });
}

function fillProjectSelect() {
  const names = [...PROJECTS.filter(p => p.status === "available").map(p => p.name), "General Hub", "Feature Request"];
  $("#projectSel").innerHTML = names.map(n => `<option>${esc(n)}</option>`).join("");
}

/* feedback form */
const form = $("#form"), st = $("#st"), send = $("#send");

function setStatus(msg, cls = "") { st.textContent = msg; st.className = cls; }

function showFallback(text) {
  $("#fbText").textContent = text;
  $("#mailBtn").href = `mailto:${encodeURIComponent(CONFIG.contactEmail)}?subject=${encodeURIComponent("[" + CONFIG.hubName + "] Feedback")}&body=${encodeURIComponent(text)}`;
  $("#fallback").hidden = false;
}

$("#copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#fbText").textContent); setStatus("Message copied.", "ok"); }
  catch { setStatus("Couldn't copy. Select the text above and copy it by hand.", "er"); }
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (!d.message || !d.message.trim()) { setStatus("Write a short message before sending.", "er"); form.message.focus(); return; }
  const text = `Name: ${d.name || "Anonymous"}\nAbout: ${d.project}\nType: ${d.type}\n\n${d.message.trim()}`;
  const { endpoint, accessKey } = CONFIG.feedback;
  if (!endpoint) { setStatus(""); showFallback(text); return; }

  send.disabled = true; send.textContent = "Sending...";
  setStatus("Sending your feedback...");
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey || undefined,
        subject: `[${CONFIG.hubName}] ${d.type}: ${d.project}`,
        name: d.name || "Anonymous", project: d.project, type: d.type, message: d.message.trim()
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error(data.message || "Request failed");
    form.reset(); $("#fallback").hidden = true;
    setStatus("Thanks! Your feedback was sent.", "ok");
  } catch (err) {
    setStatus("Couldn't send your feedback. Use the options below instead.", "er");
    showFallback(text);
  } finally {
    send.disabled = false; send.textContent = "Send feedback";
  }
});

/* init */
$("#portfolioLink").href = $("#footPortfolio").href = CONFIG.portfolioUrl;
$("#owner").textContent = CONFIG.ownerName;
$("#year").textContent = new Date().getFullYear();
renderFilters(); renderGrid(); fillProjectSelect();
