/* Inside Abhinav's Projects — renders docs/data.js (132 projects). No frameworks, no network calls. */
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
  var LANG_COLOR = {
    JavaScript: "#b45309", TypeScript: "#2563eb", HTML: "#e4572e", CSS: "#7c3aed",
    Python: "#0f766e", "C#": "#6d28d9", Rust: "#92400e", Go: "#0891b2", Swift: "#db2777",
    Ruby: "#dc2626", Dart: "#0284c7", Sass: "#db2777", "Jupyter Notebook": "#65a30d"
  };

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

  var state = { q: "", cat: "All", lang: "All", demoOnly: false, startOnly: false, sort: "az" };
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- home ---------- */
  function renderStats() {
    var demos = PROJECTS.filter(function (p) { return p.homepage; }).length;
    var ok = PROJECTS.filter(demoOk).length;
    var mains = PROJECTS.filter(function (p) { return p.scale === "Major app"; }).length;
    var cats = {};
    PROJECTS.forEach(function (p) { cats[p.category] = (cats[p.category] || 0) + 1; });
    var topCat = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })[0];
    $("heroStats").innerHTML =
      '<span class="stat"><b>' + PROJECTS.length + '</b> repositories investigated</span>' +
      '<span class="stat"><b>' + ok + '</b> of ' + demos + ' live demos responding</span>' +
      '<span class="stat"><b>' + mains + '</b> major apps among them</span>' +
      '<span class="stat">Most common kind: <b>' + esc(topCat || "") + '</b> (' + (cats[topCat] || 0) + ')</span>' +
      '<span class="stat">Coding since <b>2021</b> · based in <b>Hyderabad, India</b></span>';
  }

  function renderStart() {
    var picks = PROJECTS.filter(function (p) { return p.startHere; });
    $("startRow").innerHTML = picks.map(function (p) {
      return '<a class="miniCard" href="#/p/' + esc(p.slug) + '"><span class="emoji">' + esc(p.emoji || CAT_ICON[p.category] || "🧭") +
        '</span><span><h3>' + esc(p.plainTitle) + '</h3><p>' + esc(p.oneLine) + '</p></span></a>';
    }).join("");
    $("startSection").style.display = picks.length ? "" : "none";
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
    var pills = $("catPills").querySelectorAll(".pill");
    pills.forEach(function (b) {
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

  function card(p) {
    var chips = [];
    var pl = primaryOf(p);
    if (pl) chips.push(pl);
    (p.tech || []).slice(0, 3).forEach(function (t) {
      var h = techHead(t);
      if (h && chips.indexOf(h) === -1 && chips.length < 3) chips.push(h);
    });
    var badge = p.startHere ? '<span class="badge">⭐ Start here</span>'
      : (demoOk(p) ? '<span class="badge demo">Live demo ✓</span>' : (p.homepage ? '<span class="badge demo">Demo link</span>' : ""));
    return '<a class="card" href="#/p/' + esc(p.slug) + '">' +
      '<span class="cardTop"><span class="cardEmoji">' + esc(p.emoji || CAT_ICON[p.category] || "🧭") + "</span>" + badge + "</span>" +
      "<h3>" + esc(p.plainTitle) + "</h3>" +
      '<p class="plainTitle">' + esc(p.name) + " · " + esc(p.category) + "</p>" +
      '<p class="oneLine">' + esc(p.oneLine) + "</p>" +
      '<span class="chips">' + chips.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") + "</span>" +
      '<span class="cardMeta"><span>' + esc(p.scale) + "</span><span>" + fmtDate(p.created) + "</span>" +
      (p.stars ? '<span class="star">★ ' + p.stars + "</span>" : "") +
      '<span class="openHint">Open screen →</span></span></a>';
  }

  function renderGrid() {
    var list = filtered();
    $("grid").innerHTML = list.map(card).join("");
    $("emptyState").hidden = list.length !== 0;
    $("grid").style.display = list.length ? "" : "none";
    $("resultCount").textContent = "Showing " + list.length + " of " + PROJECTS.length + " projects" +
      (state.q ? ' matching "' + state.q + '"' : "") + ".";
  }

  function renderGlossary() {
    $("glossaryGrid").innerHTML = GLOSSARY.map(function (g) {
      return '<div class="glossItem"><dt>' + esc(g.term) + "</dt><dd>" + esc(g.plain) + "</dd></div>";
    }).join("");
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

  function renderDetail(p) {
    var langs = langEntries(p).slice(0, 6);
    var totalTop = langs.reduce(function (s, l) { return s + l.pct; }, 0) || 1;
    var bar = langs.map(function (l) {
      return '<span style="width:' + (l.pct / totalTop * 100).toFixed(1) + "%;background:" + (LANG_COLOR[l.name] || "#94a3b8") + '" title="' + esc(l.name) + " " + l.pct.toFixed(0) + '%"></span>';
    }).join("");
    var legend = langs.map(function (l) { return esc(l.name) + " " + l.pct.toFixed(0) + "%"; }).join(" · ") || "No language data";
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
    $("detailBody").innerHTML =
      '<div class="detailHero"><span class="detailEmoji">' + esc(p.emoji || CAT_ICON[p.category] || "🧭") + "</span>" +
      "<div><h1>" + esc(p.plainTitle) + "</h1>" +
      '<p class="repoName">GitHub repository: <code>' + esc(p.name) + "</code> · " + esc(p.category) + " · " + esc(p.scale) +
      (p.startHere ? " · ⭐ Start-here pick" : "") + "</p></div></div>" +

      '<div class="detailGrid"><div>' +
      '<section class="panel"><h2>💬 In one line</h2><p style="font-size:1.08rem"><strong>' + esc(p.oneLine) + "</strong></p>" +
      (p.desc ? '<p class="ownDesc"><strong>How Abhinav himself describes it:</strong> “' + esc(p.desc) + '”</p>' : "") +
      "</section>" +
      '<section class="panel"><h2>🙋 What you actually do with it</h2><p>' + esc(p.whatYouDo) + "</p></section>" +
      '<section class="panel"><h2>⚙️ How it works, step by step</h2><ol class="steps">' +
        (p.howItWorks || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></section>" +
      '<section class="panel"><h2>🌟 Why this one is interesting</h2><p>' + esc(p.whyInteresting) + "</p></section>" +
      "</div><div>" +
      demoPanel +
      '<section class="panel"><h2>🧰 Under the hood — the tech he used</h2><ul class="techList">' +
        (p.tech || []).map(function (t) {
          var parts = String(t).split("—");
          if (parts.length > 1) return "<li><b>" + esc(parts[0].trim()) + "</b> — " + esc(parts.slice(1).join("—").trim()) + "</li>";
          return "<li><b>" + esc(t) + "</b></li>";
        }).join("") + "</ul>" +
      '<h2 style="margin-top:1rem">🎨 Languages inside</h2><div class="langBar">' + bar + '</div><p class="langLegend">' + legend + "</p></section>" +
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
      '<p style="margin:.8rem 0 0"><a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener">See the code on GitHub ↗</a></p></section>' +
      "</div></div>" +
      '<section class="panel"><h2>🎓 Computer-science ideas hiding inside</h2><p style="color:var(--muted)">Real concepts this project uses — in plain words. <a href="#/glossary">See the full glossary ↓</a></p><ul class="concepts">' +
        (p.concepts || []).map(function (c) { return "<li><strong>" + esc(c.term) + "</strong> — <span>" + esc(c.plain) + "</span></li>"; }).join("") +
      "</ul></section>";

    function fact(k, v) { return "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>"; }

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
    if (h === "#/glossary") setTimeout(function () { $("glossarySection").scrollIntoView({ behavior: "smooth" }); }, 30);
  }

  /* ---------- wire up ---------- */
  renderStats(); renderStart(); renderCatPills(); renderLangOptions(); renderGrid(); renderGlossary(); renderAZ();
  $("search").addEventListener("input", function (e) { state.q = e.target.value; renderGrid(); });
  $("langFilter").addEventListener("change", function (e) { state.lang = e.target.value; renderGrid(); });
  $("sortSel").addEventListener("change", function (e) { state.sort = e.target.value; renderGrid(); });
  $("demoOnly").addEventListener("change", function (e) { state.demoOnly = e.target.checked; renderGrid(); });
  $("startOnly").addEventListener("change", function (e) { state.startOnly = e.target.checked; renderGrid(); });
  $("clearFilters").addEventListener("click", function () {
    state = { q: "", cat: "All", lang: "All", demoOnly: false, startOnly: false, sort: "az" };
    $("search").value = ""; $("demoOnly").checked = false; $("startOnly").checked = false; $("sortSel").value = "az";
    renderCatPills(); renderLangOptions(); renderGrid();
  });
  window.addEventListener("hashchange", route);
  route();
})();
