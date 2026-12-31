/* ==========================================================================
   توليد رموز QR Code (قياسي قابل للمسح) و Barcode (Code-128B) وأيقونات فيكتور
   تعمل 100% داخل المتصفح بدون أي مكتبات خارجية أو اتصال بسيرفر
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1) مولّد QR Code قياسي (ISO/IEC 18004 — Byte Mode — ECC Level M, v1..v10)
     ------------------------------------------------------------------------ */
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGalois() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Array(ecCount).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res.shift();
      res.push(0);
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  // جدول إصدارات QR لمستوى تصحيح الأخطاء M:
  // [version, totalDataCodewords, ecPerBlock, blocksGroup1, dataPerBlockG1, blocksGroup2, dataPerBlockG2, alignCoords]
  const QR_VERSIONS_M = [
    null,
    [1,  16, 10, 1, 16, 0,  0, []],
    [2,  28, 16, 1, 28, 0,  0, [6, 18]],
    [3,  44, 26, 1, 44, 0,  0, [6, 22]],
    [4,  64, 18, 2, 32, 0,  0, [6, 26]],
    [5,  86, 24, 2, 43, 0,  0, [6, 30]],
    [6, 108, 16, 4, 27, 0,  0, [6, 34]],
    [7, 124, 18, 4, 31, 0,  0, [6, 22, 38]],
    [8, 154, 22, 2, 38, 2, 39, [6, 24, 42]],
    [9, 182, 22, 3, 36, 2, 37, [6, 26, 46]],
    [10, 216, 26, 4, 43, 1, 44, [6, 28, 50]],
  ];

  // Format info bits for ECC M (00) + mask 0..7 (precomputed BCH(15,5) ^ 0x5412)
  const FORMAT_INFO_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // Version info bits for v7..v10
  const VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3,
  };

  function encodeQrMatrix(text) {
    const bytes = new TextEncoder().encode(text || ' ');
    let spec = null;
    for (let v = 1; v <= 10; v++) {
      const cap = QR_VERSIONS_M[v][1];
      const headerBits = 4 + (v <= 9 ? 8 : 16);
      if (bytes.length * 8 + headerBits <= cap * 8) {
        spec = QR_VERSIONS_M[v];
        break;
      }
    }
    if (!spec) {
      throw new Error('النص طويل جداً لرمز QR (الحد الأقصى ~210 حرف).');
    }

    const [ver, totalDataCW, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, align] = spec;
    const size = ver * 4 + 17;

    // 1. Build bit stream (Byte mode 0100)
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    // Terminator + byte pad
    const maxBits = totalDataCW * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCW = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCW.push(b);
    }
    let padToggle = 0;
    while (dataCW.length < totalDataCW) {
      dataCW.push(padToggle === 0 ? 0xec : 0x11);
      padToggle ^= 1;
    }

    // 2. Split into RS blocks & interleave
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1Blocks; i++) {
      const blk = dataCW.slice(offset, offset + g1Data);
      offset += g1Data;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecPerBlock));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const blk = dataCW.slice(offset, offset + g2Data);
      offset += g2Data;
      dataBlocks.push(blk);
      ecBlocks.push(rsRemainder(blk, ecPerBlock));
    }

    const finalCW = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) finalCW.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        finalCW.push(ecBlocks[b][i]);
      }
    }

    // 3. Build function patterns
    const modules = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, dark) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      modules[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark =
            inOuter &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r, c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        const cr = align[i];
        const cc = align[j];
        if (isFunc[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Reserve format info areas + dark module
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = size - 8; i < size; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    setFunc(size - 8, 8, true);

    // Version info for v >= 7
    if (ver >= 7) {
      const vBits = VERSION_INFO[ver];
      for (let i = 0; i < 18; i++) {
        const dark = ((vBits >>> i) & 1) === 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, dark);
        setFunc(c, r, dark);
      }
    }

    // 4. Place data bits in zigzag
    const dataBits = [];
    for (let i = 0; i < finalCW.length; i++) {
      for (let b = 7; b >= 0; b--) dataBits.push((finalCW[i] >>> b) & 1);
    }

    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[r][c]) {
            modules[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // 5. Evaluate best mask 0..7
    const maskFn = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
    ];

    let bestMask = 0;
    let bestScore = Infinity;
    let bestMatrix = null;

    for (let m = 0; m < 8; m++) {
      const mat = modules.map((row) => Int8Array.from(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn[m](r, c)) {
            mat[r][c] ^= 1;
          }
        }
      }
      // Write format info
      const fmt = FORMAT_INFO_M[m];
      for (let i = 0; i <= 5; i++) mat[8][i] = (fmt >>> (14 - i)) & 1;
      mat[8][7] = (fmt >>> 8) & 1;
      mat[8][8] = (fmt >>> 7) & 1;
      mat[7][8] = (fmt >>> 6) & 1;
      for (let i = 0; i <= 5; i++) mat[5 - i][8] = (fmt >>> (5 - i)) & 1;

      for (let i = 0; i <= 7; i++) mat[8][size - 1 - i] = (fmt >>> i) & 1;
      for (let i = 0; i <= 6; i++) mat[size - 1 - i][8] = (fmt >>> (14 - i)) & 1;

      // Simple penalty score (runs + 2x2 blocks + balance)
      let penalty = 0;
      let darkCount = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 0; c < size; c++) {
          if (mat[r][c]) darkCount++;
          if (c > 0) {
            if (mat[r][c] === mat[r][c - 1]) run++;
            else {
              if (run >= 5) penalty += 3 + (run - 5);
              run = 1;
            }
          }
          if (r < size - 1 && c < size - 1) {
            const v = mat[r][c];
            if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
              penalty += 3;
            }
          }
        }
        if (run >= 5) penalty += 3 + (run - 5);
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (mat[r][c] === mat[r - 1][c]) run++;
          else {
            if (run >= 5) penalty += 3 + (run - 5);
            run = 1;
          }
        }
        if (run >= 5) penalty += 3 + (run - 5);
      }
      const ratio = Math.abs((darkCount * 100) / (size * size) - 50);
      penalty += Math.floor(ratio / 5) * 10;

      if (penalty < bestScore) {
        bestScore = penalty;
        bestMask = m;
        bestMatrix = mat;
      }
    }

    return { matrix: bestMatrix, size, version: ver, mask: bestMask };
  }

  function renderQrDataUrl(text, fgColor, bgColor, pxSize) {
    const { matrix, size } = encodeQrMatrix(text);
    const quiet = 3;
    const totalMods = size + quiet * 2;
    const scale = Math.max(4, Math.floor((pxSize || 512) / totalMods));
    const dim = totalMods * scale;

    const canvas = document.createElement('canvas');
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, dim, dim);

    ctx.fillStyle = fgColor || '#0b192c';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c]) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    return canvas.toDataURL('image/png');
  }

  /* ------------------------------------------------------------------------
     2) مولّد Barcode قياسي (Code-128B — قابل للمسح)
     ------------------------------------------------------------------------ */
  const CODE128_PATTERNS = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  function renderBarcodeDataUrl(rawText, fgColor, bgColor) {
    const clean = (rawText || '978-977-0012-34').replace(/[^\x20-\x7E]/g, '').slice(0, 32) || '1234567890';
    const codes = [104]; // Start Code B
    let checksum = 104;

    for (let i = 0; i < clean.length; i++) {
      const val = clean.charCodeAt(i) - 32;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop

    const quietModules = 10;
    let totalModules = quietModules * 2;
    const patterns = codes.map((c) => CODE128_PATTERNS[c]);
    patterns.forEach((p) => {
      for (let i = 0; i < p.length; i++) totalModules += parseInt(p[i], 10);
    });

    const modW = Math.max(3, Math.floor(720 / totalModules));
    const width = totalModules * modW;
    const barH = 190;
    const padTop = 22;
    const textArea = 54;
    const height = padTop + barH + textArea;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = fgColor || '#0b192c';
    let x = quietModules * modW;
    patterns.forEach((pat) => {
      for (let i = 0; i < pat.length; i++) {
        const w = parseInt(pat[i], 10) * modW;
        if (i % 2 === 0) {
          ctx.fillRect(x, padTop, w, barH);
        }
        x += w;
      }
    });

    ctx.fillStyle = fgColor || '#0b192c';
    ctx.font = '700 28px Inter, Cairo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clean, width / 2, padTop + barH + textArea / 2);

    return canvas.toDataURL('image/png');
  }

  /* ------------------------------------------------------------------------
     3) أيقونات فيكتور جاهزة للكتب والملازم (WhatsApp, Phone, University, Book...)
     ------------------------------------------------------------------------ */
  const ICON_SVGS = {
    whatsapp: {
      label: 'أيقونة واتساب',
      viewBox: '0 0 24 24',
      path: 'M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.48 0 .12 5.35 .12 11.94c0 2.1.55 4.16 1.59 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.58 0 11.93-5.36 11.93-11.94 0-3.19-1.24-6.18-3.48-8.42zM12.07 21.82h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.91 9.88zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z',
      fillMode: true,
    },
    phone: {
      label: 'أيقونة هاتف',
      viewBox: '0 0 24 24',
      path: 'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
      fillMode: true,
    },
    gradcap: {
      label: 'شعار جامعة / تخرج',
      viewBox: '0 0 24 24',
      path: 'M12 3L1 9l11 6 9-4.91V17h2V9L12 3zm-7 9.18v4L12 20l7-3.82v-4L12 16l-7-3.82z',
      fillMode: true,
    },
    book: {
      label: 'أيقونة كتاب',
      viewBox: '0 0 24 24',
      path: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM9 4h2v5l-1-.75L9 9V4zm9 16H6V4h1v9l3-2.25L13 13V4h5v16z',
      fillMode: true,
    },
    globe: {
      label: 'أيقونة منصة / موقع',
      viewBox: '0 0 24 24',
      path: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
      fillMode: true,
    },
    location: {
      label: 'أيقونة عنوان',
      viewBox: '0 0 24 24',
      path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z',
      fillMode: true,
    },
  };

  global.BookCoverCodes = {
    renderQrDataUrl,
    renderBarcodeDataUrl,
    ICON_SVGS,
  };
})(window);
