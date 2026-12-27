(function () {
  "use strict";

  const STORAGE_KEY = "hpbd_my_hanh_story_config_v3";
  const VALID_ACCENTS = ["rose", "honey", "sage", "sky"];
  const VALID_SEALS = ["heart", "star", "flower", "sparkle", "moon"];

  const defaultConfig = deepClone(window.BIRTHDAY_CONFIG || {});
  let state = loadConfig();
  let draftCards = deepClone(state.cards || []);

  const wRecipientName = document.getElementById("wRecipientName");
  const wCandleCount = document.getElementById("wCandleCount");
  const wSiteTitle = document.getElementById("wSiteTitle");
  const wSubtitle = document.getElementById("wSubtitle");
  const wCakeHint = document.getElementById("wCakeHint");
  const wAfterBlowTitle = document.getElementById("wAfterBlowTitle");
  const wAfterBlowMessage = document.getElementById("wAfterBlowMessage");
  const wCardsHint = document.getElementById("wCardsHint");
  const wFooterText = document.getElementById("wFooterText");

  const previewCover = document.getElementById("previewCover");
  const previewTitle = document.getElementById("previewTitle");
  const previewBody = document.getElementById("previewBody");
  const previewSig = document.getElementById("previewSig");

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

  function clampCandles(n) {
    const val = Number.parseInt(n, 10);
    if (Number.isNaN(val)) return 5;
    return Math.max(1, Math.min(8, val));
  }

  function safeAccent(a) {
    return VALID_ACCENTS.includes(a) ? a : "rose";
  }

  function safeSeal(s) {
    return VALID_SEALS.includes(s) ? s : "heart";
  }

  function fillForm() {
    wRecipientName.value = state.recipientName || "";
    wCandleCount.value = clampCandles(state.candleCount);
    wSiteTitle.value = state.siteTitle || "";
    wSubtitle.value = state.subtitle || "";
    wCakeHint.value = state.cakeHint || "";
    wAfterBlowTitle.value = state.afterBlowTitle || "";
    wAfterBlowMessage.value = state.afterBlowMessage || "";
    wCardsHint.value = state.cardsHint || "";
    wFooterText.value = state.footerText || "";
    draftCards = deepClone(state.cards || []);
    renderCardsEditor();
    updatePreview();
  }

  function syncDraftFromDom() {
    const items = writerCardsList.querySelectorAll(".writer-card-item");
    draftCards = Array.from(items).map((el, i) => {
      const prev = draftCards[i] || {};
      return {
        id: prev.id || `card-${Date.now()}-${i}`,
        coverText: el.querySelector("[data-field='coverText']").value.trim() || "Dành riêng cho bạn",
        title: el.querySelector("[data-field='title']").value.trim() || "Lời chúc sinh nhật",
        body: el.querySelector("[data-field='body']").value,
        signature: el.querySelector("[data-field='signature']").value.trim(),
        accentColor: safeAccent(el.querySelector("[data-field='accentColor']").value),
        sealIcon: safeSeal(el.querySelector("[data-field='sealIcon']").value)
      };
    });
  }

  function updatePreview() {
    const first = draftCards[0] || {
      coverText: "Gửi một ngày thật êm",
      title: "Mở đầu ngày mới thật vui",
      body: "Chúc mừng sinh nhật Mỹ Hạnh!",
      signature: "Thân gửi bạn"
    };
    previewCover.textContent = first.coverText || "";
    previewTitle.textContent = first.title || "";
    previewBody.textContent = first.body || "";
    previewSig.textContent = first.signature || "";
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

  function createSelectField(labelText, fieldName, options, current) {
    const field = document.createElement("div");
    field.className = "field";
    const label = document.createElement("label");
    label.textContent = labelText;
    const select = document.createElement("select");
    select.dataset.field = fieldName;
    options.forEach(([val, text]) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = text;
      if (current === val) opt.selected = true;
      select.appendChild(opt);
    });
    field.append(label, select);
    return field;
  }

  function renderCardsEditor() {
    writerCardsList.innerHTML = "";

    draftCards.forEach((card, index) => {
      const wrap = document.createElement("div");
      wrap.className = "writer-card-item";

      const head = document.createElement("div");
      head.className = "writer-card-item-head";
      const label = document.createElement("span");
      label.textContent = card.coverText || `Phong bì #${index + 1}`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "note-delete";
      removeBtn.textContent = "Xóa";
      removeBtn.disabled = draftCards.length <= 1;
      removeBtn.addEventListener("click", () => {
        syncDraftFromDom();
        draftCards.splice(index, 1);
        renderCardsEditor();
        updatePreview();
      });

      head.append(label, removeBtn);

      const fCover = createField("Dòng viết tay ngoài bì thư", "input", "coverText", card.coverText || "");

      const row = document.createElement("div");
      row.className = "writer-card-row";
      row.append(
        createSelectField(
          "Sắc giấy phong bì",
          "accentColor",
          [
            ["rose", "Hồng phấn (rose)"],
            ["honey", "Vàng mật (honey)"],
            ["sage", "Xanh xô thơm (sage)"],
            ["sky", "Xanh sương (sky)"]
          ],
          safeAccent(card.accentColor)
        ),
        createSelectField(
          "Con dấu sáp",
          "sealIcon",
          [
            ["heart", "Trái tim"],
            ["star", "Ngôi sao"],
            ["flower", "Bông hoa"],
            ["sparkle", "Tia sáng"],
            ["moon", "Mặt trăng"]
          ],
          safeSeal(card.sealIcon)
        )
      );

      const fTitle = createField("Tiêu đề trong thư", "input", "title", card.title || "");
      const fBody = createField("Nội dung lời chúc", "textarea", "body", card.body || "");
      const fSig = createField("Chữ ký cuối thư", "input", "signature", card.signature || "");

      fCover.querySelector("input").addEventListener("input", (e) => {
        label.textContent = e.target.value.trim() || `Phong bì #${index + 1}`;
      });

      if (index === 0) {
        [fCover, fTitle, fBody, fSig].forEach((node) => {
          node.querySelector("input, textarea").addEventListener("input", () => {
            syncDraftFromDom();
            updatePreview();
          });
        });
      }

      wrap.append(head, fCover, row, fTitle, fBody, fSig);
      writerCardsList.appendChild(wrap);
    });
  }

  function collectConfig() {
    syncDraftFromDom();
    return Object.assign(deepClone(state), {
      recipientName: wRecipientName.value.trim(),
      candleCount: clampCandles(wCandleCount.value),
      siteTitle: wSiteTitle.value.trim() || "Chúc mừng sinh nhật,",
      subtitle: wSubtitle.value.trim(),
      cakeHint: wCakeHint.value.trim(),
      afterBlowTitle: wAfterBlowTitle.value.trim(),
      afterBlowMessage: wAfterBlowMessage.value.trim(),
      cardsHint: wCardsHint.value.trim(),
      footerText: wFooterText.value.trim(),
      cards: draftCards
    });
  }

  function buildConfigText(cfg) {
    return [
      "/**",
      " * File cấu hình trang web chúc mừng sinh nhật Mỹ Hạnh",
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

  addCardBtn.addEventListener("click", () => {
    syncDraftFromDom();
    const idx = draftCards.length;
    draftCards.push({
      id: `card-${Date.now()}`,
      coverText: "Một lời nhắn nữa",
      title: "Chúc thêm nhiều điều vui",
      body: "Viết lời chúc của bạn tại đây...",
      signature: "Thân gửi bạn",
      accentColor: VALID_ACCENTS[idx % VALID_ACCENTS.length],
      sealIcon: VALID_SEALS[idx % VALID_SEALS.length]
    });
    renderCardsEditor();
    writerCardsList.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  saveTopBtn.addEventListener("click", handleSave);
  saveWriterBtn.addEventListener("click", handleSave);

  downloadConfigBtn.addEventListener("click", () => {
    state = collectConfig();
    saveLocal(state);
    const blob = new Blob([buildConfigText(state)], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    writerStatus.textContent = "Đã tải file config.js! Chép đè vào js/config.js trên GitHub để cập nhật.";
  });

  copyConfigBtn.addEventListener("click", async () => {
    state = collectConfig();
    try {
      await navigator.clipboard.writeText(buildConfigText(state));
      writerStatus.textContent = "Đã sao chép mã config.js!";
    } catch {
      writerStatus.textContent = "Trình duyệt chặn sao chép — hãy bấm 'Tải file config.js'.";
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
