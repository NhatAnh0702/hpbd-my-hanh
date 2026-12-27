(function () {
  "use strict";

  const STORAGE_KEY = "hpbd_my_hanh_writer_config_v2";
  const VALID_FONTS = ["be-vietnam", "lora", "quicksand", "patrick-hand", "mali"];
  const VALID_COLORS = ["coral", "amber", "mint", "sky"];

  const defaultConfig = deepClone(window.BIRTHDAY_CONFIG || {});
  let state = loadConfig();
  let draftCards = deepClone(state.cards || []);

  // Form elements
  const wRecipientName = document.getElementById("wRecipientName");
  const wCandleCount = document.getElementById("wCandleCount");
  const wSiteTitle = document.getElementById("wSiteTitle");
  const wSubtitle = document.getElementById("wSubtitle");
  const wCakeTitle = document.getElementById("wCakeTitle");
  const wCakeGuide = document.getElementById("wCakeGuide");
  const wAfterBlowTitle = document.getElementById("wAfterBlowTitle");
  const wAfterBlowMessage = document.getElementById("wAfterBlowMessage");
  const wOpenGuideText = document.getElementById("wOpenGuideText");
  const wFooterText = document.getElementById("wFooterText");
  const wCardFont = document.getElementById("wCardFont");

  const previewTitle = document.getElementById("previewTitle");
  const previewBody = document.getElementById("previewBody");
  const previewSignature = document.getElementById("previewSignature");

  const writerCardsList = document.getElementById("writerCardsList");
  const addCardBtn = document.getElementById("addCardBtn");
  const saveTopBtn = document.getElementById("saveTopBtn");
  const saveWriterBtn = document.getElementById("saveWriterBtn");
  const downloadConfigBtn = document.getElementById("downloadConfigBtn");
  const copyConfigBtn = document.getElementById("copyConfigBtn");
  const resetWriterBtn = document.getElementById("resetWriterBtn");
  const writerStatus = document.getElementById("writerStatus");

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && Array.isArray(saved.cards)) {
        return Object.assign(deepClone(defaultConfig), saved);
      }
    } catch {
      // ignore
    }
    return deepClone(defaultConfig);
  }

  function saveLocal(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore
    }
  }

  function safeFont(font) {
    return VALID_FONTS.includes(font) ? font : "patrick-hand";
  }

  function safeColor(color) {
    return VALID_COLORS.includes(color) ? color : "coral";
  }

  function clampCandles(n) {
    const num = Number.parseInt(n, 10);
    if (Number.isNaN(num)) return 5;
    return Math.max(1, Math.min(8, num));
  }

  function applyFont(font) {
    const normalized = safeFont(font);
    document.documentElement.setAttribute("data-card-font", normalized);
    wCardFont.value = normalized;
  }

  function fillForm() {
    wRecipientName.value = state.recipientName || "";
    wCandleCount.value = clampCandles(state.candleCount);
    wSiteTitle.value = state.siteTitle || "";
    wSubtitle.value = state.subtitle || "";
    wCakeTitle.value = state.cakeTitle || "";
    wCakeGuide.value = state.cakeGuide || "";
    wAfterBlowTitle.value = state.afterBlowTitle || "";
    wAfterBlowMessage.value = state.afterBlowMessage || "";
    wOpenGuideText.value = state.openGuideText || "";
    wFooterText.value = state.footerText || "";
    applyFont(state.cardFont);

    draftCards = deepClone(state.cards || []);
    renderCardsEditor();
    updatePreview();
  }

  function syncDraftFromDom() {
    const items = writerCardsList.querySelectorAll(".writer-card-item");
    draftCards = Array.from(items).map((el, i) => {
      const existing = draftCards[i] || {};
      return {
        id: existing.id || `thiep-${Date.now()}-${i}`,
        label: el.querySelector("[data-field='label']").value.trim() || `Thiệp ${i + 1}`,
        colorAccent: safeColor(el.querySelector("[data-field='colorAccent']").value),
        title: el.querySelector("[data-field='title']").value.trim() || "Lời chúc sinh nhật",
        preview: el.querySelector("[data-field='preview']").value.trim(),
        message: el.querySelector("[data-field='message']").value,
        signature: el.querySelector("[data-field='signature']").value.trim()
      };
    });
  }

  function updatePreview() {
    const first = draftCards[0] || {
      title: "Mở đầu ngày mới thật vui",
      message: "Chúc mừng sinh nhật bạn! Mong tuổi mới luôn tràn ngập tiếng cười và bình an.",
      signature: "— Người viết"
    };
    previewTitle.textContent = first.title || "Lời chúc sinh nhật";
    previewBody.textContent = first.message || "";
    previewSignature.textContent = first.signature || "";
  }

  function renderCardsEditor() {
    writerCardsList.innerHTML = "";

    draftCards.forEach((card, index) => {
      const wrap = document.createElement("div");
      wrap.className = "writer-card-item";

      const head = document.createElement("div");
      head.className = "writer-card-item-head";

      const title = document.createElement("span");
      title.textContent = `Thiệp #${index + 1}`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "note-delete";
      removeBtn.textContent = "Xóa thiệp";
      removeBtn.disabled = draftCards.length <= 1;
      removeBtn.addEventListener("click", () => {
        syncDraftFromDom();
        draftCards.splice(index, 1);
        renderCardsEditor();
        updatePreview();
      });

      head.append(title, removeBtn);

      const row = document.createElement("div");
      row.className = "writer-card-row field";

      const labelWrap = document.createElement("div");
      const labelL = document.createElement("label");
      labelL.textContent = "Nhãn ngắn";
      const labelI = document.createElement("input");
      labelI.type = "text";
      labelI.dataset.field = "label";
      labelI.value = card.label || `Thiệp ${index + 1}`;
      labelWrap.append(labelL, labelI);

      const colorWrap = document.createElement("div");
      const colorL = document.createElement("label");
      colorL.textContent = "Màu phong bì";
      const colorS = document.createElement("select");
      colorS.dataset.field = "colorAccent";
      [
        ["coral", "San hô"],
        ["amber", "Vàng bơ"],
        ["mint", "Xanh ngọc"],
        ["sky", "Xanh trời"]
      ].forEach(([val, text]) => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = text;
        if (safeColor(card.colorAccent) === val) opt.selected = true;
        colorS.appendChild(opt);
      });
      colorWrap.append(colorL, colorS);

      row.append(labelWrap, colorWrap);

      const fTitle = createField("Tiêu đề thiệp", "input", "title", card.title || "");
      const fPreview = createField("Dòng gợi ý bên ngoài phong bì", "input", "preview", card.preview || "");
      const fMessage = createField("Nội dung lời chúc bên trong", "textarea", "message", card.message || "");
      const fSig = createField("Chữ ký cuối thiệp", "input", "signature", card.signature || "");

      if (index === 0) {
        [fTitle, fMessage, fSig].forEach((node) => {
          node.querySelector("input, textarea").addEventListener("input", () => {
            syncDraftFromDom();
            updatePreview();
          });
        });
      }

      wrap.append(head, row, fTitle, fPreview, fMessage, fSig);
      writerCardsList.appendChild(wrap);
    });
  }

  function createField(labelText, tag, fieldName, value) {
    const field = document.createElement("div");
    field.className = "field";

    const label = document.createElement("label");
    label.textContent = labelText;

    const input = document.createElement(tag);
    input.dataset.field = fieldName;
    if (tag === "input") input.type = "text";
    if (tag === "textarea") input.rows = 4;
    input.value = value;

    field.append(label, input);
    return field;
  }

  function collectConfig() {
    syncDraftFromDom();
    return Object.assign(deepClone(state), {
      recipientName: wRecipientName.value.trim(),
      candleCount: clampCandles(wCandleCount.value),
      siteTitle: wSiteTitle.value.trim() || "Chúc Mừng Sinh Nhật!",
      subtitle: wSubtitle.value.trim(),
      cakeTitle: wCakeTitle.value.trim(),
      cakeGuide: wCakeGuide.value.trim(),
      afterBlowTitle: wAfterBlowTitle.value.trim(),
      afterBlowMessage: wAfterBlowMessage.value.trim(),
      openGuideText: wOpenGuideText.value.trim(),
      footerText: wFooterText.value.trim(),
      cardFont: safeFont(wCardFont.value),
      cards: draftCards
    });
  }

  function buildConfigFileText(cfg) {
    return [
      "/**",
      " * File cấu hình trang web chúc mừng sinh nhật",
      " * Được xuất từ trang chỉnh sửa riêng (edit.html).",
      " */",
      `window.BIRTHDAY_CONFIG = ${JSON.stringify(cfg, null, 2)};`,
      ""
    ].join("\n");
  }

  function handleSave() {
    state = collectConfig();
    saveLocal(state);
    updatePreview();
    writerStatus.textContent = "Đã lưu xem thử! Bấm 'Xem trang chính' để kiểm tra.";
  }

  wCardFont.addEventListener("change", () => {
    applyFont(wCardFont.value);
  });

  addCardBtn.addEventListener("click", () => {
    syncDraftFromDom();
    const nextNum = draftCards.length + 1;
    draftCards.push({
      id: `thiep-${Date.now()}`,
      label: `Thiệp ${nextNum}`,
      title: `Lời chúc số ${nextNum}`,
      preview: "Bấm vào để mở và đọc lời chúc.",
      colorAccent: VALID_COLORS[(nextNum - 1) % VALID_COLORS.length],
      message: "Viết lời chúc của bạn tại đây...",
      signature: "— Người viết"
    });
    renderCardsEditor();
    writerCardsList.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  saveTopBtn.addEventListener("click", handleSave);
  saveWriterBtn.addEventListener("click", handleSave);

  downloadConfigBtn.addEventListener("click", () => {
    state = collectConfig();
    saveLocal(state);
    const blob = new Blob([buildConfigFileText(state)], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    writerStatus.textContent = "Đã tải file config.js! Chép đè vào js/config.js trên GitHub để cập nhật cho mọi người.";
  });

  copyConfigBtn.addEventListener("click", async () => {
    state = collectConfig();
    const text = buildConfigFileText(state);
    try {
      await navigator.clipboard.writeText(text);
      writerStatus.textContent = "Đã sao chép toàn bộ nội dung config.js!";
    } catch {
      writerStatus.textContent = "Trình duyệt chặn sao chép tự động — hãy bấm 'Tải file config.js'.";
    }
  });

  resetWriterBtn.addEventListener("click", () => {
    state = deepClone(defaultConfig);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    fillForm();
    writerStatus.textContent = "Đã khôi phục nội dung mặc định từ js/config.js.";
  });

  fillForm();
})();
