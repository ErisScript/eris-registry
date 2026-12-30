const resultsEl = document.getElementById("results");
const emptyEl = document.getElementById("empty-state");
const countEl = document.getElementById("pkg-count");
const inputEl = document.getElementById("search-input");
const modal = document.getElementById("detail-modal");
const mClose = document.getElementById("m-close");
const mCopy = document.getElementById("m-copy");

let items = [];

// Lightweight Fuse-style fuzzy scorer (zero external CDN dependencies).
function scoreMatch(pkg, q) {
  if (!q) return 1;
  const hayName = pkg.name.toLowerCase();
  const hayDesc = (pkg.description || "").toLowerCase();
  const hayKw = (pkg.keywords || []).join(" ").toLowerCase();
  let score = 0;
  for (const term of q.split(/\s+/).filter(Boolean)) {
    if (hayName === term) score += 100;
    else if (hayName.startsWith(term)) score += 60;
    else if (hayName.includes(term)) score += 40;
    else if (hayKw.includes(term)) score += 25;
    else if (hayDesc.includes(term)) score += 15;
    else {
      // Subsequence fallback
      let ti = 0;
      for (let i = 0; i < hayName.length && ti < term.length; i++) {
        if (hayName[i] === term[ti]) ti++;
      }
      if (ti === term.length) score += 5;
      else return 0;
    }
  }
  return score;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function openModal(pkg) {
  document.getElementById("m-name").textContent = pkg.name;
  document.getElementById("m-latest").textContent = `v${pkg.latest}`;
  document.getElementById("m-desc").textContent = pkg.description;
  const cmd = `eris install ${pkg.name}`;
  document.getElementById("m-cmd").textContent = cmd;
  document.getElementById("m-meta").innerHTML =
    `License: <strong>${esc(pkg.license)}</strong> · ` +
    `Authors: ${esc((pkg.authors || []).join(", "))} · ` +
    `<a href="${esc(pkg.repository)}" target="_blank" rel="noreferrer">GitHub Repository</a>`;
  document.getElementById("m-keywords").innerHTML = (pkg.keywords || [])
    .map((k) => `<span class="tag">${esc(k)}</span>`).join("");
  const vers = Object.entries(pkg.versions || {}).sort((a, b) => b[0].localeCompare(a[0]));
  document.getElementById("m-versions").innerHTML = vers.map(([v, info]) =>
    `<div class="ver-row"><code>${esc(v)}</code><span>${esc(info.tag)} · eris ${esc(info.eris)}</span></div>`
  ).join("");
  mCopy.textContent = "Copy";
  mCopy.onclick = async () => {
    try { await navigator.clipboard.writeText(cmd); mCopy.textContent = "Copied!"; } catch {}
  };
  modal.showModal();
}

function render(q) {
  const query = q.trim().toLowerCase();
  const filtered = items
    .map((pkg) => ({ pkg, score: scoreMatch(pkg, query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.pkg.name.localeCompare(b.pkg.name))
    .map((x) => x.pkg);

  countEl.textContent = `${filtered.length} package${filtered.length === 1 ? "" : "s"}`;
  if (filtered.length === 0) {
    resultsEl.innerHTML = "";
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;
  resultsEl.innerHTML = "";
  for (const pkg of filtered) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-top">
        <span class="card-title">${esc(pkg.name)}</span>
        <span class="version-badge">v${esc(pkg.latest)}</span>
      </div>
      <p class="card-desc">${esc(pkg.description)}</p>
      <div class="tag-row">${(pkg.keywords || []).slice(0, 4).map((k) => `<span class="tag">${esc(k)}</span>`).join("")}</div>
      <div class="card-foot"><span>${esc(pkg.license)}</span><code>eris install ${esc(pkg.name)}</code></div>
    `;
    card.addEventListener("click", () => openModal(pkg));
    resultsEl.appendChild(card);
  }
}

mClose.addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
inputEl.addEventListener("input", () => render(inputEl.value));

fetch("data/search.json")
  .then((r) => r.json())
  .then((data) => {
    items = data.items || [];
    render("");
  })
  .catch(() => {
    items = [];
    render("");
  });
