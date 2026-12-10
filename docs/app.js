/* Inside Abhinav's Projects — renders docs/data.js (132 projects).
   Decorative per-project artwork is generated from each project's name + category palette. */
(function () {
  "use strict";
  var PROJECTS = (window.SITE && window.SITE.projects) || [];
  var GLOSSARY = window.GLOSSARY || [];
  var bySlug = {};
  PROJECTS.forEach(function (p) { bySlug[p.slug] = p; });

  var CAT_ICON = {
    "Websites & web apps": "🌐", "AI & machine learning": "🤖", "Games & play": "🎮",
    "CLI & terminal tools": "⌨️", "Libraries, APIs & MCP servers": "🧩",
    "Learning & reference sites": "📚", "Data, maps & analysis": "🗺️",
    "Hardware, mobile & desktop": "📱", "Package distribution & profiles": "📦"
  };
  var CAT_PALETTE = {
    "Websites & web apps": ["#4f46e5", "#2563eb", "#22d3ee"],
    "AI & machine learning": ["#7c3aed", "#c026d3", "#f472b6"],
    "Games & play": ["#d97706", "#e11d48", "#f59e0b"],
    "CLI & terminal tools": ["#059669", "#0d9488", "#2dd4bf"],
    "Libraries, APIs & MCP servers": ["#0369a1", "#4f46e5", "#38bdf8"],
    "Learning & reference sites": ["#ca8a04", "#ea580c", "#fbbf24"],
    "Data, maps & analysis": ["#0284c7", "#059669", "#22d3ee"],
    "Hardware, mobile & desktop": ["#db2777", "#7c3aed", "#f472b6"],
    "Package distribution & profiles": ["#475569", "#0369a1", "#64748b"]
  };
  var LANG_COLOR = {
    JavaScript: "#f59e0b", TypeScript: "#60a5fa", HTML: "#fb923c", CSS: "#a78bfa",
    Python: "#2dd4bf", "C#": "#c084fc", Rust: "#fb923c", Go: "#22d3ee", Swift: "#f472b6",
    Ruby: "#f87171", Dart: "#38bdf8", Sass: "#f472b6", "Jupyter Notebook": "#a3e635"
  };

  /* ---------- generative artwork ---------- */
  var artSeq = 0;
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function art(p, variant) {
    var pal = CAT_PALETTE[p.category] || CAT_PALETTE["Websites & web apps"];
    var r = rng(hashStr(p.slug + variant));
    var id = "g" + (artSeq++);
    var W = variant === "hero" ? 1200 : 600, H = variant === "hero" ? 420 : 240;
    var circles = "", dots = "", rings = "";
    for (var i = 0; i < 4; i++) {
      var cx = Math.round(r() * W), cy = Math.round(r() * H), rad = 60 + Math.round(r() * (variant === "hero" ? 220 : 130));
      circles += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="url(#' + id + i + ')"/>';
    }
    var defs = "";
    for (var j = 0; j < 4; j++) {
      defs += '<radialGradient id="' + id + j + '"><stop offset="0%" stop-color="' + pal[j % pal.length] + '" stop-opacity=".85"/><stop offset="100%" stop-color="' + pal[j % pal.length] + '" stop-opacity="0"/></radialGradient>';
    }
    defs += '<linearGradient id="' + id + 'bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b0f1d"/><stop offset="60%" stop-color="' + pal[0] + '" stop-opacity=".55"/><stop offset="100%" stop-color="' + pal[1] + '" stop-opacity=".35"/></linearGradient>';
    for (var d = 0; d < 26; d++) {
      dots += '<circle cx="' + Math.round(r() * W) + '" cy="' + Math.round(r() * H) + '" r="' + (1 + Math.round(r() * 2)) + '" fill="#ffffff" opacity="' + (0.15 + r() * 0.5).toFixed(2) + '"/>';
    }
    var rx = Math.round(r() * W), ry = Math.round(r() * H);
    for (var k = 0; k < 3; k++) {
      rings += '<circle cx="' + rx + '" cy="' + ry + '" r="' + (26 + k * 22) + '" fill="none" stroke="#ffffff" stroke-opacity="' + (0.22 - k * 0.05).toFixed(2) + '" stroke-width="1.4"/>';
    }
    return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + defs +
      "</defs><rect width=\"" + W + '" height="' + H + '" fill="url(#' + id + 'bg)"/>' + circles + rings + dots + "</svg>";
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    return isNaN(d) ? iso.slice(0, 10) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function fmtSize(kb) {
    if (!kb) return "tiny";
    if (kb < 1024) return kb + " KB";
    if (kb < 1024 * 1024) return (kb / 1024).toFixed(1) + " MB";
    return (kb / 1024 / 1024).toFixed(2) + " GB";
  }
  function langEntries(p) {
    var langs = p.languages || {}, total = 0, out = [];
    Object.keys(langs).forEach(function (k) { total += langs[k]; });
    Object.keys(langs).forEach(function (k) { out.push({ name: k, pct: total ? (langs[k] / total) * 100 : 0 }); });
    out.sort(function (a, b) { return b.pct - a.pct; });
    return out;
  }
  function primaryOf(p) { var l = langEntries(p); return l.length ? l[0].name : (p.primaryLang || ""); }
  function techHead(t) { return String(t).split("—")[0].split(" - ")[0].trim(); }
  function demoOk(p) { return p.homepage && p.homepageStatus === 200; }
  function iconOf(p) { return p.emoji || CAT_ICON[p.category] || "🧭"; }

  var state = { q: "", cat: "All", lang: "All", demoOnly: false, startOnly: false, sort: "az", glossQ: "", glossAll: false, dictQ: "" };
  var DICT = (window.DICT && window.DICT.length ? window.DICT : null) ||
    GLOSSARY.map(function (g) { return { term: g.term, plain: g.plain, projects: [] }; });
  var $ = function (id) { return document.getElementById(id); };

  var revealIO = null;
  function watchReveals(scope) {
    var els = (scope || document).querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); } });
      }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    }
    els.forEach(function (e) { revealIO.observe(e); });
  }

  /* ---------- home ---------- */
  function renderStats() {
    var demos = PROJECTS.filter(function (p) { return p.homepage; }).length;
    var ok = PROJECTS.filter(demoOk).length;
    var mains = PROJECTS.filter(function (p) { return p.scale === "Major app"; }).length;
    var langs = {};
    PROJECTS.forEach(function (p) { var l = primaryOf(p); if (l) langs[l] = (langs[l] || 0) + 1; });
    var topLang = Object.keys(langs).sort(function (a, b) { return langs[b] - langs[a]; })[0];
    $("heroStats").innerHTML =
      '<div class="statTile"><b>' + PROJECTS.length + '</b><span>repositories investigated, every one opened</span></div>' +
      '<div class="statTile"><b>' + ok + "/" + demos + '</b><span>live demos responding (checked 10 Dec 2026)</span></div>' +
      '<div class="statTile"><b>' + mains + '</b><span>major apps among them</span></div>' +
      '<div class="statTile"><b>' + esc(topLang || "") + "</b><span>his most-used main language (" + (langs[topLang] || 0) + " projects)</span></div>" +
      '<div class="statTile"><b>2021→</b><span>coding on GitHub since, from Hyderabad</span></div>';
  }

  function renderMarquee() {
    var names = PROJECTS.slice().sort(function (a, b) { return b.stars - a.stars || a.name.localeCompare(b.name); }).slice(0, 40);
    var seq = names.map(function (p) { return esc(p.name) + ' <i>✦</i>'; }).join(" ");
    $("marqueeTrack").innerHTML = "<span>" + seq + "</span><span>" + seq + "</span>";
  }

  function renderStart() {
    var picks = PROJECTS.filter(function (p) { return p.startHere; });
    $("startRow").innerHTML = picks.map(function (p) {
      var chips = [p.scale, primaryOf(p)].filter(Boolean);
      (p.tech || []).forEach(function (t) {
        var h = techHead(t);
        if (h && chips.indexOf(h) === -1 && chips.length < 3) chips.push(h);
      });
      return '<a class="miniCard reveal" href="#/p/' + esc(p.slug) + '" aria-label="' + esc(p.plainTitle) + " (" + esc(p.name) + ')"><div class="miniArt">' + art(p, "mini") +
        (demoOk(p) ? '<span class="badge demo">Live demo ✓</span>' : "") +
        '<span class="emoji">' + esc(iconOf(p)) + "</span></div>" +
        '<div class="miniBody"><h3>' + esc(p.plainTitle) + "</h3>" +
        '<p class="miniRepo">' + esc(p.name) + "</p>" +
        "<p>" + esc(p.oneLine) + "</p>" +
        '<p class="miniChips">' + chips.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") +
        '<span class="chip" style="color:var(--cyan);border-color:rgba(34,211,238,.4);background:rgba(34,211,238,.10)">Open screen →</span></p></div></a>';
    }).join("");
    $("startSection").style.display = picks.length ? "" : "none";
    watchReveals($("startRow"));
  }

  function renderCatPills() {
    var counts = {};
    PROJECTS.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    var cats = ["All"].concat(Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }));
    $("catPills").innerHTML = cats.map(function (c) {
      var n = c === "All" ? PROJECTS.length : counts[c];
      return '<button type="button" class="pill" data-cat="' + esc(c) + '" aria-pressed="' + (state.cat === c) + '">' +
        esc(c) + " · " + n + "</button>";
    }).join("");
    $("catPills").querySelectorAll(".pill").forEach(function (b) {
      b.addEventListener("click", function () { state.cat = b.getAttribute("data-cat"); renderCatPills(); renderGrid(); });
    });
  }

  function renderLangOptions() {
    var counts = {};
    PROJECTS.forEach(function (p) { var l = primaryOf(p); if (l) counts[l] = (counts[l] || 0) + 1; });
    var langs = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    $("langFilter").innerHTML = '<option value="All">Main language: all</option>' + langs.map(function (l) {
      return '<option value="' + esc(l) + '"' + (state.lang === l ? " selected" : "") + ">" + esc(l) + " (" + counts[l] + ")</option>";
    }).join("");
  }

  function searchable(p) {
    var parts = [p.name, p.plainTitle, p.oneLine, p.whatYouDo, p.category, p.scale, primaryOf(p),
      (p.desc || ""), (p.topics || []).join(" "),
      (p.tech || []).map(techHead).join(" "),
      (p.concepts || []).map(function (c) { return c.term; }).join(" ")];
    return parts.join(" ").toLowerCase();
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = PROJECTS.filter(function (p) {
      if (state.cat !== "All" && p.category !== state.cat) return false;
      if (state.lang !== "All" && primaryOf(p) !== state.lang) return false;
      if (state.demoOnly && !p.homepage) return false;
      if (state.startOnly && !p.startHere) return false;
      if (q && searchable(p).indexOf(q) === -1) return false;
      return true;
    });
    var by = {
      az: function (a, b) { return a.name.toLowerCase().localeCompare(b.name.toLowerCase()); },
      new: function (a, b) { return (b.created || "").localeCompare(a.created || ""); },
      old: function (a, b) { return (a.created || "").localeCompare(b.created || ""); },
      big: function (a, b) { return (b.sizeKb || 0) - (a.sizeKb || 0); },
      stars: function (a, b) { return (b.stars || 0) - (a.stars || 0) || a.name.localeCompare(b.name); }
    };
    return list.sort(by[state.sort] || by.az);
  }

  function card(p, i) {
    var chips = [];
    var pl = primaryOf(p);
    if (pl) chips.push(pl);
    (p.tech || []).forEach(function (t) {
      var h = techHead(t);
      if (h && chips.indexOf(h) === -1 && chips.length < 3) chips.push(h);
    });
    var badge = p.startHere ? '<span class="badge">⭐ Start here</span>'
      : (demoOk(p) ? '<span class="badge demo">Live demo ✓</span>' : (p.homepage ? '<span class="badge demo">Demo link</span>' : ""));
    return '<a class="card reveal" style="transition-delay:' + Math.min(i % 12, 11) * 40 + 'ms" href="#/p/' + esc(p.slug) + '">' +
      '<span class="cardArt">' + art(p, "card") + '<span class="fade"></span>' + badge +
      '<span class="emoji">' + esc(iconOf(p)) + "</span></span>" +
      '<span class="cardBody">' +
      "<h3>" + esc(p.plainTitle) + "</h3>" +
      '<p class="repoLine">' + esc(p.name) + " · " + esc(p.category) + "</p>" +
      '<p class="oneLine">' + esc(p.oneLine) + "</p>" +
      '<span class="chips">' + chips.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") + "</span>" +
      '<span class="cardMeta"><span>' + esc(p.scale) + "</span><span>" + fmtDate(p.created) + "</span>" +
      (p.stars ? '<span class="star">★ ' + p.stars + "</span>" : "") +
      '<span class="openHint">Open screen →</span></span></span></a>';
  }

  function renderGrid() {
    var list = filtered();
    $("grid").innerHTML = list.map(card).join("");
    $("emptyState").hidden = list.length !== 0;
    $("grid").style.display = list.length ? "" : "none";
    $("resultCount").textContent = "Showing " + list.length + " of " + PROJECTS.length + " projects" +
      (state.q ? ' matching "' + state.q + '"' : "") + ".";
    watchReveals($("grid"));
  }

  function renderGlossary() {
    var q = state.glossQ.trim().toLowerCase();
    var list = DICT.filter(function (g) {
      return !q || (g.term + " " + g.plain).toLowerCase().indexOf(q) !== -1;
    });
    var CAP = q || state.glossAll ? 150 : 48;
    var shown = list.slice(0, CAP);
    $("glossaryGrid").innerHTML = shown.map(function (g) {
      var chips = "";
      if (g.projects && g.projects.length) {
        var names = g.projects.map(function (s) { return bySlug[s] ? bySlug[s].name : s; }).sort();
        var links = names.slice(0, 4).map(function (nm) {
          var sl = g.projects.filter(function (s) { return bySlug[s] && bySlug[s].name === nm; })[0];
          return '<a class="glossProj" href="#/p/' + esc(sl) + '">' + esc(nm) + "</a>";
        }).join("");
        chips = '<span class="glossProjWrap">' + links +
          (names.length > 4 ? '<span class="glossProj more">+' + (names.length - 4) + " more</span>" : "") + "</span>";
      }
      return '<div class="glossItem"><dt>' + esc(g.term) + "</dt><dd>" + esc(g.plain) + "</dd>" + chips + "</div>";
    }).join("") ||
      '<p class="muted">No word matches that search yet — try “SQLite”, “MQTT” or “reinforcement”.</p>';
    var countEl = $("glossCount");
    if (countEl) {
      countEl.textContent = "Showing " + shown.length + " of " + list.length + " words" +
        (q ? ' matching "' + state.glossQ.trim() + '"' : "") +
        " · dictionary built from all 132 projects (" + DICT.length + " words total).";
    }
    var btn = $("glossShowAll");
    if (btn) btn.hidden = !(!q && !state.glossAll && list.length > CAP);
  }

  /* ---------- project-grouped dictionary (top of home) ---------- */
  function dictSearchText(p) {
    return [p.name, p.plainTitle, p.category, p.scale, primaryOf(p), p.oneLine,
      (p.tech || []).join(" "),
      (p.concepts || []).map(function (c) { return c.term + " " + c.plain; }).join(" "),
      (p.desc || "")].join(" ").toLowerCase();
  }
  function renderDictionary() {
    var q = state.dictQ.trim().toLowerCase();
    var sorted = PROJECTS.slice().sort(function (a, b) { return a.name.toLowerCase().localeCompare(b.name.toLowerCase()); });
    var shown = 0;
    var html = sorted.map(function (p) {
      var hit = !q || dictSearchText(p).indexOf(q) !== -1;
      if (hit) shown++;
      var langs = langEntries(p).filter(function (l) { return l.pct >= 1; });
      if (!langs.length && langEntries(p).length) langs = langEntries(p).slice(0, 1);
      var langChips = langs.length ? langs.map(function (l) {
        return '<span class="chip langChip"><span class="dot" style="background:' + (LANG_COLOR[l.name] || "#94a3b8") + '"></span>' +
          esc(l.name) + " " + l.pct.toFixed(0) + "%</span>";
      }).join("") : '<span class="chip langChip">Docs / data only — no code language</span>';
      var techChips = (p.tech || []).map(function (t) {
        var h = techHead(t);
        return '<a class="chip termChip" href="#/glossary?q=' + encodeURIComponent(h) + '">' + esc(h) + "</a>";
      }).join("");
      var concChips = (p.concepts || []).map(function (c) {
        return '<a class="chip termChip" href="#/glossary?q=' + encodeURIComponent(c.term) + '">' + esc(c.term) + "</a>";
      }).join("");
      return '<article class="dictProject"' + (hit ? "" : " hidden") + '><div class="dictHead">' +
        '<a class="dictTitle" href="#/p/' + esc(p.slug) + '"><span class="dictEmoji">' + esc(iconOf(p)) + "</span>" +
        "<span><h3>" + esc(p.plainTitle) + '</h3><span class="dictRepo">' + esc(p.name) + " · " + esc(p.category) + " · " + esc(p.scale) + "</span></span></a>" +
        (p.homepage ? '<a class="btn mini" href="' + esc(p.homepage) + '" target="_blank" rel="noopener">Live demo ↗</a>' : "") +
        '</div><div class="dictRows">' +
        '<div class="dictRow"><span class="dictLabel">Languages</span><span class="dictChips">' + langChips + "</span></div>" +
        '<div class="dictRow"><span class="dictLabel">Tech used</span><span class="dictChips">' + techChips + "</span></div>" +
        '<div class="dictRow"><span class="dictLabel">Concepts &amp; words</span><span class="dictChips">' + concChips + "</span></div>" +
        "</div></article>";
    }).join("");
    var listEl = $("dictList");
    if (listEl) listEl.innerHTML = html || "";
    var countEl = $("dictCount");
    if (countEl) {
      countEl.textContent = "Showing " + shown + " of 132 projects" + (q ? ' matching "' + state.dictQ.trim() + '"' : "") +
        " · every language, tool and concept from every repo, grouped by project.";
    }
    var empty = $("dictEmpty");
    if (empty) empty.hidden = shown !== 0;
  }

  function renderAZ() {
    var sorted = PROJECTS.slice().sort(function (a, b) { return a.name.toLowerCase().localeCompare(b.name.toLowerCase()); });
    $("azList").innerHTML = sorted.map(function (p) {
      return '<li><a href="#/p/' + esc(p.slug) + '">' + esc(p.name) + "</a> — " + esc(p.category) + "</li>";
    }).join("");
  }

  /* ---------- detail ---------- */
  function neighbors(p) {
    var sorted = PROJECTS.slice().sort(function (a, b) { return a.name.toLowerCase().localeCompare(b.name.toLowerCase()); });
    var i = sorted.indexOf(p);
    return { prev: sorted[i - 1] || null, next: sorted[i + 1] || null };
  }

  function langDonut(p) {
    var langs = langEntries(p);
    if (!langs.length) return "";
    var top = langs.slice(0, 4);
    var rest = langs.slice(4).reduce(function (s, l) { return s + l.pct; }, 0);
    var segs = [];
    if (rest > 0.5) segs.push({ name: "Everything else", pct: rest, color: "#475569" });
    top.forEach(function (l) { segs.push({ name: l.name, pct: l.pct, color: LANG_COLOR[l.name] || "#94a3b8" }); });
    var C = 2 * Math.PI * 42, acc = 0, circles = "";
    segs.forEach(function (s) {
      var len = (s.pct / 100) * C;
      circles += '<circle cx="55" cy="55" r="42" fill="none" stroke="' + s.color + '" stroke-width="17" stroke-dasharray="' +
        Math.max(len - 2, 0).toFixed(1) + " " + (C - len + 2).toFixed(1) + '" stroke-dashoffset="' + (-acc).toFixed(1) + '"/>';
      acc += len;
    });
    var legend = segs.map(function (s) {
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.name) + " — " + s.pct.toFixed(0) + "%</li>";
    }).join("");
    return '<div class="langDonutWrap"><svg class="langDonut" width="110" height="110" viewBox="0 0 110 110" role="img" aria-label="Language breakdown: ' +
      esc(segs.map(function (s) { return s.name + " " + s.pct.toFixed(0) + "%"; }).join(", ")) + '">' +
      '<circle cx="55" cy="55" r="42" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="17"/>' + circles + "</svg>" +
      '<ul class="langLegend">' + legend + "</ul></div>";
  }

  function fact(k, v) { return "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>"; }

  function renderDetail(p) {
    var n = neighbors(p);
    var demoPanel = "";
    if (p.homepage) {
      var okTxt = p.homepageStatus === 200
        ? "✓ This demo link responded when we checked on 10 Dec 2026."
        : "This link did not answer our automatic check on 10 Dec 2026 (it may block robots, or be offline now) — the GitHub code below always works.";
      demoPanel = '<div class="panel"><h2>👇 Try it yourself</h2><div class="demoBox' + (p.homepageStatus === 200 ? "" : " warn") + '">' +
        '<p style="margin:.2rem 0 .5rem">' + okTxt + "</p>" +
        (p.demoTip ? "<p style='margin:.2rem 0 .5rem'><strong>Good first thing to try:</strong> " + esc(p.demoTip) + "</p>" : "") +
        '<p style="margin:.2rem 0"><a class="btn primary" href="' + esc(p.homepage) + '" target="_blank" rel="noopener">Open the live project ↗</a></p></div></div>';
    }
    var engine = (p.tech || []).slice(0, 2).map(techHead).filter(Boolean).join(" + ") || "See tech panel";
    var face = primaryOf(p) || p.category;
    var stored = (p.fileCount != null ? p.fileCount + (p.fileCountCapped ? "+" : "") + " files" : "—") + " · " + fmtSize(p.sizeKb);

    $("detailBody").innerHTML =
      '<div class="detailHeroArt">' + art(p, "hero") + '<div class="shade"></div>' +
      '<div class="detailHeroText"><span class="emojiBig">' + esc(iconOf(p)) + "</span><h1>" + esc(p.plainTitle) + "</h1>" +
      '<p class="repoName">GitHub repository: <code>' + esc(p.name) + "</code> · " + esc(p.category) + " · " + esc(p.scale) +
      (p.startHere ? " · ⭐ Start-here pick" : "") + "</p></div></div>" +

      '<div class="archStrip" aria-label="How the parts fit together">' +
        '<div class="archBox"><span class="k">You</span><span class="v">Open it &amp; use it</span></div><span class="archArrow">→</span>' +
        '<div class="archBox"><span class="k">The face you see</span><span class="v">' + esc(face) + "</span></div><span class=\"archArrow\">→</span>" +
        '<div class="archBox"><span class="k">The engine</span><span class="v">' + esc(engine) + "</span></div><span class=\"archArrow\">→</span>" +
        '<div class="archBox"><span class="k">Stored inside</span><span class="v">' + esc(stored) + "</span></div></div>" +

      '<div class="detailGrid"><div>' +
      '<section class="panel"><h2>💬 In one line</h2><p style="font-size:1.1rem"><strong>' + esc(p.oneLine) + "</strong></p>" +
      (p.desc ? '<p class="ownDesc"><strong>How Abhinav himself describes it:</strong> “' + esc(p.desc) + '”</p>' : "") +
      "</section>" +
      '<section class="panel"><h2>🙋 What you actually do with it</h2><p>' + esc(p.whatYouDo) + "</p></section>" +
      '<section class="panel"><h2>⚙️ How it works, step by step</h2><ol class="timeline">' +
        (p.howItWorks || []).map(function (s, i) { return '<li><span class="node">' + (i + 1) + "</span>" + esc(s) + "</li>"; }).join("") + "</ol></section>" +
      (p.connects ? '<section class="panel"><h2>🔗 How the pieces connect to bring it alive</h2><p>' + esc(p.connects) + "</p></section>" : "") +
      '<section class="panel"><h2>🌟 Why this one is interesting</h2><p>' + esc(p.whyInteresting) + "</p></section>" +
      (p.impact ? '<section class="panel"><h2>🌍 Who it helps — and why it matters</h2><p>' + esc(p.impact) + "</p></section>" : "") +
      "</div><div>" +
      demoPanel +
      '<section class="panel"><h2>🧰 Under the hood — the tech he used</h2><ul class="techList">' +
        (p.tech || []).map(function (t) {
          var parts = String(t).split("—");
          var head = parts.length > 1 ? parts[0].trim() : String(t);
          var link = '<b><a class="termLink" href="#/glossary?q=' + encodeURIComponent(head) + '">' + esc(head) + "</a></b>";
          if (parts.length > 1) return "<li>" + link + " — " + esc(parts.slice(1).join("—").trim()) + "</li>";
          return "<li>" + link + "</li>";
        }).join("") + "</ul>" +
      '<h2 style="margin-top:1.1rem">🎨 Languages inside</h2>' + langDonut(p) + "</section>" +
      '<section class="panel"><h2>🗂️ Project facts</h2><dl class="facts">' +
        fact("Repository", p.name) +
        fact("Category", p.category) +
        fact("Honest scale", p.scale) +
        fact("First published", fmtDate(p.created)) +
        fact("Last updated", fmtDate(p.pushed)) +
        fact("Files in the project", p.fileCount != null ? String(p.fileCount) + (p.fileCountCapped ? "+" : "") : "—") +
        fact("Size on GitHub", fmtSize(p.sizeKb)) +
        fact("Stars (people bookmarking it)", p.stars ? "★ " + p.stars : "0") +
        (p.license ? fact("Licence", p.license) : "") +
        (p.fork ? fact("Kind", "Fork (a copy of someone else's project, adapted)") : "") +
        (p.topics && p.topics.length ? fact("Tags he set", p.topics.join(", ")) : "") +
      "</dl>" +
      '<p style="margin:.85rem 0 0"><a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener">See the code on GitHub ↗</a></p></section>' +
      "</div></div>" +
      '<section class="panel"><h2>📖 Tech words in this project, explained simply</h2><p class="muted">The computer-science ideas inside <em>this</em> project — its own vocabulary, not a generic list. Tap any word to find its dictionary entry and every other project that uses it. <a href="#/glossary">Open the full dictionary ↓</a></p><ul class="concepts">' +
        (p.concepts || []).map(function (c) { return '<li><strong><a class="termLink" href="#/glossary?q=' + encodeURIComponent(c.term) + '">' + esc(c.term) + "</a></strong> — <span>" + esc(c.plain) + "</span></li>"; }).join("") +
      "</ul></section>";

    $("prevNext").innerHTML =
      (n.prev ? '<a href="#/p/' + esc(n.prev.slug) + '"><span class="dir">← Previous (A–Z)</span>' + esc(n.prev.plainTitle) + " · " + esc(n.prev.name) + "</a>" : "<span></span>") +
      (n.next ? '<a class="next" href="#/p/' + esc(n.next.slug) + '"><span class="dir">Next (A–Z) →</span>' + esc(n.next.plainTitle) + " · " + esc(n.next.name) + "</a>" : "");
    document.title = p.plainTitle + " (" + p.name + ") — Inside Abhinav's Projects";
  }

  /* ---------- routing ---------- */
  function route() {
    var h = location.hash || "#/";
    var m = h.match(/^#\/p\/(.+)$/);
    if (m && bySlug[m[1]]) {
      $("homeView").hidden = true;
      $("detailView").hidden = false;
      renderDetail(bySlug[m[1]]);
      window.scrollTo(0, 0);
      return;
    }
    $("detailView").hidden = true;
    $("homeView").hidden = false;
    document.title = "Inside Abhinav's 132 Projects — a plain-English field guide";
    if (h === "#/start") setTimeout(function () { $("startSection").scrollIntoView({ behavior: "smooth" }); }, 30);
    if (h === "#/dictionary") setTimeout(function () { var d = $("dictionarySection"); if (d) d.scrollIntoView({ behavior: "smooth" }); }, 30);
    var gm = h.match(/^#\/glossary(?:\?q=(.*))?$/);
    if (gm) {
      var gq = gm[1] ? decodeURIComponent(gm[1]) : "";
      if (gq !== state.glossQ) {
        state.glossQ = gq; state.glossAll = false;
        var gi = $("glossarySearch"); if (gi) gi.value = gq;
        renderGlossary();
      }
      setTimeout(function () { $("glossarySection").scrollIntoView({ behavior: "smooth" }); }, 30);
    }
  }

  /* ---------- wire up ---------- */
  renderStats(); renderMarquee(); renderStart(); renderCatPills(); renderLangOptions(); renderGrid(); renderGlossary(); renderDictionary(); renderAZ();
  watchReveals(document);
  $("search").addEventListener("input", function (e) { state.q = e.target.value; renderGrid(); });
  $("langFilter").addEventListener("change", function (e) { state.lang = e.target.value; renderGrid(); });
  $("sortSel").addEventListener("change", function (e) { state.sort = e.target.value; renderGrid(); });
  $("demoOnly").addEventListener("change", function (e) { state.demoOnly = e.target.checked; renderGrid(); });
  $("startOnly").addEventListener("change", function (e) { state.startOnly = e.target.checked; renderGrid(); });
  var glossInput = $("glossarySearch");
  if (glossInput) glossInput.addEventListener("input", function (e) {
    state.glossQ = e.target.value; state.glossAll = false; renderGlossary();
  });
  var dictInput = $("dictSearch");
  if (dictInput) dictInput.addEventListener("input", function (e) { state.dictQ = e.target.value; renderDictionary(); });
  var glossBtn = $("glossShowAll");
  if (glossBtn) glossBtn.addEventListener("click", function () { state.glossAll = true; renderGlossary(); });
  $("clearFilters").addEventListener("click", function () {
    state = { q: "", cat: "All", lang: "All", demoOnly: false, startOnly: false, sort: "az", glossQ: state.glossQ || "", glossAll: false };
    $("search").value = ""; $("demoOnly").checked = false; $("startOnly").checked = false; $("sortSel").value = "az";
    renderCatPills(); renderLangOptions(); renderGrid();
  });
  window.addEventListener("hashchange", route);
  route();
})();
