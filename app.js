"use strict";

/* ===== 1. EDIT THESE ===== */
const CONFIG = {
  hubName: "AppShelf",
  ownerName: "Mr. Rohan Pradhan",                          // shown in the footer
  portfolioUrl: "",
  contactEmail: "swarajpradhan514@gmail.com",                 // used by the email fallback
  feedback: {
    endpoint: "",   // Web3Forms: "https://api.web3forms.com/submit"  |  Formspree: your form URL
    accessKey: ""   // Web3Forms access key (leave empty for Formspree)
  }
};

/* ===== 2. ADD NEW PROJECTS HERE =====
   category: "android" | "desktop" | "web"     status: "available" | "soon"
   Use playUrl for browser-based games that should open in a new tab. */
const PROJECTS = [
  {
    id: "tic-tac-toe", name: "Tic-Tac-Toe", initials: "TT", color: "#f0b84a",
    category: "android", status: "available", featured: true,
    badge: "Android APK", version: "v1.1.2",
    repo: "lucifer-bit-404/TicTacToe-Android-Java",
    description: "An offline Tic-Tac-Toe game for Android with Human vs Bot (3 difficulty levels), PvP emoji reactions, device high score, and built-in auto-updates.",
    features: ["Works offline", "Human vs Bot", "In-app updates", "No ads"],
    downloadLabel: "Download APK",
    downloadUrl: "https://github.com/lucifer-bit-404/TicTacToe-Android-Java/releases/latest/download/TicTacToe.apk"
  },
  {
    id: "head-runner-game", name: "Head Runner", initials: "HR", color: "#7cc4ff",
    category: "desktop", status: "available",
    badge: "Browser Game",
    description: "A fast-paced runner game you can play right in your browser. No download or installation needed.",
    features: ["Play in your browser", "No download required"],
    playUrl: "https://lucifer-bit-404.github.io/head-runner-game/"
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
const trackEvent = (name, params = {}) => {
  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
};
const FILTERS = [["all", "All"], ["android", "Android"], ["desktop", "Desktop"], ["soon", "Upcoming"]];
let active = "all";

const matches = (p, f) => f === "all" || (f === "soon" ? p.status === "soon" : p.category === f);

function cardHTML(p) {
  const soon = p.status === "soon";
  const tags = `<span class="tag hl">${esc(p.badge)}</span>${p.version ? `<span class="tag">${esc(p.version)}</span>` : ""}`;
  const feats = (p.features || []).length ? `<ul class="chips">${p.features.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : "";
  const action = soon
    ? `<span class="btn off" aria-disabled="true">${esc(p.statusLabel || "Coming soon")}</span>`
    : p.playUrl
      ? `<a class="btn primary play-btn" data-id="${esc(p.id)}" href="${esc(p.playUrl)}" target="_blank" rel="noopener noreferrer">${esc(p.playLabel || "Play now")}</a>`
      : `<a class="btn primary dl-btn" data-id="${esc(p.id)}" href="${esc(p.downloadUrl)}" rel="noopener">${esc(p.downloadLabel || "Download")}</a>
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
    if (b) {
      active = b.dataset.f;
      renderGrid();
      trackEvent("filter_projects", { category: active });
    }
  });
}

$("#grid").addEventListener("click", e => {
  const link = e.target.closest(".dl-btn");
  if (!link) return;
  const project = PROJECTS.find(p => p.id === link.dataset.id);
  if (project) {
    trackEvent("apk_download", {
      project_id: project.id,
      project_name: project.name,
      app_version: project.version || "",
      category: project.category
    });
  }
});

$("#grid").addEventListener("click", e => {
  const link = e.target.closest(".play-btn");
  if (!link) return;
  const project = PROJECTS.find(p => p.id === link.dataset.id);
  if (project) {
    trackEvent("game_launch", {
      project_id: project.id,
      project_name: project.name,
      category: project.category
    });
  }
});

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
    trackEvent("feedback_submit", { project: d.project, feedback_type: d.type });
    setStatus("Thanks! Your feedback was sent.", "ok");
  } catch (err) {
    setStatus("Couldn't send your feedback. Use the options below instead.", "er");
    showFallback(text);
  } finally {
    send.disabled = false; send.textContent = "Send feedback";
  }
});

async function syncLatestReleases() {
  const withRepos = PROJECTS.filter(p => p.repo && p.status === "available");
  await Promise.all(withRepos.map(async p => {
    try {
      const res = await fetch(`https://api.github.com/repos/${p.repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.tag_name) {
        p.version = data.tag_name;
        renderGrid();
      }
    } catch { /* fallback to configured version & all-rounder latest URL */ }
  }));
}

/* init */
/*$("#portfolioLink").href = $("#footPortfolio").href = CONFIG.portfolioUrl;*/
$("#owner").textContent = CONFIG.ownerName;
$("#year").textContent = new Date().getFullYear();
renderFilters(); renderGrid(); fillProjectSelect(); syncLatestReleases();
