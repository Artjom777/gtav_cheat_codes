(function () {
  "use strict";

  var KEY_PLATFORM = "gtav.platform";
  var KEY_LANG = "gtav.lang";
  var KEY_FAVS = "gtav.favs";
  var KEY_THEME = "gtav.theme";
  var KEY_ACCENT = "gtav.accent";

  var THEMES = ["system", "light", "dark", "dynamic"];

  var ACCENTS = [
    { ru: "Синий", en: "Blue", hex: "#4a7bd0" },
    { ru: "Фиолетовый", en: "Purple", hex: "#7c6bd1" },
    { ru: "Розовый", en: "Pink", hex: "#c8689c" },
    { ru: "Красный", en: "Red", hex: "#c85555" },
    { ru: "Оранжевый", en: "Orange", hex: "#c47a3c" },
    { ru: "Жёлтый", en: "Yellow", hex: "#b8942a" },
    { ru: "Зелёный", en: "Green", hex: "#3f9a5e" },
    { ru: "Бирюзовый", en: "Teal", hex: "#2f939b" }
  ];

  var LANGUAGES = [
    { id: "system", ru: "Как в системе", en: "System default" },
    { id: "ru", ru: "Русский", en: "Русский" },
    { id: "en", ru: "English", en: "English" }
  ];

  var STR = {
    ru: {
      app: "Коды ГТА V",
      favorites: "Избранное",
      settings: "Настройки",
      back: "Назад",
      tabPersona: "Персонаж",
      tabItems: "Предметы",
      tabTransport: "Транспорт",
      tabWorld: "Мир",
      empty: "Здесь пока нет кодов. Нажмите звезду на карточке, чтобы добавить код в избранное.",
      personalization: "Персонализация",
      appSection: "Приложение",
      theme: "Тема",
      accent: "Основной цвет",
      platform: "Платформа",
      language: "Язык",
      notChosen: "Не выбрана",
      copied: "Код скопирован",
      colorApplied: "Цвет применён",
      dynamicColor: "Как в системе",
      custom: "Свой цвет",
      sheetPlatform: "Выберите платформу",
      sheetLanguage: "Язык",
      sheetTheme: "Тема",
      sheetAccent: "Основной цвет",
      rowPc: "ПК",
      rowXbox: "Xbox",
      rowPs: "PlayStation",
      rowPhone: "Телефон",
      themes: { system: "Системная", light: "Светлая", dark: "Тёмная", dynamic: "Динамичная" }
    },
    en: {
      app: "GTA V Codes",
      favorites: "Favorites",
      settings: "Settings",
      back: "Back",
      tabPersona: "Character",
      tabItems: "Items",
      tabTransport: "Vehicles",
      tabWorld: "World",
      empty: "No codes here yet. Tap the star on a card to add it to favorites.",
      personalization: "Personalization",
      appSection: "App",
      theme: "Theme",
      accent: "Accent color",
      platform: "Platform",
      language: "Language",
      notChosen: "Not selected",
      copied: "Code copied",
      colorApplied: "Color applied",
      dynamicColor: "From system",
      custom: "Custom",
      sheetPlatform: "Choose platform",
      sheetLanguage: "Language",
      sheetTheme: "Theme",
      sheetAccent: "Accent color",
      rowPc: "PC",
      rowXbox: "Xbox",
      rowPs: "PlayStation",
      rowPhone: "Phone",
      themes: { system: "System", light: "Light", dark: "Dark", dynamic: "Dynamic" }
    }
  };

  var PS_SIGNS = { "✕": "ps-cross", "○": "ps-circle", "□": "ps-square", "△": "ps-triangle" };
  var SHEET_TITLES = { platform: "sheetPlatform", language: "sheetLanguage", theme: "sheetTheme", accent: "sheetAccent" };

  function savedLang(value) {
    if (value === "Русский") return "ru";
    if (value === "English") return "en";
    for (var i = 0; i < LANGUAGES.length; i++) {
      if (LANGUAGES[i].id === value) return value;
    }
    return "system";
  }

  function savedTheme(value) {
    return THEMES.indexOf(value) >= 0 ? value : "system";
  }

  var state = {
    platform: localStorage.getItem(KEY_PLATFORM) || "",
    lang: savedLang(localStorage.getItem(KEY_LANG)),
    theme: savedTheme(localStorage.getItem(KEY_THEME)),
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

  /** Язык интерфейса: ru, en или язык системы. */
  function lang() {
    if (state.lang === "ru" || state.lang === "en") return state.lang;
    var nav = String(navigator.language || "ru").toLowerCase();
    return nav.indexOf("ru") === 0 ? "ru" : "en";
  }

  function t(key) {
    var table = STR[lang()];
    return (table && table[key]) || STR.ru[key] || "";
  }

  function localized(item) {
    return item[lang()] || item.ru;
  }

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
    return t("themes")[state.theme] || t("themes").system;
  }

  function accentLabel() {
    var accent = clampColor(state.accent);
    for (var i = 0; i < ACCENTS.length; i++) {
      if (ACCENTS[i].hex === accent) return localized(ACCENTS[i]);
    }
    return t("custom");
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
    $("accentValue").textContent = state.theme === "dynamic" ? t("dynamicColor") : accentLabel();
    $("accentDot").style.background = accent;
  }

  function platformLabel() {
    for (var i = 0; i < PLATFORMS.length; i++) {
      if (PLATFORMS[i].id === state.platform) return localized(PLATFORMS[i]);
    }
    return t("notChosen");
  }

  function languageLabel() {
    for (var i = 0; i < LANGUAGES.length; i++) {
      if (LANGUAGES[i].id === state.lang) return localized(LANGUAGES[i]);
    }
    return localized(LANGUAGES[0]);
  }

  function cheatTitle(cheat) {
    return (lang() === "en" && cheat.te) || cheat.t;
  }

  function cheatDesc(cheat) {
    return (lang() === "en" && cheat.de) || cheat.d;
  }

  function codeFor(cheat) {
    var key = state.platform || "phone";
    if (key === "phone" && !cheat.phone && cheat.pc) return cheat.pc;
    return cheat[key] || cheat.phone || cheat.pc || "";
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /** Кнопка геймпада: цветной значок вместо буквы. */
  function tokenHtml(token, platform) {
    if (platform === "ps") {
      if (PS_SIGNS[token]) return '<span class="sym ' + PS_SIGNS[token] + '">' + token + "</span>";
      if (/^[LR][123]$/.test(token)) return '<span class="pill">' + token + "</span>";
      return '<span class="arrow">' + escapeHtml(token) + "</span>";
    }
    if (platform === "xbox") {
      if (/^[ABXY]$/.test(token)) {
        return '<span class="xb xb-' + token.toLowerCase() + '">' + token + "</span>";
      }
      if (/^[LR][BST]$/.test(token)) return '<span class="pill">' + token + "</span>";
      return '<span class="arrow">' + escapeHtml(token) + "</span>";
    }
    return escapeHtml(token);
  }

  function codeValueHtml(code, platform) {
    if (platform !== "ps" && platform !== "xbox") return escapeHtml(code);
    return code.split(" ").map(function (token) { return tokenHtml(token, platform); }).join(" ");
  }

  /** Одна строка кода: подпись платформы и значение. */
  function codeRow(label, code, platform) {
    var current = state.platform === platform ? " is-current" : "";
    return '<div class="code-row' + current + '">' +
      '<span class="code-label">' + escapeHtml(label) + "</span>" +
      '<span class="code-value">' + codeValueHtml(code, platform) + "</span>" +
    "</div>";
  }

  /** Пометка: кода нет на PS3 и Xbox 360. */
  function noteHtml(cheat) {
    if (!cheat.old) return "";
    return '<span class="code-note"><s>PS3</s> <s>Xbox 360</s></span>';
  }

  /** Все коды карточки: ПК, Xbox, PlayStation и телефон. */
  function codeHtml(cheat) {
    var html = "";
    if (cheat.pc) html += codeRow(t("rowPc"), cheat.pc, "pc");
    if (cheat.xbox) html += codeRow(t("rowXbox"), cheat.xbox, "xbox");
    if (cheat.ps) html += codeRow(t("rowPs"), cheat.ps, "ps");
    if (cheat.phone) html += codeRow(t("rowPhone"), cheat.phone, "phone");
    return html;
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
              "<h3>" + escapeHtml(cheatTitle(cheat)) + "</h3>" +
              "<p>" + escapeHtml(cheatDesc(cheat)) + "</p>" +
              '<div class="code">' + codeHtml(cheat) + noteHtml(cheat) + "</div>" +
            "</button>" +
            '<button class="star" data-fav="' + key + '" aria-pressed="' +
              (state.favs[key] ? "true" : "false") + '" aria-label="' + escapeHtml(t("favorites")) + '">' +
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
      showToast(t("copied"));
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(t("copied")); },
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
    try { document.execCommand("copy"); showToast(t("copied")); }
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
      var label = localized(item);
      var swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "swatch";
      swatch.style.background = item.hex;
      swatch.setAttribute("aria-label", label);
      swatch.setAttribute("aria-pressed", item.hex === current && state.theme !== "dynamic" ? "true" : "false");
      swatch.addEventListener("click", function () { setAccent(item.hex); });
      grid.appendChild(swatch);
    });

    sheetActions.appendChild(grid);

    var custom = document.createElement("label");
    custom.className = "custom-color";
    custom.innerHTML = "<span>" + t("custom") + "</span>";

    var input = document.createElement("input");
    input.type = "color";
    input.value = current;
    input.setAttribute("aria-label", t("custom"));
    input.addEventListener("input", function () { setAccent(input.value, true); });
    input.addEventListener("change", function () { setAccent(input.value); });
    custom.appendChild(input);
    sheetActions.appendChild(custom);
  }

  function openSheet(kind) {
    sheetActions.innerHTML = "";
    sheetTitle.textContent = t(SHEET_TITLES[kind] || "sheetPlatform");

    if (kind === "theme") {
      THEMES.forEach(function (id) {
        addOption(t("themes")[id], id === state.theme, function () { setTheme(id); });
      });
    } else if (kind === "accent") {
      openAccentSheet();
    } else if (kind === "language") {
      LANGUAGES.forEach(function (item) {
        addOption(localized(item), item.id === state.lang, function () { setLanguage(item.id); });
      });
    } else {
      PLATFORMS.forEach(function (item) {
        addOption(localized(item), item.id === state.platform, function () { setPlatform(item.id); });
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

  function setLanguage(id) {
    state.lang = savedLang(id);
    localStorage.setItem(KEY_LANG, state.lang);
    closeSheet();
    applyLanguage();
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
      showToast(t("colorApplied"));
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

  /* Язык: тексты страницы, вкладки и подписи настроек. */
  function applyLanguage() {
    document.documentElement.lang = lang();
    document.title = t("app");

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    Array.prototype.forEach.call(tabs.children, function (tab) {
      tab.textContent = t("tab" + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1));
    });

    $("platformValue").textContent = platformLabel();
    $("languageValue").textContent = languageLabel();
    applyTheme();
    render();
  }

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
  applyLanguage();
  setTab("persona");

  if (!state.platform) openSheet("platform");
})();
