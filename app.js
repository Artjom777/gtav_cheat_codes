(function () {
  "use strict";

  var KEY_PLATFORM = "gtav.platform";
  var KEY_LANG = "gtav.lang";
  var KEY_FAVS = "gtav.favs";
  var KEY_THEME = "gtav.theme";
  var KEY_ACCENT = "gtav.accent";

  var THEMES = [
    { id: "system", label: "Системная" },
    { id: "light", label: "Светлая" },
    { id: "dark", label: "Тёмная" },
    { id: "dynamic", label: "Динамичная" }
  ];

  var ACCENTS = [
    { label: "Синий", hex: "#4a7bd0" },
    { label: "Фиолетовый", hex: "#7c6bd1" },
    { label: "Розовый", hex: "#c8689c" },
    { label: "Красный", hex: "#c85555" },
    { label: "Оранжевый", hex: "#c47a3c" },
    { label: "Жёлтый", hex: "#b8942a" },
    { label: "Зелёный", hex: "#3f9a5e" },
    { label: "Бирюзовый", hex: "#2f939b" }
  ];

  var LANGUAGES = ["System Default", "Русский", "English"];
  var PS_SIGNS = { "✕": "ps-cross", "○": "ps-circle", "□": "ps-square", "△": "ps-triangle" };

  var state = {
    platform: localStorage.getItem(KEY_PLATFORM) || "",
    lang: localStorage.getItem(KEY_LANG) || "System Default",
    theme: localStorage.getItem(KEY_THEME) || "system",
    accent: localStorage.getItem(KEY_ACCENT) || ACCENTS[0].hex,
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
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function clampColor(value) {
    return /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : ACCENTS[0].hex;
  }

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(hex) {
    var rgb = hexToRgb(hex).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function systemDark() {
    return darkQuery ? darkQuery.matches : true;
  }

  /** Цвет системы для темы «Динамичная». */
  function dynamicColor() {
    if (window.Android && typeof window.Android.systemColor === "function") {
      try {
        var value = window.Android.systemColor();
        if (/^#[0-9a-f]{6}$/i.test(value)) return value;
      } catch (e) { /* цвет недоступен */ }
    }
    return state.accent;
  }

  function effectiveAccent() {
    if (state.theme === "dynamic") return clampColor(dynamicColor());
    return clampColor(state.accent);
  }

  function themeLabel() {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === state.theme) return THEMES[i].label;
    }
    return THEMES[0].label;
  }

  function accentLabel() {
    var accent = clampColor(state.accent);
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].hex === accent) return ACCENTS[i].label;
    }
    return "Свой цвет";
  }

  function applyTheme() {
    var dark = state.theme === "dark" ? true : state.theme === "light" ? false : systemDark();
    var accent = effectiveAccent();
    var rgb = hexToRgb(accent);
    var root = document.documentElement;

    root.dataset.theme = dark ? "dark" : "light";
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-soft", "rgba(" + rgb.join(",") + ",.18)");
    root.style.setProperty("--on-accent", luminance(accent) > 0.55 ? "#101216" : "#ffffff");

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0b0b0d" : "#f6f6f9");

    $("themeValue").textContent = themeLabel();
    $("accentValue").textContent = state.theme === "dynamic" ? "Как в системе" : accentLabel();
    $("accentDot").style.background = accent;
  }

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
    var delay = 0;

    cats.forEach(function (cat) {
      (CHEATS[cat] || []).forEach(function (cheat, index) {
        var key = favKey(cat, index);
        if (state.favOnly && !state.favs[key]) return;
        items.push(
          '<div class="card-wrap" style="animation-delay:' + Math.min(delay, 180) + 'ms">' +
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
        delay += 20;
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

  function addOption(label, selected, action) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    if (selected) btn.className = "selected";
    btn.addEventListener("click", action);
    sheetActions.appendChild(btn);
  }

  function openAccentSheet() {
    var grid = document.createElement("div");
    grid.className = "accent-grid";
    var current = clampColor(state.accent);

    ACCENTS.forEach(function (item) {
      var swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "swatch";
      swatch.style.background = item.hex;
      swatch.setAttribute("aria-label", item.label);
      swatch.setAttribute("aria-pressed", item.hex === current && state.theme !== "dynamic" ? "true" : "false");
      swatch.addEventListener("click", function () { setAccent(item.hex); });
      grid.appendChild(swatch);
    });

    sheetActions.appendChild(grid);

    var custom = document.createElement("label");
    custom.className = "custom-color";
    custom.innerHTML = "<span>Свой цвет</span>";

    var input = document.createElement("input");
    input.type = "color";
    input.value = current;
    input.setAttribute("aria-label", "Свой цвет");
    input.addEventListener("input", function () { setAccent(input.value, true); });
    input.addEventListener("change", function () { setAccent(input.value); });
    custom.appendChild(input);
    sheetActions.appendChild(custom);
  }

  function openSheet(kind) {
    sheetActions.innerHTML = "";
    var titles = { platform: "Выберите платформу", language: "Язык", theme: "Тема", accent: "Основной цвет" };
    sheetTitle.textContent = titles[kind] || "Выберите платформу";

    if (kind === "theme") {
      THEMES.forEach(function (theme) {
        addOption(theme.label, theme.id === state.theme, function () { setTheme(theme.id); });
      });
    } else if (kind === "accent") {
      openAccentSheet();
    } else if (kind === "language") {
      LANGUAGES.forEach(function (lang) {
        addOption(lang, lang === state.lang, function () { setLanguage(lang); });
      });
    } else {
      PLATFORMS.forEach(function (item) {
        addOption(item.label, item.label === platformLabel(), function () { setPlatform(item.id); });
      });
    }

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

  function setTheme(id) {
    state.theme = id;
    localStorage.setItem(KEY_THEME, id);
    applyTheme();
    closeSheet();
  }

  function setAccent(hex, keepSheetOpen) {
    state.accent = clampColor(hex);
    localStorage.setItem(KEY_ACCENT, state.accent);
    if (state.theme === "dynamic") {
      state.theme = "system";
      localStorage.setItem(KEY_THEME, state.theme);
    }
    applyTheme();
    if (!keepSheetOpen) {
      closeSheet();
      showToast("Цвет применён");
    }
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

  function animate(el) {
    el.classList.remove("view-in");
    void el.offsetWidth;
    el.classList.add("view-in");
  }

  function openSettings() {
    home.hidden = true;
    settings.hidden = false;
    animate(settings);
    window.scrollTo(0, 0);
  }

  function openHome() {
    settings.hidden = true;
    home.hidden = false;
    closeSheet();
    animate(home);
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

  if (darkQuery) {
    var onScheme = function () { if (state.theme === "system" || state.theme === "dynamic") applyTheme(); };
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }

  /* Старт */
  $("platformValue").textContent = platformLabel();
  $("languageValue").textContent = state.lang;
  applyTheme();
  setTab("persona");

  if (!state.platform) openSheet("platform");
})();
