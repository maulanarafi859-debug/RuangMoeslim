(() => {
  const THEME_KEY = "ruangmoeslim_theme";
  const MUTABAAH_KEY = "ruangmoeslim_catatan_sholat_v1";

  // Elemen DOM
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  // Hero & Hadits Spotlight
  const totalMateriCount = document.getElementById("totalMateriCount");
  const totalHaditsCount = document.getElementById("totalHaditsCount");
  const heroHaditsBox = document.getElementById("heroHaditsBox");
  const nextSpotlightBtn = document.getElementById("nextSpotlightBtn");

  // Materi
  const materiFilters = document.getElementById("materiFilters");
  const materiSearch = document.getElementById("materiSearch");
  const materiGrid = document.getElementById("materiGrid");
  const materiModal = document.getElementById("materiModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  // Hadits
  const haditsFilters = document.getElementById("haditsFilters");
  const haditsSearch = document.getElementById("haditsSearch");
  const haditsList = document.getElementById("haditsList");
  const toggleTransliteration = document.getElementById("toggleTransliteration");
  const toggleExplanation = document.getElementById("toggleExplanation");


  // Mutaba'ah
  const mutabaahList = document.getElementById("mutabaahList");
  const progressText = document.getElementById("progressText");
  const progressBarFill = document.getElementById("progressBarFill");
  const mutabaahStatus = document.getElementById("mutabaahStatus");
  const saveMutabaahBtn = document.getElementById("saveMutabaahBtn");
  const recordDateInput = document.getElementById("recordDate");
  const recordDay = document.getElementById("recordDay");
  const mutabaahHistory = document.getElementById("mutabaahHistory");

  // State Aplikasi
  let activeCategory = "all";
  let searchMateriQuery = "";
  let activeTopic = "all";
  let searchHaditsQuery = "";
  let spotlightIndex = 0;


  // ========================================================================
  // 1. Mode Gelap & Terang (Dark / Light Theme)
  // ========================================================================
  function applyTheme(theme) {
    const validTheme = theme === "dark" ? "dark" : "light";
    htmlEl.setAttribute("data-theme", validTheme);
    localStorage.setItem(THEME_KEY, validTheme);

    if (validTheme === "dark") {
      themeIcon.textContent = "☀️";
      themeLabel.textContent = "Mode Terang";
    } else {
      themeIcon.textContent = "🌙";
      themeLabel.textContent = "Mode Gelap";
    }
  }

  function initTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) {
      applyTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  themeToggle.addEventListener("click", () => {
    const current = htmlEl.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ========================================================================
  // 2. Navigasi Mobile & Highlight Link Aktif
  // ========================================================================
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // ========================================================================
  // 3. Hero Hadits Spotlight
  // ========================================================================
  function renderSpotlightHadits() {
    const item = KOLEKSI_HADITS[spotlightIndex % KOLEKSI_HADITS.length];
    heroHaditsBox.innerHTML = `
      <p class="arabic-text">${item.arabic}</p>
      <p class="translation">"${item.translation}"</p>
      <p class="narrator">${item.title} — ${item.narrator}</p>
    `;
  }

  nextSpotlightBtn.addEventListener("click", () => {
    spotlightIndex = (spotlightIndex + 1) % KOLEKSI_HADITS.length;
    renderSpotlightHadits();
  });

  // ========================================================================
  // 4. Render & Filter Materi Ibadah + Modal Detail
  // ========================================================================
  function renderMateri() {
    const filtered = MATERI_IBADAH.filter((item) => {
      const matchCat = activeCategory === "all" || item.category === activeCategory;
      const q = searchMateriQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      materiGrid.innerHTML = `<div class="empty-state">Materi tidak ditemukan. Coba kata kunci atau kategori lain.</div>`;
      return;
    }

    materiGrid.innerHTML = filtered
      .map(
        (item) => `
        <article class="materi-card">
          <div>
            <div class="materi-top">
              <span class="badge" style="margin-bottom:0;">${item.categoryLabel}</span>
              <span class="materi-level">Level: ${item.level}</span>
            </div>
            <h3>${item.title}</h3>
            <p>${item.summary}</p>
          </div>
          <div class="materi-meta">
            <span>⏱ ${item.duration}</span>
            <button type="button" class="btn btn-primary btn-sm open-materi-btn" data-id="${item.id}">
              Buka Materi
            </button>
          </div>
        </article>
      `
      )
      .join("");

    materiGrid.querySelectorAll(".open-materi-btn").forEach((btn) => {
      btn.addEventListener("click", () => openMateriModal(btn.dataset.id));
    });
  }

  function openMateriModal(id) {
    const materi = MATERI_IBADAH.find((m) => m.id === id);
    if (!materi) return;

    modalCategory.textContent = `${materi.categoryLabel} • ${materi.level}`;
    modalTitle.textContent = materi.title;
    modalBody.innerHTML = `
      <p>${materi.overview}</p>
      <h4>Ketentuan &amp; Rukun Utama</h4>
      <ul>${materi.rukun.map((r) => `<li>${r}</li>`).join("")}</ul>
      <h4>Langkah Praktis Pengamalan</h4>
      <ol>${materi.langkah.map((l) => `<li>${l}</li>`).join("")}</ol>
      <h4>Hikmah &amp; Keutamaan</h4>
      <p>${materi.hikmah}</p>
    `;

    materiModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeMateriModal() {
    materiModal.hidden = true;
    document.body.style.overflow = "";
  }

  closeModalBtn.addEventListener("click", closeMateriModal);
  modalBackdrop.addEventListener("click", closeMateriModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !materiModal.hidden) {
      closeMateriModal();
    }
  });

  materiFilters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    materiFilters.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderMateri();
  });

  materiSearch.addEventListener("input", (e) => {
    searchMateriQuery = e.target.value;
    renderMateri();
  });

  // ========================================================================
  // 5. Render & Filter Koleksi Hadits
  // ========================================================================
  function renderHadits() {
    const showTrans = toggleTransliteration.checked;
    const showExp = toggleExplanation.checked;

    const filtered = KOLEKSI_HADITS.filter((item) => {
      const matchTopic = activeTopic === "all" || item.topic === activeTopic;
      const q = searchHaditsQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.narrator.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q);
      return matchTopic && matchQuery;
    });

    if (filtered.length === 0) {
      haditsList.innerHTML = `<div class="empty-state">Hadits tidak ditemukan. Silakan ubah filter atau kata pencarian.</div>`;
      return;
    }

    haditsList.innerHTML = filtered
      .map(
        (h) => `
        <article class="hadits-card">
          <div class="hadits-card-header">
            <h3 class="hadits-title">${h.title}</h3>
            <span class="hadits-narrator">${h.narrator}</span>
          </div>
          <div class="hadits-arabic">
            <p class="arabic-text">${h.arabic}</p>
          </div>
          ${showTrans ? `<p class="hadits-transliteration">${h.transliteration}</p>` : ""}
          <p class="hadits-translation"><strong>Artinya:</strong> "${h.translation}"</p>
          ${showExp ? `<p class="hadits-explanation"><strong>Penjelasan:</strong> ${h.explanation}</p>` : ""}
        </article>
      `
      )
      .join("");
  }

  haditsFilters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    haditsFilters.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    activeTopic = btn.dataset.topic;
    renderHadits();
  });

  haditsSearch.addEventListener("input", (e) => {
    searchHaditsQuery = e.target.value;
    renderHadits();
  });

  toggleTransliteration.addEventListener("change", renderHadits);
  toggleExplanation.addEventListener("change", renderHadits);

  // ========================================================================
  // Catatan Sholat & Ibadah Harian (LocalStorage)
  // ========================================================================
  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDate(dateString) {
    if (!dateString) return "-";
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).format(new Date(`${dateString}T00:00:00`));
  }

  function loadDailyRecords() {
    try {
      const raw = localStorage.getItem(MUTABAAH_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  let dailyRecords = loadDailyRecords();
  let completedSet = new Set();

  function saveDailyRecords() {
    localStorage.setItem(MUTABAAH_KEY, JSON.stringify(dailyRecords));
  }

  function loadSelectedDate() {
    const date = recordDateInput.value;
    const saved = dailyRecords[date];
    completedSet = new Set(saved && Array.isArray(saved.completed) ? saved.completed : []);
    recordDay.textContent = date ? formatDate(date) : "";
    renderMutabaah();
  }

  function renderHistory() {
    const dates = Object.keys(dailyRecords).sort((a, b) => b.localeCompare(a));
    if (dates.length === 0) {
      mutabaahHistory.innerHTML = `<p class="empty-state">Belum ada catatan yang disimpan.</p>`;
      return;
    }

    mutabaahHistory.innerHTML = dates.map((date) => {
      const record = dailyRecords[date];
      const done = Array.isArray(record.completed) ? record.completed.length : 0;
      const total = MUTABAAH_ITEMS.length;
      const percent = Math.round((done / total) * 100);
      return `
        <article class="history-item">
          <div>
            <strong>${formatDate(date)}</strong>
            <span>${done} dari ${total} kegiatan tercatat (${percent}%)</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm history-open-btn" data-date="${date}">Lihat</button>
        </article>
      `;
    }).join("");

    mutabaahHistory.querySelectorAll(".history-open-btn").forEach((button) => {
      button.addEventListener("click", () => {
        recordDateInput.value = button.dataset.date;
        loadSelectedDate();
        mutabaahStatus.textContent = `Menampilkan catatan ${formatDate(button.dataset.date)}.`;
      });
    });
  }

  function renderMutabaah() {
    mutabaahList.innerHTML = MUTABAAH_ITEMS.map((item) => {
      const checked = completedSet.has(item.id);
      return `
        <li class="checklist-item ${checked ? "completed" : ""}" data-id="${item.id}">
          <label class="checklist-left">
            <input type="checkbox" ${checked ? "checked" : ""} />
            <span>${item.label}</span>
          </label>
          <span class="checklist-time">${item.time}</span>
        </li>
      `;
    }).join("");

    mutabaahList.querySelectorAll(".checklist-item").forEach((li) => {
      const checkbox = li.querySelector('input[type="checkbox"]');
      checkbox.addEventListener("change", () => {
        const id = li.dataset.id;
        if (checkbox.checked) completedSet.add(id);
        else completedSet.delete(id);
        renderMutabaah();
      });
    });

    const total = MUTABAAH_ITEMS.length;
    const done = completedSet.size;
    const pct = Math.round((done / total) * 100);
    progressText.textContent = `${done} / ${total} Selesai (${pct}%)`;
    progressBarFill.style.width = `${pct}%`;
  }

  recordDateInput.addEventListener("change", loadSelectedDate);

  saveMutabaahBtn.addEventListener("click", () => {
    const date = recordDateInput.value;
    if (!date) {
      mutabaahStatus.textContent = "Pilih tanggal terlebih dahulu.";
      return;
    }

    dailyRecords[date] = {
      completed: [...completedSet],
      savedAt: new Date().toISOString()
    };
    saveDailyRecords();
    renderHistory();
    mutabaahStatus.textContent = `Catatan untuk ${formatDate(date)} berhasil disimpan.`;
  });

  // ========================================================================
  // Inisialisasi
  // ========================================================================
  totalMateriCount.textContent = String(MATERI_IBADAH.length);
  totalHaditsCount.textContent = String(KOLEKSI_HADITS.length);

  initTheme();
  renderSpotlightHadits();
  renderMateri();
  renderHadits();
  recordDateInput.value = getLocalDateString();
  loadSelectedDate();
  renderHistory();
})();
