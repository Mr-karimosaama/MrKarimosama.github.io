/**
 * ============================================================================
 * إعدادات الموقع وروابط الواتساب
 * ============================================================================
 */
const WHATSAPP_NUMBER = "201158430402";

/**
 * ============================================================================
 * آراء العملاء
 * أضف الآراء الحقيقية هنا فقط (بعد موافقة العميل)، وسيتم عرضها تلقائياً
 * بدل رسالة «هذه المساحة مخصصة لآراء العملاء».
 *
 * مثال:
 * { name: "أحمد محمد", role: "تنسيق رسالة ماجستير", text: "التنسيق كان دقيق جداً والتسليم في الموعد.", rating: 5 },
 * ============================================================================
 */
const TESTIMONIALS = [
  // أضف الآراء الحقيقية هنا...
];

// منع المتصفح من استعادة آخر موضع تمرير عند إعادة فتح/تحديث الموقع
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

/**
 * حماية إضافية من تضمين الموقع داخل إطار (Clickjacking).
 * GitHub Pages لا يسمح بتعيين هيدر X-Frame-Options أو frame-ancestors،
 * لذا نكسر الإطار إذا كان الموقع مضمّناً من نطاق مختلف.
 * (تُترك المعاينة المحلية داخل نفس النطاق تعمل بشكل طبيعي.)
 */
(function preventClickjacking() {
  if (window.top === window.self) return;

  const protocol = window.location.protocol;
  if (protocol !== "https:" && protocol !== "http:") return;

  try {
    if (window.top.location.origin !== window.location.origin) {
      window.top.location.replace(window.location.href);
    }
  } catch (error) {
    // الوصول إلى الـ top ممنوع لأنه من نطاق آخر → نكسر الإطار.
    try {
      window.top.location.replace(window.location.href);
    } catch (ignored) {
      // المتصفح منع إعادة التوجيه؛ لا يوجد إجراء إضافي متاح.
    }
  }
})();

/**
 * إنشاء رابط واتساب مشفر بشكل صحيح للنصوص العربية
 */
function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  resetInitialScroll();
  initWhatsAppLinks();
  initPlatformOverview();
  initNavbar();
  initSmoothScroll();
  initScrollReveal();
  initPortfolioAndLightbox();
  initBeforeAfterSlider();
  initFooterYear();
  initTestimonials();
  initCvModal();
  initDesignSheetModal();
});

/* ============================================================================
   1.4 ضبط بداية الصفحة (فتح الموقع من الأعلى دائماً)
   ============================================================================ */
function resetInitialScroll() {
  // منع المتصفح من استعادة آخر موضع تمرير
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  // إزالة أي #hash قديم كان بيخلي المتصفح يقفز لقسم معيّن عند الفتح
  if (window.location.hash) {
    try {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (error) {
      /* بعض المتصفحات تمنع تعديل التاريخ عند الفتح من الملفات المحلية */
    }
  }

  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}

/* ============================================================================
   1.5 التمرير السلس بين أقسام الصفحة (Smooth Scrolling)
   ============================================================================ */
function initSmoothScroll() {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href === "#") return;

    link.addEventListener("click", (event) => {
      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      const navbar = document.getElementById("navbar");
      const offset = (navbar ? navbar.offsetHeight : 0) + 12;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      // إغلاق قائمة الموبايل بعد اختيار القسم
      const navLinks = document.getElementById("navLinks");
      const navToggle = document.getElementById("navToggle");
      if (navLinks && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle?.classList.remove("open");
        navToggle?.setAttribute("aria-expanded", "false");
      }
    });
  });
}

/* ============================================================================
   1.6 ظهور تدريجي للعناوين والكروت أثناء التمرير (IntersectionObserver)
   ============================================================================ */
function initScrollReveal() {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const groups = [
    ".section-header",
    ".po-card",
    ".po-privacy-banner",
    ".service-card",
    ".portfolio-card",
    ".testimonial-card",
    ".before-after-block",
  ];

  const targets = [];

  groups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      if (element.classList.contains("reveal")) return;

      element.classList.add("reveal");
      element.style.setProperty(
        "--reveal-delay",
        `${(index % 3) * 70}ms`
      );
      targets.push(element);
    });
  });

  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -48px 0px",
    }
  );

  targets.forEach((element) => observer.observe(element));

  // إظهار ما هو ظاهر بالفعل (فوق الطية) دون انتظار أول تقاطع،
  // حتى لا يبقى المحتوى مخفيًا لو تأخر IntersectionObserver.
  const revealIfInView = () => {
    targets.forEach((element) => {
      if (element.classList.contains("is-visible")) return;
      const rect = element.getBoundingClientRect();
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < viewportHeight - 48 && rect.bottom > 0) {
        element.classList.add("is-visible");
        observer.unobserve(element);
      }
    });
  };

  revealIfInView();
  window.addEventListener("load", revealIfInView, { once: true });

  // شبكة أمان أخيرة: لا نترك أي عنصر مخفيًا بعد فترة معقولة.
  window.setTimeout(() => {
    targets.forEach((element) => {
      if (element.classList.contains("is-visible")) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < (window.innerHeight || 0)) {
        element.classList.add("is-visible");
        observer.unobserve(element);
      }
    });
  }, 2500);
}

/* ============================================================================
   1. ربط جميع أزرار الواتساب وطلبات قوالب الباوربوينت
   ============================================================================ */
function initWhatsAppLinks() {
  // الروابط العامة التي تحتوي على رسالة جاهزة
  document.querySelectorAll("[data-wa-message]").forEach((link) => {
    const msg = link.getAttribute("data-wa-message");
    if (msg) {
      link.setAttribute("href", buildWhatsAppUrl(msg));
    }
  });

  // أزرار "اطلب هذا القالب" الخاصة بقوالب الباوربوينت
  document.querySelectorAll("[data-wa-template]").forEach((link) => {
    const templateName = link.getAttribute("data-wa-template");
    if (templateName) {
      const msg = `السلام عليكم، أرغب في طلب قالب الباوربوينت: "${templateName}". يرجى تزويدي بالتفاصيل والخطوات.`;
      link.setAttribute("href", buildWhatsAppUrl(msg));
    }
  });
}

/* ============================================================================
   2. شريط التنقل الثابت وقائمة الموبايل
   ============================================================================ */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const links = Array.from(document.querySelectorAll(".nav-link"));

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // إغلاق القائمة تلقائياً عند اختيار أي رابط في الموبايل
    navLinks.querySelectorAll("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // تأثير الظل عند التمرير وتفعيل الرابط النشط
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 24);
    }

    const scrollPos = window.scrollY + 130;
    let currentId = sections[0]?.id || "";

    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }

    links.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isMatch);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ============================================================================
   3. فلترة معرض الأعمال + نافذة العرض المكبر (Lightbox Modal)
   ============================================================================ */
function initPortfolioAndLightbox() {
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll(".portfolio-card"));
  const emptyStates = Array.from(document.querySelectorAll(".portfolio-empty-state"));

  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxCategory = document.getElementById("lightboxCategory");
  const lightboxCta = document.getElementById("lightboxCta");
  const lightboxStage = document.getElementById("lightboxStage");
  const lightboxPages = document.getElementById("lightboxPages");
  const lightboxPagesDots = document.getElementById("lightboxPagesDots");
  const lightboxPagesHint = document.getElementById("lightboxPagesHint");

  let activeCards = [...cards];
  let currentIndex = 0;
  let lastFocusedEl = null;
  let galleryMode = false;
  let galleryCount = 0;
  let galleryIndex = 0;
  let galleryLabels = [];
  let galleryFadeTimer = null;

  // الفلترة التفاعلية
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });

      cards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !shouldShow);
      });

      activeCards = cards.filter((card) => !card.classList.contains("is-hidden"));

      const grid = document.getElementById("portfolioGrid");
      const cvEmbed = document.getElementById("cvGalleryEmbed");
      const cvTeaser = document.getElementById("cvPortfolioTeaser");
      const isCvTab = filter === "ats";

      if (grid) {
        grid.classList.toggle("is-hidden", isCvTab);
        grid.classList.toggle("is-single-result", !isCvTab && activeCards.length === 1);
      }
      if (cvEmbed) {
        cvEmbed.hidden = !isCvTab;
      }
      if (cvTeaser) {
        cvTeaser.hidden = filter !== "all";
      }

      // إظهار بطاقة طلب العينات عند عدم وجود نماذج منشورة في التصنيف المختار
      emptyStates.forEach((panel) => {
        const targetFilter = panel.getAttribute("data-empty-for");
        const showEmpty = !isCvTab && activeCards.length === 0 && targetFilter === filter;
        panel.classList.toggle("is-hidden", !showEmpty);
      });
    });
  });

  // إظهار/إخفاء أسهم التنقل حسب نوع العرض (أعمال متعددة أو صفحات نموذج واحد)
  function updateLightboxNav() {
    const showNav = galleryMode ? galleryCount > 1 : activeCards.length > 1;

    if (lightboxPrev) {
      lightboxPrev.style.display = showNav ? "inline-flex" : "none";
      lightboxPrev.setAttribute("aria-label", galleryMode ? "الصفحة السابقة" : "العمل السابق");
    }
    if (lightboxNext) {
      lightboxNext.style.display = showNav ? "inline-flex" : "none";
      lightboxNext.setAttribute("aria-label", galleryMode ? "الصفحة التالية" : "العمل التالي");
    }
  }

  function updateGalleryDots() {
    if (!lightboxPagesDots) return;
    Array.from(lightboxPagesDots.children).forEach((dot, index) => {
      const isActive = index === galleryIndex;
      dot.classList.toggle("active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });
  }

  function goToGalleryPage(index) {
    if (!galleryMode || !lightboxPages) return;
    galleryIndex = Math.max(0, Math.min(index, galleryCount - 1));
    updateGalleryDots();
    // الصفحات مرتبة من اليمين لليسار (الوش يميناً ثم الضهر)
    lightboxPages.scrollTo({
      left: -galleryIndex * lightboxPages.clientWidth,
      behavior: "smooth",
    });
  }

  function stepGallery(delta) {
    if (!galleryMode) return;
    goToGalleryPage((galleryIndex + delta + galleryCount) % galleryCount);
  }

  // تجهيز نموذج متعدد الصفحات (الوش / الضهر) داخل النافذة المكبرة
  function setupLightboxGallery(card, title) {
    const rawSources = (card.getAttribute("data-gallery") || "").trim();
    const sources = rawSources
      ? rawSources.split("|").map((src) => src.trim()).filter(Boolean)
      : [];

    galleryLabels = (card.getAttribute("data-gallery-labels") || "")
      .split("|")
      .map((label) => label.trim());

    galleryMode = sources.length > 1;
    galleryCount = sources.length;
    galleryIndex = 0;

    if (!galleryMode) {
      lightboxStage?.classList.remove("has-pages");
      if (lightboxPages) {
        lightboxPages.hidden = true;
        lightboxPages.innerHTML = "";
      }
      if (lightboxPagesDots) {
        lightboxPagesDots.hidden = true;
        lightboxPagesDots.innerHTML = "";
      }
      if (lightboxPagesHint) {
        lightboxPagesHint.hidden = true;
        lightboxPagesHint.classList.remove("is-faded");
      }
      return;
    }

    lightboxStage?.classList.add("has-pages");

    if (lightboxPages) {
      lightboxPages.innerHTML = "";
      sources.forEach((src, index) => {
        const page = document.createElement("div");
        page.className = "lightbox-page";

        const img = document.createElement("img");
        img.src = src;
        img.alt = `${title || "نموذج العمل"} — ${galleryLabels[index] || `صفحة ${index + 1}`}`;
        img.loading = index === 0 ? "eager" : "lazy";
        page.appendChild(img);

        if (galleryLabels[index]) {
          const label = document.createElement("span");
          label.className = "lightbox-page-label";
          label.textContent = galleryLabels[index];
          page.appendChild(label);
        }

        lightboxPages.appendChild(page);
      });
      lightboxPages.hidden = false;
      lightboxPages.scrollLeft = 0;
    }

    if (lightboxPagesDots) {
      lightboxPagesDots.innerHTML = "";
      sources.forEach((_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", galleryLabels[index] || `الصفحة ${index + 1}`);
        dot.addEventListener("click", () => goToGalleryPage(index));
        lightboxPagesDots.appendChild(dot);
      });
      lightboxPagesDots.hidden = false;
    }

    updateGalleryDots();

    if (lightboxPagesHint) {
      lightboxPagesHint.hidden = false;
      lightboxPagesHint.classList.remove("is-faded");
      clearTimeout(galleryFadeTimer);
      galleryFadeTimer = setTimeout(() => {
        lightboxPagesHint.classList.add("is-faded");
      }, 4500);
    }
  }

  // تحديث محتوى نافذة المعاينة
  function renderLightboxItem(index) {
    if (!activeCards.length) return;
    currentIndex = (index + activeCards.length) % activeCards.length;

    const card = activeCards[currentIndex];
    const img = card.querySelector("img");
    const title = card.querySelector(".card-title")?.textContent?.trim() || "";
    const desc = card.querySelector(".card-desc")?.textContent?.trim() || "";
    const badge = card.querySelector(".card-badge")?.textContent?.trim() || "";
    const actionLink = card.querySelector(".card-actions a");

    setupLightboxGallery(card, title);

    if (lightboxImg && img) {
      if (galleryMode) {
        lightboxImg.removeAttribute("src");
      } else {
        lightboxImg.src = img.getAttribute("src") || "";
        lightboxImg.alt = img.getAttribute("alt") || title;
      }
    }
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxDesc) lightboxDesc.textContent = desc;
    if (lightboxCategory) lightboxCategory.textContent = badge;

    if (lightboxCta && actionLink) {
      lightboxCta.setAttribute("href", actionLink.getAttribute("href") || `https://wa.me/${WHATSAPP_NUMBER}`);
      lightboxCta.textContent = actionLink.textContent.trim();
      const evt = actionLink.getAttribute("data-umami-event");
      if (evt) lightboxCta.setAttribute("data-umami-event", evt);
      const loc = actionLink.getAttribute("data-umami-event-location");
      if (loc) lightboxCta.setAttribute("data-umami-event-location", `lightbox_${loc}`);
    }

    updateLightboxNav();
  }

  // مزامنة النقاط مع السحب الأفقي (لمس/تراك باد)
  lightboxPages?.addEventListener(
    "scroll",
    () => {
      if (!galleryMode || !lightboxPages || !lightboxPages.clientWidth) return;
      const index = Math.round(Math.abs(lightboxPages.scrollLeft) / lightboxPages.clientWidth);
      if (index !== galleryIndex) {
        galleryIndex = Math.max(0, Math.min(index, galleryCount - 1));
        updateGalleryDots();
      }
    },
    { passive: true }
  );

  function openLightbox(card, { single = false } = {}) {
    if (!lightbox) return;

    if (single) {
      // معاينة نموذج واحد مباشرة (مثل نموذج المحتوى الإعلاني من بطاقة الخدمة)
      activeCards = [card];
      currentIndex = 0;
    } else {
      // المعرض العادي: التنقل بين البطاقات الظاهرة فقط
      activeCards = cards.filter((c) => !c.classList.contains("is-hidden"));
      const idx = activeCards.indexOf(card);
      if (idx === -1) return;
      currentIndex = idx;
    }

    lastFocusedEl = document.activeElement;
    renderLightboxItem(currentIndex);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    clearTimeout(galleryFadeTimer);
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  cards.forEach((card) => {
    const trigger = card.querySelector("[data-lightbox-trigger]");
    if (trigger) {
      trigger.addEventListener("click", () => openLightbox(card));
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(card);
        }
      });
    }

    const secondaryBtn = card.querySelector("[data-lightbox-open-card], [data-lightbox-open-first]");
    if (secondaryBtn) {
      secondaryBtn.addEventListener("click", () => openLightbox(card));
    }
  });

  // بطاقة خدمة تفتح معاينة نموذجها داخل النافذة المكبرة (من غير عرض الصورة على الكارت)
  document.querySelectorAll("[data-preview-category]").forEach((trigger) => {
    const category = trigger.getAttribute("data-preview-category");
    const previewCard = cards.find(
      (card) => card.getAttribute("data-category") === category
    );
    if (!previewCard) return;

    // لا تفتح المعاينة عند النقر على رابط داخلي (مثل «املأ ورقة البيانات»)
    const isInteractive = (target) =>
      !!(target && target.closest && target.closest("a[href], button, input, select, textarea, label"));

    const openPreview = (event) => {
      if (isInteractive(event && event.target)) return;
      openLightbox(previewCard, { single: true });
    };
    trigger.addEventListener("click", openPreview);
    trigger.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (isInteractive(event.target)) return;
      event.preventDefault();
      openPreview(event);
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxBackdrop?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => {
    if (galleryMode) stepGallery(-1);
    else renderLightboxItem(currentIndex - 1);
  });
  lightboxNext?.addEventListener("click", () => {
    if (galleryMode) stepGallery(1);
    else renderLightboxItem(currentIndex + 1);
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (galleryMode) {
      if (e.key === "ArrowRight") stepGallery(-1);
      if (e.key === "ArrowLeft") stepGallery(1);
    } else {
      if (e.key === "ArrowRight") renderLightboxItem(currentIndex - 1);
      if (e.key === "ArrowLeft") renderLightboxItem(currentIndex + 1);
    }
  });
}

/* ============================================================================
   4. ميزة المقارنة التفاعلية "قبل وبعد" (Before & After Slider)
   ============================================================================ */
function initBeforeAfterSlider() {
  const slider = document.getElementById("baSlider");
  const rangeInput = document.getElementById("baRange");

  if (!slider || !rangeInput) return;

  function setPosition(percent) {
    const clamped = Math.min(100, Math.max(0, Number(percent)));
    slider.style.setProperty("--ba-pos", `${clamped}%`);
    rangeInput.value = String(Math.round(clamped));
  }

  // استجابة فورية لتحريك شريط المدى (المتصفح + الكيبورد + اللمس)
  rangeInput.addEventListener("input", (e) => {
    setPosition(e.target.value);
  });

  // دعم السحب المباشر السلس بالماوس أو اللمس على كامل مساحة الصورة
  let isDragging = false;

  function updateFromClientX(clientX) {
    const rect = slider.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(pct);
  }

  slider.addEventListener("pointerdown", (e) => {
    isDragging = true;
    updateFromClientX(e.clientX);
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  setPosition(50);
}

/* ============================================================================
   5. تحديث سنة حقوق النشر تلقائياً
   ============================================================================ */
function initFooterYear() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ============================================================================
   7. عرض آراء العملاء الحقيقية (عند إضافتها في TESTIMONIALS)
   ============================================================================ */
function initTestimonials() {
  const grid = document.getElementById("testimonialsGrid");
  const emptyState = document.getElementById("testimonialsEmpty");
  if (!grid) return;

  const reviews = TESTIMONIALS.filter((item) => {
    return item && typeof item.text === "string" && item.text.trim().length > 0;
  });

  if (reviews.length === 0) {
    grid.hidden = true;
    if (emptyState) emptyState.hidden = false;
    return;
  }

  grid.textContent = "";
  if (emptyState) emptyState.hidden = true;

  reviews.forEach((item) => {
    const card = document.createElement("article");
    card.className = "testimonial-card";

    const rating = Math.min(5, Math.max(1, parseInt(item.rating, 10) || 5));
    const stars = document.createElement("div");
    stars.className = "testimonial-stars";
    stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", "تقييم " + rating + " من 5");
    card.appendChild(stars);

    const text = document.createElement("p");
    text.className = "testimonial-text";
    text.textContent = "«" + item.text.trim() + "»";
    card.appendChild(text);

    const author = document.createElement("div");
    author.className = "testimonial-author";

    const name = (item.name || "عميل").trim();
    const avatar = document.createElement("span");
    avatar.className = "testimonial-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = name.charAt(0);
    author.appendChild(avatar);

    const authorText = document.createElement("span");
    const nameEl = document.createElement("span");
    nameEl.className = "testimonial-name";
    nameEl.textContent = name;
    authorText.appendChild(nameEl);

    if (item.role && String(item.role).trim()) {
      const roleEl = document.createElement("span");
      roleEl.className = "testimonial-role";
      roleEl.textContent = String(item.role).trim();
      authorText.appendChild(roleEl);
    }

    author.appendChild(authorText);
    card.appendChild(author);
    grid.appendChild(card);
  });

  grid.hidden = false;
}

/* ============================================================================
   8. نافذة نموذج بيانات السيرة الذاتية (CV Form Modal)
   ============================================================================ */
function initCvModal() {
  const modal = document.getElementById("cvModal");
  if (!modal) return;

  const frame = document.getElementById("cvModalFrame");
  const openers = Array.from(document.querySelectorAll("[data-cv-modal]"));
  if (openers.length === 0) return;

  const closers = Array.from(modal.querySelectorAll("[data-cv-modal-close]"));
  const background = Array.from(
    document.querySelectorAll("body > header, body > main, body > footer, .floating-wa")
  );

  let lastFocus = null;
  let frameLoaded = false;

  const openModal = (event) => {
    event.preventDefault();
    lastFocus = event.currentTarget || document.activeElement;

    if (frame && !frameLoaded) {
      frame.src = frame.getAttribute("data-src") || "cv-form.html?embed=1";
      frameLoaded = true;
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("cv-modal-open");
    document.body.classList.add("cv-modal-open");
    background.forEach((element) => element.setAttribute("inert", ""));

    const closeButton = modal.querySelector(".cv-modal-close");
    const focusClose = () => {
      if (closeButton && !modal.contains(document.activeElement)) {
        closeButton.focus({ preventScroll: true });
      }
    };

    if (closeButton) {
      window.setTimeout(focusClose, 40);
      window.setTimeout(focusClose, 420);
    }
  };

  const closeModal = () => {
    if (!modal.classList.contains("is-open")) return;

    modal.classList.remove("is-open");
    document.documentElement.classList.remove("cv-modal-open");
    document.body.classList.remove("cv-modal-open");
    background.forEach((element) => element.removeAttribute("inert"));

    if (lastFocus && document.contains(lastFocus)) {
      lastFocus.focus();
    }

    modal.setAttribute("aria-hidden", "true");
  };

  openers.forEach((opener) => opener.addEventListener("click", openModal));
  closers.forEach((closer) => closer.addEventListener("click", closeModal));

  modal.addEventListener("click", (event) => {
    if (
      event.target === modal ||
      event.target.classList.contains("cv-modal-backdrop")
    ) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
}

/* ============================================================================
   8.1 نافذة ورقة بيانات خدمات التصميم (Design Sheet Modal)
   - تفتح أي رابط يشير إلى design-form.html داخل نافذة منبثقة في نفس الصفحة
   - الورقة نفسها محمّلة داخل إطار (?embed=1) مع اختيار الخدمة المطلوبة
   ============================================================================ */
function initDesignSheetModal() {
  const modal = document.getElementById("designSheetModal");
  if (!modal) return;

  const frame = document.getElementById("designSheetFrame");
  const externalLink = document.getElementById("designSheetExternalLink");
  const closers = Array.from(modal.querySelectorAll("[data-df-modal-close]"));
  const background = Array.from(
    document.querySelectorAll("body > header, body > main, body > footer, .floating-wa")
  );
  const services = ["all", "portfolio", "ads", "brochure", "flipchart"];

  let lastFocus = null;

  const normalize = (value) => (services.includes(value) ? value : "all");

  const sheetHref = (service) =>
    service === "all" ? "design-form.html" : `design-form.html?service=${service}`;

  const openModal = (service, opener) => {
    const svc = normalize(service);

    if (frame) {
      frame.src = `design-form.html?embed=1&service=${svc}`;
    }
    if (externalLink) externalLink.href = sheetHref(svc);

    lastFocus = opener || document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("cv-modal-open");
    document.body.classList.add("cv-modal-open");
    background.forEach((element) => element.setAttribute("inert", ""));

    const closeButton = modal.querySelector(".cv-modal-close");
    const focusClose = () => {
      if (closeButton && !modal.contains(document.activeElement)) {
        closeButton.focus({ preventScroll: true });
      }
    };

    if (closeButton) {
      window.setTimeout(focusClose, 40);
      window.setTimeout(focusClose, 420);
    }
  };

  const closeModal = () => {
    if (!modal.classList.contains("is-open")) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("cv-modal-open");
    document.body.classList.remove("cv-modal-open");
    background.forEach((element) => element.removeAttribute("inert"));

    if (lastFocus && document.contains(lastFocus)) {
      lastFocus.focus();
    }
  };

  closers.forEach((closer) => closer.addEventListener("click", closeModal));

  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.classList.contains("cv-modal-backdrop")) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });

  // أي رابط إلى ورقة البيانات يفتح النافذة (مع احترام الفتح في تبويب جديد)
  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const target = event.target;
    const link = target && target.closest ? target.closest("a[href]") : null;
    if (!link || modal.contains(link)) return;

    let url;
    try {
      url = new URL(link.getAttribute("href"), window.location.href);
    } catch (error) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (!/(^|\/)design-form\.html$/.test(url.pathname)) return;

    event.preventDefault();

    // إذا كانت الورقة تُفتح من داخل نافذة معاينة الأعمال، نغلق المعاينة أولاً
    const lightbox = document.getElementById("lightbox");
    if (lightbox && lightbox.classList.contains("open")) {
      const lightboxClose = document.getElementById("lightboxClose");
      if (lightboxClose) lightboxClose.click();
    }

    openModal(url.searchParams.get("service") || "all", link);
  });
}

/* ============================================================================
   قسم التعريف الشامل بميزات الموقع (ثنائي اللغة: عربي RTL / إنجليزي LTR)
   ============================================================================ */
function initPlatformOverview() {
  const section = document.getElementById("platform-overview");
  if (!section) return;

  const toggleBtn = document.getElementById("poLangToggle");
  const toggleLabel = document.getElementById("poLangToggleLabel");
  const waBtn = document.getElementById("poWhatsappBtn");
  const STORAGE_KEY = "ko-platform-overview-lang";

  const COPY = {
    ar: {
      toggleLabel: "English",
      toggleAria: "التبديل إلى اللغة الإنجليزية",
      eyebrow: "دليل سريع لكل ما يقدمه الموقع",
      title:
        "منصة متكاملة تجمع الأدوات المجانية داخل المتصفح والخدمات الاحترافية حسب الطلب",
      lead:
        "أهلاً بك في موقع Mr/ Karim Osama — مساحتك العملية التي تجمع بين أدوات مجانية لمعالجة ملفات PDF وفحص وتنسيق السير الذاتية والمستندات تعمل 100% محلياً داخل متصفحك (Client-Side) دون رفع أي ملفات على سيرفر خارجي، وبين خدمات التنفيذ والتصميم الأكاديمي والمهني المخصصة عبر واتساب.",
      pillarsAria: "ركائز المنصة",
      pillar1: "أدوات مجانية 100% داخل المتصفح (Client-Side)",
      pillar2: "خدمات تنفيذ وتصميم احترافية عبر واتساب",
      badgeLocal: "مجاني • داخل المتصفح",
      badgeTemplates: "38 قالباً • تحميل مباشر",
      badgeService: "تنفيذ احترافي حسب الطلب",
      card1Title: "أدوات PDF التفاعلية",
      card1Desc:
        "حزمة سريعة لتجهيز ومعالجة ملفات PDF للطباعة والمشاركة محلياً على جهازك دون رفع أي ملف.",
      card1Item1: "ضغط حجم الملفات بثلاثة مستويات أو جودة مخصصة",
      card1Item2: "الدمج والترتيب والتقسيم واستخراج الصفحات بنطاقات",
      card1Item3: "تخطيط الصفحات المتعددة للطباعة (2 و4 صفحات في الورقة وأكثر)",
      card1Item4: "التعديل التفاعلي على PDF (صفحة بيضاء، قص، رسم وكتابة)",
      card1Btn: "افتح أدوات PDF الآن",
      card2Title: "أدوات السير الذاتية والتنسيق",
      card2Desc:
        "أدوات فحص وتحويل وتجهيز مجانية تمنحك مراجعة فورية ودقيقة لملفاتك قبل الإرسال أو الطباعة.",
      card2Item1:
        "فحص توافق السيرة الذاتية مع أنظمة ATS وتحليل الكلمات المفتاحية",
      card2Item2: "فحص وتقييم تنسيق ملفات Word وPDF واكتشاف الملاحظات",
      card2Item3:
        "تحويل الصور وملفات PDF إلى Word بمعايير منضبطة (A4 وهوامش)",
      card2Item4:
        "استوديو فواصل الرسالة العلمية (13 تصميماً بصيغتي PDF وWord)",
      card2Chip1: "فحص ATS",
      card2Chip2: "فحص التنسيق",
      card2Chip3: "تحويل إلى Word",
      card2Chip4: "فواصل الرسالة",
      card2Chip5: "فحص البروتوكولات",
      card3Title: "معرض قوالب السيرة الذاتية",
      card3Desc:
        "قوالب احترافية جاهزة للتحميل الفوري والتعديل السهل لتبدأ سيرتك الذاتية خلال دقائق.",
      card3Item1: "قوالب جاهزة بصيغة Word (.docx) قابلة للتعديل (34 قالباً)",
      card3Item2:
        "قوالب جاهزة بصيغة PowerPoint (.pptx) بتصاميم عصرية (4 قوالب)",
      card3Item3:
        "معاينة مكبّرة وتصفية سريعة حسب النمط (ATS، عربي، حديث، كلاسيكي، أكاديمي)",
      card3Item4: "نموذج إلكتروني لطلب كتابة وتنسيق سيرة ذاتية مخصصة ATS",
      card3Btn1: "تصفح وحمّل قوالب CV",
      card3Btn2: "نموذج طلب CV مخصص",
      card4Title: "الخدمات المتخصصة",
      card4Desc:
        "خدمات تنفيذ وتصميم أكاديمية ومهنية بمعايير دقيقة وتواصل مباشر حتى التسليم النهائي.",
      card4Item1:
        "عمل وإعداد الأبحاث للطلاب الجامعيين عبر نموذج بيانات متكامل",
      card4Item2: "تصميم الشهادات (تقدير، خبرة، دورات تدريبية، إنجاز)",
      card4Item3:
        "تنسيق الرسائل العلمية والبروتوكولات والكتب وتنظيم المراجع بـ EndNote",
      card4Item4:
        "تصميم عروض الباوربوينت والسير الذاتية ATS والمطبوعات الطبية والإعلانية",
      card4Chip1: "الأبحاث الجامعية",
      card4Chip2: "تصميم الشهادات",
      card4Chip3: "كل الخدمات",
      card4Chip4: "معرض الأعمال",
      card5Title: "محوّل Excel إلى PDF منسّق",
      card5Desc:
        "ارفع جدول Excel أو CSV واحصل على PDF منسّق وجاهز للطباعة داخل متصفحك — باقتراح ذكي لمقاس الورقة واتجاهها.",
      card5Item1:
        "قراءة xlsx وxls وcsv بالعربية والإنجليزية مع اختيار ورقة عمل أو تحويل كل الأوراق",
      card5Item2:
        "مستشار تخطيط ذكي: A4 طولي للأعمدة القليلة، A4 عرضي للمتوسطة، A3 عرضي للجداول العريضة",
      card5Item3:
        "تكرار صف العناوين، ملاءمة الأعمدة في صفحة واحدة، تلوين الصفوف، وتحكم في الهوامش وحجم الخط",
      card5Item4:
        "معاينة مباشرة للصفحات وتحميل PDF حقيقي بدقة طباعة عالية دون رفع أي ملف",
      card5Btn: "افتح محوّل Excel إلى PDF",
      card5Chip: "اطلب تنسيق جدول أو ملحق",
      privacyTitle:
        "خصوصية كاملة وسرعة فورية — كل الأدوات تعمل محلياً على جهازك",
      privacyText:
        "جميع الأدوات التفاعلية في الموقع تعمل 100% داخل متصفحك بسرعة فائقة دون رفع أي ملف إلى خادم خارجي ودون تسجيل، للحفاظ التام على سرية مستنداتك وسيرتك الذاتية. وعندما تحتاج تنفيذاً أو تصميماً مخصصاً، تواصل معنا مباشرة عبر واتساب.",
      trust1: "بدون رفع ملفات",
      trust2: "معالجة فورية محلياً",
      trust3: "مجاني بدون تسجيل",
      ctaBrowse: "تصفح القوالب والأدوات",
      ctaWhatsapp: "اطلب خدمة مخصصة عبر واتساب",
      waMessage:
        "السلام عليكم، تصفحت دليل ميزات الموقع وأرغب في طلب خدمة مخصصة.",
    },
    en: {
      toggleLabel: "العربية",
      toggleAria: "Switch to Arabic",
      eyebrow: "Quick Guide to Everything on the Site",
      title:
        "One Platform Combining Free Client-Side Tools & Specialized Services on Demand",
      lead:
        "Welcome to Mr/ Karim Osama — your practical workspace combining free PDF, CV, and formatting tools that run 100% client-side inside your browser without uploading any files to an external server, alongside tailored academic and professional design services via WhatsApp.",
      pillarsAria: "Platform pillars",
      pillar1: "100% Free Client-Side Browser Tools",
      pillar2: "Custom Execution & Design via WhatsApp",
      badgeLocal: "Free • Client-Side",
      badgeTemplates: "38 Templates • Direct Download",
      badgeService: "Custom Service on Demand",
      card1Title: "Interactive PDF Tools",
      card1Desc:
        "A fast print-ready PDF suite running locally on your device with zero file uploads.",
      card1Item1: "Compress PDF files with 3 presets or custom DPI & quality",
      card1Item2: "Merge, reorder, split, and extract page ranges effortlessly",
      card1Item3:
        "Multi-page print layout (2 & 4+ pages per sheet with RTL/LTR support)",
      card1Item4:
        "Interactive PDF editing (blank pages, crop, draw & text annotations)",
      card1Btn: "Open PDF Tools Suite",
      card2Title: "CV & Formatting Tools",
      card2Desc:
        "Free checking, conversion, and prep tools that give you instant feedback before submitting.",
      card2Item1:
        "ATS resume compatibility checker with job keyword analysis",
      card2Item2:
        "Word & PDF formatting checker to catch layout and text issues early",
      card2Item3:
        "Convert images & PDFs to structured Word (.docx) with clean A4 standards",
      card2Item4:
        "Thesis chapter-break studio (13 designs exported as PDF & editable Word)",
      card2Chip1: "ATS Checker",
      card2Chip2: "File Checker",
      card2Chip3: "Convert to Word",
      card2Chip4: "Chapter Breaks",
      card2Chip5: "Protocol Checker",
      card3Title: "CV Templates Gallery",
      card3Desc:
        "Ready-to-download, editable resume templates in Word and PowerPoint to get started fast.",
      card3Item1: "34 ready-to-edit Word (.docx) templates including ATS, Arabic & English layouts",
      card3Item2: "4 modern PowerPoint (.pptx) visual resume templates",
      card3Item3:
        "Instant zoom preview & style filters (ATS, Arabic, Modern, Classic, Academic)",
      card3Item4:
        "Structured CV intake form to order a custom ATS-optimized resume",
      card3Btn1: "Browse & Download CV Templates",
      card3Btn2: "Custom CV Request Form",
      card4Title: "Specialized Services",
      card4Desc:
        "Tailored academic and professional execution with strict formatting standards and direct WhatsApp support.",
      card4Item1:
        "University student research preparation via a structured intake form",
      card4Item2:
        "Professional certificate design (appreciation, experience, courses, awards)",
      card4Item3:
        "Academic formatting for theses, protocols, books & EndNote references",
      card4Item4:
        "Custom PowerPoint presentations, ATS resumes, medical brochures & ads",
      card4Chip1: "University Research",
      card4Chip2: "Certificate Design",
      card4Chip3: "All Services",
      card4Chip4: "Portfolio",
      card5Title: "Smart Excel to PDF Formatter",
      card5Desc:
        "Upload an Excel or CSV table and get a formatted, print-ready PDF in your browser — with smart advice on paper size and orientation.",
      card5Item1:
        "Read xlsx, xls, and csv in Arabic and English, converting one worksheet or all sheets",
      card5Item2:
        "Smart layout advisor: A4 portrait for few columns, A4 landscape for medium tables, A3 landscape for wide ones",
      card5Item3:
        "Repeat header rows, fit all columns on one page, zebra striping, plus margin and font-size controls",
      card5Item4:
        "Live page preview and a real high-resolution PDF download with zero file uploads",
      card5Btn: "Open the Excel to PDF tool",
      card5Chip: "Request table or appendix formatting",
      privacyTitle:
        "Complete Privacy & Instant Speed — Every Tool Runs Locally on Your Device",
      privacyText:
        "All interactive tools run 100% locally in your browser with instant performance, zero file uploads, and no sign-up required, keeping your documents and CVs strictly private. Whenever you need custom execution or design, message us directly on WhatsApp.",
      trust1: "No File Uploads",
      trust2: "Instant Local Speed",
      trust3: "Free • No Sign-up",
      ctaBrowse: "Browse Templates & Tools",
      ctaWhatsapp: "Request a Custom Service on WhatsApp",
      waMessage:
        "Hello Mr. Karim, I reviewed the site features overview and would like to request a custom service.",
    },
  };

  let currentLang = "ar";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en") {
      currentLang = saved;
    }
  } catch (error) {
    /* التخزين المحلي غير متاح */
  }

  function applyLang(lang) {
    const dict = COPY[lang] || COPY.ar;
    currentLang = lang === "en" ? "en" : "ar";

    section.setAttribute("dir", currentLang === "en" ? "ltr" : "rtl");
    section.setAttribute("lang", currentLang);

    section.querySelectorAll("[data-po-i18n]").forEach((node) => {
      const key = node.getAttribute("data-po-i18n");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        node.textContent = dict[key];
      }
    });

    section.querySelectorAll("[data-po-i18n-aria]").forEach((node) => {
      const key = node.getAttribute("data-po-i18n-aria");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        node.setAttribute("aria-label", dict[key]);
      }
    });

    if (toggleLabel) {
      toggleLabel.textContent = dict.toggleLabel;
      toggleLabel.setAttribute("dir", currentLang === "en" ? "rtl" : "ltr");
    }

    if (toggleBtn) {
      toggleBtn.setAttribute("aria-label", dict.toggleAria);
      toggleBtn.setAttribute("aria-pressed", String(currentLang === "en"));
    }

    if (waBtn) {
      waBtn.setAttribute("data-wa-message", dict.waMessage);
      waBtn.setAttribute("href", buildWhatsAppUrl(dict.waMessage));
    }
  }

  applyLang(currentLang);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = currentLang === "ar" ? "en" : "ar";
      applyLang(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch (error) {
        /* تجاهل تعذر الكتابة في التخزين المحلي */
      }
    });
  }
}
