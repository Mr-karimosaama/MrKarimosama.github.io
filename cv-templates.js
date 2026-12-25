/* ==========================================================================
   معرض قوالب السيرة الذاتية (CV Templates Gallery)
   يعمل تلقائياً في الصفحة المستقلة (cv-templates.html) وداخل خانة CV في index.html
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var LANG_KEY = "ko-cv-templates-lang";

  var I18N = {
    ar: {
      pageTitle: "معرض قوالب السيرة الذاتية الجاهزة للتحميل (Word وPowerPoint) | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "38 قالباً جاهزاً للتعديل والتحميل الفوري مجاناً",
      heroTitle1: "معرض قوالب السيرة الذاتية",
      heroTitle2: "Word & PowerPoint",
      heroLead:
        "تصفح وحمّل مباشرةً قوالب سيرة ذاتية احترافية جاهزة للتعديل بصيغتي Word (.docx) وPowerPoint (.pptx) — تشمل قوالب متوافقة مع ATS وعربية ودولية بتصاميم حديثة وكلاسيكية وأكاديمية.",
      statTotal: "قالب جاهز",
      statWord: "قالب Word",
      statPpt: "قالب PowerPoint",
      heroCardTitle: "تحتاج صياغة احترافية وتوافق ATS؟",
      heroCardText:
        "محتاج نملأ بياناتك ونصيغ السيرة الذاتية باحترافية وتوافق مع ATS ونظبط تنسيقها لك؟ اطلب الخدمة عبر واتساب.",
      heroCardBtn: "اطلب الخدمة عبر واتساب",
      filterAll: "الكل",
      filterWord: "Word",
      filterPpt: "PowerPoint",
      searchPlaceholder: "ابحث باسم القالب أو التخصص (مثل: عربي، هندسة، حديث، طلاب)…",
      styleAll: "كل الأنماط",
      styleAts: "متوافق ATS",
      styleAr: "عربي جاهز",
      styleModern: "حديث",
      styleClassic: "كلاسيكي",
      styleAcademic: "أكاديمي / تخصصي",
      styleCreative: "إبداعي",
      styleMinimal: "بسيط",
      styleStudent: "طلابي / تدريب",
      showingCount: "عرض {shown} من {total} قالب",
      downloadBtn: "تحميل مباشر",
      previewBtn: "معاينة",
      zoomHint: "معاينة مكبّرة",
      emptyText: "لا توجد قوالب مطابقة لخيارات البحث أو التصفية الحالية.",
      waBannerTitle: "محتاج نملأ بياناتك ونصيغ السيرة الذاتية باحترافية وتوافق مع ATS ونظبط تنسيقها لك؟",
      waBannerSub: "اختر أي قالب يناسبك أو تواصل معنا مباشرة لنجهز لك سيرة ذاتية متكاملة (Word + PDF) متوافقة مع أنظمة التوظيف.",
      waBannerBtn: "اطلب الخدمة عبر واتساب",
      modalClose: "إغلاق المعاينة",
      modalPrev: "القالب السابق",
      modalNext: "القالب التالي",
      modalDownload: "تحميل القالب الآن ({ext})",
      modalFileLabel: "ملف التحميل:",
      modalWaText: "محتاج نملأ بياناتك ونصيغ السيرة الذاتية باحترافية وتوافق مع ATS ونظبط تنسيقها لك؟ اطلب الخدمة عبر واتساب",
      modalWaBtn: "اطلب تنفيذ هذا القالب عبر واتساب",
      toastDownloading: "بدأ تحميل القالب: {name}",
      waMsgGeneral:
        "السلام عليكم أستاذ كريم، تصفحت معرض قوالب السيرة الذاتية وأحتاج مساعدة في ملء بياناتي وصياغة سيرة ذاتية احترافية متوافقة مع ATS وتنسيقها.",
      waMsgTemplate:
        "السلام عليكم أستاذ كريم، اخترت قالب السيرة الذاتية ({title}) بصيغة ({format}) وأحتاج ملء بياناتي وصياغة السيرة الذاتية باحترافية وتوافق مع ATS وتنسيقها.",
      footerAbout:
        "خدمات التنسيق الأكاديمي، تصميم العروض التقديمية، وكتابة وتنسيق السير الذاتية المتوافقة مع أنظمة ATS.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkAts: "فحص جاهزية السيرة ATS",
      footerLinkForm: "نموذج بيانات السيرة الذاتية",
      footerLinkPdf: "أدوات PDF الجاهزة للطباعة",
      footerLinkBreaks: "استوديو فواصل الرسالة",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "جاهزون لمساعدتك في صياغة وتنسيق سيرتك الذاتية باحترافية.",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة."
    },
    en: {
      pageTitle: "CV Templates Gallery — Ready-to-Download Word & PowerPoint | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "38 ready-to-edit CV templates • Instant free download",
      heroTitle1: "CV Templates Gallery",
      heroTitle2: "Word & PowerPoint",
      heroLead:
        "Browse and directly download professionally formatted Word (.docx) and PowerPoint (.pptx) resume templates — including ATS-ready, Arabic, and international designs in modern, classic, academic, and creative styles.",
      statTotal: "Templates",
      statWord: "Word (.docx)",
      statPpt: "PowerPoint (.pptx)",
      heroCardTitle: "Need professional writing & ATS optimization?",
      heroCardText:
        "Want us to fill in your details, write an ATS-friendly resume, and polish the layout for you? Order the service on WhatsApp.",
      heroCardBtn: "Order via WhatsApp",
      filterAll: "All",
      filterWord: "Word",
      filterPpt: "PowerPoint",
      searchPlaceholder: "Search by template name or field (e.g., Arabic, Engineering, Modern)…",
      styleAll: "All styles",
      styleAts: "ATS-ready",
      styleAr: "Arabic ready",
      styleModern: "Modern",
      styleClassic: "Classic",
      styleAcademic: "Academic / Tech",
      styleCreative: "Creative",
      styleMinimal: "Minimal",
      styleStudent: "Student / Junior",
      showingCount: "Showing {shown} of {total} templates",
      downloadBtn: "Download",
      previewBtn: "Preview",
      zoomHint: "Full preview",
      emptyText: "No templates match the current search or filter.",
      waBannerTitle: "Want us to fill in your details, write an ATS-ready CV, and format it professionally?",
      waBannerSub: "Pick any template you like or message us directly to deliver a complete, job-ready Word + PDF resume.",
      waBannerBtn: "Order via WhatsApp",
      modalClose: "Close preview",
      modalPrev: "Previous template",
      modalNext: "Next template",
      modalDownload: "Download template ({ext})",
      modalFileLabel: "File:",
      modalWaText: "Want us to fill in your details, write an ATS-ready CV, and polish its formatting for you? Order via WhatsApp",
      modalWaBtn: "Order this template on WhatsApp",
      toastDownloading: "Downloading template: {name}",
      waMsgGeneral:
        "Hello Mr. Karim, I browsed the CV Templates Gallery and would like help writing and formatting an ATS-friendly CV.",
      waMsgTemplate:
        "Hello Mr. Karim, I selected the CV template ({title}) in ({format}) format and would like you to fill in my details and format it as an ATS-friendly resume.",
      footerAbout:
        "Academic thesis formatting, presentation design, and ATS-friendly resume writing & layout services.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkAts: "ATS resume checker",
      footerLinkForm: "CV information form",
      footerLinkPdf: "Print-ready PDF tools",
      footerLinkBreaks: "Thesis chapter-break studio",
      footerContactTitle: "Direct contact",
      footerContactText: "Ready to help you write and format your CV professionally.",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved."
    }
  };

  var templates = Array.isArray(window.CV_TEMPLATES_DATA) ? window.CV_TEMPLATES_DATA : [];
  var isStandalone = document.body && document.body.classList.contains("cvt-page");

  var state = {
    lang: "ar",
    format: "all",
    style: "all",
    query: "",
    filtered: templates.slice(),
    modalIndex: -1
  };

  var els = {};
  var toastTimer = null;

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] != null ? dict[key] : key;
  }

  function fill(str, params) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return params && params[k] != null ? params[k] : m;
    });
  }

  function fmtNum(val) {
    var s = String(val);
    if (state.lang !== "ar") return s;
    return s.replace(/[0-9]/g, function (d) {
      return "٠١٢٣٤٥٦٧٨٩".charAt(Number(d));
    });
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function waUrl(message) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(message);
  }

  function formatLabel(item) {
    return item.format === "ppt" ? "PowerPoint (.pptx)" : "Word (.docx)";
  }

  function itemTitle(item) {
    return state.lang === "en" ? item.titleEn : item.titleAr;
  }

  function itemDesc(item) {
    return state.lang === "en" ? item.descEn : item.descAr;
  }

  function itemStyle(item) {
    return state.lang === "en" ? item.styleEn : item.styleAr;
  }

  function itemLang(item) {
    return state.lang === "en" ? item.langEn : item.langAr;
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 3400);
  }

  function computeFiltered() {
    var q = state.query.trim().toLowerCase();
    state.filtered = templates.filter(function (item) {
      if (state.format !== "all" && item.format !== state.format) return false;
      if (state.style === "ar" && item.lang !== "ar") return false;
      if (state.style !== "all" && state.style !== "ar" && item.style !== state.style) return false;
      if (q) {
        var hay = [
          item.titleAr,
          item.titleEn,
          item.descAr,
          item.descEn,
          item.styleAr,
          item.styleEn,
          item.langAr,
          item.langEn,
          item.fileName,
          item.ext
        ]
          .join(" ")
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderCounts() {
    var total = templates.length;
    var wordCount = templates.filter(function (x) { return x.format === "word"; }).length;
    var pptCount = templates.filter(function (x) { return x.format === "ppt"; }).length;

    if (els.countAll) els.countAll.textContent = fmtNum(total);
    if (els.countWord) els.countWord.textContent = fmtNum(wordCount);
    if (els.countPpt) els.countPpt.textContent = fmtNum(pptCount);
    if (els.heroTotal) els.heroTotal.textContent = fmtNum(total);
    if (els.heroWord) els.heroWord.textContent = fmtNum(wordCount);
    if (els.heroPpt) els.heroPpt.textContent = fmtNum(pptCount);
  }

  function renderGrid() {
    if (!els.grid) return;
    computeFiltered();
    els.grid.innerHTML = "";

    if (els.resultCount) {
      els.resultCount.textContent = fill(t("showingCount"), {
        shown: fmtNum(state.filtered.length),
        total: fmtNum(templates.length)
      });
    }

    if (els.empty) {
      els.empty.hidden = state.filtered.length > 0;
    }

    state.filtered.forEach(function (item, idx) {
      var title = itemTitle(item);
      var desc = itemDesc(item);
      var fmtShort = item.format === "ppt" ? "PowerPoint" : "Word";
      var fmtClass = item.format === "ppt" ? "cvt-format-badge--ppt" : "cvt-format-badge--word";
      var langClass = item.lang === "ar" ? "cvt-lang-badge cvt-lang-badge--ar" : "cvt-lang-badge";

      var card = document.createElement("article");
      card.className = "cvt-card";
      card.dataset.id = item.id;

      card.innerHTML =
        '<button type="button" class="cvt-card-media" data-cvt-preview="' + idx + '" ' +
        'aria-label="' + escapeHtml(t("previewBtn") + " — " + title) + '" ' +
        'data-umami-event="CV_Template_Preview" ' +
        'data-umami-event-template="' + escapeHtml(item.id) + '" ' +
        'data-umami-event-format="' + escapeHtml(fmtShort) + '">' +
        '<img src="' + escapeHtml(item.preview) + '" alt="' + escapeHtml(title) + '" loading="lazy" decoding="async" />' +
        '<span class="cvt-format-badge ' + fmtClass + '">' + escapeHtml(fmtShort + " • " + item.ext) + "</span>" +
        '<span class="' + langClass + '">' + escapeHtml(itemLang(item)) + "</span>" +
        '<span class="cvt-zoom-pill" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>' +
        "<span>" + escapeHtml(t("zoomHint")) + "</span>" +
        "</span>" +
        "</button>" +
        '<div class="cvt-card-body">' +
        '<div class="cvt-meta-row">' +
        '<span class="cvt-style-pill">' + escapeHtml(itemStyle(item)) + "</span>" +
        '<span class="cvt-size" dir="ltr">' + escapeHtml(item.sizeKB + " KB") + "</span>" +
        "</div>" +
        '<h3 class="cvt-card-title">' + escapeHtml(title) + "</h3>" +
        '<p class="cvt-card-desc">' + escapeHtml(desc) + "</p>" +
        '<div class="cvt-card-actions">' +
        '<a class="cvt-dl-btn" href="' + escapeHtml(item.file) + '" download="' + escapeHtml(item.fileName) + '" ' +
        'data-cvt-dl="' + escapeHtml(item.id) + '" ' +
        'data-umami-event="CV_Template_Download" ' +
        'data-umami-event-template="' + escapeHtml(item.id) + '" ' +
        'data-umami-event-format="' + escapeHtml(fmtShort) + '">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' +
        "<span>" + escapeHtml(t("downloadBtn")) + "</span>" +
        "</a>" +
        '<button type="button" class="cvt-preview-btn" data-cvt-preview="' + idx + '" ' +
        'data-umami-event="CV_Template_Preview" ' +
        'data-umami-event-template="' + escapeHtml(item.id) + '" ' +
        'data-umami-event-format="' + escapeHtml(fmtShort) + '">' +
        escapeHtml(t("previewBtn")) +
        "</button>" +
        "</div>" +
        "</div>";

      els.grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     نافذة المعاينة المكبّرة (Lightbox Modal)
     ------------------------------------------------------------------------ */
  function renderModal() {
    if (!els.modal || state.modalIndex < 0 || state.modalIndex >= state.filtered.length) return;
    var item = state.filtered[state.modalIndex];
    var title = itemTitle(item);
    var fmtShort = item.format === "ppt" ? "PowerPoint" : "Word";

    els.modalImg.src = item.preview;
    els.modalImg.alt = title;
    els.modalTitle.textContent = title;
    els.modalDesc.textContent = itemDesc(item);

    els.modalFmt.textContent = fmtShort + " • " + item.ext;
    els.modalFmt.className = "cvt-modal-pill " + (item.format === "ppt" ? "cvt-modal-pill--ppt" : "cvt-modal-pill--word");
    els.modalLang.textContent = itemLang(item);
    els.modalStyle.textContent = itemStyle(item);
    els.modalFile.textContent = t("modalFileLabel") + " " + item.fileName + " (" + item.sizeKB + " KB)";

    els.modalDl.href = item.file;
    els.modalDl.setAttribute("download", item.fileName);
    els.modalDl.dataset.cvtDl = item.id;
    els.modalDl.setAttribute("data-umami-event", "CV_Template_Download");
    els.modalDl.setAttribute("data-umami-event-template", item.id);
    els.modalDl.setAttribute("data-umami-event-format", fmtShort);
    els.modalDl.setAttribute("data-umami-event-location", "modal");
    els.modalDlText.textContent = fill(t("modalDownload"), { ext: item.ext });

    var msg = fill(t("waMsgTemplate"), {
      title: title,
      format: formatLabel(item)
    });
    els.modalWa.href = waUrl(msg);
    els.modalWa.setAttribute("data-umami-event", "CV_WhatsApp_Click");
    els.modalWa.setAttribute("data-umami-event-template", item.id);
    els.modalWa.setAttribute("data-umami-event-format", fmtShort);
    els.modalWa.setAttribute("data-umami-event-location", "modal");

    var multi = state.filtered.length > 1;
    els.modalPrev.hidden = !multi;
    els.modalNext.hidden = !multi;
  }

  function openModal(index) {
    if (!els.modal || !state.filtered.length) return;
    state.modalIndex = Math.max(0, Math.min(index, state.filtered.length - 1));
    renderModal();
    els.modal.hidden = false;
    document.body.classList.add("modal-open");
    if (els.modalClose) els.modalClose.focus();
  }

  function closeModal() {
    if (!els.modal) return;
    els.modal.hidden = true;
    state.modalIndex = -1;
    document.body.classList.remove("modal-open");
  }

  function stepModal(delta) {
    if (state.modalIndex < 0 || state.filtered.length < 2) return;
    state.modalIndex = (state.modalIndex + delta + state.filtered.length) % state.filtered.length;
    renderModal();
  }

  /* ------------------------------------------------------------------------
     تطبيق النصوص واللغة (للصفحة المستقلة)
     ------------------------------------------------------------------------ */
  function applyTexts() {
    if (isStandalone) {
      document.documentElement.lang = state.lang;
      document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
      document.title = t("pageTitle");

      Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-i18n]"), function (node) {
        var key = node.getAttribute("data-cvt-i18n");
        var val = t(key);
        if (val != null) node.textContent = val;
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-placeholder]"), function (node) {
        var key = node.getAttribute("data-cvt-placeholder");
        var val = t(key);
        if (val != null) node.setAttribute("placeholder", val);
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-aria]"), function (node) {
        var key = node.getAttribute("data-cvt-aria");
        var val = t(key);
        if (val != null) node.setAttribute("aria-label", val);
      });

      if (els.langToggleLabel) {
        els.langToggleLabel.textContent = state.lang === "ar" ? "English" : "العربية";
      }
      if (els.langToggle) {
        els.langToggle.setAttribute(
          "aria-label",
          state.lang === "ar" ? "Switch to English" : "التبديل إلى العربية"
        );
      }
      if (els.year) els.year.textContent = fmtNum(2026);
    }

    /* روابط واتساب العامة داخل المعرض */
    Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-wa-general]"), function (a) {
      a.href = waUrl(t("waMsgGeneral"));
    });

    renderCounts();
    renderGrid();
    if (state.modalIndex >= 0) renderModal();
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    try {
      window.localStorage.setItem(LANG_KEY, state.lang);
    } catch (e) { /* تجاهل */ }
    applyTexts();
  }

  function cacheEls() {
    els.grid = document.getElementById("cvtGrid");
    els.empty = document.getElementById("cvtEmpty");
    els.search = document.getElementById("cvtSearch");
    els.resultCount = document.getElementById("cvtResultCount");
    els.countAll = document.getElementById("cvtCountAll");
    els.countWord = document.getElementById("cvtCountWord");
    els.countPpt = document.getElementById("cvtCountPpt");
    els.heroTotal = document.getElementById("cvtHeroTotal");
    els.heroWord = document.getElementById("cvtHeroWord");
    els.heroPpt = document.getElementById("cvtHeroPpt");
    els.langToggle = document.getElementById("cvtLangToggle");
    els.langToggleLabel = document.getElementById("cvtLangToggleLabel");
    els.year = document.getElementById("cvtYear");
    els.toast = document.getElementById("cvtToast");

    els.modal = document.getElementById("cvtModal");
    els.modalBackdrop = document.getElementById("cvtModalBackdrop");
    els.modalClose = document.getElementById("cvtModalClose");
    els.modalPrev = document.getElementById("cvtModalPrev");
    els.modalNext = document.getElementById("cvtModalNext");
    els.modalImg = document.getElementById("cvtModalImg");
    els.modalFmt = document.getElementById("cvtModalFmt");
    els.modalLang = document.getElementById("cvtModalLang");
    els.modalStyle = document.getElementById("cvtModalStyle");
    els.modalTitle = document.getElementById("cvtModalTitle");
    els.modalDesc = document.getElementById("cvtModalDesc");
    els.modalFile = document.getElementById("cvtModalFile");
    els.modalDl = document.getElementById("cvtModalDl");
    els.modalDlText = document.getElementById("cvtModalDlText");
    els.modalWa = document.getElementById("cvtModalWa");
  }

  function bindEvents() {
    /* تصفية الصيغة (الكل / Word / PowerPoint) */
    Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-format]"), function (btn) {
      btn.addEventListener("click", function () {
        state.format = btn.dataset.cvtFormat || "all";
        Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-format]"), function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderGrid();
      });
    });

    /* تصفية النمط / اللغة */
    Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-style]"), function (chip) {
      chip.addEventListener("click", function () {
        state.style = chip.dataset.cvtStyle || "all";
        Array.prototype.forEach.call(document.querySelectorAll("[data-cvt-style]"), function (c) {
          var active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderGrid();
      });
    });

    /* البحث الفوري */
    if (els.search) {
      els.search.addEventListener("input", function () {
        state.query = els.search.value || "";
        renderGrid();
      });
    }

    /* فتح المعاينة وإشعار التحميل */
    if (els.grid) {
      els.grid.addEventListener("click", function (event) {
        var dlLink = event.target.closest("[data-cvt-dl]");
        if (dlLink) {
          var dlId = dlLink.dataset.cvtDl;
          var found = templates.filter(function (x) { return x.id === dlId; })[0];
          if (found) showToast(fill(t("toastDownloading"), { name: itemTitle(found) }));
          return;
        }
        var prevBtn = event.target.closest("[data-cvt-preview]");
        if (prevBtn) {
          openModal(Number(prevBtn.dataset.cvtPreview));
        }
      });
    }

    if (els.modal) {
      els.modalClose.addEventListener("click", closeModal);
      els.modalBackdrop.addEventListener("click", closeModal);
      els.modalPrev.addEventListener("click", function () { stepModal(-1); });
      els.modalNext.addEventListener("click", function () { stepModal(1); });
      els.modalDl.addEventListener("click", function () {
        if (state.modalIndex >= 0 && state.filtered[state.modalIndex]) {
          showToast(fill(t("toastDownloading"), { name: itemTitle(state.filtered[state.modalIndex]) }));
        }
      });

      document.addEventListener("keydown", function (event) {
        if (els.modal.hidden) return;
        if (event.key === "Escape") closeModal();
        else if (event.key === "ArrowLeft") stepModal(state.lang === "ar" ? 1 : -1);
        else if (event.key === "ArrowRight") stepModal(state.lang === "ar" ? -1 : 1);
      });
    }

    if (isStandalone && els.langToggle) {
      els.langToggle.addEventListener("click", function () {
        setLang(state.lang === "ar" ? "en" : "ar");
      });
    }

    /* زر فتح خانة CV داخل index.html من البطاقة التشويقية */
    var openAtsBtn = document.getElementById("cvtOpenAtsTab");
    if (openAtsBtn) {
      openAtsBtn.addEventListener("click", function () {
        var atsTab = document.querySelector('.filter-btn[data-filter="ats"]');
        if (atsTab) {
          atsTab.click();
          var portfolio = document.getElementById("portfolio");
          if (portfolio) portfolio.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }

  function init() {
    cacheEls();
    if (!els.grid) return;

    if (isStandalone) {
      try {
        if (window.localStorage.getItem(LANG_KEY) === "en") state.lang = "en";
      } catch (e) { /* تجاهل */ }
    }

    bindEvents();
    applyTexts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
