(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const STORAGE_KEYS = {
    config: "hpbd_my_hanh_story_config_v4",
    opened: "hpbd_my_hanh_story_opened_v3"
  };

  const VALID_ACCENTS = ["rose", "honey", "sage", "sky"];
  const VALID_FRAME_STYLES = ["polaroid", "film", "classic", "soft-border"];
  const ACCENT_MAP = {
    coral: "rose",
    amber: "honey",
    mint: "sage",
    sky: "sky",
    rose: "rose",
    honey: "honey",
    sage: "sage"
  };

  const CANDLE_PALETTES = [
    ["#f2b1ad", "#fff4f2"],
    ["#efd08f", "#fffaf0"],
    ["#9ecbb7", "#f2faf6"],
    ["#9fc0d9", "#f2f8fc"],
    ["#dfb2cb", "#fcf3f8"]
  ];

  const TILT_ANGLES = [-2.6, 2.2, -1.6, 2.8, -2.1, 1.8];

  const SEAL_ICONS = {
    heart:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.6l-1.3-1.2C5.6 14.8 2.5 12 2.5 8.5 2.5 5.8 4.6 3.7 7.3 3.7c1.6 0 3.1.8 4.1 2l.6.7.6-.7c1-1.2 2.5-2 4.1-2 2.7 0 4.8 2.1 4.8 4.8 0 3.5-3.1 6.3-8.2 10.9L12 20.6z"/></svg>',
    star:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2l2.4 5.2 5.7.6-4.2 3.9 1.2 5.6L12 15.6 6.9 18.5l1.2-5.6-4.2-3.9 5.7-.6L12 3.2z"/></svg>',
    flower:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.2" r="3.1"/><circle cx="16.6" cy="10.6" r="3.1"/><circle cx="14.8" cy="16.1" r="3.1"/><circle cx="9.2" cy="16.1" r="3.1"/><circle cx="7.4" cy="10.6" r="3.1"/><circle cx="12" cy="12" r="2.2" opacity=".45"/></svg>',
    sparkle:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8c.7 4.4 2.8 6.5 7.2 7.2-4.4.7-6.5 2.8-7.2 7.2-.7-4.4-2.8-6.5-7.2-7.2 4.4-.7 6.5-2.8 7.2-7.2zm6.4 12.6c.3 1.7 1.1 2.5 2.8 2.8-1.7.3-2.5 1.1-2.8 2.8-.3-1.7-1.1-2.5-2.8-2.8 1.7-.3 2.5-1.1 2.8-2.8z"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.4 3.5a8.6 8.6 0 1 0 5.1 13.7A7.2 7.2 0 0 1 15.4 3.5z"/></svg>'
  };

  const config = loadConfig();
  let openedSet = new Set(loadJson(STORAGE_KEYS.opened, []));
  let candlesLit = [];
  let activeCandlePointerId = null;
  let transitionTimer = null;
  let typewriterTimer = null;
  let isTypingWish = false;
  let typewriterUnits = [];
  let typewriterIndex = 0;
  let stageTimers = [];
  let activeIndex = -1;
  let lastFocusedEl = null;
  let isSwitchingLetter = false;
  let giftOpened = Boolean(config.photoGift.openedByDefault);
  let giftOpenTimer = null;
  let activeMemoryIndex = -1;
  let memoryReturnFocus = null;
  let visibleMemories = [];

  // DOM refs
  const bodyEl = document.body;
  const siteTitlePrefix = document.getElementById("siteTitlePrefix");
  const recipientNameEl = document.getElementById("recipientName");
  const storySubtitle = document.getElementById("storySubtitle");
  const pageDescription = document.getElementById("pageDescription");
  const openGraphTitle = document.getElementById("openGraphTitle");
  const openGraphDescription = document.getElementById("openGraphDescription");
  const svgCandlesLayer = document.getElementById("svgCandlesLayer");
  const cakeCaption = document.getElementById("cakeCaption");
  const cakeHint = document.getElementById("cakeHint");
  const blowAllBtn = document.getElementById("blowAllBtn");
  const wishReveal = document.getElementById("wishReveal");
  const afterBlowTitle = document.getElementById("afterBlowTitle");
  const afterBlowMessage = document.getElementById("afterBlowMessage");
  const relightBtn = document.getElementById("relightBtn");
  const cardsHint = document.getElementById("cardsHint");
  const backToCakeBtn = document.getElementById("backToCakeBtn");
  const envelopesTable = document.getElementById("envelopesTable");
  const footerText = document.getElementById("footerText");
  const photoGiftTitle = document.getElementById("photoGiftTitle");
  const photoGiftHint = document.getElementById("photoGiftHint");
  const photoGiftButton = document.getElementById("photoGiftButton");
  const photoGiftButtonLabel = document.getElementById("photoGiftButtonLabel");
  const memoriesSection = document.getElementById("memoriesSection");
  const memoriesTitle = document.getElementById("memoriesTitle");
  const memoriesHint = document.getElementById("memoriesHint");
  const memoriesEmpty = document.getElementById("memoriesEmpty");
  const memoryGallery = document.getElementById("memoryGallery");
  const backToCardsFromMemories = document.getElementById("backToCardsFromMemories");
  const memoryLightbox = document.getElementById("memoryLightbox");
  const memoryLightboxBackdrop = document.getElementById("memoryLightboxBackdrop");
  const memoryLightboxClose = document.getElementById("memoryLightboxClose");
  const memoryLightboxPrevious = document.getElementById("memoryLightboxPrevious");
  const memoryLightboxNext = document.getElementById("memoryLightboxNext");
  const memoryLightboxImage = document.getElementById("memoryLightboxImage");
  const memoryLightboxCaption = document.getElementById("memoryLightboxCaption");

  // Letter stage refs
  const letterStage = document.getElementById("letterStage");
  const letterBackdrop = document.getElementById("letterBackdrop");
  const letterCloseBtn = document.getElementById("letterCloseBtn");
  const stageEnvelope = document.getElementById("stageEnvelope");
  const stageEnvSeal = document.getElementById("stageEnvSeal");
  const letterPaper = document.getElementById("letterPaper");
  const letterCoverNote = document.getElementById("letterCoverNote");
  const letterTitle = document.getElementById("letterTitle");
  const letterBody = document.getElementById("letterBody");
  const letterSignature = document.getElementById("letterSignature");
  const prevCardBtn = document.getElementById("prevCardBtn");
  const nextCardBtn = document.getElementById("nextCardBtn");

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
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

  function normalizeCard(raw, idx) {
    const accent =
      ACCENT_MAP[raw && raw.accentColor] || VALID_ACCENTS[idx % VALID_ACCENTS.length];
    const seal = SEAL_ICONS[raw && raw.sealIcon]
      ? raw.sealIcon
      : ["heart", "star", "flower", "sparkle"][idx % 4];
    return {
      id: (raw && raw.id) || `card-${idx}`,
      coverText: (raw && raw.coverText) || "",
      title: (raw && raw.title) || "",
      body: (raw && raw.body) || "",
      signature: (raw && raw.signature) || "",
      accentColor: accent,
      sealIcon: seal
    };
  }

  function normalizeMemory(raw, index) {
    const style =
      raw && VALID_FRAME_STYLES.includes(raw.frameStyle) ? raw.frameStyle : "polaroid";
    return {
      id: (raw && raw.id) || `memory-${index + 1}`,
      src: (raw && typeof raw.src === "string" && raw.src) || "",
      caption: (raw && typeof raw.caption === "string" && raw.caption) || "",
      frameStyle: style
    };
  }

  function loadConfig() {
    const base = window.BIRTHDAY_CONFIG;
    if (!base || !Array.isArray(base.cards)) {
      throw new Error("js/config.js must define window.BIRTHDAY_CONFIG with a cards array.");
    }

    const saved = loadJson(STORAGE_KEYS.config, null);
    const merged = Object.assign({}, base, saved && Array.isArray(saved.cards) ? saved : {});
    merged.cards = merged.cards.map(normalizeCard);
    merged.memories = Array.isArray(merged.memories)
      ? merged.memories.map(normalizeMemory)
      : [];
    merged.photoGift = Object.assign(
      {},
      base.photoGift || {},
      saved &&
      saved.photoGift &&
      typeof saved.photoGift === "object" &&
      !Array.isArray(saved.photoGift)
        ? saved.photoGift
        : {}
    );
    merged.candleCount = clampCandleCount(merged.candleCount);
    return merged;
  }

  function clampCandleCount(n) {
    const val = Number.parseInt(n, 10);
    if (Number.isNaN(val)) return 5;
    return Math.max(1, Math.min(8, val));
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    }
    return el;
  }

  function clearStageTimers() {
    stageTimers.forEach((id) => clearTimeout(id));
    stageTimers = [];
    isSwitchingLetter = false;
    letterPaper.classList.remove(
      "is-switching",
      "is-switching-next",
      "is-switching-prev",
      "is-entering-next",
      "is-entering-prev"
    );
  }

  function renderText() {
    const fullTitle = `${config.siteTitle || ""} ${config.recipientName || ""}`.trim();
    document.title = fullTitle;
    pageDescription.content = config.subtitle || "";
    openGraphTitle.content = fullTitle;
    openGraphDescription.content = config.subtitle || "";
    siteTitlePrefix.textContent = config.siteTitle || "";
    recipientNameEl.textContent = config.recipientName || "";
    storySubtitle.textContent = config.subtitle || "";
    cakeHint.textContent = config.cakeHint || "";
    blowAllBtn.textContent = config.blowAllLabel || "";
    afterBlowTitle.textContent = config.afterBlowTitle || "";
    afterBlowMessage.textContent = config.afterBlowMessage || "";
    relightBtn.textContent = config.relightLabel || "";
    backToCakeBtn.textContent = config.backToCakeLabel || "";
    cardsHint.textContent = config.cardsHint || "";
    footerText.textContent = config.footerText || "";
    photoGiftTitle.textContent = config.photoGift.title || "";
    photoGiftHint.textContent = config.photoGift.hint || "";
    memoriesTitle.textContent = config.photoGift.memoriesTitle || "";
    memoriesHint.textContent = config.photoGift.memoriesHint || "";
    memoriesEmpty.textContent = config.photoGift.emptyMessage || "";
    backToCardsFromMemories.textContent = config.photoGift.backLabel || "";
    photoGiftButtonLabel.textContent = config.photoGift.openLabel || "";
    photoGiftButton.setAttribute("aria-label", config.photoGift.openLabel || "");
    memoryLightboxClose.textContent = "×";
    memoryLightboxClose.setAttribute("aria-label", config.photoGift.closeLabel || "");
    memoryLightboxPrevious.textContent = "‹";
    memoryLightboxPrevious.setAttribute("aria-label", config.photoGift.previousLabel || "");
    memoryLightboxNext.textContent = "›";
    memoryLightboxNext.setAttribute("aria-label", config.photoGift.nextLabel || "");
  }

  /* ----------------------------------------------------------
     HỒI 1: Vẽ & tương tác nến SVG (1–8 ngọn theo đường cong)
     ---------------------------------------------------------- */
  function buildCandles() {
    svgCandlesLayer.innerHTML = "";
    const total = config.candleCount;
    candlesLit = Array.from({ length: total }, () => true);

    const span = total === 1 ? 0 : Math.min(118, 22 * (total - 1));
    const startX = 180 - span / 2;
    const hitW = total >= 7 ? 24 : total >= 5 ? 28 : 34;

    for (let i = 0; i < total; i++) {
      const t = total === 1 ? 0.5 : i / (total - 1);
      const x = total === 1 ? 180 : startX + span * t;
      // Đường cong nhẹ khớp với mặt trên bánh elip
      const centered = (t - 0.5) * 2; // -1 .. 1
      const baseY = 136 - (1 - centered * centered) * 6;
      const height = 38 + (i % 2 === 0 ? 5 : 0) + (total >= 6 && i % 3 === 1 ? -4 : 0);
      const [cMain, cStripe] = CANDLE_PALETTES[i % CANDLE_PALETTES.length];
      const stickW = total >= 7 ? 8.5 : 10;

      const g = svgEl("g", {
        class: "candle-group",
        "data-index": i,
        role: "button",
        tabindex: "0",
        "aria-label": "Thổi tắt ngọn nến"
      });

      // Vùng chạm rộng rãi cho ngón tay
      g.appendChild(
        svgEl("rect", {
          class: "candle-hitbox",
          x: x - hitW / 2,
          y: baseY - height - 42,
          width: hitW,
          height: height + 50,
          rx: 8
        })
      );

      // Thân nến
      g.appendChild(
        svgEl("rect", {
          class: "candle-body",
          x: x - stickW / 2,
          y: baseY - height,
          width: stickW,
          height,
          rx: 3.5,
          fill: cMain
        })
      );

      // Sọc chéo trang trí nhẹ trên nến
      for (let s = 0; s < 3; s++) {
        const sy = baseY - height + 8 + s * 10;
        if (sy + 4 < baseY) {
          g.appendChild(
            svgEl("line", {
              x1: x - stickW / 2 + 1,
              y1: sy + 3,
              x2: x + stickW / 2 - 1,
              y2: sy - 1,
              stroke: cStripe,
              "stroke-width": "2.2",
              "stroke-linecap": "round",
              opacity: "0.75"
            })
          );
        }
      }

      // Bấc nến
      const wickTop = baseY - height - 6;
      g.appendChild(
        svgEl("line", {
          x1: x,
          y1: baseY - height,
          x2: x,
          y2: wickTop,
          stroke: "#4a372e",
          "stroke-width": "1.9",
          "stroke-linecap": "round"
        })
      );

      // Làn khói trắng khi nến tắt
      g.appendChild(
        svgEl("path", {
          class: "candle-smoke smoke-a",
          d: `M${x} ${wickTop} C${x - 4} ${wickTop - 10}, ${x + 5} ${wickTop - 18}, ${x - 2} ${wickTop - 28}`
        })
      );
      g.appendChild(
        svgEl("path", {
          class: "candle-smoke smoke-b",
          d: `M${x} ${wickTop} C${x + 5} ${wickTop - 8}, ${x - 4} ${wickTop - 17}, ${x + 3} ${wickTop - 26}`
        })
      );

      // Ngọn lửa lung linh
      const flameG = svgEl("g", { class: "candle-flame-group" });
      flameG.appendChild(
        svgEl("path", {
          d: `M${x} ${wickTop - 23} C${x + 7.5} ${wickTop - 13}, ${x + 7} ${wickTop - 2}, ${x} ${wickTop - 1} C${x - 7} ${wickTop - 2}, ${x - 7.5} ${wickTop - 13}, ${x} ${wickTop - 23} Z`,
          fill: "url(#flameOuter)"
        })
      );
      flameG.appendChild(
        svgEl("ellipse", {
          cx: x,
          cy: wickTop - 7,
          rx: 2.6,
          ry: 4.5,
          fill: "url(#flameInner)"
        })
      );
      g.appendChild(flameG);

      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          blowCandle(i);
        }
      });

      svgCandlesLayer.appendChild(g);
    }
  }

  function extinguishVisual(idx) {
    const g = svgCandlesLayer.querySelector(`.candle-group[data-index="${idx}"]`);
    if (!g) return;
    g.classList.remove("just-blown");
    void g.getBoundingClientRect();
    g.classList.add("is-out", "just-blown");
    g.setAttribute("aria-label", "Ngọn nến đã tắt");
  }

  function blowCandle(idx) {
    if (!candlesLit[idx]) return;
    candlesLit[idx] = false;
    extinguishVisual(idx);
    checkAllOut();
  }

  function blowAllCandles() {
    const remaining = candlesLit
      .map((lit, idx) => (lit ? idx : -1))
      .filter((idx) => idx !== -1)
      .sort(
        (a, b) =>
          Math.abs(a - (candlesLit.length - 1) / 2) -
          Math.abs(b - (candlesLit.length - 1) / 2)
      );
    if (!remaining.length) return;

    remaining.forEach((idx) => {
      candlesLit[idx] = false;
    });
    blowAllBtn.disabled = true;

    if (prefersReducedMotion()) {
      remaining.forEach(extinguishVisual);
      checkAllOut();
      return;
    }

    const step = 95;
    const fadeDuration = 180;
    remaining.forEach((idx, order) => {
      setTimeout(() => {
        const candle = svgCandlesLayer.querySelector(`.candle-group[data-index="${idx}"]`);
        if (candle) candle.classList.add("is-blowing");
        setTimeout(() => {
          extinguishVisual(idx);
          if (order === remaining.length - 1) checkAllOut();
        }, fadeDuration);
      }, order * step);
    });
  }

  function clearWishTimers() {
    clearTimeout(typewriterTimer);
    clearTimeout(transitionTimer);
    typewriterTimer = null;
    transitionTimer = null;
    isTypingWish = false;
    typewriterUnits = [];
    typewriterIndex = 0;
  }

  function restoreWishText() {
    [afterBlowTitle, afterBlowMessage].forEach((el) => {
      const fullText = el.getAttribute("aria-label");
      if (fullText !== null) {
        el.textContent = fullText;
        el.removeAttribute("aria-label");
      }
    });
    wishReveal.classList.remove("is-complete");
    wishReveal.style.minHeight = "";
  }

  function addWishTextUnits(element, text) {
    element.setAttribute("aria-label", text);
    const visual = document.createElement("span");
    visual.className = "wish-visual";
    visual.setAttribute("aria-hidden", "true");
    element.replaceChildren(visual);

    let word = null;
    Array.from(text.replace(/\r\n?/g, "\n")).forEach((character) => {
      if (character === "\n") {
        word = null;
        visual.appendChild(document.createElement("br"));
        typewriterUnits.push({ delay: 480 });
        return;
      }

      if (/\s/.test(character)) {
        word = null;
        visual.appendChild(document.createTextNode(character));
        typewriterUnits.push({ delay: 38 });
        return;
      }

      if (!word) {
        word = document.createElement("span");
        word.className = "wish-word";
        visual.appendChild(word);
      }

      const glyph = document.createElement("span");
      glyph.className = "wish-character";
      glyph.textContent = character;
      word.appendChild(glyph);

      const delay = character === "," ? 150 : /[.!?…]/.test(character) ? 340 : 38;
      typewriterUnits.push({ element: glyph, delay });
    });
  }

  function scheduleCardsTransition() {
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => {
      transitionTimer = null;
      bodyEl.setAttribute("data-act", "cards");
      relightBtn.hidden = false;
    }, 700);
  }

  function finishWishTyping() {
    if (!isTypingWish) return;

    clearTimeout(typewriterTimer);
    typewriterTimer = null;
    wishReveal.classList.add("is-complete");
    typewriterUnits.forEach((unit) => {
      if (unit.element) unit.element.classList.add("is-visible");
    });
    isTypingWish = false;
    scheduleCardsTransition();
  }

  function revealNextWishCharacter() {
    if (!isTypingWish) return;

    const unit = typewriterUnits[typewriterIndex];
    if (!unit) {
      finishWishTyping();
      return;
    }

    if (unit.element) unit.element.classList.add("is-visible");
    typewriterIndex += 1;
    typewriterTimer = setTimeout(revealNextWishCharacter, unit.delay);
  }

  function startWishTyping() {
    clearWishTimers();
    restoreWishText();
    wishReveal.hidden = false;

    if (prefersReducedMotion()) {
      scheduleCardsTransition();
      return;
    }

    typewriterUnits = [];
    addWishTextUnits(afterBlowTitle, afterBlowTitle.textContent);
    addWishTextUnits(afterBlowMessage, afterBlowMessage.textContent);
    wishReveal.style.minHeight = `${wishReveal.getBoundingClientRect().height}px`;
    isTypingWish = true;
    revealNextWishCharacter();
  }

  function checkAllOut() {
    if (candlesLit.some(Boolean)) return;

    cakeCaption.hidden = true;
    bodyEl.setAttribute("data-lit", "day");
    blowAllBtn.disabled = false;

    startWishTyping();

    if (typeof window.launchConfetti === "function") {
      window.launchConfetti(96);
    }
  }

  function relightRitual() {
    clearTimeout(giftOpenTimer);
    giftOpenTimer = null;
    photoGiftButton.disabled = false;
    photoGiftButton.classList.remove("is-opening");
    clearWishTimers();
    restoreWishText();
    bodyEl.setAttribute("data-act", "candles");
    bodyEl.setAttribute("data-lit", "candles");
    wishReveal.hidden = true;
    relightBtn.hidden = true;
    cakeCaption.hidden = false;
    blowAllBtn.disabled = false;
    buildCandles();
  }

  wishReveal.tabIndex = 0;
  wishReveal.addEventListener("click", finishWishTyping);
  wishReveal.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && isTypingWish) {
      e.preventDefault();
      finishWishTyping();
    }
  });

  // Hỗ trợ chạm từng ngọn HOẶC nhấn giữ và vuốt ngang qua ngọn lửa
  function handleCandlePointerHit(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el) return;
    const g = el.closest(".candle-group");
    if (!g) return;
    const idx = Number.parseInt(g.getAttribute("data-index"), 10);
    if (!Number.isNaN(idx)) blowCandle(idx);
  }

  svgCandlesLayer.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    activeCandlePointerId = e.pointerId;
    svgCandlesLayer.setPointerCapture(e.pointerId);
    handleCandlePointerHit(e);
  });

  svgCandlesLayer.addEventListener("pointermove", (e) => {
    if (e.pointerId !== activeCandlePointerId) return;
    handleCandlePointerHit(e);
  });

  const endCandlePointer = (e) => {
    if (e.pointerId === activeCandlePointerId) activeCandlePointerId = null;
  };
  svgCandlesLayer.addEventListener("pointerup", endCandlePointer);
  svgCandlesLayer.addEventListener("pointercancel", endCandlePointer);
  svgCandlesLayer.addEventListener("lostpointercapture", endCandlePointer);

  blowAllBtn.addEventListener("click", blowAllCandles);
  relightBtn.addEventListener("click", relightRitual);
  backToCakeBtn.addEventListener("click", relightRitual);

  /* ----------------------------------------------------------
     HỒI 2: Bàn thiệp thủ công
     ---------------------------------------------------------- */
  function renderEnvelopes() {
    envelopesTable.innerHTML = "";

    config.cards.forEach((card, index) => {
      const isOpened = openedSet.has(card.id);
      const tilt = TILT_ANGLES[index % TILT_ANGLES.length];

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isOpened ? "envelope-btn is-opened" : "envelope-btn";
      btn.style.setProperty("--tilt", `${tilt}deg`);
      btn.setAttribute("data-accent", card.accentColor);
      btn.setAttribute("data-card-id", card.id);
      btn.setAttribute("aria-label", `Mở phong bì: ${card.coverText}`);

      const shell = document.createElement("div");
      shell.className = "env-shell";

      const peek = document.createElement("div");
      peek.className = "env-inner-peek";

      const pocket = document.createElement("div");
      pocket.className = "env-pocket";

      const stamp = document.createElement("span");
      stamp.className = "env-stamp";
      stamp.setAttribute("aria-hidden", "true");
      stamp.innerHTML = SEAL_ICONS[card.sealIcon] || SEAL_ICONS.heart;

      const flap = document.createElement("div");
      flap.className = "env-flap";

      const seal = document.createElement("span");
      seal.className = "env-wax-seal";
      seal.setAttribute("aria-hidden", "true");
      seal.innerHTML = SEAL_ICONS[card.sealIcon] || SEAL_ICONS.heart;

      const coverText = document.createElement("p");
      coverText.className = "env-cover-text";
      coverText.textContent = card.coverText;

      shell.append(peek, pocket, stamp, flap, seal, coverText);
      btn.appendChild(shell);
      btn.addEventListener("click", () => openLetterWithAnimation(index, btn));

      envelopesTable.appendChild(btn);
    });
  }

  function renderMemories() {
    visibleMemories = config.memories.filter((memory) => memory.src.trim());
    memoryGallery.replaceChildren();

    visibleMemories.forEach((memory, index) => {
      const figure = document.createElement("figure");
      figure.className = `memory-frame memory-frame--${memory.frameStyle}`;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-photo-button";
      button.addEventListener("click", () => openMemoryLightbox(index, button));

      const image = document.createElement("img");
      image.src = memory.src;
      image.alt = memory.caption || "Ảnh kỷ niệm";
      image.loading = "lazy";
      image.decoding = "async";
      button.appendChild(image);

      const caption = document.createElement("figcaption");
      caption.textContent = memory.caption || "";
      figure.append(button, caption);
      memoryGallery.appendChild(figure);
    });

    memoriesEmpty.hidden = visibleMemories.length > 0;
  }

  function renderGiftState() {
    giftOpened = Boolean(config.photoGift.openedByDefault);
    photoGiftButtonLabel.textContent = giftOpened
      ? config.photoGift.openedLabel || ""
      : config.photoGift.openLabel || "";
    photoGiftButton.setAttribute("aria-label", photoGiftButtonLabel.textContent);
    photoGiftButton.setAttribute("aria-expanded", String(giftOpened));
    photoGiftButton.classList.toggle("is-opened", giftOpened);
    photoGiftButton.disabled = false;
    memoriesSection.hidden = !giftOpened;
    memoriesSection.classList.toggle("is-visible", giftOpened);
  }

  function revealMemories() {
    giftOpenTimer = null;
    giftOpened = true;
    photoGiftButton.disabled = false;
    photoGiftButton.classList.remove("is-opening");
    photoGiftButton.classList.add("is-opened");
    photoGiftButton.setAttribute("aria-expanded", "true");
    photoGiftButtonLabel.textContent = config.photoGift.openedLabel || "";
    photoGiftButton.setAttribute("aria-label", photoGiftButtonLabel.textContent);
    memoriesSection.hidden = false;

    const scrollToMemories = () => {
      memoriesSection.classList.add("is-visible");
      memoriesSection.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start"
      });
      memoriesTitle.focus({ preventScroll: true });
    };

    if (prefersReducedMotion()) scrollToMemories();
    else requestAnimationFrame(scrollToMemories);
  }

  function openPhotoGift() {
    if (giftOpened) {
      memoriesSection.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start"
      });
      return;
    }

    photoGiftButton.disabled = true;
    photoGiftButton.classList.add("is-opening");
    if (prefersReducedMotion()) {
      revealMemories();
    } else {
      giftOpenTimer = setTimeout(revealMemories, 680);
    }
  }

  function updateMemoryLightbox() {
    const memory = visibleMemories[activeMemoryIndex];
    if (!memory) return;
    memoryLightboxImage.src = memory.src;
    memoryLightboxImage.alt = memory.caption || "Ảnh kỷ niệm";
    memoryLightboxCaption.textContent = memory.caption || "";
    memoryLightbox.setAttribute("aria-label", memory.caption || "Ảnh kỷ niệm");
    const frame = memoryLightbox.querySelector(".memory-lightbox-frame");
    frame.className = `memory-frame memory-frame--${memory.frameStyle} memory-lightbox-frame`;
    memoryLightboxPrevious.disabled = activeMemoryIndex <= 0;
    memoryLightboxNext.disabled = activeMemoryIndex >= visibleMemories.length - 1;
    const hideNavigation = visibleMemories.length < 2;
    memoryLightbox.classList.toggle("single-memory", hideNavigation);
    memoryLightboxPrevious.hidden = hideNavigation;
    memoryLightboxNext.hidden = hideNavigation;
  }

  function openMemoryLightbox(index, trigger) {
    if (index < 0 || index >= visibleMemories.length) return;
    activeMemoryIndex = index;
    memoryReturnFocus = trigger;
    updateMemoryLightbox();
    memoryLightbox.hidden = false;
    bodyEl.style.overflow = "hidden";
    if (prefersReducedMotion()) memoryLightbox.classList.add("is-open");
    else requestAnimationFrame(() => memoryLightbox.classList.add("is-open"));
    memoryLightboxClose.focus();
  }

  function closeMemoryLightbox() {
    memoryLightbox.classList.remove("is-open");
    memoryLightbox.hidden = true;
    bodyEl.style.overflow = "";
    activeMemoryIndex = -1;
    if (memoryReturnFocus && typeof memoryReturnFocus.focus === "function") {
      memoryReturnFocus.focus();
    }
  }

  function showAdjacentMemory(offset) {
    const nextIndex = activeMemoryIndex + offset;
    if (nextIndex < 0 || nextIndex >= visibleMemories.length) return;
    activeMemoryIndex = nextIndex;
    updateMemoryLightbox();
  }

  function markCardOpened(cardId) {
    if (openedSet.has(cardId)) return;
    openedSet.add(cardId);
    saveJson(STORAGE_KEYS.opened, Array.from(openedSet));
    const el = envelopesTable.querySelector(`.envelope-btn[data-card-id="${CSS.escape(cardId)}"]`);
    if (el) el.classList.add("is-opened");
  }

  function fillLetterContent(card) {
    letterCoverNote.textContent = card.coverText || "";
    letterTitle.textContent = card.title || "";
    letterBody.textContent = card.body || "";
    letterSignature.textContent = card.signature || "";
    letterSignature.hidden = !card.signature;

    stageEnvelope.setAttribute("data-accent", card.accentColor);
    letterPaper.setAttribute("data-accent", card.accentColor);
    stageEnvSeal.innerHTML = SEAL_ICONS[card.sealIcon] || SEAL_ICONS.heart;

    prevCardBtn.disabled = isSwitchingLetter || activeIndex <= 0;
    nextCardBtn.disabled = isSwitchingLetter || activeIndex >= config.cards.length - 1;
  }

  function openLetterWithAnimation(index, triggerEl) {
    const card = config.cards[index];
    if (!card) return;

    clearStageTimers();
    activeIndex = index;
    lastFocusedEl = triggerEl || document.activeElement;
    markCardOpened(card.id);
    fillLetterContent(card);

    letterPaper.classList.remove("is-switching");
    letterPaper.scrollTop = 0;
    letterStage.hidden = false;
    bodyEl.style.overflow = "hidden";

    if (prefersReducedMotion()) {
      letterStage.setAttribute("data-step", "read");
      letterCloseBtn.focus();
      return;
    }

    letterStage.setAttribute("data-step", "idle");
    void letterStage.offsetWidth;
    letterStage.setAttribute("data-step", "enter");

    stageTimers.push(
      setTimeout(() => letterStage.setAttribute("data-step", "flap"), 170),
      setTimeout(() => letterStage.setAttribute("data-step", "slip"), 410),
      setTimeout(() => {
        letterStage.setAttribute("data-step", "read");
        letterCloseBtn.focus();
      }, 650)
    );
  }

  function switchLetter(newIndex) {
    if (isSwitchingLetter || newIndex < 0 || newIndex >= config.cards.length) return;

    const card = config.cards[newIndex];
    const direction = newIndex > activeIndex ? "next" : "prev";

    if (prefersReducedMotion()) {
      activeIndex = newIndex;
      markCardOpened(card.id);
      fillLetterContent(card);
      letterPaper.scrollTop = 0;
      return;
    }

    clearStageTimers();
    isSwitchingLetter = true;
    prevCardBtn.disabled = true;
    nextCardBtn.disabled = true;
    markCardOpened(card.id);

    const outgoingClass = `is-switching-${direction}`;
    const enteringClass = `is-entering-${direction}`;
    letterPaper.classList.add(outgoingClass);
    stageTimers.push(
      setTimeout(() => {
        activeIndex = newIndex;
        fillLetterContent(card);
        letterPaper.scrollTop = 0;
        letterPaper.classList.remove(outgoingClass);
        letterPaper.classList.add(enteringClass);
        void letterPaper.offsetWidth;
        letterPaper.classList.remove(enteringClass);

        stageTimers.push(
          setTimeout(() => {
            isSwitchingLetter = false;
            prevCardBtn.disabled = activeIndex <= 0;
            nextCardBtn.disabled = activeIndex >= config.cards.length - 1;
          }, 240)
        );
      }, 240)
    );
  }

  function closeLetter() {
    clearStageTimers();
    letterStage.setAttribute("data-step", "idle");
    const restoreFocus = lastFocusedEl;

    const finish = () => {
      letterStage.hidden = true;
      bodyEl.style.overflow = "";
      activeIndex = -1;
      if (restoreFocus && typeof restoreFocus.focus === "function") {
        restoreFocus.focus();
      }
    };

    if (prefersReducedMotion()) {
      finish();
    } else {
      stageTimers.push(setTimeout(finish, 260));
    }
  }

  letterCloseBtn.addEventListener("click", closeLetter);
  letterBackdrop.addEventListener("click", closeLetter);
  photoGiftButton.addEventListener("click", openPhotoGift);
  backToCardsFromMemories.addEventListener("click", () => {
    bodyEl.setAttribute("data-act", "cards");
    document.getElementById("cardsAct").scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start"
    });
  });
  memoryLightboxClose.addEventListener("click", closeMemoryLightbox);
  memoryLightboxBackdrop.addEventListener("click", closeMemoryLightbox);
  memoryLightboxPrevious.addEventListener("click", () => showAdjacentMemory(-1));
  memoryLightboxNext.addEventListener("click", () => showAdjacentMemory(1));

  prevCardBtn.addEventListener("click", () => {
    if (activeIndex > 0) switchLetter(activeIndex - 1);
  });

  nextCardBtn.addEventListener("click", () => {
    if (activeIndex < config.cards.length - 1) switchLetter(activeIndex + 1);
  });

  document.addEventListener("keydown", (e) => {
    if (!memoryLightbox.hidden) {
      if (e.key === "Escape") closeMemoryLightbox();
      if (e.key === "ArrowLeft") showAdjacentMemory(-1);
      if (e.key === "ArrowRight") showAdjacentMemory(1);
      return;
    }
    if (letterStage.hidden) return;
    if (e.key === "Escape") closeLetter();
    if (e.key === "ArrowLeft" && activeIndex > 0) switchLetter(activeIndex - 1);
    if (e.key === "ArrowRight" && activeIndex < config.cards.length - 1) switchLetter(activeIndex + 1);
  });

  // Khởi tạo
  renderText();
  buildCandles();
  renderEnvelopes();
  renderMemories();
  renderGiftState();
})();
