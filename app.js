(function () {
  "use strict";

  var KEY_PLATFORM = "gtav.platform";
  var KEY_LANG = "gtav.lang";
  var KEY_FAVS = "gtav.favs";

  var state = {
    platform: localStorage.getItem(KEY_PLATFORM) || "",
    lang: localStorage.getItem(KEY_LANG) || "System Default",
    tab: "persona",
    favOnly: false,
    favs: {}
  };

  try {
    var saved = JSON.parse(localStorage.getItem(KEY_FAVS) || "{}");
    if (saved && typeof saved === "object") state.favs = saved;
  } catch (e) { /* пустое избранное */ }

  var $ = function (id) { return document.getElementById(id); };
  var home = $("home"), settings = $("settings");
  var list = $("list"), empty = $("empty"), tabs = $("tabs");
  var sheet = $("sheet"), sheetTitle = $("sheetTitle"), sheetActions = $("sheetActions");
  var toastEl = $("toast");

  var LANGUAGES = ["System Default", "Русский", "English"];
  var PS_SIGNS = { "✕": "ps-cross", "○": "ps-circle", "□": "ps-square", "△": "ps-triangle" };

  function platformLabel() {
    for (var i = 0; i < PLATFORMS.length; i++) {
      if (PLATFORMS[i].id === state.platform) return PLATFORMS[i].label;
    }
    return "Не выбрана";
  }

  function codeFor(cheat) {
    var key = state.platform || "phone";
    return cheat[key] || cheat.phone;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /** Кнопка геймпада: цветной значок вместо буквы. */
  function tokenHtml(token) {
    if (state.platform === "ps") {
      if (PS_SIGNS[token]) return '<span class="sym ' + PS_SIGNS[token] + '">' + token + "</span>";
      if (/^[LR][123]$/.test(token)) return '<span class="pill">' + token + "</span>";
      return '<span class="arrow">' + escapeHtml(token) + "</span>";
    }
    if (state.platform === "xbox") {
      if (/^[ABXY]$/.test(token)) {
        return '<span class="xb xb-' + token.toLowerCase() + '">' + token + "</span>";
      }
      if (/^[LR][BST]$/.test(token)) return '<span class="pill">' + token + "</span>";
      return '<span class="arrow">' + escapeHtml(token) + "</span>";
    }
    return escapeHtml(token);
  }

  function codeHtml(cheat) {
    var code = codeFor(cheat);
    if (state.platform !== "ps" && state.platform !== "xbox") return escapeHtml(code);
    return code.split(" ").map(tokenHtml).join(" ");
  }

  function favKey(cat, index) { return cat + ":" + index; }

  function render() {
    var items = [];
    var cats = state.favOnly ? CATEGORIES.map(function (c) { return c.id; }) : [state.tab];

    cats.forEach(function (cat) {
      (CHEATS[cat] || []).forEach(function (cheat, index) {
        var key = favKey(cat, index);
        if (state.favOnly && !state.favs[key]) return;
        items.push(
          '<div class="card-wrap">' +
            '<button class="card" data-code="' + escapeHtml(codeFor(cheat)) + '">' +
              "<h3>" + escapeHtml(cheat.t) + "</h3>" +
              "<p>" + escapeHtml(cheat.d) + "</p>" +
              '<div class="code">' + codeHtml(cheat) + "</div>" +
            "</button>" +
            '<button class="star" data-fav="' + key + '" aria-pressed="' +
              (state.favs[key] ? "true" : "false") + '" aria-label="Избранное">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>' +
            "</button>" +
          "</div>"
        );
      });
    });

    list.innerHTML = items.join("");
    empty.hidden = items.length > 0;
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () { toastEl.hidden = true; }, 1400);
  }

  function copy(text) {
    if (window.Android && typeof window.Android.copy === "function") {
      window.Android.copy(text);
      showToast("Код скопирован");
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast("Код скопирован"); },
        function () { showToast(text); }
      );
      return;
    }
    var area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); showToast("Код скопирован"); }
    catch (e) { showToast(text); }
    document.body.removeChild(area);
  }

  function openSheet(kind) {
    sheetActions.innerHTML = "";
    sheetTitle.textContent = kind === "language" ? "Язык" : "Выберите платформу";

    var options = [];
    if (kind === "language") {
      LANGUAGES.forEach(function (lang) {
        options.push({ label: lang, action: function () { setLanguage(lang); } });
      });
    } else {
      PLATFORMS.forEach(function (p) {
        options.push({ label: p.label, action: function () { setPlatform(p.id); } });
      });
    }

    options.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = item.label;
      var current = kind === "language" ? item.label === state.lang : item.label === platformLabel();
      if (current) btn.style.background = "#c9d8f7";
      btn.addEventListener("click", item.action);
      sheetActions.appendChild(btn);
    });

    sheet.hidden = false;
  }

  function closeSheet() {
    sheet.hidden = true;
    sheetActions.innerHTML = "";
  }

  function setPlatform(id) {
    state.platform = id;
    localStorage.setItem(KEY_PLATFORM, id);
    $("platformValue").textContent = platformLabel();
    closeSheet();
    render();
  }

  function setLanguage(lang) {
    state.lang = lang;
    localStorage.setItem(KEY_LANG, lang);
    $("languageValue").textContent = lang;
    closeSheet();
  }

  function toggleFav(key) {
    if (state.favs[key]) delete state.favs[key];
    else state.favs[key] = 1;
    localStorage.setItem(KEY_FAVS, JSON.stringify(state.favs));
    render();
  }

  function setTab(id) {
    state.tab = id;
    state.favOnly = false;
    $("favBtn").setAttribute("aria-pressed", "false");
    Array.prototype.forEach.call(tabs.children, function (tab) {
      tab.setAttribute("aria-selected", tab.dataset.tab === id ? "true" : "false");
    });
    render();
  }

  function openSettings() {
    home.hidden = true;
    settings.hidden = false;
    window.scrollTo(0, 0);
  }

  function openHome() {
    settings.hidden = true;
    home.hidden = false;
    closeSheet();
    window.scrollTo(0, 0);
  }

  /* Возврат назад: меню, потом главный экран, потом выход. */
  window.__androidBack = function () {
    if (!sheet.hidden) { closeSheet(); return true; }
    if (!settings.hidden) { openHome(); return true; }
    if (state.favOnly) { setTab(state.tab); return true; }
    return false;
  };

  /* События */
  tabs.addEventListener("click", function (event) {
    var tab = event.target.closest(".tab");
    if (tab) setTab(tab.dataset.tab);
  });

  list.addEventListener("click", function (event) {
    var star = event.target.closest(".star");
    if (star) {
      event.stopPropagation();
      toggleFav(star.dataset.fav);
      return;
    }
    var card = event.target.closest(".card");
    if (card) copy(card.dataset.code);
  });

  $("favBtn").addEventListener("click", function () {
    state.favOnly = !state.favOnly;
    this.setAttribute("aria-pressed", state.favOnly ? "true" : "false");
    if (state.favOnly) {
      Array.prototype.forEach.call(tabs.children, function (tab) {
        tab.setAttribute("aria-selected", "false");
      });
    } else {
      setTab(state.tab);
    }
    render();
  });

  $("settingsBtn").addEventListener("click", openSettings);
  $("backBtn").addEventListener("click", openHome);

  settings.addEventListener("click", function (event) {
    var row = event.target.closest("[data-open]");
    if (row) openSheet(row.dataset.open);
  });

  sheet.addEventListener("click", function (event) {
    if (event.target === sheet) closeSheet();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !sheet.hidden) closeSheet();
  });

  /* Старт */
  $("platformValue").textContent = platformLabel();
  $("languageValue").textContent = state.lang;
  setTab("persona");

  if (!state.platform) openSheet("platform");
})();
