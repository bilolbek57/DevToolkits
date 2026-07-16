/* =========================================================================
   DevToolkit — app.js
   Vanilla JS, no frameworks. Organized into small, reusable modules:
     - Icons          : inline SVG icon renderer
     - Storage         : thin LocalStorage wrapper
     - Toast           : notification helper
     - Tools registry  : metadata for every tool (used to build UI + search)
     - Router          : view switching
     - Favorites/Recent: LocalStorage-backed lists
     - Search          : instant fuzzy-ish search
     - Settings        : accent color / animations / data reset
     - Individual tool controllers, one per feature
   ========================================================================= */

(function () {
  "use strict";

  /* ============================== ICONS ================================ */
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1 1.55V21a2 2 0 01-4 0v-.09a1.7 1.7 0 00-1-1.55 1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.7 1.7 0 004.6 15a1.7 1.7 0 00-1.55-1H3a2 2 0 010-4h.09A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06A1.7 1.7 0 009 4.6a1.7 1.7 0 001-1.55V3a2 2 0 014 0v.09a1.7 1.7 0 001 1.55 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06A1.7 1.7 0 0019.4 9a1.7 1.7 0 001.55 1H21a2 2 0 010 4h-.09a1.7 1.7 0 00-1.55 1z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2s7 8.5 7 13a7 7 0 11-14 0c0-4.5 7-13 7-13z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4M7 4L3 8M7 4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 019.9-1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    braces: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3a2 2 0 00-2 2v3a2 2 0 01-2 2 2 2 0 012 2v3a2 2 0 002 2M16 3a2 2 0 012 2v3a2 2 0 002 2 2 2 0 00-2 2v3a2 2 0 01-2 2"/></svg>',
    qrcode: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM19 19h2v2h-2z"/></svg>',
    palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 000 20 3 3 0 003-3 2 2 0 012-2h1a3 3 0 003-3c0-6.6-4-12-9-12z"/></svg>',
    gradient: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 12h18"/></svg>',
    markdown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 15V9l3 3 3-3v6M17 9v6M14.5 12.5L17 15l2.5-2.5"/></svg>',
    binary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="6" height="6" rx="1"/><rect x="15" y="5" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/></svg>',
    type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>',
    timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18v10H3z"/><path d="M7 7v3M11 7v3M15 7v3M19 7v3"/></svg>',
    dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/><circle cx="12" cy="12" r="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  function renderIcons(root) {
    (root || document).querySelectorAll("i[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      if (ICONS[name] && !el.dataset.rendered) {
        el.innerHTML = ICONS[name];
        el.dataset.rendered = "1";
      }
    });
  }

  /* ============================== STORAGE =============================== */
  const STORE_KEYS = {
    favorites: "devtoolkit.favorites",
    recent: "devtoolkit.recent",
    accent: "devtoolkit.accent",
    animations: "devtoolkit.animations"
  };

  const Storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* storage may be unavailable (private browsing) — fail silently */
      }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) {}
    }
  };

  /* ============================== TOAST =================================== */
  let toastTimer = null;
  function showToast(message, isError) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.toggle("error", !!isError);
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function copyToClipboard(text, successMessage) {
    if (!text) { showToast("Nothing to copy", true); return; }
    const done = () => showToast(successMessage || "Copied to clipboard");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { showToast("Copy failed", true); }
    document.body.removeChild(ta);
  }

  /* ============================== TOOL REGISTRY ============================ */
  const CATEGORIES = {
    security: "Security",
    data: "Data",
    design: "Design",
    writing: "Writing",
    media: "Media",
    productivity: "Productivity",
    math: "Math"
  };

  const TOOLS = [
    { id: "password-generator", name: "Password Generator", desc: "Create strong, random passwords with full control.", icon: "shield", category: "security", featured: true },
    { id: "json-formatter", name: "JSON Formatter", desc: "Format, validate, minify and download JSON.", icon: "braces", category: "data", featured: true },
    { id: "qr-generator", name: "QR Code Generator", desc: "Turn text or links into scannable QR codes.", icon: "qrcode", category: "media", featured: true },
    { id: "color-palette", name: "Color Palette Generator", desc: "Generate, lock, and copy harmonious palettes.", icon: "palette", category: "design", featured: true },
    { id: "gradient-generator", name: "Gradient Generator", desc: "Build linear or radial CSS gradients visually.", icon: "gradient", category: "design", featured: true },
    { id: "markdown-preview", name: "Markdown Preview", desc: "Live markdown editor with instant HTML preview.", icon: "markdown", category: "writing", featured: true },
    { id: "base64-tool", name: "Base64 Encoder / Decoder", desc: "Convert text to and from Base64.", icon: "binary", category: "data", featured: false },
    { id: "text-utilities", name: "Text Utilities", desc: "Count, clean and transform text instantly.", icon: "text", category: "writing", featured: false },
    { id: "lorem-ipsum", name: "Lorem Ipsum Generator", desc: "Generate placeholder words, sentences or paragraphs.", icon: "type", category: "writing", featured: false },
    { id: "pomodoro-timer", name: "Pomodoro Timer", desc: "25/5 focus timer with progress ring & alerts.", icon: "timer", category: "productivity", featured: true },
    { id: "unit-converter", name: "Unit Converter", desc: "Convert length, weight, temperature, time & speed.", icon: "ruler", category: "math", featured: false },
    { id: "random-color", name: "Random Color Generator", desc: "Generate unlimited random colors on demand.", icon: "dice", category: "design", featured: false }
  ];
  const TOOL_MAP = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

  /* ============================== FAVORITES / RECENT ======================= */
  const FavoritesStore = {
    list() { return Storage.get(STORE_KEYS.favorites, []); },
    has(id) { return this.list().includes(id); },
    toggle(id) {
      let list = this.list();
      if (list.includes(id)) list = list.filter((x) => x !== id);
      else list.push(id);
      Storage.set(STORE_KEYS.favorites, list);
      return list.includes(id);
    },
    clear() { Storage.set(STORE_KEYS.favorites, []); }
  };

  const RecentStore = {
    list() { return Storage.get(STORE_KEYS.recent, []); },
    push(id) {
      let list = this.list().filter((x) => x !== id);
      list.unshift(id);
      list = list.slice(0, 8);
      Storage.set(STORE_KEYS.recent, list);
    },
    clear() { Storage.set(STORE_KEYS.recent, []); }
  };

  /* ============================== ROUTER ================================== */
  function navigate(viewId, opts) {
    opts = opts || {};
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const isTool = !!TOOL_MAP[viewId];
    const targetId = "view-" + viewId;
    const target = document.getElementById(targetId);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });
    document.querySelectorAll("#sidebarToolList button[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });

    if (isTool && !opts.silent) {
      RecentStore.push(viewId);
      refreshDynamicLists();
    }
    updateFavButtons();
    window.scrollTo({ top: 0, behavior: "auto" });
    closeMobileSidebar();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("show");
  }

  /* ============================== FAV BUTTON SYNC =========================== */
  function updateFavButtons() {
    document.querySelectorAll("[data-fav-toggle]").forEach((btn) => {
      const id = btn.getAttribute("data-fav-toggle");
      btn.classList.toggle("active", FavoritesStore.has(id));
    });
    document.querySelectorAll(".card-fav-btn").forEach((btn) => {
      const id = btn.getAttribute("data-fav-toggle");
      btn.classList.toggle("active", FavoritesStore.has(id));
    });
    const favCountEl = document.getElementById("favCount");
    if (favCountEl) favCountEl.textContent = FavoritesStore.list().length;
    const statFav = document.getElementById("statFavorites");
    if (statFav) statFav.setAttribute("data-count", FavoritesStore.list().length);
  }

  function toggleFavorite(id) {
    const nowFav = FavoritesStore.toggle(id);
    updateFavButtons();
    refreshDynamicLists();
    showToast(nowFav ? TOOL_MAP[id].name + " added to favorites" : TOOL_MAP[id].name + " removed from favorites");
  }

  /* ============================== CARD / LIST RENDERING ===================== */
  function toolCardHTML(tool) {
    return (
      '<div class="tool-card" data-open-tool="' + tool.id + '">' +
        '<div class="tool-card-top">' +
          '<div class="tool-icon"><i data-icon="' + tool.icon + '"></i></div>' +
          '<button class="card-fav-btn" data-fav-toggle="' + tool.id + '" aria-label="Toggle favorite"><i data-icon="star"></i></button>' +
        "</div>" +
        '<div>' +
          '<span class="tool-card-tag">' + CATEGORIES[tool.category] + '</span>' +
          "<h3>" + tool.name + "</h3>" +
          "<p>" + tool.desc + "</p>" +
        "</div>" +
      "</div>"
    );
  }

  function renderGrid(containerId, tools, emptyId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = tools.map(toolCardHTML).join("");
    renderIcons(el);
    updateFavButtons();
    if (emptyId) {
      const emptyEl = document.getElementById(emptyId);
      if (emptyEl) emptyEl.hidden = tools.length > 0;
    }
  }

  function refreshDynamicLists() {
    renderGrid("favoritesGrid", FavoritesStore.list().map((id) => TOOL_MAP[id]).filter(Boolean), "favoritesEmpty");
    renderGrid("recentGrid", RecentStore.list().map((id) => TOOL_MAP[id]).filter(Boolean), "recentEmpty");
  }

  function buildSidebarToolList() {
    const el = document.getElementById("sidebarToolList");
    el.innerHTML = TOOLS.map(
      (t) => '<li><button data-view="' + t.id + '"><i data-icon="' + t.icon + '"></i><span>' + t.name + "</span></button></li>"
    ).join("");
    renderIcons(el);
  }

  function buildFeaturedGrid() {
    renderGrid("featuredGrid", TOOLS.filter((t) => t.featured));
  }

  function buildAllToolsGrid(filterCategory) {
    const list = filterCategory && filterCategory !== "all" ? TOOLS.filter((t) => t.category === filterCategory) : TOOLS;
    renderGrid("allToolsGrid", list);
  }

  function buildCategoryGrid() {
    const el = document.getElementById("categoryGrid");
    const counts = {};
    TOOLS.forEach((t) => { counts[t.category] = (counts[t.category] || 0) + 1; });
    el.innerHTML = Object.keys(CATEGORIES).map((key) => {
      const icon = { security: "shield", data: "braces", design: "palette", writing: "markdown", media: "qrcode", productivity: "timer", math: "ruler" }[key];
      return (
        '<button class="category-card" data-category="' + key + '">' +
          '<div class="cat-icon"><i data-icon="' + icon + '"></i></div>' +
          "<h4>" + CATEGORIES[key] + "</h4>" +
          "<span>" + (counts[key] || 0) + " tool" + ((counts[key] || 0) === 1 ? "" : "s") + "</span>" +
        "</button>"
      );
    }).join("");
    renderIcons(el);
  }

  function buildCategoryFilters() {
    const el = document.getElementById("categoryFilters");
    const chips = [{ key: "all", label: "All tools" }].concat(Object.keys(CATEGORIES).map((k) => ({ key: k, label: CATEGORIES[k] })));
    el.innerHTML = chips.map((c, i) => '<button class="seg-btn' + (i === 0 ? " active" : "") + '" data-filter="' + c.key + '">' + c.label + "</button>").join("");
  }

  const FAQS = [
    { q: "Does DevToolkit send my data anywhere?", a: "No. Every tool runs entirely in your browser using vanilla JavaScript — passwords, JSON, text and colors never leave your device." },
    { q: "Do I need an account?", a: "No signup, no login. Favorites, recently used tools and settings are saved locally in your browser via LocalStorage." },
    { q: "Will my favorites sync across devices?", a: "Not yet — favorites and history are stored per-browser using LocalStorage, so they stay on the device you set them on." },
    { q: "Can I clear my saved data?", a: "Yes. Head to Settings → Your data to clear favorites, history, or reset everything back to defaults." },
    { q: "Is DevToolkit free to use?", a: "Yes, every tool is free and unlimited to use, with no rate limits since nothing touches a server." }
  ];

  function buildFAQ() {
    const el = document.getElementById("faqList");
    el.innerHTML = FAQS.map(
      (f, i) =>
        '<div class="faq-item' + (i === 0 ? " open" : "") + '">' +
          '<button class="faq-question">' + f.q + '<i data-icon="plus"></i></button>' +
          '<div class="faq-answer"><p>' + f.a + "</p></div>" +
        "</div>"
    ).join("");
    renderIcons(el);
    el.querySelectorAll(".faq-item").forEach((item) => {
      const answer = item.querySelector(".faq-answer");
      if (item.classList.contains("open")) answer.style.maxHeight = answer.scrollHeight + "px";
      item.querySelector(".faq-question").addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        el.querySelectorAll(".faq-item").forEach((other) => {
          other.classList.remove("open");
          other.querySelector(".faq-answer").style.maxHeight = null;
        });
        if (!isOpen) {
          item.classList.add("open");
          answer.style.maxHeight = answer.scrollHeight + "px";
        }
      });
    });
  }

  /* ============================== SEARCH =================================== */
  function searchTools(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (t) => t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || CATEGORIES[t.category].toLowerCase().includes(q)
    );
  }

  function searchResultItemHTML(t) {
    return (
      '<div class="search-result-item" data-open-tool="' + t.id + '">' +
        '<div class="sri-icon"><i data-icon="' + t.icon + '"></i></div>' +
        '<div><div class="sri-title">' + t.name + '</div><div class="sri-cat">' + CATEGORIES[t.category] + "</div></div>" +
      "</div>"
    );
  }

  function wireSearchInput(inputEl, resultsEl) {
    function render() {
      const results = searchTools(inputEl.value);
      if (!inputEl.value.trim()) { resultsEl.hidden = true; resultsEl.innerHTML = ""; return; }
      resultsEl.hidden = false;
      resultsEl.innerHTML = results.length
        ? results.map(searchResultItemHTML).join("")
        : '<div class="search-empty">No tools match "' + inputEl.value.replace(/</g, "&lt;") + '"</div>';
      renderIcons(resultsEl);
    }
    inputEl.addEventListener("input", render);
    inputEl.addEventListener("focus", render);
    document.addEventListener("click", (e) => {
      if (!resultsEl.contains(e.target) && e.target !== inputEl) resultsEl.hidden = true;
    });
    resultsEl.addEventListener("click", (e) => {
      const item = e.target.closest("[data-open-tool]");
      if (item) {
        openTool(item.getAttribute("data-open-tool"));
        inputEl.value = "";
        resultsEl.hidden = true;
      }
    });
  }

  function openTool(id) {
    if (!TOOL_MAP[id]) return;
    navigate(id);
  }

  /* ============================== SETTINGS ================================= */
  const ACCENTS = [
    { key: "blue", label: "Blue / Violet (default)", color: "#3B82F6" },
    { key: "violet", label: "Violet / Blue", color: "#7C3AED" },
    { key: "emerald", label: "Emerald / Blue", color: "#22C55E" },
    { key: "rose", label: "Rose / Violet", color: "#EF4444" },
    { key: "amber", label: "Amber / Rose", color: "#F59E0B" },
    { key: "cyan", label: "Cyan / Blue", color: "#06B6D4" }
  ];

  function applyAccent(key) {
    document.body.className = document.body.className.replace(/accent-\S+/g, "").trim();
    if (key && key !== "blue") document.body.classList.add("accent-" + key);
    Storage.set(STORE_KEYS.accent, key);
    document.querySelectorAll(".accent-swatch").forEach((el) => el.classList.toggle("active", el.dataset.key === key));
  }

  function buildAccentSwatches() {
    const el = document.getElementById("accentSwatches");
    const current = Storage.get(STORE_KEYS.accent, "blue");
    el.innerHTML = ACCENTS.map(
      (a) => '<button class="accent-swatch' + (a.key === current ? " active" : "") + '" data-key="' + a.key + '" title="' + a.label + '" style="background:' + a.color + '"></button>'
    ).join("");
    el.querySelectorAll(".accent-swatch").forEach((btn) => btn.addEventListener("click", () => applyAccent(btn.dataset.key)));
  }

  function applyAnimations(enabled) {
    document.body.classList.toggle("no-anim", !enabled);
    Storage.set(STORE_KEYS.animations, enabled);
  }

  /* ============================== ANIMATED STAT COUNTERS ==================== */
  function animateCounters() {
    document.querySelectorAll(".stat-num[data-count]").forEach((el) => {
      const target = parseFloat(el.getAttribute("data-count")) || 0;
      const suffix = el.getAttribute("data-suffix") || "";
      const duration = 900;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = value + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* expose for the rest of app.js (tool controllers appended below) */
  window.__DevToolkit = {
    ICONS, renderIcons, Storage, STORE_KEYS, showToast, copyToClipboard,
    CATEGORIES, TOOLS, TOOL_MAP, FavoritesStore, RecentStore, navigate, openTool,
    toggleFavorite, refreshDynamicLists, buildSidebarToolList, buildFeaturedGrid,
    buildAllToolsGrid, buildCategoryGrid, buildCategoryFilters, buildFAQ,
    searchTools, wireSearchInput, ACCENTS, applyAccent, buildAccentSwatches,
    applyAnimations, animateCounters, updateFavButtons
  };
})();

/* =========================================================================
   TOOL CONTROLLERS
   Each controller wires up one tool's DOM and is initialized once on load.
   ========================================================================= */
(function () {
  "use strict";
  const D = window.__DevToolkit;

  /* ------------------------------------------------------------------ *
   * 1. PASSWORD GENERATOR
   * ------------------------------------------------------------------ */
  const PasswordTool = (function () {
    const SETS = {
      upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      lower: "abcdefghijklmnopqrstuvwxyz",
      numbers: "0123456789",
      symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?/~"
    };

    function randomInt(max) {
      const arr = new Uint32Array(1);
      crypto.getRandomValues(arr);
      return arr[0] % max;
    }

    function generate() {
      const length = parseInt(document.getElementById("pwLength").value, 10);
      const useUpper = document.getElementById("pwUpper").checked;
      const useLower = document.getElementById("pwLower").checked;
      const useNumbers = document.getElementById("pwNumbers").checked;
      const useSymbols = document.getElementById("pwSymbols").checked;

      let pool = "";
      const required = [];
      if (useUpper) { pool += SETS.upper; required.push(SETS.upper); }
      if (useLower) { pool += SETS.lower; required.push(SETS.lower); }
      if (useNumbers) { pool += SETS.numbers; required.push(SETS.numbers); }
      if (useSymbols) { pool += SETS.symbols; required.push(SETS.symbols); }

      if (!pool) {
        D.showToast("Select at least one character type", true);
        return "";
      }

      const chars = [];
      // guarantee at least one char from each selected set, then fill randomly
      required.forEach((set) => chars.push(set[randomInt(set.length)]));
      while (chars.length < length) chars.push(pool[randomInt(pool.length)]);
      // shuffle (Fisher-Yates) so guaranteed chars aren't always first
      for (let i = chars.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      return chars.slice(0, length).join("");
    }

    function scorePassword(pw) {
      if (!pw) return 0;
      let score = 0;
      const variety = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((r) => r.test(pw)).length;
      score += variety * 15;
      score += Math.min(40, pw.length * 2);
      return Math.min(100, score);
    }

    function updateStrength(pw) {
      const score = scorePassword(pw);
      const fill = document.getElementById("pwStrengthFill");
      const label = document.getElementById("pwStrengthLabel");
      fill.style.width = score + "%";
      let text, color;
      if (score < 35) { text = "Weak"; color = "var(--danger)"; }
      else if (score < 65) { text = "Fair"; color = "#F59E0B"; }
      else if (score < 85) { text = "Strong"; color = "var(--primary)"; }
      else { text = "Excellent"; color = "var(--success)"; }
      fill.style.background = color;
      label.textContent = text;
      label.style.color = color;
    }

    function refresh() {
      const pw = generate();
      document.getElementById("pwOutput").value = pw;
      updateStrength(pw);
    }

    function init() {
      const lengthInput = document.getElementById("pwLength");
      lengthInput.addEventListener("input", () => {
        document.getElementById("pwLengthValue").textContent = lengthInput.value;
        lengthInput.style.setProperty("--fill", ((lengthInput.value - 4) / (64 - 4)) * 100 + "%");
        refresh();
      });
      ["pwUpper", "pwLower", "pwNumbers", "pwSymbols"].forEach((id) =>
        document.getElementById(id).addEventListener("change", refresh)
      );
      document.getElementById("pwGenerateBtn").addEventListener("click", refresh);
      document.getElementById("pwRegenBtn").addEventListener("click", refresh);
      document.getElementById("pwCopyBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("pwOutput").value, "Password copied")
      );
      lengthInput.style.setProperty("--fill", ((lengthInput.value - 4) / (64 - 4)) * 100 + "%");
      refresh();
    }

    return { init, refresh };
  })();

  /* ------------------------------------------------------------------ *
   * 2. JSON FORMATTER
   * ------------------------------------------------------------------ */
  const JsonTool = (function () {
    function setStatus(msg, ok) {
      const el = document.getElementById("jsonStatus");
      el.textContent = msg;
      el.className = "json-status " + (ok ? "ok" : "err");
    }

    function format() {
      const input = document.getElementById("jsonInput");
      try {
        const parsed = JSON.parse(input.value);
        input.value = JSON.stringify(parsed, null, 2);
        setStatus("Valid JSON", true);
      } catch (e) {
        setStatus("Invalid JSON: " + e.message, false);
      }
    }

    function minify() {
      const input = document.getElementById("jsonInput");
      try {
        const parsed = JSON.parse(input.value);
        input.value = JSON.stringify(parsed);
        setStatus("Minified", true);
      } catch (e) {
        setStatus("Invalid JSON: " + e.message, false);
      }
    }

    function download() {
      const input = document.getElementById("jsonInput");
      try {
        JSON.parse(input.value);
      } catch (e) {
        setStatus("Fix JSON before downloading", false);
        return;
      }
      const blob = new Blob([input.value], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "data.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      D.showToast("Downloaded data.json");
    }

    function init() {
      document.getElementById("jsonFormatBtn").addEventListener("click", format);
      document.getElementById("jsonMinifyBtn").addEventListener("click", minify);
      document.getElementById("jsonCopyBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("jsonInput").value, "JSON copied")
      );
      document.getElementById("jsonDownloadBtn").addEventListener("click", download);
      document.getElementById("jsonClearBtn").addEventListener("click", () => {
        document.getElementById("jsonInput").value = "";
        setStatus("", true);
      });
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 3. QR CODE GENERATOR
   * ------------------------------------------------------------------ */
  const QrTool = (function () {
    function draw() {
      const text = document.getElementById("qrInput").value || "https://example.com";
      const fg = document.getElementById("qrColor").value;
      const bg = document.getElementById("qrBg").value;
      const size = parseInt(document.getElementById("qrSize").value, 10);
      const canvas = document.getElementById("qrCanvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");

      let qr;
      try {
        qr = window.QRCodeGen.generate(text);
      } catch (e) {
        D.showToast("Text is too long for a QR code", true);
        return;
      }
      const modules = qr.modules;
      const count = qr.size;
      const quiet = 4;
      const cell = size / (count + quiet * 2);

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = fg;
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (modules[r][c]) {
            ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell + 0.5, cell + 0.5);
          }
        }
      }
    }

    function download() {
      const canvas = document.getElementById("qrCanvas");
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "qrcode.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      D.showToast("QR code downloaded");
    }

    function init() {
      document.getElementById("qrGenerateBtn").addEventListener("click", draw);
      document.getElementById("qrDownloadBtn").addEventListener("click", download);
      document.getElementById("qrColor").addEventListener("input", draw);
      document.getElementById("qrBg").addEventListener("input", draw);
      const sizeInput = document.getElementById("qrSize");
      sizeInput.addEventListener("input", () => {
        document.getElementById("qrSizeValue").textContent = sizeInput.value + "px";
        draw();
      });
      let debounce;
      document.getElementById("qrInput").addEventListener("input", () => {
        clearTimeout(debounce);
        debounce = setTimeout(draw, 250);
      });
      draw();
    }

    return { init, draw };
  })();

  /* ------------------------------------------------------------------ *
   * 4. COLOR PALETTE GENERATOR
   * ------------------------------------------------------------------ */
  const PaletteTool = (function () {
    let palette = [];
    const lockedIndexes = new Set();

    function randomHue() { return Math.floor(Math.random() * 360); }

    function hslToHex(h, s, l) {
      s /= 100; l /= 100;
      const k = (n) => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
      return "#" + toHex(f(0)) + toHex(f(8)) + toHex(f(4));
    }

    function hexToRgb(hex) {
      const n = parseInt(hex.slice(1), 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }

    function generatePalette() {
      const baseHue = randomHue();
      const newPalette = [];
      for (let i = 0; i < 5; i++) {
        if (lockedIndexes.has(i) && palette[i]) {
          newPalette.push(palette[i]);
          continue;
        }
        const hue = (baseHue + i * (360 / 5) + (Math.random() * 20 - 10)) % 360;
        const sat = 55 + Math.random() * 30;
        const light = 42 + Math.random() * 22;
        newPalette.push(hslToHex(hue, sat, light));
      }
      palette = newPalette;
      render();
    }

    function render() {
      const el = document.getElementById("paletteStrip");
      el.innerHTML = palette.map((hex, i) => {
        const rgb = hexToRgb(hex);
        const locked = lockedIndexes.has(i);
        return (
          '<div class="palette-swatch' + (locked ? " locked" : "") + '" style="background:' + hex + '" data-index="' + i + '">' +
            '<button class="ps-lock" data-lock="' + i + '" aria-label="Lock color"><i data-icon="' + (locked ? "lock" : "unlock") + '"></i></button>' +
            '<span class="ps-hex">' + hex.toUpperCase() + "</span>" +
            '<span class="ps-rgb">rgb(' + rgb.r + ", " + rgb.g + ", " + rgb.b + ")</span>" +
          "</div>"
        );
      }).join("");
      D.renderIcons(el);
    }

    function makeGradient() {
      if (palette.length < 2) return;
      const preview = document.getElementById("paletteGradientPreview");
      preview.hidden = false;
      preview.style.background = "linear-gradient(90deg, " + palette.join(", ") + ")";
    }

    function init() {
      document.getElementById("paletteGenerateBtn").addEventListener("click", generatePalette);
      document.getElementById("paletteGradientBtn").addEventListener("click", makeGradient);
      document.getElementById("paletteStrip").addEventListener("click", (e) => {
        const lockBtn = e.target.closest("[data-lock]");
        if (lockBtn) {
          const idx = parseInt(lockBtn.getAttribute("data-lock"), 10);
          if (lockedIndexes.has(idx)) lockedIndexes.delete(idx);
          else lockedIndexes.add(idx);
          render();
          return;
        }
        const swatch = e.target.closest(".palette-swatch");
        if (swatch) {
          const idx = parseInt(swatch.getAttribute("data-index"), 10);
          D.copyToClipboard(palette[idx].toUpperCase(), palette[idx].toUpperCase() + " copied");
        }
      });
      document.addEventListener("keydown", (e) => {
        const view = document.getElementById("view-color-palette");
        if (view && view.classList.contains("active") && e.code === "Space" && !/input|textarea|select/i.test(e.target.tagName)) {
          e.preventDefault();
          generatePalette();
        }
      });
      generatePalette();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 5. GRADIENT GENERATOR
   * ------------------------------------------------------------------ */
  const GradientTool = (function () {
    let type = "linear";

    function update() {
      const c1 = document.getElementById("gradColor1").value;
      const c2 = document.getElementById("gradColor2").value;
      const angle = document.getElementById("gradAngle").value;
      const css = type === "linear"
        ? "linear-gradient(" + angle + "deg, " + c1 + ", " + c2 + ")"
        : "radial-gradient(circle, " + c1 + ", " + c2 + ")";
      document.getElementById("gradientPreview").style.background = css;
      document.getElementById("gradCssOutput").textContent = "background: " + css + ";";
      document.getElementById("gradAngleRow").style.display = type === "linear" ? "" : "none";
    }

    function init() {
      ["gradColor1", "gradColor2", "gradAngle"].forEach((id) => document.getElementById(id).addEventListener("input", () => {
        if (id === "gradAngle") document.getElementById("gradAngleValue").textContent = document.getElementById("gradAngle").value + "°";
        update();
      }));
      document.getElementById("gradType").addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        document.querySelectorAll("#gradType .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        type = btn.dataset.type;
        update();
      });
      document.getElementById("gradCopyBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("gradCssOutput").textContent, "CSS copied")
      );
      update();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 6. MARKDOWN PREVIEW
   * ------------------------------------------------------------------ */
  const MarkdownTool = (function () {
    function escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function inline(text) {
      text = escapeHtml(text);
      text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
      text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      text = text.replace(/__([^_]+)__/g, "<strong>$1</strong>");
      text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      text = text.replace(/(^|[^\w])_([^_]+)_(?!\w)/g, "$1<em>$2</em>");
      text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
      return text;
    }

    function toHtml(md) {
      const lines = md.split("\n");
      let html = "";
      let inList = null; // 'ul' | 'ol' | null
      let inBlockquote = false;

      function closeList() { if (inList) { html += "</" + inList + ">"; inList = null; } }
      function closeQuote() { if (inBlockquote) { html += "</blockquote>"; inBlockquote = false; } }

      for (const raw of lines) {
        const line = raw;
        if (/^\s*$/.test(line)) { closeList(); closeQuote(); continue; }

        const heading = line.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
          closeList(); closeQuote();
          const level = heading[1].length;
          html += "<h" + level + ">" + inline(heading[2]) + "</h" + level + ">";
          continue;
        }

        if (/^>\s?/.test(line)) {
          if (!inBlockquote) { closeList(); html += "<blockquote>"; inBlockquote = true; }
          html += "<p>" + inline(line.replace(/^>\s?/, "")) + "</p>";
          continue;
        }
        closeQuote();

        const ul = line.match(/^\s*[-*]\s+(.*)$/);
        if (ul) {
          if (inList !== "ul") { closeList(); html += "<ul>"; inList = "ul"; }
          html += "<li>" + inline(ul[1]) + "</li>";
          continue;
        }
        const ol = line.match(/^\s*\d+\.\s+(.*)$/);
        if (ol) {
          if (inList !== "ol") { closeList(); html += "<ol>"; inList = "ol"; }
          html += "<li>" + inline(ol[1]) + "</li>";
          continue;
        }
        closeList();

        html += "<p>" + inline(line) + "</p>";
      }
      closeList();
      closeQuote();
      return html;
    }

    function render() {
      const md = document.getElementById("mdInput").value;
      document.getElementById("mdPreview").innerHTML = toHtml(md);
    }

    function init() {
      document.getElementById("mdInput").addEventListener("input", render);
      document.getElementById("mdCopyHtmlBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("mdPreview").innerHTML, "HTML copied")
      );
      render();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 7. BASE64 ENCODER / DECODER
   * ------------------------------------------------------------------ */
  const Base64Tool = (function () {
    function encode() {
      const input = document.getElementById("b64Input").value;
      try {
        const bytes = new TextEncoder().encode(input);
        let binary = "";
        bytes.forEach((b) => (binary += String.fromCharCode(b)));
        document.getElementById("b64Output").value = btoa(binary);
      } catch (e) {
        D.showToast("Could not encode text", true);
      }
    }

    function decode() {
      const input = document.getElementById("b64Output").value;
      try {
        const binary = atob(input.trim());
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        document.getElementById("b64Input").value = new TextDecoder().decode(bytes);
      } catch (e) {
        D.showToast("Invalid Base64 input", true);
      }
    }

    function init() {
      document.getElementById("b64EncodeBtn").addEventListener("click", encode);
      document.getElementById("b64DecodeBtn").addEventListener("click", decode);
      document.getElementById("b64CopyBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("b64Output").value, "Result copied")
      );
      document.getElementById("b64Input").addEventListener("input", encode);
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 8. TEXT UTILITIES
   * ------------------------------------------------------------------ */
  const TextUtilTool = (function () {
    function updateStats() {
      const text = document.getElementById("textUtilInput").value;
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      const chars = text.length;
      const charsNoSpace = text.replace(/\s/g, "").length;
      const sentences = (text.match(/[.!?]+(\s|$)/g) || []).length;
      const lines = text ? text.split("\n").length : 0;
      document.getElementById("statWords").textContent = words;
      document.getElementById("statChars").textContent = chars;
      document.getElementById("statCharsNoSpace").textContent = charsNoSpace;
      document.getElementById("statSentences").textContent = sentences;
      document.getElementById("statLines").textContent = lines;
    }

    function applyOp(op) {
      const el = document.getElementById("textUtilInput");
      let text = el.value;
      switch (op) {
        case "trim":
          text = text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
          break;
        case "upper": text = text.toUpperCase(); break;
        case "lower": text = text.toLowerCase(); break;
        case "capitalize":
          text = text.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
          break;
        case "reverse": text = text.split("").reverse().join(""); break;
      }
      el.value = text;
      updateStats();
    }

    function init() {
      document.getElementById("textUtilInput").addEventListener("input", updateStats);
      document.querySelectorAll("[data-textop]").forEach((btn) =>
        btn.addEventListener("click", () => applyOp(btn.getAttribute("data-textop")))
      );
      document.getElementById("textUtilCopyBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("textUtilInput").value, "Text copied")
      );
      updateStats();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 9. LOREM IPSUM GENERATOR
   * ------------------------------------------------------------------ */
  const LoremTool = (function () {
    const WORDS = ("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna " +
      "aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure " +
      "in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt " +
      "culpa qui officia deserunt mollit anim id est laborum").split(" ");
    let type = "words";

    function randomWord() { return WORDS[Math.floor(Math.random() * WORDS.length)]; }

    function makeSentence(minWords, maxWords) {
      const count = minWords + Math.floor(Math.random() * (maxWords - minWords));
      const words = Array.from({ length: count }, randomWord);
      let sentence = words.join(" ");
      sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
      return sentence;
    }

    function makeParagraph() {
      const count = 4 + Math.floor(Math.random() * 3);
      return Array.from({ length: count }, () => makeSentence(6, 14)).join(" ");
    }

    function generate() {
      const count = parseInt(document.getElementById("loremCount").value, 10);
      let output = "";
      if (type === "words") output = Array.from({ length: count }, randomWord).join(" ");
      else if (type === "sentences") output = Array.from({ length: count }, () => makeSentence(6, 14)).join(" ");
      else output = Array.from({ length: count }, makeParagraph).join("\n\n");
      document.getElementById("loremOutput").textContent = output;
      return output;
    }

    function init() {
      document.getElementById("loremType").addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        document.querySelectorAll("#loremType .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        type = btn.dataset.type;
        const range = { words: [1, 100], sentences: [1, 30], paragraphs: [1, 15] }[type];
        const countInput = document.getElementById("loremCount");
        countInput.min = range[0];
        countInput.max = range[1];
        countInput.value = Math.min(countInput.value, range[1]);
        document.getElementById("loremCountValue").textContent = countInput.value;
        generate();
      });
      const countInput = document.getElementById("loremCount");
      countInput.addEventListener("input", () => {
        document.getElementById("loremCountValue").textContent = countInput.value;
        generate();
      });
      document.getElementById("loremGenerateBtn").addEventListener("click", generate);
      document.getElementById("loremCopyBtn").addEventListener("click", () =>
        D.copyToClipboard(document.getElementById("loremOutput").textContent, "Lorem ipsum copied")
      );
      generate();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 10. POMODORO TIMER
   * ------------------------------------------------------------------ */
  const PomodoroTool = (function () {
    const DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
    let mode = "focus";
    let remaining = DURATIONS.focus;
    let timerId = null;
    let running = false;
    const CIRCUMFERENCE = 2 * Math.PI * 108;

    function formatTime(sec) {
      const m = Math.floor(sec / 60).toString().padStart(2, "0");
      const s = Math.floor(sec % 60).toString().padStart(2, "0");
      return m + ":" + s;
    }

    function updateDisplay() {
      document.getElementById("pomodoroTime").textContent = formatTime(remaining);
      const total = DURATIONS[mode];
      const progress = 1 - remaining / total;
      const ring = document.getElementById("pomodoroRing");
      ring.style.strokeDasharray = CIRCUMFERENCE;
      ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
    }

    function setMode(newMode) {
      mode = newMode;
      remaining = DURATIONS[mode];
      pause();
      updateDisplay();
      document.getElementById("pomodoroStatus").textContent = "Ready when you are.";
      document.querySelectorAll(".pomodoro-modes .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    }

    function tick() {
      remaining--;
      updateDisplay();
      if (remaining <= 0) {
        pause();
        notifyDone();
      }
    }

    function notifyDone() {
      document.getElementById("pomodoroStatus").textContent = mode === "focus" ? "Focus session complete — take a break!" : "Break's over — back to focus.";
      D.showToast("Pomodoro finished!");
      if ("Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification("DevToolkit Pomodoro", { body: mode === "focus" ? "Focus session complete — take a break!" : "Break's over. Time to focus." });
        } else if (Notification.permission !== "denied") {
          Notification.requestPermission();
        }
      }
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } catch (e) { /* audio not available */ }
    }

    function start() {
      if (running) return;
      running = true;
      document.getElementById("pomodoroStatus").textContent = mode === "focus" ? "Focusing…" : "On a break…";
      timerId = setInterval(tick, 1000);
    }

    function pause() {
      running = false;
      clearInterval(timerId);
    }

    function reset() {
      pause();
      remaining = DURATIONS[mode];
      updateDisplay();
      document.getElementById("pomodoroStatus").textContent = "Ready when you are.";
    }

    function init() {
      document.querySelectorAll(".pomodoro-modes .seg-btn").forEach((btn) =>
        btn.addEventListener("click", () => setMode(btn.dataset.mode))
      );
      document.getElementById("pomodoroStartBtn").addEventListener("click", start);
      document.getElementById("pomodoroPauseBtn").addEventListener("click", pause);
      document.getElementById("pomodoroResetBtn").addEventListener("click", reset);
      updateDisplay();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 11. UNIT CONVERTER
   * ------------------------------------------------------------------ */
  const UnitTool = (function () {
    const UNITS = {
      length: { base: "m", units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 } },
      weight: { base: "kg", units: { mg: 0.000001, g: 0.001, kg: 1, t: 1000, oz: 0.0283495, lb: 0.453592 } },
      time: { base: "s", units: { ms: 0.001, s: 1, min: 60, hr: 3600, day: 86400, week: 604800 } },
      speed: { base: "m/s", units: { "m/s": 1, "km/h": 0.277778, mph: 0.44704, knot: 0.514444, "ft/s": 0.3048 } },
      temperature: { base: "C", units: { C: "c", F: "f", K: "k" } }
    };
    let category = "length";

    function convertTemp(value, from, to) {
      let celsius;
      if (from === "C") celsius = value;
      else if (from === "F") celsius = (value - 32) * (5 / 9);
      else celsius = value - 273.15;

      if (to === "C") return celsius;
      if (to === "F") return celsius * (9 / 5) + 32;
      return celsius + 273.15;
    }

    function populateSelects() {
      const fromSel = document.getElementById("unitFromSelect");
      const toSel = document.getElementById("unitToSelect");
      const unitKeys = Object.keys(UNITS[category].units);
      const options = unitKeys.map((u) => '<option value="' + u + '">' + u + "</option>").join("");
      fromSel.innerHTML = options;
      toSel.innerHTML = options;
      fromSel.selectedIndex = 0;
      toSel.selectedIndex = Math.min(1, unitKeys.length - 1);
    }

    function convert() {
      const fromUnit = document.getElementById("unitFromSelect").value;
      const toUnit = document.getElementById("unitToSelect").value;
      const value = parseFloat(document.getElementById("unitFromValue").value);
      const toField = document.getElementById("unitToValue");
      if (isNaN(value)) { toField.value = ""; return; }

      if (category === "temperature") {
        toField.value = roundResult(convertTemp(value, fromUnit, toUnit));
        return;
      }
      const units = UNITS[category].units;
      const baseValue = value * units[fromUnit];
      const result = baseValue / units[toUnit];
      toField.value = roundResult(result);
    }

    function roundResult(n) {
      if (!isFinite(n)) return "";
      const rounded = Math.round(n * 1e6) / 1e6;
      return rounded.toString();
    }

    function init() {
      document.getElementById("unitCategory").addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        document.querySelectorAll("#unitCategory .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        category = btn.dataset.cat;
        populateSelects();
        convert();
      });
      document.getElementById("unitFromValue").addEventListener("input", convert);
      document.getElementById("unitFromSelect").addEventListener("change", convert);
      document.getElementById("unitToSelect").addEventListener("change", convert);
      document.getElementById("unitSwapBtn").addEventListener("click", () => {
        const fromSel = document.getElementById("unitFromSelect");
        const toSel = document.getElementById("unitToSelect");
        const tmp = fromSel.value;
        fromSel.value = toSel.value;
        toSel.value = tmp;
        convert();
      });
      populateSelects();
      convert();
    }

    return { init };
  })();

  /* ------------------------------------------------------------------ *
   * 12. RANDOM COLOR GENERATOR
   * ------------------------------------------------------------------ */
  const RandomColorTool = (function () {
    function randomHex() {
      return "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
    }
    function hexToRgb(hex) {
      const n = parseInt(hex.slice(1), 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }
    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;
      if (max === min) { h = s = 0; }
      else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          default: h = (r - g) / d + 4;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    function generate() {
      const hex = randomHex();
      const rgb = hexToRgb(hex);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      document.getElementById("randomColorSwatch").style.background = hex;
      document.getElementById("randomColorHex").textContent = hex.toUpperCase();
      document.getElementById("randomColorRgb").textContent = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
      document.getElementById("randomColorHsl").textContent = "hsl(" + hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)";
    }

    function init() {
      document.getElementById("randomColorBtn").addEventListener("click", generate);
      document.querySelectorAll("[data-copy-target]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const target = document.getElementById(btn.getAttribute("data-copy-target"));
          D.copyToClipboard(target.textContent, target.textContent + " copied");
        })
      );
      document.addEventListener("keydown", (e) => {
        const view = document.getElementById("view-random-color");
        if (view && view.classList.contains("active") && e.code === "Space" && !/input|textarea|select/i.test(e.target.tagName)) {
          e.preventDefault();
          generate();
        }
      });
      generate();
    }

    return { init };
  })();

  window.__DevToolkitTools = {
    PasswordTool, JsonTool, QrTool, PaletteTool, GradientTool, MarkdownTool,
    Base64Tool, TextUtilTool, LoremTool, PomodoroTool, UnitTool, RandomColorTool
  };
})();

/* =========================================================================
   INITIALIZATION — wires navigation, search, settings and every tool once
   the DOM is ready.
   ========================================================================= */
(function () {
  "use strict";
  const D = window.__DevToolkit;
  const T = window.__DevToolkitTools;

  function initNavigation() {
    document.querySelectorAll(".nav-item[data-view], #sidebarToolList button[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => D.navigate(btn.getAttribute("data-view")));
    });
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-open-tool]");
      if (opener) D.openTool(opener.getAttribute("data-open-tool"));

      const favBtn = e.target.closest("[data-fav-toggle]");
      if (favBtn) {
        e.stopPropagation();
        D.toggleFavorite(favBtn.getAttribute("data-fav-toggle"));
      }

      const jumpBtn = e.target.closest("[data-jump]");
      if (jumpBtn) D.openTool(jumpBtn.getAttribute("data-jump"));

      const catCard = e.target.closest("[data-category]");
      if (catCard) {
        D.navigate("all-tools");
        setTimeout(() => {
          const filterBtn = document.querySelector('#categoryFilters [data-filter="' + catCard.getAttribute("data-category") + '"]');
          if (filterBtn) filterBtn.click();
        }, 0);
      }

      const footerViewBtn = e.target.closest(".footer-link[data-view]");
      if (footerViewBtn) D.navigate(footerViewBtn.getAttribute("data-view"));
    });

    document.getElementById("gotoSettings").addEventListener("click", (e) => {
      e.preventDefault();
      D.navigate("settings");
    });
  }

  function initMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const toggle = document.getElementById("sidebarToggle");
    toggle.addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("open");
      backdrop.classList.toggle("show", isOpen);
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    backdrop.addEventListener("click", () => {
      sidebar.classList.remove("open");
      backdrop.classList.remove("show");
      toggle.setAttribute("aria-expanded", "false");
    });
  }

  function initSearch() {
    D.wireSearchInput(document.getElementById("globalSearch"), document.getElementById("searchResults"));

    const heroInput = document.getElementById("heroSearch");
    function goToFirstMatch() {
      const results = D.searchTools(heroInput.value);
      if (results.length) D.openTool(results[0].id);
      else D.showToast("No tool matches that search", true);
    }
    document.getElementById("heroSearchBtn").addEventListener("click", goToFirstMatch);
    heroInput.addEventListener("keydown", (e) => { if (e.key === "Enter") goToFirstMatch(); });

    // "/" focuses the top search bar, like many dev tools
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/input|textarea|select/i.test(e.target.tagName)) {
        e.preventDefault();
        document.getElementById("globalSearch").focus();
      }
      if (e.key === "Escape") {
        document.getElementById("searchResults").hidden = true;
        document.activeElement.blur();
      }
    });
  }

  function initCategoryFilters() {
    D.buildCategoryFilters();
    document.getElementById("categoryFilters").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      document.querySelectorAll("#categoryFilters .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      D.buildAllToolsGrid(btn.getAttribute("data-filter"));
    });
  }

  function initSettings() {
    D.buildAccentSwatches();
    const savedAccent = D.Storage.get(D.STORE_KEYS.accent, "blue");
    D.applyAccent(savedAccent);

    const savedAnimations = D.Storage.get(D.STORE_KEYS.animations, true);
    document.getElementById("animationsToggle").checked = savedAnimations;
    D.applyAnimations(savedAnimations);
    document.getElementById("animationsToggle").addEventListener("change", (e) => D.applyAnimations(e.target.checked));

    document.getElementById("themeAccentBtn").addEventListener("click", () => D.navigate("settings"));

    document.getElementById("clearFavoritesBtn").addEventListener("click", () => {
      D.FavoritesStore.clear();
      D.updateFavButtons();
      D.refreshDynamicLists();
      D.showToast("Favorites cleared");
    });
    document.getElementById("clearHistoryBtn").addEventListener("click", () => {
      D.RecentStore.clear();
      D.refreshDynamicLists();
      D.showToast("History cleared");
    });
    document.getElementById("clearRecentBtn").addEventListener("click", () => {
      D.RecentStore.clear();
      D.refreshDynamicLists();
      D.showToast("History cleared");
    });
    document.getElementById("clearAllBtn").addEventListener("click", () => {
      if (!confirm("This clears favorites, history and preferences from this browser. Continue?")) return;
      D.FavoritesStore.clear();
      D.RecentStore.clear();
      D.Storage.remove(D.STORE_KEYS.accent);
      D.Storage.remove(D.STORE_KEYS.animations);
      D.applyAccent("blue");
      D.applyAnimations(true);
      document.getElementById("animationsToggle").checked = true;
      D.updateFavButtons();
      D.refreshDynamicLists();
      D.showToast("All local data reset");
    });
  }

  function initStaticContent() {
    D.renderIcons(document);
    D.buildSidebarToolList();
    D.buildFeaturedGrid();
    D.buildCategoryGrid();
    D.buildAllToolsGrid("all");
    D.buildFAQ();
    D.refreshDynamicLists();
    D.updateFavButtons();
    D.renderIcons(document);
    document.getElementById("footerYear").textContent = new Date().getFullYear();
    D.animateCounters();
  }

  function initTools() {
    T.PasswordTool.init();
    T.JsonTool.init();
    T.QrTool.init();
    T.PaletteTool.init();
    T.GradientTool.init();
    T.MarkdownTool.init();
    T.Base64Tool.init();
    T.TextUtilTool.init();
    T.LoremTool.init();
    T.PomodoroTool.init();
    T.UnitTool.init();
    T.RandomColorTool.init();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initStaticContent();
    initNavigation();
    initMobileSidebar();
    initSearch();
    initCategoryFilters();
    initSettings();
    initTools();
  });
})();
