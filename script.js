/**
 * ============================================================================
 * إعدادات الموقع وحاسبة الأسعار وروابط الواتساب
 * يمكنك تعديل الأسعار أدناه بسهولة لتناسب تسعيرك الخاص.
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

const CURRENCIES = {
  EGP: { symbol: "ج.م", rate: 1, roundTo: 1 },
  SAR: { symbol: "ر.س", rate: 0.08, roundTo: 1 },
};

/**
 * إعداد موحد للخدمات التي تُحسب بالساعة (الساعة = 150 ج.م افتراضياً)
 */
function hourlyService(name, overrides = {}) {
  return {
    name,
    countLabel: "2. عدد ساعات العمل",
    summaryCountTitle: "عدد الساعات",
    unitType: "hour",
    unitBadge: "ساعة",
    unitLabel: "ساعة",
    hint: "150 ج.م للساعة الواحدة (ساعتان = 300 ج.م)",
    pricingMode: "hourly",
    baseRateEGP: 150,
    min: 1,
    max: 50,
    rangeMax: 20,
    defaultCount: 1,
    ...overrides,
  };
}

const PRICING_CONFIG = {
  thesis: hourlyService("تنسيق رسائل وأبحاث"),
  protocol: hourlyService("تنسيق بروتوكولات علمية"),
  endnote: hourlyService("مراجعة مراجع — EndNote"),
  books: hourlyService("تنسيق وإخراج كتب ومذكرات"),
  ppt: hourlyService("تصميم عروض باوربوينت"),
  pdfword: hourlyService("تحويل PDF إلى Word"),
  imageedit: hourlyService("تحرير الصور والتعديل عليها"),
  ads: hourlyService("تصميم محتوى إعلاني"),
  brochure: hourlyService("تصميم بروشورات طبية"),
  flipchart: hourlyService("تصميم فليب شارت طبي"),
  portfolio: hourlyService("تصميم بورتفوليو"),
  handwriting: hourlyService("كتابة محتوى يدوي", {
    countLabel: "2. عدد الأوراق",
    summaryCountTitle: "عدد الأوراق",
    unitType: "sheet",
    unitBadge: "ورقة",
    unitLabel: "ورقة",
    hint: "12 ج.م للورقة الواحدة",
    baseRateEGP: 12,
    max: 100,
    rangeMax: 50,
  }),
  ats: {
    name: "سيرة ذاتية ATS",
    countLabel: "2. عدد صفحات السيرة الذاتية",
    summaryCountTitle: "عدد الصفحات",
    unitType: "page",
    unitBadge: "صفحة",
    unitLabel: "صفحة",
    hint: "صفحة: 100 ج.م | صفحتان: 150 ج.م | 3 صفحات: 200 ج.م | أكثر من 3: تواصل خاص",
    pricingMode: "tiered",
    tiersEGP: {
      1: 100, // صفحة واحدة = 100 ج.م
      2: 150, // صفحتان = 150 ج.م
      3: 200, // 3 صفحات = 200 ج.م
    },
    extraPageEGP: 50,
    min: 1,
    max: 10,
    rangeMax: 10,
    defaultCount: 1,
    customQuoteBeyond: 3, // أكثر من 3 صفحات = تسعير خاص
  },
};

/**
 * تنسيق العدد والوحدة باللغة العربية بشكل طبيعي
 */
function formatArabicCount(count, unitType) {
  if (unitType === "hour") {
    if (count === 1) return "ساعة واحدة";
    if (count === 2) return "ساعتان";
    if (count >= 3 && count <= 10) return `${count} ساعات`;
    return `${count} ساعة`;
  }
  if (unitType === "sheet") {
    if (count === 1) return "ورقة واحدة";
    if (count === 2) return "ورقتان";
    if (count >= 3 && count <= 10) return `${count} أوراق`;
    return `${count} ورقة`;
  }
  if (count === 1) return "صفحة واحدة";
  if (count === 2) return "صفحتان";
  if (count >= 3 && count <= 10) return `${count} صفحات`;
  return `${count} صفحة`;
}

/**
 * حساب السعر الأساسي بالجنيه المصري حسب نوع الخدمة
 */
function calculateBaseEGP(cfg, count) {
  if (cfg.pricingMode === "tiered") {
    if (cfg.tiersEGP[count] !== undefined) {
      return cfg.tiersEGP[count];
    }
    return cfg.tiersEGP[1] + (count - 1) * cfg.extraPageEGP;
  }
  return count * cfg.baseRateEGP;
}

/**
 * هل الخدمة تحتاج تسعيراً خاصاً بدلاً من السعر التلقائي؟
 * (السيرة الذاتية ATS: أكثر من 3 صفحات)
 */
function isCustomQuote(cfg, count) {
  return (
    cfg.pricingMode === "tiered" &&
    cfg.customQuoteBeyond != null &&
    count > cfg.customQuoteBeyond
  );
}

const URGENCY_CONFIG = {
  standard: { label: "عادي (3 – 5 أيام)", multiplier: 1.0 },
  express: { label: "مستعجل (خلال 48 ساعة)", multiplier: 1.3 },
  urgent: { label: "طارئ جداً (خلال 24 ساعة)", multiplier: 250 / 150 },
};

/**
 * إنشاء رابط واتساب مشفر بشكل صحيح للنصوص العربية
 */
function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * تقريب السعر بشكل نظيف حسب العملة
 */
function formatPrice(amountEGP, currencyCode) {
  const currency = CURRENCIES[currencyCode] || CURRENCIES.EGP;
  const raw = amountEGP * currency.rate;
  const rounded = Math.max(
    currency.roundTo,
    Math.round(raw / currency.roundTo) * currency.roundTo
  );
  return rounded;
}

document.addEventListener("DOMContentLoaded", () => {
  resetInitialScroll();
  initWhatsAppLinks();
  initNavbar();
  initSmoothScroll();
  initScrollReveal();
  initPortfolioAndLightbox();
  initBeforeAfterSlider();
  initPriceCalculator();
  initFooterYear();
  initTestimonials();
  initCvModal();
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
    ".service-card",
    ".portfolio-card",
    ".testimonial-card",
    ".before-after-block",
    ".calculator-shell",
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

  // تأثير التكبير المغناطيسي عند اقتراب الماوس من روابط وخدمات الشريط العلوي (كمبيوتر)
  initNavbarDock(navbar);
}

function initNavbarDock(navbar) {
  if (!navbar) return;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reducedMotion.matches) return;

  const pills = Array.from(navbar.querySelectorAll(".nav-service-pill"));
  const mainLinks = Array.from(navbar.querySelectorAll(".nav-link"));
  if (!pills.length && !mainLinks.length) return;

  let rafId = 0;
  let lastX = 0;
  let lastY = 0;

  function resetAll() {
    pills.forEach((el) => {
      el.style.removeProperty("--dock-scale");
      el.style.removeProperty("--dock-lift");
      el.style.removeProperty("--dock-z");
      el.classList.remove("is-dock-near");
    });
    mainLinks.forEach((el) => {
      el.style.removeProperty("--dock-scale");
      el.style.removeProperty("--dock-lift");
      el.style.removeProperty("--dock-z");
    });
  }

  function applyDock() {
    rafId = 0;
    if (window.innerWidth <= 1180) {
      resetAll();
      return;
    }

    const pillRadius = 210;
    pills.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = lastX - cx;
      const dy = (lastY - cy) * 1.45;
      const dist = Math.hypot(dx, dy);

      if (dist < pillRadius) {
        const wave = Math.cos((dist / pillRadius) * (Math.PI / 2));
        const ease = wave * wave;
        const scale = 1 + 0.36 * ease;
        const lift = -(6 * ease);
        const z = Math.round(2 + 18 * ease);
        el.style.setProperty("--dock-scale", scale.toFixed(3));
        el.style.setProperty("--dock-lift", lift.toFixed(1) + "px");
        el.style.setProperty("--dock-z", String(z));
        el.classList.toggle("is-dock-near", ease > 0.22);
      } else {
        el.style.removeProperty("--dock-scale");
        el.style.removeProperty("--dock-lift");
        el.style.removeProperty("--dock-z");
        el.classList.remove("is-dock-near");
      }
    });

    const linkRadius = 165;
    mainLinks.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = lastX - cx;
      const dy = (lastY - cy) * 1.6;
      const dist = Math.hypot(dx, dy);

      if (dist < linkRadius) {
        const wave = Math.cos((dist / linkRadius) * (Math.PI / 2));
        const ease = wave * wave;
        const scale = 1 + 0.24 * ease;
        const lift = -(3.5 * ease);
        const z = Math.round(2 + 10 * ease);
        el.style.setProperty("--dock-scale", scale.toFixed(3));
        el.style.setProperty("--dock-lift", lift.toFixed(1) + "px");
        el.style.setProperty("--dock-z", String(z));
      } else {
        el.style.removeProperty("--dock-scale");
        el.style.removeProperty("--dock-lift");
        el.style.removeProperty("--dock-z");
      }
    });
  }

  // استجابة حتى عندما يقترب الماوس من أسفل الشريط العلوي مباشرة
  window.addEventListener(
    "mousemove",
    (event) => {
      if (window.innerWidth <= 1180) return;
      const navRect = navbar.getBoundingClientRect();
      if (event.clientY > navRect.bottom + 90) {
        if (navbar.dataset.dockActive === "1") {
          navbar.dataset.dockActive = "0";
          resetAll();
        }
        return;
      }
      navbar.dataset.dockActive = "1";
      lastX = event.clientX;
      lastY = event.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(applyDock);
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    navbar.dataset.dockActive = "0";
    resetAll();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth <= 1180) resetAll();
  });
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

    const openPreview = () => openLightbox(previewCard, { single: true });
    trigger.addEventListener("click", openPreview);
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPreview();
      }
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
   5. حاسبة الأسعار التفاعلية + توليد رسالة واتساب تلقائياً
   ============================================================================ */
function initPriceCalculator() {
  const serviceRadios = Array.from(document.querySelectorAll('input[name="calcService"]'));
  const urgencyRadios = Array.from(document.querySelectorAll('input[name="calcUrgency"]'));
  const currencyBtns = Array.from(document.querySelectorAll(".currency-btn"));

  const countLabel = document.getElementById("calcCountLabel");
  const unitHint = document.getElementById("calcUnitHint");
  const unitBadge = document.getElementById("calcUnitBadge");
  const countInput = document.getElementById("calcCountInput");
  const countRange = document.getElementById("calcCountRange");
  const decreaseBtn = document.getElementById("countDecrease");
  const increaseBtn = document.getElementById("countIncrease");

  const summaryPrice = document.getElementById("summaryPrice");
  const summaryCurrency = document.getElementById("summaryCurrency");
  const summaryPriceBox = document.getElementById("summaryPriceBox");
  const summaryLockIcon = document.getElementById("summaryLockIcon");
  const summaryService = document.getElementById("summaryService");
  const summaryCountTitle = document.getElementById("summaryCountTitle");
  const summaryCountValue = document.getElementById("summaryCountValue");
  const summaryUrgency = document.getElementById("summaryUrgency");
  const summaryUnitRate = document.getElementById("summaryUnitRate");
  const urgentTag = document.getElementById("urgentTag");
  const calcWhatsAppBtn = document.getElementById("calcWhatsAppBtn");

  if (!countInput || !countRange || !calcWhatsAppBtn) return;

  const state = {
    service: "thesis",
    count: PRICING_CONFIG.thesis.defaultCount,
    urgency: "standard",
    currency: "EGP",
  };

  function syncServiceFields(resetCount) {
    const cfg = PRICING_CONFIG[state.service];
    if (countLabel) countLabel.textContent = cfg.countLabel;
    if (unitHint) unitHint.textContent = cfg.hint;
    if (unitBadge) unitBadge.textContent = cfg.unitBadge;

    countInput.min = String(cfg.min);
    countInput.max = String(cfg.max);
    countRange.min = String(cfg.min);
    countRange.max = String(cfg.rangeMax);

    if (resetCount) {
      state.count = cfg.defaultCount;
    } else {
      state.count = Math.min(cfg.max, Math.max(cfg.min, state.count));
    }

    countInput.value = String(state.count);
    countRange.value = String(Math.min(cfg.rangeMax, state.count));
  }

  function updateCalculatorUI() {
    const cfg = PRICING_CONFIG[state.service];
    const urgency = URGENCY_CONFIG[state.urgency];
    const currency = CURRENCIES[state.currency];

    // حساب السعر التقديري (بالساعة للوورد والباوربوينت، وبشرائح الصفحات للسيرة الذاتية)
    const baseTotalEGP = calculateBaseEGP(cfg, state.count);
    const totalEGP = baseTotalEGP * urgency.multiplier;
    const displayTotal = formatPrice(totalEGP, state.currency);
    const formattedCount = formatArabicCount(state.count, cfg.unitType);
    const customQuote = isCustomQuote(cfg, state.count);

    if (customQuote) {
      // أكثر من 3 صفحات في السيرة الذاتية: قفل خانة السعر والتحول لتسعير خاص
      if (summaryPrice) summaryPrice.textContent = "تواصل خاص";
      if (summaryPriceBox) summaryPriceBox.classList.add("is-locked");
      if (summaryLockIcon) summaryLockIcon.hidden = false;
      if (summaryCurrency) summaryCurrency.style.display = "none";
    } else {
      if (summaryPrice) summaryPrice.textContent = displayTotal.toLocaleString("en-US");
      if (summaryPriceBox) summaryPriceBox.classList.remove("is-locked");
      if (summaryLockIcon) summaryLockIcon.hidden = true;
      if (summaryCurrency) {
        summaryCurrency.style.display = "";
        summaryCurrency.textContent = currency.symbol;
      }
    }

    if (summaryService) summaryService.textContent = cfg.name;
    if (summaryCountTitle) summaryCountTitle.textContent = cfg.summaryCountTitle;
    if (summaryCountValue) summaryCountValue.textContent = formattedCount;
    if (summaryUrgency) summaryUrgency.textContent = urgency.label;

    if (summaryUnitRate) {
      if (customQuote) {
        summaryUnitRate.textContent = "سعر خاص حسب عدد الصفحات";
      } else if (cfg.pricingMode === "hourly") {
        const displayHourlyRate = formatPrice(
          cfg.baseRateEGP * urgency.multiplier,
          state.currency
        );
        summaryUnitRate.textContent = `${displayHourlyRate} ${currency.symbol} / ${cfg.unitLabel}`;
      } else {
        const p1 = formatPrice(cfg.tiersEGP[1] * urgency.multiplier, state.currency);
        const p2 = formatPrice(cfg.tiersEGP[2] * urgency.multiplier, state.currency);
        const p3 = formatPrice(cfg.tiersEGP[3] * urgency.multiplier, state.currency);
        summaryUnitRate.textContent = `${p1} / ${p2} / ${p3} ${currency.symbol}`;
      }
    }

    if (urgentTag) {
      if (cfg.pricingMode === "hourly") {
        const urgentHourly = formatPrice(
          cfg.baseRateEGP * URGENCY_CONFIG.urgent.multiplier,
          state.currency
        );
        urgentTag.textContent = `${urgentHourly} ${currency.symbol} / ${cfg.unitLabel}`;
      } else {
        urgentTag.textContent = "+67%";
      }
    }

    // تحديث رسالة الواتساب الجاهزة تلقائياً
    const priceLine = customQuote
      ? "• التسعير: أرجو تسعيراً خاصاً (السيرة الذاتية أكثر من 3 صفحات)"
      : `• السعر التقديري: ${displayTotal} ${currency.symbol}`;

    const waMessage = [
      "السلام عليكم، أرغب في طلب خدمة بناءً على حاسبة الأسعار في موقعكم:",
      `• نوع الخدمة: ${cfg.name}`,
      `• ${cfg.summaryCountTitle}: ${formattedCount}`,
      `• مستوى الاستعجال: ${urgency.label}`,
      priceLine,
      "أرجو تأكيد التكلفة النهائية وموعد البدء.",
    ].join("\n");

    calcWhatsAppBtn.setAttribute("href", buildWhatsAppUrl(waMessage));

    const ctaLabel = calcWhatsAppBtn.querySelector("span");
    if (ctaLabel) {
      ctaLabel.textContent = customQuote
        ? "طلب تسعير خاص"
        : "إرسال التفاصيل على واتساب";
    }
  }

  // تغيير نوع الخدمة
  serviceRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      state.service = radio.value;
      serviceRadios.forEach((r) => {
        r.closest(".selector-card")?.classList.toggle("active", r.checked);
      });
      syncServiceFields(true);
      updateCalculatorUI();
    });
  });

  // تغيير مستوى الاستعجال
  urgencyRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      state.urgency = radio.value;
      urgencyRadios.forEach((r) => {
        r.closest(".urgency-card")?.classList.toggle("active", r.checked);
      });
      updateCalculatorUI();
    });
  });

  // تغيير العملة
  currencyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currency = btn.getAttribute("data-currency") || "EGP";
      currencyBtns.forEach((b) => b.classList.toggle("active", b === btn));
      updateCalculatorUI();
    });
  });

  // تغيير العدد عبر الإدخال الرقمي
  countInput.addEventListener("input", () => {
    const cfg = PRICING_CONFIG[state.service];
    const parsed = parseInt(countInput.value, 10);
    if (!Number.isNaN(parsed)) {
      state.count = Math.min(cfg.max, Math.max(cfg.min, parsed));
      countRange.value = String(Math.min(cfg.rangeMax, Math.max(cfg.min, state.count)));
      updateCalculatorUI();
    }
  });

  countInput.addEventListener("blur", () => {
    const cfg = PRICING_CONFIG[state.service];
    const parsed = parseInt(countInput.value, 10);
    state.count = Number.isNaN(parsed)
      ? cfg.defaultCount
      : Math.min(cfg.max, Math.max(cfg.min, parsed));
    countInput.value = String(state.count);
    countRange.value = String(Math.min(cfg.rangeMax, state.count));
    updateCalculatorUI();
  });

  // تغيير العدد عبر شريط التمرير
  countRange.addEventListener("input", () => {
    state.count = parseInt(countRange.value, 10);
    countInput.value = String(state.count);
    updateCalculatorUI();
  });

  // أزرار + و − (زيادة أو تقليل بساعة واحدة أو صفحة واحدة)
  decreaseBtn?.addEventListener("click", () => {
    const cfg = PRICING_CONFIG[state.service];
    state.count = Math.max(cfg.min, state.count - 1);
    countInput.value = String(state.count);
    countRange.value = String(Math.min(cfg.rangeMax, state.count));
    updateCalculatorUI();
  });

  increaseBtn?.addEventListener("click", () => {
    const cfg = PRICING_CONFIG[state.service];
    state.count = Math.min(cfg.max, state.count + 1);
    countInput.value = String(state.count);
    countRange.value = String(Math.min(cfg.rangeMax, state.count));
    updateCalculatorUI();
  });

  // تهيئة أولية
  syncServiceFields(true);
  updateCalculatorUI();
}

/* ============================================================================
   6. تحديث سنة حقوق النشر تلقائياً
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
