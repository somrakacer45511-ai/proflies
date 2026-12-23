/* =========================================================
   Professional Extensions:
   - Pure-JS ISO 18004 QR Code Matrix + <canvas> renderer (zero external calls)
   - vCard (.vcf) Digital Business Card modal
   - 1-Click High-Res Resume PNG Exporter (<canvas>)
   - Command Palette (Ctrl+K) quick search & actions
   ========================================================= */
(function () {
  "use strict";

  const App = window.ProfileApp;
  const Sec = window.Security;
  const esc = Sec.esc;
  const $ = (s, c = document) => c.querySelector(s);

  /* =========================================================
     1. Compact ISO 18004 Byte-Mode QR Encoder (Versions 1..6, ECC-L)
     ========================================================= */
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();
  const gfMul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);

  function rsGenerator(deg) {
    let g = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], GF_EXP[i]);
      }
      g = next;
    }
    return g;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (!coef) continue;
      for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
    }
    return res.slice(data.length);
  }

  // [version, totalDataBytes, ecBytesPerBlock, numBlocks, alignPositions]
  const QR_VERSIONS = [
    [1, 19, 7, 1, []],
    [2, 34, 10, 1, [6, 18]],
    [3, 55, 15, 1, [6, 22]],
    [4, 80, 20, 1, [6, 26]],
    [5, 108, 26, 1, [6, 30]],
    [6, 136, 18, 2, [6, 34]],
    [7, 156, 20, 2, [6, 22, 38]],
    [8, 194, 24, 2, [6, 24, 42]],
  ];

  function encodeQrMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    const spec = QR_VERSIONS.find((v) => v[1] >= bytes.length + 2) || QR_VERSIONS[QR_VERSIONS.length - 1];
    const [ver, totalData, ecPerBlock, blocks, align] = spec;
    const size = ver * 4 + 17;

    // Bit stream: mode 0100 (4 bits) + len (8 bits) + data + terminator + pad
    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(Math.min(bytes.length, totalData - 2), 8);
    for (let i = 0; i < Math.min(bytes.length, totalData - 2); i++) pushBits(bytes[i], 8);
    pushBits(0, Math.min(4, totalData * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      codewords.push(b);
    }
    for (let p = 0; codewords.length < totalData; p++) codewords.push(p % 2 === 0 ? 0xec : 0x11);

    // Split into blocks & append ECC
    const blockLen = Math.floor(totalData / blocks);
    const dataBlocks = [], ecBlocks = [];
    for (let b = 0; b < blocks; b++) {
      const sl = codewords.slice(b * blockLen, (b + 1) * blockLen);
      dataBlocks.push(sl);
      ecBlocks.push(Array.from(rsRemainder(sl, ecPerBlock)));
    }
    const finalBytes = [];
    for (let i = 0; i < blockLen; i++) for (let b = 0; b < blocks; b++) finalBytes.push(dataBlocks[b][i]);
    for (let i = 0; i < ecPerBlock; i++) for (let b = 0; b < blocks; b++) finalBytes.push(ecBlocks[b][i]);

    // Build matrix (-1 = empty, 0 = white, 1 = black)
    const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));
    const setFixed = (r, c, v) => {
      if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v; fixed[r][c] = 1; }
    };
    const placeFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isBlack = inOuter && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFixed(r0 + dr, c0 + dc, isBlack ? 1 : 0);
        }
      }
    };
    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFixed(6, i, i % 2 === 0 ? 1 : 0);
      setFixed(i, 6, i % 2 === 0 ? 1 : 0);
    }
    for (const r of align) {
      for (const c of align) {
        if (fixed[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            setFixed(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1 ? 1 : 0);
          }
        }
      }
    }

    // Reserve format areas, then set mandatory dark module at (size - 8, 8)
    for (let i = 0; i < 9; i++) {
      if (!fixed[8][i]) setFixed(8, i, 0);
      if (!fixed[i][8]) setFixed(i, 8, 0);
    }
    for (let i = size - 8; i < size; i++) {
      if (!fixed[8][i]) setFixed(8, i, 0);
      if (!fixed[i][8]) setFixed(i, 8, 0);
    }
    setFixed(size - 8, 8, 1);

    // Reserve & populate 18-bit BCH(18, 6) version info blocks for Version 7+
    if (ver >= 7) {
      let v = ver << 12;
      const vGen = 0b1111100100101;
      for (let i = 17; i >= 12; i--) if ((v >> i) & 1) v ^= vGen << (i - 12);
      const verBits = (ver << 12) | v;
      for (let i = 0; i < 18; i++) {
        const bit = (verBits >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFixed(r, c, bit);
        setFixed(c, r, bit);
      }
    }

    // Place data bits (zigzag upward/downward)
    let bitIdx = 0;
    const totalBits = finalBytes.length * 8;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let rowStep = 0; rowStep < size; rowStep++) {
        const r = up ? size - 1 - rowStep : rowStep;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (fixed[r][c]) continue;
          const b = bitIdx < totalBits ? (finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1 : 0;
          mat[r][c] = b;
          bitIdx++;
        }
      }
      up = !up;
    }

    // Evaluate masks 0..3 and write ECC-L format bits (15-bit BCH)
    const fmt = (maskId) => {
      const data5 = (0b01 << 3) | maskId; // ECC L = 01
      let d = data5 << 10;
      const gen = 0b10100110111;
      for (let i = 14; i >= 10; i--) if ((d >> i) & 1) d ^= gen << (i - 10);
      return ((data5 << 10) | d) ^ 0b101010000010010;
    };

    const scoreMask = (m) => {
      let pen = 0;
      for (let r = 0; r < size; r++) {
        let run = 1;
        for (let c = 1; c < size; c++) {
          if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; }
          else run = 1;
        }
      }
      for (let c = 0; c < size; c++) {
        let run = 1;
        for (let r = 1; r < size; r++) {
          if (m[r][c] === m[r - 1][c]) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; }
          else run = 1;
        }
      }
      return pen;
    };

    const maskFns = [
      (r, c) => (r + c) % 2 === 0,
      (r) => r % 2 === 0,
      (_, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
    ];

    let best = null, bestScore = Infinity;
    for (let mId = 0; mId < maskFns.length; mId++) {
      const cand = mat.map((row, r) => row.map((v, c) => (fixed[r][c] ? v : v ^ (maskFns[mId](r, c) ? 1 : 0))));
      const f = fmt(mId);
      const fb = (i) => (f >> i) & 1;
      const coordsA = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
      const coordsB = [[size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8], [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]];
      for (let i = 0; i < 15; i++) {
        cand[coordsA[i][0]][coordsA[i][1]] = fb(14 - i);
        cand[coordsB[i][0]][coordsB[i][1]] = fb(14 - i);
      }
      const sc = scoreMask(cand);
      if (sc < bestScore) { bestScore = sc; best = cand; }
    }
    return best;
  }

  function drawQrCanvas(canvas, text, fg = "#2a1810", bg = "#ffffff") {
    const matrix = encodeQrMatrix(text);
    const quiet = 4;
    const n = matrix.length + quiet * 2;
    const px = 220;
    const scale = Math.max(4, Math.floor(px / n));
    const dim = n * scale;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = fg;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix.length; c++) {
        if (matrix[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }

  /* =========================================================
     2. Business Card Modal & vCard (.vcf) Download
     ========================================================= */
  function buildVCard() {
    const P = App.getProfile();
    const lang = App.getLang();
    const t = (v) => (v && typeof v === "object" ? v[lang] ?? v.th ?? v.en ?? "" : v ?? "");
    const clean = (s) => String(s || "").replace(/\r?\n/g, " ").trim();
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${clean(t(P.name))}`,
      `N:${clean(t(P.name))};;;;`,
      `TITLE:${clean(t(P.role))}`,
      `ORG:${clean(t(P.experience?.[0]?.org) || (lang === "en" ? "Office of Veterinary Public Health" : "สำนักงานสัตวแพทย์สาธารณสุข"))}`,
      P.contact?.phone ? `TEL;TYPE=CELL:${clean(P.contact.phone)}` : "",
      P.contact?.email ? `EMAIL;TYPE=INTERNET:${clean(P.contact.email)}` : "",
      P.contact?.location ? `ADR;TYPE=HOME:;;${clean(t(P.contact.location))};;;;` : "",
      P.contact?.line ? `NOTE:LINE ID: ${clean(P.contact.line)}` : "",
      `URL:${location.href.split("#")[0]}`,
      "END:VCARD",
    ].filter(Boolean);
    return lines.join("\r\n");
  }

  const resolveImg = (u) => (typeof App.resolveImg === "function" ? App.resolveImg(u) : Sec.safeImgUrl(u));
  const slugifyName = (P) => {
    const raw = (P?.name && (P.name.en || P.name.th)) || P?.initials || "Profile";
    return String(raw).trim().replace(/[^a-zA-Z0-9\u0E00-\u0E7F]+/g, "-").replace(/^-+|-+$/g, "") || "Profile";
  };

  function downloadVCard() {
    const vcf = buildVCard();
    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugifyName(App.getProfile())}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openBusinessCard() {
    const modal = $("#card-modal");
    if (!modal) return;
    const P = App.getProfile();
    const lang = App.getLang();
    const t = (v) => (v && typeof v === "object" ? v[lang] ?? v.th ?? v.en ?? "" : v ?? "");

    $("#bc-name").textContent = t(P.name);
    $("#bc-role").textContent = t(P.role);
    $("#bc-phone").textContent = P.contact?.phone || "-";
    $("#bc-email").textContent = P.contact?.email || "-";
    $("#bc-line").textContent = P.contact?.line || "-";

    const av = $("#bc-avatar");
    const photoUrl = resolveImg(P.photo);
    if (photoUrl) {
      av.hidden = false;
      av.innerHTML = `<img src="${esc(photoUrl)}" alt="${esc(t(P.name))}">`;
    } else {
      av.hidden = true;
    }

    drawQrCanvas($("#bc-qr"), location.href.split("#")[0]);
    if (typeof App.openModal === "function") App.openModal(modal, $("#bc-close"));
    else { modal.hidden = false; $("#bc-close")?.focus(); }
  }

  /* =========================================================
     3. 1-Click High-Resolution Resume PNG Generator (<canvas>)
     ========================================================= */
  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        // Handle long Thai/unspaced words cleanly character-by-character
        if (ctx.measureText(w).width > maxW) {
          let chunk = "";
          for (const ch of Array.from(w)) {
            if (ctx.measureText(chunk + ch).width > maxW) { lines.push(chunk); chunk = ch; }
            else chunk += ch;
          }
          cur = chunk;
        } else {
          cur = w;
        }
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  async function exportResumePng() {
    const P = App.getProfile();
    const lang = App.getLang();
    const t = (v) => (v && typeof v === "object" ? v[lang] ?? v.th ?? v.en ?? "" : v ?? "");

    const W = 1240, H = 1754;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Warm cream canvas + deep emerald sidebar (executive modern homage to his original resume)
    ctx.fillStyle = "#fdf9f0";
    ctx.fillRect(0, 0, W, H);

    const sideW = 420;
    ctx.fillStyle = "#0e4d34";
    ctx.fillRect(0, 0, sideW, H);

    // Subtle gold accent strip
    ctx.fillStyle = "#d9a94b";
    ctx.fillRect(sideW - 6, 0, 6, H);
    ctx.fillRect(sideW, 0, W - sideW, 12);

    // Avatar photo
    const avCx = sideW / 2, avCy = 165, avR = 104;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avR + 6, 0, Math.PI * 2);
    ctx.fillStyle = "#d9a94b";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
    ctx.clip();
    const avBg = ctx.createRadialGradient(avCx, avCy - 25, 16, avCx, avCy, avR);
    avBg.addColorStop(0, "#7ac5ff");
    avBg.addColorStop(1, "#1867b8");
    ctx.fillStyle = avBg;
    ctx.fillRect(avCx - avR, avCy - avR, avR * 2, avR * 2);
    const resumePhotoUrl = resolveImg(P.photo);
    if (resumePhotoUrl) {
      try {
        const img = await new Promise((res, rej) => {
          const im = new Image();
          im.crossOrigin = "anonymous";
          im.onload = () => res(im);
          im.onerror = rej;
          im.src = resumePhotoUrl;
        });
        const nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
        const side = Math.min(nw, nh);
        const sx = Math.max(0, (nw - side) / 2);
        const sy = Math.max(0, (nh - side) * 0.25);
        ctx.drawImage(img, sx, sy, side, side, avCx - avR, avCy - avR, avR * 2, avR * 2);
      } catch (e) {}
    }
    ctx.restore();

    // Left sidebar sections
    let ly = 320;
    const drawSideHeading = (title) => {
      ctx.fillStyle = "#d9a94b";
      ctx.fillRect(36, ly, sideW - 72, 36);
      ctx.fillStyle = "#142419";
      ctx.font = "bold 20px Prompt, sans-serif";
      ctx.fillText(title, 52, ly + 25);
      ly += 56;
    };

    drawSideHeading(lang === "en" ? "CONTACT" : "ช่องทางติดต่อ");
    ctx.fillStyle = "#f4efe4";
    ctx.font = "17px Prompt, sans-serif";
    const siteLabel = `${location.host}${location.pathname}`.replace(/\/$/, "");
    const contactRows = [
      P.contact?.email && `✉ ${P.contact.email}`,
      P.contact?.phone && `☎ ${P.contact.phone}`,
      P.contact?.line && `💬 LINE: ${P.contact.line}`,
      t(P.contact?.location) && `📍 ${t(P.contact.location)}`,
      `🌐 ${siteLabel || "somrakacer45511-ai.github.io/proflies"}`,
    ].filter(Boolean);
    for (const row of contactRows) {
      for (const ln of wrapLines(ctx, row, sideW - 72)) {
        ctx.fillText(ln, 38, ly);
        ly += 26;
      }
      ly += 6;
    }

    ly += 14;
    drawSideHeading(lang === "en" ? "SKILLS & AI" : "ทักษะ & AI");
    for (const grp of (P.skills || []).slice(0, 3)) {
      ctx.fillStyle = "#ffd984";
      ctx.font = "bold 17px Prompt, sans-serif";
      ctx.fillText(t(grp.group), 38, ly);
      ly += 26;
      ctx.fillStyle = "#edf5f0";
      ctx.font = "16px Prompt, sans-serif";
      for (const it of (grp.items || []).slice(0, 6)) {
        for (const ln of wrapLines(ctx, `• ${t(it.name)}`, sideW - 76)) {
          if (ly > H - 60) break;
          ctx.fillText(ln, 40, ly);
          ly += 23;
        }
      }
      ly += 12;
    }

    // Right main column
    const rx = sideW + 52, rw = W - rx - 48;
    let ry = 95;
    ctx.fillStyle = "#0e4d34";
    ctx.font = "bold 46px Prompt, sans-serif";
    ctx.fillText(t(P.name), rx, ry);
    ry += 44;

    ctx.fillStyle = "#9c6d19";
    ctx.font = "bold 22px Prompt, sans-serif";
    for (const ln of wrapLines(ctx, t(P.role), rw)) {
      ctx.fillText(ln, rx, ry);
      ry += 30;
    }

    if (P.personal) {
      ry += 8;
      ctx.fillStyle = "#4b554e";
      ctx.font = "17px Prompt, sans-serif";
      const metaLine = [
        t(P.personal.age) && `${lang === "en" ? "Age" : "อายุ"}: ${t(P.personal.age)}`,
        t(P.personal.birthdate) && `${lang === "en" ? "DOB" : "เกิด"}: ${t(P.personal.birthdate)}`,
      ].filter(Boolean).join("   |   ");
      if (metaLine) { ctx.fillText(metaLine, rx, ry); ry += 26; }
      const hobbyLine = t(P.personal.hobbies);
      if (hobbyLine) {
        for (const ln of wrapLines(ctx, `${lang === "en" ? "Hobbies" : "งานอดิเรก"}: ${hobbyLine}`, rw)) {
          ctx.fillText(ln, rx, ry);
          ry += 25;
        }
      }
    }

    const drawMainHeading = (title) => {
      ry += 16;
      ctx.fillStyle = "#0e4d34";
      ctx.font = "bold 23px Prompt, sans-serif";
      ctx.fillText(title, rx, ry);
      ry += 10;
      ctx.fillStyle = "#d9a94b";
      ctx.fillRect(rx, ry, rw, 3);
      ry += 30;
    };

    // Summary
    drawMainHeading(lang === "en" ? "PROFILE SUMMARY" : "ข้อมูลสรุป");
    ctx.fillStyle = "#2b332d";
    ctx.font = "17px Prompt, sans-serif";
    for (const para of (t(P.about) || []).slice(0, 3)) {
      for (const ln of wrapLines(ctx, para, rw)) {
        ctx.fillText(ln, rx, ry);
        ry += 25;
      }
      ry += 6;
    }

    // Work Experience
    drawMainHeading(lang === "en" ? "WORK EXPERIENCE" : "ประสบการณ์การทำงาน");
    for (const x of (P.experience || []).slice(0, 5)) {
      ctx.fillStyle = "#0e4d34";
      ctx.font = "bold 19px Prompt, sans-serif";
      ctx.fillText(`${t(x.title)}`, rx, ry);
      ry += 25;
      ctx.fillStyle = "#6c5321";
      ctx.font = "16px Prompt, sans-serif";
      ctx.fillText(`${t(x.org)}   |   ${t(x.period)}`, rx, ry);
      ry += 24;
      const pts = t(x.points) || [];
      ctx.fillStyle = "#39423c";
      ctx.font = "15px Prompt, sans-serif";
      for (const pt of pts.slice(0, 2)) {
        for (const ln of wrapLines(ctx, `– ${pt}`, rw - 16)) {
          ctx.fillText(ln, rx + 12, ry);
          ry += 21;
        }
      }
      ry += 10;
    }

    // Education
    drawMainHeading(lang === "en" ? "EDUCATION" : "ประวัติการศึกษา");
    for (const ed of (P.education || []).slice(0, 4)) {
      if (ry > H - 55) break;
      ctx.fillStyle = "#0e4d34";
      ctx.font = "bold 18px Prompt, sans-serif";
      ctx.fillText(t(ed.degree), rx, ry);
      ry += 23;
      ctx.fillStyle = "#4b554e";
      ctx.font = "16px Prompt, sans-serif";
      ctx.fillText(`${t(ed.school)}   |   ${t(ed.period)}`, rx, ry);
      ry += 28;
    }

    const pngUrl = canvas.toDataURL("image/png");
    const filename = `${slugifyName(P)}-Resume-${lang.toUpperCase()}.png`;
    const modal = $("#resume-modal");
    if (modal) {
      $("#rm-img").src = pngUrl;
      const dl = $("#rm-download");
      dl.href = pngUrl;
      dl.setAttribute("download", filename);
      if (typeof App.openModal === "function") App.openModal(modal, $("#rm-close"));
      else { modal.hidden = false; $("#rm-close")?.focus(); }
    } else {
      const link = document.createElement("a");
      link.download = filename;
      link.href = pngUrl;
      link.click();
    }
    App.toast((window.UI?.[lang] || window.UI.th).png_ready);
  }

  /* =========================================================
     4. Command Palette (Ctrl+K)
     ========================================================= */
  function jumpToSection(sel) {
    const target = $(sel);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    try { history.replaceState(null, "", sel); } catch (e) {}
  }

  function getCmdItems() {
    const P = App.getProfile();
    const lang = App.getLang();
    const t = (v) => (v && typeof v === "object" ? v[lang] ?? v.th ?? v.en ?? "" : v ?? "");
    const u = window.UI?.[lang] || window.UI?.th || {};

    const cmds = [
      { icon: "🧾", label: u.cta_print_cv, sub: "PDF / Print", run: () => window.print() },
      { icon: "🖼️", label: u.cta_cv_png, sub: "PNG Preview & Download", run: exportResumePng },
      { icon: "📇", label: u.cta_card, sub: "QR Code + .vcf", run: openBusinessCard },
      { icon: "📷", label: u.portrait_mood_btn, sub: "Spotlight Backdrop", run: () => $("#portrait-mood-btn")?.click() },
      { icon: document.documentElement.dataset.style === "formal" ? "🐾" : "💼", label: document.documentElement.dataset.style === "formal" ? u.style_to_cute : u.style_to_formal, sub: "Theme Style", run: () => $("#style-toggle")?.click() },
      { icon: "🌗", label: lang === "en" ? "Toggle Light / Dark Mode" : "สลับโหมดกลางวัน / กลางคืน", sub: "Theme", run: () => $("#theme-toggle")?.click() },
      { icon: "🌐", label: lang === "en" ? "Switch to Thai (TH)" : "สลับเป็นภาษาอังกฤษ (EN)", sub: "Language", run: () => $(lang === "en" ? "#lang-th" : "#lang-en")?.click() },
      { icon: "🔐", label: document.body.classList.contains("is-editing") ? (u.admin_unlocked || u.admin_btn) : u.admin_btn, sub: "GitHub CMS / Studio", run: () => $("#admin-btn")?.click() },
    ];

    for (const x of P.experience || []) {
      cmds.push({ icon: "💼", label: t(x.title), sub: `${t(x.org)} · ${t(x.period)}`, run: () => jumpToSection("#experience") });
    }
    for (const g of P.skills || []) {
      for (const s of g.items || []) cmds.push({ icon: "⚡", label: t(s.name), sub: t(g.group), run: () => jumpToSection("#skills") });
    }
    for (const pr of P.projects || []) {
      cmds.push({ icon: "🚀", label: t(pr.title), sub: (pr.tags || []).slice(0, 3).join(" · ") || "Project", run: () => jumpToSection("#projects") });
    }
    for (const gl of P.gallery || []) {
      cmds.push({ icon: "📸", label: t(gl.title), sub: t(gl.tag) || "Showcase", run: () => jumpToSection("#gallery-grid") });
    }
    for (const e of P.education || []) {
      cmds.push({ icon: "🎓", label: t(e.degree), sub: t(e.school), run: () => jumpToSection("#education") });
    }
    for (const post of P.posts || []) {
      cmds.push({ icon: post.emoji || "💡", label: t(post.title), sub: t(post.tag), run: () => jumpToSection("#notes") });
    }
    return cmds;
  }

  let cmdList = [];
  let cmdActive = 0;

  function renderCmdResults(q = "") {
    const query = q.trim().toLowerCase();
    const all = getCmdItems();
    cmdList = query ? all.filter((c) => `${c.label} ${c.sub}`.toLowerCase().includes(query)) : all.slice(0, 10);
    cmdActive = 0;
    const ul = $("#cmd-results");
    const u = window.UI?.[App.getLang()] || window.UI?.th || {};
    if (!cmdList.length) {
      ul.innerHTML = `<li class="cmd-empty">${esc(u.cmd_empty)}</li>`;
      return;
    }
    ul.innerHTML = cmdList.map((c, i) => `
      <li><button type="button" class="cmd-item${i === 0 ? " is-active" : ""}" data-cmd-idx="${i}">
        <span class="cmd-ic">${esc(c.icon)}</span>
        <span class="cmd-txt"><strong>${esc(c.label)}</strong><small>${esc(c.sub)}</small></span>
      </button></li>`).join("");
  }

  function openCmd() {
    const modal = $("#cmd-modal");
    if (!modal) return;
    const inp = $("#cmd-input");
    const u = window.UI?.[App.getLang()] || window.UI?.th || {};
    inp.placeholder = u.cmd_placeholder;
    inp.value = "";
    renderCmdResults("");
    if (typeof App.openModal === "function") App.openModal(modal, inp);
    else { modal.hidden = false; inp.focus(); }
  }
  function closeCmd() {
    const m = $("#cmd-modal");
    if (!m) return;
    if (typeof App.closeModal === "function") App.closeModal(m);
    else m.hidden = true;
  }
  const closeModalEl = (m) => {
    if (!m) return;
    if (typeof App.closeModal === "function") App.closeModal(m);
    else m.hidden = true;
  };

  /* ---------- wire UI ---------- */
  $("#cta-cv-png")?.addEventListener("click", exportResumePng);
  $("#rm-close")?.addEventListener("click", () => closeModalEl($("#resume-modal")));
  $("#rm-print")?.addEventListener("click", () => { closeModalEl($("#resume-modal")); window.print(); });
  $("#resume-modal")?.addEventListener("click", (e) => { if (e.target === $("#resume-modal")) closeModalEl($("#resume-modal")); });
  $("#cta-card")?.addEventListener("click", openBusinessCard);
  $("#bc-close")?.addEventListener("click", () => closeModalEl($("#card-modal")));
  $("#card-modal")?.addEventListener("click", (e) => { if (e.target === $("#card-modal")) closeModalEl($("#card-modal")); });
  $("#bc-vcf")?.addEventListener("click", downloadVCard);
  $("#bc-copy-line")?.addEventListener("click", async () => {
    const line = App.getProfile().contact?.line || "";
    try { await navigator.clipboard.writeText(line); } catch (e) {}
    App.toast((window.UI?.[App.getLang()] || window.UI.th).copied_line);
  });

  $("#cmd-btn")?.addEventListener("click", openCmd);
  $("#nav-cmd-btn")?.addEventListener("click", () => {
    $("#site-nav")?.classList.remove("is-open");
    $("#nav-toggle")?.setAttribute("aria-expanded", "false");
    openCmd();
  });
  $("#cmd-close")?.addEventListener("click", closeCmd);
  $("#cmd-modal")?.addEventListener("click", (e) => { if (e.target === $("#cmd-modal")) closeCmd(); });
  $("#cmd-input")?.addEventListener("input", (e) => renderCmdResults(e.target.value));
  $("#cmd-results")?.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-cmd-idx]");
    if (!b) return;
    const item = cmdList[Number(b.dataset.cmdIdx)];
    closeCmd();
    if (item) item.run();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if ($("#cmd-modal")?.hidden) openCmd();
      else closeCmd();
    }
    if (!$("#cmd-modal")?.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter")) {
      const items = Array.from($("#cmd-results").querySelectorAll(".cmd-item"));
      if (!items.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); cmdActive = (cmdActive + 1) % items.length; }
      else if (e.key === "ArrowUp") { e.preventDefault(); cmdActive = (cmdActive - 1 + items.length) % items.length; }
      else if (e.key === "Enter") { e.preventDefault(); items[cmdActive]?.click(); return; }
      items.forEach((x, idx) => x.classList.toggle("is-active", idx === cmdActive));
      items[cmdActive]?.scrollIntoView({ block: "nearest" });
    }
  });

  window.ProfileExtras = { drawQrCanvas, openBusinessCard, downloadVCard, exportResumePng, openCmd };
})();
