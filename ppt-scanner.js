(() => {
  'use strict';

  const stage = document.getElementById('pptStage');
  const belt = document.getElementById('pptBelt');
  const trackBefore = document.getElementById('pptTrackBefore');
  const trackAfter = document.getElementById('pptTrackAfter');
  const cv = document.getElementById('pptFx');
  const badgeTitle = document.getElementById('pptBadgeTitle');
  const badgeNum = document.getElementById('pptBadgeNum');
  const badgeTag = document.getElementById('pptBadgeTag');
  const dotsBar = document.getElementById('pptDotsBar');
  const togglePlayBtn = document.getElementById('pptTogglePlay');
  const playIcon = document.getElementById('pptPlayIcon');
  const playText = document.getElementById('pptPlayText');

  if (!stage || !belt || !trackBefore || !trackAfter || !cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const SLIDES = [
    {
      id: 'sinus',
      label: 'Sinus Elevation',
      title: 'Clinical Implantology — Sinus Floor Elevation',
      reduction: 78,
      tag: 'بورتفوليو كلينيكال',
      img: 'images/ppt-sinus-elevation.jpg',
      alt: 'عرض إكلينيكي وإشعاعي لزراعة الأسنان — Sinus Floor Elevation',
      before: `
        <div class="ppt-before-bar"><span>Sinus_Elevation_Notes.docx</span><span class="ppt-before-pill">Raw Draft</span></div>
        <div class="ppt-before-body">
          <h4>Sinus Floor Elevation &amp; Implant Placement Protocol</h4>
          <p>In cases of reduced residual bone height in the posterior maxilla, preoperative CBCT evaluation is essential to measure sub-antral bone thickness, rule out sinus pathology, and select between lateral window and transcrestal sinus floor elevation with simultaneous bone grafting...</p>
        </div>
        <div class="ppt-before-foot"><span>Dense clinical text</span><span>No radiographic hierarchy</span></div>
      `
    },
    {
      id: 'pulmonary',
      label: 'Pulmonary HTN',
      title: 'Pediatric Cardiology — Pulmonary Hypertension',
      reduction: 76,
      tag: 'إنفوجرافيك طبي منظم',
      img: 'images/ppt-pulmonary-hypertension.jpg',
      alt: 'عرض طبي تخصصي — ارتفاع ضغط الشريان الرئوي وإدارته في الأطفال',
      before: `
        <div class="ppt-before-bar"><span>Pulmonary_HTN_Pediatrics.docx</span><span class="ppt-before-pill">Raw Draft</span></div>
        <div class="ppt-before-body">
          <h4>Pulmonary Hypertension and Its Management in Pediatrics</h4>
          <ul>
            <li>Clinical classification of idiopathic, heritable, and congenital heart disease-associated PAH.</li>
            <li>Diagnostic workup including echocardiography, right heart catheterization, and risk stratification.</li>
            <li>Targeted vasodilator therapy protocols and long-term multidisciplinary ICU follow-up.</li>
          </ul>
        </div>
        <div class="ppt-before-foot"><span>Cluttered bullet list</span><span>Hard to read in auditorium</span></div>
      `
    },
    {
      id: 'cvc',
      label: 'Pediatric CVC',
      title: 'Pediatric Nursing — Central Venous Catheter Care',
      reduction: 79,
      tag: 'هيكلة علمية واضحة',
      img: 'images/ppt-pediatric-cvc.jpg',
      alt: 'عرض أكاديمي في تمريض الأطفال — Central Venous Catheter Care',
      before: `
        <div class="ppt-before-bar"><span>Pediatric_CVC_Protocol.docx</span><span class="ppt-before-pill">Raw Draft</span></div>
        <div class="ppt-before-body">
          <h4>Central Venous Catheter Care in Pediatric Patients</h4>
          <p>Evidence-based nursing care for pediatric central venous catheters requires strict aseptic hand hygiene, chlorhexidine skin antisepsis, sterile dressing changes at scheduled intervals, daily site assessment for erythema or occlusion, and standardized CLABSI prevention bundles...</p>
        </div>
        <div class="ppt-before-foot"><span>Wall of plain text</span><span>Loses audience focus</span></div>
      `
    },
    {
      id: 'periostin',
      label: 'Periostin & EGF',
      title: 'Dentistry Thesis — Periostin & EGF Levels',
      reduction: 75,
      tag: 'عرض بحثي متكامل',
      img: 'images/ppt-periostin-egf.jpg',
      alt: 'عرض مناقشة ماجستير طب الأسنان — Periostin و EGF',
      before: `
        <div class="ppt-before-bar"><span>Periostin_EGF_Thesis.docx</span><span class="ppt-before-pill">Raw Draft</span></div>
        <div class="ppt-before-body">
          <h4>Evaluation of Gingival Crevicular Fluid Periostin &amp; EGF</h4>
          <p>This study aimed to evaluate biochemical changes in Periostin and Epidermal Growth Factor (EGF) levels across study and control groups before and after non-surgical periodontal therapy, correlating biomarker expression with clinical attachment level...</p>
        </div>
        <div class="ppt-before-foot"><span>Raw thesis paragraph</span><span>Key metrics buried</span></div>
      `
    },
    {
      id: 'quercetin',
      label: 'Quercetin Gel',
      title: 'Clinical Dentistry — Quercetin Chitosan Gel',
      reduction: 80,
      tag: 'تصميم بحثي احترافي',
      img: 'images/ppt-quercetin-gel.jpg',
      alt: 'عرض سريري في طب الأسنان — Quercetin Chitosan Gel',
      before: `
        <div class="ppt-before-bar"><span>Quercetin_Chitosan_Draft.docx</span><span class="ppt-before-pill">Raw Draft</span></div>
        <div class="ppt-before-body">
          <h4>Local Delivery of Quercetin-Loaded Chitosan Hydrogel</h4>
          <p>Background: Adjunct local drug delivery using biocompatible chitosan hydrogels loaded with quercetin provides sustained anti-inflammatory and antioxidant activity within periodontal pockets. Clinical parameters were recorded at baseline, 1 month, and 3 months...</p>
        </div>
        <div class="ppt-before-foot"><span>Plain Word draft</span><span>No visual contrast</span></div>
      `
    },
    {
      id: 'leadership',
      label: 'Leadership Styles',
      title: 'Master Defense — Six Emotional Leadership Styles',
      reduction: 83,
      tag: 'عرض بصري مقنع',
      img: 'images/ppt-emotional-leadership.jpg',
      alt: 'عرض مناقشة ماجستير — أنماط القيادة العاطفية الستة',
      before: `
        <div class="ppt-before-bar"><span>Emotional_Leadership_Draft.docx</span><span class="ppt-before-pill">Raw Draft</span></div>
        <div class="ppt-before-body">
          <h4>The Six Emotional Leadership Styles &amp; Organizational Impact</h4>
          <ul>
            <li>Visionary, Coaching, Affiliative, and Democratic approaches for building team resonance.</li>
            <li>Pacesetting and Commanding styles and when each should be applied cautiously.</li>
            <li>Comparative impact of each leadership style on workplace climate and performance.</li>
          </ul>
        </div>
        <div class="ppt-before-foot"><span>Generic bullet points</span><span>Zero visual storytelling</span></div>
      `
    }
  ];

  const PALETTE = {
    haze: 'rgba(14, 165, 233, 0.36)',
    colors: ['#0284C7', '#0EA5E9', '#38BDF8', '#7DD3FC', '#BAE6FD', '#E0F2FE', '#FFFFFF']
  };

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;
  let inView = true;

  const items = SLIDES.map((s, i) => {
    const beforeEl = document.createElement('div');
    beforeEl.className = 'ppt-slide-box ppt-slide-before';
    beforeEl.innerHTML = s.before;
    trackBefore.appendChild(beforeEl);

    const afterEl = document.createElement('div');
    afterEl.className = 'ppt-slide-box ppt-slide-after';
    const img = document.createElement('img');
    img.src = s.img;
    img.alt = s.alt;
    img.loading = 'eager';
    img.decoding = 'async';
    img.draggable = false;
    const chip = document.createElement('span');
    chip.className = 'ppt-real-chip';
    chip.textContent = 'من أعمال الموقع الحقيقية';
    afterEl.appendChild(img);
    afterEl.appendChild(chip);
    trackAfter.appendChild(afterEl);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'ppt-dot-btn' + (i === 0 ? ' active' : '');
    dot.textContent = s.label;
    dot.addEventListener('click', () => jumpToSlide(i));
    if (dotsBar) dotsBar.appendChild(dot);

    return { s, beforeEl, afterEl, dot, x: 0 };
  });

  let W = 0, cw = 0, ch = 0, gap = 36, cardTop = 24, Lx = 0, dpr = 1;
  let pos = 0, vel = 0, hovering = false, dragging = false, lastX = 0, lastT = 0;
  let activeIdx = 0, shownPct = SLIDES[0].reduction;
  const sparks = [];

  function measure() {
    const b = belt.getBoundingClientRect();
    W = b.width || window.innerWidth;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = items[0].beforeEl.getBoundingClientRect();
    cw = r.width || 440;
    ch = r.height || (cw * 9 / 16);
    cardTop = parseFloat(window.getComputedStyle(items[0].beforeEl).top) || 24;
    gap = W < 768 ? 20 : Math.max(26, Math.min(60, W * 0.04));
    Lx = W / 2;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(b.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function unit() { return cw + gap; }
  function total() { return unit() * items.length; }

  function jumpToSlide(idx) {
    const u = unit();
    const target = Lx - cw * 0.5 - idx * u;
    pos = target;
    vel = 0;
  }

  function hash(a, b) {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function drawFx(now, dt) {
    const H = cv.height / dpr;
    ctx.clearRect(0, 0, W, H);
    const c = W < 768 ? 5 : 3;
    const bandW = Math.min(115, cw * 0.25);
    const tick = Math.floor(now / 95);

    items.forEach((it) => {
      const cut = Lx - it.x;
      if (cut <= -20 || cut >= cw + 20) return;

      const gx = Lx;
      const g = ctx.createLinearGradient(gx - 42, 0, gx + 18, 0);
      g.addColorStop(0, 'rgba(14,165,233,0)');
      g.addColorStop(0.72, PALETTE.haze);
      g.addColorStop(1, 'rgba(14,165,233,0)');
      ctx.fillStyle = g;
      ctx.fillRect(gx - 42, cardTop, 60, ch);

      const x0 = Math.max(0, Math.floor((Lx - 6) / c) * c);
      const x1 = Math.min(W, Math.ceil(Math.min(it.x + cw, Lx + bandW) / c) * c);
      const y0 = Math.floor(cardTop / c) * c;
      const y1 = Math.ceil((cardTop + ch) / c) * c;

      for (let x = x0; x < x1; x += c) {
        const dist = (x - Lx) / bandW;
        if (dist < -0.05 || dist > 1) continue;
        const density = Math.pow(Math.max(0, 1 - dist), 1.65) * 0.85;
        for (let y = y0; y < y1; y += c) {
          const r = hash(x + tick * 7, y + tick * 13);
          if (r < density) {
            ctx.fillStyle = PALETTE.colors[Math.floor(hash(x * 3, y * 5) * PALETTE.colors.length)];
            ctx.globalAlpha = Math.max(0.15, (1 - dist) * 0.95);
            ctx.fillRect(x, y, c - 0.6, c - 0.6);
          }
        }
      }
      ctx.globalAlpha = 1;

      if (!reduce && !paused && sparks.length < 36 && Math.random() < 0.45) {
        sparks.push({
          x: Lx + (Math.random() - 0.3) * 14,
          y: cardTop + Math.random() * ch,
          vx: 18 + Math.random() * 55,
          vy: (Math.random() - 0.5) * 26,
          life: 0.45 + Math.random() * 0.55,
          age: 0,
          sz: 2 + Math.random() * 2.5,
          col: PALETTE.colors[Math.floor(Math.random() * PALETTE.colors.length)]
        });
      }
    });

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) { sparks.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      ctx.globalAlpha = (1 - sp.age / sp.life) * 0.9;
      ctx.fillStyle = sp.col;
      ctx.fillRect(sp.x, sp.y, sp.sz, sp.sz);
    }
    ctx.globalAlpha = 1;
  }

  function render(now, dt) {
    const u = unit();
    const T = total();
    const autoSpeed = -Math.max(42, Math.min(84, W * 0.068));

    if (!dragging && !paused && !reduce) {
      const targetV = hovering ? autoSpeed * 0.28 : autoSpeed;
      vel += (targetV - vel) * Math.min(1, dt * 6);
      pos += vel * dt;
    } else if (!dragging) {
      vel *= Math.pow(0.08, dt);
      pos += vel * dt;
    }

    let closestIdx = activeIdx;
    let closestDist = Infinity;

    items.forEach((it, i) => {
      let x = ((pos + i * u) % T + T) % T;
      if (x > T - u) x -= T;
      it.x = x;

      const tr = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      it.beforeEl.style.transform = tr;
      it.afterEl.style.transform = tr;

      const cut = Math.max(0, Math.min(cw, Lx - x));
      it.beforeEl.style.clipPath = `inset(0 0 0 ${cut.toFixed(1)}px round 14px)`;
      it.afterEl.style.clipPath = `inset(0 ${(cw - cut).toFixed(1)}px 0 0 round 14px)`;

      const centerDist = Math.abs(x + cw * 0.5 - Lx);
      if (centerDist < closestDist) {
        closestDist = centerDist;
        closestIdx = i;
      }
    });

    if (closestIdx !== activeIdx) {
      activeIdx = closestIdx;
      items.forEach((it, idx) => it.dot.classList.toggle('active', idx === activeIdx));
      if (badgeTitle) badgeTitle.textContent = SLIDES[activeIdx].title;
      if (badgeTag) badgeTag.textContent = SLIDES[activeIdx].tag;
    }

    const activeItem = items[activeIdx];
    const progress = Math.max(0, Math.min(1, (Lx - activeItem.x) / cw));
    const targetPct = Math.round(SLIDES[activeIdx].reduction * (0.45 + 0.55 * progress));
    shownPct += (targetPct - shownPct) * Math.min(1, dt * 10);
    if (badgeNum) badgeNum.textContent = `−${Math.round(shownPct)}% نص`;

    drawFx(now, dt);
  }

  belt.addEventListener('pointerenter', () => { hovering = true; });
  belt.addEventListener('pointerleave', () => { hovering = false; });
  belt.addEventListener('pointerdown', (e) => {
    dragging = true;
    belt.classList.add('dragging');
    belt.setPointerCapture(e.pointerId);
    lastX = e.clientX;
    lastT = performance.now();
    vel = 0;
  });
  belt.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(0.004, (now - lastT) / 1000);
    pos += dx;
    vel = dx / dt;
    lastX = e.clientX;
    lastT = now;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    belt.classList.remove('dragging');
  };
  belt.addEventListener('pointerup', endDrag);
  belt.addEventListener('pointercancel', endDrag);

  if (togglePlayBtn) {
    togglePlayBtn.addEventListener('click', () => {
      paused = !paused;
      togglePlayBtn.setAttribute('aria-pressed', String(paused));
      if (playIcon) playIcon.textContent = paused ? '▶' : '❚❚';
      if (playText) playText.textContent = paused ? 'تشغيل' : 'إيقاف مؤقت';
    });
  }

  let rafId = 0;
  let prev = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
    prev = now;
    if (inView) render(now, dt);
    rafId = requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) prev = performance.now();
    }, { threshold: 0.05 });
    io.observe(stage);
  }

  window.addEventListener('resize', () => {
    measure();
    render(performance.now(), 0.016);
  });

  measure();
  jumpToSlide(0);
  render(performance.now(), 0.016);
  rafId = requestAnimationFrame(loop);
})();
