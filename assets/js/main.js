(function () {
  "use strict";

  const UI = window.UI || {};
  const Sec = window.Security;
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  let P = Sec.validateProfile(window.PROFILE || window.DEFAULT_PROFILE || {});
  let lang = UI[root.lang] ? root.lang : "th";
  let pet = root.dataset.pet === "dog" ? "dog" : "cat";
  let filter = "__all";
  let galFilter = "__all";
  let firstRender = true;
  let petCount = parseInt(store.get("petCount", "0"), 10) || 0;
  let soundOn = store.get("sound", "1") === "1";
  let portraitMood = parseInt(store.get("portraitMood", "0"), 10) || 0;
  let useAltPhoto = false;
  let stickerIdx = 0;
  let projSlideIdx = new Map();
  let galSlideIdx = new Map();
  let activeProjectIdx = -1;
  let activeGalleryIdx = -1;
  let modalMediaTab = "photos";
  let slideshowTimer = null;
  let likedMap = (() => {
    try { const parsed = JSON.parse(store.get("proflies_likes_v1", "{}")); return parsed && typeof parsed === "object" ? parsed : {}; }
    catch (e) { return {}; }
  })();
  const tempImageCache = new Map(); // Instant preview before GitHub Pages rebuilds

  /* ---------- helpers ---------- */
  const esc = Sec.esc;
  const safeUrl = Sec.safeUrl;
  const resolveImg = (src) => tempImageCache.get(src) || (Sec.resolveImgUrl ? Sec.resolveImgUrl(src) : Sec.safeImgUrl(src));
  const getMediaList = (item) => {
    const out = [];
    const add = (x) => {
      const s = String(x || "").trim();
      if (s && resolveImg(s) && !out.includes(s)) out.push(s);
    };
    if (item?.image) add(item.image);
    if (Array.isArray(item?.images)) item.images.forEach(add);
    return out;
  };
  const isContainAsset = (src) => /sticker|avatar/i.test(String(src || ""));
  const isContainMedia = (src, item) => (item?.fit === "contain" ? true : (item?.fit === "cover" ? false : isContainAsset(src)));
  const hasBeforeAfter = (item) => Boolean(item?.beforeImage && item?.afterImage && resolveImg(item.beforeImage) && resolveImg(item.afterImage));
  const parseVideoInfo = (rawUrl) => {
    const url = safeUrl(rawUrl || "");
    if (!url) return { kind: "none", url: "" };
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (ytMatch) return { kind: "youtube", id: ytMatch[1], embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`, url };
    if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(url) || /^blob:/i.test(url)) return { kind: "video", url };
    return { kind: "link", url };
  };
  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.th ?? v.en ?? "" : v ?? "");
  const ui = (k) => { const v = (UI[lang] && UI[lang][k]) ?? (UI.th && UI.th[k]); return v ?? ""; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const setStyleVars = (el, vars) => {
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, String(v));
  };

  const ICONS = {
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8Z"/>',
    line: '<path d="M12 3.5c-5 0-9 3.2-9 7.2 0 3.6 3.2 6.6 7.5 7.1.3.1.7.2.8.5.1.2 0 .6 0 .9l-.1.8c0 .2-.2.9.8.5s5.5-3.3 7.5-5.6c1.4-1.5 2-3 2-4.2 0-4-4-7.2-9-7.2Z"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
    youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.3 4.3 5 4.5"/>',
    website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    location: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    building: '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 10h5a1 1 0 0 1 1 1v10M3 21h18M8 8h2M8 12h2M8 16h2"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>',
    cake: '<path d="M4 19h16v-5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v5ZM8 12V9m4 3V9m4 3V9M8 6.5c0 .8-.5 1.3-1 1.3s-1-.5-1-1.3c0-.7 1-1.8 1-1.8s1 1.1 1 1.8Zm4 0c0 .8-.5 1.3-1 1.3s-1-.5-1-1.3c0-.7 1-1.8 1-1.8s1 1.1 1 1.8Zm4 0c0 .8-.5 1.3-1 1.3s-1-.5-1-1.3c0-.7 1-1.8 1-1.8s1 1.1 1 1.8Z"/>',
    camera: '<path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"/><circle cx="12" cy="13" r="3.5"/>',
    external: '<path d="M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.website}</svg>`;
  const PAW = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16.3" rx="5" ry="4.2"/><ellipse cx="5.2" cy="10.6" rx="2.1" ry="2.8"/><ellipse cx="9.4" cy="5.8" rx="2.1" ry="2.9"/><ellipse cx="14.6" cy="5.8" rx="2.1" ry="2.9"/><ellipse cx="18.8" cy="10.6" rx="2.1" ry="2.8"/></svg>';

  /* ---------- mascots ---------- */
  const eye = (cx, cy) => `<g class="eye"><circle class="white" cx="${cx}" cy="${cy}" r="17" stroke-width="4"/><g class="pupil"><circle class="dark" cx="${cx}" cy="${cy}" r="9.5"/><circle fill="#fff" stroke="none" cx="${cx + 3.5}" cy="${cy - 4}" r="3.4"/></g></g>`;
  const CAT = `<svg viewBox="0 0 220 200" aria-hidden="true">
    <path class="fur" stroke-linejoin="round" d="M36 84 L46 16 L100 54 Z"/><path class="fur" stroke-linejoin="round" d="M184 84 L174 16 L120 54 Z"/>
    <path class="pink" stroke="none" d="M52 64 L55 34 L81 52 Z"/><path class="pink" stroke="none" d="M168 64 L165 34 L139 52 Z"/>
    <ellipse class="fur" cx="110" cy="116" rx="84" ry="70"/>
    <path class="line fur2" stroke="hsl(25 80% 52%)" d="M110 48v16M94 51l3 13M126 51l-3 13"/>
    ${eye(76, 110)}${eye(144, 110)}
    <g class="happy-eyes"><path class="line" stroke-width="5" d="M62 114q14-16 28 0"/><path class="line" stroke-width="5" d="M130 114q14-16 28 0"/></g>
    <ellipse class="blush" cx="52" cy="136" rx="12" ry="7"/><ellipse class="blush" cx="168" cy="136" rx="12" ry="7"/>
    <path fill="hsl(350 80% 70%)" stroke-width="3.5" stroke-linejoin="round" d="M102 128h16l-8 9z"/>
    <path class="line" d="M110 137c-2 9-12 11-18 5M110 137c2 9 12 11 18 5"/>
    <path class="line" stroke-width="3" d="M30 128l-22-5M30 140l-22 3M190 128l22-5M190 140l22 3"/>
  </svg>`;
  const DOG = `<svg viewBox="0 0 220 200" aria-hidden="true">
    <ellipse class="ear" cx="40" cy="104" rx="26" ry="54" transform="rotate(14 40 104)"/><ellipse class="ear" cx="180" cy="104" rx="26" ry="54" transform="rotate(-14 180 104)"/>
    <ellipse class="fur" cx="110" cy="108" rx="76" ry="72"/>
    <ellipse class="fur2" stroke="none" cx="144" cy="88" rx="28" ry="30" opacity=".85"/>
    ${eye(80, 98)}${eye(140, 98)}
    <g class="happy-eyes"><path class="line" stroke-width="5" d="M66 102q14-16 28 0"/><path class="line" stroke-width="5" d="M126 102q14-16 28 0"/></g>
    <path class="line" stroke-width="4" d="M62 70q16-10 32-2M126 68q16-8 32 2"/>
    <ellipse class="snout" cx="110" cy="138" rx="40" ry="30"/>
    <ellipse class="blush" cx="56" cy="130" rx="11" ry="7"/><ellipse class="blush" cx="164" cy="130" rx="11" ry="7"/>
    <ellipse class="dark" cx="110" cy="122" rx="14" ry="10"/><ellipse fill="#fff" stroke="none" cx="105" cy="119" rx="4" ry="2.5" opacity=".7"/>
    <path class="line" d="M110 132v10M110 142c-4 9-16 11-22 3M110 142c4 9 16 11 22 3"/>
    <path class="tongue" stroke-width="3.5" stroke-linejoin="round" d="M104 150c0 20 20 20 20 0z"/>
  </svg>`;

  /* ---------- renderers ---------- */
  function renderBindings() {
    const map = { name: t(P.name), role: t(P.role), tagline: t(P.tagline), initials: P.initials || "🐾" };
    $$("[data-bind]").forEach((el) => (el.textContent = map[el.dataset.bind] ?? ""));
    $$("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));
    document.title = `${t(P.name)} · ${t(P.role)}`;
    const desc = $('meta[name="description"]');
    if (desc) desc.setAttribute("content", `${t(P.tagline)}`);

    const upd = $("#footer-updated");
    if (upd) {
      if (P.updatedAt) {
        const dt = new Date(P.updatedAt);
        const formatted = Number.isNaN(dt.getTime())
          ? ""
          : dt.toLocaleDateString(lang === "th" ? "th-TH" : "en-US", { year: "numeric", month: "short", day: "numeric" });
        upd.textContent = formatted ? `· ${lang === "th" ? "อัปเดต" : "Updated"} ${formatted}` : "";
      } else {
        upd.textContent = "";
      }
    }
  }

  const hasOwnerPhoto = () => Boolean(P.photo);
  function getOwnerHeroSrc(allowAlt = true) {
    if (allowAlt && P.altPhoto && useAltPhoto) {
      const src = resolveImg(P.altPhoto);
      return { src, isCutout: false, isSticker: /sticker/i.test(src) };
    }
    if (P.photo === "assets/img/avatar.webp") return { src: "assets/img/avatar-cutout.webp", isCutout: true, isSticker: false };
    const src = resolveImg(P.photo);
    return { src, isCutout: false, isSticker: /sticker/i.test(src) };
  }

  function renderOwnerRingMarkup(heroObj, extraClass = "") {
    const showBadge = !P.heroCard || P.heroCard.showVerified !== false;
    return `<div class="owner-frame${heroObj.isCutout ? " is-cutout" : ""}${heroObj.isSticker ? " is-sticker" : ""}${extraClass ? ` ${extraClass}` : ""}">
      <div class="owner-ring-clip"><span class="owner-ring" aria-hidden="true"></span></div>
      <div class="owner-backdrop" aria-hidden="true"></div>
      <div class="owner-pop-clip"><img class="owner-photo" src="${esc(heroObj.src)}" alt="${esc(t(P.name))}"></div>
      ${showBadge ? '<span class="owner-verified" aria-hidden="true">✓</span>' : ""}
    </div>`;
  }

  const getOwnerRibbonText = () => t(P.heroCard?.ribbon) || ui("owner_badge") || t(P.name);

  function syncOwnerPortraitView() {
    const heroObj = getOwnerHeroSrc();
    const f = $("#mascot .owner-frame");
    if (!f) { mountMascot(); return; }
    f.classList.toggle("is-cutout", heroObj.isCutout);
    f.classList.toggle("is-sticker", heroObj.isSticker);
    const im = $(".owner-photo", f);
    if (im && im.getAttribute("src") !== heroObj.src) im.src = heroObj.src;
    const label = $("#mascot .owner-badge span");
    if (label) label.textContent = heroObj.isSticker ? (ui("sticker_hero_label") || getOwnerRibbonText()) : getOwnerRibbonText();
  }

  function renderHero() {
    const bm = $("#brand-mark");
    const fp = $("#formal-portrait");
    const ha = $("#hello-avatar");
    const fb = $("#hero-float-badges");
    const hc = P.heroCard || {};
    if (P.photo) {
      const src = resolveImg(P.photo);
      const formalHeroObj = getOwnerHeroSrc(false);
      if (bm) {
        bm.innerHTML = `<img src="${esc(src)}" alt="${esc(t(P.name))}">`;
        const bImg = $("img", bm);
        if (bImg) bImg.onerror = () => { bm.textContent = P.initials || "SD"; };
      }
      if (fp) {
        fp.hidden = false;
        fp.innerHTML = `${renderOwnerRingMarkup(formalHeroObj, "formal-portrait-ring")}<span class="fp-owner-pill">${esc(ui("owner_pill"))}</span>`;
      }
      if (ha) {
        ha.hidden = false;
        ha.innerHTML = `<img src="${esc(src)}" alt="${esc(t(P.name))}">`;
      }
      if (fb) {
        if (Array.isArray(hc.badges)) {
          fb.hidden = !hc.badges.length;
          fb.innerHTML = hc.badges.map((b, i) => {
            const label = `${b.emoji ? `${b.emoji} ` : ""}${t(b.text)}`.trim();
            return `<span class="float-pill float-pill-${i}" data-pill-color="${esc(b.color || "amber")}">${esc(label)}</span>`;
          }).join("");
        } else {
          const pills = ui("float_badges") || [];
          fb.hidden = !pills.length;
          fb.innerHTML = pills.map((label, i) => `<span class="float-pill float-pill-${i}">${esc(label)}</span>`).join("");
        }
      }
    } else {
      if (bm) bm.textContent = P.initials || "SD";
      if (fp) { fp.hidden = true; fp.innerHTML = ""; }
      if (ha) { ha.hidden = true; ha.innerHTML = ""; }
      if (fb) { fb.hidden = true; fb.innerHTML = ""; }
    }

    const nowPill = $("#hero-now-pill");
    if (nowPill) {
      const nowTxt = t(hc.nowLabel);
      nowPill.hidden = !nowTxt;
      nowPill.textContent = nowTxt ? `${hc.nowEmoji || "✨"} ${nowTxt}`.trim() : "";
    }

    const extraLinksEl = $("#hero-extra-links");
    if (extraLinksEl) {
      const links = Array.isArray(hc.extraLinks) ? hc.extraLinks.filter((l) => l && l.url && t(l.label)) : [];
      extraLinksEl.hidden = !links.length;
      extraLinksEl.innerHTML = links.map((l) => {
        const u = safeUrl(l.url);
        const isSelf = /^(mailto:|tel:)/i.test(u);
        return `<a class="hero-extra-link" href="${esc(u)}"${isSelf ? "" : ' target="_blank" rel="noopener"'}><span>${esc(l.emoji || "🔗")}</span><span>${esc(t(l.label))}</span></a>`;
      }).join("");
    }

    const badge = $("#status-badge");
    badge.classList.toggle("is-busy", P.available === false);
    $("[data-i18n]", badge).textContent = ui(P.available === false ? "busy" : "available");

    const baseFacts = P.facts || [];
    const hasIcon = (ic) => baseFacts.some((f) => f.icon === ic);
    const c = P.contact || {};
    const extraFacts = [];
    if (t(c.location) && !hasIcon("location")) extraFacts.push({ icon: "location", label: { th: "ที่อยู่", en: "Location" }, value: c.location });
    if (c.email && !hasIcon("email")) extraFacts.push({ icon: "email", label: { th: "อีเมล", en: "Email" }, value: c.email, url: `mailto:${c.email}` });
    if (c.phone && !hasIcon("phone")) extraFacts.push({ icon: "phone", label: { th: "โทรศัพท์", en: "Phone" }, value: c.phone, url: `tel:${String(c.phone).replace(/[^\d+]/g, "")}` });

    $("#facts").innerHTML = [...baseFacts, ...extraFacts]
      .map((f) => {
        const v = t(f.value);
        const lbl = t(f.label);
        const isSelf = f.url && /^(mailto:|tel:)/i.test(f.url);
        const val = f.url
          ? `<a href="${esc(safeUrl(f.url))}"${isSelf ? "" : ' target="_blank" rel="noopener"'}>${esc(v)}</a>`
          : esc(v);
        const copyable = f.icon === "email" || f.icon === "phone" || /^(mailto:|tel:)/i.test(f.url || "");
        const copyBtn = copyable && v
          ? `<button type="button" class="fact-copy-btn" data-copy-val="${esc(v)}" data-copy-lbl="${esc(lbl)}" title="${esc(lang === "en" ? `Copy ${lbl}` : `คัดลอก${lbl}`)}" aria-label="${esc(lang === "en" ? `Copy ${lbl}` : `คัดลอก${lbl}`)}">📋</button>`
          : "";
        return `<li class="fact"><span class="fact-ic">${icon(f.icon)}</span><div class="fact-body"><span class="fact-k">${esc(lbl)}</span><span class="fact-v">${val}</span></div>${copyBtn}</li>`;
      })
      .join("");

    const cv = $("#cta-cv");
    const cvLabel = $("#cta-cv-label");
    if (P.cvUrl) {
      cv.href = safeUrl(P.cvUrl);
      cv.setAttribute("download", "");
      cv.onclick = null;
      cvLabel.textContent = ui("cta_cv");
    } else {
      cv.href = "#print-cv";
      cv.removeAttribute("download");
      cv.onclick = (e) => { e.preventDefault(); window.print(); };
      cvLabel.textContent = ui("cta_print_cv");
    }

    const socials = (P.socials || []).filter((s) => s.url).map((s) => {
      const u = safeUrl(s.url);
      const isSelf = /^(mailto:|tel:)/i.test(u);
      return `<li><a href="${esc(u)}"${isSelf ? "" : ' target="_blank" rel="noopener"'} aria-label="${esc(s.type)}" title="${esc(s.type)}">${icon(s.type)}</a></li>`;
    }).join("");
    $("#hero-socials").innerHTML = socials;
    $("#contact-socials").innerHTML = socials;

    const stats = P.stats || [];
    $("#stats").hidden = !stats.length;
    $("#stats").innerHTML = stats.map((s) => `<div class="stat"><div class="stat-value">${esc(s.value)}</div><div class="stat-label">${esc(t(s.label))}</div></div>`).join("");

    const words = ui("marquee") || [];
    if (words.length) {
      const set = words.map((w) => `<span>${esc(w)}</span><span>🐾</span>`).join("");
      $("#marquee").innerHTML = set.repeat(4);
    }
  }

  function renderCustomBlocks() {
    const sec = $("#custom-showcase");
    const grid = $("#custom-blocks-grid");
    if (!sec || !grid) return;
    const list = Array.isArray(P.customBlocks) ? P.customBlocks : [];
    sec.hidden = !list.length;
    if (!list.length) {
      grid.innerHTML = "";
      return;
    }
    grid.innerHTML = list.map((b, i) => {
      const badge = t(b.badge);
      const title = t(b.title);
      const body = t(b.body);
      const imgSrc = b.image ? resolveImg(b.image) : "";
      const btnText = t(b.btnText);
      const btnUrl = b.btnUrl ? safeUrl(b.btnUrl) : "";
      const isSelf = /^(mailto:|tel:)/i.test(btnUrl);
      return `<article class="custom-block tilt reveal" data-type="${esc(b.type || "highlight")}" data-accent="${esc(b.accent || "coral")}" data-d="${((i % 3) * 0.08).toFixed(2)}">
        <div class="custom-block-head">
          <span class="custom-block-emoji">${esc(b.emoji || "✨")}</span>
          ${badge ? `<span class="custom-block-badge">${esc(badge)}</span>` : ""}
        </div>
        ${imgSrc ? `<div class="custom-block-media"><img src="${esc(imgSrc)}" alt="${esc(title)}" loading="lazy" /></div>` : ""}
        ${title ? `<h3>${esc(title)}</h3>` : ""}
        ${body ? `<p>${esc(body)}</p>` : ""}
        ${btnUrl && btnText ? `<div class="custom-block-acts"><a class="btn btn-primary btn-sm" href="${esc(btnUrl)}"${isSelf ? "" : ' target="_blank" rel="noopener"'}>${esc(btnText)} ${icon("external")}</a></div>` : ""}
      </article>`;
    }).join("");
    applyDelays(grid);
  }

  function applyDelays(container) {
    $$("[data-d]", container).forEach((el) => el.style.setProperty("--d", `${el.dataset.d}s`));
  }

  function syncAboutSticker() {
    const deck = ui("sticker_deck");
    const list = Array.isArray(deck) && deck.length
      ? deck
      : [{ src: "assets/img/sticker-tech.webp", tag: ui("sticker_tag"), toast: ui("sticker_toast") }];
    const entry = list[stickerIdx % list.length];
    const tagEl = $("#about-sticker-tag");
    const imgEl = $("#about-sticker-img");
    if (tagEl) tagEl.textContent = entry.tag || ui("sticker_tag");
    if (imgEl && imgEl.getAttribute("src") !== entry.src) imgEl.src = entry.src;
    return entry;
  }

  function renderAbout() {
    const paras = t(P.about) || [];
    const list = Array.isArray(paras) ? paras : [paras];
    const likes = P.likes || [];
    const pers = P.personal || {};
    const pills = [
      t(pers.birthdate) && `🎂 ${t(pers.birthdate)}${t(pers.age) ? ` (${t(pers.age)})` : ""}`,
      t(pers.interests) && `💡 ${t(pers.interests)}`,
      t(pers.hobbies) && `📷 ${t(pers.hobbies)}`,
    ].filter(Boolean);
    const strip = $("#personal-strip");
    if (strip) {
      strip.hidden = !pills.length;
      strip.innerHTML = pills.map((p) => `<span class="personal-pill">${esc(p)}</span>`).join("");
    }
    $("#about").hidden = !(list.length || likes.length || pills.length);
    $("#pillars").innerHTML = likes
      .map((l, i) => `<div class="pillar tilt reveal" data-d="${(i * 0.08).toFixed(2)}"><span class="pillar-emoji">${esc(l.emoji)}</span><h3>${esc(t(l.title))}</h3><p>${esc(t(l.text))}</p></div>`)
      .join("");
    applyDelays($("#pillars"));
    $("#about-body").hidden = !list.length;
    $("#about-body").innerHTML = list.map((p) => `<p>${esc(p)}</p>`).join("");
    const as = $("#about-sticker");
    if (as) {
      as.hidden = !list.length;
      if (list.length) syncAboutSticker();
    }
    const sig = $("#about-sig");
    if (sig) {
      sig.hidden = !list.length;
      sig.innerHTML = `<div class="sig-card">
        <svg class="sig-svg" viewBox="0 0 180 48" aria-hidden="true">
          <path class="sig-path" d="M8 33c7-18 17-24 18-13 2 11-11 21-3 22 7 1 20-18 27-19 5-1 4 13 9 13s12-12 18-12c5 0 4 11 10 11 7 0 12-16 19-16 5 0 2 14 9 14 8 0 14-11 20-11 5 0 7 9 13 8 8-1 16-9 22-6"/>
        </svg>
        <div class="sig-meta">
          <strong>${esc(t(P.name))}</strong>
          <small>${esc(ui("owner_pill"))}</small>
        </div>
      </div>`;
    }
  }

  function renderExperience() {
    const list = P.experience || [];
    $("#experience").hidden = !list.length;
    $("#timeline").innerHTML = list.map((x, i) => {
      const pts = t(x.points) || [];
      const period = t(x.period) ? esc(t(x.period)) : "";
      const cur = x.current ? `<div class="chip tl-current">${esc(ui("current"))}</div>` : "";
      const hasLeft = period || cur;
      return `<li class="tl-item reveal${hasLeft ? "" : " no-period"}" data-d="${(i * 0.06).toFixed(2)}">
        ${hasLeft ? `<div class="tl-period">${period}${cur}</div>` : ""}
        <div>
          <h3 class="tl-title">${esc(t(x.title))}</h3>
          <p class="tl-org">${esc(t(x.org))}</p>
          ${pts.length ? `<ul class="tl-points">${pts.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          ${x.tags?.length ? `<div class="tags">${x.tags.map((g) => `<span class="chip">${esc(g)}</span>`).join("")}</div>` : ""}
        </div></li>`;
    }).join("");
    applyDelays($("#timeline"));
  }

  function renderSkills() {
    const groups = P.skills || [];
    $("#skills").hidden = !groups.length;
    $("#skills-grid").innerHTML = groups.map((g, i) => {
      const items = g.items || [];
      const bars = items.filter((s) => typeof s.level === "number").map((s) => {
        const lv = Math.max(0, Math.min(100, s.level));
        return `<div class="skill"><div class="skill-row"><span>${esc(t(s.name))}</span><span class="skill-lv">${lv}%</span></div>
          <div class="bar" role="progressbar" aria-valuenow="${lv}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t(s.name))}"><span data-w="${lv}%"></span></div></div>`;
      }).join("");
      const tagged = items.filter((s) => typeof s.level !== "number");
      const tags = tagged.length ? `<div class="skill-tags">${tagged.map((s) => `<span>${esc(t(s.name))}</span>`).join("")}</div>` : "";
      return `<div class="skill-group tilt reveal" data-d="${(i * 0.08).toFixed(2)}"><h3>${esc(t(g.group))}</h3>${bars}${tags}</div>`;
    }).join("");
    applyDelays($("#skills-grid"));
    $$("#skills-grid .bar span[data-w]").forEach((el) => el.style.setProperty("--w", el.dataset.w));
  }

  function renderMediaControls(imgs, curIdx, scope, idx) {
    if (imgs.length < 2) return "";
    return `
      <span class="media-counter" aria-hidden="true">${curIdx + 1}/${imgs.length}</span>
      <button type="button" class="media-nav media-prev" data-media-scope="${scope}" data-media-idx="${idx}" data-media-dir="-1" aria-label="${esc(ui("img_prev"))}">‹</button>
      <button type="button" class="media-nav media-next" data-media-scope="${scope}" data-media-idx="${idx}" data-media-dir="1" aria-label="${esc(ui("img_next"))}">›</button>
      <div class="media-dots" role="tablist" aria-label="Images">
        ${imgs.map((_, d) => `<button type="button" class="media-dot${d === curIdx ? " is-active" : ""}" data-media-scope="${scope}" data-media-idx="${idx}" data-media-go="${d}" aria-label="${d + 1}/${imgs.length}" aria-selected="${d === curIdx}"></button>`).join("")}
      </div>`;
  }

  function renderProjects() {
    const rawList = P.projects || [];
    const visProj = rawList
      .map((item, origIdx) => ({ item, origIdx }))
      .filter(({ item }) => !item.hidden)
      .sort((a, b) => Number(Boolean(b.item.featured)) - Number(Boolean(a.item.featured)));

    const rawGal = P.gallery || [];
    const visGal = rawGal
      .map((item, origIdx) => ({ item, origIdx }))
      .filter(({ item }) => !item.hidden)
      .sort((a, b) => Number(Boolean(b.item.featured)) - Number(Boolean(a.item.featured)));

    $("#projects").hidden = !(visProj.length || visGal.length);
    const cats = [...new Set(visProj.map(({ item }) => item.category).filter(Boolean))];
    if (filter !== "__all" && !cats.includes(filter)) filter = "__all";
    const filters = $("#project-filters");
    filters.hidden = cats.length < 2;
    filters.innerHTML = [["__all", ui("all")], ...cats.map((c) => [c, c])]
      .map(([v, l]) => `<button type="button" data-filter="${esc(v)}" aria-pressed="${v === filter}">${esc(l)}</button>`).join("");

    $("#projects-grid").hidden = !visProj.length;
    $("#projects-grid").innerHTML = visProj.map(({ item: p, origIdx }, orderIdx) => {
      const title = t(p.title);
      const imgs = getMediaList(p);
      const cur = imgs.length ? ((projSlideIdx.get(origIdx) || 0) % imgs.length + imgs.length) % imgs.length : 0;
      projSlideIdx.set(origIdx, cur);
      const activeSrc = imgs[cur] || "";
      const hasBA = hasBeforeAfter(p);
      const useBA = hasBA && imgs.length <= 1;
      const contain = activeSrc && isContainMedia(activeSrc, p);
      const cover = useBA
        ? renderBeforeAfterMarkup(p, title)
        : (activeSrc
            ? `<img class="media-img${contain ? " is-contain" : ""}" src="${esc(resolveImg(activeSrc))}" alt="${esc(title)}" loading="lazy">${renderMediaControls(imgs, cur, "proj", origIdx)}`
            : `<span class="cover-emoji">${esc(p.emoji || "🐾")}</span>`);
      const badgesHtml = (p.featured || p.videoUrl || (hasBA && !useBA))
        ? `<div class="card-badges-tl">${p.featured ? `<span class="featured-pill">${esc(ui("featured_badge"))}</span>` : ""}${p.videoUrl ? `<span class="video-pill">🎬</span>` : ""}${hasBA && !useBA ? `<span class="video-pill">↔️ B/A</span>` : ""}</div>`
        : "";
      const links = [
        p.url && `<a href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener">${esc(ui("view"))} ${icon("external")}</a>`,
        p.repo && `<a href="${esc(safeUrl(p.repo))}" target="_blank" rel="noopener">${esc(ui("code"))} ${icon("github")}</a>`,
        `<button type="button" class="project-more" data-project-idx="${origIdx}">${esc(ui("details"))}</button>`,
      ].filter(Boolean);
      const hidden = filter !== "__all" && p.category !== filter;
      return `<article class="project tilt reveal${p.featured ? " is-featured" : ""}${hidden ? " is-hidden" : ""}" data-category="${esc(p.category || "")}" data-project-idx="${origIdx}" data-d="${((orderIdx % 3) * 0.08).toFixed(2)}">
        <div class="project-cover${!useBA && contain ? " is-contain-wrap" : ""}">${badgesHtml}${cover}</div>
        <div class="project-body">
          <p class="project-meta">${[p.year, p.category].filter(Boolean).map(esc).join(" · ")}</p>
          <h3>${esc(title)}</h3><p>${esc(t(p.desc))}</p>
          ${p.tags?.length ? `<div class="tags">${p.tags.map((g) => `<span class="chip">${esc(g)}</span>`).join("")}</div>` : ""}
          ${links.length ? `<div class="project-links">${links.join("")}</div>` : ""}
        </div></article>`;
    }).join("");
    applyDelays($("#projects-grid"));

    const gb = $("#gallery-bar"), gg = $("#gallery-grid"), shuf = $("#gallery-shuffle"), slBtn = $("#gallery-slideshow"), gFiltEl = $("#gallery-filters");
    const hasMulti = [...visProj, ...visGal].some(({ item }) => getMediaList(item).length > 1);
    const hasSlideshow = visGal.length > 1 || visGal.some(({ item }) => getMediaList(item).length > 1);
    if (shuf) shuf.hidden = !hasMulti;
    if (slBtn) slBtn.hidden = !hasSlideshow;

    const galCats = [...new Set(visGal.map(({ item }) => t(item.tag)).filter(Boolean))];
    if (galFilter !== "__all" && !galCats.includes(galFilter)) galFilter = "__all";
    if (gFiltEl) {
      gFiltEl.hidden = galCats.length < 2;
      gFiltEl.innerHTML = [["__all", ui("all")], ...galCats.map((c) => [c, c])]
        .map(([v, l]) => `<button type="button" data-gal-filter="${esc(v)}" aria-pressed="${v === galFilter}">${esc(l)}</button>`).join("");
    }

    if (gb && gg) {
      gb.hidden = !visGal.length;
      gg.hidden = !visGal.length;
      gg.innerHTML = visGal.map(({ item: g, origIdx }, orderIdx) => {
        const title = t(g.title);
        const tag = t(g.tag);
        const imgs = getMediaList(g);
        const cur = imgs.length ? ((galSlideIdx.get(origIdx) || 0) % imgs.length + imgs.length) % imgs.length : 0;
        galSlideIdx.set(origIdx, cur);
        const activeSrc = imgs[cur] || "";
        const hasBA = hasBeforeAfter(g);
        const useBA = hasBA && imgs.length <= 1;
        const contain = activeSrc && isContainMedia(activeSrc, g);
        const hiddenGal = galFilter !== "__all" && tag !== galFilter;
        return `<article class="gallery-card tilt reveal${g.featured ? " is-featured" : ""}${hiddenGal ? " is-hidden" : ""}" role="button" tabindex="0" data-gal-cat="${esc(tag)}" data-gallery-idx="${origIdx}" data-d="${((orderIdx % 2) * 0.08).toFixed(2)}" aria-label="${esc(title)}">
          <div class="gallery-media${!useBA && contain ? " is-contain-wrap" : ""}">
            <div class="card-badges-tl">
              ${g.featured ? `<span class="featured-pill">${esc(ui("featured_badge"))}</span>` : ""}
              ${tag ? `<span class="gallery-tag">${esc(tag)}</span>` : ""}
              ${g.videoUrl ? `<span class="video-pill">🎬</span>` : ""}
              ${hasBA && !useBA ? `<span class="video-pill">↔️ B/A</span>` : ""}
            </div>
            ${useBA
              ? renderBeforeAfterMarkup(g, title)
              : (activeSrc ? `<img class="media-img${contain ? " is-contain" : ""}" src="${esc(resolveImg(activeSrc))}" alt="${esc(title)}" loading="lazy">` : "")}
            ${useBA ? "" : renderMediaControls(imgs, cur, "gal", origIdx)}
          </div>
          <div class="gallery-body">
            <h4>${esc(title)}</h4>
            ${t(g.caption) ? `<p>${esc(t(g.caption))}</p>` : ""}
          </div>
        </article>`;
      }).join("");
      applyDelays(gg);
    }
  }

  function updateCardSlide(scope, idx, nextSlide, withPop = true) {
    const arr = scope === "proj" ? P.projects || [] : P.gallery || [];
    const item = arr[idx];
    if (!item) return;
    const imgs = getMediaList(item);
    if (!imgs.length) return;
    const clean = ((nextSlide % imgs.length) + imgs.length) % imgs.length;
    if (scope === "proj") projSlideIdx.set(idx, clean);
    else galSlideIdx.set(idx, clean);

    const card = $(scope === "proj" ? `#projects-grid .project[data-project-idx="${idx}"]` : `#gallery-grid .gallery-card[data-gallery-idx="${idx}"]`);
    if (!card) return;
    const wrap = $(scope === "proj" ? ".project-cover" : ".gallery-media", card);
    const im = $("img.media-img", wrap || card);
    const src = imgs[clean];
    const contain = isContainMedia(src, item);
    if (wrap) wrap.classList.toggle("is-contain-wrap", contain);
    if (im) {
      im.classList.toggle("is-contain", contain);
      im.src = resolveImg(src);
      if (withPop) {
        im.classList.remove("is-swapping");
        void im.offsetWidth;
        im.classList.add("is-swapping");
      }
    }
    const cnt = $(".media-counter", card);
    if (cnt) cnt.textContent = `${clean + 1}/${imgs.length}`;
    $$(".media-dot", card).forEach((dot, d) => {
      dot.classList.toggle("is-active", d === clean);
      dot.setAttribute("aria-selected", String(d === clean));
    });
  }

  function renderNotes() {
    const posts = P.posts || [];
    $("#notes").hidden = !posts.length;
    $("#notes-grid").innerHTML = posts.map((p, i) => `
      <button type="button" class="note-card tilt reveal" data-note-idx="${i}" data-d="${((i % 3) * 0.08).toFixed(2)}">
        <div class="note-top">
          <span class="note-emoji">${esc(p.emoji || "💡")}</span>
          ${t(p.tag) ? `<span class="chip">${esc(t(p.tag))}</span>` : ""}
        </div>
        <h3>${esc(t(p.title))}</h3>
        <p>${esc(t(p.body))}</p>
        ${p.date ? `<span class="note-date">${esc(p.date)}</span>` : ""}
      </button>`).join("");
    applyDelays($("#notes-grid"));
  }

  function renderEducation() {
    const edu = P.education || [], certs = P.certifications || [];
    $("#education").hidden = !(edu.length || certs.length);
    const item = (e, i) => `<li class="edu-item tilt reveal" data-d="${(i * 0.06).toFixed(2)}"><h4>${esc(t(e.degree))}</h4><p>${esc(t(e.school))}</p>${t(e.period) ? `<p class="edu-period">${esc(t(e.period))}</p>` : ""}</li>`;
    $("#edu-list").innerHTML = edu.map(item).join("");
    $("#cert-list").innerHTML = certs.map(item).join("");
    applyDelays($("#education"));
    $("#edu-list").parentElement.hidden = !edu.length;
    $("#cert-list").parentElement.hidden = !certs.length;
    $(".edu-grid", $("#education"))?.classList.toggle("is-single", !edu.length || !certs.length);
  }

  function renderContact() {
    const c = P.contact || {};
    const main = $("#contact-main");
    const gh = (P.socials || []).find((s) => s.type === "github" && s.url);
    const first = (P.socials || []).find((s) => s.url);
    if (c.email) {
      main.href = `mailto:${c.email}`; main.removeAttribute("target");
      $("#contact-main-label").textContent = `${ui("contact_email")} · ${c.email}`;
    } else if (gh || first) {
      main.href = safeUrl((gh || first).url); main.setAttribute("target", "_blank");
      $("#contact-main-label").textContent = ui("contact_github");
    }
    main.hidden = !(c.email || gh || first);
    $("#copy-email").hidden = !c.email;
    const cl = $("#copy-line");
    if (cl) {
      cl.hidden = !c.line;
      if (c.line) cl.querySelector("span").textContent = lang === "en" ? `Copy LINE: ${c.line}` : `คัดลอก LINE: ${c.line}`;
    }
    const subEl = $(".contact-sub");
    if (subEl) {
      const channels = [c.email, c.phone, c.line && `LINE: ${c.line}`].filter(Boolean);
      subEl.textContent = channels.length
        ? (ui("contact_sub_tpl") || ui("contact_sub")).replace("{channels}", channels.join(" · "))
        : t(P.tagline);
    }
  }

  function finalizeSections() {
    let n = 0;
    ["about", "experience", "skills", "projects", "notes", "education", "contact"].forEach((id) => {
      const sec = document.getElementById(id);
      const link = $(`#site-nav a[href="#${id}"]`);
      const visible = sec && !sec.hidden;
      if (link) link.hidden = !visible;
      if (visible) { n++; const num = $(".section-num", sec); if (num) num.textContent = String(n).padStart(2, "0"); }
    });
  }

  /* ---------- unified modal stack, focus trap & restoration ---------- */
  const modalStack = [];
  function getModalFocusables(modalEl) {
    return $$('a[href], button:not([disabled]):not([hidden]), input:not([disabled]):not([hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', modalEl)
      .filter((el) => el.offsetParent !== null && !el.closest("[hidden]"));
  }
  function syncModalBodyLock() {
    document.body.classList.toggle("has-modal", modalStack.length > 0);
  }
  function openModal(el, focusEl) {
    if (!el) return;
    if (!modalStack.some((m) => m.el === el)) {
      modalStack.push({ el, prev: document.activeElement instanceof HTMLElement ? document.activeElement : null });
    }
    el.hidden = false;
    syncModalBodyLock();
    requestAnimationFrame(() => {
      const target = focusEl || getModalFocusables(el)[0];
      target?.focus?.();
    });
  }
  function closeModal(el) {
    if (!el) return;
    el.hidden = true;
    const idx = modalStack.findIndex((m) => m.el === el);
    const entry = idx >= 0 ? modalStack.splice(idx, 1)[0] : null;
    syncModalBodyLock();
    if (!modalStack.length && entry?.prev && document.contains(entry.prev)) {
      try { entry.prev.focus({ preventScroll: true }); } catch (e) { entry.prev.focus(); }
    } else if (modalStack.length) {
      const top = modalStack[modalStack.length - 1].el;
      getModalFocusables(top)[0]?.focus?.();
    }
  }
  function stopSlideshow() {
    if (slideshowTimer) { clearInterval(slideshowTimer); slideshowTimer = null; }
    $$("[data-slideshow-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", "false");
      b.textContent = `▶️ ${ui("slideshow_play")}`;
    });
  }
  function closeTopModal() {
    if (!modalStack.length) return false;
    const top = modalStack[modalStack.length - 1].el;
    if (top.id === "project-modal") activeProjectIdx = -1;
    if (top.id === "gallery-modal") { activeGalleryIdx = -1; stopSlideshow(); }
    closeModal(top);
    if (top.id === "studio-backdrop" || top.id === "auth-modal") {
      window.dispatchEvent(new CustomEvent("studio:modal-closed", { detail: { id: top.id } }));
    }
    return true;
  }

  function startGallerySlideshow(startIdx = 0) {
    const visible = (P.gallery || []).map((item, idx) => ({ item, idx })).filter((x) => !x.item.hidden);
    if (!visible.length) return;
    stopSlideshow();
    const target = visible.some((x) => x.idx === startIdx) ? startIdx : visible[0].idx;
    if (activeGalleryIdx !== target || $("#gallery-modal")?.hidden) {
      openGalleryModal(target, true);
    }
    modalMediaTab = "photos";
    slideshowTimer = setInterval(() => {
      if ($("#gallery-modal")?.hidden || activeGalleryIdx < 0) { stopSlideshow(); return; }
      const item = P.gallery?.[activeGalleryIdx];
      const imgs = getMediaList(item);
      const cur = galSlideIdx.get(activeGalleryIdx) || 0;
      if (imgs.length > 1 && cur + 1 < imgs.length) {
        stepModalMedia("gal", activeGalleryIdx, cur + 1);
      } else {
        const curPos = visible.findIndex((x) => x.idx === activeGalleryIdx);
        const nextEntry = visible[(curPos + 1) % visible.length];
        if (nextEntry) openGalleryModal(nextEntry.idx, true);
      }
    }, 3400);
    $$("[data-slideshow-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", "true");
      b.textContent = `⏸️ ${ui("slideshow_pause")}`;
    });
  }

  function renderBeforeAfterMarkup(item, title) {
    const contain = isContainMedia(item.afterImage || item.beforeImage, item);
    return `
      <div class="ba-compare${contain ? " is-contain" : ""}">
        <img src="${esc(resolveImg(item.afterImage))}" alt="${esc(title)} (${esc(ui("after_lbl"))})" />
        <div class="ba-before-wrap">
          <img src="${esc(resolveImg(item.beforeImage))}" alt="${esc(title)} (${esc(ui("before_lbl"))})" />
        </div>
        <div class="ba-divider"><span class="ba-handle" aria-hidden="true">⇄</span></div>
        <span class="ba-lbl ba-lbl-before">${esc(ui("before_lbl"))}</span>
        <span class="ba-lbl ba-lbl-after">${esc(ui("after_lbl"))}</span>
        <input type="range" class="ba-range" min="0" max="100" value="50" aria-label="${esc(ui("ba_slider_aria"))}" />
      </div>`;
  }

  function renderModalModeBar(barEl, scope, idx, item, imgsCount) {
    if (!barEl) return;
    const hasBA = hasBeforeAfter(item);
    const hasVid = Boolean(item?.videoUrl);
    const visGalCount = scope === "gal" ? (P.gallery || []).filter((g) => !g.hidden).length : 0;
    const canSlide = scope === "gal" && (visGalCount > 1 || imgsCount > 1);
    if (!hasBA && !hasVid && !canSlide) {
      barEl.hidden = true;
      barEl.innerHTML = "";
      return;
    }
    const pills = [];
    if (imgsCount > 0 || !hasBA) {
      pills.push(`<button type="button" class="modal-mode-btn" data-modal-mode="photos" data-modal-scope2="${scope}" data-modal-idx2="${idx}" aria-pressed="${String(modalMediaTab === "photos")}">${esc(ui("view_photos"))}</button>`);
    }
    if (hasBA) {
      pills.push(`<button type="button" class="modal-mode-btn" data-modal-mode="compare" data-modal-scope2="${scope}" data-modal-idx2="${idx}" aria-pressed="${String(modalMediaTab === "compare")}">↔️ ${esc(ui("before_lbl"))} / ${esc(ui("after_lbl"))}</button>`);
    }
    if (hasVid) {
      pills.push(`<button type="button" class="modal-mode-btn" data-modal-mode="video" data-modal-scope2="${scope}" data-modal-idx2="${idx}" aria-pressed="${String(modalMediaTab === "video")}">${esc(ui("video_demo"))}</button>`);
    }
    const slideBtn = canSlide
      ? `<button type="button" class="modal-mode-btn" data-slideshow-toggle="1" aria-pressed="${String(Boolean(slideshowTimer))}">${slideshowTimer ? `⏸️ ${esc(ui("slideshow_pause"))}` : `▶️ ${esc(ui("slideshow_play"))}`}</button>`
      : "";
    barEl.hidden = false;
    barEl.innerHTML = `<div class="modal-mode-pills">${pills.join("")}</div>${slideBtn}`;
  }

  function renderReactionAndShare(key, hash) {
    const st = likedMap[key] || { count: 0, liked: false };
    return `
      <button type="button" class="project-more reaction-btn${st.liked ? " is-liked" : ""}" data-react-key="${esc(key)}">${st.liked ? "❤️" : "🤍"} <span>${st.count || (lang === "en" ? "Like" : "ถูกใจ")}</span></button>
      <button type="button" class="project-more" data-share-hash="${esc(hash)}">🔗 <span>${esc(ui("share_item"))}</span></button>
    `;
  }

  /* ---------- modals ---------- */
  function renderModalMedia(container, imgs, curIdx, title, scope, idx, fallbackEmoji = "", item = null) {
    if (!container) return;
    const hasBA = hasBeforeAfter(item);
    const hasVid = Boolean(item?.videoUrl);
    if (modalMediaTab === "video" && hasVid) {
      const v = parseVideoInfo(item.videoUrl);
      container.classList.remove("has-thumbs", "is-contain-wrap");
      container.classList.add("has-media");
      if (v.kind === "youtube") {
        container.innerHTML = `<div class="modal-video-stage"><iframe src="${esc(v.embedUrl)}" title="${esc(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
      } else if (v.kind === "video") {
        container.innerHTML = `<div class="modal-video-stage"><video controls playsinline preload="metadata" src="${esc(v.url)}"></video></div>`;
      } else {
        container.innerHTML = `<div class="modal-video-stage"><div class="modal-video-fallback"><p>🎬 ${esc(title)}</p><a class="btn btn-primary btn-sm" href="${esc(v.url)}" target="_blank" rel="noopener">${esc(ui("watch_video_src"))}</a></div></div>`;
      }
      return;
    }
    if ((modalMediaTab === "compare" && hasBA) || (!imgs.length && hasBA)) {
      container.classList.remove("has-thumbs", "is-contain-wrap");
      container.classList.add("has-media");
      container.innerHTML = `<div class="modal-stage">${renderBeforeAfterMarkup(item, title)}</div>`;
      return;
    }
    if (!imgs.length) {
      container.classList.remove("has-thumbs", "has-media", "is-contain-wrap");
      container.innerHTML = fallbackEmoji ? `<span class="cover-emoji">${esc(fallbackEmoji)}</span>` : "";
      return;
    }
    const clean = ((curIdx % imgs.length) + imgs.length) % imgs.length;
    const activeSrc = imgs[clean];
    const contain = isContainMedia(activeSrc, item);
    container.classList.add("has-media");
    container.classList.toggle("has-thumbs", imgs.length > 1);
    container.classList.toggle("is-contain-wrap", contain);
    container.innerHTML = `
      <div class="modal-stage">
        <img class="modal-main-img${contain ? " is-contain" : ""}" src="${esc(resolveImg(activeSrc))}" alt="${esc(title)}">
        ${imgs.length > 1 ? `
          <span class="media-counter" aria-hidden="true">${clean + 1}/${imgs.length}</span>
          <button type="button" class="media-nav media-prev" data-modal-scope="${scope}" data-modal-idx="${idx}" data-modal-dir="-1" aria-label="${esc(ui("img_prev"))}">‹</button>
          <button type="button" class="media-nav media-next" data-modal-scope="${scope}" data-modal-idx="${idx}" data-modal-dir="1" aria-label="${esc(ui("img_next"))}">›</button>
        ` : ""}
      </div>
      ${imgs.length > 1 ? `
        <div class="modal-thumbs" role="tablist" aria-label="Thumbnails">
          ${imgs.map((src, ti) => `<button type="button" class="modal-thumb${ti === clean ? " is-active" : ""}" data-modal-scope="${scope}" data-modal-idx="${idx}" data-modal-go="${ti}" aria-label="${ti + 1}/${imgs.length}" aria-selected="${ti === clean}"><img src="${esc(resolveImg(src))}" alt="" /></button>`).join("")}
        </div>
      ` : ""}`;
  }

  function openProjectModal(idx, resetTab = true) {
    const p = (P.projects || [])[idx];
    if (!p) return;
    activeProjectIdx = idx;
    const title = t(p.title);
    const imgs = getMediaList(p);
    if (resetTab) modalMediaTab = (!imgs.length && hasBeforeAfter(p)) ? "compare" : "photos";
    const cur = projSlideIdx.get(idx) || 0;
    renderModalMedia($("#pm-cover"), imgs, cur, title, "proj", idx, p.emoji || "🐾", p);
    renderModalModeBar($("#pm-video-bar"), "proj", idx, p, imgs.length);
    $("#pm-meta").textContent = [p.featured ? ui("featured_badge") : "", p.year, p.category].filter(Boolean).join(" · ");
    $("#pm-title").textContent = title;
    $("#pm-desc").textContent = t(p.desc);
    const cs = p.caseStudy || {};
    const csCards = [
      [ui("case_problem"), t(cs.problem)],
      [ui("case_solution"), t(cs.solution)],
      [ui("case_impact"), t(cs.impact)],
    ].filter(([, val]) => val);
    const csEl = $("#pm-case");
    if (csEl) {
      csEl.hidden = !csCards.length;
      csEl.innerHTML = csCards.map(([k, v]) => `<div class="pm-case-box"><strong>${esc(k)}</strong><p>${esc(v)}</p></div>`).join("");
    }
    $("#pm-tags").innerHTML = (p.tags || []).map((g) => `<span class="chip">${esc(g)}</span>`).join("");
    $("#pm-links").innerHTML = [
      p.url && `<a href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener">${esc(ui("view"))} ${icon("external")}</a>`,
      p.repo && `<a href="${esc(safeUrl(p.repo))}" target="_blank" rel="noopener">${esc(ui("code"))} ${icon("github")}</a>`,
      p.videoUrl && `<a href="${esc(safeUrl(p.videoUrl))}" target="_blank" rel="noopener">🎬 ${esc(ui("video_demo").replace(/^🎬\s*/, ""))}</a>`,
      renderReactionAndShare(`proj:${idx}`, `#project=${idx}`),
    ].filter(Boolean).join("");
    openModal($("#project-modal"), $("#pm-close"));
  }
  function closeProjectModal() { closeModal($("#project-modal")); activeProjectIdx = -1; }

  function openNoteModal(idx) {
    const p = (P.posts || [])[idx];
    if (!p) return;
    $("#nm-meta").textContent = [p.date, t(p.tag)].filter(Boolean).join(" · ");
    $("#nm-title").textContent = `${p.emoji || "💡"} ${t(p.title)}`;
    $("#nm-body").textContent = t(p.body);
    openModal($("#note-modal"), $("#nm-close"));
  }
  function closeNoteModal() { closeModal($("#note-modal")); }

  function openGalleryModal(idx, resetTab = true) {
    const g = (P.gallery || [])[idx];
    if (!g) return;
    activeGalleryIdx = idx;
    const title = t(g.title);
    const imgs = getMediaList(g);
    if (resetTab) modalMediaTab = (!imgs.length && hasBeforeAfter(g)) ? "compare" : "photos";
    const cur = galSlideIdx.get(idx) || 0;
    renderModalMedia($("#gm-media"), imgs, cur, title, "gal", idx, "", g);
    renderModalModeBar($("#gm-video-bar"), "gal", idx, g, imgs.length);
    $("#gm-tag").textContent = [g.featured ? ui("featured_badge") : "", t(g.tag)].filter(Boolean).join(" · ");
    $("#gm-title").textContent = title;
    $("#gm-caption").textContent = t(g.caption) || "";
    const actEl = $("#gm-actions-bar");
    if (actEl) {
      actEl.innerHTML = [
        g.videoUrl && `<a href="${esc(safeUrl(g.videoUrl))}" target="_blank" rel="noopener">${esc(ui("watch_video_src"))}</a>`,
        renderReactionAndShare(`gal:${idx}`, `#gallery=${idx}`),
      ].filter(Boolean).join("");
    }
    openModal($("#gallery-modal"), $("#gm-close"));
  }
  function closeGalleryModal() { stopSlideshow(); closeModal($("#gallery-modal")); activeGalleryIdx = -1; }

  function stepModalMedia(scope, idx, targetSlide) {
    const arr = scope === "proj" ? P.projects || [] : P.gallery || [];
    const item = arr[idx];
    if (!item) return;
    const imgs = getMediaList(item);
    if (!imgs.length) return;
    const clean = ((targetSlide % imgs.length) + imgs.length) % imgs.length;
    modalMediaTab = "photos";
    updateCardSlide(scope, idx, clean, true);
    renderModalModeBar(
      scope === "proj" ? $("#pm-video-bar") : $("#gm-video-bar"),
      scope,
      idx,
      item,
      imgs.length
    );
    renderModalMedia(
      scope === "proj" ? $("#pm-cover") : $("#gm-media"),
      imgs,
      clean,
      t(item.title),
      scope,
      idx,
      scope === "proj" ? item.emoji || "🐾" : "",
      item
    );
  }

  /* ---------- mascot behaviour ---------- */
  let lastLine = -1;
  const bubble = $("#bubble");
  function say(text) {
    bubble.textContent = text;
    bubble.classList.remove("is-pop"); void bubble.offsetWidth; bubble.classList.add("is-pop");
  }
  function randomLine() {
    if (hasOwnerPhoto()) {
      const custom = t(P.heroCard?.bubbles);
      const lines = Array.isArray(custom) && custom.length ? custom : ui("lines_owner");
      let i; do { i = Math.floor(Math.random() * lines.length); } while (i === lastLine && lines.length > 1);
      lastLine = i; return lines[i];
    }
    const lines = ui(pet === "dog" ? "lines_dog" : "lines_cat");
    let i; do { i = Math.floor(Math.random() * lines.length); } while (i === lastLine && lines.length > 1);
    lastLine = i; return lines[i];
  }
  function updateCount() {
    const pc = $("#pet-count");
    if (!pc) return;
    const show = !P.heroCard || P.heroCard.showGreetingCount !== false;
    pc.hidden = !show;
    pc.textContent = petCount ? ui("pets").replace("{n}", petCount) : ui("pets_zero");
  }
  function mountMascot() {
    const m = $("#mascot");
    if (hasOwnerPhoto()) {
      const heroObj = getOwnerHeroSrc();
      m.classList.add("is-owner");
      m.setAttribute("aria-label", ui("pets_zero"));
      m.innerHTML = `${renderOwnerRingMarkup(heroObj)}<div class="owner-badge"><span>${esc(getOwnerRibbonText())}</span></div>`;
      const oImg = $(".owner-photo", m);
      if (oImg) {
        oImg.onerror = () => {
          m.classList.remove("is-owner");
          m.innerHTML = pet === "dog" ? DOG : CAT;
        };
      }
    } else {
      m.classList.remove("is-owner");
      m.setAttribute("aria-label", "Pet the mascot");
      m.innerHTML = pet === "dog" ? DOG : CAT;
    }
    const pmBtn = $("#portrait-mood-btn");
    if (pmBtn) {
      pmBtn.hidden = !hasOwnerPhoto();
      pmBtn.title = ui("portrait_mood_btn");
      pmBtn.setAttribute("aria-label", ui("portrait_mood_btn"));
    }
    $("#pet-toggle-emoji").textContent = "🎨";
    $("#pet-toggle").setAttribute("aria-label", ui(pet === "dog" ? "pet_to_cat" : "pet_to_dog"));
    $("#pet-toggle").title = ui(pet === "dog" ? "pet_to_cat" : "pet_to_dog");
    root.dataset.pet = pet;
    root.dataset.portraitMood = String(portraitMood);
    root.dataset.frameStyle = P.heroCard?.frameStyle || "rainbow";
    say(randomLine());
  }

  let eyeRaf = 0, px = 0, py = 0;
  function moveEyes() {
    eyeRaf = 0;
    const m = $("#mascot"); if (!m) return;
    const r = m.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.55;
    const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 160) * 6.5;
    $$(".pupil", m).forEach((p) => (p.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`));
  }

  let actx;
  function playSound() {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const now = actx.currentTime;
      if (hasOwnerPhoto()) {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = "triangle";
          o.connect(g); g.connect(actx.destination);
          const t0 = now + idx * 0.065;
          o.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
          o.start(t0); o.stop(t0 + 0.24);
        });
      } else if (pet === "cat") {
        const g = actx.createGain(); g.connect(actx.destination);
        const o = actx.createOscillator(); o.connect(g);
        o.type = "triangle";
        o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(980, now + 0.16); o.frequency.exponentialRampToValueAtTime(560, now + 0.42);
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.18, now + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        o.start(now); o.stop(now + 0.46);
      } else {
        [0, 0.17].forEach((off) => {
          const oo = actx.createOscillator(), gg = actx.createGain(), f = actx.createBiquadFilter();
          oo.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 900;
          oo.connect(f); f.connect(gg); gg.connect(actx.destination);
          oo.frequency.setValueAtTime(300, now + off); oo.frequency.exponentialRampToValueAtTime(150, now + off + 0.12);
          gg.gain.setValueAtTime(0.0001, now + off); gg.gain.exponentialRampToValueAtTime(0.22, now + off + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.14);
          oo.start(now + off); oo.stop(now + off + 0.15);
        });
      }
    } catch (e) {}
  }

  const fx = $("#fx");
  function burst(x, y, emojis, n) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      el.className = "burst"; el.textContent = pick(emojis);
      const a = rand(0, Math.PI * 2), dist = rand(50, 130);
      setStyleVars(el, {
        left: `${x}px`, top: `${y}px`,
        "--dx": `${Math.cos(a) * dist}px`, "--dy": `${Math.sin(a) * dist - 40}px`,
        "--rr": `${rand(-60, 60)}deg`, "--fs": `${rand(18, 32)}px`,
      });
      fx.appendChild(el); setTimeout(() => el.remove(), 1000);
    }
  }
  function rainPaws(emojis, n) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const el = document.createElement("span");
      el.className = "rain"; el.textContent = pick(emojis);
      setStyleVars(el, {
        left: `${rand(0, 100)}vw`, "--dur": `${rand(2.4, 4.2)}s`,
        "--del": `${rand(0, 1.6)}s`, "--fs": `${rand(20, 38)}px`, "--rr": `${rand(-360, 360)}deg`,
      });
      fx.appendChild(el); setTimeout(() => el.remove(), 6200);
    }
  }

  let happyTimer;
  function petMascot(e) {
    petCount++; store.set("petCount", petCount); updateCount();
    const m = $("#mascot");
    m.classList.remove("is-happy"); void m.offsetWidth; m.classList.add("is-happy");
    clearTimeout(happyTimer); happyTimer = setTimeout(() => m.classList.remove("is-happy"), 680);
    say(randomLine()); playSound();
    const r = m.getBoundingClientRect();
    const x = e && e.clientX ? e.clientX : r.left + r.width / 2, y = e && e.clientY ? e.clientY : r.top + r.height / 3;
    const fxPacks = {
      pets: ["🐶", "🐱", "🐾", "❤️", "🦴"],
      tech: ["💻", "📷", "⚡", "🛠️", "✨"],
      cyber: ["🛸", "💎", "⚡", "🔮", "✨"],
      celebrate: ["🎉", "🏆", "🌟", "✨", "🚀"],
    };
    const chosenPack = P.heroCard?.fxPack && fxPacks[P.heroCard.fxPack];
    const emojis = chosenPack || (hasOwnerPhoto() ? ["👋", "✨", "💻", "📷", "🐾"] : (pet === "dog" ? ["❤️", "🦴", "🐾", "💛"] : ["❤️", "🐟", "🐾", "💕"]));
    burst(x, y, emojis, 9);
    const ms = (UI[lang].milestones || {})[petCount];
    if (ms) { toast(ms); rainPaws(chosenPack || (hasOwnerPhoto() ? ["✨", "👋", "🐾"] : ["🐾", "❤️"]), 24); }
  }

  /* ---------- decorations ---------- */
  function buildDecor() {
    const dd = $("#doodles");
    const items = ["🐾", "🦴", "🐟", "❤️", "⭐", "💻", "🐱", "🐶", "🐾", "☁️", "🧶", "🐾"];
    items.forEach((e, i) => {
      const s = document.createElement("span");
      s.className = "doodle"; s.textContent = e;
      setStyleVars(s, {
        left: `${(i * 83 + rand(0, 30)) % 96}%`, top: `${rand(4, 90)}%`,
        "font-size": `${rand(22, 44)}px`, "--dur": `${rand(7, 12)}s`,
        "--del": `${rand(-8, 0)}s`, "--r0": `${rand(-25, 0)}deg`, "--r1": `${rand(0, 25)}deg`,
      });
      dd.appendChild(s);
    });
    const st = $("#stars");
    for (let i = 0; i < 46; i++) {
      const s = document.createElement("i");
      setStyleVars(s, {
        left: `${rand(0, 100)}%`, top: `${rand(0, 100)}%`,
        "--s": `${rand(2, 4.5)}px`, "--t": `${rand(2, 5)}s`, "--d": `${rand(-4, 0)}s`,
      });
      st.appendChild(s);
    }
  }

  function setupPawTrail() {
    if (!finePointer || reduceMotion) return;
    let lx = 0, ly = 0, side = 1, started = false;
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (!started) { lx = e.clientX; ly = e.clientY; started = true; return; }
      const dx = e.clientX - lx, dy = e.clientY - ly, d = Math.hypot(dx, dy);
      if (d < 70) return;
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      side *= -1;
      const ox = (-dy / d) * 9 * side, oy = (dx / d) * 9 * side;
      const el = document.createElement("span");
      el.className = "paw-trail"; el.innerHTML = PAW;
      setStyleVars(el, { left: `${e.clientX + ox}px`, top: `${e.clientY + oy}px`, "--rot": `${ang}deg` });
      fx.appendChild(el); setTimeout(() => el.remove(), 1400);
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });
  }

  function setupTilt() {
    if (!finePointer || reduceMotion) return;
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest && e.target.closest(".tilt");
      $$(".tilt.is-tilting").forEach((x) => {
        if (x !== el) {
          x.classList.remove("is-tilting");
          x.style.removeProperty("--rx");
          x.style.removeProperty("--ry");
          x.style.removeProperty("--mx");
          x.style.removeProperty("--my");
        }
      });
      if (!el) return;
      const r = el.getBoundingClientRect();
      const pxPos = (e.clientX - r.left) / r.width;
      const pyPos = (e.clientY - r.top) / r.height;
      const nx = pxPos - 0.5, ny = pyPos - 0.5;
      const amp = el.id === "hero-stage" ? 3.5 : 7;
      el.classList.add("is-tilting");
      el.style.setProperty("--ry", `${(nx * amp).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-ny * amp).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(pxPos * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(pyPos * 100).toFixed(1)}%`);
    }, { passive: true });
  }

  let rotTimer;
  function startRotator() {
    clearTimeout(rotTimer);
    const el = $("#rotator-word");
    const words = (ui("rotator_words") || []).map((s) => Array.from(s));
    if (!words.length) return;
    if (reduceMotion) { el.textContent = ui("rotator_words").join(" · "); return; }
    let w = 0, i = 0, del = false;
    const tick = () => {
      const chars = words[w];
      el.textContent = chars.slice(0, i).join("") || "\u200B";
      if (!del && i === chars.length) { del = true; rotTimer = setTimeout(tick, 1400); return; }
      if (del && i === 0) { del = false; w = (w + 1) % words.length; rotTimer = setTimeout(tick, 280); return; }
      i += del ? -1 : 1;
      rotTimer = setTimeout(tick, del ? 45 : 95);
    };
    tick();
  }

  /* ---------- reveal + scroll ---------- */
  const revealObserver = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); revealObserver.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
    : null;
  function observeReveals() {
    $$(".reveal:not(.is-visible)").forEach((el) => {
      if (!revealObserver || (!firstRender && el.getBoundingClientRect().top < innerHeight)) el.classList.add("is-visible");
      else revealObserver.observe(el);
    });
  }
  function setupScrollSpy() {
    if (!("IntersectionObserver" in window)) return;
    const links = $$("#site-nav a");
    const byId = Object.fromEntries(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove("is-active"));
      byId[e.target.id]?.classList.add("is-active");
    }), { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    $("#progress-fill").style.width = `${p * 100}%`;
    $("#progress-paw").style.left = `${p * 100}%`;
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("is-shown");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("is-shown"), 2600);
  }

  function syncStyleUI() {
    const formal = root.dataset.style === "formal";
    const stBtn = $("#style-toggle");
    const navSt = $("#nav-style-toggle");
    const lbl = ui(formal ? "style_to_cute" : "style_to_formal");
    if (stBtn) {
      stBtn.textContent = formal ? "🐾" : "💼";
      stBtn.title = lbl;
      stBtn.setAttribute("aria-label", lbl);
    }
    if (navSt) navSt.textContent = lbl;
  }

  const QUICK_EDIT_MAP = [
    { sel: ".hero-card-foot", tab: "card", sec: "card-visual", th: "🎨 แต่งการ์ด & ลูกเล่น", en: "🎨 Customize Card" },
    { sel: "#custom-showcase .section-head", tab: "card", sec: "custom-blocks", th: "✨ แก้ไขกล่องลูกเล่น", en: "✨ Edit Extras" },
    { sel: "#about .section-head", tab: "about", sec: "about", th: "แก้ไขแนะนำตัว", en: "Edit About" },
    { sel: "#experience .section-head", tab: "work", sec: "experience", th: "แก้ไขประสบการณ์", en: "Edit Experience" },
    { sel: "#skills .section-head", tab: "work", sec: "skills", th: "แก้ไขทักษะ", en: "Edit Skills" },
    { sel: "#projects .section-head", tab: "portfolio", sec: "projects", th: "แก้ไขผลงาน & แกลเลอรี", en: "Edit Portfolio" },
    { sel: "#notes .section-head", tab: "portfolio", sec: "posts", th: "แก้ไขบทความ IT", en: "Edit IT Notes" },
    { sel: "#education .section-head", tab: "portfolio", sec: "education", th: "แก้ไขการศึกษา", en: "Edit Education" },
    { sel: "#contact .contact-actions", tab: "general", sec: "contact", th: "แก้ไขติดต่อ", en: "Edit Contact" },
  ];

  function renderSectionEditButtons() {
    $$(".quick-edit-btn").forEach((el) => el.remove());
    for (const item of QUICK_EDIT_MAP) {
      const host = $(item.sel);
      if (!host) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-edit-btn";
      btn.dataset.quickTab = item.tab;
      btn.dataset.quickSec = item.sec;
      const lbl = lang === "en" ? item.en : item.th;
      btn.textContent = `✏️ ${lbl}`;
      btn.title = lbl;
      const sticker = $(".section-sticker", host);
      if (sticker) host.insertBefore(btn, sticker);
      else host.appendChild(btn);
    }
  }

  function renderAll() {
    root.lang = lang;
    $$(".lang-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderBindings(); renderHero(); renderCustomBlocks(); renderAbout(); renderExperience(); renderSkills(); renderProjects(); renderNotes(); renderEducation(); renderContact();
    mountMascot(); finalizeSections(); renderSectionEditButtons(); updateCount(); startRotator(); syncStyleUI();
    $("#sound-toggle").textContent = soundOn ? "🔊" : "🔇";
    $("#sound-toggle").setAttribute("aria-pressed", String(soundOn));
    $("#sound-toggle").setAttribute("aria-label", ui("sound"));
    observeReveals();
    firstRender = false;
  }

  /* ---------- load live profile JSON ---------- */
  async function loadProfileFromStore(ignoreLocal = false) {
    try {
      if (Sec.initSiteStorage) await Sec.initSiteStorage();
      const localObj = !ignoreLocal
        ? (Sec.loadSiteProfile ? await Sec.loadSiteProfile() : (Sec.loadLocalProfile ? Sec.loadLocalProfile() : null))
        : null;
      if (localObj) {
        P = localObj;
        window.PROFILE = P;
        if (!store.get("pet", "") && (P.defaultPet === "dog" || P.defaultPet === "cat")) {
          pet = P.defaultPet;
        }
        if (!store.get("style", "") && (P.defaultStyle === "formal" || P.defaultStyle === "cute")) {
          root.dataset.style = P.defaultStyle;
        }
        renderAll();
        window.dispatchEvent(new CustomEvent("profile:source", { detail: { local: true } }));
        return P;
      }
      const res = await fetch("data/profile.json", { cache: "no-cache" });
      if (res.ok) {
        const json = await res.json();
        const live = Sec.validateProfile(json);
        const pending = window.GitHubSync ? window.GitHubSync.getPendingSync(live) : null;
        P = pending || live;
        window.PROFILE = P;
        if (!store.get("pet", "") && (P.defaultPet === "dog" || P.defaultPet === "cat")) {
          pet = P.defaultPet;
        }
        if (!store.get("style", "") && (P.defaultStyle === "formal" || P.defaultStyle === "cute")) {
          root.dataset.style = P.defaultStyle;
        }
        renderAll();
        window.dispatchEvent(new CustomEvent("profile:source", { detail: { local: false } }));
        return P;
      }
    } catch (e) {}
    return P;
  }

  /* ---------- events ---------- */
  function setupEvents() {
    $$(".lang-switch button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.lang === lang) return;
      lang = b.dataset.lang; store.set("lang", lang);
      renderAll();
      window.dispatchEvent(new CustomEvent("profile:lang", { detail: { lang } }));
    }));

    $("#theme-toggle").addEventListener("click", (e) => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next; store.set("theme", next);
      burst(e.clientX, e.clientY, next === "dark" ? ["⭐", "🌙", "✨"] : ["☀️", "✨", "🌼"], 8);
    });
    const toggleStyle = () => {
      const next = root.dataset.style === "formal" ? "cute" : "formal";
      root.dataset.style = next;
      store.set("style", next);
      syncStyleUI();
      toast(ui(next === "formal" ? "style_to_formal" : "style_to_cute").replace(/สลับเป็น|Switch to /, "✓ "));
    };
    $("#style-toggle")?.addEventListener("click", toggleStyle);
    $("#nav-style-toggle")?.addEventListener("click", () => { toggleStyle(); $("#site-nav").classList.remove("is-open"); $("#menu-toggle").setAttribute("aria-expanded", "false"); });

    $("#pet-toggle").addEventListener("click", (e) => {
      pet = pet === "dog" ? "cat" : "dog"; store.set("pet", pet);
      mountMascot(); playSound();
      burst(e.clientX, e.clientY, hasOwnerPhoto() ? ["🎨", "✨", "⭐"] : (pet === "dog" ? ["🐶", "🦴", "🐾"] : ["🐱", "🐟", "🐾"]), 8);
    });
    let hoverAltPreview = false;
    $("#mascot").addEventListener("click", petMascot);
    $("#mascot").addEventListener("mouseenter", () => {
      if (P.altPhoto && !useAltPhoto) {
        hoverAltPreview = true;
        useAltPhoto = true;
        syncOwnerPortraitView();
      }
    });
    $("#mascot").addEventListener("mouseleave", () => {
      if (hoverAltPreview) {
        hoverAltPreview = false;
        useAltPhoto = false;
        syncOwnerPortraitView();
      }
    });
    $("#portrait-mood-btn")?.addEventListener("click", (e) => {
      hoverAltPreview = false;
      if (P.altPhoto) useAltPhoto = !useAltPhoto;
      portraitMood = (portraitMood + 1) % 3;
      store.set("portraitMood", String(portraitMood));
      root.dataset.portraitMood = String(portraitMood);
      if (P.altPhoto) syncOwnerPortraitView();
      playSound();
      const moods = ui("portrait_moods") || [];
      if (P.altPhoto && useAltPhoto && ui("sticker_hero_label")) toast(`✨ ${ui("sticker_hero_label")}`);
      else if (moods[portraitMood]) toast(`✨ ${moods[portraitMood]}`);
      burst(e.clientX, e.clientY, ["✨", "📷", "🎨"], 7);
    });
    $("#about-sticker")?.addEventListener("click", (e) => {
      const deck = ui("sticker_deck");
      const len = Array.isArray(deck) && deck.length ? deck.length : 1;
      stickerIdx = (stickerIdx + 1) % len;
      const entry = syncAboutSticker();
      const card = e.currentTarget;
      card.classList.remove("is-happy");
      void card.offsetWidth;
      card.classList.add("is-happy");
      setTimeout(() => card.classList.remove("is-happy"), 600);
      playSound();
      if (entry.toast || ui("sticker_toast")) toast(entry.toast || ui("sticker_toast"));
      const r = card.getBoundingClientRect();
      const x = e.clientX || (r.left + r.width / 2);
      const y = e.clientY || (r.top + r.height / 2);
      burst(x, y, ["🛠️", "💡", "💻", "✨", "👍"], 9);
    });
    $("#sound-toggle").addEventListener("click", () => {
      soundOn = !soundOn; store.set("sound", soundOn ? "1" : "0");
      $("#sound-toggle").textContent = soundOn ? "🔊" : "🔇";
      $("#sound-toggle").setAttribute("aria-pressed", String(soundOn));
      if (soundOn) playSound();
    });

    $("#cta-share").addEventListener("click", async () => {
      const shareData = { title: document.title, text: t(P.tagline), url: location.href.split("#")[0] };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch (e) { if (e.name === "AbortError") return; }
      }
      try { await navigator.clipboard.writeText(shareData.url); } catch (e) {}
      toast(ui("shared_ok"));
    });

    let logoTaps = 0, logoTimer;
    $("#brand-link").addEventListener("click", () => {
      logoTaps++; clearTimeout(logoTimer); logoTimer = setTimeout(() => (logoTaps = 0), 1200);
      if (logoTaps >= 5) { logoTaps = 0; rainPaws(["🐾", "🐱", "🐶", "🦴", "🐟", "❤️"], 46); toast("🎉 " + (lang === "th" ? "ค้นพบความลับแล้ว!" : "You found the secret!")); }
    });

    const nav = $("#site-nav"), menuBtn = $("#menu-toggle");
    const closeMenu = () => { nav.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); };
    menuBtn.addEventListener("click", () => { const o = nav.classList.toggle("is-open"); menuBtn.setAttribute("aria-expanded", String(o)); });
    nav.addEventListener("click", (e) => e.target.closest("a") && closeMenu());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (nav.classList.contains("is-open")) { closeMenu(); return; }
        closeTopModal();
      } else if (e.key === "Tab" && modalStack.length) {
        const top = modalStack[modalStack.length - 1].el;
        const focusables = getModalFocusables(top);
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !top.contains(document.activeElement))) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !top.contains(document.activeElement))) {
          e.preventDefault(); first.focus();
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (!$("#project-modal")?.hidden && activeProjectIdx >= 0) {
          stepModalMedia("proj", activeProjectIdx, (projSlideIdx.get(activeProjectIdx) || 0) + dir);
        } else if (!$("#gallery-modal")?.hidden && activeGalleryIdx >= 0) {
          stepModalMedia("gal", activeGalleryIdx, (galSlideIdx.get(activeGalleryIdx) || 0) + dir);
        }
      }
    });
    document.addEventListener("click", (e) => { if (nav.classList.contains("is-open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(); });

    $("#project-filters").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-filter]"); if (!b) return;
      filter = b.dataset.filter;
      $$("#project-filters button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("#projects-grid .project").forEach((c) => { const show = filter === "__all" || c.dataset.category === filter; c.classList.toggle("is-hidden", !show); if (show) c.classList.add("is-visible"); });
    });

    $("#gallery-filters")?.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-gal-filter]"); if (!b) return;
      galFilter = b.dataset.galFilter;
      $$("#gallery-filters button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("#gallery-grid .gallery-card").forEach((c) => { const show = galFilter === "__all" || c.dataset.galCat === galFilter; c.classList.toggle("is-hidden", !show); if (show) c.classList.add("is-visible"); });
    });

    document.addEventListener("input", (e) => {
      const rng = e.target.closest?.(".ba-range");
      if (!rng) return;
      const box = rng.closest(".ba-compare");
      if (box) box.style.setProperty("--ba", `${rng.value}%`);
    });

    const handleCardMediaControl = (e) => {
      const btn = e.target.closest("[data-media-scope]");
      if (!btn) return false;
      e.stopPropagation();
      e.preventDefault();
      const scope = btn.dataset.mediaScope;
      const idx = Number(btn.dataset.mediaIdx);
      const map = scope === "proj" ? projSlideIdx : galSlideIdx;
      const target = btn.dataset.mediaGo !== undefined
        ? Number(btn.dataset.mediaGo)
        : (map.get(idx) || 0) + Number(btn.dataset.mediaDir || 1);
      updateCardSlide(scope, idx, target, true);
      playSound();
      return true;
    };

    const handleModalMediaControl = (e) => {
      const modeBtn = e.target.closest("[data-modal-mode]");
      if (modeBtn) {
        e.stopPropagation();
        const scope = modeBtn.dataset.modalScope2;
        const idx = Number(modeBtn.dataset.modalIdx2);
        modalMediaTab = modeBtn.dataset.modalMode;
        if (modalMediaTab !== "photos") stopSlideshow();
        if (scope === "proj") openProjectModal(idx, false);
        else openGalleryModal(idx, false);
        playSound();
        return true;
      }
      const slBtn = e.target.closest("[data-slideshow-toggle]");
      if (slBtn) {
        e.stopPropagation();
        if (slideshowTimer) stopSlideshow();
        else startGallerySlideshow(activeGalleryIdx >= 0 ? activeGalleryIdx : 0);
        return true;
      }
      const btn = e.target.closest("[data-modal-scope]");
      if (!btn) return false;
      e.stopPropagation();
      e.preventDefault();
      stopSlideshow();
      const scope = btn.dataset.modalScope;
      const idx = Number(btn.dataset.modalIdx);
      const map = scope === "proj" ? projSlideIdx : galSlideIdx;
      const target = btn.dataset.modalGo !== undefined
        ? Number(btn.dataset.modalGo)
        : (map.get(idx) || 0) + Number(btn.dataset.modalDir || 1);
      stepModalMedia(scope, idx, target);
      playSound();
      return true;
    };

    document.addEventListener("click", async (e) => {
      const rBtn = e.target.closest("[data-react-key]");
      if (rBtn) {
        e.stopPropagation();
        const k = rBtn.dataset.reactKey;
        const cur = likedMap[k] || { count: 0, liked: false };
        cur.liked = !cur.liked;
        cur.count = Math.max(0, (cur.count || 0) + (cur.liked ? 1 : -1));
        likedMap[k] = cur;
        store.set("proflies_likes_v1", JSON.stringify(likedMap));
        rBtn.classList.toggle("is-liked", cur.liked);
        rBtn.innerHTML = `${cur.liked ? "❤️" : "🤍"} <span>${cur.count || (lang === "en" ? "Like" : "ถูกใจ")}</span>`;
        if (cur.liked) {
          playSound();
          toast(ui("item_liked"));
          burst(e.clientX, e.clientY, ["❤️", "👏", "✨"], 8);
        }
        return;
      }
      const sBtn = e.target.closest("[data-share-hash]");
      if (sBtn) {
        e.stopPropagation();
        const full = `${location.href.split("#")[0]}${sBtn.dataset.shareHash}`;
        if (navigator.share) {
          try { await navigator.share({ title: document.title, url: full }); return; } catch (err) { if (err?.name === "AbortError") return; }
        }
        try { await navigator.clipboard.writeText(full); } catch (err) {}
        toast(ui("item_shared_ok"));
        burst(e.clientX, e.clientY, ["🔗", "✨"], 6);
      }
    });

    $("#gallery-slideshow")?.addEventListener("click", () => {
      const visCards = $$("#gallery-grid .gallery-card:not(.is-hidden)");
      const firstIdx = visCards.length ? Number(visCards[0].dataset.galleryIdx) : 0;
      startGallerySlideshow(firstIdx);
    });

    $("#gallery-shuffle")?.addEventListener("click", (e) => {
      let switched = 0;
      (P.projects || []).forEach((p, i) => {
        if (!p.hidden && getMediaList(p).length > 1) {
          updateCardSlide("proj", i, (projSlideIdx.get(i) || 0) + 1, true);
          switched++;
        }
      });
      (P.gallery || []).forEach((g, i) => {
        if (!g.hidden && getMediaList(g).length > 1) {
          updateCardSlide("gal", i, (galSlideIdx.get(i) || 0) + 1, true);
          switched++;
        }
      });
      if (switched) {
        playSound();
        toast(ui("covers_shuffled"));
        burst(e.clientX, e.clientY, ["🔄", "🖼️", "✨", "📷"], 8);
      }
    });

    $("#projects-grid").addEventListener("click", (e) => {
      if (e.target.closest(".ba-range")) return;
      if (handleCardMediaControl(e)) return;
      if (e.target.closest("a")) return;
      const card = e.target.closest("[data-project-idx]");
      if (card) openProjectModal(Number(card.dataset.projectIdx));
    });
    $("#pm-close").addEventListener("click", closeProjectModal);
    $("#project-modal").addEventListener("click", (e) => {
      if (handleModalMediaControl(e)) return;
      if (e.target === $("#project-modal")) closeProjectModal();
    });

    $("#gallery-grid")?.addEventListener("click", (e) => {
      if (e.target.closest(".ba-range")) return;
      if (handleCardMediaControl(e)) return;
      const card = e.target.closest("[data-gallery-idx]");
      if (card) openGalleryModal(Number(card.dataset.galleryIdx));
    });
    $("#gallery-grid")?.addEventListener("keydown", (e) => {
      if (e.target.closest("[data-media-scope], .ba-range")) return;
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest("[data-gallery-idx]");
        if (card) { e.preventDefault(); openGalleryModal(Number(card.dataset.galleryIdx)); }
      }
    });
    $("#gm-close")?.addEventListener("click", closeGalleryModal);
    $("#gallery-modal")?.addEventListener("click", (e) => {
      if (handleModalMediaControl(e)) return;
      if (e.target === $("#gallery-modal")) closeGalleryModal();
    });

    $("#notes-grid")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-note-idx]");
      if (card) openNoteModal(Number(card.dataset.noteIdx));
    });
    $("#nm-close")?.addEventListener("click", closeNoteModal);
    $("#note-modal")?.addEventListener("click", (e) => { if (e.target === $("#note-modal")) closeNoteModal(); });

    $("#copy-email").addEventListener("click", async (e) => {
      const email = P.contact?.email || "";
      try { await navigator.clipboard.writeText(email); } catch (err) {
        const ta = Object.assign(document.createElement("textarea"), { value: email });
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      toast(ui("copied")); burst(e.clientX, e.clientY, ["💌", "❤️", "✨"], 7);
    });
    $("#copy-line")?.addEventListener("click", async (e) => {
      const line = P.contact?.line || "";
      try { await navigator.clipboard.writeText(line); } catch (err) {}
      toast(ui("copied_line")); burst(e.clientX, e.clientY, ["💬", "✨"], 7);
    });
    $("#facts")?.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-copy-val]");
      if (!btn) return;
      const val = btn.dataset.copyVal || "";
      const lbl = btn.dataset.copyLbl || "";
      try { await navigator.clipboard.writeText(val); } catch (err) {
        const ta = Object.assign(document.createElement("textarea"), { value: val });
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      toast((ui("fact_copied") || "Copied {label} ✓").replace("{label}", lbl));
      burst(e.clientX, e.clientY, ["📋", "✨"], 7);
    });
    document.addEventListener("click", (e) => {
      const qb = e.target.closest("[data-quick-tab]");
      if (!qb) return;
      window.dispatchEvent(new CustomEvent("studio:open", {
        detail: { tab: qb.dataset.quickTab || "general", sec: qb.dataset.quickSec || "" },
      }));
    });

    addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!eyeRaf) eyeRaf = requestAnimationFrame(moveEyes); }, { passive: true });
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    addEventListener("hashchange", handleHashDeepLink);
    onScroll();
    addEventListener("beforeprint", () => $$(".reveal").forEach((el) => el.classList.add("is-visible")));
  }

  let deepLinkedHash = "";
  function handleHashDeepLink() {
    const h = String(location.hash || "");
    if (!h || h === deepLinkedHash) return;
    const mp = h.match(/^#project=(\d+)$/);
    if (mp) {
      const idx = Number(mp[1]);
      if (P.projects?.[idx] && !P.projects[idx].hidden) {
        deepLinkedHash = h;
        openProjectModal(idx);
      }
      return;
    }
    const mg = h.match(/^#gallery=(\d+)$/);
    if (mg) {
      const idx = Number(mg[1]);
      if (P.gallery?.[idx] && !P.gallery[idx].hidden) {
        deepLinkedHash = h;
        openGalleryModal(idx);
      }
    }
  }

  /* ---------- public interface (no secrets) ---------- */
  window.ProfileApp = {
    getProfile: () => JSON.parse(JSON.stringify(P)),
    setProfile: (nextObj, opts = {}) => {
      P = Sec.validateProfile(nextObj);
      window.PROFILE = P;
      if (opts.applyPet && (P.defaultPet === "dog" || P.defaultPet === "cat")) {
        pet = P.defaultPet;
      }
      if (opts.applyStyle && (P.defaultStyle === "formal" || P.defaultStyle === "cute")) {
        root.dataset.style = P.defaultStyle;
      }
      renderAll();
    },
    setTempImage: (relPath, dataUrl) => tempImageCache.set(relPath, dataUrl),
    resolveImg,
    openModal,
    closeModal,
    closeTopModal,
    reloadFromStore: (ignoreLocal = false) => loadProfileFromStore(ignoreLocal),
    toast,
    getLang: () => lang,
  };

  /* ---------- init ---------- */
  $("#year").textContent = new Date().getFullYear();
  buildDecor();
  renderAll();
  setupEvents();
  setupScrollSpy();
  setupPawTrail();
  setupTilt();
  Promise.resolve(loadProfileFromStore()).finally(() => {
    requestAnimationFrame(handleHashDeepLink);
  });
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
  }
})();
