(function () {
  "use strict";

  var CATEGORY_META = {
    notes: { label: "Ders Notları", page: "ders-notlari.html", pillClass: "pill-notes" },
    quiz: { label: "İnteraktif Quizler", page: "quizler.html", pillClass: "pill-quiz" },
    flashcard: { label: "Flashcard Desteleri", page: "flashcard.html", pillClass: "pill-flashcard" },
    sim: { label: "Simülasyon & 3D", page: "simulasyonlar.html", pillClass: "pill-sim" }
  };

  var currentSearch = "";
  var activeModalConfirm = null;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    } catch (e) { return iso; }
  }

  function showToast(msg) {
    var c = document.getElementById("toastContainer");
    if (!c) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  function openConfirmModal(title, body, onConfirm) {
    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").textContent = body;
    activeModalConfirm = onConfirm;
    document.getElementById("modalBackdrop").classList.add("open");
  }

  function closeConfirmModal() {
    activeModalConfirm = null;
    document.getElementById("modalBackdrop").classList.remove("open");
  }

  function applyTheme() {
    var st = window.PortalStore.getState();
    document.documentElement.setAttribute("data-theme", st.theme);
  }

  function computeOverallStats() {
    var st = window.PortalStore.getState();
    var all = window.PortalStore.getAllModules();
    var totalModules = all.length, completed = 0, sumPct = 0, ok = 0, err = 0;
    all.forEach(function (m) {
      var ms = st.modules[m.id];
      if (ms) {
        sumPct += (ms.progressPct || 0);
        if ((ms.progressPct || 0) >= 100) completed++;
        ok += (ms.correctCount || 0);
        err += (ms.wrongCount || 0);
      }
    });
    var answered = ok + err;
    return {
      totalModules: totalModules,
      completedModules: completed,
      avgProgress: totalModules > 0 ? Math.round(sumPct / totalModules) : 0,
      totalCorrect: ok,
      totalWrong: err,
      totalAnswered: answered,
      accuracy: answered > 0 ? Math.round((ok / answered) * 100) : 0
    };
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  function renderShell(activePage, breadcrumbHtml) {
    var st = window.PortalStore.getState();
    var all = window.PortalStore.getAllModules();
    var counts = {
      notes: all.filter(function (m) { return m.category === "notes"; }).length,
      quiz: all.filter(function (m) { return m.category === "quiz"; }).length,
      flashcard: all.filter(function (m) { return m.category === "flashcard"; }).length,
      sim: all.filter(function (m) { return m.category === "sim"; }).length
    };

    var navItems = [
      { href: "index.html", label: "Ana Sayfa", key: "home" },
      { href: "ders-notlari.html", label: "Ders Notları", key: "notes", badge: counts.notes },
      { href: "quizler.html", label: "İnteraktif Quizler", key: "quiz", badge: counts.quiz },
      { href: "flashcard.html", label: "Flashcard Desteleri", key: "flashcard", badge: counts.flashcard },
      { href: "simulasyonlar.html", label: "Simülasyon & 3D", key: "sim", badge: counts.sim }
    ];

    var manageItems = [
      { href: "ilerleme.html", label: "İlerleme & Yedekleme", key: "progress" },
      { href: "modul-ekle.html", label: "HTML Modül Ekle", key: "import" }
    ];

    var shell = document.getElementById("appRoot");
    shell.innerHTML =
      '<div class="app-shell">' +
        '<div id="sidebarOverlay" class="sidebar-overlay"></div>' +
        '<aside id="sidebar" class="sidebar">' +
          '<div class="sidebar-header">' +
            '<a href="index.html" class="brand"><span class="brand-icon">📚</span><span>Çalışma Portalı</span></a>' +
            '<button id="closeSidebarBtn" class="icon-btn" style="display:none;" aria-label="Kapat">✕</button>' +
          '</div>' +
          '<nav class="sidebar-nav">' +
            '<div class="nav-section-label">Sayfalar</div>' +
            navItems.map(function (it) {
              return '<a href="' + it.href + '" class="nav-link ' + (activePage === it.key ? 'active' : '') + '">' +
                '<span>' + it.label + '</span>' +
                (typeof it.badge === "number" ? '<span class="nav-badge">' + it.badge + '</span>' : '') +
              '</a>';
            }).join("") +
            '<div class="nav-section-label">Yönetim & Takip</div>' +
            manageItems.map(function (it) {
              return '<a href="' + it.href + '" class="nav-link ' + (activePage === it.key ? 'active' : '') + '">' +
                '<span>' + it.label + '</span>' +
              '</a>';
            }).join("") +
          '</nav>' +
          '<div class="sidebar-footer">' +
            '<div class="status-pill"><span class="status-dot ' + (window.PortalStore.isStorageAvailable() ? '' : 'warn') + '"></span><span>' + (window.PortalStore.isStorageAvailable() ? 'Yerel Kayıt Aktif ✓' : 'Oturum Modu') + '</span></div>' +
            '<div class="status-pill"><span class="status-dot"></span><span>Çevrimdışı Hazır</span></div>' +
          '</div>' +
        '</aside>' +
        '<div class="main-wrap">' +
          '<header class="topbar">' +
            '<button id="openSidebarBtn" class="menu-btn" aria-label="Menü">☰</button>' +
            '<div class="breadcrumb">' + breadcrumbHtml + '</div>' +
            '<div class="topbar-actions">' +
              '<div class="search-box"><input id="globalSearchInput" type="search" placeholder="Modül ara..." value="' + escapeHtml(currentSearch) + '"></div>' +
              '<button id="themeToggleBtn" class="icon-btn" title="Tema Değiştir">' + (st.theme === "dark" ? "☀️" : "🌙") + '</button>' +
            '</div>' +
          '</header>' +
          '<main id="pageContent" class="page-content"></main>' +
        '</div>' +
      '</div>' +
      '<div id="modalBackdrop" class="modal-backdrop"><div class="modal-box">' +
        '<h3 id="modalTitle" style="font-size:1.1rem;font-weight:700;margin-bottom:8px;"></h3>' +
        '<p id="modalBody" style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:18px;"></p>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
          '<button id="modalCancelBtn" class="btn btn-secondary btn-sm">Vazgeç</button>' +
          '<button id="modalConfirmBtn" class="btn btn-danger btn-sm">Onayla</button>' +
        '</div>' +
      '</div></div>' +
      '<div id="toastContainer" class="toast-container"></div>';

    document.getElementById("openSidebarBtn").addEventListener("click", function () {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarOverlay").classList.add("open");
      document.getElementById("closeSidebarBtn").style.display = "inline-flex";
    });
    function closeNav() {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarOverlay").classList.remove("open");
      document.getElementById("closeSidebarBtn").style.display = "none";
    }
    document.getElementById("closeSidebarBtn").addEventListener("click", closeNav);
    document.getElementById("sidebarOverlay").addEventListener("click", closeNav);
    document.getElementById("themeToggleBtn").addEventListener("click", function () {
      st.theme = st.theme === "dark" ? "light" : "dark";
      window.PortalStore.saveState();
      applyTheme();
      document.getElementById("themeToggleBtn").textContent = st.theme === "dark" ? "☀️" : "🌙";
    });
    document.getElementById("modalCancelBtn").addEventListener("click", closeConfirmModal);
    document.getElementById("modalConfirmBtn").addEventListener("click", function () {
      var fn = activeModalConfirm;
      closeConfirmModal();
      if (typeof fn === "function") fn();
    });
  }

  function renderModuleCards(mods) {
    if (currentSearch) {
      var q = currentSearch.toLowerCase();
      mods = mods.filter(function (m) {
        return (m.title || "").toLowerCase().indexOf(q) >= 0 || (m.description || "").toLowerCase().indexOf(q) >= 0;
      });
    }
    if (!mods.length) {
      return '<div class="empty-box"><p style="font-weight:600;margin-bottom:8px;">Gösterilecek modül bulunamadı.</p><a href="modul-ekle.html" class="btn btn-primary btn-sm">+ HTML Modül Ekle</a></div>';
    }
    return '<div class="grid-3">' + mods.map(function (m) {
      var meta = CATEGORY_META[m.category] || CATEGORY_META.notes;
      var ms = window.PortalStore.getModuleState(m.id);
      var pct = Math.min(100, Math.max(0, ms.progressPct || 0));
      var rightMeta = (ms.correctCount || ms.wrongCount) ? (ms.correctCount + 'D / ' + ms.wrongCount + 'Y') : escapeHtml(ms.lastPosition);
      return '<article class="module-card">' +
        '<div class="module-top">' +
          '<span class="pill ' + meta.pillClass + '">' + escapeHtml(meta.label) + '</span>' +
          '<span class="pill pill-custom">' + escapeHtml(m.tag || "Modül") + '</span>' +
        '</div>' +
        '<h3 class="module-title">' + escapeHtml(m.title) + '</h3>' +
        '<p class="module-desc">' + escapeHtml(m.description || "") + '</p>' +
        '<div>' +
          '<div class="module-meta" style="margin-bottom:6px;"><span>İlerleme: <strong>%' + pct + '</strong></span><span>' + rightMeta + '</span></div>' +
          '<div class="progress-bar"><div class="progress-fill ' + (pct >= 100 ? 'done' : '') + '" style="width:' + pct + '%;"></div></div>' +
        '</div>' +
        '<a href="modul.html?id=' + encodeURIComponent(m.id) + '" class="btn btn-primary btn-sm">' + (pct > 0 ? 'Devam Et' : 'Modülü Aç') + '</a>' +
      '</article>';
    }).join("") + '</div>';
  }

  function renderPersonalNotes(modId, ms) {
    return '<div class="card" style="margin-top:16px;">' +
      '<div style="display:flex;justify-content:space-between;margin-bottom:8px;">' +
        '<h3 style="font-size:0.96rem;font-weight:700;">Bu Modüle Ait Kişisel Notlarınız</h3>' +
        '<span style="font-size:0.78rem;color:var(--text-muted);">Otomatik kaydedilir</span>' +
      '</div>' +
      '<textarea id="moduleNotesArea" class="form-control" rows="3" placeholder="Notlarınızı buraya yazın...">' + escapeHtml(ms.userNotes || "") + '</textarea>' +
    '</div>';
  }

  function bindPersonalNotes(ms) {
    var ta = document.getElementById("moduleNotesArea");
    if (!ta) return;
    ta.addEventListener("input", function () {
      ms.userNotes = ta.value;
      ms.updatedAt = new Date().toISOString();
      window.PortalStore.saveState();
    });
  }

  /* ===================== PAGE RENDERERS ===================== */
  function pageHome() {
    renderShell("home", '<span class="crumb-current">Ana Sayfa</span>');
    var root = document.getElementById("pageContent");
    var st = window.PortalStore.getState();
    var stats = computeOverallStats();
    var lastMod = st.lastModuleId ? window.PortalStore.findModuleById(st.lastModuleId) : null;
    var lastMs = lastMod ? window.PortalStore.getModuleState(lastMod.id) : null;

    var resumeBox = lastMod
      ? '<div class="hero-resume-box">' +
          '<div class="hero-resume-label">Son Kalınan Yer</div>' +
          '<div class="hero-resume-title">' + escapeHtml(lastMod.title) + '</div>' +
          '<div class="hero-resume-meta">' + escapeHtml(lastMs.lastPosition) + ' • %' + (lastMs.progressPct || 0) + ' tamamlandı</div>' +
          '<a href="modul.html?id=' + encodeURIComponent(lastMod.id) + '" class="btn btn-white btn-sm">Kaldığın Yerden Devam Et →</a>' +
        '</div>'
      : '<div class="hero-resume-box">' +
          '<div class="hero-resume-label">Hızlı Başlangıç</div>' +
          '<div class="hero-resume-title">İlk Modülünüzü Seçin veya Yükleyin</div>' +
          '<div class="hero-resume-meta">Tüm ilerlemeniz tarayıcınıza otomatik kaydedilir.</div>' +
          '<a href="modul-ekle.html" class="btn btn-white btn-sm">+ HTML Modül Ekle</a>' +
        '</div>';

    function draw() {
      root.innerHTML =
        '<section class="hero-card">' +
          '<div><h2>Kişisel Çevrimdışı Çalışma Portalınız</h2><p>Her kategori kendi bağımsız HTML sayfasında çalışır. Yanıtlarınız, doğru-yanlış sayılarınız ve son kaldığınız yer yerel olarak kaydedilir; sayfa yenilendiğinde sıfırlanmaz.</p></div>' +
          resumeBox +
        '</section>' +
        '<section class="grid-4">' +
          '<div class="stat-card"><div class="stat-icon" style="background:var(--primary-soft);color:var(--primary);">✓</div><div><div class="stat-label">Genel İlerleme</div><div class="stat-val">%' + stats.avgProgress + '</div><div class="stat-sub">' + stats.completedModules + ' / ' + stats.totalModules + ' tamamlandı</div></div></div>' +
          '<div class="stat-card"><div class="stat-icon" style="background:var(--success-soft);color:var(--success);">%</div><div><div class="stat-label">Doğruluk Oranı</div><div class="stat-val">' + (stats.totalAnswered > 0 ? '%' + stats.accuracy : '—') + '</div><div class="stat-sub">' + stats.totalCorrect + ' doğru • ' + stats.totalWrong + ' yanlış</div></div></div>' +
          '<div class="stat-card"><div class="stat-icon" style="background:var(--warning-soft);color:var(--warning);">★</div><div><div class="stat-label">Çözülen Soru / Kart</div><div class="stat-val">' + stats.totalAnswered + '</div><div class="stat-sub">Kalıcı kayıt</div></div></div>' +
          '<div class="stat-card"><div class="stat-icon" style="background:var(--info-soft);color:var(--info);">◫</div><div><div class="stat-label">Toplam Modül</div><div class="stat-val">' + stats.totalModules + '</div><div class="stat-sub">' + window.PortalStore.getCustomModules().length + ' tarayıcıdan ekli</div></div></div>' +
        '</section>' +
        '<div class="page-header"><div><h3 style="font-size:1.15rem;font-weight:700;">Tüm Çalışma Modülleri</h3></div><a href="modul-ekle.html" class="btn btn-primary btn-sm">+ Yeni HTML Modül Ekle</a></div>' +
        renderModuleCards(window.PortalStore.getAllModules());
    }
    draw();
    document.getElementById("globalSearchInput").addEventListener("input", function (e) {
      currentSearch = e.target.value.trim();
      draw();
    });
  }

  function pageCategory(category, title, subtitle) {
    renderShell(category, '<a href="index.html">Ana Sayfa</a><span>/</span><span class="crumb-current">' + escapeHtml(title) + '</span>');
    var root = document.getElementById("pageContent");
    function draw() {
      var list = window.PortalStore.getAllModules().filter(function (m) { return m.category === category; });
      root.innerHTML =
        '<div class="page-header"><div><h1 class="page-title">' + escapeHtml(title) + '</h1><p class="page-subtitle">' + escapeHtml(subtitle) + '</p></div><a href="modul-ekle.html" class="btn btn-primary btn-sm">+ HTML Modül Ekle</a></div>' +
        renderModuleCards(list);
    }
    draw();
    document.getElementById("globalSearchInput").addEventListener("input", function (e) {
      currentSearch = e.target.value.trim();
      draw();
    });
  }

  function pageModule() {
    var params = new URLSearchParams(window.location.search);
    var modId = params.get("id");
    var mod = modId ? window.PortalStore.findModuleById(modId) : null;
    if (!mod) {
      renderShell("home", '<a href="index.html">Ana Sayfa</a><span>/</span><span class="crumb-current">Bulunamadı</span>');
      document.getElementById("pageContent").innerHTML = '<div class="empty-box"><p>Modül bulunamadı.</p><a href="index.html" class="btn btn-primary btn-sm" style="margin-top:12px;">Ana Sayfaya Dön</a></div>';
      return;
    }

    var meta = CATEGORY_META[mod.category] || CATEGORY_META.notes;
    renderShell(mod.category, '<a href="index.html">Ana Sayfa</a><span>/</span><a href="' + meta.page + '">' + escapeHtml(meta.label) + '</a><span>/</span><span class="crumb-current">' + escapeHtml(mod.title) + '</span>');

    var st = window.PortalStore.getState();
    st.lastModuleId = mod.id;
    st.lastOpenedAt = new Date().toISOString();
    var ms = window.PortalStore.getModuleState(mod.id);
    ms.updatedAt = st.lastOpenedAt;
    window.PortalStore.saveState();

    var root = document.getElementById("pageContent");
    if (mod.type === "native-note") renderNativeNote(root, mod, ms, meta);
    else if (mod.type === "native-quiz") renderNativeQuiz(root, mod, ms, meta);
    else if (mod.type === "native-flashcard") renderNativeFlashcard(root, mod, ms, meta);
    else if (mod.type === "native-sim") renderNativeSim(root, mod, ms, meta);
    else renderExternalHtmlModule(root, mod, ms, meta);
  }

  function renderNativeNote(root, mod, ms, meta) {
    var total = mod.sections.length;
    var pct = total > 0 ? Math.round((ms.completedSections.length / total) * 100) : 0;
    ms.progressPct = pct;
    ms.lastPosition = ms.completedSections.length + " / " + total + " bölüm tamamlandı";
    window.PortalStore.saveState();

    root.innerHTML =
      '<div class="page-header"><div><span class="pill pill-notes">İnteraktif Ders Notu</span><h1 class="page-title" style="margin-top:6px;">' + escapeHtml(mod.title) + '</h1></div><a href="' + meta.page + '" class="btn btn-secondary btn-sm">← ' + escapeHtml(meta.label) + '</a></div>' +
      '<div class="progress-bar" style="margin-bottom:18px;height:9px;"><div class="progress-fill ' + (pct >= 100 ? 'done' : '') + '" style="width:' + pct + '%;"></div></div>' +
      mod.sections.map(function (sec, idx) {
        var checked = ms.completedSections.indexOf(sec.id) >= 0;
        return '<div class="note-section"><div class="note-section-head"><label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;"><input type="checkbox" data-sec="' + sec.id + '" ' + (checked ? 'checked' : '') + ' style="width:18px;height:18px;accent-color:var(--success);"><span>' + escapeHtml(sec.title) + '</span></label><span class="pill ' + (checked ? 'pill-sim' : 'pill-custom') + '">' + (checked ? 'Okundu ✓' : 'Bölüm ' + (idx + 1)) + '</span></div><div class="note-section-body">' + sec.body + '</div></div>';
      }).join("") +
      renderPersonalNotes(mod.id, ms);

    root.querySelectorAll("[data-sec]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var sid = cb.getAttribute("data-sec");
        var pos = ms.completedSections.indexOf(sid);
        if (cb.checked && pos < 0) ms.completedSections.push(sid);
        if (!cb.checked && pos >= 0) ms.completedSections.splice(pos, 1);
        window.PortalStore.logActivity(mod.id, "Ders notu güncellendi");
        renderNativeNote(root, mod, ms, meta);
        showToast("İlerleme kaydedildi");
      });
    });
    bindPersonalNotes(ms);
  }

  function renderNativeQuiz(root, mod, ms, meta) {
    var qs = mod.questions, total = qs.length;
    if (ms.currentQuestionIndex >= total) ms.currentQuestionIndex = 0;
    var qIdx = ms.currentQuestionIndex, q = qs[qIdx];
    var chosen = ms.answers[q.id], isAns = typeof chosen === "number";

    var ok = 0, err = 0;
    qs.forEach(function (item) {
      var a = ms.answers[item.id];
      if (typeof a === "number") { if (a === item.correctIndex) ok++; else err++; }
    });
    ms.correctCount = ok; ms.wrongCount = err;
    ms.progressPct = total > 0 ? Math.round(((ok + err) / total) * 100) : 0;
    ms.lastPosition = "Soru " + (qIdx + 1) + " / " + total;
    window.PortalStore.saveState();

    var letters = ["A", "B", "C", "D", "E"];
    root.innerHTML =
      '<div class="page-header"><div><span class="pill pill-quiz">İnteraktif Quiz</span><h1 class="page-title" style="margin-top:6px;">' + escapeHtml(mod.title) + '</h1><p class="page-subtitle">Soru ' + (qIdx + 1) + ' / ' + total + ' • ' + ok + ' Doğru, ' + err + ' Yanlış</p></div><div style="display:flex;gap:8px;"><button id="resetQuizBtn" class="btn btn-secondary btn-sm">Sıfırla</button><a href="' + meta.page + '" class="btn btn-secondary btn-sm">← Quizler</a></div></div>' +
      '<div class="card">' +
        '<div class="quiz-nav-dots">' + qs.map(function (it, i) {
          var a = ms.answers[it.id];
          var cls = "q-dot" + (i === qIdx ? " current" : "") + (typeof a === "number" ? (a === it.correctIndex ? " ok" : " err") : "");
          return '<button class="' + cls + '" data-qidx="' + i + '">' + (i + 1) + '</button>';
        }).join("") + '</div>' +
        '<h2 style="font-size:1.1rem;font-weight:700;margin-bottom:16px;">' + escapeHtml(q.prompt) + '</h2>' +
        q.options.map(function (opt, i) {
          var cls = "quiz-option" + (isAns ? (i === q.correctIndex ? " correct" : (i === chosen ? " wrong" : "")) : "");
          return '<button class="' + cls + '" data-opt="' + i + '" ' + (isAns ? 'disabled' : '') + '><span class="quiz-letter">' + letters[i] + '</span><span>' + escapeHtml(opt) + '</span></button>';
        }).join("") +
        (isAns ? '<div class="callout"><strong>' + (chosen === q.correctIndex ? '✓ Doğru!' : '✕ Yanlış.') + '</strong> ' + escapeHtml(q.explanation) + '</div>' : '') +
        '<div style="display:flex;justify-content:space-between;margin-top:16px;">' +
          '<button id="prevQBtn" class="btn btn-secondary btn-sm" ' + (qIdx === 0 ? 'disabled' : '') + '>← Önceki</button>' +
          '<button id="nextQBtn" class="btn btn-primary btn-sm" ' + (qIdx === total - 1 ? 'disabled' : '') + '>Sonraki →</button>' +
        '</div>' +
      '</div>' + renderPersonalNotes(mod.id, ms);

    root.querySelectorAll("[data-qidx]").forEach(function (b) {
      b.addEventListener("click", function () { ms.currentQuestionIndex = parseInt(b.getAttribute("data-qidx"), 10); renderNativeQuiz(root, mod, ms, meta); });
    });
    root.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        var sel = parseInt(b.getAttribute("data-opt"), 10);
        ms.answers[q.id] = sel;
        window.PortalStore.logActivity(mod.id, "Soru " + (qIdx + 1) + ": " + (sel === q.correctIndex ? "Doğru" : "Yanlış"));
        renderNativeQuiz(root, mod, ms, meta);
        showToast("Yanıt kaydedildi");
      });
    });
    document.getElementById("prevQBtn").addEventListener("click", function () { if (ms.currentQuestionIndex > 0) { ms.currentQuestionIndex--; renderNativeQuiz(root, mod, ms, meta); } });
    document.getElementById("nextQBtn").addEventListener("click", function () { if (ms.currentQuestionIndex < total - 1) { ms.currentQuestionIndex++; renderNativeQuiz(root, mod, ms, meta); } });
    document.getElementById("resetQuizBtn").addEventListener("click", function () {
      openConfirmModal("Quizi Sıfırla", "Bu quizdeki tüm yanıtlarınız silinecek. Onaylıyor musunuz?", function () {
        ms.answers = {}; ms.currentQuestionIndex = 0; ms.correctCount = 0; ms.wrongCount = 0; ms.progressPct = 0;
        window.PortalStore.saveState();
        renderNativeQuiz(root, mod, ms, meta);
        showToast("Quiz sıfırlandı");
      });
    });
    bindPersonalNotes(ms);
  }

  function renderNativeFlashcard(root, mod, ms, meta) {
    var cards = mod.cards, total = cards.length;
    if (ms.cardIndex >= total) ms.cardIndex = 0;
    var idx = ms.cardIndex, card = cards[idx];
    var known = 0, rev = 0;
    cards.forEach(function (c) { if (ms.cardRatings[c.id] === "known") known++; else if (ms.cardRatings[c.id] === "review") rev++; });
    ms.correctCount = known; ms.wrongCount = rev;
    ms.progressPct = total > 0 ? Math.round((known / total) * 100) : 0;
    ms.lastPosition = "Kart " + (idx + 1) + " / " + total;
    window.PortalStore.saveState();

    root.innerHTML =
      '<div class="page-header"><div><span class="pill pill-flashcard">Flashcard Destesi</span><h1 class="page-title" style="margin-top:6px;">' + escapeHtml(mod.title) + '</h1><p class="page-subtitle">Kart ' + (idx + 1) + ' / ' + total + ' • ' + known + ' Bilinen, ' + rev + ' Tekrar</p></div><a href="' + meta.page + '" class="btn btn-secondary btn-sm">← Desteler</a></div>' +
      '<div class="flashcard-stage"><div id="fcInner" class="flashcard-inner">' +
        '<div class="flashcard-face"><span class="pill pill-custom" style="margin-bottom:14px;">Soru • Çevirmek için tıklayın</span><div style="font-size:1.2rem;font-weight:700;">' + escapeHtml(card.front) + '</div></div>' +
        '<div class="flashcard-face flashcard-back"><span class="pill pill-quiz" style="margin-bottom:14px;">Cevap</span><div style="font-size:1.05rem;">' + escapeHtml(card.back) + '</div></div>' +
      '</div></div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-bottom:16px;">' +
        '<button id="fcPrev" class="btn btn-secondary btn-sm" ' + (idx === 0 ? 'disabled' : '') + '>← Önceki</button>' +
        '<button id="fcFlip" class="btn btn-secondary btn-sm">Çevir</button>' +
        '<button id="fcRev" class="btn btn-danger btn-sm">Tekrar Et</button>' +
        '<button id="fcKnown" class="btn btn-success btn-sm">Biliyorum ✓</button>' +
        '<button id="fcNext" class="btn btn-secondary btn-sm" ' + (idx === total - 1 ? 'disabled' : '') + '>Sonraki →</button>' +
      '</div>' + renderPersonalNotes(mod.id, ms);

    var inner = document.getElementById("fcInner");
    inner.addEventListener("click", function () { inner.classList.toggle("flipped"); });
    document.getElementById("fcFlip").addEventListener("click", function () { inner.classList.toggle("flipped"); });
    document.getElementById("fcKnown").addEventListener("click", function () {
      ms.cardRatings[card.id] = "known"; if (ms.cardIndex < total - 1) ms.cardIndex++;
      window.PortalStore.logActivity(mod.id, "Kart " + (idx + 1) + " bilindi");
      renderNativeFlashcard(root, mod, ms, meta); showToast("Kaydedildi");
    });
    document.getElementById("fcRev").addEventListener("click", function () {
      ms.cardRatings[card.id] = "review"; if (ms.cardIndex < total - 1) ms.cardIndex++;
      window.PortalStore.logActivity(mod.id, "Kart " + (idx + 1) + " tekrar");
      renderNativeFlashcard(root, mod, ms, meta); showToast("Tekrar listesine eklendi");
    });
    document.getElementById("fcPrev").addEventListener("click", function () { if (ms.cardIndex > 0) { ms.cardIndex--; renderNativeFlashcard(root, mod, ms, meta); } });
    document.getElementById("fcNext").addEventListener("click", function () { if (ms.cardIndex < total - 1) { ms.cardIndex++; renderNativeFlashcard(root, mod, ms, meta); } });
    bindPersonalNotes(ms);
  }

  function renderNativeSim(root, mod, ms, meta) {
    var p = ms.simParams || { speed: 1.0, freq: 2.0, amp: 42, scale: 1.0 };
    ms.simParams = p;
    if ((ms.progressPct || 0) < 25) ms.progressPct = 25;
    window.PortalStore.saveState();

    root.innerHTML =
      '<div class="page-header"><div><span class="pill pill-sim">3D Simülasyon</span><h1 class="page-title" style="margin-top:6px;">' + escapeHtml(mod.title) + '</h1></div><a href="' + meta.page + '" class="btn btn-secondary btn-sm">← Simülasyonlar</a></div>' +
      '<div class="grid-2">' +
        '<div class="card" style="padding:14px;"><div class="sim-canvas-wrap"><canvas id="simCanvas"></canvas></div></div>' +
        '<div class="card">' +
          '<h3 style="font-size:1rem;font-weight:700;margin-bottom:14px;">Parametreler (Kalıcı Kayıt)</h3>' +
          '<div class="slider-row"><label><span>Dönüş Hızı</span><span id="vSp">' + p.speed + 'x</span></label><input id="sSp" type="range" min="0" max="3" step="0.1" value="' + p.speed + '"></div>' +
          '<div class="slider-row"><label><span>Dalga Frekansı</span><span id="vFr">' + p.freq + '</span></label><input id="sFr" type="range" min="0.5" max="5" step="0.5" value="' + p.freq + '"></div>' +
          '<div class="slider-row"><label><span>Genlik</span><span id="vAm">' + p.amp + '</span></label><input id="sAm" type="range" min="10" max="70" step="2" value="' + p.amp + '"></div>' +
          '<div class="slider-row"><label><span>3D Ölçek</span><span id="vSc">' + p.scale + 'x</span></label><input id="sSc" type="range" min="0.6" max="1.5" step="0.05" value="' + p.scale + '"></div>' +
          '<button id="simDoneBtn" class="btn btn-success btn-sm" style="margin-top:12px;">Tamamlandı İşaretle (%100)</button>' +
        '</div>' +
      '</div>' + renderPersonalNotes(mod.id, ms);

    var canvas = document.getElementById("simCanvas"), ctx = canvas.getContext("2d"), angle = 0;
    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(260, Math.floor(r.width));
      canvas.height = Math.max(240, Math.floor(r.height));
    }
    resize();
    window.addEventListener("resize", resize);

    function loop() {
      var w = canvas.width, h = canvas.height;
      ctx.fillStyle = "#0b1120"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56,189,248,0.4)"; ctx.lineWidth = 2; ctx.beginPath();
      for (var x = 0; x < w; x += 4) {
        var y = h * 0.5 + Math.sin((x / w) * Math.PI * 2 * p.freq + angle * 2) * p.amp;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      var R = Math.min(w, h) * 0.28 * p.scale, cx = w * 0.5, cy = h * 0.5;
      var cA = Math.cos(angle), sA = Math.sin(angle), cB = Math.cos(angle * 0.6), sB = Math.sin(angle * 0.6);
      ctx.strokeStyle = "rgba(129,140,248,0.85)"; ctx.lineWidth = 1.3;
      for (var lat = -60; lat <= 60; lat += 30) {
        var phi = lat * Math.PI / 180; ctx.beginPath();
        for (var lon = 0; lon <= 360; lon += 15) {
          var th = lon * Math.PI / 180;
          var x3 = R * Math.cos(phi) * Math.cos(th), y3 = R * Math.sin(phi), z3 = R * Math.cos(phi) * Math.sin(th);
          var rx = x3 * cA - z3 * sA, rz = x3 * sA + z3 * cA, ry = y3 * cB - rz * sB, rz2 = y3 * sB + rz * cB;
          var fov = 320 / (320 + rz2 + 120);
          if (lon === 0) ctx.moveTo(cx + rx * fov, cy + ry * fov); else ctx.lineTo(cx + rx * fov, cy + ry * fov);
        }
        ctx.stroke();
      }
      angle += 0.014 * p.speed;
      requestAnimationFrame(loop);
    }
    loop();

    function sync() {
      p.speed = parseFloat(document.getElementById("sSp").value);
      p.freq = parseFloat(document.getElementById("sFr").value);
      p.amp = parseFloat(document.getElementById("sAm").value);
      p.scale = parseFloat(document.getElementById("sSc").value);
      document.getElementById("vSp").textContent = p.speed + "x";
      document.getElementById("vFr").textContent = p.freq;
      document.getElementById("vAm").textContent = p.amp;
      document.getElementById("vSc").textContent = p.scale + "x";
      ms.simParams = p; ms.lastPosition = "Hız: " + p.speed + "x • Frekans: " + p.freq;
      window.PortalStore.saveState();
    }
    ["sSp", "sFr", "sAm", "sSc"].forEach(function (id) { document.getElementById(id).addEventListener("input", sync); });
    document.getElementById("simDoneBtn").addEventListener("click", function () {
      ms.progressPct = 100; window.PortalStore.logActivity(mod.id, "Simülasyon tamamlandı"); showToast("Kaydedildi (%100)");
    });
    bindPersonalNotes(ms);
  }

  function renderExternalHtmlModule(root, mod, ms, meta) {
    var pct = ms.progressPct || 0;
    root.innerHTML =
      '<div class="page-header"><div><span class="pill ' + meta.pillClass + '">Entegre HTML Modülü</span><h1 class="page-title" style="margin-top:6px;">' + escapeHtml(mod.title) + '</h1></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button id="toggleFullBtn" class="btn btn-secondary btn-sm">Tam Ekran</button>' +
          (mod.isCustom ? '<button id="delModBtn" class="btn btn-danger btn-sm">Modülü Sil</button>' : '') +
          '<a href="' + meta.page + '" class="btn btn-secondary btn-sm">← Geri</a>' +
        '</div></div>' +
      '<div id="iframeShell" class="iframe-shell" style="margin-bottom:16px;"><iframe id="extFrame" title="' + escapeHtml(mod.title) + '"></iframe></div>' +
      '<div class="card">' +
        '<h3 style="font-size:0.98rem;font-weight:700;margin-bottom:12px;">Modül İlerleme & Durum Kaydı</h3>' +
        '<div class="grid-3">' +
          '<div class="form-group" style="margin-bottom:0;"><label>İlerleme (<span id="extPctLbl">%' + pct + '</span>)</label><input id="extPct" type="range" min="0" max="100" step="5" value="' + pct + '" style="width:100%;accent-color:var(--primary);"></div>' +
          '<div class="form-group" style="margin-bottom:0;"><label>Son Kalınan Yer</label><input id="extPos" class="form-control" type="text" value="' + escapeHtml(ms.lastPosition) + '"></div>' +
          '<div style="display:flex;gap:8px;"><div class="form-group" style="margin-bottom:0;flex:1;"><label>Doğru</label><input id="extOk" class="form-control" type="number" min="0" value="' + (ms.correctCount || 0) + '"></div><div class="form-group" style="margin-bottom:0;flex:1;"><label>Yanlış</label><input id="extErr" class="form-control" type="number" min="0" value="' + (ms.wrongCount || 0) + '"></div></div>' +
        '</div>' +
        '<div style="margin-top:12px;display:flex;justify-content:flex-end;"><button id="saveExtBtn" class="btn btn-primary btn-sm">İlerlemeyi Kaydet</button></div>' +
      '</div>' + renderPersonalNotes(mod.id, ms);

    var frame = document.getElementById("extFrame");
    if (mod.type === "file-html" && mod.filePath) frame.src = mod.filePath;
    else frame.srcdoc = mod.htmlContent || "<p>İçerik yok</p>";

    document.getElementById("toggleFullBtn").addEventListener("click", function () {
      var exp = document.getElementById("iframeShell").classList.toggle("expanded");
      document.getElementById("toggleFullBtn").textContent = exp ? "Tam Ekrandan Çık" : "Tam Ekran";
    });
    document.getElementById("extPct").addEventListener("input", function (e) {
      document.getElementById("extPctLbl").textContent = "%" + e.target.value;
    });
    document.getElementById("saveExtBtn").addEventListener("click", function () {
      ms.progressPct = parseInt(document.getElementById("extPct").value, 10) || 0;
      ms.lastPosition = document.getElementById("extPos").value.trim() || "Güncellendi";
      ms.correctCount = Math.max(0, parseInt(document.getElementById("extOk").value, 10) || 0);
      ms.wrongCount = Math.max(0, parseInt(document.getElementById("extErr").value, 10) || 0);
      ms.updatedAt = new Date().toISOString();
      window.PortalStore.logActivity(mod.id, "İlerleme: %" + ms.progressPct);
      showToast("İlerleme kaydedildi");
    });
    if (mod.isCustom) {
      document.getElementById("delModBtn").addEventListener("click", function () {
        openConfirmModal("Modülü Sil", '"' + mod.title + '" modülü silinecek. Onaylıyor musunuz?', function () {
          window.PortalStore.deleteCustomModule(mod.id);
          window.location.href = meta.page;
        });
      });
    }
    window.addEventListener("message", function (ev) {
      var d = ev.data;
      if (!d || d.type !== "PORTAL_PROGRESS") return;
      if (typeof d.progressPct === "number") ms.progressPct = Math.min(100, Math.max(0, Math.round(d.progressPct)));
      if (typeof d.lastPosition === "string") ms.lastPosition = d.lastPosition;
      if (typeof d.correctCount === "number") ms.correctCount = d.correctCount;
      if (typeof d.wrongCount === "number") ms.wrongCount = d.wrongCount;
      ms.updatedAt = new Date().toISOString();
      window.PortalStore.saveState();
      document.getElementById("extPct").value = ms.progressPct;
      document.getElementById("extPctLbl").textContent = "%" + ms.progressPct;
      document.getElementById("extPos").value = ms.lastPosition;
      document.getElementById("extOk").value = ms.correctCount;
      document.getElementById("extErr").value = ms.wrongCount;
    });
    bindPersonalNotes(ms);
  }

  function pageProgress() {
    renderShell("progress", '<a href="index.html">Ana Sayfa</a><span>/</span><span class="crumb-current">İlerleme & Yedekleme</span>');
    var root = document.getElementById("pageContent");
    var st = window.PortalStore.getState();
    var all = window.PortalStore.getAllModules();

    var cats = ["notes", "quiz", "flashcard", "sim"].map(function (k) {
      var list = all.filter(function (m) { return m.category === k; });
      var sum = list.reduce(function (acc, m) { return acc + ((st.modules[m.id] && st.modules[m.id].progressPct) || 0); }, 0);
      return { label: CATEGORY_META[k].label, avg: list.length ? Math.round(sum / list.length) : 0 };
    });

    var svg = '<svg viewBox="0 0 420 175" width="100%" height="175">' + cats.map(function (c, i) {
      var y = 16 + i * 38, w = Math.round((c.avg / 100) * 210);
      return '<text x="4" y="' + (y + 15) + '" fill="currentColor" font-size="12" font-weight="600">' + escapeHtml(c.label) + '</text>' +
        '<rect x="145" y="' + y + '" width="210" height="20" rx="6" fill="var(--surface-2)" stroke="var(--border)"/>' +
        '<rect x="145" y="' + y + '" width="' + w + '" height="20" rx="6" fill="var(--primary)"/>' +
        '<text x="366" y="' + (y + 15) + '" fill="currentColor" font-size="12" font-weight="700">%' + c.avg + '</text>';
    }).join("") + '</svg>';

    var rows = all.map(function (m) {
      var ms = window.PortalStore.getModuleState(m.id);
      var meta = CATEGORY_META[m.category] || CATEGORY_META.notes;
      return '<tr><td><a href="modul.html?id=' + encodeURIComponent(m.id) + '" style="color:var(--primary);font-weight:600;text-decoration:none;">' + escapeHtml(m.title) + '</a></td><td><span class="pill ' + meta.pillClass + '">' + escapeHtml(meta.label) + '</span></td><td><strong>%' + (ms.progressPct || 0) + '</strong></td><td>' + escapeHtml(ms.lastPosition) + '</td><td>' + (ms.correctCount || 0) + 'D / ' + (ms.wrongCount || 0) + 'Y</td><td>' + formatDate(ms.updatedAt) + '</td></tr>';
    }).join("");

    root.innerHTML =
      '<div class="page-header"><div><h1 class="page-title">İlerleme Raporu & Yedekleme</h1><p class="page-subtitle">Verilerinizi cihazlar arasında taşımak için JSON yedek indirebilir veya yükleyebilirsiniz.</p></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;"><button id="expBtn" class="btn btn-primary btn-sm">JSON Yedek İndir</button><label class="btn btn-secondary btn-sm" style="cursor:pointer;">JSON Yedek Yükle<input id="impInput" type="file" accept=".json" style="display:none;"></label><button id="rstAllBtn" class="btn btn-danger btn-sm">Tüm İlerlemeyi Sıfırla</button></div></div>' +
      '<div class="grid-2" style="margin-bottom:20px;">' +
        '<div class="card"><h3 style="font-size:1rem;font-weight:700;margin-bottom:10px;">Kategori Bazlı İlerleme</h3>' + svg + '</div>' +
        '<div class="card"><h3 style="font-size:1rem;font-weight:700;margin-bottom:10px;">Son Çalışma Kayıtları</h3>' +
          (st.activityLog.length ? '<ul style="list-style:none;display:flex;flex-direction:column;gap:8px;max-height:175px;overflow-y:auto;">' + st.activityLog.slice(0, 8).map(function (a) { return '<li style="font-size:0.85rem;padding:7px 10px;background:var(--surface-2);border-radius:8px;display:flex;justify-content:space-between;"><span><strong>' + escapeHtml(a.title) + ':</strong> ' + escapeHtml(a.summary) + '</span><span style="color:var(--text-muted);">' + formatDate(a.at) + '</span></li>'; }).join("") + '</ul>' : '<div class="empty-box" style="padding:24px;">Henüz etkinlik kaydı yok.</div>') +
        '</div>' +
      '</div>' +
      '<div class="card"><h3 style="font-size:1rem;font-weight:700;margin-bottom:12px;">Modül Bazlı Tablo</h3><div class="table-wrap"><table><thead><tr><th>Modül</th><th>Kategori</th><th>İlerleme</th><th>Son Kalınan Yer</th><th>Doğru / Yanlış</th><th>Son Erişim</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';

    document.getElementById("expBtn").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), state: st, customModules: window.PortalStore.getCustomModules() }, null, 2)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "calisma-portali-yedek.json"; a.click();
      showToast("Yedek indirildi");
    });
    document.getElementById("impInput").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          if (d.state) { st.modules = d.state.modules || {}; st.activityLog = d.state.activityLog || []; st.lastModuleId = d.state.lastModuleId || null; window.PortalStore.saveState(); }
          if (Array.isArray(d.customModules)) d.customModules.forEach(function (m) { window.PortalStore.saveCustomModule(m); });
          showToast("Yedek geri yüklendi");
          pageProgress();
        } catch (err) { showToast("Geçersiz JSON dosyası"); }
      };
      r.readAsText(f);
    });
    document.getElementById("rstAllBtn").addEventListener("click", function () {
      openConfirmModal("Tüm İlerlemeyi Sıfırla", "Tüm kayıtlı ilerleme silinecek (ekli modüller korunur). Onaylıyor musunuz?", function () {
        st.modules = {}; st.activityLog = []; st.lastModuleId = null; window.PortalStore.saveState();
        pageProgress(); showToast("Sıfırlandı");
      });
    });
  }

  function pageImport() {
    renderShell("import", '<a href="index.html">Ana Sayfa</a><span>/</span><span class="crumb-current">HTML Modül Ekle</span>');
    var root = document.getElementById("pageContent");
    root.innerHTML =
      '<div class="page-header"><div><h1 class="page-title">Yeni HTML Modülü Ekle</h1><p class="page-subtitle">Tarayıcı üzerinden anında yeni HTML modülü ekleyebilir veya klasör yapısına dosya olarak dahil edebilirsiniz.</p></div></div>' +
      '<div class="grid-2">' +
        '<div class="card">' +
          '<div id="dz" class="dropzone" style="margin-bottom:14px;"><p style="font-weight:700;">.html dosyasını buraya sürükleyin veya tıklayın</p><input id="fi" type="file" accept=".html,.htm" style="display:none;"></div>' +
          '<div class="form-group"><label>Modül Başlığı</label><input id="impTitle" class="form-control" type="text" placeholder="Örn: Biyokimya Quiz"></div>' +
          '<div class="form-group"><label>Kategori</label><select id="impCat" class="form-control"><option value="notes">Ders Notları</option><option value="quiz">İnteraktif Quizler</option><option value="flashcard">Flashcard Desteleri</option><option value="sim">Simülasyon & 3D</option></select></div>' +
          '<div class="form-group"><label>Açıklama</label><input id="impDesc" class="form-control" type="text" placeholder="Kısa açıklama..."></div>' +
          '<div class="form-group"><label>HTML Kodu</label><textarea id="impCode" class="form-control" rows="6" placeholder="<!DOCTYPE html>..."></textarea></div>' +
          '<button id="saveImpBtn" class="btn btn-primary" style="width:100%;">Modülü Ekle ve Aç</button>' +
        '</div>' +
        '<div class="card">' +
          '<h3 style="font-size:1rem;font-weight:700;margin-bottom:10px;">Klasöre Kalıcı Dosya Ekleme</h3>' +
          '<p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:12px;">Yeni HTML dosyanızı <code>modules/</code> klasörüne koyup <code>assets/modules-registry.js</code> içine şu formatta ekleyebilirsiniz:</p>' +
          '<div class="code-snippet">{\n  id: "yeni-quiz-1",\n  category: "quiz",\n  type: "file-html",\n  filePath: "modules/yeni-quiz.html",\n  title: "Yeni Quiz Başlığı",\n  tag: "HTML Quiz",\n  description: "Kısa açıklama"\n}</div>' +
        '</div>' +
      '</div>';

    var dz = document.getElementById("dz"), fi = document.getElementById("fi");
    dz.addEventListener("click", function () { fi.click(); });
    dz.addEventListener("dragover", function (e) { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", function () { dz.classList.remove("dragover"); });
    dz.addEventListener("drop", function (e) { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer.files[0]) readF(e.dataTransfer.files[0]); });
    fi.addEventListener("change", function (e) { if (e.target.files[0]) readF(e.target.files[0]); });
    function readF(file) {
      var r = new FileReader();
      r.onload = function () {
        document.getElementById("impCode").value = r.result;
        var t = document.getElementById("impTitle");
        if (!t.value.trim()) t.value = file.name.replace(/\.html?$/i, "").replace(/[_-]+/g, " ");
        showToast(file.name + " yüklendi");
      };
      r.readAsText(file);
    }
    document.getElementById("saveImpBtn").addEventListener("click", function () {
      var title = document.getElementById("impTitle").value.trim();
      var html = document.getElementById("impCode").value.trim();
      if (!title || !html) { showToast("Başlık ve HTML kodu gerekli"); return; }
      var id = "custom-" + Date.now();
      window.PortalStore.saveCustomModule({
        id: id, category: document.getElementById("impCat").value,
        type: "custom-html", isCustom: true, title: title,
        tag: "Yüklenen HTML", description: document.getElementById("impDesc").value.trim() || "Tarayıcıdan ekli modül.",
        htmlContent: html
      });
      window.PortalStore.logActivity(id, "Yeni modül eklendi");
      window.location.href = "modul.html?id=" + encodeURIComponent(id);
    });
  }

  window.initPortalPage = function (pageType) {
    window.PortalStore.loadState();
    applyTheme();
    registerServiceWorker();
    window.PortalStore.loadCustomModules().then(function () {
      if (pageType === "home") pageHome();
      else if (pageType === "notes") pageCategory("notes", "İnteraktif Ders Notları", "Bölüm bazlı takip destekli ders notları.");
      else if (pageType === "quiz") pageCategory("quiz", "İnteraktif Quizler", "Doğru-yanlış ve kaldığınız yer kaydı olan testler.");
      else if (pageType === "flashcard") pageCategory("flashcard", "Flashcard Desteleri", "Aktif hatırlama kartları.");
      else if (pageType === "sim") pageCategory("sim", "Simülasyon & 3D Modeller", "Etkileşimli görsel simülasyonlar.");
      else if (pageType === "module") pageModule();
      else if (pageType === "progress") pageProgress();
      else if (pageType === "import") pageImport();
    });
  };
})();
