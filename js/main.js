(function () {
  "use strict";

  const STORAGE_KEYS = {
    config: "hpbd_my_hanh_writer_config_v2",
    opened: "hpbd_my_hanh_opened_cards_v2"
  };

  const VALID_FONTS = ["be-vietnam", "lora", "quicksand", "patrick-hand", "mali"];
  const VALID_COLORS = ["coral", "amber", "mint", "sky"];

  const defaultConfig = deepClone(window.BIRTHDAY_CONFIG || {});
  const state = loadConfig();
  let openedIds = loadJson(STORAGE_KEYS.opened, []);
  let activeCardIndex = -1;
  let candleStates = [];
  let celebrated = false;

  // Elements
  const heroTitle = document.getElementById("heroTitle");
  const heroName = document.getElementById("heroName");
  const heroSubtitle = document.getElementById("heroSubtitle");
  const cakeTitle = document.getElementById("cakeTitle");
  const cakeGuide = document.getElementById("cakeGuide");
  const candleStatus = document.getElementById("candleStatus");
  const candlesRow = document.getElementById("candlesRow");
  const blowAllBtn = document.getElementById("blowAllBtn");
  const relightBtn = document.getElementById("relightBtn");
  const wishBanner = document.getElementById("wishBanner");
  const afterBlowTitle = document.getElementById("afterBlowTitle");
  const afterBlowMessage = document.getElementById("afterBlowMessage");
  const openGuideTitle = document.getElementById("openGuideTitle");
  const openGuideText = document.getElementById("openGuideText");
  const readProgress = document.getElementById("readProgress");
  const cardsGrid = document.getElementById("cardsGrid");
  const footerText = document.getElementById("footerText");

  // Modal elements
  const cardModal = document.getElementById("cardModal");
  const closeCardModalBtn = document.getElementById("closeCardModal");
  const doneCardBtn = document.getElementById("doneCardBtn");
  const prevCardBtn = document.getElementById("prevCardBtn");
  const nextCardBtn = document.getElementById("nextCardBtn");
  const modalCardLabel = document.getElementById("modalCardLabel");
  const modalCardTitle = document.getElementById("modalCardTitle");
  const modalCardBody = document.getElementById("modalCardBody");
  const modalCardSignature = document.getElementById("modalCardSignature");

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  }

  function loadConfig() {
    const saved = loadJson(STORAGE_KEYS.config, null);
    if (saved && Array.isArray(saved.cards)) {
      return Object.assign(deepClone(defaultConfig), saved);
    }
    return deepClone(defaultConfig);
  }

  function safeColor(color) {
    return VALID_COLORS.includes(color) ? color : "coral";
  }

  function safeFont(font) {
    return VALID_FONTS.includes(font) ? font : "patrick-hand";
  }

  function clampCandles(n) {
    const num = Number.parseInt(n, 10);
    if (Number.isNaN(num)) return 5;
    return Math.max(1, Math.min(8, num));
  }

  function renderPage() {
    document.documentElement.setAttribute("data-card-font", safeFont(state.cardFont));

    const title = state.siteTitle || "Chúc Mừng Sinh Nhật!";
    document.title = state.recipientName ? `${title} ${state.recipientName}` : title;
    heroTitle.textContent = title;
    heroName.textContent = state.recipientName || "";
    heroSubtitle.textContent = state.subtitle || "";

    cakeTitle.textContent = state.cakeTitle || "Thổi nến & Ước một điều thật đẹp";
    cakeGuide.textContent = state.cakeGuide || "Bấm vào từng ngọn nến để thổi tắt nhé!";
    afterBlowTitle.textContent = state.afterBlowTitle || "Chúc điều ước của bạn thành hiện thực!";
    afterBlowMessage.textContent = state.afterBlowMessage || "Hãy mở các thiệp bên dưới để đọc lời chúc nhé.";

    openGuideTitle.textContent = state.openGuideTitle || "Hướng dẫn mở thiệp";
    openGuideText.textContent = state.openGuideText || "Bấm vào từng phong bì bên dưới để mở và đọc lời chúc.";
    footerText.textContent = state.footerText || "";

    initCandles();
    renderCards();
  }

  function initCandles() {
    const total = clampCandles(state.candleCount);
    candleStates = Array.from({ length: total }, () => true);
    celebrated = false;
    wishBanner.hidden = true;
    renderCandles();
  }

  function renderCandles() {
    candlesRow.innerHTML = "";
    const total = candleStates.length;
    const litCount = candleStates.filter(Boolean).length;
    candleStatus.textContent =
      litCount > 0 ? `Đang sáng: ${litCount} / ${total} ngọn nến` : "Tất cả nến đã tắt!";
    blowAllBtn.disabled = litCount === 0;

    candleStates.forEach((isLit, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `candle-btn candle-c${idx % 5}${isLit ? "" : " is-out"}`;
      btn.setAttribute("aria-label", isLit ? `Thổi tắt ngọn nến ${idx + 1}` : `Ngọn nến ${idx + 1} đã tắt`);
      btn.setAttribute("aria-pressed", String(!isLit));

      const flame = document.createElement("span");
      flame.className = "candle-flame";
      flame.setAttribute("aria-hidden", "true");

      const smoke = document.createElement("span");
      smoke.className = "candle-smoke";
      smoke.setAttribute("aria-hidden", "true");

      const wick = document.createElement("span");
      wick.className = "candle-wick";
      wick.setAttribute("aria-hidden", "true");

      const stick = document.createElement("span");
      stick.className = "candle-stick";
      stick.setAttribute("aria-hidden", "true");

      btn.append(flame, smoke, wick, stick);
      btn.addEventListener("click", () => blowSingleCandle(idx, btn));
      candlesRow.appendChild(btn);
    });
  }

  function blowSingleCandle(index, buttonEl) {
    if (!candleStates[index]) return;
    candleStates[index] = false;
    buttonEl.classList.add("is-out", "just-blown");
    buttonEl.setAttribute("aria-label", `Ngọn nến ${index + 1} đã tắt`);
    buttonEl.setAttribute("aria-pressed", "true");
    updateCandleProgress();
  }

  function blowAllCandles() {
    const buttons = candlesRow.querySelectorAll(".candle-btn");
    let anyChanged = false;

    candleStates.forEach((isLit, idx) => {
      if (isLit) {
        anyChanged = true;
        candleStates[idx] = false;
        const btn = buttons[idx];
        if (btn) {
          btn.classList.add("is-out", "just-blown");
          btn.setAttribute("aria-label", `Ngọn nến ${idx + 1} đã tắt`);
          btn.setAttribute("aria-pressed", "true");
        }
      }
    });

    if (anyChanged) updateCandleProgress();
  }

  function updateCandleProgress() {
    const total = candleStates.length;
    const litCount = candleStates.filter(Boolean).length;
    candleStatus.textContent =
      litCount > 0 ? `Đang sáng: ${litCount} / ${total} ngọn nến` : "Tất cả nến đã tắt!";
    blowAllBtn.disabled = litCount === 0;

    if (litCount === 0 && !celebrated) {
      celebrated = true;
      wishBanner.hidden = false;
      if (typeof window.launchConfetti === "function") {
        window.launchConfetti(110);
      }
    }
  }

  function renderCards() {
    cardsGrid.innerHTML = "";
    const cards = Array.isArray(state.cards) ? state.cards : [];
    const openedSet = new Set(openedIds);
    const openedCount = cards.filter((c) => openedSet.has(c.id)).length;
    readProgress.textContent = `Đã mở ${openedCount} / ${cards.length} thiệp`;

    cards.forEach((card, index) => {
      const accent = safeColor(card.colorAccent);
      const isOpened = openedSet.has(card.id);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isOpened ? "envelope-card is-opened" : "envelope-card";
      btn.setAttribute("data-accent", accent);
      btn.setAttribute("aria-label", `Mở ${card.label || "thiệp"}: ${card.title || ""}`);

      const flap = document.createElement("div");
      flap.className = "envelope-flap";

      const badge = document.createElement("span");
      badge.className = "envelope-badge";
      badge.textContent = card.label || `Thiệp ${index + 1}`;

      const status = document.createElement("span");
      status.className = "envelope-status";
      status.textContent = isOpened ? "Đã mở" : "Chưa mở";

      flap.append(badge, status);

      const body = document.createElement("div");
      body.className = "envelope-body";

      const h3 = document.createElement("h3");
      h3.className = "envelope-title";
      h3.textContent = card.title || "Lời chúc sinh nhật";

      const preview = document.createElement("p");
      preview.className = "envelope-preview";
      preview.textContent = card.preview || "Bấm vào đây để mở và đọc lời chúc.";

      const cta = document.createElement("span");
      cta.className = "envelope-cta";
      cta.textContent = isOpened ? "Đọc lại thiệp →" : "Bấm để mở thiệp →";

      body.append(h3, preview, cta);
      btn.append(flap, body);
      btn.addEventListener("click", () => openCard(index));
      cardsGrid.appendChild(btn);
    });
  }

  function openCard(index) {
    const cards = state.cards || [];
    if (!cards.length || index < 0 || index >= cards.length) return;

    activeCardIndex = index;
    const card = cards[index];

    if (!openedIds.includes(card.id)) {
      openedIds.push(card.id);
      saveJson(STORAGE_KEYS.opened, openedIds);
      renderCards();
    }

    modalCardLabel.textContent = card.label || `Thiệp ${index + 1}`;
    modalCardTitle.textContent = card.title || "Lời chúc sinh nhật";
    modalCardBody.textContent = card.message || "";
    modalCardSignature.textContent = card.signature || "";
    modalCardSignature.hidden = !card.signature;

    prevCardBtn.disabled = index === 0;
    nextCardBtn.disabled = index === cards.length - 1;

    cardModal.hidden = false;
    document.body.style.overflow = "hidden";
    closeCardModalBtn.focus();
  }

  function closeCardModal() {
    cardModal.hidden = true;
    document.body.style.overflow = "";
    activeCardIndex = -1;
  }

  blowAllBtn.addEventListener("click", blowAllCandles);
  relightBtn.addEventListener("click", initCandles);

  closeCardModalBtn.addEventListener("click", closeCardModal);
  doneCardBtn.addEventListener("click", closeCardModal);
  cardModal.addEventListener("click", (e) => {
    if (e.target === cardModal) closeCardModal();
  });

  prevCardBtn.addEventListener("click", () => {
    if (activeCardIndex > 0) openCard(activeCardIndex - 1);
  });

  nextCardBtn.addEventListener("click", () => {
    if (activeCardIndex < (state.cards || []).length - 1) openCard(activeCardIndex + 1);
  });

  document.addEventListener("keydown", (e) => {
    if (cardModal.hidden) return;
    if (e.key === "Escape") closeCardModal();
    if (e.key === "ArrowLeft" && activeCardIndex > 0) openCard(activeCardIndex - 1);
    if (e.key === "ArrowRight" && activeCardIndex < (state.cards || []).length - 1) openCard(activeCardIndex + 1);
  });

  renderPage();
})();
