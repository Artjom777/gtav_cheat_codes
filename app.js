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

  var INFO = {
    about: {
      title: "О приложении",
      text: "Коды ГТА V — справочник чит-кодов для одиночной игры GTA V. Коды работают только в сюжетном режиме и отключают достижения. Перед вводом сделайте сохранение игры."
    },
    privacy: {
      title: "Политика конфиденциальности",
      text: "Приложение не собирает личные данные и не отправляет их на сервер. Выбранная платформа, язык и избранные коды хранятся только на вашем устройстве."
    },
    "privacy-options": {
      title: "Параметры конфиденциальности",
      text: "Приложение хранит на устройстве только настройки: платформу, язык и список избранного. Эти данные можно удалить, очистив данные приложения."
    }
  };

  var LANGUAGES = ["System Default", "Русский", "English"];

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
              '<h3>' + escapeHtml(cheat.t) + "</h3>" +
              "<p>" + escapeHtml(cheat.d) + "</p>" +
              "<code>" + escapeHtml(codeFor(cheat)) + "</code>" +
            "</button>" +
            '<button class="star" data-fav="' + key + '" aria-pressed="' + (state.favs[key] ? "true" : "false") +
              '" aria-label="Избранное">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z"/></svg>' +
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
    var buttons = [];

    if (kind === "platform") {
      sheetTitle.textContent = "Выберите платформу";
      buttons = PLATFORMS.map(function (p) {
        return { label: p.label, action: function () { setPlatform(p.id); } };
      });
    } else if (kind === "language") {
      sheetTitle.textContent = "Язык";
      buttons = LANGUAGES.map(function (lang) {
        return { label: lang, action: function () { setLanguage(lang); } };
      });
    } else {
      var info = INFO[kind] || INFO.about;
      sheetTitle.textContent = info.title;
      var p = document.createElement("p");
      p.className = "sheet-text";
      p.textContent = info.text;
      sheetActions.appendChild(p);
      buttons = [{ label: "Закрыть", action: closeSheet, ghost: true }];
    }

    buttons.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = item.label;
      if (item.ghost) btn.className = "ghost";
      if (kind === "platform" && item.label === platformLabel()) btn.style.background = "#c9d8f7";
      if (kind === "language" && item.label === state.lang) btn.style.background = "#c9d8f7";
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
      empty.textContent = "Здесь пока нет кодов. Нажмите звезду на любой карточке, чтобы добавить код в избранное.";
    } else {
      setTab(state.tab);
    }
    render();
  });

  $("settingsBtn").addEventListener("click", function () {
    home.hidden = true;
    settings.hidden = false;
    window.scrollTo(0, 0);
  });

  $("backBtn").addEventListener("click", function () {
    settings.hidden = true;
    home.hidden = false;
    closeSheet();
    window.scrollTo(0, 0);
  });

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
