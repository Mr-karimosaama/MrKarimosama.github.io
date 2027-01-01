/* ==========================================================================
   أداة تصميم أغلفة الكتب والملازم — المحرك التفاعلي الكامل (Client-side Only)
   - Fabric.js 6.7.0 مع objectCaching لمعاينة سلسة وخفيفة (عرض معاينة أقصى 1320px)
   - تحميل كسول لـ pdf.js (عند رفع PDF فقط) و jsPDF 4.2.1 (عند تصدير PDF فقط)
   - فصل كامل بين دقة المعاينة ودقة الطباعة (300 DPI / 150 DPI غير متزامن)
   - إدارة ذكية للذاكرة مع URL.revokeObjectURL عند الحذف أو الاستبدال
   ========================================================================== */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '201158430402';
  const MAX_PREVIEW_SIDE = 1320;
  const MAX_HISTORY = 25;

  const PRESETS = {
    a4_open:      { label: 'فرخ A4 مفتوح', totalW: 44.0, totalH: 29.7, nominalSingleW: 21.0, nominalSingleH: 29.7 },
    a5_open:      { label: 'فرخ A5 مفتوح', totalW: 31.0, totalH: 21.0, nominalSingleW: 14.8, nominalSingleH: 21.0 },
    b5_open:      { label: 'فرخ B5 مفتوح', totalW: 36.0, totalH: 25.0, nominalSingleW: 17.6, nominalSingleH: 25.0 },
    custom_full:  { label: 'مقاس مخصص كامل', totalW: 44.0, totalH: 29.7, nominalSingleW: 21.0, nominalSingleH: 29.7 },
    single_cover: { label: 'مقاس الغلاف الواحد', totalW: 44.0, totalH: 29.7, nominalSingleW: 21.0, nominalSingleH: 29.7 },
  };

  /* ------------------------------------------------------------------------
     حالة التطبيق المركزية (Canonical dimensions always in cm)
     ------------------------------------------------------------------------ */
  const state = {
    pdfPages: 200,
    pdfFileName: '',
    printMode: 'duplex',       // 'duplex' (وش وضهر) | 'simplex' (وش بس)
    extraSpineMm: 0,
    actualSheets: 100,
    spineCm: 1.0,

    unit: 'cm',                // 'cm' | 'mm'
    preset: 'a4_open',
    totalWCm: 44.0,
    totalHCm: 29.7,
    singleWCm: 21.0,
    singleHCm: 29.7,
    bleedMm: 3,

    direction: 'rtl',          // 'rtl' (عربي: أمامي يسار) | 'ltr' (إنجليزي: أمامي يمين)
    flipped: false,            // تبديل أماكن الغلافين لأي حالة خاصة

    spineOrient: '90',         // '90' | '-90' | 'stacked'
    spineSafeMarginCm: 2.0,

    bgType: 'solid',           // 'solid' | 'gradient'
    bgColor1: '#ffffff',
    bgGradStart: '#0b192c',
    bgGradEnd: '#0891b2',
    bgGradAngle: 135,

    previewW: 1320,
    previewH: 891,
    pxPerCm: 30,
    zoom: 1,
    showGuides: true,

    activeTool: 'select',      // select | setup | images | crop | text | eyedropper | brush | coverbox | clone | eraser | shapes | assets | codes
    retouchColor: '#ffffff',
    eyedropperRadius: 2,
    eyedropperTarget: 'retouch', // retouch | bgColor1 | bgGradStart | bgGradEnd | autoBg
    cropRatio: 'free',           // free | cover | 1:1 | 3:4 | 2:3 | 16:9
    brushSize: 24,
    brushBlur: 8,
    brushOpacity: 1,
    coverBoxBlur: 4,
    coverBoxRadius: 4,
    cloneSize: 34,
    cloneFeather: 0.5,
    cloneOpacity: 1,
    cloneSource: null,         // { x, y } in scene px
    clonePickArmed: false,

    logoCropShape: 'none',     // 'none' | 'square' | 'circle'
    txtDir: 'rtl',
    txtAlign: 'center',
    txtBold: false,
    txtItalic: false,

    nextId: 1,
  };

  let F = null;
  let FabricImage = null;
  let canvas = null;
  let guidesCanvas = null;
  let toolCanvas = null;

  // مخزن الصور عالية الدقة للطباعة (يُحرّر عبر URL.revokeObjectURL عند الحذف/الاستبدال)
  const imageStore = new Map();

  // حالة التجهيز التلقائي للغلاف من ملف PDF الكتاب
  const autoBook = {
    active: false,
    sessionToken: 0,
    fileName: '',
    numPages: 0,
    frontThumbUrl: '',
    backThumbUrl: '',
    hasLastPage: false,
    detectedBackCover: false,
    detectReason: '',
    backMode: 'auto',    // 'auto' | 'page' | 'solid'
    swatchMode: 'edge',  // 'edge' | 'dominant' | 'white' | 'black' | 'custom'
    leftEdgeHex: '#ffffff',
    rightEdgeHex: '#ffffff',
    dominantHex: '#ffffff',
    customHex: '#ffffff',
    lastPagePrepared: null,
  };

  // سجل التراجع والإعادة الخفيف
  const history = {
    stack: [],
    index: -1,
    locked: false,
  };

  // Lazy loaders cache
  const lazyLibs = {
    pdfjsPromise: null,
    jspdfPromise: null,
  };

  // تفاعلات مؤقتة (CoverBox / Clone Stamp / Crop / Pan / Eraser)
  let coverBoxDrag = null;
  let cloneStroke = null;
  let cropBox = null;            // { x, y, w, h } in scene px
  let cropDrag = null;           // { mode, startX, startY, origBox }
  let lastSelectedImageObj = null;
  let eraserActive = false;
  let isSpaceDown = false;
  let panDrag = null;
  let guidesRaf = null;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     أدوات مساعدة عامة (DOM, Debounce, Lazy Script Loader, Toast, Progress)
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function debounce(fn, delay = 100) {
    let t = null;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function formatUnitVal(cm) {
    if (state.unit === 'mm') return round2(cm * 10);
    return round2(cm);
  }

  function inputToCm(val) {
    const num = parseFloat(val);
    if (!Number.isFinite(num)) return 0;
    return state.unit === 'mm' ? num / 10 : num;
  }

  function showToast(msg) {
    const el = $('bcToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  function showProgress(title, desc, pct) {
    const modal = $('bcProgressModal');
    if (!modal) return;
    modal.hidden = false;
    $('bcProgressTitle').textContent = title || 'جاري المعالجة...';
    $('bcProgressDesc').textContent = desc || '';
    const clamped = clamp(Math.round(pct || 0), 0, 100);
    $('bcProgressFill').style.width = clamped + '%';
    $('bcProgressPct').textContent = clamped + '%';
  }

  function hideProgress() {
    const modal = $('bcProgressModal');
    if (modal) modal.hidden = true;
  }

  function loadScriptSequential(urls) {
    return new Promise((resolve, reject) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= urls.length) {
          reject(new Error('تعذر تحميل المكتبة من المصادر المتاحة.'));
          return;
        }
        const src = urls[idx++];
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => resolve(src);
        s.onerror = () => {
          s.remove();
          tryNext();
        };
        document.head.appendChild(s);
      };
      tryNext();
    });
  }

  // التحميل الكسول لمكتبة pdf.js — لا تُحمّل إلا عند رفع ملف PDF
  function ensurePdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (lazyLibs.pdfjsPromise) return lazyLibs.pdfjsPromise;
    lazyLibs.pdfjsPromise = loadScriptSequential([
      '../vendor/pdf.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    ])
      .then((loadedSrc) => {
        if (!window.pdfjsLib) throw new Error('pdfjsLib غير متاح بعد التحميل');
        const isLocal = loadedSrc.startsWith('../');
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = isLocal
          ? '../vendor/pdf.worker.min.js'
          : 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        return window.pdfjsLib;
      })
      .catch((err) => {
        lazyLibs.pdfjsPromise = null;
        throw err;
      });
    return lazyLibs.pdfjsPromise;
  }

  // التحميل الكسول لمكتبة jsPDF 4.2.1 — لا تُحمّل إلا عند الضغط على تصدير PDF
  function ensureJsPdf() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    if (lazyLibs.jspdfPromise) return lazyLibs.jspdfPromise;
    lazyLibs.jspdfPromise = loadScriptSequential([
      'https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    ])
      .then(() => {
        if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('jsPDF غير متاح');
        return window.jspdf.jsPDF;
      })
      .catch((err) => {
        lazyLibs.jspdfPromise = null;
        throw err;
      });
    return lazyLibs.jspdfPromise;
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#ffffff').replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
  }

  function rgbToHex(r, g, b) {
    const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
    return '#' + toHex(r) + toHex(g) + toHex(b);
  }

  function generateId(prefix = 'obj') {
    return `${prefix}_${Date.now().toString(36)}_${state.nextId++}`;
  }

  /* ------------------------------------------------------------------------
     إدارة الصور عالية الدقة + تنظيف الذاكرة (URL.revokeObjectURL)
     ------------------------------------------------------------------------ */
  function revokeImageKey(key) {
    if (!key) return;
    const entry = imageStore.get(key);
    if (!entry) return;
    if (entry.origBlobUrl && entry.origBlobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(entry.origBlobUrl);
    }
    if (entry.previewBlobUrl && entry.previewBlobUrl !== entry.origBlobUrl && entry.previewBlobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(entry.previewBlobUrl);
    }
    imageStore.delete(key);
  }

  function loadHtmlImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('تعذر قراءة الصورة.'));
      img.src = url;
    });
  }

  async function prepareOptimizedImage(file) {
    const origBlobUrl = URL.createObjectURL(file);
    let img;
    try {
      img = await loadHtmlImage(origBlobUrl);
    } catch (err) {
      URL.revokeObjectURL(origBlobUrl);
      throw err;
    }

    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    const maxDim = Math.max(origW, origH);
    const key = generateId('img');

    let previewBlobUrl = origBlobUrl;
    let previewW = origW;
    let previewH = origH;

    // للصور الكبيرة (> 1450px)، نُنشئ نسخة معاينة خفيفة ونحتفظ بالأصلية للتصدير فقط
    if (maxDim > 1450) {
      const scale = 1400 / maxDim;
      previewW = Math.max(1, Math.round(origW * scale));
      previewH = Math.max(1, Math.round(origH * scale));
      const tmp = document.createElement('canvas');
      tmp.width = previewW;
      tmp.height = previewH;
      const ctx = tmp.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, previewW, previewH);

      const isPngLike = /png|webp|svg/i.test(file.type || file.name);
      const blob = await new Promise((res) =>
        tmp.toBlob(res, isPngLike ? 'image/png' : 'image/jpeg', isPngLike ? undefined : 0.88)
      );
      if (blob) {
        previewBlobUrl = URL.createObjectURL(blob);
      }
    }

    imageStore.set(key, {
      origBlobUrl,
      previewBlobUrl,
      origW,
      origH,
      previewW,
      previewH,
      isPngLike: /png|webp|svg/i.test(file.type || file.name),
    });

    return { key, previewBlobUrl, origW, origH, previewW, previewH };
  }

  /* ------------------------------------------------------------------------
     حسابات الكعب الثابتة وهندسة مناطق الغلاف
     ------------------------------------------------------------------------ */
  function isFrontOnLeft() {
    const baseRtlFrontLeft = state.direction === 'rtl';
    return state.flipped ? !baseRtlFrontLeft : baseRtlFrontLeft;
  }

  function getRegionsPx() {
    const w = state.previewW;
    const h = state.previewH;
    const px = state.pxPerCm;
    const bleedPx = (state.bleedMm / 10) * px;
    const spinePx = state.spineCm * px;
    const spineLeft = (w - spinePx) / 2;
    const spineRight = (w + spinePx) / 2;

    const leftRect = { x: 0, y: 0, w: spineLeft, h };
    const rightRect = { x: spineRight, y: 0, w: w - spineRight, h };
    const spineRect = { x: spineLeft, y: 0, w: spinePx, h };

    const frontLeft = isFrontOnLeft();
    return {
      bleedPx,
      spineLeft,
      spineRight,
      spinePx,
      front: frontLeft ? leftRect : rightRect,
      back: frontLeft ? rightRect : leftRect,
      spine: spineRect,
      spread: { x: 0, y: 0, w, h },
      frontOnLeft: frontLeft,
    };
  }

  function recalculateGeometry(rebuildCanvas = true) {
    // 1) القاعدة الثابتة لحساب الكعب (لا تتغير مهما تغير مقاس الكتاب)
    const pages = Math.max(1, Math.round(state.pdfPages || 1));
    state.pdfPages = pages;
    state.actualSheets = state.printMode === 'simplex' ? pages : Math.ceil(pages / 2);
    const baseSpineCm = state.actualSheets / 100;
    state.spineCm = Math.max(0, round2(baseSpineCm + (state.extraSpineMm || 0) / 10));
    const spineMm = round2(state.spineCm * 10);

    // 2) المقاسات الكلية حسب الوضع المختار
    const bleedCm = Math.max(0, (state.bleedMm || 0) / 10);
    if (state.preset === 'single_cover') {
      state.totalWCm = round2(2 * state.singleWCm + state.spineCm + 2 * bleedCm);
      state.totalHCm = round2(state.singleHCm + 2 * bleedCm);
    }

    // التأكد من حدود منطقية
    state.totalWCm = clamp(state.totalWCm, 10, 200);
    state.totalHCm = clamp(state.totalHCm, 8, 200);

    // 3) حساب عرض الوش الواحد الصافي
    const netCoverWCm = Math.max(0, round2((state.totalWCm - state.spineCm - 2 * bleedCm) / 2));
    const netCoverHCm = Math.max(0, round2(state.totalHCm - 2 * bleedCm));

    // 4) التحقق من تجاوز الكعب في المقاسات الثابتة
    const alertEl = $('bcOverflowAlert');
    const alertMsg = $('bcOverflowMsg');
    let showOverflow = false;
    let expandTargetW = 0;

    if (state.preset === 'a4_open' || state.preset === 'a5_open' || state.preset === 'b5_open') {
      const p = PRESETS[state.preset];
      const maxSpineAllowed = round2(p.totalW - 2 * p.nominalSingleW);
      if (state.spineCm > maxSpineAllowed + 0.001) {
        showOverflow = true;
        expandTargetW = round2(2 * p.nominalSingleW + state.spineCm);
        alertMsg.textContent = `تنبيه: عرض الكعب (${state.spineCm.toFixed(2)} سم) يتجاوز الفرق المتاح (${maxSpineAllowed.toFixed(1)} سم) في مقاس ${p.label} (${p.totalW} × ${p.totalH} سم).`;
      }
    } else if (state.preset === 'custom_full') {
      if (state.spineCm >= state.totalWCm * 0.45 || netCoverWCm < 5) {
        showOverflow = true;
        expandTargetW = round2(Math.max(21, state.singleWCm) * 2 + state.spineCm + 2 * bleedCm);
        alertMsg.textContent = `تنبيه: عرض الكعب (${state.spineCm.toFixed(2)} سم) كبير مقارنة بالعرض الكلي (${state.totalWCm.toFixed(1)} سم).`;
      }
    }
    alertEl.hidden = !showOverflow;
    alertEl.dataset.expandWidth = String(expandTargetW);

    // 5) تحديث واجهة المعادلة والشريط السفلي
    $('pipePages').textContent = String(pages);
    $('pipeSheets').textContent = `${state.actualSheets} ورقة`;
    $('pipeSpineCm').textContent = `${state.spineCm.toFixed(2)} سم`;
    $('pipeSpineMm').textContent = `${spineMm.toFixed(1)} مم`;

    const uLbl = state.unit === 'mm' ? 'مم' : 'سم';
    $('computedCoverDim').textContent = `${formatUnitVal(netCoverWCm)} × ${formatUnitVal(netCoverHCm)} ${uLbl}`;
    $('stTotalSize').textContent = `${state.totalWCm.toFixed(1)} × ${state.totalHCm.toFixed(1)} سم (${Math.round(state.totalWCm * 10)} × ${Math.round(state.totalHCm * 10)} مم)`;
    $('stSpineSize').textContent = `${state.spineCm.toFixed(2)} سم (${spineMm.toFixed(1)} مم)`;

    const frontOnLeft = isFrontOnLeft();
    const dirSummary = frontOnLeft
      ? 'الغلاف الأمامي يسار | الكعب بالمنتصف | الخلفي يمين'
      : 'الغلاف الخلفي يسار | الكعب بالمنتصف | الأمامي يمين';
    $('directionHint').textContent = state.flipped ? `${dirSummary} (مُبدّل)` : dirSummary;
    $('stDirLabel').textContent =
      (state.direction === 'rtl' ? 'عربي RTL' : 'إنجليزي LTR') + (state.flipped ? ' (مُبدّل)' : '');

    // 6) تحديث دقة المعاينة الخفيفة (عرض أقصى 1320px مع الحفاظ التام على النسبة)
    const oldW = state.previewW;
    const oldH = state.previewH;
    const ratio = state.totalWCm / state.totalHCm;
    if (ratio >= 1) {
      state.previewW = MAX_PREVIEW_SIDE;
      state.previewH = Math.max(200, Math.round(MAX_PREVIEW_SIDE / ratio));
    } else {
      state.previewH = MAX_PREVIEW_SIDE;
      state.previewW = Math.max(200, Math.round(MAX_PREVIEW_SIDE * ratio));
    }
    state.pxPerCm = state.previewW / state.totalWCm;

    if (canvas && rebuildCanvas) {
      const sizeChanged = oldW !== state.previewW || oldH !== state.previewH;
      if (sizeChanged) {
        const sx = state.previewW / oldW;
        const sy = state.previewH / oldH;
        canvas.setDimensions({ width: state.previewW, height: state.previewH }, { backstoreOnly: true });
        // إعادة تحجيم العناصر نسبياً عند تغيير مقاس الصفحة
        canvas.getObjects().forEach((obj) => {
          if (obj.bcRole === 'cover-slot') return;
          obj.set({
            left: (obj.left || 0) * sx,
            top: (obj.top || 0) * sy,
            scaleX: (obj.scaleX || 1) * sx,
            scaleY: (obj.scaleY || 1) * sy,
          });
          obj.setCoords();
        });
      }
      refitAllCoverSlots();
      applyBackground(false);
      updateSpineTextPlacementIfPresent();
      applyZoom(sizeChanged ? null : state.zoom);
      canvas.requestRenderAll();
    }

    scheduleDrawGuides();
    updateWhatsappLinks();
    if (autoBook.active) syncAutoBookUI();
  }

  /* ------------------------------------------------------------------------
     رسالة واتساب الديناميكية أسفل الأداة وفي الشريط العلوي
     ------------------------------------------------------------------------ */
  function updateWhatsappLinks() {
    const langTxt = state.direction === 'rtl' ? 'عربي (RTL)' : 'إنجليزي (LTR)';
    const modeTxt = state.printMode === 'simplex' ? 'وش بس (وجه واحد)' : 'وش وضهر (وجهين)';
    const sizeTxt = `${state.totalWCm.toFixed(1)} × ${state.totalHCm.toFixed(1)} سم (${Math.round(state.totalWCm * 10)} × ${Math.round(state.totalHCm * 10)} مم)`;
    const spineTxt = `${state.spineCm.toFixed(2)} سم (${(state.spineCm * 10).toFixed(1)} مم)`;

    const summaryEl = $('waSpecSummary');
    if (summaryEl) {
      summaryEl.innerHTML = '';
      [
        `الاتجاه: ${langTxt}`,
        `المقاس الكلي: ${state.totalWCm.toFixed(1)} × ${state.totalHCm.toFixed(1)} سم`,
        `الصفحات: ${state.pdfPages} صفحة`,
        `الطباعة: ${modeTxt}`,
        `الكعب: ${spineTxt}`,
      ].forEach((t) => {
        const span = document.createElement('span');
        span.className = 'bc-wa-tag';
        span.textContent = t;
        summaryEl.appendChild(span);
      });
    }

    const msg = [
      'السلام عليكم، أرغب في طلب تنفيذ تصميم غلاف كتاب احترافي جاهز للطباعة بالمواصفات التالية:',
      `• اللغة والاتجاه: ${langTxt}`,
      `• المقاس الكلي للغلاف: ${sizeTxt}`,
      `• عدد صفحات الكتاب: ${state.pdfPages} صفحة`,
      `• نظام الطباعة: ${modeTxt} (${state.actualSheets} ورقة فعلية)`,
      `• عرض الكعب المحسوب: ${spineTxt}`,
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    const orderBtn = $('btnOrderWhatsapp');
    const topBtn = $('bcTopWa');
    if (orderBtn) orderBtn.href = url;
    if (topBtn) topBtn.href = url;
  }

  /* ------------------------------------------------------------------------
     رسم الخطوط الإرشادية (Overlay Canvas لا يتداخل مع التصدير أو التراجع)
     ------------------------------------------------------------------------ */
  function scheduleDrawGuides() {
    if (guidesRaf) cancelAnimationFrame(guidesRaf);
    guidesRaf = requestAnimationFrame(drawGuidesOverlay);
  }

  function drawGuidesOverlay() {
    guidesRaf = null;
    if (!guidesCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.round(state.previewW * state.zoom);
    const cssH = Math.round(state.previewH * state.zoom);

    if (guidesCanvas.width !== Math.round(cssW * dpr) || guidesCanvas.height !== Math.round(cssH * dpr)) {
      guidesCanvas.width = Math.max(1, Math.round(cssW * dpr));
      guidesCanvas.height = Math.max(1, Math.round(cssH * dpr));
    }
    const ctx = guidesCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    if (!state.showGuides) return;

    const z = state.zoom;
    const reg = getRegionsPx();
    const bleed = reg.bleedPx * z;
    const sL = reg.spineLeft * z;
    const sR = reg.spineRight * z;
    const sMid = (sL + sR) / 2;
    const safeY = state.spineSafeMarginCm * state.pxPerCm * z;

    ctx.save();

    // 1) تظليل خفيف لمنطقة الكعب
    if (sR - sL > 1) {
      ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
      ctx.fillRect(sL, 0, sR - sL, cssH);
    }

    // 2) هامش القص (Bleed/Trim)
    if (bleed > 0.5) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(bleed, bleed, cssW - bleed * 2, cssH - bleed * 2);
    }

    // 3) حدود الكعب (يسار ويمين)
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1.7;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(sL, 0);
    ctx.lineTo(sL, cssH);
    ctx.moveTo(sR, 0);
    ctx.lineTo(sR, cssH);
    ctx.stroke();

    // 4) خط منتصف الكعب
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(sMid, 0);
    ctx.lineTo(sMid, cssH);
    ctx.stroke();

    // 5) هوامش أمان نص الكعب (أعلى وأسفل)
    if (safeY > 1 && sR - sL > 4) {
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.8)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(sL, safeY);
      ctx.lineTo(sR, safeY);
      ctx.moveTo(sL, cssH - safeY);
      ctx.lineTo(sR, cssH - safeY);
      ctx.stroke();
    }

    // 6) تسميات واضحة للمناطق: أمامي / كعب / خلفي
    ctx.setLineDash([]);
    const drawBadge = (text, cx, cy, accent) => {
      ctx.font = '700 12px Cairo, sans-serif';
      const tw = ctx.measureText(text).width;
      const pw = tw + 18;
      const ph = 24;
      const bx = cx - pw / 2;
      const by = cy - ph / 2;
      ctx.fillStyle = accent ? 'rgba(8, 145, 178, 0.92)' : 'rgba(7, 18, 34, 0.86)';
      ctx.strokeStyle = accent ? '#22d3ee' : 'rgba(6, 182, 212, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, pw, ph, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 0.5);
    };

    const badgeY = Math.max(24, bleed + 18);
    const frontCenter = (reg.front.x + reg.front.w / 2) * z;
    const backCenter = (reg.back.x + reg.back.w / 2) * z;

    drawBadge('الغلاف الأمامي', frontCenter, badgeY, false);
    drawBadge('الغلاف الخلفي', backCenter, badgeY, false);
    drawBadge(`الكعب ${state.spineCm.toFixed(2)} سم`, sMid, badgeY + 28, true);

    if (bleed > 0.5) {
      ctx.font = '700 10.5px Cairo, sans-serif';
      ctx.fillStyle = 'rgba(245, 158, 11, 0.95)';
      ctx.textAlign = 'right';
      ctx.fillText(`هامش القص ${state.bleedMm} مم`, cssW - bleed - 6, cssH - bleed - 8);
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     التكبير والملاءمة (Zoom & Fit)
     ------------------------------------------------------------------------ */
  function applyZoom(targetZoom) {
    if (!canvas) return;
    if (targetZoom == null) {
      const vp = $('bcViewport');
      const availW = Math.max(260, vp.clientWidth - 56);
      const availH = Math.max(220, vp.clientHeight - 56);
      state.zoom = clamp(Math.min(availW / state.previewW, availH / state.previewH), 0.18, 1.8);
    } else {
      state.zoom = clamp(targetZoom, 0.15, 3.0);
    }

    const cssW = Math.round(state.previewW * state.zoom);
    const cssH = Math.round(state.previewH * state.zoom);
    const frame = $('bcCanvasFrame');
    frame.style.width = cssW + 'px';
    frame.style.height = cssH + 'px';

    canvas.setDimensions({ width: cssW + 'px', height: cssH + 'px' }, { cssOnly: true });
    canvas.calcOffset();

    // مزامنة مقاس كانفاس أدوات الرسم المؤقتة (Clone / CoverBox)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    toolCanvas.width = Math.max(1, Math.round(cssW * dpr));
    toolCanvas.height = Math.max(1, Math.round(cssH * dpr));

    $('zoomValue').textContent = Math.round(state.zoom * 100) + '%';
    scheduleDrawGuides();
    renderToolOverlay();
  }

  /* ------------------------------------------------------------------------
     تطبيق خلفية الغلاف (لون ثابت أو تدرج لوني)
     ------------------------------------------------------------------------ */
  function applyBackground(saveHist = true) {
    if (!canvas) return;
    if (state.bgType === 'gradient') {
      const rad = ((state.bgGradAngle - 90) * Math.PI) / 180;
      const w = state.previewW;
      const h = state.previewH;
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.hypot(w, h) / 2;
      const grad = new F.Gradient({
        type: 'linear',
        gradientUnits: 'pixels',
        coords: {
          x1: cx - Math.cos(rad) * r,
          y1: cy - Math.sin(rad) * r,
          x2: cx + Math.cos(rad) * r,
          y2: cy + Math.sin(rad) * r,
        },
        colorStops: [
          { offset: 0, color: state.bgGradStart },
          { offset: 1, color: state.bgGradEnd },
        ],
      });
      canvas.backgroundColor = grad;
    } else {
      canvas.backgroundColor = state.bgColor1;
    }
    canvas.requestRenderAll();
    if (saveHist) pushHistory();
  }

  /* ------------------------------------------------------------------------
     صور الغلاف المستقلة (أمامي / خلفي / مفرود) مع Cover / Contain و ClipPath
     ------------------------------------------------------------------------ */
  function findCoverSlotObject(slotName) {
    return canvas.getObjects().find((o) => o.bcRole === 'cover-slot' && o.bcSlot === slotName) || null;
  }

  function fitSlotImageToRegion(imgObj, slotName, fitMode) {
    const reg = getRegionsPx()[slotName];
    if (!reg || reg.w <= 1 || reg.h <= 1) return;

    const imgW = imgObj.width || 1;
    const imgH = imgObj.height || 1;
    const scale = fitMode === 'contain'
      ? Math.min(reg.w / imgW, reg.h / imgH)
      : Math.max(reg.w / imgW, reg.h / imgH);

    const clipRect = new F.Rect({
      left: reg.x,
      top: reg.y,
      width: reg.w,
      height: reg.h,
      originX: 'left',
      originY: 'top',
      absolutePositioned: true,
    });

    imgObj.set({
      originX: 'center',
      originY: 'center',
      left: reg.x + reg.w / 2,
      top: reg.y + reg.h / 2,
      scaleX: scale,
      scaleY: scale,
      angle: 0,
      clipPath: slotName === 'spread' ? null : clipRect,
      bcFitMode: fitMode,
    });
    imgObj.setCoords();
  }

  function refitAllCoverSlots() {
    if (!canvas) return;
    ['spread', 'front', 'back'].forEach((slot) => {
      const obj = findCoverSlotObject(slot);
      if (obj) fitSlotImageToRegion(obj, slot, obj.bcFitMode || 'cover');
    });
  }

  async function uploadCoverSlotImage(slotName, file) {
    if (!file) return;
    try {
      const opt = await prepareOptimizedImage(file);
      const existing = findCoverSlotObject(slotName);
      if (existing) {
        revokeImageKey(existing.bcOrigKey);
        canvas.remove(existing);
      }

      const fitSel = qs(`[data-slot-fit="${slotName}"]`);
      const fitMode = fitSel ? fitSel.value : 'cover';

      const fabricImg = await FabricImage.fromURL(opt.previewBlobUrl, { crossOrigin: 'anonymous' });
      const labels = { front: 'صورة الغلاف الأمامي', back: 'صورة الغلاف الخلفي', spread: 'صورة خلفية مفرودة' };

      fabricImg.set({
        bcId: generateId('slot'),
        bcName: labels[slotName] || 'صورة غلاف',
        bcRole: 'cover-slot',
        bcSlot: slotName,
        bcFitMode: fitMode,
        bcOrigKey: opt.key,
        objectCaching: true,
      });

      fitSlotImageToRegion(fabricImg, slotName, fitMode);
      canvas.add(fabricImg);

      // ترتيب صور الخلفية أسفل النصوص والعناصر دائماً
      if (slotName === 'spread') {
        canvas.sendObjectToBack(fabricImg);
      } else {
        const spreadObj = findCoverSlotObject('spread');
        canvas.sendObjectToBack(fabricImg);
        if (spreadObj) canvas.sendObjectToBack(spreadObj);
      }

      canvas.setActiveObject(fabricImg);
      canvas.requestRenderAll();
      refreshLayers();
      pushHistory();
      showToast(`تم إدراج ${labels[slotName]} بنجاح`);
    } catch (err) {
      showToast('تعذر تحميل الصورة: ' + (err.message || 'صيغة غير مدعومة'));
    }
  }

  async function placePreparedCoverSlot(slotName, prepared, options = {}) {
    if (!prepared || !prepared.origBlob) return null;
    const origBlobUrl = URL.createObjectURL(prepared.origBlob);
    const previewBlobUrl = prepared.previewBlob && prepared.previewBlob !== prepared.origBlob
      ? URL.createObjectURL(prepared.previewBlob)
      : origBlobUrl;
    const key = generateId('pdfcover');

    imageStore.set(key, {
      origBlobUrl,
      previewBlobUrl,
      origW: prepared.origW,
      origH: prepared.origH,
      previewW: prepared.previewW,
      previewH: prepared.previewH,
      isPngLike: false,
    });

    const existing = findCoverSlotObject(slotName);
    if (existing) {
      revokeImageKey(existing.bcOrigKey);
      canvas.remove(existing);
    }

    const fitSel = qs(`[data-slot-fit="${slotName}"]`);
    const fitMode = options.fitMode || (fitSel ? fitSel.value : 'cover');
    if (fitSel && options.fitMode) fitSel.value = options.fitMode;

    const fabricImg = await FabricImage.fromURL(previewBlobUrl, { crossOrigin: 'anonymous' });
    const labels = {
      front: 'غلاف أمامي (ص 1 من PDF)',
      back: 'غلاف خلفي (آخر صفحة من PDF)',
      spread: 'صورة خلفية مفرودة',
    };

    fabricImg.set({
      bcId: generateId('slot'),
      bcName: options.label || labels[slotName] || 'صورة غلاف',
      bcRole: 'cover-slot',
      bcSlot: slotName,
      bcFitMode: fitMode,
      bcOrigKey: key,
      bcAutoBackToken: options.autoBackToken || 0,
      objectCaching: true,
    });

    fitSlotImageToRegion(fabricImg, slotName, fitMode);
    canvas.add(fabricImg);

    if (slotName === 'spread') {
      canvas.sendObjectToBack(fabricImg);
    } else {
      const spreadObj = findCoverSlotObject('spread');
      canvas.sendObjectToBack(fabricImg);
      if (spreadObj) canvas.sendObjectToBack(spreadObj);
    }

    if (!options.silent) {
      canvas.requestRenderAll();
      refreshLayers();
      pushHistory();
    }
    return fabricImg;
  }

  function removeCoverSlotSilent(slotName) {
    const existing = findCoverSlotObject(slotName);
    if (!existing) return false;
    revokeImageKey(existing.bcOrigKey);
    canvas.remove(existing);
    return true;
  }

  function clearCoverSlot(slotName) {
    const existing = findCoverSlotObject(slotName);
    if (!existing) {
      showToast('لا توجد صورة في هذه الخانة.');
      return;
    }
    revokeImageKey(existing.bcOrigKey);
    canvas.remove(existing);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
    showToast('تم حذف الصورة وتنظيف الذاكرة');
  }

  /* ------------------------------------------------------------------------
     نص الكعب الذكي (يدعم +90° و -90° و عمودي متراص + هوامش الأمان)
     ------------------------------------------------------------------------ */
  function formatSpineContent(raw, orient) {
    const clean = (raw || '').trim() || 'عنوان الكتاب على الكعب';
    if (orient === 'stacked') {
      return Array.from(clean.replace(/\s+/g, ' ')).join('\n');
    }
    return clean;
  }

  function addOrUpdateSpineText() {
    const rawText = ($('spineTextInput').value || '').trim() || 'عنوان الكتاب — اسم المؤلف';
    const reg = getRegionsPx();
    const sCenterX = reg.spine.x + reg.spine.w / 2;
    const sCenterY = state.previewH / 2;
    const safePx = state.spineSafeMarginCm * state.pxPerCm;
    const usableH = Math.max(40, state.previewH - safePx * 2);
    const spineW = Math.max(12, reg.spine.w);

    let obj = canvas.getObjects().find((o) => o.bcSpineText === true);
    const formatted = formatSpineContent(rawText, state.spineOrient);
    const angle = state.spineOrient === '90' ? 90 : state.spineOrient === '-90' ? -90 : 0;
    const fontSize = clamp(Math.round(spineW * 0.52), 11, 36);

    if (obj) {
      obj.set({
        text: formatted,
        angle,
        left: sCenterX,
        top: sCenterY,
        fontSize,
        width: state.spineOrient === 'stacked' ? spineW * 0.95 : usableH,
      });
      obj.setCoords();
    } else {
      obj = new F.Textbox(formatted, {
        left: sCenterX,
        top: sCenterY,
        originX: 'center',
        originY: 'center',
        width: state.spineOrient === 'stacked' ? spineW * 0.95 : usableH,
        angle,
        fontFamily: $('txtFontFamily').value || 'Cairo',
        fontSize,
        fontWeight: '700',
        fill: $('txtFillColor').value || '#0f172a',
        textAlign: 'center',
        direction: state.direction === 'rtl' ? 'rtl' : 'ltr',
        lineHeight: state.spineOrient === 'stacked' ? 0.95 : 1.15,
        bcId: generateId('spine'),
        bcName: 'نص الكعب',
        bcRole: 'text',
        bcSpineText: true,
        bcTextDir: state.direction,
        objectCaching: true,
      });
      canvas.add(obj);
    }

    canvas.setActiveObject(obj);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
    showToast('تم تحديث نص الكعب ومحاذاة منتصفه تلقائياً');
  }

  function updateSpineTextPlacementIfPresent() {
    if (!canvas) return;
    const obj = canvas.getObjects().find((o) => o.bcSpineText === true);
    if (!obj) return;
    const reg = getRegionsPx();
    const safePx = state.spineSafeMarginCm * state.pxPerCm;
    const usableH = Math.max(40, state.previewH - safePx * 2);
    obj.set({
      left: reg.spine.x + reg.spine.w / 2,
      top: state.previewH / 2,
      width: state.spineOrient === 'stacked' ? Math.max(16, reg.spine.w * 0.95) : usableH,
    });
    obj.setCoords();
  }

  /* ------------------------------------------------------------------------
     أداة النصوص (إضافة وتعديل كامل مع RTL/LTR وظل وحدود)
     ------------------------------------------------------------------------ */
  function addTextBox(kind = 'heading') {
    const reg = getRegionsPx();
    const targetX = reg.front.x + reg.front.w / 2;
    const targetY = kind === 'heading' ? state.previewH * 0.28 : state.previewH * 0.56;
    const isRtl = state.txtDir === 'rtl';

    const tb = new F.Textbox(
      kind === 'heading'
        ? (isRtl ? 'عنوان الكتاب الرئيسي' : 'Book Main Title')
        : (isRtl ? 'اسم المؤلف أو وصف مختصر للكتاب' : 'Author Name or Subtitle'),
      {
        left: targetX,
        top: targetY,
        originX: 'center',
        originY: 'center',
        width: Math.min(reg.front.w * 0.82, 420),
        fontFamily: $('txtFontFamily').value || 'Cairo',
        fontSize: kind === 'heading' ? 44 : 24,
        fontWeight: kind === 'heading' ? '800' : '600',
        fontStyle: state.txtItalic ? 'italic' : 'normal',
        fill: $('txtFillColor').value || '#0f172a',
        textAlign: state.txtAlign,
        direction: state.txtDir,
        lineHeight: parseFloat($('txtLineHeight').value) || 1.25,
        stroke: parseFloat($('txtStrokeWidth').value) > 0 ? $('txtStrokeColor').value : null,
        strokeWidth: parseFloat($('txtStrokeWidth').value) || 0,
        paintFirst: 'stroke',
        opacity: (parseInt($('txtOpacity').value, 10) || 100) / 100,
        bcId: generateId('txt'),
        bcName: kind === 'heading' ? 'عنوان رئيسي' : 'نص فرعي',
        bcRole: 'text',
        bcTextDir: state.txtDir,
        objectCaching: true,
      }
    );

    if ($('chkTxtShadow').checked) {
      tb.set('shadow', new F.Shadow({
        color: $('txtShadowColor').value || '#000000',
        blur: parseInt($('txtShadowBlur').value, 10) || 8,
        offsetX: 2,
        offsetY: 3,
      }));
    }

    canvas.add(tb);
    canvas.setActiveObject(tb);
    canvas.requestRenderAll();
    setActiveTool('select', false);
    refreshLayers();
    pushHistory();
  }

  function applyTextControlsToActive(commit = true) {
    const obj = canvas.getActiveObject();
    const t = obj ? (obj.type || '').toLowerCase() : '';
    if (!obj || (t !== 'textbox' && t !== 'i-text' && t !== 'text')) return;

    const strokeW = parseFloat($('txtStrokeWidth').value) || 0;
    obj.set({
      fontFamily: $('txtFontFamily').value,
      fontSize: clamp(parseInt($('txtFontSize').value, 10) || 28, 8, 280),
      lineHeight: clamp(parseFloat($('txtLineHeight').value) || 1.25, 0.7, 3.2),
      fontWeight: state.txtBold ? '800' : '400',
      fontStyle: state.txtItalic ? 'italic' : 'normal',
      textAlign: state.txtAlign,
      direction: state.txtDir,
      bcTextDir: state.txtDir,
      fill: $('txtFillColor').value,
      stroke: strokeW > 0 ? $('txtStrokeColor').value : null,
      strokeWidth: strokeW,
      paintFirst: 'stroke',
      opacity: clamp((parseInt($('txtOpacity').value, 10) || 100) / 100, 0.05, 1),
      shadow: $('chkTxtShadow').checked
        ? new F.Shadow({
            color: $('txtShadowColor').value,
            blur: parseInt($('txtShadowBlur').value, 10) || 0,
            offsetX: 2,
            offsetY: 3,
          })
        : null,
    });
    obj.initDimensions();
    obj.setCoords();
    canvas.requestRenderAll();
    if (commit) pushHistory();
  }

  /* ------------------------------------------------------------------------
     أشكال وأشرطة للملازم والكتب + لوجو مقصوص + أيقونات + QR / Barcode
     ------------------------------------------------------------------------ */
  function addShape(kind) {
    const reg = getRegionsPx();
    const fill = $('shapeFillColor').value || '#06b6d4';
    const strokeW = parseInt($('shapeStrokeWidth').value, 10) || 0;
    const stroke = strokeW > 0 ? ($('shapeStrokeColor').value || '#0b192c') : null;
    const fx = reg.front.x + reg.front.w / 2;
    const fy = state.previewH / 2;
    let obj = null;

    if (kind === 'rect' || kind === 'roundrect') {
      obj = new F.Rect({
        left: fx,
        top: fy,
        originX: 'center',
        originY: 'center',
        width: 220,
        height: 120,
        rx: kind === 'roundrect' ? 18 : 0,
        ry: kind === 'roundrect' ? 18 : 0,
        fill,
        stroke,
        strokeWidth: strokeW,
        bcId: generateId('shp'),
        bcName: kind === 'roundrect' ? 'مستطيل ناعم' : 'مستطيل',
        bcRole: 'shape',
        objectCaching: true,
      });
    } else if (kind === 'circle') {
      obj = new F.Circle({
        left: fx,
        top: fy,
        originX: 'center',
        originY: 'center',
        radius: 75,
        fill,
        stroke,
        strokeWidth: strokeW,
        bcId: generateId('shp'),
        bcName: 'دائرة',
        bcRole: 'shape',
        objectCaching: true,
      });
    } else if (kind === 'line') {
      obj = new F.Rect({
        left: fx,
        top: fy,
        originX: 'center',
        originY: 'center',
        width: 260,
        height: Math.max(4, strokeW || 5),
        rx: 2,
        ry: 2,
        fill,
        bcId: generateId('shp'),
        bcName: 'خط فاصل',
        bcRole: 'shape',
        objectCaching: true,
      });
    } else if (kind === 'bottom-ribbon') {
      const ribbonH = Math.round(state.previewH * 0.11);
      obj = new F.Rect({
        left: state.previewW / 2,
        top: state.previewH - ribbonH / 2,
        originX: 'center',
        originY: 'center',
        width: state.previewW,
        height: ribbonH,
        fill,
        stroke,
        strokeWidth: strokeW,
        bcId: generateId('shp'),
        bcName: 'شريط سفلي كامل',
        bcRole: 'shape',
        objectCaching: true,
      });
    } else if (kind === 'front-ribbon') {
      const ribbonH = Math.round(state.previewH * 0.11);
      obj = new F.Rect({
        left: reg.front.x + reg.front.w / 2,
        top: state.previewH - ribbonH / 2,
        originX: 'center',
        originY: 'center',
        width: reg.front.w,
        height: ribbonH,
        fill,
        stroke,
        strokeWidth: strokeW,
        bcId: generateId('shp'),
        bcName: 'شريط سفلي للأمامي',
        bcRole: 'shape',
        objectCaching: true,
      });
    } else if (kind === 'spine-band') {
      const bandH = Math.round(state.previewH * 0.08);
      obj = new F.Rect({
        left: reg.spine.x + reg.spine.w / 2,
        top: state.previewH * 0.84,
        originX: 'center',
        originY: 'center',
        width: Math.max(16, reg.spine.w),
        height: bandH,
        fill,
        bcId: generateId('shp'),
        bcName: 'شريط زخرفي للكعب',
        bcRole: 'shape',
        objectCaching: true,
      });
    }

    if (obj) {
      canvas.add(obj);
      canvas.setActiveObject(obj);
      canvas.requestRenderAll();
      setActiveTool('select', false);
      refreshLayers();
      pushHistory();
    }
  }

  function applyCropShapeToImage(imgObj, cropShape) {
    if (!imgObj || imgObj.bcRole === 'cover-slot') return;
    const w = imgObj.width || 100;
    const h = imgObj.height || 100;
    const side = Math.min(w, h);
    if (cropShape === 'circle') {
      imgObj.set({
        clipPath: new F.Circle({
          radius: side / 2,
          originX: 'center',
          originY: 'center',
        }),
        bcCropShape: 'circle',
      });
    } else if (cropShape === 'oval') {
      imgObj.set({
        clipPath: new F.Ellipse({
          rx: w / 2,
          ry: h / 2,
          originX: 'center',
          originY: 'center',
        }),
        bcCropShape: 'oval',
      });
    } else if (cropShape === 'square') {
      imgObj.set({
        clipPath: new F.Rect({
          width: side,
          height: side,
          rx: side * 0.06,
          ry: side * 0.06,
          originX: 'center',
          originY: 'center',
        }),
        bcCropShape: 'square',
      });
    } else if (cropShape === 'roundrect') {
      const r = side * 0.14;
      imgObj.set({
        clipPath: new F.Rect({
          width: w,
          height: h,
          rx: r,
          ry: r,
          originX: 'center',
          originY: 'center',
        }),
        bcCropShape: 'roundrect',
      });
    } else if (cropShape === 'diamond') {
      const half = side / 2;
      imgObj.set({
        clipPath: new F.Polygon(
          [
            { x: 0, y: -half },
            { x: half, y: 0 },
            { x: 0, y: half },
            { x: -half, y: 0 },
          ],
          { originX: 'center', originY: 'center' }
        ),
        bcCropShape: 'diamond',
      });
    } else if (cropShape === 'hexagon') {
      const rad = side / 2;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 2;
        pts.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad });
      }
      imgObj.set({
        clipPath: new F.Polygon(pts, { originX: 'center', originY: 'center' }),
        bcCropShape: 'hexagon',
      });
    } else {
      imgObj.set({ clipPath: null, bcCropShape: 'none' });
    }
    imgObj.dirty = true;
    imgObj.setCoords();
    canvas.requestRenderAll();
  }

  async function uploadLogoImage(file) {
    if (!file) return;
    try {
      const opt = await prepareOptimizedImage(file);
      const img = await FabricImage.fromURL(opt.previewBlobUrl, { crossOrigin: 'anonymous' });
      const reg = getRegionsPx();
      const targetMax = Math.min(200, reg.front.w * 0.42);
      const sc = targetMax / Math.max(img.width || 1, img.height || 1);

      img.set({
        left: reg.front.x + reg.front.w / 2,
        top: state.previewH * 0.16,
        originX: 'center',
        originY: 'center',
        scaleX: sc,
        scaleY: sc,
        bcId: generateId('logo'),
        bcName: 'شعار / صورة',
        bcRole: 'asset',
        bcOrigKey: opt.key,
        bcCropShape: state.logoCropShape,
        objectCaching: true,
      });

      applyCropShapeToImage(img, state.logoCropShape);
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      setActiveTool('select', false);
      refreshLayers();
      pushHistory();
      showToast('تمت إضافة الشعار بنجاح');
    } catch (err) {
      showToast('تعذر تحميل الشعار: ' + (err.message || ''));
    }
  }

  function addPresetIcon(iconKey) {
    const codes = window.BookCoverCodes;
    if (!codes || !codes.ICON_SVGS[iconKey]) return;
    const spec = codes.ICON_SVGS[iconKey];
    const color = $('iconColorInput').value || '#06b6d4';
    const reg = getRegionsPx();

    const pathObj = new F.Path(spec.path, {
      left: reg.front.x + reg.front.w / 2,
      top: state.previewH * 0.78,
      originX: 'center',
      originY: 'center',
      fill: color,
      scaleX: 2.5,
      scaleY: 2.5,
      bcId: generateId('icon'),
      bcName: spec.label,
      bcRole: 'asset',
      objectCaching: true,
    });

    canvas.add(pathObj);
    canvas.setActiveObject(pathObj);
    canvas.requestRenderAll();
    setActiveTool('select', false);
    refreshLayers();
    pushHistory();
  }

  async function addQrCodeToCanvas() {
    const text = ($('qrDataInput').value || '').trim();
    if (!text) {
      showToast('أدخل رابطاً أو رقم هاتف لتوليد رمز QR.');
      return;
    }
    try {
      const dataUrl = window.BookCoverCodes.renderQrDataUrl(
        text,
        $('qrFgColor').value,
        $('qrBgColor').value,
        600
      );
      const img = await FabricImage.fromURL(dataUrl);
      const reg = getRegionsPx();
      const targetSize = Math.min(130, reg.back.w * 0.3);
      const sc = targetSize / (img.width || 600);
      img.set({
        left: reg.back.x + reg.back.w * 0.25,
        top: state.previewH * 0.82,
        originX: 'center',
        originY: 'center',
        scaleX: sc,
        scaleY: sc,
        bcId: generateId('qr'),
        bcName: 'رمز QR Code',
        bcRole: 'code',
        objectCaching: true,
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      setActiveTool('select', false);
      refreshLayers();
      pushHistory();
      showToast('تم إدراج QR Code قابل للمسح على الغلاف الخلفي');
    } catch (err) {
      showToast(err.message || 'تعذر توليد رمز QR');
    }
  }

  async function addBarcodeToCanvas() {
    const text = ($('barcodeDataInput').value || '').trim() || '978-977-0012-34';
    try {
      const dataUrl = window.BookCoverCodes.renderBarcodeDataUrl(
        text,
        $('bcFgColor').value,
        $('bcBgColor').value
      );
      const img = await FabricImage.fromURL(dataUrl);
      const reg = getRegionsPx();
      const targetW = Math.min(200, reg.back.w * 0.42);
      const sc = targetW / (img.width || 720);
      img.set({
        left: reg.back.x + reg.back.w * 0.72,
        top: state.previewH * 0.84,
        originX: 'center',
        originY: 'center',
        scaleX: sc,
        scaleY: sc,
        bcId: generateId('barcode'),
        bcName: 'Barcode ' + text.slice(0, 12),
        bcRole: 'code',
        objectCaching: true,
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.requestRenderAll();
      setActiveTool('select', false);
      refreshLayers();
      pushHistory();
      showToast('تم إدراج Barcode بنجاح');
    } catch (err) {
      showToast('تعذر توليد الباركود');
    }
  }

  /* ------------------------------------------------------------------------
     أدوات المسح والتغطية الشبيهة بالفوتوشوب:
     1) قطّارة لون (Eyedropper مع متوسط للألوان القريبة)
     2) فرشاة تغطية ناعمة (Soft Brush)
     3) مستطيل تغطية سريع (سحب أو زر)
     4) أداة Clone Stamp (Alt+Click لتحديد المصدر + نسخ ناعم)
     5) ممحاة للطبقات المضافة فقط
     ------------------------------------------------------------------------ */
  function setRetouchColor(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    state.retouchColor = hex.toLowerCase();
    $('retouchColorInput').value = state.retouchColor;
    $('retouchColorHex').value = state.retouchColor;
    $('retouchColorSwatch').style.backgroundColor = state.retouchColor;
    configureBrush();
  }

  function configureBrush() {
    if (!canvas) return;
    let brush = canvas.freeDrawingBrush;
    if (!brush || !(brush instanceof F.PencilBrush)) {
      brush = new F.PencilBrush(canvas);
      canvas.freeDrawingBrush = brush;
    }
    const rgba = hexToRgba(state.retouchColor, state.brushOpacity);
    brush.width = state.brushSize;
    brush.color = rgba;
    brush.shadow = state.brushBlur > 0
      ? new F.Shadow({
          color: rgba,
          blur: state.brushBlur,
          offsetX: 0,
          offsetY: 0,
          affectStroke: true,
        })
      : null;
  }

  function applyPickedColorToTarget(hex, target = 'retouch') {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const clean = hex.toLowerCase();

    if (target === 'bgColor1' || target === 'autoBg') {
      state.bgType = 'solid';
      state.bgColor1 = clean;
      if (autoBook.active) {
        autoBook.swatchMode = 'custom';
        autoBook.customHex = clean;
        applyAutoBookBackAndColors(true);
      } else {
        syncSetupInputsFromState();
        applyBackground(true);
      }
      showToast(`تم اقتباس اللون ${clean.toUpperCase()} وتطبيقه كلون للخلفية`);
      return;
    }

    if (target === 'bgGradStart') {
      state.bgType = 'gradient';
      state.bgGradStart = clean;
      syncSetupInputsFromState();
      applyBackground(true);
      showToast(`تم تطبيق اللون ${clean.toUpperCase()} كاللون الأول للتدرج`);
      return;
    }

    if (target === 'bgGradEnd') {
      state.bgType = 'gradient';
      state.bgGradEnd = clean;
      syncSetupInputsFromState();
      applyBackground(true);
      showToast(`تم تطبيق اللون ${clean.toUpperCase()} كاللون الثاني للتدرج`);
      return;
    }

    setRetouchColor(clean);
    showToast(`تم التقاط اللون ${clean.toUpperCase()} وتطبيقه على أدوات التغطية`);
  }

  function activateCanvasEyedropperFor(target = 'retouch') {
    state.eyedropperTarget = target;
    setActiveTool('eyedropper', target === 'retouch');
    const msgs = {
      bgColor1: 'انقر على أي نقطة في الغلاف لاقتباس لونها وجعله لون الخلفية',
      autoBg: 'انقر على أي نقطة في الغلاف لاقتباس لونها وتطبيقه على الكعب والضهر',
      bgGradStart: 'انقر على أي نقطة في الغلاف لالتقاط اللون الأول للتدرج',
      bgGradEnd: 'انقر على أي نقطة في الغلاف لالتقاط اللون الثاني للتدرج',
      retouch: 'انقر على أي نقطة في الصورة لالتقاط لونها بدقة',
    };
    const hint = msgs[target] || msgs.retouch;
    $('stToolHint').textContent = hint;
    showToast(hint);
  }

  async function openScreenEyedropperFor(target = 'bgColor1') {
    if (typeof window.EyeDropper === 'function') {
      try {
        const dropper = new window.EyeDropper();
        const result = await dropper.open();
        if (result && result.sRGBHex) {
          applyPickedColorToTarget(result.sRGBHex, target);
        }
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    // متصفح لا يدعم EyeDropper للشاشة الخارجية ← نتحول تلقائياً لقطّارة الغلاف
    activateCanvasEyedropperFor(target);
  }

  function pickColorAtScenePoint(pt) {
    const snap = canvas.toCanvasElement(1);
    const ctx = snap.getContext('2d', { willReadFrequently: true });
    const cx = clamp(Math.round(pt.x), 0, snap.width - 1);
    const cy = clamp(Math.round(pt.y), 0, snap.height - 1);
    const rad = state.eyedropperRadius || 0;
    const x0 = clamp(cx - rad, 0, snap.width - 1);
    const y0 = clamp(cy - rad, 0, snap.height - 1);
    const x1 = clamp(cx + rad, 0, snap.width - 1);
    const y1 = clamp(cy + rad, 0, snap.height - 1);
    const w = Math.max(1, x1 - x0 + 1);
    const h = Math.max(1, y1 - y0 + 1);

    const data = ctx.getImageData(x0, y0, w, h).data;
    let r = 0, g = 0, b = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      count++;
    }
    const hex = count > 0 ? rgbToHex(r / count, g / count, b / count) : '#ffffff';
    const target = state.eyedropperTarget || 'retouch';
    applyPickedColorToTarget(hex, target);
    if (target !== 'retouch') {
      state.eyedropperTarget = 'retouch';
      setActiveTool('select', false);
    }
  }

  function insertCoverRect(left, top, width, height) {
    const w = Math.max(12, width);
    const h = Math.max(10, height);
    const blur = state.coverBoxBlur;
    const rad = state.coverBoxRadius;
    const rect = new F.Rect({
      left: left + w / 2,
      top: top + h / 2,
      originX: 'center',
      originY: 'center',
      width: w,
      height: h,
      rx: rad,
      ry: rad,
      fill: state.retouchColor,
      shadow: blur > 0
        ? new F.Shadow({ color: state.retouchColor, blur, offsetX: 0, offsetY: 0 })
        : null,
      bcId: generateId('mask'),
      bcName: 'مستطيل تغطية',
      bcRole: 'retouch',
      objectCaching: true,
    });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
  }

  // رسم مؤشر Clone Stamp ومعاينة السحب على طبقة Tool Overlay
  function renderToolOverlay() {
    if (!toolCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.round(state.previewW * state.zoom);
    const cssH = Math.round(state.previewH * state.zoom);
    const ctx = toolCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const z = state.zoom;

    // معاينة سحب مستطيل التغطية
    if (coverBoxDrag) {
      const x = Math.min(coverBoxDrag.x0, coverBoxDrag.x1) * z;
      const y = Math.min(coverBoxDrag.y0, coverBoxDrag.y1) * z;
      const w = Math.abs(coverBoxDrag.x1 - coverBoxDrag.x0) * z;
      const h = Math.abs(coverBoxDrag.y1 - coverBoxDrag.y0) * z;
      ctx.save();
      ctx.fillStyle = hexToRgba(state.retouchColor, 0.75);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    }

    // معاينة ضربة Clone Stamp الجارية + علامة نقطة المصدر
    if (cloneStroke && cloneStroke.stampCanvas) {
      ctx.drawImage(cloneStroke.stampCanvas, 0, 0, cssW, cssH);
    }

    if (state.activeTool === 'clone' && state.cloneSource) {
      const sx = (cloneStroke ? cloneStroke.curSrcX : state.cloneSource.x) * z;
      const sy = (cloneStroke ? cloneStroke.curSrcY : state.cloneSource.y) * z;
      const r = Math.max(8, (state.cloneSize / 2) * z);
      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.moveTo(sx - 8, sy);
      ctx.lineTo(sx + 8, sy);
      ctx.moveTo(sx, sy - 8);
      ctx.lineTo(sx, sy + 8);
      ctx.stroke();
      ctx.restore();
    }

    // معاينة مربع القص متعدد المهام مع تعتيم الخارج وشبكة التثليث ومقابض الزوايا
    if (state.activeTool === 'crop' && cropBox && cropBox.w > 2 && cropBox.h > 2) {
      const x = cropBox.x * z;
      const y = cropBox.y * z;
      const w = cropBox.w * z;
      const h = cropBox.h * z;

      ctx.save();
      // تعتيم المناطق خارج مربع القص
      ctx.fillStyle = 'rgba(7, 18, 34, 0.56)';
      ctx.fillRect(0, 0, cssW, Math.max(0, y));
      ctx.fillRect(0, y + h, cssW, Math.max(0, cssH - (y + h)));
      ctx.fillRect(0, y, Math.max(0, x), h);
      ctx.fillRect(x + w, y, Math.max(0, cssW - (x + w)), h);

      // شبكة التثليث داخل مربع القص
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + w / 3, y);
      ctx.lineTo(x + w / 3, y + h);
      ctx.moveTo(x + (w * 2) / 3, y);
      ctx.lineTo(x + (w * 2) / 3, y + h);
      ctx.moveTo(x, y + h / 3);
      ctx.lineTo(x + w, y + h / 3);
      ctx.moveTo(x, y + (h * 2) / 3);
      ctx.lineTo(x + w, y + (h * 2) / 3);
      ctx.stroke();

      // الإطار الرئيسي
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      // مقابض الزوايا الأربع
      const hs = 9;
      const corners = [
        [x, y],
        [x + w, y],
        [x, y + h],
        [x + w, y + h],
      ];
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0891b2';
      ctx.lineWidth = 2;
      corners.forEach(([cx, cy]) => {
        ctx.fillRect(cx - hs / 2, cy - hs / 2, hs, hs);
        ctx.strokeRect(cx - hs / 2, cy - hs / 2, hs, hs);
      });

      // شارة المقاس المباشر بالسنتيمتر
      const wCm = (cropBox.w / Math.max(1, state.pxPerCm)).toFixed(1);
      const hCm = (cropBox.h / Math.max(1, state.pxPerCm)).toFixed(1);
      const lbl = `${wCm} × ${hCm} سم`;
      ctx.font = '700 11.5px Cairo, sans-serif';
      const tw = ctx.measureText(lbl).width + 14;
      const lx = clamp(x + w / 2 - tw / 2, 6, Math.max(6, cssW - tw - 6));
      const ly = y > 28 ? y - 24 : y + 6;
      ctx.fillStyle = 'rgba(7, 18, 34, 0.9)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, lx + tw / 2, ly + 10.5);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     محرك القص متعدد المهام (قص فعلي 300 DPI + استخراج كطبقة + قص هوامش بيضاء + تدوير/قلب)
     ------------------------------------------------------------------------ */
  function isFabricImageObj(obj) {
    if (!obj) return false;
    const t = (obj.type || '').toLowerCase();
    return t === 'image' || obj instanceof FabricImage;
  }

  function resolveCropTargetImage() {
    if (!canvas) return null;
    const sel = $('cropTargetSelect') ? $('cropTargetSelect').value : 'auto';
    if (sel === 'front' || sel === 'back' || sel === 'spread') {
      return findCoverSlotObject(sel);
    }
    const active = canvas.getActiveObject();
    if (sel === 'active') {
      if (isFabricImageObj(active)) return active;
      if (lastSelectedImageObj && canvas.getObjects().includes(lastSelectedImageObj)) {
        return lastSelectedImageObj;
      }
      return null;
    }
    // تلقائي: العنصر المحدد ← آخر صورة محددة ← الأمامي ← الخلفي ← المفرود ← أعلى صورة
    if (isFabricImageObj(active)) return active;
    if (lastSelectedImageObj && canvas.getObjects().includes(lastSelectedImageObj)) {
      return lastSelectedImageObj;
    }
    return (
      findCoverSlotObject('front') ||
      findCoverSlotObject('back') ||
      findCoverSlotObject('spread') ||
      canvas.getObjects().slice().reverse().find(isFabricImageObj) ||
      null
    );
  }

  function getCropAspectRatioValue() {
    const r = state.cropRatio || 'free';
    if (r === '1:1') return 1;
    if (r === '3:4') return 3 / 4;
    if (r === '2:3') return 2 / 3;
    if (r === '16:9') return 16 / 9;
    if (r === 'cover') {
      const reg = getRegionsPx();
      return reg.front.w / Math.max(1, reg.front.h);
    }
    return null;
  }

  function updateCropStatusUI() {
    const statusEl = $('cropBoxStatus');
    const hasBox = !!(cropBox && cropBox.w > 8 && cropBox.h > 8);
    if ($('btnApplyCropImage')) $('btnApplyCropImage').disabled = !hasBox;
    if ($('btnExtractCropLayer')) $('btnExtractCropLayer').disabled = !hasBox;
    if ($('btnClearCropRegion')) $('btnClearCropRegion').disabled = !hasBox;
    if ($('btnCancelCropBox')) $('btnCancelCropBox').disabled = !hasBox;
    if (!statusEl) return;

    const target = resolveCropTargetImage();
    const targetName = target ? (target.bcName || 'صورة') : 'لا توجد صورة بعد';
    if (hasBox) {
      const wCm = (cropBox.w / Math.max(1, state.pxPerCm)).toFixed(1);
      const hCm = (cropBox.h / Math.max(1, state.pxPerCm)).toFixed(1);
      statusEl.textContent = `التحديد: ${wCm} × ${hCm} سم • المستهدف: ${targetName} (اضغط Enter للتطبيق)`;
    } else {
      statusEl.textContent = `المستهدف: ${targetName} — اسحب بالماوس على الغلاف لتحديد منطقة القص.`;
    }
  }

  function clearCropBox() {
    cropBox = null;
    cropDrag = null;
    updateCropStatusUI();
    renderToolOverlay();
  }

  function hitTestCropBox(pt) {
    if (!cropBox || cropBox.w < 4 || cropBox.h < 4) return null;
    const tol = Math.max(10, 14 / Math.max(0.25, state.zoom));
    const { x, y, w, h } = cropBox;
    const corners = [
      { mode: 'nw', cx: x, cy: y },
      { mode: 'ne', cx: x + w, cy: y },
      { mode: 'sw', cx: x, cy: y + h },
      { mode: 'se', cx: x + w, cy: y + h },
    ];
    for (let i = 0; i < corners.length; i++) {
      if (Math.abs(pt.x - corners[i].cx) <= tol && Math.abs(pt.y - corners[i].cy) <= tol) {
        return corners[i].mode;
      }
    }
    if (pt.x >= x && pt.x <= x + w && pt.y >= y && pt.y <= y + h) {
      return 'move';
    }
    return null;
  }

  function normalizeBoxWithRatio(x0, y0, x1, y1, ratio) {
    const sx = x1 >= x0 ? 1 : -1;
    const sy = y1 >= y0 ? 1 : -1;
    let w = Math.abs(x1 - x0);
    let h = Math.abs(y1 - y0);
    if (ratio && ratio > 0) {
      if (w / Math.max(1, h) > ratio) {
        h = w / ratio;
      } else {
        w = h * ratio;
      }
    }
    let rx = sx >= 0 ? x0 : x0 - w;
    let ry = sy >= 0 ? y0 : y0 - h;
    // إبقاء المربع داخل حدود مساحة الغلاف
    if (rx < 0) { w += rx; rx = 0; }
    if (ry < 0) { h += ry; ry = 0; }
    if (rx + w > state.previewW) w = state.previewW - rx;
    if (ry + h > state.previewH) h = state.previewH - ry;
    return { x: Math.max(0, rx), y: Math.max(0, ry), w: Math.max(0, w), h: Math.max(0, h) };
  }

  function sceneToImageLocalPx(imgObj, sx, sy) {
    const m = imgObj.calcTransformMatrix();
    const det = m[0] * m[3] - m[1] * m[2];
    if (Math.abs(det) < 1e-8) return { x: 0, y: 0 };
    const dx = sx - m[4];
    const dy = sy - m[5];
    const lx = (dx * m[3] - dy * m[2]) / det;
    const ly = (-dx * m[1] + dy * m[0]) / det;
    return {
      x: lx + (imgObj.width || 0) / 2,
      y: ly + (imgObj.height || 0) / 2,
    };
  }

  async function loadFullResElementForImage(imgObj) {
    const entry = imgObj && imgObj.bcOrigKey ? imageStore.get(imgObj.bcOrigKey) : null;
    if (entry && entry.origBlobUrl) {
      try {
        const el = await loadHtmlImage(entry.origBlobUrl);
        return { el, isPngLike: !!entry.isPngLike };
      } catch (_) {
        // نستخدم العنصر الحالي كبديل
      }
    }
    const el = imgObj && imgObj.getElement ? imgObj.getElement() : null;
    return { el, isPngLike: imgObj && imgObj.bcRole !== 'cover-slot' };
  }

  async function buildPreparedBlobsFromCanvas(srcCanvas, isPngLike) {
    const origW = srcCanvas.width;
    const origH = srcCanvas.height;
    const mime = isPngLike ? 'image/png' : 'image/jpeg';
    const quality = isPngLike ? undefined : 0.94;
    const origBlob = await new Promise((res) => srcCanvas.toBlob(res, mime, quality));

    let previewBlob = origBlob;
    let previewW = origW;
    let previewH = origH;
    const maxDim = Math.max(origW, origH);
    if (maxDim > 1400) {
      const sc = 1350 / maxDim;
      previewW = Math.max(1, Math.round(origW * sc));
      previewH = Math.max(1, Math.round(origH * sc));
      const pv = document.createElement('canvas');
      pv.width = previewW;
      pv.height = previewH;
      const pctx = pv.getContext('2d');
      pctx.imageSmoothingEnabled = true;
      pctx.imageSmoothingQuality = 'high';
      pctx.drawImage(srcCanvas, 0, 0, previewW, previewH);
      previewBlob = (await new Promise((res) => pv.toBlob(res, mime, isPngLike ? undefined : 0.9))) || origBlob;
    }
    return { origBlob, previewBlob, origW, origH, previewW, previewH, isPngLike };
  }

  async function cropImageObjByNormalizedRect(imgObj, u0, v0, u1, v1, targetSceneBox = null) {
    const nu0 = clamp(Math.min(u0, u1), 0, 0.98);
    const nv0 = clamp(Math.min(v0, v1), 0, 0.98);
    const nu1 = clamp(Math.max(u0, u1), nu0 + 0.02, 1);
    const nv1 = clamp(Math.max(v0, v1), nv0 + 0.02, 1);

    const { el, isPngLike } = await loadFullResElementForImage(imgObj);
    if (!el) throw new Error('تعذر قراءة الصورة للقص.');

    const fullW = el.naturalWidth || el.width || imgObj.width || 1;
    const fullH = el.naturalHeight || el.height || imgObj.height || 1;
    const sx = Math.round(nu0 * fullW);
    const sy = Math.round(nv0 * fullH);
    const sw = Math.max(4, Math.round((nu1 - nu0) * fullW));
    const sh = Math.max(4, Math.round((nv1 - nv0) * fullH));

    const out = document.createElement('canvas');
    out.width = sw;
    out.height = sh;
    const octx = out.getContext('2d');
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(el, sx, sy, sw, sh, 0, 0, sw, sh);

    const prepared = await buildPreparedBlobsFromCanvas(out, isPngLike);

    if (imgObj.bcRole === 'cover-slot') {
      await placePreparedCoverSlot(imgObj.bcSlot, prepared, {
        fitMode: imgObj.bcFitMode || 'cover',
        silent: false,
      });
      return;
    }

    // تحديث صورة/شعار مضاف مع الحفاظ على موقعه بدقة
    const origBlobUrl = URL.createObjectURL(prepared.origBlob);
    const previewBlobUrl = prepared.previewBlob !== prepared.origBlob
      ? URL.createObjectURL(prepared.previewBlob)
      : origBlobUrl;
    const key = generateId('cropimg');
    imageStore.set(key, {
      origBlobUrl,
      previewBlobUrl,
      origW: prepared.origW,
      origH: prepared.origH,
      previewW: prepared.previewW,
      previewH: prepared.previewH,
      isPngLike: prepared.isPngLike,
    });

    const newEl = await loadHtmlImage(previewBlobUrl);
    revokeImageKey(imgObj.bcOrigKey);
    const prevLeft = imgObj.left;
    const prevTop = imgObj.top;
    const prevScaleX = imgObj.scaleX || 1;
    const prevScaleY = imgObj.scaleY || 1;

    imgObj.setElement(newEl);
    imgObj.set({
      bcOrigKey: key,
      left: targetSceneBox ? targetSceneBox.x + targetSceneBox.w / 2 : prevLeft,
      top: targetSceneBox ? targetSceneBox.y + targetSceneBox.h / 2 : prevTop,
      scaleX: targetSceneBox ? targetSceneBox.w / Math.max(1, newEl.naturalWidth || newEl.width) : prevScaleX,
      scaleY: targetSceneBox ? targetSceneBox.h / Math.max(1, newEl.naturalHeight || newEl.height) : prevScaleY,
      dirty: true,
    });
    if (imgObj.bcCropShape && imgObj.bcCropShape !== 'none') {
      applyCropShapeToImage(imgObj, imgObj.bcCropShape);
    }
    imgObj.setCoords();
    canvas.setActiveObject(imgObj);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
  }

  async function applyCropToTargetImage() {
    if (!cropBox || cropBox.w < 8 || cropBox.h < 8) {
      showToast('اسحب أولاً لتحديد مربع القص على اللوحة.');
      return;
    }
    const target = resolveCropTargetImage();
    if (!target) {
      showToast('لا توجد صورة مستهدفة للقص — ارفع صورة غلاف أو حدّد شعاراً أولاً.');
      return;
    }

    const corners = [
      sceneToImageLocalPx(target, cropBox.x, cropBox.y),
      sceneToImageLocalPx(target, cropBox.x + cropBox.w, cropBox.y),
      sceneToImageLocalPx(target, cropBox.x, cropBox.y + cropBox.h),
      sceneToImageLocalPx(target, cropBox.x + cropBox.w, cropBox.y + cropBox.h),
    ];
    const iw = Math.max(1, target.width || 1);
    const ih = Math.max(1, target.height || 1);
    const minX = Math.max(0, Math.min(...corners.map((c) => c.x)));
    const maxX = Math.min(iw, Math.max(...corners.map((c) => c.x)));
    const minY = Math.max(0, Math.min(...corners.map((c) => c.y)));
    const maxY = Math.min(ih, Math.max(...corners.map((c) => c.y)));

    if (maxX - minX < 8 || maxY - minY < 8) {
      showToast('مربع القص خارج حدود الصورة المستهدفة — حرّكه فوق الصورة.');
      return;
    }

    try {
      await cropImageObjByNormalizedRect(target, minX / iw, minY / ih, maxX / iw, maxY / ih, cropBox);
      clearCropBox();
      setActiveTool('select', false);
      showToast('تم قص الصورة بدقة الطباعة بنجاح');
    } catch (err) {
      showToast('تعذر قص الصورة: ' + (err.message || ''));
    }
  }

  async function extractCropRegionToNewLayer() {
    if (!cropBox || cropBox.w < 8 || cropBox.h < 8) {
      showToast('اسحب أولاً لتحديد الجزء المراد استخراجه.');
      return;
    }
    const mult = 2;
    canvas.discardActiveObject();
    const snap = canvas.toCanvasElement(mult);
    const sx = clamp(Math.round(cropBox.x * mult), 0, snap.width - 1);
    const sy = clamp(Math.round(cropBox.y * mult), 0, snap.height - 1);
    const sw = clamp(Math.round(cropBox.w * mult), 4, snap.width - sx);
    const sh = clamp(Math.round(cropBox.h * mult), 4, snap.height - sy);

    const out = document.createElement('canvas');
    out.width = sw;
    out.height = sh;
    out.getContext('2d').drawImage(snap, sx, sy, sw, sh, 0, 0, sw, sh);

    const prepared = await buildPreparedBlobsFromCanvas(out, true);
    const origBlobUrl = URL.createObjectURL(prepared.origBlob);
    const previewBlobUrl = prepared.previewBlob !== prepared.origBlob
      ? URL.createObjectURL(prepared.previewBlob)
      : origBlobUrl;
    const key = generateId('extract');
    imageStore.set(key, {
      origBlobUrl,
      previewBlobUrl,
      origW: prepared.origW,
      origH: prepared.origH,
      previewW: prepared.previewW,
      previewH: prepared.previewH,
      isPngLike: true,
    });

    const img = await FabricImage.fromURL(previewBlobUrl, { crossOrigin: 'anonymous' });
    const scX = cropBox.w / Math.max(1, img.width || 1);
    const scY = cropBox.h / Math.max(1, img.height || 1);
    img.set({
      left: clamp(cropBox.x + cropBox.w / 2 + 14, 20, state.previewW - 20),
      top: clamp(cropBox.y + cropBox.h / 2 + 14, 20, state.previewH - 20),
      originX: 'center',
      originY: 'center',
      scaleX: scX,
      scaleY: scY,
      bcId: generateId('extract'),
      bcName: 'جزء مقصوص',
      bcRole: 'asset',
      bcOrigKey: key,
      bcCropShape: 'none',
      objectCaching: true,
    });
    canvas.add(img);
    canvas.setActiveObject(img);
    lastSelectedImageObj = img;
    clearCropBox();
    setActiveTool('select', false);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
    showToast('تم استخراج الجزء المحدد كصورة مستقلة يمكنك تحريكها وتكبيرها بحرية');
  }

  function clearCropRegionWithBackground() {
    if (!cropBox || cropBox.w < 6 || cropBox.h < 6) return;
    const fillHex = state.bgType === 'solid' ? state.bgColor1 : state.bgGradStart;
    const rect = new F.Rect({
      left: cropBox.x + cropBox.w / 2,
      top: cropBox.y + cropBox.h / 2,
      originX: 'center',
      originY: 'center',
      width: cropBox.w,
      height: cropBox.h,
      fill: fillHex,
      rx: 2,
      ry: 2,
      bcId: generateId('cropmask'),
      bcName: 'تفريغ منطقة (قص)',
      bcRole: 'retouch',
      objectCaching: true,
    });
    canvas.add(rect);
    clearCropBox();
    setActiveTool('select', false);
    canvas.setActiveObject(rect);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
    showToast('تم مسح المنطقة المحددة وملؤها بلون الخلفية');
  }

  async function autoTrimWhiteMarginsOnTarget() {
    const target = resolveCropTargetImage();
    if (!target) {
      showToast('اختر أو ارفع صورة أولاً لقص الهوامش البيضاء منها.');
      return;
    }
    try {
      const { el } = await loadFullResElementForImage(target);
      if (!el) throw new Error('تعذر قراءة الصورة.');
      const origW = el.naturalWidth || el.width || 1;
      const origH = el.naturalHeight || el.height || 1;
      const scale = Math.min(1, 600 / Math.max(origW, origH));
      const aw = Math.max(16, Math.round(origW * scale));
      const ah = Math.max(16, Math.round(origH * scale));
      const c = document.createElement('canvas');
      c.width = aw;
      c.height = ah;
      const actx = c.getContext('2d', { willReadFrequently: true });
      actx.fillStyle = '#ffffff';
      actx.fillRect(0, 0, aw, ah);
      actx.drawImage(el, 0, 0, aw, ah);
      const data = actx.getImageData(0, 0, aw, ah).data;

      let minX = aw, minY = ah, maxX = -1, maxY = -1;
      for (let y = 0; y < ah; y++) {
        for (let x = 0; x < aw; x++) {
          const idx = (y * aw + x) * 4;
          if (data[idx + 3] > 20 && (data[idx] < 242 || data[idx + 1] < 242 || data[idx + 2] < 242)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) {
        showToast('الصورة بيضاء بالكامل ولا توجد هوامش قابلة للقص.');
        return;
      }
      const pad = 1;
      const u0 = Math.max(0, (minX - pad) / aw);
      const v0 = Math.max(0, (minY - pad) / ah);
      const u1 = Math.min(1, (maxX + 1 + pad) / aw);
      const v1 = Math.min(1, (maxY + 1 + pad) / ah);

      if (u0 < 0.008 && v0 < 0.008 && u1 > 0.992 && v1 > 0.992) {
        showToast('الصورة لا تحتوي على هوامش بيضاء زائدة.');
        return;
      }

      await cropImageObjByNormalizedRect(target, u0, v0, u1, v1, null);
      showToast('تم قص الهوامش البيضاء تلقائياً بدقة عالية');
    } catch (err) {
      showToast('تعذر قص الهوامش البيضاء: ' + (err.message || ''));
    }
  }

  function transformCropTarget(action) {
    const target = resolveCropTargetImage();
    if (!target) {
      showToast('لا توجد صورة محددة لتطبيق التحويل عليها.');
      return;
    }
    if (action === 'rot90') {
      target.set('angle', ((target.angle || 0) + 90) % 360);
    } else if (action === 'flipX') {
      target.set('flipX', !target.flipX);
    } else if (action === 'flipY') {
      target.set('flipY', !target.flipY);
    }
    target.setCoords();
    canvas.requestRenderAll();
    pushHistory();
  }

  function dabCloneStamp(stroke, dstX, dstY) {
    const size = state.cloneSize;
    const radius = size / 2;
    const srcX = dstX + stroke.offsetX;
    const srcY = dstY + stroke.offsetY;
    stroke.curSrcX = srcX;
    stroke.curSrcY = srcY;

    const dCanvas = stroke.dabCanvas;
    const dCtx = stroke.dabCtx;
    const dim = Math.ceil(size + 4);
    if (dCanvas.width !== dim || dCanvas.height !== dim) {
      dCanvas.width = dim;
      dCanvas.height = dim;
    }
    const half = dim / 2;
    dCtx.clearRect(0, 0, dim, dim);

    // 1) نسخ المنطقة من اللقطة الأصلية
    dCtx.globalCompositeOperation = 'source-over';
    dCtx.globalAlpha = 1;
    dCtx.drawImage(
      stroke.snapshot,
      srcX - half, srcY - half, dim, dim,
      0, 0, dim, dim
    );

    // 2) قناع دائري ناعم الحواف (Feather)
    dCtx.globalCompositeOperation = 'destination-in';
    const innerR = radius * (1 - clamp(state.cloneFeather, 0, 0.95));
    const grad = dCtx.createRadialGradient(half, half, innerR, half, half, radius);
    grad.addColorStop(0, `rgba(0,0,0,${state.cloneOpacity})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    dCtx.fillStyle = grad;
    dCtx.fillRect(0, 0, dim, dim);

    // 3) طباعة الختم على طبقة الضربة
    stroke.stampCtx.drawImage(dCanvas, dstX - half, dstY - half);

    // تحديث حدود القص لتكوين صورة خفيفة فقط للمنطقة المرسومة
    stroke.minX = Math.min(stroke.minX, Math.floor(dstX - radius - 2));
    stroke.minY = Math.min(stroke.minY, Math.floor(dstY - radius - 2));
    stroke.maxX = Math.max(stroke.maxX, Math.ceil(dstX + radius + 2));
    stroke.maxY = Math.max(stroke.maxY, Math.ceil(dstY + radius + 2));
  }

  async function finalizeCloneStroke() {
    const stroke = cloneStroke;
    cloneStroke = null;
    if (!stroke) return;

    const x0 = clamp(stroke.minX, 0, state.previewW);
    const y0 = clamp(stroke.minY, 0, state.previewH);
    const x1 = clamp(stroke.maxX, 0, state.previewW);
    const y1 = clamp(stroke.maxY, 0, state.previewH);
    const w = x1 - x0;
    const h = y1 - y0;

    renderToolOverlay();
    if (w < 2 || h < 2) return;

    const crop = document.createElement('canvas');
    crop.width = w;
    crop.height = h;
    crop.getContext('2d').drawImage(stroke.stampCanvas, x0, y0, w, h, 0, 0, w, h);

    const dataUrl = crop.toDataURL('image/png');
    const img = await FabricImage.fromURL(dataUrl);
    img.set({
      left: x0,
      top: y0,
      originX: 'left',
      originY: 'top',
      bcId: generateId('clone'),
      bcName: 'ختم Clone',
      bcRole: 'retouch',
      objectCaching: true,
    });
    canvas.add(img);
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
  }

  function updateCloneStatusUI() {
    const el = $('cloneSourceStatus');
    if (!el) return;
    if (state.clonePickArmed) {
      el.classList.remove('is-ready');
      el.innerHTML = '<strong>انقر الآن</strong> على أي منطقة نظيفة من الخلفية لتعيينها كمصدر للنسخ.';
    } else if (state.cloneSource) {
      el.classList.add('is-ready');
      el.innerHTML = `المصدر محدد عند (${Math.round(state.cloneSource.x)}, ${Math.round(state.cloneSource.y)}) — اسحب بالفرشاة على المكان المراد مسحه، أو Alt+Click لتغيير المصدر.`;
    } else {
      el.classList.remove('is-ready');
      el.innerHTML = 'لم يتم تحديد نقطة المصدر بعد — اضغط <strong>Alt + نقرة</strong> على خلفية نظيفة (أو استخدم الزر أدناه).';
    }
  }

  function eraseTargetAtPoint(opt) {
    const target = opt.target || canvas.findTarget(opt.e);
    if (!target) return;
    if (target.bcRole === 'cover-slot') {
      // حماية صور الخلفية الأصلية
      return;
    }
    revokeImageKey(target.bcOrigKey);
    canvas.remove(target);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
  }

  /* ------------------------------------------------------------------------
     تبديل الأدوات واللوحات المتبدلة (Smart Contextual UI)
     ------------------------------------------------------------------------ */
  function switchInspectorTab(tabName) {
    qsa('.bc-tab').forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    qsa('.bc-tab-pane').forEach((pane) => {
      pane.classList.toggle('is-active', pane.id === 'pane' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
    });
  }

  function showContextBlock(ctxName) {
    qsa('.bc-ctx-block').forEach((blk) => {
      blk.hidden = blk.dataset.ctx !== ctxName;
    });
  }

  function setActiveTool(tool, switchTab = true) {
    state.activeTool = tool;

    qsa('.bc-rail-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.tool === tool);
    });

    const vp = $('bcViewport');
    vp.classList.remove('cursor-eyedropper', 'cursor-clone', 'cursor-coverbox', 'cursor-eraser', 'cursor-crop');

    if (tool !== 'crop') {
      cropBox = null;
      cropDrag = null;
    } else if (canvas && isFabricImageObj(canvas.getActiveObject())) {
      lastSelectedImageObj = canvas.getActiveObject();
    }

    if (canvas) {
      canvas.isDrawingMode = tool === 'brush';
      const interactiveSelect = tool === 'select' || tool === 'text' || tool === 'images' || tool === 'setup' || tool === 'shapes' || tool === 'assets' || tool === 'codes';
      canvas.selection = interactiveSelect;
      canvas.skipTargetFind = tool === 'eyedropper' || tool === 'coverbox' || tool === 'clone' || tool === 'crop';
      if (tool === 'brush') {
        configureBrush();
      }
      if (!interactiveSelect) {
        canvas.discardActiveObject();
        canvas.requestRenderAll();
      }
    }

    const retouchSubMap = {
      eyedropper: 'subEyedropper',
      brush: 'subBrush',
      coverbox: 'subCoverbox',
      clone: 'subClone',
      eraser: 'subEraser',
    };

    const hints = {
      select: 'اسحب العناصر للتحريك • الأسهم 1px (مع Shift 10px) • Ctrl+عجلة الماوس للتكبير • Space+سحب للتنقل',
      setup: 'عدّل عدد الصفحات والمقاسات لتحديث الكعب والخطوط الإرشادية فوراً',
      images: 'ارفع صور الأمامي والخلفي أو خلفية كاملة مفرودة، أو اقتبس لون الخلفية من الغلاف أو الشاشة',
      crop: 'اسحب بالماوس لتحديد منطقة القص (Enter للتطبيق • Esc للإلغاء) أو قص الهوامش البيضاء والأشكال',
      text: 'أضف عناوين أو نصوصاً وعدّل الخط العربي/الإنجليزي والاتجاه والظل',
      eyedropper: 'انقر على أي نقطة في الصورة لالتقاط لونها بدقة وتطبيقه على الخلفية أو أدوات التغطية',
      brush: 'اسحب فوق النص غير المرغوب لتغطيته بفرشاة ناعمة قابلة للتراجع',
      coverbox: 'اسحب مباشرة على الغلاف لرسم مستطيل تغطية سريع فوق أي سطر أو رقم',
      clone: 'اضغط Alt + نقرة لتحديد مصدر نظيف، ثم اسحب بالفرشاة لنسخ الخامة أو التدرج',
      eraser: 'انقر أو اسحب على الطبقات أو الرسومات المضافة لحذفها دون تخريب صور الغلاف الأصلية',
      shapes: 'أضف أشكالاً هندسية أو أشرطة سفلية جاهزة للملازم والكتب',
      assets: 'ارفع شعارات وصوراً صغيرة مع قص مربع/دائري أو أضف أيقونات فيكتور جاهزة',
      codes: 'ولّد رمز QR Code أو Barcode قياسي قابل للمسح وأدرجه على الغلاف',
    };
    $('stToolHint').textContent = hints[tool] || hints.select;

    if (tool === 'eyedropper') vp.classList.add('cursor-eyedropper');
    if (tool === 'clone') vp.classList.add('cursor-clone');
    if (tool === 'coverbox') vp.classList.add('cursor-coverbox');
    if (tool === 'eraser') vp.classList.add('cursor-eraser');
    if (tool === 'crop') vp.classList.add('cursor-crop');

    if (switchTab) {
      if (tool === 'setup') {
        switchInspectorTab('setup');
      } else {
        switchInspectorTab('tools');
        if (tool === 'images' || tool === 'select') {
          showContextBlock('images');
        } else if (tool === 'crop') {
          showContextBlock('crop');
          updateCropStatusUI();
        } else if (tool === 'text') {
          showContextBlock('text');
        } else if (retouchSubMap[tool]) {
          showContextBlock('retouch');
          qsa('.bc-retouch-sub').forEach((sub) => {
            sub.hidden = sub.id !== retouchSubMap[tool];
          });
          const titles = {
            eyedropper: 'قطّارة التقاط اللون (Eyedropper)',
            brush: 'فرشاة تغطية ومسح ناعمة',
            coverbox: 'مستطيل تغطية سريع',
            clone: 'أداة الختم (Clone Stamp)',
            eraser: 'ممحاة الطبقات المضافة',
          };
          $('retouchPanelTitle').textContent = titles[tool];
        } else if (tool === 'shapes') {
          showContextBlock('shapes');
        } else if (tool === 'assets') {
          showContextBlock('assets');
        } else if (tool === 'codes') {
          showContextBlock('codes');
        }
      }
    }

    renderToolOverlay();
  }

  /* ------------------------------------------------------------------------
     لوحة الطبقات + مزامنة العنصر المحدد
     ------------------------------------------------------------------------ */
  function syncSelectionPanel() {
    const obj = canvas ? canvas.getActiveObject() : null;
    const labelEl = $('selObjLabel');
    const ctrls = $('selObjControls');
    const imgCropRow = $('selImgCropRow');

    if (!obj) {
      labelEl.textContent = 'لا يوجد تحديد';
      ctrls.hidden = true;
      return;
    }

    labelEl.textContent = obj.bcName || obj.type || 'عنصر';
    ctrls.hidden = false;
    $('selAngle').value = Math.round(obj.angle || 0);
    const opPct = Math.round((obj.opacity ?? 1) * 100);
    $('selOpacity').value = opPct;
    $('selOpacityVal').textContent = opPct + '%';

    const objType = (obj.type || '').toLowerCase();
    if (objType === 'image' || obj instanceof FabricImage) {
      lastSelectedImageObj = obj;
    }
    imgCropRow.hidden = !(obj.bcRole === 'asset' && (objType === 'image' || obj instanceof FabricImage));

    // إذا كان المحدد نصاً، اعرض خصائص النص ومزامن قيمه
    if (objType === 'textbox' || objType === 'i-text' || objType === 'text') {
      $('txtFontFamily').value = obj.fontFamily || 'Cairo';
      $('txtFontSize').value = Math.round(obj.fontSize || 32);
      $('txtLineHeight').value = round2(obj.lineHeight || 1.25);
      state.txtBold = obj.fontWeight === 'bold' || parseInt(obj.fontWeight, 10) >= 700;
      state.txtItalic = obj.fontStyle === 'italic';
      state.txtAlign = obj.textAlign || 'center';
      state.txtDir = obj.direction || obj.bcTextDir || 'rtl';

      $('btnTxtBold').classList.toggle('is-active', state.txtBold);
      $('btnTxtItalic').classList.toggle('is-active', state.txtItalic);
      qsa('[data-align]').forEach((b) => b.classList.toggle('is-active', b.dataset.align === state.txtAlign));
      $('btnTxtDirRtl').classList.toggle('is-active', state.txtDir === 'rtl');
      $('btnTxtDirLtr').classList.toggle('is-active', state.txtDir === 'ltr');

      if (typeof obj.fill === 'string' && obj.fill.startsWith('#')) {
        $('txtFillColor').value = obj.fill;
      }
      const sw = obj.strokeWidth || 0;
      $('txtStrokeWidth').value = sw;
      $('txtStrokeWidthVal').textContent = sw;
      if (typeof obj.stroke === 'string' && obj.stroke.startsWith('#')) {
        $('txtStrokeColor').value = obj.stroke;
      }
      $('txtOpacity').value = opPct;
      $('txtOpacityVal').textContent = opPct + '%';

      const hasShadow = !!obj.shadow;
      $('chkTxtShadow').checked = hasShadow;
      if (hasShadow) {
        if (typeof obj.shadow.color === 'string' && obj.shadow.color.startsWith('#')) {
          $('txtShadowColor').value = obj.shadow.color;
        }
        $('txtShadowBlur').value = obj.shadow.blur || 8;
        $('txtShadowBlurVal').textContent = obj.shadow.blur || 8;
      }

      if (state.activeTool === 'select') {
        showContextBlock('text');
      }
    }

    refreshLayersHighlight();
  }

  function refreshLayersHighlight() {
    const active = canvas ? canvas.getActiveObject() : null;
    qsa('.bc-layer-item').forEach((li) => {
      li.classList.toggle('is-selected', !!(active && li.dataset.bcId === active.bcId));
    });
  }

  function refreshLayers() {
    if (!canvas) return;
    const list = $('layersList');
    const empty = $('emptyLayersMsg');
    const objs = canvas.getObjects().slice().reverse(); // الأعلى أولاً

    $('layersCount').textContent = String(objs.length);
    list.innerHTML = '';
    empty.hidden = objs.length > 0;

    const active = canvas.getActiveObject();

    objs.forEach((obj) => {
      if (!obj.bcId) obj.bcId = generateId('el');
      const li = document.createElement('li');
      li.className = 'bc-layer-item' + (active === obj ? ' is-selected' : '') + (!obj.visible ? ' is-hidden' : '');
      li.dataset.bcId = obj.bcId;

      const name = document.createElement('span');
      name.className = 'bc-layer-name';
      const displayName = obj.bcName || (obj.type === 'textbox' ? (obj.text || 'نص').slice(0, 22) : obj.type);
      name.textContent = displayName;

      const acts = document.createElement('div');
      acts.className = 'bc-layer-actions';

      const mkBtn = (txt, title, cls, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bc-layer-btn ' + (cls || '');
        b.title = title;
        b.textContent = txt;
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          onClick();
        });
        return b;
      };

      const isLocked = !!obj.lockMovementX;

      acts.appendChild(mkBtn('↑', 'تقديم للأمام', '', () => {
        canvas.bringObjectForward(obj);
        canvas.requestRenderAll();
        refreshLayers();
        pushHistory();
      }));
      acts.appendChild(mkBtn('↓', 'إرجاع للخلف', '', () => {
        canvas.sendObjectBackwards(obj);
        canvas.requestRenderAll();
        refreshLayers();
        pushHistory();
      }));
      acts.appendChild(mkBtn(obj.visible ? '👁' : '✕', obj.visible ? 'إخفاء' : 'إظهار', obj.visible ? '' : 'is-active', () => {
        obj.visible = !obj.visible;
        if (!obj.visible && canvas.getActiveObject() === obj) canvas.discardActiveObject();
        canvas.requestRenderAll();
        refreshLayers();
        pushHistory();
      }));
      acts.appendChild(mkBtn(isLocked ? '🔒' : '🔓', isLocked ? 'فتح القفل' : 'قفل', isLocked ? 'is-active' : '', () => {
        toggleLockObject(obj);
      }));
      acts.appendChild(mkBtn('⧉', 'تكرار', '', () => duplicateObject(obj)));
      acts.appendChild(mkBtn('🗑', 'حذف', 'is-del', () => deleteObject(obj)));

      li.appendChild(name);
      li.appendChild(acts);
      li.addEventListener('click', () => {
        if (!obj.visible) return;
        setActiveTool('select', false);
        canvas.setActiveObject(obj);
        canvas.requestRenderAll();
        syncSelectionPanel();
      });
      list.appendChild(li);
    });
  }

  function toggleLockObject(obj) {
    if (!obj) return;
    const nextLock = !obj.lockMovementX;
    obj.set({
      lockMovementX: nextLock,
      lockMovementY: nextLock,
      lockScalingX: nextLock,
      lockScalingY: nextLock,
      lockRotation: nextLock,
      hasControls: !nextLock,
    });
    canvas.requestRenderAll();
    refreshLayers();
    pushHistory();
  }

  async function duplicateObject(obj) {
    if (!obj) return;
    try {
      const cloned = await obj.clone();
      cloned.set({
        left: (obj.left || 0) + 20,
        top: (obj.top || 0) + 20,
        bcId: generateId('dup'),
        bcName: (obj.bcName || 'عنصر') + ' (نسخة)',
        bcRole: obj.bcRole === 'cover-slot' ? 'asset' : obj.bcRole,
        bcSlot: undefined,
        bcSpineText: false,
      });
      canvas.add(cloned);
      canvas.setActiveObject(cloned);
      canvas.requestRenderAll();
      refreshLayers();
      pushHistory();
    } catch (_) {
      showToast('تعذر تكرار العنصر');
    }
  }

  function deleteObject(obj) {
    if (!obj) return;
    // نتحقق ألا يوجد عنصر آخر يشارك نفس مفتاح الصورة قبل التنظيف
    const key = obj.bcOrigKey;
    canvas.remove(obj);
    if (key) {
      const stillUsed = canvas.getObjects().some((o) => o.bcOrigKey === key);
      if (!stillUsed) revokeImageKey(key);
    }
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    syncSelectionPanel();
    refreshLayers();
    pushHistory();
  }

  function centerActiveObjectIn(regionName) {
    const obj = canvas.getActiveObject();
    if (!obj) return;
    const reg = getRegionsPx();
    const box = regionName === 'canvas' ? reg.spread : reg[regionName];
    if (!box) return;
    obj.set({
      left: box.x + box.w / 2,
      top: box.y + box.h / 2,
      originX: 'center',
      originY: 'center',
    });
    obj.setCoords();
    canvas.requestRenderAll();
    pushHistory();
  }

  /* ------------------------------------------------------------------------
     سجل التراجع والإعادة الخفيف (Undo / Redo — آخر 25 حالة فقط)
     ------------------------------------------------------------------------ */
  function updateUndoRedoButtons() {
    $('btnUndo').disabled = history.index <= 0;
    $('btnRedo').disabled = history.index >= history.stack.length - 1;
  }

  function pushHistory() {
    if (!canvas || history.locked) return;
    const snap = JSON.stringify(canvas.toJSON());
    if (history.index >= 0 && history.stack[history.index] === snap) return;

    if (history.index < history.stack.length - 1) {
      history.stack = history.stack.slice(0, history.index + 1);
    }
    history.stack.push(snap);
    if (history.stack.length > MAX_HISTORY) {
      history.stack.shift();
    }
    history.index = history.stack.length - 1;
    updateUndoRedoButtons();
  }

  async function restoreHistoryAt(idx) {
    if (idx < 0 || idx >= history.stack.length) return;
    history.locked = true;
    try {
      await canvas.loadFromJSON(JSON.parse(history.stack[idx]));
      history.index = idx;
      canvas.requestRenderAll();
      refreshLayers();
      syncSelectionPanel();
      updateUndoRedoButtons();
    } finally {
      history.locked = false;
    }
  }

  /* ------------------------------------------------------------------------
     قراءة ملف PDF كسولاً لحساب عدد الصفحات تلقائياً
     ------------------------------------------------------------------------ */
  async function handlePdfUpload(file) {
    if (!file) return;
    showProgress('جاري تحليل ملف PDF...', 'يتم تحميل قارئ PDF وحساب عدد الصفحات محلياً داخل متصفحك.', 25);
    try {
      const pdfjs = await ensurePdfJs();
      showProgress('جاري قراءة عدد الصفحات...', file.name, 65);
      const buf = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: buf }).promise;
      const numPages = doc.numPages || 1;
      await doc.destroy();

      state.pdfPages = numPages;
      state.pdfFileName = file.name;
      $('pdfPagesInput').value = numPages;
      $('pdfFileName').textContent = `${file.name} (${numPages} صفحة)`;
      $('pdfFileInfo').hidden = false;

      recalculateGeometry(true);
      showToast(`تم قراءة الملف بنجاح: ${numPages} صفحة ← الكعب ${state.spineCm.toFixed(2)} سم`);
    } catch (err) {
      showToast('تعذر قراءة ملف PDF. يمكنك إدخال عدد الصفحات يدوياً.');
    } finally {
      hideProgress();
    }
  }

  /* ------------------------------------------------------------------------
     التجهيز التلقائي للغلاف الكامل من ملف PDF الكتاب
     - يأخذ الصفحة الأولى للغلاف الأمامي بدقة طباعة عالية
     - يحلّل الصفحة الأخيرة لاكتشاف هل هي غلاف خلفي أم صفحة محتوى/بيضاء
     - يلتقط لون حافة الوش واللون الغالب لتلوين الكعب والضهر بتناسق تلقائي
     - يحسب مقاس الغلاف الواحد وعرض الكعب واتجاه الكتاب (عربي/إنجليزي) أوتوماتيكياً
     ------------------------------------------------------------------------ */
  function hexToRgbObj(hex) {
    const clean = (hex || '#ffffff').replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function colorLuminance(hex) {
    const { r, g, b } = hexToRgbObj(hex);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  function colorDistance(hexA, hexB) {
    const a = hexToRgbObj(hexA);
    const b = hexToRgbObj(hexB);
    return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
  }

  function sampleDominantBucketColor(ctx, x0, y0, x1, y1, skipNearWhite = false) {
    const sx = clamp(Math.floor(x0), 0, ctx.canvas.width - 1);
    const sy = clamp(Math.floor(y0), 0, ctx.canvas.height - 1);
    const sw = Math.max(1, clamp(Math.ceil(x1), sx + 1, ctx.canvas.width) - sx);
    const sh = Math.max(1, clamp(Math.ceil(y1), sy + 1, ctx.canvas.height) - sy);
    const data = ctx.getImageData(sx, sy, sw, sh).data;
    const buckets = new Map();

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (skipNearWhite && r > 236 && g > 236 && b > 236) continue;
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let entry = buckets.get(key);
      if (!entry) {
        entry = { count: 0, r: 0, g: 0, b: 0 };
        buckets.set(key, entry);
      }
      entry.count += 1;
      entry.r += r;
      entry.g += g;
      entry.b += b;
    }

    let best = null;
    buckets.forEach((entry) => {
      if (!best || entry.count > best.count) best = entry;
    });
    if (!best || best.count === 0) return null;
    return rgbToHex(best.r / best.count, best.g / best.count, best.b / best.count);
  }

  function extractFrontCoverColors(analysisCanvas) {
    const w = analysisCanvas.width;
    const h = analysisCanvas.height;
    const ctx = analysisCanvas.getContext('2d', { willReadFrequently: true });
    const leftEdgeHex = sampleDominantBucketColor(ctx, w * 0.008, h * 0.08, w * 0.06, h * 0.92, false) || '#ffffff';
    const rightEdgeHex = sampleDominantBucketColor(ctx, w * 0.94, h * 0.08, w * 0.992, h * 0.92, false) || '#ffffff';
    const overallDom = sampleDominantBucketColor(ctx, w * 0.04, h * 0.04, w * 0.96, h * 0.96, false) || '#ffffff';
    const accentDom = sampleDominantBucketColor(ctx, w * 0.04, h * 0.04, w * 0.96, h * 0.96, true);
    const activeEdge = isFrontOnLeft() ? rightEdgeHex : leftEdgeHex;
    const dominantHex = (accentDom && colorDistance(overallDom, activeEdge) < 26)
      ? accentDom
      : overallDom;
    return { leftEdgeHex, rightEdgeHex, dominantHex };
  }

  function parseArabicOrLatinDigits(str) {
    const normalized = String(str || '').replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
      return String(code - 0x06F0);
    });
    const m = normalized.trim().match(/^[-–—(\[\s]*(\d{1,4})[\s)\]\-–—]*$/);
    return m ? parseInt(m[1], 10) : null;
  }

  async function analyzeLastPageIsCover(page, analysisCanvas, numPages) {
    const w = analysisCanvas.width;
    const h = analysisCanvas.height;
    const ctx = analysisCanvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(0, 0, w, h).data;

    let totalPx = 0;
    let nonWhitePx = 0;
    let colorfulPx = 0;
    let darkPx = 0;
    let edgeTotalPx = 0;
    let edgeNonWhitePx = 0;

    const borderX = Math.max(3, Math.round(w * 0.055));
    const borderY = Math.max(3, Math.round(h * 0.055));

    for (let y = 0; y < h; y += 1) {
      const isEdgeY = y < borderY || y >= h - borderY;
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const isNonWhite = r < 238 || g < 238 || b < 238;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        totalPx += 1;
        if (isNonWhite) nonWhitePx += 1;
        if (maxC - minC > 28) colorfulPx += 1;
        if (lum < 190) darkPx += 1;

        if (isEdgeY || x < borderX || x >= w - borderX) {
          edgeTotalPx += 1;
          if (isNonWhite) edgeNonWhitePx += 1;
        }
      }
    }

    const nonWhiteRatio = nonWhitePx / Math.max(1, totalPx);
    const colorfulRatio = colorfulPx / Math.max(1, totalPx);
    const edgeNonWhiteRatio = edgeNonWhitePx / Math.max(1, edgeTotalPx);
    const darkRatio = darkPx / Math.max(1, totalPx);

    let charCount = 0;
    let lineCount = 0;
    let hasPageNumber = false;
    try {
      const vp1 = page.getViewport({ scale: 1 });
      const tc = await page.getTextContent();
      const lineYs = [];
      (tc.items || []).forEach((item) => {
        const str = String(item.str || '').trim();
        if (!str) return;
        charCount += str.length;
        const yPt = item.transform ? item.transform[5] : 0;
        const matchedLine = lineYs.some((ly) => Math.abs(ly - yPt) < 5);
        if (!matchedLine) lineYs.push(yPt);

        // التحقق من وجود رقم صفحة تسلسلي في الهامش العلوي أو السفلي
        const yNorm = yPt / Math.max(1, vp1.height);
        if (yNorm < 0.13 || yNorm > 0.87) {
          const num = parseArabicOrLatinDigits(str);
          if (num !== null && num >= Math.max(1, numPages - 25) && num <= numPages + 2) {
            hasPageNumber = true;
          }
        }
      });
      lineCount = lineYs.length;
    } catch (_) {
      // صفحة مصورة بدون طبقة نصية
    }

    const isBlank = nonWhiteRatio < 0.012 && charCount < 15;
    if (isBlank) {
      return {
        isCover: false,
        reason: 'آخر صفحة فارغة (بيضاء) — تم عمل الضهر بلون سادة متناسق مع الوش.',
      };
    }

    if (edgeNonWhiteRatio >= 0.22) {
      return {
        isCover: true,
        reason: 'تم اكتشاف آخر صفحة كغلاف خلفي (تصميم وخلفية ممتدة للحواف) وتم وضعها في الضهر تلقائياً.',
      };
    }

    if (colorfulRatio >= 0.14 && !hasPageNumber && lineCount < 28) {
      return {
        isCover: true,
        reason: 'تم اكتشاف آخر صفحة كغلاف خلفي (ألوان وعناصر تصميم غلاف) وتم وضعها في الضهر تلقائياً.',
      };
    }

    if (colorfulRatio >= 0.05 && nonWhiteRatio >= 0.1 && charCount < 350 && !hasPageNumber && lineCount <= 14) {
      return {
        isCover: true,
        reason: 'تم اكتشاف آخر صفحة كغلاف خلفي (تصميم يحتوي على شعارات/عناصر غلاف) وتم وضعها في الضهر.',
      };
    }

    if (hasPageNumber || charCount >= 220 || lineCount >= 12) {
      return {
        isCover: false,
        reason: 'آخر صفحة تبدو صفحة محتوى نصية عادية (ليست غلافاً) — تم تلوين الضهر والكعب تلقائياً حسب الوش.',
      };
    }

    if ((nonWhiteRatio >= 0.18 || darkRatio >= 0.15) && charCount < 120) {
      return {
        isCover: true,
        reason: 'تم اكتشاف آخر صفحة كغلاف خلفي (صورة/تصميم) وتم وضعها في الضهر تلقائياً.',
      };
    }

    return {
      isCover: false,
      reason: 'آخر صفحة لا تبدو غلافاً خلفياً — تم تلوين الضهر والكعب تلقائياً حسب الوش (ويمكنك تبديلها بنقرة).',
    };
  }

  async function renderPdfPageToPreparedBlobs(page, maxPrintPx = 2400, maxPreviewPx = 1300) {
    const baseVp = page.getViewport({ scale: 1 });
    const maxBase = Math.max(baseVp.width, baseVp.height, 1);

    // 1) تصيير عالي الدقة للطباعة (300 DPI)
    const printScale = clamp(maxPrintPx / maxBase, 1.5, 4.0);
    const printVp = page.getViewport({ scale: printScale });
    const printCanvas = document.createElement('canvas');
    printCanvas.width = Math.max(1, Math.round(printVp.width));
    printCanvas.height = Math.max(1, Math.round(printVp.height));
    const pCtx = printCanvas.getContext('2d', { alpha: false });
    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, printCanvas.width, printCanvas.height);
    await page.render({ canvasContext: pCtx, viewport: printVp, background: '#ffffff' }).promise;

    const origBlob = await new Promise((res) => printCanvas.toBlob(res, 'image/jpeg', 0.94));

    // 2) نسخة معاينة خفيفة وسلسة للكانفاس
    const prevScale = Math.min(1, maxPreviewPx / Math.max(printCanvas.width, printCanvas.height));
    const previewW = Math.max(1, Math.round(printCanvas.width * prevScale));
    const previewH = Math.max(1, Math.round(printCanvas.height * prevScale));
    let previewBlob = origBlob;
    if (prevScale < 0.95) {
      const prevCanvas = document.createElement('canvas');
      prevCanvas.width = previewW;
      prevCanvas.height = previewH;
      const pvCtx = prevCanvas.getContext('2d', { alpha: false });
      pvCtx.imageSmoothingEnabled = true;
      pvCtx.imageSmoothingQuality = 'high';
      pvCtx.fillStyle = '#ffffff';
      pvCtx.fillRect(0, 0, previewW, previewH);
      pvCtx.drawImage(printCanvas, 0, 0, previewW, previewH);
      previewBlob = (await new Promise((res) => prevCanvas.toBlob(res, 'image/jpeg', 0.9))) || origBlob;
    }

    // 3) نسخة تحليل ألوان ومصغرة سريعة (~240px)
    const analysisScale = Math.min(1, 240 / Math.max(printCanvas.width, printCanvas.height));
    const analysisCanvas = document.createElement('canvas');
    analysisCanvas.width = Math.max(24, Math.round(printCanvas.width * analysisScale));
    analysisCanvas.height = Math.max(24, Math.round(printCanvas.height * analysisScale));
    const aCtx = analysisCanvas.getContext('2d', { alpha: false, willReadFrequently: true });
    aCtx.fillStyle = '#ffffff';
    aCtx.fillRect(0, 0, analysisCanvas.width, analysisCanvas.height);
    aCtx.drawImage(printCanvas, 0, 0, analysisCanvas.width, analysisCanvas.height);
    const thumbBlob = await new Promise((res) => analysisCanvas.toBlob(res, 'image/jpeg', 0.85));
    const thumbUrl = thumbBlob ? URL.createObjectURL(thumbBlob) : '';

    return {
      origBlob,
      previewBlob,
      thumbUrl,
      origW: printCanvas.width,
      origH: printCanvas.height,
      previewW,
      previewH,
      analysisCanvas,
      widthCm: round2((baseVp.width * 2.54) / 72),
      heightCm: round2((baseVp.height * 2.54) / 72),
    };
  }

  async function detectBookDirectionAndTitle(doc, page1) {
    let arCount = 0;
    let enCount = 0;
    let bestTitle = '';

    const scanText = async (p, captureTitle) => {
      try {
        const tc = await p.getTextContent();
        let maxFont = 0;
        const lines = [];
        (tc.items || []).forEach((it) => {
          const s = String(it.str || '').trim();
          if (!s) return;
          const arMatches = s.match(/[\u0600-\u06FF]/g);
          const enMatches = s.match(/[A-Za-z]/g);
          if (arMatches) arCount += arMatches.length;
          if (enMatches) enCount += enMatches.length;
          if (captureTitle) {
            const fs = it.transform ? Math.hypot(it.transform[2], it.transform[3]) : (it.height || 10);
            if (fs > maxFont) maxFont = fs;
            lines.push({ s, fs });
          }
        });
        if (captureTitle && maxFont >= 14) {
          const big = lines
            .filter((l) => l.fs >= maxFont * 0.8 && l.s.length >= 2)
            .map((l) => l.s)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (big.length >= 3 && big.length <= 90) bestTitle = big;
        }
      } catch (_) {
        // تجاهل صفحات الصور الخالصة
      }
    };

    await scanText(page1, true);
    if (arCount + enCount < 20 && doc.numPages >= 2) {
      try {
        const p2 = await doc.getPage(2);
        await scanText(p2, false);
        if (p2.cleanup) p2.cleanup();
      } catch (_) {
        // تجاهل
      }
    }

    if (!bestTitle) {
      try {
        const meta = await doc.getMetadata();
        const metaTitle = meta && meta.info && meta.info.Title ? String(meta.info.Title).trim() : '';
        if (metaTitle && metaTitle.length >= 3 && metaTitle.length <= 90 && !/microsoft word|\.docx?$|\.pdf$/i.test(metaTitle)) {
          bestTitle = metaTitle;
        }
      } catch (_) {
        // تجاهل
      }
    }

    let detectedDir = state.direction;
    if (arCount >= 3 && arCount >= enCount * 0.2) {
      detectedDir = 'rtl';
    } else if (enCount >= 8 && arCount === 0) {
      detectedDir = 'ltr';
    }
    return { direction: detectedDir, title: bestTitle };
  }

  function getAutoActiveEdgeHex() {
    return isFrontOnLeft() ? autoBook.rightEdgeHex : autoBook.leftEdgeHex;
  }

  function getAutoChosenColor() {
    if (autoBook.swatchMode === 'dominant') return autoBook.dominantHex;
    if (autoBook.swatchMode === 'white') return '#ffffff';
    if (autoBook.swatchMode === 'black') return '#111827';
    if (autoBook.swatchMode === 'custom') return autoBook.customHex;
    return getAutoActiveEdgeHex();
  }

  function syncAutoBookUI() {
    const resEl = $('autoBookResult');
    if (!resEl) return;
    resEl.hidden = !autoBook.active;
    if (!autoBook.active) return;

    const edgeHex = getAutoActiveEdgeHex();
    const chosenHex = getAutoChosenColor();
    const usePageBack = autoBook.hasLastPage &&
      (autoBook.backMode === 'page' || (autoBook.backMode === 'auto' && autoBook.detectedBackCover));

    $('autoBookFileSummary').textContent = `${autoBook.fileName} • ${autoBook.numPages} ص • كعب ${state.spineCm.toFixed(2)} سم`;

    if (autoBook.frontThumbUrl) {
      $('autoFrontThumb').src = autoBook.frontThumbUrl;
    }

    const backImg = $('autoBackThumb');
    const backSolid = $('autoBackSolidPreview');
    const backTag = $('autoBackThumbTag');
    const btnBackPage = $('btnAutoBackPage');
    if (btnBackPage) btnBackPage.disabled = !autoBook.hasLastPage;

    if (usePageBack && autoBook.backThumbUrl) {
      backImg.src = autoBook.backThumbUrl;
      backImg.hidden = false;
      backSolid.hidden = true;
      backTag.textContent = `الضهر (ص ${autoBook.numPages})`;
      backTag.className = 'bc-auto-thumb-tag bc-auto-tag--ok';
    } else {
      backImg.hidden = true;
      backSolid.hidden = false;
      backSolid.style.backgroundColor = chosenHex;
      backSolid.style.color = colorLuminance(chosenHex) < 135 ? '#f8fafc' : '#0f172a';
      backTag.textContent = 'الضهر (لون سادة)';
      backTag.className = 'bc-auto-thumb-tag bc-auto-tag--solid';
    }

    $('autoBookDetectNote').textContent = autoBook.detectReason;
    $('autoSwatchEdgeDot').style.backgroundColor = edgeHex;
    $('autoSwatchDomDot').style.backgroundColor = autoBook.dominantHex;
    $('autoCustomBackColor').value = chosenHex;

    qsa('[data-auto-back-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.autoBackMode === autoBook.backMode);
    });
    qsa('[data-auto-swatch]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.autoSwatch === autoBook.swatchMode);
    });
    const pickerWrap = $('autoCustomBackColor') && $('autoCustomBackColor').closest('.bc-swatch-picker');
    if (pickerWrap) pickerWrap.classList.toggle('is-active', autoBook.swatchMode === 'custom');
  }

  async function applyAutoBookBackAndColors(commitHistory = true) {
    if (!autoBook.active) return;
    const chosenHex = getAutoChosenColor();
    state.bgType = 'solid';
    state.bgColor1 = chosenHex;
    syncSetupInputsFromState();
    applyBackground(false);

    // ضبط لون النص المقترح للكعب ليكون واضحاً فوق لون الخلفية
    const contrastText = colorLuminance(chosenHex) < 135 ? '#ffffff' : '#0f172a';
    if ($('txtFillColor')) $('txtFillColor').value = contrastText;
    const spineTxtObj = canvas.getObjects().find((o) => o.bcSpineText === true);
    if (spineTxtObj) {
      spineTxtObj.set('fill', contrastText);
    }

    const usePageBack = autoBook.hasLastPage &&
      (autoBook.backMode === 'page' || (autoBook.backMode === 'auto' && autoBook.detectedBackCover));

    if (usePageBack && autoBook.lastPagePrepared) {
      const existingBack = findCoverSlotObject('back');
      if (!existingBack || existingBack.bcAutoBackToken !== autoBook.sessionToken) {
        await placePreparedCoverSlot('back', autoBook.lastPagePrepared, {
          fitMode: 'cover',
          silent: true,
          autoBackToken: autoBook.sessionToken,
        });
      }
    } else {
      removeCoverSlotSilent('back');
    }

    syncAutoBookUI();
    canvas.requestRenderAll();
    refreshLayers();
    if (commitHistory) pushHistory();
  }

  function clearAutoBookSession() {
    if (autoBook.frontThumbUrl) URL.revokeObjectURL(autoBook.frontThumbUrl);
    if (autoBook.backThumbUrl) URL.revokeObjectURL(autoBook.backThumbUrl);
    autoBook.active = false;
    autoBook.fileName = '';
    autoBook.numPages = 0;
    autoBook.frontThumbUrl = '';
    autoBook.backThumbUrl = '';
    autoBook.hasLastPage = false;
    autoBook.detectedBackCover = false;
    autoBook.detectReason = '';
    autoBook.backMode = 'auto';
    autoBook.swatchMode = 'edge';
    autoBook.lastPagePrepared = null;
    if ($('autoBookResult')) $('autoBookResult').hidden = true;
  }

  async function handleAutoBookPdfUpload(file) {
    if (!file) return;
    showProgress('جاري تحليل PDF الكتاب...', 'يتم تحميل قارئ PDF وفحص الصفحات محلياً على جهازك...', 15);
    let doc = null;
    try {
      const pdfjs = await ensurePdfJs();
      const buf = await file.arrayBuffer();
      doc = await pdfjs.getDocument({ data: buf }).promise;
      const numPages = doc.numPages || 1;

      showProgress('جاري تجهيز الغلاف الأمامي (ص 1)...', `${file.name} (${numPages} صفحة)`, 38);
      await nextFrame();
      const page1 = await doc.getPage(1);
      const frontPrepared = await renderPdfPageToPreparedBlobs(page1, 2400, 1300);

      showProgress('جاري تحديد اتجاه الكتاب وألوان الغلاف...', 'مطابقة لون الكعب والاتجاه تلقائياً...', 55);
      const metaGuess = await detectBookDirectionAndTitle(doc, page1);
      if (page1.cleanup) page1.cleanup();

      // ضبط عدد الصفحات، المقاس الفعلي لصفحة الكتاب، الاتجاه، وعرض الكعب أوتوماتيكياً
      state.pdfPages = numPages;
      state.pdfFileName = file.name;
      state.direction = metaGuess.direction;
      state.flipped = false;
      state.preset = 'single_cover';
      state.singleWCm = clamp(frontPrepared.widthCm || 21, 8, 60);
      state.singleHCm = clamp(frontPrepared.heightCm || 29.7, 8, 60);

      $('pdfPagesInput').value = numPages;
      $('pdfFileName').textContent = `${file.name} (${numPages} صفحة)`;
      $('pdfFileInfo').hidden = false;

      if (metaGuess.title && $('spineTextInput') && !$('spineTextInput').value.trim()) {
        $('spineTextInput').value = metaGuess.title;
      }

      syncSetupInputsFromState();
      recalculateGeometry(true);

      const frontColors = extractFrontCoverColors(frontPrepared.analysisCanvas);

      let lastPrepared = null;
      let backCheck = {
        isCover: false,
        reason: 'الملف صفحة واحدة فقط — تم عمل الضهر والكعب بلون مطابق للوش.',
      };

      if (numPages >= 2) {
        showProgress('جاري فحص الصفحة الأخيرة للغلاف الخلفي...', `فحص الصفحة ${numPages} تلقائياً...`, 76);
        await nextFrame();
        const lastPage = await doc.getPage(numPages);
        lastPrepared = await renderPdfPageToPreparedBlobs(lastPage, 2400, 1300);
        backCheck = await analyzeLastPageIsCover(lastPage, lastPrepared.analysisCanvas, numPages);
        if (lastPage.cleanup) lastPage.cleanup();
      }

      showProgress('جاري تطبيق الغلاف وضبط الكعب...', 'توزيع الوش والضهر ولون الكعب...', 92);
      await nextFrame();

      clearAutoBookSession();
      autoBook.active = true;
      autoBook.sessionToken += 1;
      autoBook.fileName = file.name;
      autoBook.numPages = numPages;
      autoBook.frontThumbUrl = frontPrepared.thumbUrl;
      autoBook.backThumbUrl = lastPrepared ? lastPrepared.thumbUrl : '';
      autoBook.hasLastPage = !!lastPrepared;
      autoBook.detectedBackCover = !!backCheck.isCover;
      autoBook.detectReason = backCheck.reason;
      autoBook.backMode = 'auto';
      autoBook.swatchMode = 'edge';
      autoBook.leftEdgeHex = frontColors.leftEdgeHex;
      autoBook.rightEdgeHex = frontColors.rightEdgeHex;
      autoBook.dominantHex = frontColors.dominantHex;
      autoBook.customHex = getAutoActiveEdgeHex();
      autoBook.lastPagePrepared = lastPrepared;

      // إزالة أي خلفية مفرودة قديمة حتى يظهر الوش والضهر والكعب بوضوح
      removeCoverSlotSilent('spread');
      await placePreparedCoverSlot('front', frontPrepared, { fitMode: 'cover', silent: true });
      await applyAutoBookBackAndColors(false);

      applyZoom(null);
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      refreshLayers();
      syncSelectionPanel();
      pushHistory();

      const backSummary = autoBook.detectedBackCover
        ? `وآخر صفحة كغلاف خلفي`
        : `وضهر بلون متناسق مع الوش`;
      showToast(`تم تجهيز الغلاف (${numPages} صفحة • كعب ${state.spineCm.toFixed(2)} سم • ${backSummary})`);
    } catch (err) {
      showToast('تعذر تجهيز الغلاف من ملف PDF. تأكد أن الملف غير محمي بكلمة مرور.');
    } finally {
      if (doc) {
        try { await doc.destroy(); } catch (_) { /* تجاهل */ }
      }
      hideProgress();
    }
  }

  /* ------------------------------------------------------------------------
     حفظ وتحميل ملف المشروع (JSON خفيف مع تضمين الصور المرفوعة للعودة لاحقاً)
     ------------------------------------------------------------------------ */
  function convertBlobImageToDataUrl(imgObj) {
    const el = imgObj.getElement ? imgObj.getElement() : null;
    if (!el) return null;
    const w = el.naturalWidth || el.width || imgObj.width;
    const h = el.naturalHeight || el.height || imgObj.height;
    if (!w || !h) return null;
    const maxS = 1400;
    const sc = Math.min(1, maxS / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * sc));
    c.height = Math.max(1, Math.round(h * sc));
    c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
    const meta = imageStore.get(imgObj.bcOrigKey);
    const usePng = !meta || meta.isPngLike || imgObj.bcRole !== 'cover-slot';
    return c.toDataURL(usePng ? 'image/png' : 'image/jpeg', usePng ? undefined : 0.88);
  }

  function saveProjectJson() {
    const jsonCanvas = canvas.toJSON();
    // استبدال أي blob: URL بنسخة DataURL مضغوطة حتى يظل ملف المشروع قابلاً للفتح لاحقاً
    const objs = canvas.getObjects();
    if (Array.isArray(jsonCanvas.objects)) {
      jsonCanvas.objects.forEach((oJson, idx) => {
        if (oJson.src && oJson.src.startsWith('blob:') && objs[idx]) {
          const dataUrl = convertBlobImageToDataUrl(objs[idx]);
          if (dataUrl) oJson.src = dataUrl;
        }
      });
    }

    const payload = {
      app: 'mr-karim-book-cover',
      version: 1,
      savedAt: new Date().toISOString(),
      settings: {
        pdfPages: state.pdfPages,
        printMode: state.printMode,
        extraSpineMm: state.extraSpineMm,
        unit: state.unit,
        preset: state.preset,
        totalWCm: state.totalWCm,
        totalHCm: state.totalHCm,
        singleWCm: state.singleWCm,
        singleHCm: state.singleHCm,
        bleedMm: state.bleedMm,
        direction: state.direction,
        flipped: state.flipped,
        spineOrient: state.spineOrient,
        spineSafeMarginCm: state.spineSafeMarginCm,
        bgType: state.bgType,
        bgColor1: state.bgColor1,
        bgGradStart: state.bgGradStart,
        bgGradEnd: state.bgGradEnd,
        bgGradAngle: state.bgGradAngle,
        spineText: $('spineTextInput').value || '',
      },
      canvas: jsonCanvas,
    };

    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `book-cover-project-${Math.round(state.totalWCm * 10)}x${Math.round(state.totalHCm * 10)}mm.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('تم حفظ ملف المشروع JSON بنجاح');
  }

  async function loadProjectJson(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || !data.canvas || !data.settings) {
        throw new Error('ملف المشروع غير صالح.');
      }

      const s = data.settings;
      Object.assign(state, {
        pdfPages: s.pdfPages ?? 200,
        printMode: s.printMode || 'duplex',
        extraSpineMm: s.extraSpineMm ?? 0,
        unit: s.unit || 'cm',
        preset: s.preset || 'a4_open',
        totalWCm: s.totalWCm || 44,
        totalHCm: s.totalHCm || 29.7,
        singleWCm: s.singleWCm || 21,
        singleHCm: s.singleHCm || 29.7,
        bleedMm: s.bleedMm ?? 3,
        direction: s.direction || 'rtl',
        flipped: !!s.flipped,
        spineOrient: s.spineOrient || '90',
        spineSafeMarginCm: s.spineSafeMarginCm ?? 2,
        bgType: s.bgType || 'solid',
        bgColor1: s.bgColor1 || '#ffffff',
        bgGradStart: s.bgGradStart || '#0b192c',
        bgGradEnd: s.bgGradEnd || '#0891b2',
        bgGradAngle: s.bgGradAngle ?? 135,
      });

      syncSetupInputsFromState();
      if (s.spineText !== undefined) $('spineTextInput').value = s.spineText;
      recalculateGeometry(false);

      canvas.setDimensions({ width: state.previewW, height: state.previewH }, { backstoreOnly: true });

      history.locked = true;
      await canvas.loadFromJSON(data.canvas);
      history.locked = false;

      applyBackground(false);
      applyZoom(null);
      canvas.requestRenderAll();
      refreshLayers();
      syncSelectionPanel();
      pushHistory();
      showToast('تم فتح المشروع بنجاح ويمكنك استكمال التعديل');
    } catch (err) {
      showToast('تعذر فتح ملف المشروع: ' + (err.message || ''));
    }
  }

  /* ------------------------------------------------------------------------
     التصدير غير المتزامن بدقة الطباعة (300 DPI / 150 DPI)
     - ينتظر document.fonts.ready لضمان اتصال الحروف العربية و RTL
     - يستبدل صور المعاينة بالصور الأصلية عالية الدقة أثناء الرندر فقط ثم يعيدها
     ------------------------------------------------------------------------ */
  async function renderHighResExportCanvas(dpi) {
    showProgress('جاري تجهيز الخطوط والأصول...', 'التأكد من جاهزية الخطوط العربية والصور عالية الدقة...', 12);
    await document.fonts.ready;
    await nextFrame();

    // إلغاء أي تحديد حتى لا تظهر مربعات التحكم في التصدير
    canvas.discardActiveObject();

    // 1) التبديل المؤقت إلى الصور الأصلية عالية الدقة للطباعة
    const swapped = [];
    const objs = canvas.getObjects();
    for (let i = 0; i < objs.length; i++) {
      const obj = objs[i];
      const isImg = (obj.type || '').toLowerCase() === 'image' || obj instanceof FabricImage;
      if (isImg && obj.bcOrigKey && imageStore.has(obj.bcOrigKey)) {
        const entry = imageStore.get(obj.bcOrigKey);
        if (entry.origBlobUrl && entry.origBlobUrl !== entry.previewBlobUrl) {
          try {
            const origEl = await loadHtmlImage(entry.origBlobUrl);
            const prevEl = obj.getElement();
            const prevScaleX = obj.scaleX;
            const prevScaleY = obj.scaleY;
            const prevClip = obj.clipPath;
            const rx = (obj.width || entry.previewW) / (origEl.naturalWidth || origEl.width);
            const ry = (obj.height || entry.previewH) / (origEl.naturalHeight || origEl.height);

            obj.setElement(origEl);
            obj.set({
              scaleX: prevScaleX * rx,
              scaleY: prevScaleY * ry,
              dirty: true,
            });

            // تحديث القص النسبي للشعارات عند التبديل للأصلية
            if (obj.bcRole === 'asset' && obj.bcCropShape && obj.bcCropShape !== 'none') {
              applyCropShapeToImage(obj, obj.bcCropShape);
            }
            obj.setCoords();
            swapped.push({ obj, prevEl, prevScaleX, prevScaleY, prevClip });
          } catch (_) {
            // نواصل بنسخة المعاينة إن تعذر تحميل الأصل
          }
        }
      }
    }

    showProgress('جاري التصيير بدقة الطباعة...', `تصيير الغلاف بدقة ${dpi} DPI...`, 52);
    await nextFrame();

    // حساب المضاعف الدقيق للـ DPI المختار (مع حماية من تجاوز حد المتصفح ~12000px)
    const rawTargetW = Math.round((state.totalWCm / 2.54) * dpi);
    const rawTargetH = Math.round((state.totalHCm / 2.54) * dpi);
    const maxAllowedSide = 11500;
    const safetyScale = Math.min(1, maxAllowedSide / Math.max(rawTargetW, rawTargetH));
    const multiplier = (rawTargetW * safetyScale) / state.previewW;

    let renderedCanvas;
    try {
      canvas.renderAll();
      renderedCanvas = canvas.toCanvasElement(multiplier);
    } finally {
      // 2) استعادة صور المعاينة الخفيفة فوراً للحفاظ على سلاسة المحرر
      swapped.forEach(({ obj, prevEl, prevScaleX, prevScaleY, prevClip }) => {
        obj.setElement(prevEl);
        obj.set({
          scaleX: prevScaleX,
          scaleY: prevScaleY,
          clipPath: prevClip,
          dirty: true,
        });
        obj.setCoords();
      });
      canvas.requestRenderAll();
    }

    showProgress('اكتمل التصيير...', 'جاري حفظ الملف النهائي...', 80);
    await nextFrame();
    return renderedCanvas;
  }

  async function exportPng() {
    const dpi = parseInt($('exportDpiSelect').value, 10) || 300;
    try {
      const hiCanvas = await renderHighResExportCanvas(dpi);
      const blob = await new Promise((res) => hiCanvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('تعذر توليد ملف PNG');

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `book-cover-${Math.round(state.totalWCm * 10)}x${Math.round(state.totalHCm * 10)}mm-${dpi}dpi.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2500);

      showProgress('تم بنجاح!', 'بدأ تحميل صورة PNG عالية الدقة.', 100);
      await nextFrame();
      showToast(`تم تحميل الغلاف بصيغة PNG (${dpi} DPI)`);
    } catch (err) {
      showToast('حدث خطأ أثناء تصدير PNG: ' + (err.message || ''));
    } finally {
      setTimeout(hideProgress, 350);
    }
  }

  async function exportPdf() {
    const dpi = parseInt($('exportDpiSelect').value, 10) || 300;
    const includeCropMarks = $('chkPdfCropMarks').checked;

    try {
      showProgress('جاري تحميل محرك PDF...', 'يتم تحميل jsPDF عند الطلب فقط للحفاظ على سرعة الأداة...', 8);
      const JsPDF = await ensureJsPdf();

      const hiCanvas = await renderHighResExportCanvas(dpi);
      showProgress('جاري بناء ملف PDF للطباعة...', 'ضبط المقاس الفعلي بالمليمتر وتضمين الغلاف...', 88);
      await nextFrame();

      const wMm = round2(state.totalWCm * 10);
      const hMm = round2(state.totalHCm * 10);
      const orientation = wMm >= hMm ? 'landscape' : 'portrait';

      const doc = new JsPDF({
        orientation,
        unit: 'mm',
        format: [wMm, hMm],
        compress: true,
      });

      // نستخدم JPEG بجودة 0.96 لحجم ملف PDF عملي وسريع للطباعة بدون فقدان ملحوظ
      const imgData = hiCanvas.toDataURL('image/jpeg', 0.96);
      doc.addImage(imgData, 'JPEG', 0, 0, wMm, hMm, undefined, 'FAST');

      // علامات القص والثني الاختيارية داخل ملف الـ PDF
      if (includeCropMarks) {
        const bleed = Math.max(0, state.bleedMm || 0);
        const spineMm = state.spineCm * 10;
        const sLeft = (wMm - spineMm) / 2;
        const sRight = (wMm + spineMm) / 2;
        const markLen = Math.min(6, Math.max(3, bleed > 0 ? bleed + 2 : 5));

        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.25);

        // علامات القص في الزوايا الأربعة (عند حدود الـ Trim)
        const tx0 = bleed;
        const ty0 = bleed;
        const tx1 = wMm - bleed;
        const ty1 = hMm - bleed;

        if (bleed > 0) {
          // أعلى يسار
          doc.line(0, ty0, Math.max(1, tx0 - 0.8), ty0);
          doc.line(tx0, 0, tx0, Math.max(1, ty0 - 0.8));
          // أعلى يمين
          doc.line(wMm, ty0, Math.min(wMm - 1, tx1 + 0.8), ty0);
          doc.line(tx1, 0, tx1, Math.max(1, ty0 - 0.8));
          // أسفل يسار
          doc.line(0, ty1, Math.max(1, tx0 - 0.8), ty1);
          doc.line(tx0, hMm, tx0, Math.min(hMm - 1, ty1 + 0.8));
          // أسفل يمين
          doc.line(wMm, ty1, Math.min(wMm - 1, tx1 + 0.8), ty1);
          doc.line(tx1, hMm, tx1, Math.min(hMm - 1, ty1 + 0.8));
        }

        // علامات ثني الكعب (Fold Marks) أعلى وأسفل
        doc.setDrawColor(6, 182, 212);
        doc.setLineWidth(0.3);
        doc.line(sLeft, 0, sLeft, markLen);
        doc.line(sLeft, hMm - markLen, sLeft, hMm);
        doc.line(sRight, 0, sRight, markLen);
        doc.line(sRight, hMm - markLen, sRight, hMm);
      }

      const filename = `book-cover-${Math.round(wMm)}x${Math.round(hMm)}mm-spine${Math.round(state.spineCm * 10)}mm-${dpi}dpi.pdf`;
      doc.save(filename);

      showProgress('تم تجهيز ملف الطباعة!', filename, 100);
      await nextFrame();
      showToast(`تم تحميل PDF للطباعة (${Math.round(wMm)} × ${Math.round(hMm)} مم)`);
    } catch (err) {
      showToast('تعذر تصدير PDF: ' + (err.message || ''));
    } finally {
      setTimeout(hideProgress, 350);
    }
  }

  /* ------------------------------------------------------------------------
     مزامنة مدخلات الإعدادات مع state
     ------------------------------------------------------------------------ */
  function syncSetupInputsFromState() {
    $('pdfPagesInput').value = state.pdfPages;
    $('extraSpineMm').value = state.extraSpineMm;
    $('sizePresetSelect').value = state.preset;
    $('bleedMmInput').value = state.bleedMm;
    $('spineSafeMarginCm').value = state.spineSafeMarginCm;

    qsa('[data-print-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.printMode === state.printMode));
    qsa('[data-unit]').forEach((b) => b.classList.toggle('is-active', b.dataset.unit === state.unit));
    qsa('[data-direction]').forEach((b) => b.classList.toggle('is-active', b.dataset.direction === state.direction));
    qsa('[data-spine-orient]').forEach((b) => b.classList.toggle('is-active', b.dataset.spineOrient === state.spineOrient));
    qsa('[data-bg-type]').forEach((b) => b.classList.toggle('is-active', b.dataset.bgType === state.bgType));

    const unitLbl = state.unit === 'mm' ? 'مم' : 'سم';
    qsa('.bc-unit-txt').forEach((s) => { s.textContent = unitLbl; });

    const isSingle = state.preset === 'single_cover';
    $('fullSizeFields').hidden = isSingle;
    $('singleSizeFields').hidden = !isSingle;

    $('totalWidthInput').value = formatUnitVal(state.totalWCm);
    $('totalHeightInput').value = formatUnitVal(state.totalHCm);
    $('singleWidthInput').value = formatUnitVal(state.singleWCm);
    $('singleHeightInput').value = formatUnitVal(state.singleHCm);

    $('bgSolidRow').hidden = state.bgType !== 'solid';
    $('bgGradientRows').hidden = state.bgType !== 'gradient';
    $('bgColor1').value = state.bgColor1;
    $('bgColor1Hex').value = state.bgColor1;
    $('bgGradStart').value = state.bgGradStart;
    $('bgGradEnd').value = state.bgGradEnd;
    $('bgGradAngle').value = state.bgGradAngle;
    $('bgGradAngleVal').textContent = state.bgGradAngle + '°';
  }

  /* ------------------------------------------------------------------------
     ربط جميع أحداث الكانفاس والواجهة واختصارات الكيبورد
     ------------------------------------------------------------------------ */
  function bindCanvasEvents() {
    canvas.on('selection:created', syncSelectionPanel);
    canvas.on('selection:updated', syncSelectionPanel);
    canvas.on('selection:cleared', syncSelectionPanel);

    // حفظ التراجع فقط عند انتهاء التعديل (وليس أثناء السحب المتواصل)
    canvas.on('object:modified', () => {
      syncSelectionPanel();
      pushHistory();
    });

    canvas.on('path:created', (opt) => {
      const p = opt.path;
      if (p) {
        p.set({
          bcId: generateId('brush'),
          bcName: 'فرشاة تغطية',
          bcRole: 'retouch',
          objectCaching: true,
        });
      }
      refreshLayers();
      pushHistory();
    });

    canvas.on('mouse:down', (opt) => {
      if (isSpaceDown) return;
      const pt = canvas.getScenePoint(opt.e);

      if (state.activeTool === 'eyedropper') {
        pickColorAtScenePoint(pt);
        return;
      }

      if (state.activeTool === 'crop') {
        const hit = hitTestCropBox(pt);
        if (hit && cropBox) {
          cropDrag = {
            mode: hit,
            startX: pt.x,
            startY: pt.y,
            origBox: { ...cropBox },
          };
        } else {
          cropBox = { x: pt.x, y: pt.y, w: 0, h: 0 };
          cropDrag = {
            mode: 'draw',
            startX: pt.x,
            startY: pt.y,
            origBox: { x: pt.x, y: pt.y, w: 0, h: 0 },
          };
        }
        renderToolOverlay();
        return;
      }

      if (state.activeTool === 'coverbox') {
        coverBoxDrag = { x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y };
        renderToolOverlay();
        return;
      }

      if (state.activeTool === 'clone') {
        if (opt.e.altKey || state.clonePickArmed) {
          state.cloneSource = { x: pt.x, y: pt.y };
          state.clonePickArmed = false;
          updateCloneStatusUI();
          renderToolOverlay();
          showToast('تم تحديد نقطة مصدر الختم — اسحب الآن على المكان المراد مسحه');
          return;
        }
        if (!state.cloneSource) {
          showToast('حدد نقطة المصدر أولاً بـ Alt + نقرة أو بالزر "تحديد المصدر بنقرة"');
          return;
        }
        const snapshot = canvas.toCanvasElement(1);
        const stampCanvas = document.createElement('canvas');
        stampCanvas.width = state.previewW;
        stampCanvas.height = state.previewH;
        const dabCanvas = document.createElement('canvas');

        cloneStroke = {
          snapshot,
          stampCanvas,
          stampCtx: stampCanvas.getContext('2d'),
          dabCanvas,
          dabCtx: dabCanvas.getContext('2d'),
          offsetX: state.cloneSource.x - pt.x,
          offsetY: state.cloneSource.y - pt.y,
          lastX: pt.x,
          lastY: pt.y,
          curSrcX: state.cloneSource.x,
          curSrcY: state.cloneSource.y,
          minX: state.previewW,
          minY: state.previewH,
          maxX: 0,
          maxY: 0,
        };
        dabCloneStamp(cloneStroke, pt.x, pt.y);
        renderToolOverlay();
        return;
      }

      if (state.activeTool === 'eraser') {
        eraserActive = true;
        eraseTargetAtPoint(opt);
      }
    });

    canvas.on('mouse:move', (opt) => {
      if (cropDrag) {
        const pt = canvas.getScenePoint(opt.e);
        const ratio = getCropAspectRatioValue();
        const ob = cropDrag.origBox;

        if (cropDrag.mode === 'draw') {
          cropBox = normalizeBoxWithRatio(cropDrag.startX, cropDrag.startY, pt.x, pt.y, ratio);
        } else if (cropDrag.mode === 'move') {
          const dx = pt.x - cropDrag.startX;
          const dy = pt.y - cropDrag.startY;
          cropBox = {
            x: clamp(ob.x + dx, 0, Math.max(0, state.previewW - ob.w)),
            y: clamp(ob.y + dy, 0, Math.max(0, state.previewH - ob.h)),
            w: ob.w,
            h: ob.h,
          };
        } else {
          let anchorX = ob.x;
          let anchorY = ob.y;
          if (cropDrag.mode === 'nw') { anchorX = ob.x + ob.w; anchorY = ob.y + ob.h; }
          if (cropDrag.mode === 'ne') { anchorX = ob.x; anchorY = ob.y + ob.h; }
          if (cropDrag.mode === 'sw') { anchorX = ob.x + ob.w; anchorY = ob.y; }
          if (cropDrag.mode === 'se') { anchorX = ob.x; anchorY = ob.y; }
          cropBox = normalizeBoxWithRatio(anchorX, anchorY, pt.x, pt.y, ratio);
        }
        updateCropStatusUI();
        renderToolOverlay();
        return;
      }

      if (coverBoxDrag) {
        const pt = canvas.getScenePoint(opt.e);
        coverBoxDrag.x1 = pt.x;
        coverBoxDrag.y1 = pt.y;
        renderToolOverlay();
        return;
      }

      if (cloneStroke) {
        const pt = canvas.getScenePoint(opt.e);
        const dist = Math.hypot(pt.x - cloneStroke.lastX, pt.y - cloneStroke.lastY);
        const step = Math.max(2, state.cloneSize * 0.25);
        if (dist >= step) {
          const steps = Math.ceil(dist / step);
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const ix = cloneStroke.lastX + (pt.x - cloneStroke.lastX) * t;
            const iy = cloneStroke.lastY + (pt.y - cloneStroke.lastY) * t;
            dabCloneStamp(cloneStroke, ix, iy);
          }
          cloneStroke.lastX = pt.x;
          cloneStroke.lastY = pt.y;
          renderToolOverlay();
        }
        return;
      }

      if (eraserActive && state.activeTool === 'eraser') {
        eraseTargetAtPoint(opt);
      }
    });

    canvas.on('mouse:up', () => {
      if (cropDrag) {
        cropDrag = null;
        if (!cropBox || cropBox.w < 8 || cropBox.h < 8) {
          cropBox = null;
        }
        updateCropStatusUI();
        renderToolOverlay();
        return;
      }

      if (coverBoxDrag) {
        const d = coverBoxDrag;
        coverBoxDrag = null;
        renderToolOverlay();
        const x = Math.min(d.x0, d.x1);
        const y = Math.min(d.y0, d.y1);
        const w = Math.abs(d.x1 - d.x0);
        const h = Math.abs(d.y1 - d.y0);
        if (w > 6 && h > 5) {
          insertCoverRect(x, y, w, h);
        }
        return;
      }

      if (cloneStroke) {
        finalizeCloneStroke();
        return;
      }

      eraserActive = false;
    });
  }

  function bindUiEvents() {
    // شريط الأدوات الجانبي
    qsa('.bc-rail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tool === 'eyedropper') state.eyedropperTarget = 'retouch';
        setActiveTool(btn.dataset.tool, true);
      });
    });

    // تبويبات اللوحة
    qsa('.bc-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchInspectorTab(tab.dataset.tab));
    });

    // أوامر الشريط العلوي
    $('btnUndo').addEventListener('click', () => restoreHistoryAt(history.index - 1));
    $('btnRedo').addEventListener('click', () => restoreHistoryAt(history.index + 1));

    $('btnToggleGuides').addEventListener('click', () => {
      state.showGuides = !state.showGuides;
      $('btnToggleGuides').classList.toggle('is-active', state.showGuides);
      $('btnToggleGuides').setAttribute('aria-pressed', String(state.showGuides));
      scheduleDrawGuides();
    });

    $('btnZoomIn').addEventListener('click', () => applyZoom(state.zoom * 1.15));
    $('btnZoomOut').addEventListener('click', () => applyZoom(state.zoom / 1.15));
    $('btnZoomFit').addEventListener('click', () => applyZoom(null));

    $('btnSaveJson').addEventListener('click', saveProjectJson);
    $('inputLoadJson').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) loadProjectJson(f);
      e.target.value = '';
    });

    $('btnExportPng').addEventListener('click', exportPng);
    $('btnExportPdf').addEventListener('click', exportPdf);

    // التجهيز التلقائي للغلاف الكامل من PDF الكتاب (اختيار أو سحب وإفلات)
    const autoPdfZone = $('autoBookPdfDropzone');
    const autoPdfInput = $('autoBookPdfInput');
    if (autoPdfInput && autoPdfZone) {
      autoPdfInput.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) handleAutoBookPdfUpload(f);
        e.target.value = '';
      });
      autoPdfZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        autoPdfZone.classList.add('is-dragover');
      });
      autoPdfZone.addEventListener('dragleave', () => autoPdfZone.classList.remove('is-dragover'));
      autoPdfZone.addEventListener('drop', (e) => {
        e.preventDefault();
        autoPdfZone.classList.remove('is-dragover');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f && /pdf/i.test(f.type || f.name)) handleAutoBookPdfUpload(f);
      });
    }

    if ($('btnClearAutoBook')) {
      $('btnClearAutoBook').addEventListener('click', () => {
        clearAutoBookSession();
        showToast('تم مسح حالة PDF الكتاب التلقائي (العناصر على اللوحة ما زالت قابلة للتعديل)');
      });
    }

    qsa('[data-auto-back-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!autoBook.active) return;
        const mode = btn.dataset.autoBackMode;
        if (mode === 'page' && !autoBook.hasLastPage) return;
        autoBook.backMode = mode;
        applyAutoBookBackAndColors(true);
      });
    });

    qsa('[data-auto-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!autoBook.active) return;
        autoBook.swatchMode = btn.dataset.autoSwatch;
        applyAutoBookBackAndColors(true);
      });
    });

    const onAutoColorCommit = debounce(() => pushHistory(), 120);
    if ($('autoCustomBackColor')) {
      $('autoCustomBackColor').addEventListener('input', (e) => {
        if (!autoBook.active) return;
        autoBook.swatchMode = 'custom';
        autoBook.customHex = e.target.value;
        applyAutoBookBackAndColors(false);
        onAutoColorCommit();
      });
    }
    if ($('btnAutoPickColor')) {
      $('btnAutoPickColor').addEventListener('click', () => openScreenEyedropperFor('autoBg'));
    }

    // أزرار اقتباس اللون للخلفية والتدرج (من الغلاف أو من أي مكان بالشاشة)
    if ($('btnBgPickCanvas')) {
      $('btnBgPickCanvas').addEventListener('click', () => activateCanvasEyedropperFor('bgColor1'));
    }
    if ($('btnBgPickScreen')) {
      $('btnBgPickScreen').addEventListener('click', () => openScreenEyedropperFor('bgColor1'));
    }
    qsa('[data-pick-canvas]').forEach((btn) => {
      btn.addEventListener('click', () => activateCanvasEyedropperFor(btn.dataset.pickCanvas));
    });
    qsa('[data-pick-screen]').forEach((btn) => {
      btn.addEventListener('click', () => openScreenEyedropperFor(btn.dataset.pickScreen));
    });
    if ($('btnApplyPickedToBg')) {
      $('btnApplyPickedToBg').addEventListener('click', () => applyPickedColorToTarget(state.retouchColor, 'bgColor1'));
    }
    if ($('btnScreenEyedropperRetouch')) {
      $('btnScreenEyedropperRetouch').addEventListener('click', () => openScreenEyedropperFor('retouch'));
    }

    // أداة القص متعدد المهام
    if ($('cropTargetSelect')) {
      $('cropTargetSelect').addEventListener('change', updateCropStatusUI);
    }
    qsa('[data-crop-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cropRatio = btn.dataset.cropRatio || 'free';
        qsa('[data-crop-ratio]').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (cropBox && cropBox.w > 8 && cropBox.h > 8) {
          const ratio = getCropAspectRatioValue();
          if (ratio) {
            cropBox = normalizeBoxWithRatio(cropBox.x, cropBox.y, cropBox.x + cropBox.w, cropBox.y + cropBox.h, ratio);
            updateCropStatusUI();
            renderToolOverlay();
          }
        }
      });
    });
    if ($('btnApplyCropImage')) {
      $('btnApplyCropImage').addEventListener('click', applyCropToTargetImage);
    }
    if ($('btnExtractCropLayer')) {
      $('btnExtractCropLayer').addEventListener('click', extractCropRegionToNewLayer);
    }
    if ($('btnClearCropRegion')) {
      $('btnClearCropRegion').addEventListener('click', clearCropRegionWithBackground);
    }
    if ($('btnCancelCropBox')) {
      $('btnCancelCropBox').addEventListener('click', clearCropBox);
    }
    if ($('btnAutoTrimWhite')) {
      $('btnAutoTrimWhite').addEventListener('click', autoTrimWhiteMarginsOnTarget);
    }
    qsa('[data-crop-transform]').forEach((btn) => {
      btn.addEventListener('click', () => transformCropTarget(btn.dataset.cropTransform));
    });
    if ($('btnCropSelectFull')) {
      $('btnCropSelectFull').addEventListener('click', () => {
        const target = resolveCropTargetImage();
        if (target && target.bcRole === 'cover-slot') {
          const reg = getRegionsPx()[target.bcSlot];
          if (reg) cropBox = { x: reg.x, y: reg.y, w: reg.w, h: reg.h };
        } else if (target) {
          const br = target.getBoundingRect();
          cropBox = {
            x: clamp(br.left, 0, state.previewW),
            y: clamp(br.top, 0, state.previewH),
            w: clamp(br.width, 10, state.previewW),
            h: clamp(br.height, 10, state.previewH),
          };
        } else {
          cropBox = { x: 0, y: 0, w: state.previewW, h: state.previewH };
        }
        updateCropStatusUI();
        renderToolOverlay();
      });
    }
    if ($('btnOpenCropForSelected')) {
      $('btnOpenCropForSelected').addEventListener('click', () => {
        const obj = canvas ? canvas.getActiveObject() : null;
        if (isFabricImageObj(obj)) {
          lastSelectedImageObj = obj;
          if ($('cropTargetSelect')) $('cropTargetSelect').value = 'active';
        }
        setActiveTool('crop', true);
      });
    }

    // رفع PDF (اختيار أو سحب وإفلات)
    const pdfZone = $('pdfDropzone');
    $('pdfFileInput').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) handlePdfUpload(f);
      e.target.value = '';
    });
    pdfZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      pdfZone.classList.add('is-dragover');
    });
    pdfZone.addEventListener('dragleave', () => pdfZone.classList.remove('is-dragover'));
    pdfZone.addEventListener('drop', (e) => {
      e.preventDefault();
      pdfZone.classList.remove('is-dragover');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f && /pdf/i.test(f.type || f.name)) handlePdfUpload(f);
    });
    $('btnClearPdf').addEventListener('click', () => {
      state.pdfFileName = '';
      $('pdfFileInfo').hidden = true;
    });

    // حساب الكعب (Debounce 100ms لحقول الأرقام)
    const onSpineInput = debounce(() => {
      state.pdfPages = Math.max(1, parseInt($('pdfPagesInput').value, 10) || 1);
      state.extraSpineMm = parseFloat($('extraSpineMm').value) || 0;
      recalculateGeometry(true);
    }, 100);
    $('pdfPagesInput').addEventListener('input', onSpineInput);
    $('extraSpineMm').addEventListener('input', onSpineInput);

    $('btnResetExtraSpine').addEventListener('click', () => {
      state.extraSpineMm = 0;
      $('extraSpineMm').value = 0;
      recalculateGeometry(true);
    });

    qsa('[data-print-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.printMode = btn.dataset.printMode;
        syncSetupInputsFromState();
        recalculateGeometry(true);
      });
    });

    // أزرار التجربة السريعة
    qsa('[data-quick-pages]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pdfPages = parseInt(btn.dataset.quickPages, 10);
        state.printMode = btn.dataset.quickMode;
        state.extraSpineMm = 0;
        syncSetupInputsFromState();
        recalculateGeometry(true);
        showToast(`تم تطبيق: ${state.pdfPages} صفحة (${state.printMode === 'simplex' ? 'وش بس' : 'وش وضهر'}) = ${state.spineCm.toFixed(2)} سم`);
      });
    });

    // المقاسات والوحدات
    qsa('[data-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.unit = btn.dataset.unit;
        syncSetupInputsFromState();
        recalculateGeometry(false);
      });
    });

    $('sizePresetSelect').addEventListener('change', (e) => {
      state.preset = e.target.value;
      const p = PRESETS[state.preset];
      if (state.preset === 'a4_open' || state.preset === 'a5_open' || state.preset === 'b5_open') {
        state.totalWCm = p.totalW;
        state.totalHCm = p.totalH;
        state.singleWCm = p.nominalSingleW;
        state.singleHCm = p.nominalSingleH;
      }
      syncSetupInputsFromState();
      recalculateGeometry(true);
    });

    const onDimInput = debounce(() => {
      if (state.preset === 'single_cover') {
        state.singleWCm = clamp(inputToCm($('singleWidthInput').value), 5, 100);
        state.singleHCm = clamp(inputToCm($('singleHeightInput').value), 5, 100);
      } else {
        const w = clamp(inputToCm($('totalWidthInput').value), 10, 200);
        const h = clamp(inputToCm($('totalHeightInput').value), 8, 200);
        if (w !== state.totalWCm || h !== state.totalHCm) {
          state.preset = 'custom_full';
          $('sizePresetSelect').value = 'custom_full';
        }
        state.totalWCm = w;
        state.totalHCm = h;
      }
      state.bleedMm = clamp(parseFloat($('bleedMmInput').value) || 0, 0, 25);
      recalculateGeometry(true);
    }, 100);

    ['totalWidthInput', 'totalHeightInput', 'singleWidthInput', 'singleHeightInput', 'bleedMmInput'].forEach((id) => {
      $(id).addEventListener('input', onDimInput);
    });

    // زر التوسيع التلقائي عند تجاوز الكعب
    $('btnAutoExpandWidth').addEventListener('click', () => {
      const targetW = parseFloat($('bcOverflowAlert').dataset.expandWidth);
      if (Number.isFinite(targetW) && targetW > 0) {
        state.preset = 'custom_full';
        state.totalWCm = round2(targetW);
        syncSetupInputsFromState();
        recalculateGeometry(true);
        showToast(`تم توسيع العرض الكلي إلى ${state.totalWCm.toFixed(1)} سم للحفاظ على مقاس الغلاف الواحد`);
      }
    });

    // اتجاه الغلاف + Flip
    qsa('[data-direction]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.direction = btn.dataset.direction;
        state.flipped = false;
        syncSetupInputsFromState();
        recalculateGeometry(true);
        if (autoBook.active && autoBook.swatchMode === 'edge') {
          applyAutoBookBackAndColors(true);
        }
      });
    });

    $('btnFlipCovers').addEventListener('click', () => {
      state.flipped = !state.flipped;
      recalculateGeometry(true);
      if (autoBook.active && autoBook.swatchMode === 'edge') {
        applyAutoBookBackAndColors(true);
      }
      showToast('تم تبديل أماكن الغلاف الأمامي والخلفي');
    });

    // نص الكعب
    qsa('[data-spine-orient]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.spineOrient = btn.dataset.spineOrient;
        syncSetupInputsFromState();
        const existing = canvas.getObjects().find((o) => o.bcSpineText === true);
        if (existing) addOrUpdateSpineText();
      });
    });

    $('spineSafeMarginCm').addEventListener('input', debounce(() => {
      state.spineSafeMarginCm = clamp(parseFloat($('spineSafeMarginCm').value) || 0, 0, 10);
      updateSpineTextPlacementIfPresent();
      scheduleDrawGuides();
    }, 100));

    $('btnAddOrUpdateSpineText').addEventListener('click', addOrUpdateSpineText);

    // الخلفية (لون ثابت / تدرج)
    qsa('[data-bg-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bgType = btn.dataset.bgType;
        syncSetupInputsFromState();
        applyBackground(true);
      });
    });

    const onBgChange = debounce(() => applyBackground(true), 100);
    $('bgColor1').addEventListener('input', (e) => {
      state.bgColor1 = e.target.value;
      $('bgColor1Hex').value = e.target.value;
      applyBackground(false);
      onBgChange();
    });
    $('bgColor1Hex').addEventListener('change', (e) => {
      const v = e.target.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(v)) {
        state.bgColor1 = v;
        $('bgColor1').value = v;
        applyBackground(true);
      }
    });
    $('bgGradStart').addEventListener('input', (e) => {
      state.bgGradStart = e.target.value;
      applyBackground(false);
      onBgChange();
    });
    $('bgGradEnd').addEventListener('input', (e) => {
      state.bgGradEnd = e.target.value;
      applyBackground(false);
      onBgChange();
    });
    $('bgGradAngle').addEventListener('input', (e) => {
      state.bgGradAngle = parseInt(e.target.value, 10) || 0;
      $('bgGradAngleVal').textContent = state.bgGradAngle + '°';
      applyBackground(false);
      onBgChange();
    });

    // رفع صور الأمامي / الخلفي / المفرود
    $('inputFrontImg').addEventListener('change', (e) => {
      if (e.target.files[0]) uploadCoverSlotImage('front', e.target.files[0]);
      e.target.value = '';
    });
    $('inputBackImg').addEventListener('change', (e) => {
      if (e.target.files[0]) uploadCoverSlotImage('back', e.target.files[0]);
      e.target.value = '';
    });
    $('inputSpreadImg').addEventListener('change', (e) => {
      if (e.target.files[0]) uploadCoverSlotImage('spread', e.target.files[0]);
      e.target.value = '';
    });

    qsa('[data-slot-fit]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const slot = sel.dataset.slotFit;
        const obj = findCoverSlotObject(slot);
        if (obj) {
          fitSlotImageToRegion(obj, slot, sel.value);
          canvas.requestRenderAll();
          pushHistory();
        }
      });
    });

    qsa('[data-slot-clear]').forEach((btn) => {
      btn.addEventListener('click', () => clearCoverSlot(btn.dataset.slotClear));
    });

    // النصوص
    $('btnAddHeading').addEventListener('click', () => addTextBox('heading'));
    $('btnAddBodyText').addEventListener('click', () => addTextBox('body'));

    const debouncedTextCommit = debounce(() => applyTextControlsToActive(true), 100);
    ['txtFontFamily', 'txtFontSize', 'txtLineHeight', 'txtFillColor', 'txtStrokeColor', 'txtShadowColor', 'chkTxtShadow'].forEach((id) => {
      $(id).addEventListener('input', () => {
        applyTextControlsToActive(false);
        debouncedTextCommit();
      });
      $(id).addEventListener('change', () => applyTextControlsToActive(true));
    });
    $('txtStrokeWidth').addEventListener('input', (e) => {
      $('txtStrokeWidthVal').textContent = e.target.value;
      applyTextControlsToActive(false);
      debouncedTextCommit();
    });
    $('txtOpacity').addEventListener('input', (e) => {
      $('txtOpacityVal').textContent = e.target.value + '%';
      applyTextControlsToActive(false);
      debouncedTextCommit();
    });
    $('txtShadowBlur').addEventListener('input', (e) => {
      $('txtShadowBlurVal').textContent = e.target.value;
      applyTextControlsToActive(false);
      debouncedTextCommit();
    });

    $('btnTxtBold').addEventListener('click', () => {
      state.txtBold = !state.txtBold;
      $('btnTxtBold').classList.toggle('is-active', state.txtBold);
      applyTextControlsToActive(true);
    });
    $('btnTxtItalic').addEventListener('click', () => {
      state.txtItalic = !state.txtItalic;
      $('btnTxtItalic').classList.toggle('is-active', state.txtItalic);
      applyTextControlsToActive(true);
    });
    qsa('[data-align]').forEach((b) => {
      b.addEventListener('click', () => {
        state.txtAlign = b.dataset.align;
        qsa('[data-align]').forEach((x) => x.classList.toggle('is-active', x === b));
        applyTextControlsToActive(true);
      });
    });
    $('btnTxtDirRtl').addEventListener('click', () => {
      state.txtDir = 'rtl';
      $('btnTxtDirRtl').classList.add('is-active');
      $('btnTxtDirLtr').classList.remove('is-active');
      applyTextControlsToActive(true);
    });
    $('btnTxtDirLtr').addEventListener('click', () => {
      state.txtDir = 'ltr';
      $('btnTxtDirLtr').classList.add('is-active');
      $('btnTxtDirRtl').classList.remove('is-active');
      applyTextControlsToActive(true);
    });

    // أدوات المسح والتغطية
    $('retouchColorInput').addEventListener('input', (e) => setRetouchColor(e.target.value));
    $('retouchColorHex').addEventListener('change', (e) => setRetouchColor(e.target.value.trim()));
    $('btnQuickEyedropper').addEventListener('click', () => setActiveTool('eyedropper', true));
    $('eyedropperRadius').addEventListener('change', (e) => {
      state.eyedropperRadius = parseInt(e.target.value, 10) || 0;
    });

    $('brushSizeRange').addEventListener('input', (e) => {
      state.brushSize = parseInt(e.target.value, 10) || 20;
      $('brushSizeVal').textContent = state.brushSize;
      configureBrush();
    });
    $('brushBlurRange').addEventListener('input', (e) => {
      state.brushBlur = parseInt(e.target.value, 10) || 0;
      $('brushBlurVal').textContent = state.brushBlur;
      configureBrush();
    });
    $('brushOpacityRange').addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10) || 100;
      state.brushOpacity = pct / 100;
      $('brushOpacityVal').textContent = pct + '%';
      configureBrush();
    });

    $('coverBoxBlur').addEventListener('input', (e) => {
      state.coverBoxBlur = parseInt(e.target.value, 10) || 0;
      $('coverBoxBlurVal').textContent = state.coverBoxBlur;
    });
    $('coverBoxRadius').addEventListener('input', (e) => {
      state.coverBoxRadius = parseInt(e.target.value, 10) || 0;
      $('coverBoxRadiusVal').textContent = state.coverBoxRadius;
    });
    $('btnInsertCoverBox').addEventListener('click', () => {
      const reg = getRegionsPx();
      insertCoverRect(reg.front.x + reg.front.w * 0.25, state.previewH * 0.45, 220, 48);
      setActiveTool('select', false);
    });

    $('btnPickCloneSource').addEventListener('click', () => {
      state.clonePickArmed = true;
      updateCloneStatusUI();
      showToast('انقر على منطقة نظيفة من الخلفية لتعيينها كمصدر');
    });
    $('btnClearCloneSource').addEventListener('click', () => {
      state.cloneSource = null;
      state.clonePickArmed = false;
      updateCloneStatusUI();
      renderToolOverlay();
    });
    $('cloneSizeRange').addEventListener('input', (e) => {
      state.cloneSize = parseInt(e.target.value, 10) || 34;
      $('cloneSizeVal').textContent = state.cloneSize;
      renderToolOverlay();
    });
    $('cloneFeatherRange').addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10) || 0;
      state.cloneFeather = pct / 100;
      $('cloneFeatherVal').textContent = pct + '%';
    });
    $('cloneOpacityRange').addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10) || 100;
      state.cloneOpacity = pct / 100;
      $('cloneOpacityVal').textContent = pct + '%';
    });

    $('btnClearAllRetouch').addEventListener('click', () => {
      const retouchObjs = canvas.getObjects().filter((o) => o.bcRole === 'retouch');
      if (!retouchObjs.length) {
        showToast('لا توجد ضربات تغطية أو ختم حالياً.');
        return;
      }
      retouchObjs.forEach((o) => canvas.remove(o));
      canvas.requestRenderAll();
      refreshLayers();
      pushHistory();
      showToast('تم مسح جميع طبقات التغطية والختم المضافة');
    });

    // الأشكال والأشرطة
    $('shapeStrokeWidth').addEventListener('input', (e) => {
      $('shapeStrokeWidthVal').textContent = e.target.value;
    });
    qsa('[data-add-shape]').forEach((btn) => {
      btn.addEventListener('click', () => addShape(btn.dataset.addShape));
    });

    // الشعارات والأيقونات
    qsa('[data-logo-crop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.logoCropShape = btn.dataset.logoCrop;
        qsa('[data-logo-crop]').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
    $('inputLogoImg').addEventListener('change', (e) => {
      if (e.target.files[0]) uploadLogoImage(e.target.files[0]);
      e.target.value = '';
    });
    qsa('[data-add-icon]').forEach((btn) => {
      btn.addEventListener('click', () => addPresetIcon(btn.dataset.addIcon));
    });

    // QR & Barcode
    $('btnAddQrCode').addEventListener('click', addQrCodeToCanvas);
    $('btnAddBarcode').addEventListener('click', addBarcodeToCanvas);

    // خصائص العنصر المحدد
    const debouncedSelCommit = debounce(() => pushHistory(), 120);
    $('selAngle').addEventListener('input', (e) => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      obj.rotate(parseFloat(e.target.value) || 0);
      obj.setCoords();
      canvas.requestRenderAll();
      debouncedSelCommit();
    });
    $('selOpacity').addEventListener('input', (e) => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      const pct = parseInt(e.target.value, 10) || 100;
      $('selOpacityVal').textContent = pct + '%';
      obj.set('opacity', pct / 100);
      canvas.requestRenderAll();
      debouncedSelCommit();
    });

    qsa('[data-center-in]').forEach((btn) => {
      btn.addEventListener('click', () => centerActiveObjectIn(btn.dataset.centerIn));
    });
    qsa('[data-apply-crop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const active = canvas.getActiveObject();
        const obj = (active && active.bcRole === 'asset' && isFabricImageObj(active))
          ? active
          : (lastSelectedImageObj && lastSelectedImageObj.bcRole === 'asset' && canvas.getObjects().includes(lastSelectedImageObj)
            ? lastSelectedImageObj
            : null);
        if (obj) {
          applyCropShapeToImage(obj, btn.dataset.applyCrop);
          pushHistory();
          showToast('تم تطبيق شكل القص الهندسي على الصورة');
        } else {
          showToast('القص بالأشكال الهندسية متاح للشعارات والصور المضافة (أو استخرج جزءاً مقصوصاً أولاً ثم قصّه بشكل هندسي).');
        }
      });
    });

    $('btnSelForward').addEventListener('click', () => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      canvas.bringObjectForward(obj);
      canvas.requestRenderAll();
      refreshLayers();
      pushHistory();
    });
    $('btnSelBackward').addEventListener('click', () => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      canvas.sendObjectBackwards(obj);
      canvas.requestRenderAll();
      refreshLayers();
      pushHistory();
    });
    $('btnSelDuplicate').addEventListener('click', () => duplicateObject(canvas.getActiveObject()));
    $('btnSelLock').addEventListener('click', () => toggleLockObject(canvas.getActiveObject()));
    $('btnSelDelete').addEventListener('click', () => deleteObject(canvas.getActiveObject()));

    $('btnClearCanvas').addEventListener('click', () => {
      if (!canvas.getObjects().length) return;
      if (!window.confirm('هل تريد حذف جميع العناصر من مساحة الغلاف؟')) return;
      canvas.getObjects().forEach((o) => revokeImageKey(o.bcOrigKey));
      canvas.clear();
      clearAutoBookSession();
      applyBackground(false);
      refreshLayers();
      syncSelectionPanel();
      pushHistory();
    });

    // التكبير بعجلة الماوس + التحريك بالمسطرة (Space + Drag)
    const vp = $('bcViewport');
    vp.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        applyZoom(state.zoom * factor);
      }
    }, { passive: false });

    vp.addEventListener('mousedown', (e) => {
      if (isSpaceDown) {
        panDrag = { x: e.clientX, y: e.clientY, sl: vp.scrollLeft, st: vp.scrollTop };
        vp.classList.add('cursor-panning');
        e.preventDefault();
      }
    });
    window.addEventListener('mousemove', (e) => {
      if (!panDrag) return;
      vp.scrollLeft = panDrag.sl - (e.clientX - panDrag.x);
      vp.scrollTop = panDrag.st - (e.clientY - panDrag.y);
    });
    window.addEventListener('mouseup', () => {
      if (panDrag) {
        panDrag = null;
        vp.classList.remove('cursor-panning');
      }
    });

    // اختصارات الكيبورد المألوفة
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      const isEditingInput = tag === 'input' || tag === 'textarea' || tag === 'select';
      const activeObj = canvas ? canvas.getActiveObject() : null;
      const isEditingText = !!(activeObj && activeObj.isEditing);

      if (e.code === 'Space' && !isEditingInput && !isEditingText) {
        if (!isSpaceDown) {
          isSpaceDown = true;
          vp.classList.add('cursor-pan');
        }
        e.preventDefault();
        return;
      }

      if (isEditingInput || isEditingText) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) restoreHistoryAt(history.index + 1);
        else restoreHistoryAt(history.index - 1);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        restoreHistoryAt(history.index + 1);
        return;
      }

      if (e.key === 'Escape' && state.activeTool === 'crop') {
        clearCropBox();
        return;
      }
      if (e.key === 'Enter' && state.activeTool === 'crop' && cropBox && cropBox.w > 8 && cropBox.h > 8) {
        e.preventDefault();
        applyCropToTargetImage();
        return;
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'c') {
        setActiveTool('crop', true);
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (activeObj) {
          e.preventDefault();
          deleteObject(activeObj);
        }
        return;
      }

      // الأسهم لتحريك العنصر المحدد بدقة 1px (أو 10px مع Shift)
      if (activeObj && !activeObj.lockMovementX && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        if (e.key === 'ArrowUp') activeObj.top -= step;
        if (e.key === 'ArrowDown') activeObj.top += step;
        if (e.key === 'ArrowLeft') activeObj.left -= step;
        if (e.key === 'ArrowRight') activeObj.left += step;
        activeObj.setCoords();
        canvas.requestRenderAll();
        debouncedSelCommit();
        return;
      }

      if (e.key === '+' || e.key === '=') applyZoom(state.zoom * 1.12);
      if (e.key === '-') applyZoom(state.zoom / 1.12);
      if (e.key === '0') applyZoom(null);
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        isSpaceDown = false;
        vp.classList.remove('cursor-pan', 'cursor-panning');
      }
    });

    window.addEventListener('resize', debounce(() => applyZoom(null), 150));

    // تنظيف كل Blob URLs عند إغلاق الصفحة
    window.addEventListener('beforeunload', () => {
      Array.from(imageStore.keys()).forEach(revokeImageKey);
    });
  }

  /* ------------------------------------------------------------------------
     التهيئة الأولية للاستوديو
     ------------------------------------------------------------------------ */
  async function init() {
    F = window.fabric;
    if (!F || !F.Canvas) {
      showToast('تعذر تحميل محرك التصميم Fabric.js — يرجى تحديث الصفحة.');
      return;
    }

    FabricImage = F.FabricImage || F.Image;

    // تفعيل objectCaching وخصائص التحديد المخصصة لتجربة سلسة جداً
    if (F.FabricObject) {
      F.FabricObject.ownDefaults.objectCaching = true;
      F.FabricObject.ownDefaults.transparentCorners = false;
      F.FabricObject.ownDefaults.cornerColor = '#06b6d4';
      F.FabricObject.ownDefaults.cornerStrokeColor = '#071222';
      F.FabricObject.ownDefaults.borderColor = '#06b6d4';
      F.FabricObject.ownDefaults.cornerSize = 9;
      F.FabricObject.customProperties = Array.from(
        new Set([
          ...(F.FabricObject.customProperties || []),
          'bcId', 'bcName', 'bcRole', 'bcSlot', 'bcFitMode',
          'bcOrigKey', 'bcCropShape', 'bcSpineText', 'bcTextDir',
        ])
      );
    }

    guidesCanvas = $('bcGuidesCanvas');
    toolCanvas = $('bcToolCanvas');

    syncSetupInputsFromState();
    recalculateGeometry(false);

    canvas = new F.Canvas('bcCanvas', {
      width: state.previewW,
      height: state.previewH,
      backgroundColor: state.bgColor1,
      preserveObjectStacking: true,
      enableRetinaScaling: false,
      selectionColor: 'rgba(6, 182, 212, 0.14)',
      selectionBorderColor: '#06b6d4',
      selectionLineWidth: 1.4,
    });

    bindCanvasEvents();
    bindUiEvents();

    // انتظار جاهزية الخطوط لضمان رسم عربي متصل وسليم
    try {
      await document.fonts.ready;
    } catch (_) {}

    applyBackground(false);
    applyZoom(null);
    refreshLayers();
    pushHistory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
