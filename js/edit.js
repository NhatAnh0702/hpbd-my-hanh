(function () {
  "use strict";

  const STORAGE_KEY = "hpbd_my_hanh_story_config_v4";
  const VALID_ACCENTS = ["rose", "honey", "sage", "sky"];
  const VALID_SEALS = ["heart", "star", "flower", "sparkle", "moon"];
  const VALID_FRAME_STYLES = ["polaroid", "film", "classic", "soft-border"];

  if (!window.BIRTHDAY_CONFIG || !Array.isArray(window.BIRTHDAY_CONFIG.cards)) {
    throw new Error("js/config.js must define window.BIRTHDAY_CONFIG with a cards array.");
  }

  const defaultConfig = deepClone(window.BIRTHDAY_CONFIG);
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
  const wPhotoGiftTitle = document.getElementById("wPhotoGiftTitle");
  const wPhotoGiftHint = document.getElementById("wPhotoGiftHint");
  const wPhotoGiftOpenLabel = document.getElementById("wPhotoGiftOpenLabel");
  const wPhotoGiftOpenedLabel = document.getElementById("wPhotoGiftOpenedLabel");
  const wMemoriesTitle = document.getElementById("wMemoriesTitle");
  const wMemoriesHint = document.getElementById("wMemoriesHint");
  const wMemoriesEmptyMessage = document.getElementById("wMemoriesEmptyMessage");
  const wMemoriesBackLabel = document.getElementById("wMemoriesBackLabel");
  const wGiftOpenedByDefault = document.getElementById("wGiftOpenedByDefault");

  const previewCover = document.getElementById("previewCover");
  const previewTitle = document.getElementById("previewTitle");
  const previewBody = document.getElementById("previewBody");
  const previewSig = document.getElementById("previewSig");
  const previewMemoryFrame = document.getElementById("previewMemoryFrame");
  const previewMemoryImage = document.getElementById("previewMemoryImage");
  const previewMemoryCaption = document.getElementById("previewMemoryCaption");
  const previewMemoryEmpty = document.getElementById("previewMemoryEmpty");

  const writerCardsList = document.getElementById("writerCardsList");
  const writerMemoriesList = document.getElementById("writerMemoriesList");
  const addCardBtn = document.getElementById("addCardBtn");
  const addMemoryBtn = document.getElementById("addMemoryBtn");
  const saveTopBtn = document.getElementById("saveTopBtn");
  const saveWriterBtn = document.getElementById("saveWriterBtn");
  const downloadConfigBtn = document.getElementById("downloadConfigBtn");
  const copyConfigBtn = document.getElementById("copyConfigBtn");
  const resetWriterBtn = document.getElementById("resetWriterBtn");
  const writerStatus = document.getElementById("writerStatus");
  let draftMemories = deepClone(state.memories || []);
  let activeMemoryId = draftMemories[0]?.id || null;
  let lastSaveError = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : null;
      if (saved && Array.isArray(saved.cards)) {
        const merged = Object.assign(deepClone(defaultConfig), saved);
        merged.memories = Array.isArray(merged.memories)
          ? merged.memories.map((memory, index) => ({
              id: (memory && memory.id) || `memory-${index + 1}`,
              src: memory && typeof memory.src === "string" ? memory.src : "",
              caption: memory && typeof memory.caption === "string" ? memory.caption : "",
              frameStyle: safeFrameStyle(memory && memory.frameStyle)
            }))
          : [];
        merged.photoGift = Object.assign(
          {},
          defaultConfig.photoGift || {},
          merged.photoGift && typeof merged.photoGift === "object" && !Array.isArray(merged.photoGift)
            ? merged.photoGift
            : {}
        );
        return merged;
      }
    } catch {
      // ignore
    }
    return deepClone(defaultConfig);
  }

  function saveLocal(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        quota:
          error && (error.name === "QuotaExceededError" || error.code === 22 || error.code === 1014)
      };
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

  function safeFrameStyle(style) {
    return VALID_FRAME_STYLES.includes(style) ? style : "polaroid";
  }

  function fillForm() {
    document.title = `Chỉnh sửa lời chúc — ${state.recipientName || ""}`.trim();
    window.BIRTHDAY_CONFIG = state;
    wRecipientName.value = state.recipientName || "";
    wCandleCount.value = clampCandles(state.candleCount);
    wSiteTitle.value = state.siteTitle || "";
    wSubtitle.value = state.subtitle || "";
    wCakeHint.value = state.cakeHint || "";
    wAfterBlowTitle.value = state.afterBlowTitle || "";
    wAfterBlowMessage.value = state.afterBlowMessage || "";
    wCardsHint.value = state.cardsHint || "";
    wFooterText.value = state.footerText || "";
    const photoGift = state.photoGift || {};
    wPhotoGiftTitle.value = photoGift.title || "";
    wPhotoGiftHint.value = photoGift.hint || "";
    wPhotoGiftOpenLabel.value = photoGift.openLabel || "";
    wPhotoGiftOpenedLabel.value = photoGift.openedLabel || "";
    wMemoriesTitle.value = photoGift.memoriesTitle || "";
    wMemoriesHint.value = photoGift.memoriesHint || "";
    wMemoriesEmptyMessage.value = photoGift.emptyMessage || "";
    wMemoriesBackLabel.value = photoGift.backLabel || "";
    wGiftOpenedByDefault.checked = Boolean(photoGift.openedByDefault);
    draftCards = deepClone(state.cards || []);
    draftMemories = deepClone(state.memories || []);
    activeMemoryId = draftMemories[0]?.id || null;
    renderCardsEditor();
    renderMemoriesEditor();
    updatePreview();
  }

  function syncDraftFromDom() {
    const items = writerCardsList.querySelectorAll(".writer-card-item");
    draftCards = Array.from(items).map((el, i) => {
      const prev = draftCards[i] || {};
      return {
        id: prev.id || `card-${Date.now()}-${i}`,
        coverText: el.querySelector("[data-field='coverText']").value.trim(),
        title: el.querySelector("[data-field='title']").value.trim(),
        body: el.querySelector("[data-field='body']").value,
        signature: el.querySelector("[data-field='signature']").value.trim(),
        accentColor: safeAccent(el.querySelector("[data-field='accentColor']").value),
        sealIcon: safeSeal(el.querySelector("[data-field='sealIcon']").value)
      };
    });
  }

  function updatePreview() {
    const first = draftCards[0] || {};
    previewCover.textContent = first.coverText || "";
    previewTitle.textContent = first.title || "";
    previewBody.textContent = first.body || "";
    previewSig.textContent = first.signature || "";
    updateMemoryPreview();
  }

  function updateMemoryPreview() {
    const memory =
      draftMemories.find((item) => item.id === activeMemoryId) || draftMemories[0] || null;
    const style = safeFrameStyle(memory && memory.frameStyle);
    previewMemoryFrame.className = `memory-frame memory-frame--${style} editor-memory-preview`;
    previewMemoryCaption.textContent = (memory && memory.caption) || "";
    previewMemoryImage.alt = (memory && memory.caption) || "Ảnh kỷ niệm";
    previewMemoryImage.onerror = () => {
      previewMemoryImage.hidden = true;
      previewMemoryEmpty.textContent = "Không tải được ảnh này.";
      previewMemoryEmpty.hidden = false;
    };

    if (memory && memory.src) {
      previewMemoryEmpty.textContent = "";
      previewMemoryEmpty.hidden = true;
      previewMemoryImage.hidden = false;
      if (previewMemoryImage.getAttribute("src") !== memory.src) {
        previewMemoryImage.setAttribute("src", memory.src);
      }
    } else {
      previewMemoryImage.hidden = true;
      previewMemoryImage.removeAttribute("src");
      previewMemoryEmpty.textContent = draftMemories.length
        ? "Thêm đường dẫn hoặc tải ảnh lên để xem trước."
        : "Thêm ảnh để xem viền và thứ tự album.";
      previewMemoryEmpty.hidden = false;
    }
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
      label.textContent = card.coverText || "";

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "note-delete";
      removeBtn.textContent = "Xóa";
      removeBtn.disabled = draftCards.length <= 1;
      removeBtn.addEventListener("click", () => {
        syncDraftFromDom();
        draftCards.splice(index, 1);
        renderCardsEditor();
        syncLiveDraft();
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

      wrap.append(head, fCover, row, fTitle, fBody, fSig);
      wrap.addEventListener("input", () => {
        label.textContent = fCover.querySelector("input").value.trim();
        syncLiveDraft();
      });
      wrap.addEventListener("change", syncLiveDraft);
      writerCardsList.appendChild(wrap);
    });
  }

  function syncMemoryDraftFromDom() {
    const items = writerMemoriesList.querySelectorAll(".writer-memory-item");
    draftMemories = Array.from(items).map((el, index) => {
      const previous = draftMemories[index] || {};
      const sourceInput = el.querySelector("[data-memory-field='src']");
      const source =
        sourceInput.dataset.embeddedLabel === sourceInput.value && sourceInput.dataset.embeddedSrc
          ? sourceInput.dataset.embeddedSrc
          : sourceInput.value.trim();
      return {
        id: previous.id || el.dataset.memoryId || `memory-${Date.now()}-${index}`,
        src: source,
        caption: el.querySelector("[data-memory-field='caption']").value.trim(),
        frameStyle: safeFrameStyle(el.querySelector("[data-memory-field='frameStyle']").value)
      };
    });
  }

  function resizePhoto(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được file ảnh."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("File này không phải ảnh có thể mở được."));
        image.onload = () => {
          try {
            const maxSide = 1440;
            if (!image.naturalWidth || !image.naturalHeight) {
              throw new Error("Ảnh không có kích thước hợp lệ.");
            }
            const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Trình duyệt không tạo được vùng nén ảnh.");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          } catch (error) {
            reject(error);
          }
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function renderMemoriesEditor() {
    writerMemoriesList.innerHTML = "";

    draftMemories.forEach((memory, index) => {
      const wrap = document.createElement("div");
      wrap.className = "writer-memory-item";
      wrap.dataset.memoryId = memory.id;

      const head = document.createElement("div");
      head.className = "writer-card-item-head";
      const label = document.createElement("span");
      label.textContent = memory.caption || "";

      const actions = document.createElement("div");
      actions.className = "memory-editor-actions";

      const moveUpBtn = document.createElement("button");
      moveUpBtn.type = "button";
      moveUpBtn.className = "note-delete";
      moveUpBtn.textContent = "↑";
      moveUpBtn.setAttribute("aria-label", "Đưa ảnh lên");
      moveUpBtn.disabled = index === 0;
      moveUpBtn.addEventListener("click", () => moveMemory(memory.id, -1));

      const moveDownBtn = document.createElement("button");
      moveDownBtn.type = "button";
      moveDownBtn.className = "note-delete";
      moveDownBtn.textContent = "↓";
      moveDownBtn.setAttribute("aria-label", "Đưa ảnh xuống");
      moveDownBtn.disabled = index === draftMemories.length - 1;
      moveDownBtn.addEventListener("click", () => moveMemory(memory.id, 1));

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "note-delete";
      removeBtn.textContent = "Xóa";
      removeBtn.addEventListener("click", () => removeMemory(memory.id));
      actions.append(moveUpBtn, moveDownBtn, removeBtn);
      head.append(label, actions);

      const fields = document.createElement("div");
      fields.className = "memory-editor-fields";

      const srcField = createField("Đường dẫn ảnh", "input", "src", memory.src || "");
      srcField.classList.add("memory-source-field");
      const srcInput = srcField.querySelector("input");
      srcInput.dataset.memoryField = "src";
      srcInput.placeholder = "assets/memories/anh.jpg";
      if (String(memory.src || "").startsWith("data:image/")) {
        const sizeKb = Math.round((memory.src.length * 0.75) / 1024);
        const embeddedLabel = `Ảnh base64 đã tải (${sizeKb} KB)`;
        srcInput.value = embeddedLabel;
        srcInput.dataset.embeddedSrc = memory.src;
        srcInput.dataset.embeddedLabel = embeddedLabel;
        srcInput.title = "Thay bằng assets/memories/ten-anh.jpg sau khi đặt file vào repo.";
      }
      const captionField = createField("Chú thích", "input", "caption", memory.caption || "");
      captionField.querySelector("input").dataset.memoryField = "caption";
      const frameField = createSelectField(
        "Kiểu viền",
        "frameStyle",
        [
          ["polaroid", "Polaroid"],
          ["film", "Cuộn phim"],
          ["classic", "Cổ điển"],
          ["soft-border", "Viền mềm"]
        ],
        safeFrameStyle(memory.frameStyle)
      );
      frameField.querySelector("select").dataset.memoryField = "frameStyle";
      fields.append(srcField, captionField, frameField);

      const fileField = document.createElement("div");
      fileField.className = "field";
      const fileLabel = document.createElement("label");
      fileLabel.textContent = "Chọn ảnh từ máy";
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        syncMemoryDraftFromDom();
        syncLiveDraft();
        fileInput.disabled = true;
        writerStatus.textContent = "Đang nén ảnh...";
        try {
          const compressed = await resizePhoto(file);
          const target = draftMemories.find((item) => item.id === memory.id);
          if (!target) {
            writerStatus.textContent = "Ảnh chưa được thêm vì mục này đã bị xóa.";
            return;
          }
          target.src = compressed;
          activeMemoryId = target.id;
          const targetWrap = Array.from(
            writerMemoriesList.querySelectorAll(".writer-memory-item")
          ).find((item) => item.dataset.memoryId === target.id);
          if (!targetWrap) {
            writerStatus.textContent = "Ảnh đã nén nhưng mục này không còn trên trang.";
            return;
          }
          const sourceInput = targetWrap.querySelector("[data-memory-field='src']");
          const sizeKb = Math.round((compressed.length * 0.75) / 1024);
          const embeddedLabel = `Ảnh base64 đã tải (${sizeKb} KB)`;
          sourceInput.value = embeddedLabel;
          sourceInput.dataset.embeddedSrc = compressed;
          sourceInput.dataset.embeddedLabel = embeddedLabel;
          sourceInput.title = "Thay bằng assets/memories/ten-anh.jpg sau khi đặt file vào repo.";
          targetWrap.querySelector(".memory-download").hidden = false;
          const saved = syncLiveDraft();
          if (saved) {
            writerStatus.textContent = `Đã nén ảnh còn khoảng ${sizeKb} KB. Tải ảnh xuống và đặt trong assets/memories để đăng web.`;
          }
        } catch (error) {
          writerStatus.textContent = `Không xử lý được ảnh: ${error.message || "lỗi không xác định"}`;
        } finally {
          fileInput.disabled = false;
          fileInput.value = "";
        }
      });
      fileLabel.appendChild(fileInput);
      fileField.appendChild(fileLabel);

      const downloadBtn = document.createElement("button");
      downloadBtn.type = "button";
      downloadBtn.className = "btn btn-soft btn-sm memory-download";
      downloadBtn.textContent = "Tải ảnh đã nén";
      downloadBtn.hidden = !String(memory.src || "").startsWith("data:image/");
      downloadBtn.addEventListener("click", () => {
        const currentMemory = state.memories.find((item) => item.id === memory.id);
        if (!currentMemory || !currentMemory.src.startsWith("data:image/")) {
          writerStatus.textContent = "Tải ảnh từ máy trước để có file ảnh đã nén.";
          return;
        }
        const link = document.createElement("a");
        link.href = currentMemory.src;
        link.download = `${memory.id || "memory"}.jpg`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        writerStatus.textContent = "Đặt ảnh vừa tải vào assets/memories rồi đổi đường dẫn ảnh trong mục này.";
      });

      wrap.append(head, fields, fileField, downloadBtn);
      wrap.addEventListener("focusin", () => {
        activeMemoryId = memory.id;
        updateMemoryPreview();
      });
      wrap.addEventListener("input", () => {
        activeMemoryId = memory.id;
        label.textContent = captionField.querySelector("input").value.trim();
        downloadBtn.hidden = !srcField.querySelector("input").value.trim().startsWith("data:image/");
        syncLiveDraft();
      });
      wrap.addEventListener("change", () => {
        activeMemoryId = memory.id;
        syncLiveDraft();
      });
      writerMemoriesList.appendChild(wrap);
    });
  }

  function moveMemory(memoryId, offset) {
    syncMemoryDraftFromDom();
    const index = draftMemories.findIndex((memory) => memory.id === memoryId);
    const targetIndex = index + offset;
    if (index < 0 || targetIndex < 0 || targetIndex >= draftMemories.length) return;
    [draftMemories[index], draftMemories[targetIndex]] = [
      draftMemories[targetIndex],
      draftMemories[index]
    ];
    activeMemoryId = memoryId;
    renderMemoriesEditor();
    syncLiveDraft();
  }

  function removeMemory(memoryId) {
    syncMemoryDraftFromDom();
    draftMemories = draftMemories.filter((memory) => memory.id !== memoryId);
    if (activeMemoryId === memoryId) activeMemoryId = draftMemories[0]?.id || null;
    renderMemoriesEditor();
    syncLiveDraft();
  }

  function collectConfig() {
    syncDraftFromDom();
    syncMemoryDraftFromDom();
    return Object.assign(deepClone(state), {
      recipientName: wRecipientName.value.trim(),
      candleCount: clampCandles(wCandleCount.value),
      siteTitle: wSiteTitle.value.trim(),
      subtitle: wSubtitle.value.trim(),
      cakeHint: wCakeHint.value.trim(),
      afterBlowTitle: wAfterBlowTitle.value.trim(),
      afterBlowMessage: wAfterBlowMessage.value.trim(),
      cardsHint: wCardsHint.value.trim(),
      footerText: wFooterText.value.trim(),
      cards: draftCards,
      photoGift: Object.assign({}, state.photoGift, {
        title: wPhotoGiftTitle.value.trim(),
        hint: wPhotoGiftHint.value.trim(),
        openLabel: wPhotoGiftOpenLabel.value.trim(),
        openedLabel: wPhotoGiftOpenedLabel.value.trim(),
        memoriesTitle: wMemoriesTitle.value.trim(),
        memoriesHint: wMemoriesHint.value.trim(),
        emptyMessage: wMemoriesEmptyMessage.value.trim(),
        backLabel: wMemoriesBackLabel.value.trim(),
        openedByDefault: wGiftOpenedByDefault.checked
      }),
      memories: draftMemories
    });
  }

  function syncLiveDraft() {
    state = collectConfig();
    window.BIRTHDAY_CONFIG = state;
    updatePreview();
    const result = saveLocal(state);
    lastSaveError = result.ok ? null : result;
    if (!result.ok) {
      writerStatus.textContent = result.quota
        ? "Ảnh hoặc bản nháp vượt giới hạn localStorage. Thay ảnh base64 bằng đường dẫn trong assets/memories rồi tải/copy config.js."
        : "Không lưu được bản nháp trên thiết bị này. Tải hoặc copy config.js để giữ thay đổi.";
    }
    return result.ok;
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
    const saved = syncLiveDraft();
    if (saved) {
      writerStatus.textContent = "Đã lưu bản nháp trên thiết bị này. Tải/copy config.js rồi commit để cập nhật web.";
    }
  }

  [
    wRecipientName,
    wCandleCount,
    wSiteTitle,
    wSubtitle,
    wCakeHint,
    wAfterBlowTitle,
    wAfterBlowMessage,
    wCardsHint,
    wFooterText,
    wPhotoGiftTitle,
    wPhotoGiftHint,
    wPhotoGiftOpenLabel,
    wPhotoGiftOpenedLabel,
    wMemoriesTitle,
    wMemoriesHint,
    wMemoriesEmptyMessage,
    wMemoriesBackLabel,
    wGiftOpenedByDefault
  ].forEach((field) => {
    field.addEventListener("input", syncLiveDraft);
    field.addEventListener("change", syncLiveDraft);
  });

  addCardBtn.addEventListener("click", () => {
    syncDraftFromDom();
    const idx = draftCards.length;
    draftCards.push({
      id: `card-${Date.now()}`,
      coverText: "",
      title: "",
      body: "",
      signature: "",
      accentColor: VALID_ACCENTS[idx % VALID_ACCENTS.length],
      sealIcon: VALID_SEALS[idx % VALID_SEALS.length]
    });
    renderCardsEditor();
    syncLiveDraft();
    writerCardsList.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  addMemoryBtn.addEventListener("click", () => {
    syncMemoryDraftFromDom();
    const id = `memory-${Date.now()}-${draftMemories.length}`;
    draftMemories.push({
      id,
      src: "",
      caption: "",
      frameStyle: VALID_FRAME_STYLES[draftMemories.length % VALID_FRAME_STYLES.length]
    });
    activeMemoryId = id;
    renderMemoriesEditor();
    syncLiveDraft();
    writerMemoriesList.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  saveTopBtn.addEventListener("click", handleSave);
  saveWriterBtn.addEventListener("click", handleSave);

  downloadConfigBtn.addEventListener("click", () => {
    const saved = syncLiveDraft();
    const blob = new Blob([buildConfigText(state)], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    writerStatus.textContent = saved
      ? "Đã tải config.js. Thay file trong repo rồi commit để cập nhật web."
      : `${lastSaveError && lastSaveError.quota ? "Ảnh vượt giới hạn localStorage. " : "Bản nháp chưa lưu được. "}Đã tải config.js; thay ảnh base64 bằng đường dẫn assets/memories để giảm dung lượng.`;
  });

  copyConfigBtn.addEventListener("click", async () => {
    const saved = syncLiveDraft();
    try {
      await navigator.clipboard.writeText(buildConfigText(state));
      writerStatus.textContent = saved
        ? "Đã copy config.js. Dán vào file rồi commit để cập nhật web."
        : `${lastSaveError && lastSaveError.quota ? "Ảnh vượt giới hạn localStorage. " : "Bản nháp chưa lưu được. "}Đã copy config.js; thay ảnh base64 bằng đường dẫn assets/memories.`;
    } catch {
      writerStatus.textContent = lastSaveError && lastSaveError.quota
        ? "Ảnh vượt giới hạn localStorage, trình duyệt cũng chặn sao chép. Hãy tải config.js và dùng đường dẫn ảnh trong assets/memories."
        : "Trình duyệt chặn sao chép — hãy bấm 'Tải file config.js'.";
    }
  });

  resetWriterBtn.addEventListener("click", () => {
    state = deepClone(defaultConfig);
    window.BIRTHDAY_CONFIG = state;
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
