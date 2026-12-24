/* Prompt Lexicon client — vanilla JS, no build step. */
(function () {
  "use strict";

  const DOMAINS = {
    core: { name: "Core Prompting", color: "var(--d-core)" },
    software: { name: "Software Engineering", color: "var(--d-software)" },
    website: { name: "Websites & UI", color: "var(--d-website)" },
    game: { name: "Game Design", color: "var(--d-game)" },
    "3d": { name: "3D Modeling", color: "var(--d-3d)" },
    animation: { name: "Animation & Motion", color: "var(--d-animation)" },
    images: { name: "Image Generation", color: "var(--d-images)" },
  };

  // ---------- theme ----------
  function initTheme() {
    const stored = localStorage.getItem("pl-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = stored || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeIcon(theme);
  }
  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("pl-theme", next);
    updateThemeIcon(next);
  }
  function updateThemeIcon(theme) {
    const btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    btn.textContent = theme === "dark" ? "☀" : "☾";
  }

  // ---------- copy ----------
  function initCopy() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      const text = btn.getAttribute("data-copy") || "";
      navigator.clipboard.writeText(text).then(() => {
        const prev = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = prev;
          btn.classList.remove("copied");
        }, 1400);
      }).catch(() => {});
    });
  }

  // ---------- helpers ----------
  function escapeHtml(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function normalize(s) {
    return String(s ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
  }
  function scoreEntry(e, query) {
    const q = normalize(query);
    if (!q) return 1;
    const tokens = q.split(/\s+/).filter(Boolean);
    const fields = [
      { text: normalize(e.term), weight: 10 },
      { text: (e.aliases || []).map(normalize).join(" "), weight: 6 },
      { text: normalize(e.summary), weight: 3 },
      { text: (e.tags || []).join(" "), weight: 2 },
      { text: normalize(e.slug), weight: 8 },
    ];
    let score = 0;
    for (const token of tokens) {
      let best = 0;
      for (const f of fields) {
        if (f.text === token) best = Math.max(best, f.weight * 3);
        else if (f.text.split(/[\s\-/]+/).some((w) => w.startsWith(token))) best = Math.max(best, f.weight * 2);
        else if (f.text.includes(token)) best = Math.max(best, f.weight);
      }
      if (best === 0) return 0;
      score += best;
    }
    if (normalize(e.term).includes(q)) score += 25;
    return score;
  }

  let INDEX = null;
  async function loadIndex() {
    if (INDEX) return INDEX;
    try {
      const res = await fetch("/api/search-index.json");
      INDEX = await res.json();
    } catch (err) {
      INDEX = [];
    }
    return INDEX;
  }

  function renderResultRow(e) {
    const dot = DOMAINS[e.domain] ? DOMAINS[e.domain].color : "var(--muted)";
    return `<a class="row" href="/word/${encodeURIComponent(e.slug)}/">
      <span class="dot" style="background:${dot}"></span>
      <span class="term">${escapeHtml(e.term)}</span>
      <span class="summary">${escapeHtml(e.summary)}</span>
    </a>`;
  }

  // ---------- home search ----------
  async function initHomeSearch() {
    const input = document.querySelector("[data-home-search]");
    if (!input) return;
    const box = document.querySelector("[data-home-results]");
    const index = await loadIndex();
    let active = -1;
    function update() {
      const q = input.value.trim();
      if (!q) { box.classList.remove("open"); box.innerHTML = ""; active = -1; return; }
      const scored = index
        .map((e) => ({ e, s: scoreEntry(e, q) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.e.term.localeCompare(b.e.term))
        .slice(0, 8);
      if (!scored.length) {
        box.innerHTML = `<div class="row"><span class="summary">No matches. Try a different word or <a href="/contribute/">suggest one</a>.</span></div>`;
        box.classList.add("open");
        return;
      }
      box.innerHTML = scored.map((x) => renderResultRow(x.e)).join("");
      box.classList.add("open");
      active = -1;
    }
    input.addEventListener("input", update);
    input.addEventListener("keydown", (e) => {
      const rows = box.querySelectorAll(".row");
      if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, rows.length - 1); highlight(rows, active); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); highlight(rows, active); }
      else if (e.key === "Enter") {
        if (active >= 0 && rows[active]) rows[active].click();
        else if (rows[0]) rows[0].click();
      } else if (e.key === "Escape") { input.value = ""; update(); input.blur(); }
    });
    function highlight(rows, i) { rows.forEach((r, idx) => r.classList.toggle("active", idx === i)); }
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-home-search-wrap]")) { box.classList.remove("open"); }
    });
  }

  // ---------- explore page ----------
  async function initExplore() {
    const grid = document.querySelector("[data-explore-grid]");
    if (!grid) return;
    const index = await loadIndex();
    const params = new URLSearchParams(location.search);
    const searchInput = document.querySelector("[data-explore-search]");
    const countEl = document.querySelector("[data-result-count]");
    const domainChips = document.querySelectorAll("[data-domain-chip]");
    const intentChips = document.querySelectorAll("[data-intent-chip]");
    const state = {
      q: params.get("q") || "",
      domain: params.get("domain") || "all",
      intent: params.get("intent") || "all",
    };
    if (searchInput) searchInput.value = state.q;
    function syncChips() {
      domainChips.forEach((c) => c.classList.toggle("active", c.dataset.domainChip === state.domain));
      intentChips.forEach((c) => c.classList.toggle("active", c.dataset.intentChip === state.intent));
    }
    function render() {
      const scored = state.q
        ? index.map((e) => ({ e, s: scoreEntry(e, state.q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.e.term.localeCompare(b.e.term)).map((x) => x.e)
        : index.filter((e) => true).sort((a, b) => a.term.localeCompare(b.term));
      const filtered = scored.filter((e) => {
        if (state.domain !== "all" && e.domain !== state.domain) return false;
        if (state.intent !== "all" && !(e.tags || []).includes(state.intent)) return false;
        return true;
      });
      if (!filtered.length) {
        grid.innerHTML = `<div class="empty"><div class="title">No words match.</div><p>Try a broader search, or <a href="/contribute/">suggest a word</a>.</p></div>`;
      } else {
        grid.innerHTML = filtered.map((e) => {
          const dot = DOMAINS[e.domain] ? DOMAINS[e.domain].color : "var(--muted)";
          return `<a class="entry-card" href="/word/${encodeURIComponent(e.slug)}/">
            <div class="term">${escapeHtml(e.term)}</div>
            <div class="meta">
              <span class="badge" style="border-color:${dot};color:${dot}">${escapeHtml(DOMAINS[e.domain]?.name || e.domain)}</span>
              <span class="badge">${escapeHtml(e.type)}</span>
            </div>
            <div class="summary">${escapeHtml(e.summary)}</div>
            <div class="tags">${(e.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>
          </a>`;
        }).join("");
      }
      if (countEl) countEl.textContent = `${filtered.length} of ${index.length} words`;
      const url = new URL(location.href);
      if (state.q) url.searchParams.set("q", state.q); else url.searchParams.delete("q");
      if (state.domain !== "all") url.searchParams.set("domain", state.domain); else url.searchParams.delete("domain");
      if (state.intent !== "all") url.searchParams.set("intent", state.intent); else url.searchParams.delete("intent");
      history.replaceState(null, "", url);
      syncChips();
    }
    if (searchInput) searchInput.addEventListener("input", (e) => { state.q = e.target.value; render(); });
    domainChips.forEach((c) => c.addEventListener("click", () => { state.domain = c.dataset.domainChip; render(); }));
    intentChips.forEach((c) => c.addEventListener("click", () => { state.intent = c.dataset.intentChip; render(); }));
    render();
  }

  // ---------- word page: highlight + copy already wired ----------
  function initWordPage() {
    // nothing extra; copy + theme handled globally
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initCopy();
    const themeBtn = document.querySelector("[data-theme-toggle]");
    if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
    const menuBtn = document.querySelector("[data-menu-toggle]");
    const nav = document.querySelector(".nav");
    if (menuBtn && nav) menuBtn.addEventListener("click", () => nav.classList.toggle("open"));
    initHomeSearch();
    initExplore();
    initWordPage();

    // "/" focuses primary search if present
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/input|textarea/i.test(document.activeElement?.tagName || "")) {
        const s = document.querySelector("[data-home-search], [data-explore-search]");
        if (s) { e.preventDefault(); s.focus(); }
      }
    });
  });
})();
