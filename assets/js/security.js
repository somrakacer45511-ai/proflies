/* =========================================================
   Security Layer:
   - Strict schema validation & XSS-safe URL/string sanitizers
   - Web Crypto AES-256-GCM + PBKDF2-SHA256 (310,000 iters) Token Vault
   - Brute-force attempt guard with exponential cooldown & auto-wipe
   - EXIF-stripping image processor via <canvas>
   ========================================================= */
(function () {
  "use strict";

  const VAULT_KEY = "proflies_vault_v1";
  const GUARD_KEY = "proflies_vault_guard_v1";
  const DRAFT_KEY = "proflies_draft_v1";
  const AUTH_USERS_KEY = "proflies_auth_users_v1";
  const AUTH_SESSION_KEY = "proflies_auth_session_v1";
  const AUTH_GUARD_KEY = "proflies_site_auth_guard_v1";
  const AUTH_AUDIT_KEY = "proflies_auth_audit_v1";
  const AUTH_IDLE_KEY = "proflies_site_idle_mins_v1";
  const LAST_USER_KEY = "proflies_last_user_v1";
  const USER_RE = /^[a-z0-9._-]{3,32}$/;
  const ALLOWED_ROLES = new Set(["admin", "editor", "viewer"]);
  const PBKDF2_ITERS = 310000;
  const MAX_FAILS_WIPE = 8;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const DATA_IMG_RE = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]{16,950000}$/i;

  function safeUrl(u) {
    const raw = String(u ?? "").trim().replace(/[\u0000-\u001F\u007F]/g, "");
    if (!raw) return "";
    if (/^(https?:\/\/|mailto:|tel:|assets\/|\.\/|\/(?!\/)|#)/i.test(raw)) return raw;
    return "#";
  }

  function safeInputUrl(u) {
    const raw = String(u ?? "").trim().replace(/[\u0000-\u001F\u007F]/g, "");
    if (!raw) return "";
    if (/^(https?:\/\/|mailto:|tel:|assets\/|\.\/|\/(?!\/))/i.test(raw)) return raw;
    return "";
  }

  const IDB_IMG_RE = /^idb:\/\/img\/[a-z0-9._-]{4,120}$/i;

  function safeImgUrl(u) {
    const raw = String(u ?? "").trim().replace(/[\u0000-\u001F\u007F]/g, "");
    if (!raw) return "";
    if (/^(https?:\/\/|assets\/|\.\/|\/(?!\/))/i.test(raw) || DATA_IMG_RE.test(raw) || IDB_IMG_RE.test(raw)) return raw;
    return "";
  }

  function cleanImages(arr, primary) {
    const out = [];
    const push = (x) => {
      const url = safeImgUrl(x);
      if (url && !out.includes(url)) out.push(url);
    };
    if (primary) push(primary);
    if (Array.isArray(arr)) arr.slice(0, 8).forEach(push);
    return out.slice(0, 8);
  }

  const str = (v, max = 300) => String(v ?? "").trim().slice(0, max);

  function bi(v, max = 300) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return { th: str(v.th, max), en: str(v.en, max) };
    }
    const s = str(v, max);
    return { th: s, en: s };
  }

  function biArr(v, maxItems = 20, maxLen = 500) {
    const list = (a) => (Array.isArray(a) ? a.slice(0, maxItems).map((x) => str(x, maxLen)).filter(Boolean) : []);
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return { th: list(v.th), en: list(v.en) };
    }
    const items = list(v);
    return { th: items, en: items };
  }

  function validateProfile(raw) {
    const d = window.DEFAULT_PROFILE || {};
    const src = raw && typeof raw === "object" ? raw : {};
    const clean = {
      schemaVersion: 2,
      initials: str(src.initials ?? d.initials ?? "SD", 12) || "SD",
      name: (() => {
        const rawName = src.name ?? d.name;
        return rawName && typeof rawName === "object" ? bi(rawName, 120) : str(rawName, 120) || "somrakacer45511-ai";
      })(),
      role: bi(src.role ?? d.role, 160),
      tagline: bi(src.tagline ?? d.tagline, 300),
      photo: safeImgUrl(src.photo),
      altPhoto: safeImgUrl(src.altPhoto),
      cvUrl: safeInputUrl(src.cvUrl),
      available: src.available !== false,
      defaultPet: src.defaultPet === "dog" ? "dog" : "cat",
      defaultStyle: src.defaultStyle === "formal" ? "formal" : "cute",
      personal: {
        birthdate: bi(src.personal?.birthdate ?? d.personal?.birthdate, 80),
        age: bi(src.personal?.age ?? d.personal?.age, 40),
        interests: bi(src.personal?.interests ?? d.personal?.interests, 180),
        hobbies: bi(src.personal?.hobbies ?? d.personal?.hobbies, 180),
      },
      facts: Array.isArray(src.facts)
        ? src.facts.slice(0, 8).map((f) => ({
            icon: str(f?.icon || "heart", 24),
            label: bi(f?.label, 80),
            value: bi(f?.value, 160),
            url: safeInputUrl(f?.url),
          })).filter((f) => f.value.th || f.value.en)
        : [],
      contact: {
        email: str(src.contact?.email, 120),
        phone: str(src.contact?.phone, 40),
        line: str(src.contact?.line, 60),
        location: bi(src.contact?.location, 200),
      },
      socials: Array.isArray(src.socials)
        ? src.socials.slice(0, 12).map((s) => ({
            type: str(s?.type || "website", 24).toLowerCase(),
            url: safeInputUrl(s?.url),
          })).filter((s) => s.url)
        : [],
      stats: Array.isArray(src.stats)
        ? src.stats.slice(0, 8).map((s) => ({
            value: str(s?.value, 32),
            label: bi(s?.label, 80),
          })).filter((s) => s.value)
        : [],
      likes: Array.isArray(src.likes)
        ? src.likes.slice(0, 6).map((l) => ({
            emoji: str(l?.emoji || "🐾", 8),
            title: bi(l?.title, 80),
            text: bi(l?.text, 240),
          })).filter((l) => l.title.th || l.title.en)
        : [],
      about: biArr(src.about, 12, 800),
      experience: Array.isArray(src.experience)
        ? src.experience.slice(0, 25).map((x) => ({
            period: bi(x?.period, 80),
            current: Boolean(x?.current),
            title: bi(x?.title, 160),
            org: bi(x?.org, 160),
            points: biArr(x?.points, 12, 320),
            tags: Array.isArray(x?.tags) ? x.tags.slice(0, 16).map((g) => str(g, 40)).filter(Boolean) : [],
          })).filter((x) => x.title.th || x.title.en)
        : [],
      skills: Array.isArray(src.skills)
        ? src.skills.slice(0, 12).map((g) => ({
            group: bi(g?.group, 80),
            items: Array.isArray(g?.items)
              ? g.items.slice(0, 24).map((it) => {
                  const obj = { name: typeof it?.name === "object" ? bi(it.name, 100) : str(it?.name, 100) };
                  if (typeof it?.level === "number" && Number.isFinite(it.level)) {
                    obj.level = Math.max(0, Math.min(100, Math.round(it.level)));
                  }
                  return obj;
                }).filter((it) => (typeof it.name === "object" ? it.name.th || it.name.en : it.name))
              : [],
          })).filter((g) => g.items.length)
        : [],
      projects: Array.isArray(src.projects)
        ? src.projects.slice(0, 30).map((p) => {
            const image = safeImgUrl(p?.image);
            const images = cleanImages(p?.images, image);
            const beforeImage = safeImgUrl(p?.beforeImage);
            const afterImage = safeImgUrl(p?.afterImage);
            const cs = p?.caseStudy && typeof p.caseStudy === "object" ? p.caseStudy : {};
            return {
              emoji: str(p?.emoji || "🐾", 8),
              image: image || images[0] || "",
              images,
              beforeImage,
              afterImage,
              videoUrl: safeInputUrl(p?.videoUrl),
              fit: p?.fit === "contain" || p?.fit === "cover" ? p.fit : "auto",
              featured: Boolean(p?.featured),
              hidden: Boolean(p?.hidden),
              title: bi(p?.title, 160),
              desc: bi(p?.desc, 600),
              year: str(p?.year, 16),
              category: str(p?.category, 40),
              tags: Array.isArray(p?.tags) ? p.tags.slice(0, 12).map((g) => str(g, 40)).filter(Boolean) : [],
              url: safeInputUrl(p?.url),
              repo: safeInputUrl(p?.repo),
              caseStudy: {
                problem: bi(cs.problem, 320),
                solution: bi(cs.solution, 320),
                impact: bi(cs.impact, 320),
              },
            };
          }).filter((p) => p.title.th || p.title.en || p.image || p.beforeImage)
        : [],
      gallery: Array.isArray(src.gallery)
        ? src.gallery.slice(0, 24).map((g) => {
            const image = safeImgUrl(g?.image);
            const images = cleanImages(g?.images, image);
            return {
              image: image || images[0] || "",
              images,
              beforeImage: safeImgUrl(g?.beforeImage),
              afterImage: safeImgUrl(g?.afterImage),
              videoUrl: safeInputUrl(g?.videoUrl),
              fit: g?.fit === "contain" || g?.fit === "cover" ? g.fit : "auto",
              featured: Boolean(g?.featured),
              hidden: Boolean(g?.hidden),
              tag: bi(g?.tag, 50),
              title: bi(g?.title, 140),
              caption: bi(g?.caption, 400),
            };
          }).filter((g) => g.image || g.images.length || g.beforeImage || g.title.th || g.title.en)
        : [],
      posts: Array.isArray(src.posts)
        ? src.posts.slice(0, 30).map((p) => ({
            date: str(p?.date, 24),
            emoji: str(p?.emoji || "💡", 8),
            tag: bi(p?.tag, 50),
            title: bi(p?.title, 160),
            body: bi(p?.body, 1500),
          })).filter((p) => p.title.th || p.title.en)
        : [],
      education: Array.isArray(src.education)
        ? src.education.slice(0, 15).map((e) => ({
            period: bi(e?.period, 60),
            degree: bi(e?.degree, 180),
            school: bi(e?.school, 180),
          })).filter((e) => e.degree.th || e.degree.en)
        : [],
      certifications: Array.isArray(src.certifications)
        ? src.certifications.slice(0, 20).map((c) => ({
            period: bi(c?.period, 60),
            degree: bi(c?.degree, 180),
            school: bi(c?.school, 180),
          })).filter((c) => c.degree.th || c.degree.en)
        : [],
      heroCard: (() => {
        const hc = src.heroCard && typeof src.heroCard === "object" ? src.heroCard : {};
        const validFrame = new Set(["rainbow", "cyber", "gold", "pastel", "minimal"]);
        const validFx = new Set(["default", "pets", "tech", "cyber", "celebrate"]);
        const validPill = new Set(["teal", "amber", "coral", "pink", "sky", "violet"]);
        const out = {
          ribbon: bi(hc.ribbon, 80),
          bubbles: biArr(hc.bubbles, 12, 180),
          frameStyle: validFrame.has(hc.frameStyle) ? hc.frameStyle : "rainbow",
          fxPack: validFx.has(hc.fxPack) ? hc.fxPack : "default",
          showVerified: hc.showVerified !== false,
          showGreetingCount: hc.showGreetingCount !== false,
          nowEmoji: str(hc.nowEmoji || "", 8),
          nowLabel: bi(hc.nowLabel, 120),
          extraLinks: Array.isArray(hc.extraLinks)
            ? hc.extraLinks.slice(0, 4).map((l) => ({
                emoji: str(l?.emoji || "🔗", 8),
                label: bi(l?.label, 48),
                url: safeInputUrl(l?.url),
              })).filter((l) => (l.label.th || l.label.en) && l.url)
            : [],
        };
        if (Array.isArray(hc.badges)) {
          out.badges = hc.badges.slice(0, 6).map((b) => ({
            emoji: str(b?.emoji || "✨", 8),
            text: bi(b?.text, 40),
            color: validPill.has(b?.color) ? b.color : "amber",
          })).filter((b) => b.text.th || b.text.en || b.emoji);
        }
        return out;
      })(),
      customBlocks: Array.isArray(src.customBlocks)
        ? src.customBlocks.slice(0, 12).map((b) => {
            const validType = new Set(["highlight", "announcement", "photo", "link", "quote"]);
            const validAccent = new Set(["coral", "teal", "amber", "pink", "sky"]);
            return {
              id: str(b?.id || "", 32).replace(/[^a-z0-9_-]/gi, ""),
              type: validType.has(b?.type) ? b.type : "highlight",
              accent: validAccent.has(b?.accent) ? b.accent : "coral",
              emoji: str(b?.emoji || "✨", 8),
              badge: bi(b?.badge, 40),
              title: bi(b?.title, 140),
              body: bi(b?.body, 600),
              image: safeImgUrl(b?.image),
              btnText: bi(b?.btnText, 48),
              btnUrl: safeInputUrl(b?.btnUrl),
            };
          }).filter((b) => b.title.th || b.title.en || b.body.th || b.body.en || b.image)
        : [],
      updatedAt: str(src.updatedAt || "", 40),
    };
    return clean;
  }

  /* ---------- Web Crypto Vault ---------- */
  const hasCrypto = () => Boolean(window.crypto && window.crypto.subtle && window.isSecureContext);
  const b64Encode = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
  const b64Decode = (strVal) => Uint8Array.from(atob(strVal), (c) => c.charCodeAt(0));

  async function deriveKey(pin, saltBytes) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: saltBytes, iterations: PBKDF2_ITERS, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  function hasVault() {
    try { return Boolean(localStorage.getItem(VAULT_KEY)); } catch (e) { return false; }
  }

  function getVaultMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(VAULT_KEY) || "null");
      return raw ? raw.meta || {} : null;
    } catch (e) { return null; }
  }

  async function saveEncryptedVault(token, pin, meta) {
    if (!hasCrypto()) throw new Error("CRYPTO_UNAVAILABLE");
    if (!pin || pin.length < 8) throw new Error("PIN_TOO_SHORT");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(pin, salt);
    const enc = new TextEncoder();
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(token));
    const payload = {
      v: 1,
      alg: "PBKDF2-SHA256+AES-256-GCM",
      iters: PBKDF2_ITERS,
      salt: b64Encode(salt),
      iv: b64Encode(iv),
      ct: b64Encode(ct),
      meta: {
        login: str(meta?.login, 60),
        avatarUrl: safeInputUrl(meta?.avatarUrl),
        createdAt: meta?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };
    localStorage.setItem(VAULT_KEY, JSON.stringify(payload));
    resetGuard();
    return payload.meta;
  }

  function getGuardStatus() {
    try {
      const g = JSON.parse(localStorage.getItem(GUARD_KEY) || "null") || { fails: 0, lockUntil: 0 };
      const now = Date.now();
      return { fails: g.fails || 0, lockUntil: g.lockUntil || 0, lockedMs: Math.max(0, (g.lockUntil || 0) - now) };
    } catch (e) { return { fails: 0, lockUntil: 0, lockedMs: 0 }; }
  }

  function resetGuard() {
    try { localStorage.removeItem(GUARD_KEY); } catch (e) {}
  }

  function recordFailure() {
    const g = getGuardStatus();
    const fails = g.fails + 1;
    let lockMs = 0;
    if (fails >= MAX_FAILS_WIPE) {
      wipeVault();
      resetGuard();
      return { wiped: true, fails, lockedMs: 0 };
    }
    if (fails >= 5) lockMs = 120000;
    else if (fails >= 3) lockMs = 30000;
    const lockUntil = lockMs ? Date.now() + lockMs : 0;
    try { localStorage.setItem(GUARD_KEY, JSON.stringify({ fails, lockUntil })); } catch (e) {}
    return { wiped: false, fails, lockedMs: lockMs };
  }

  async function unlockEncryptedVault(pin) {
    if (!hasCrypto()) throw new Error("CRYPTO_UNAVAILABLE");
    const guard = getGuardStatus();
    if (guard.lockedMs > 0) {
      const err = new Error("LOCKED_OUT");
      err.lockedMs = guard.lockedMs;
      throw err;
    }
    const raw = localStorage.getItem(VAULT_KEY);
    if (!raw) throw new Error("NO_VAULT");
    const payload = JSON.parse(raw);
    const salt = b64Decode(payload.salt);
    const iv = b64Decode(payload.iv);
    const ct = b64Decode(payload.ct);
    const key = await deriveKey(pin, salt);
    try {
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      resetGuard();
      return { token: new TextDecoder().decode(pt), meta: payload.meta || {} };
    } catch (e) {
      const res = recordFailure();
      const err = new Error(res.wiped ? "VAULT_WIPED" : "BAD_PIN");
      err.failInfo = res;
      throw err;
    }
  }

  function wipeVault() {
    try {
      localStorage.removeItem(VAULT_KEY);
      localStorage.removeItem(GUARD_KEY);
    } catch (e) {}
  }

  function pinStrength(pin) {
    const s = String(pin || "");
    let score = 0;
    if (s.length >= 8) score++;
    if (s.length >= 12) score++;
    if (/[a-z]/.test(s) && /[A-Z]/.test(s)) score++;
    if (/\d/.test(s)) score++;
    if (/[^a-zA-Z0-9]/.test(s)) score++;
    if (s.length < 8) return { level: 0, label: { th: "สั้นเกินไป (อย่างน้อย 8 ตัว)", en: "Too short (min 8 chars)" } };
    if (score <= 2) return { level: 1, label: { th: "พอใช้ได้", en: "Fair" } };
    if (score <= 3) return { level: 2, label: { th: "ปลอดภัยดี", en: "Good" } };
    return { level: 3, label: { th: "แข็งแกร่งมาก", en: "Strong" } };
  }

  const LOCAL_KEY = "proflies_local_profile_v1";
  const LOCAL_FLAG_KEY = "proflies_site_override_flag_v1";
  const IDB_NAME = "proflies_site_db_v1";
  const MAX_MEDIA_BYTES = 100 * 1024 * 1024; // 100 MB

  const mediaUrlMap = new Map();
  const mediaSizeMap = new Map();
  let cachedMediaCount = 0;
  let cachedMediaBytes = 0;
  let localOverrideActive = false;
  let dbPromise = null;
  let initPromise = null;

  function recomputeMediaStats() {
    cachedMediaCount = mediaSizeMap.size;
    let total = 0;
    for (const sz of mediaSizeMap.values()) total += sz || 0;
    cachedMediaBytes = total;
  }

  function dataUrlToBlob(dataUrl) {
    const m = /^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/i.exec(String(dataUrl || ""));
    if (!m) return null;
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: m[1] });
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }

  function openSiteDb() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
          if (!db.objectStoreNames.contains("media")) db.createObjectStore("media", { keyPath: "id" });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch (e) { resolve(null); }
    });
    return dbPromise;
  }

  function idbReq(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IDB_ERROR"));
    });
  }

  async function initSiteStorage() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const db = await openSiteDb();
      if (!db) {
        localOverrideActive = Boolean(loadLocalProfile());
        return getMediaStats();
      }
      try {
        const txM = db.transaction("media", "readonly");
        const allMedia = await idbReq(txM.objectStore("media").getAll());
        for (const rec of allMedia || []) {
          if (rec && rec.id && rec.blob) {
            if (!mediaUrlMap.has(rec.id)) {
              mediaUrlMap.set(rec.id, URL.createObjectURL(rec.blob));
            }
            mediaSizeMap.set(rec.id, rec.bytes || rec.blob.size || 0);
          }
        }
        recomputeMediaStats();

        const txK = db.transaction("kv", "readonly");
        const kvStore = txK.objectStore("kv");
        let savedProf = await idbReq(kvStore.get("profile"));
        const idbUsers = await idbReq(kvStore.get("auth_users"));
        const idbAudit = await idbReq(kvStore.get("auth_audit"));
        if (!savedProf) {
          const legacy = loadLocalProfile();
          if (legacy) {
            savedProf = legacy;
            try {
              const txW = db.transaction("kv", "readwrite");
              await idbReq(txW.objectStore("kv").put(legacy, "profile"));
            } catch (e) {}
          }
        }
        if (Array.isArray(idbUsers) && idbUsers.length) {
          try {
            if (!localStorage.getItem(AUTH_USERS_KEY)) localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(idbUsers));
          } catch (e) {}
        }
        if (Array.isArray(idbAudit) && idbAudit.length) {
          try {
            if (!localStorage.getItem(AUTH_AUDIT_KEY)) localStorage.setItem(AUTH_AUDIT_KEY, JSON.stringify(idbAudit));
          } catch (e) {}
        }
        localOverrideActive = Boolean(savedProf);
        try {
          if (localOverrideActive) localStorage.setItem(LOCAL_FLAG_KEY, "1");
          else localStorage.removeItem(LOCAL_FLAG_KEY);
        } catch (e) {}
      } catch (e) {
        localOverrideActive = Boolean(loadLocalProfile());
      }
      return getMediaStats();
    })();
    return initPromise;
  }

  function getMediaStats() {
    return {
      count: cachedMediaCount,
      bytes: cachedMediaBytes,
      maxBytes: MAX_MEDIA_BYTES,
      idbReady: typeof indexedDB !== "undefined",
    };
  }

  function resolveImgUrl(u) {
    const raw = String(u ?? "").trim().replace(/[\u0000-\u001F\u007F]/g, "");
    if (!raw) return "";
    if (IDB_IMG_RE.test(raw)) return mediaUrlMap.get(raw) || "";
    return safeImgUrl(raw);
  }

  async function saveMediaBlob(blob, prefix = "img", meta = {}) {
    await initSiteStorage();
    const size = blob?.size || 0;
    if (cachedMediaBytes + size > MAX_MEDIA_BYTES) throw new Error("MEDIA_QUOTA_EXCEEDED");

    const ext = (blob.type || "").includes("png") ? "png" : ((blob.type || "").includes("jpeg") ? "jpg" : "webp");
    const safePrefix = String(prefix || "img").replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "img";
    const id = `idb://img/${safePrefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}.${ext}`;

    const db = await openSiteDb();
    if (!db) {
      const dataUrl = await blobToDataUrl(blob);
      return { url: dataUrl, bytes: size, totalBytes: size, count: 1, storage: "dataurl" };
    }
    try {
      const rec = { id, blob, mime: blob.type || "image/webp", bytes: size, width: meta.width || 0, height: meta.height || 0, createdAt: Date.now() };
      const tx = db.transaction("media", "readwrite");
      await idbReq(tx.objectStore("media").put(rec));
      mediaUrlMap.set(id, URL.createObjectURL(blob));
      mediaSizeMap.set(id, size);
      recomputeMediaStats();
      return { url: id, bytes: size, totalBytes: cachedMediaBytes, count: cachedMediaCount, storage: "idb" };
    } catch (e) {
      if (e?.name === "QuotaExceededError") throw new Error("MEDIA_QUOTA_EXCEEDED");
      const dataUrl = await blobToDataUrl(blob);
      return { url: dataUrl, bytes: size, totalBytes: size, count: 1, storage: "dataurl" };
    }
  }

  function collectMediaRefs(profObj) {
    const refs = new Set();
    const add = (s) => { const v = String(s || "").trim(); if (IDB_IMG_RE.test(v)) refs.add(v); };
    if (!profObj || typeof profObj !== "object") return refs;
    add(profObj.photo);
    add(profObj.altPhoto);
    (profObj.projects || []).forEach((p) => { add(p?.image); add(p?.beforeImage); add(p?.afterImage); (p?.images || []).forEach(add); });
    (profObj.gallery || []).forEach((g) => { add(g?.image); add(g?.beforeImage); add(g?.afterImage); (g?.images || []).forEach(add); });
    (profObj.customBlocks || []).forEach((b) => { add(b?.image); });
    return refs;
  }

  async function listMediaAssets(profObj = null) {
    await initSiteStorage();
    const refs = profObj ? collectMediaRefs(profObj) : new Set();
    const db = await openSiteDb();
    if (!db) return [];
    try {
      const tx = db.transaction("media", "readonly");
      const all = await idbReq(tx.objectStore("media").getAll());
      return (all || [])
        .filter((rec) => rec && rec.id && rec.blob)
        .map((rec) => {
          if (!mediaUrlMap.has(rec.id)) mediaUrlMap.set(rec.id, URL.createObjectURL(rec.blob));
          mediaSizeMap.set(rec.id, rec.bytes || rec.blob.size || 0);
          return {
            id: rec.id,
            url: mediaUrlMap.get(rec.id) || "",
            bytes: rec.bytes || rec.blob.size || 0,
            width: rec.width || 0,
            height: rec.height || 0,
            mime: rec.mime || rec.blob.type || "image/webp",
            createdAt: rec.createdAt || 0,
            used: refs.has(rec.id),
          };
        })
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch (e) {
      return [];
    }
  }

  async function deleteMediaAsset(id) {
    const key = String(id || "").trim();
    if (!IDB_IMG_RE.test(key)) return false;
    const db = await openSiteDb();
    if (!db) return false;
    try {
      const tx = db.transaction("media", "readwrite");
      await idbReq(tx.objectStore("media").delete(key));
      const objUrl = mediaUrlMap.get(key);
      if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) {} }
      mediaUrlMap.delete(key);
      mediaSizeMap.delete(key);
      recomputeMediaStats();
      return true;
    } catch (e) {
      return false;
    }
  }

  async function gcUnusedMedia(profObj) {
    const db = await openSiteDb();
    if (!db) return;
    const refs = collectMediaRefs(profObj);
    const stale = Array.from(mediaSizeMap.keys()).filter((k) => !refs.has(k));
    if (!stale.length) return;
    try {
      const tx = db.transaction("media", "readwrite");
      const st = tx.objectStore("media");
      for (const id of stale) {
        st.delete(id);
        const objUrl = mediaUrlMap.get(id);
        if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) {} }
        mediaUrlMap.delete(id);
        mediaSizeMap.delete(id);
      }
      await new Promise((res) => { tx.oncomplete = res; tx.onerror = res; });
      recomputeMediaStats();
    } catch (e) {}
  }

  async function getMediaDataUrl(idOrUrl) {
    if (!IDB_IMG_RE.test(String(idOrUrl || ""))) return String(idOrUrl || "");
    const db = await openSiteDb();
    if (!db) return "";
    try {
      const tx = db.transaction("media", "readonly");
      const rec = await idbReq(tx.objectStore("media").get(idOrUrl));
      return rec?.blob ? await blobToDataUrl(rec.blob) : "";
    } catch (e) { return ""; }
  }

  async function hydrateMediaForExport(profObj) {
    const clone = validateProfile(profObj);
    const cache = new Map();
    const conv = async (u) => {
      if (!IDB_IMG_RE.test(String(u || ""))) return u;
      if (!cache.has(u)) cache.set(u, await getMediaDataUrl(u));
      return cache.get(u) || "";
    };
    clone.photo = await conv(clone.photo);
    clone.altPhoto = await conv(clone.altPhoto);
    for (const p of clone.projects || []) {
      p.image = await conv(p.image);
      p.beforeImage = await conv(p.beforeImage);
      p.afterImage = await conv(p.afterImage);
      p.images = (await Promise.all((p.images || []).map(conv))).filter(Boolean);
    }
    for (const g of clone.gallery || []) {
      g.image = await conv(g.image);
      g.beforeImage = await conv(g.beforeImage);
      g.afterImage = await conv(g.afterImage);
      g.images = (await Promise.all((g.images || []).map(conv))).filter(Boolean);
    }
    for (const b of clone.customBlocks || []) {
      b.image = await conv(b.image);
    }
    return clone;
  }

  async function ingestImportedMedia(profObj) {
    const clone = validateProfile(profObj);
    const cache = new Map();
    const conv = async (u, prefix) => {
      if (!/^data:image\//i.test(String(u || ""))) return u;
      if (cache.has(u)) return cache.get(u);
      const blob = dataUrlToBlob(u);
      if (!blob) return u;
      try {
        const saved = await saveMediaBlob(blob, prefix);
        cache.set(u, saved.url);
        return saved.url;
      } catch (e) { return u; }
    };
    clone.photo = await conv(clone.photo, "avatar");
    clone.altPhoto = await conv(clone.altPhoto, "alt-avatar");
    for (let i = 0; i < (clone.projects || []).length; i++) {
      const p = clone.projects[i];
      p.image = await conv(p.image, `project-${i + 1}`);
      p.beforeImage = await conv(p.beforeImage, `project-${i + 1}-before`);
      p.afterImage = await conv(p.afterImage, `project-${i + 1}-after`);
      p.images = await Promise.all((p.images || []).map((u) => conv(u, `project-${i + 1}`)));
    }
    for (let i = 0; i < (clone.gallery || []).length; i++) {
      const g = clone.gallery[i];
      g.image = await conv(g.image, `gallery-${i + 1}`);
      g.beforeImage = await conv(g.beforeImage, `gallery-${i + 1}-before`);
      g.afterImage = await conv(g.afterImage, `gallery-${i + 1}-after`);
      g.images = await Promise.all((g.images || []).map((u) => conv(u, `gallery-${i + 1}`)));
    }
    for (let i = 0; i < (clone.customBlocks || []).length; i++) {
      const b = clone.customBlocks[i];
      b.image = await conv(b.image, `widget-${i + 1}`);
    }
    return clone;
  }

  /* ---------- Draft & Local Override Storage ---------- */
  function saveDraft(profileObj) {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(profileObj)); } catch (e) {}
  }
  function loadDraft() {
    try {
      const s = sessionStorage.getItem(DRAFT_KEY);
      return s ? validateProfile(JSON.parse(s)) : null;
    } catch (e) { return null; }
  }
  function clearDraft() {
    try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {}
  }
  function hasLocalProfile() {
    if (localOverrideActive) return true;
    try {
      return Boolean(localStorage.getItem(LOCAL_FLAG_KEY) || localStorage.getItem(LOCAL_KEY));
    } catch (e) { return false; }
  }
  function saveLocalProfile(profileObj) {
    try {
      const clean = validateProfile(profileObj);
      const json = JSON.stringify(clean);
      localStorage.setItem(LOCAL_KEY, json);
      localStorage.setItem(LOCAL_FLAG_KEY, "1");
      localOverrideActive = true;
      return { ok: true, bytes: json.length };
    } catch (e) {
      return { ok: false, error: "STORAGE_FULL" };
    }
  }
  function loadLocalProfile() {
    try {
      const s = localStorage.getItem(LOCAL_KEY);
      return s ? validateProfile(JSON.parse(s)) : null;
    } catch (e) { return null; }
  }
  function clearLocalProfile() {
    try {
      localStorage.removeItem(LOCAL_KEY);
      localStorage.removeItem(LOCAL_FLAG_KEY);
    } catch (e) {}
    localOverrideActive = false;
  }

  async function saveSiteProfile(profileObj) {
    await initSiteStorage();
    const clean = validateProfile(profileObj);
    const db = await openSiteDb();
    if (!db) {
      const res = saveLocalProfile(clean);
      if (!res.ok) return res;
      return { ok: true, idb: false, stats: getMediaStats() };
    }
    try {
      const tx = db.transaction("kv", "readwrite");
      await idbReq(tx.objectStore("kv").put(clean, "profile"));
      localOverrideActive = true;
      try {
        localStorage.setItem(LOCAL_FLAG_KEY, "1");
        const compactJson = JSON.stringify(clean);
        if (compactJson.length <= 1500000) localStorage.setItem(LOCAL_KEY, compactJson);
        else localStorage.removeItem(LOCAL_KEY);
      } catch (e) {}
      await gcUnusedMedia(clean);
      return { ok: true, idb: true, stats: getMediaStats() };
    } catch (e) {
      return saveLocalProfile(clean);
    }
  }

  async function loadSiteProfile() {
    await initSiteStorage();
    const db = await openSiteDb();
    if (db) {
      try {
        const tx = db.transaction("kv", "readonly");
        const rec = await idbReq(tx.objectStore("kv").get("profile"));
        if (rec) {
          localOverrideActive = true;
          return validateProfile(rec);
        }
      } catch (e) {}
    }
    const legacy = loadLocalProfile();
    if (legacy) localOverrideActive = true;
    return legacy;
  }

  async function clearSiteProfile() {
    clearLocalProfile();
    const db = await openSiteDb();
    if (db) {
      try {
        const tx = db.transaction(["kv", "media"], "readwrite");
        tx.objectStore("kv").delete("profile");
        tx.objectStore("media").clear();
        await new Promise((res) => { tx.oncomplete = res; tx.onerror = res; });
      } catch (e) {}
    }
    for (const objUrl of mediaUrlMap.values()) {
      try { URL.revokeObjectURL(objUrl); } catch (e) {}
    }
    mediaUrlMap.clear();
    mediaSizeMap.clear();
    recomputeMediaStats();
  }

  /* ---------- EXIF-Stripping Image Processor ---------- */
  async function processImageFile(file, maxDim = 1000) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!file || !allowed.includes(file.type)) throw new Error("UNSUPPORTED_TYPE");
    if (file.size > 20 * 1024 * 1024) throw new Error("FILE_TOO_LARGE");

    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = url;
      });
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      let w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
      let h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      let mime = "image/webp";
      let ext = "webp";
      let dataUrl = "";
      let base64 = "";

      for (const q of [0.86, 0.74, 0.62]) {
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        mime = "image/webp";
        ext = "webp";
        dataUrl = canvas.toDataURL(mime, q);
        if (!dataUrl.startsWith("data:image/webp")) {
          mime = "image/jpeg";
          ext = "jpg";
          dataUrl = canvas.toDataURL(mime, q);
        }
        base64 = dataUrl.split(",")[1] || "";
        if (base64.length <= 920000) break;
        w = Math.max(320, Math.round(w * 0.78));
        h = Math.max(320, Math.round(h * 0.78));
      }
      if (!DATA_IMG_RE.test(dataUrl)) throw new Error("FILE_TOO_LARGE");
      const blob = dataUrlToBlob(dataUrl);
      return { blob, base64, dataUrl, ext, mime, width: w, height: h, approxBytes: blob ? blob.size : Math.round((base64.length * 3) / 4) };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /* ---------- Web Crypto Operator Auth, RBAC & Audit Log ---------- */
  const DUMMY_AUTH_SALT = new Uint8Array([17, 94, 42, 181, 63, 19, 128, 77, 205, 11, 84, 152, 31, 219, 99, 6]);
  const sessionListeners = new Set();
  let idleTimerId = null;
  let lastTouchTs = 0;

  const normalizeUsername = (u) => String(u ?? "").trim().toLowerCase();

  function timingSafeEqual(a, b) {
    if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  async function derivePasswordBits(password, saltBytes, iters = PBKDF2_ITERS) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey("raw", enc.encode(String(password ?? "")), "PBKDF2", false, ["deriveBits"]);
    const buf = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: saltBytes, iterations: iters, hash: "SHA-256" },
      baseKey,
      256
    );
    return new Uint8Array(buf);
  }

  async function mirrorKv(key, value) {
    const db = await openSiteDb();
    if (!db) return;
    try {
      const tx = db.transaction("kv", "readwrite");
      if (value === null) await idbReq(tx.objectStore("kv").delete(key));
      else await idbReq(tx.objectStore("kv").put(value, key));
    } catch (e) {}
  }

  function sanitizeUserRec(u) {
    const username = normalizeUsername(u?.username);
    if (!USER_RE.test(username) || !u?.salt || !u?.hash) return null;
    const role = ALLOWED_ROLES.has(u.role) ? u.role : "editor";
    return {
      username,
      displayName: str(u.displayName || username, 48) || username,
      role,
      kdf: "PBKDF2-SHA256",
      iters: Number(u.iters) >= 100000 ? Number(u.iters) : PBKDF2_ITERS,
      salt: String(u.salt),
      hash: String(u.hash),
      createdAt: str(u.createdAt || new Date().toISOString(), 40),
      updatedAt: str(u.updatedAt || new Date().toISOString(), 40),
      lastLoginAt: str(u.lastLoginAt || "", 40),
    };
  }

  function readAuthUsers() {
    try {
      const raw = JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw.map(sanitizeUserRec).filter(Boolean);
    } catch (e) { return []; }
  }

  async function writeAuthUsers(users) {
    const clean = (Array.isArray(users) ? users : []).map(sanitizeUserRec).filter(Boolean);
    try { localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(clean)); } catch (e) {}
    await mirrorKv("auth_users", clean);
    return clean;
  }

  function getAuthAuditLog() {
    try {
      const list = JSON.parse(localStorage.getItem(AUTH_AUDIT_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  async function appendAuthAudit(type, detail = "", user = "") {
    const entry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toISOString(),
      type: str(type, 32),
      user: str(normalizeUsername(user), 32),
      detail: str(detail, 140),
    };
    const next = [entry, ...getAuthAuditLog()].slice(0, 40);
    try { localStorage.setItem(AUTH_AUDIT_KEY, JSON.stringify(next)); } catch (e) {}
    await mirrorKv("auth_audit", next);
    return next;
  }

  function getSiteIdleMinutes() {
    try {
      const n = parseInt(localStorage.getItem(AUTH_IDLE_KEY) || "15", 10);
      return Number.isFinite(n) ? Math.max(5, Math.min(120, n)) : 15;
    } catch (e) { return 15; }
  }

  function setSiteIdleMinutes(mins) {
    const n = Math.max(5, Math.min(120, parseInt(mins, 10) || 15));
    try { localStorage.setItem(AUTH_IDLE_KEY, String(n)); } catch (e) {}
    return n;
  }

  function getLastSiteUser() {
    try { return normalizeUsername(localStorage.getItem(LAST_USER_KEY) || ""); } catch (e) { return ""; }
  }

  function setLastSiteUser(username) {
    try {
      const clean = normalizeUsername(username);
      if (clean && USER_RE.test(clean)) localStorage.setItem(LAST_USER_KEY, clean);
      else localStorage.removeItem(LAST_USER_KEY);
    } catch (e) {}
  }

  function getSiteGuardStatus() {
    try {
      const g = JSON.parse(localStorage.getItem(AUTH_GUARD_KEY) || "null") || { fails: 0, lockUntil: 0 };
      const now = Date.now();
      return { fails: g.fails || 0, lockUntil: g.lockUntil || 0, lockedMs: Math.max(0, (g.lockUntil || 0) - now) };
    } catch (e) { return { fails: 0, lockUntil: 0, lockedMs: 0 }; }
  }

  function resetSiteGuard() {
    try { localStorage.removeItem(AUTH_GUARD_KEY); } catch (e) {}
  }

  function recordSiteFailure() {
    const g = getSiteGuardStatus();
    const fails = g.fails + 1;
    let lockMs = 0;
    if (fails >= 5) lockMs = 120000;
    else if (fails >= 3) lockMs = 30000;
    const lockUntil = lockMs ? Date.now() + lockMs : 0;
    try { localStorage.setItem(AUTH_GUARD_KEY, JSON.stringify({ fails, lockUntil })); } catch (e) {}
    return { fails, lockedMs: lockMs };
  }

  function notifySiteSession(ev) {
    sessionListeners.forEach((fn) => {
      try { fn(ev); } catch (e) {}
    });
  }

  function onSiteSessionChange(fn) {
    if (typeof fn === "function") sessionListeners.add(fn);
    return () => sessionListeners.delete(fn);
  }

  function startIdleWatcher() {
    if (idleTimerId) clearInterval(idleTimerId);
    idleTimerId = setInterval(() => {
      getSiteSession();
    }, 15000);
  }

  function stopIdleWatcher() {
    if (idleTimerId) {
      clearInterval(idleTimerId);
      idleTimerId = null;
    }
  }

  function createSiteSession(user) {
    const rand = hasCrypto() ? b64Encode(crypto.getRandomValues(new Uint8Array(18))) : String(Date.now());
    const now = Date.now();
    const sess = {
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      token: rand,
      issuedAt: now,
      lastActive: now,
    };
    try { sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sess)); } catch (e) {}
    startIdleWatcher();
    notifySiteSession({ type: "unlocked", reason: "login", session: { username: sess.username, displayName: sess.displayName, role: sess.role, issuedAt: sess.issuedAt } });
    return { username: sess.username, displayName: sess.displayName, role: sess.role, issuedAt: sess.issuedAt };
  }

  function getSiteSession() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || "null");
      if (!raw || !raw.username) return null;
      const idleMs = getSiteIdleMinutes() * 60000;
      if (Date.now() - (raw.lastActive || raw.issuedAt || 0) > idleMs) {
        logoutSiteUser("idle");
        return null;
      }
      const userExists = readAuthUsers().some((u) => u.username === raw.username);
      if (!userExists) {
        logoutSiteUser("revoked");
        return null;
      }
      return {
        username: raw.username,
        displayName: raw.displayName || raw.username,
        role: ALLOWED_ROLES.has(raw.role) ? raw.role : "editor",
        issuedAt: raw.issuedAt || Date.now(),
        lastActive: raw.lastActive || Date.now(),
      };
    } catch (e) { return null; }
  }

  function isSiteAuthed() {
    return Boolean(getSiteSession());
  }

  function touchSiteActivity() {
    const now = Date.now();
    if (now - lastTouchTs < 1500) return;
    lastTouchTs = now;
    try {
      const raw = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || "null");
      if (!raw || !raw.username) return;
      raw.lastActive = now;
      sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(raw));
    } catch (e) {}
  }

  function logoutSiteUser(reason = "manual") {
    let prevUser = "";
    try {
      const raw = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || "null");
      prevUser = raw?.username || "";
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch (e) {}
    stopIdleWatcher();
    if (prevUser) appendAuthAudit("SESSION_LOCKED", `Reason: ${reason}`, prevUser);
    notifySiteSession({ type: "locked", reason });
  }

  function hasSiteUsers() {
    return readAuthUsers().length > 0;
  }

  function listSiteUsers() {
    return readAuthUsers().map((u) => ({
      username: u.username,
      displayName: u.displayName,
      role: u.role,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    }));
  }

  async function registerFirstAdmin(username, password, displayName = "") {
    if (!hasCrypto()) throw new Error("CRYPTO_UNAVAILABLE");
    if (hasSiteUsers()) throw new Error("ADMIN_ALREADY_EXISTS");
    const uname = normalizeUsername(username);
    if (!USER_RE.test(uname)) throw new Error("INVALID_USERNAME");
    const pwd = String(password ?? "");
    if (pwd.length < 8) throw new Error("PASSWORD_TOO_SHORT");

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const derived = await derivePasswordBits(pwd, salt, PBKDF2_ITERS);
    const now = new Date().toISOString();
    const rec = {
      username: uname,
      displayName: str(displayName || uname, 48) || uname,
      role: "admin",
      kdf: "PBKDF2-SHA256",
      iters: PBKDF2_ITERS,
      salt: b64Encode(salt),
      hash: b64Encode(derived),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };
    await writeAuthUsers([rec]);
    resetSiteGuard();
    setLastSiteUser(uname);
    await appendAuthAudit("ACCOUNT_CREATED", "Initialized primary Admin account", uname);
    const session = createSiteSession(rec);
    return { user: { username: rec.username, displayName: rec.displayName, role: rec.role }, session };
  }

  async function loginSiteUser(username, password, opts = {}) {
    if (!hasCrypto()) throw new Error("CRYPTO_UNAVAILABLE");
    const guard = getSiteGuardStatus();
    if (guard.lockedMs > 0) {
      const err = new Error("LOCKED_OUT");
      err.lockedMs = guard.lockedMs;
      throw err;
    }
    const uname = normalizeUsername(username);
    if (!USER_RE.test(uname)) throw new Error("INVALID_USERNAME");
    const pwd = String(password ?? "");
    if (!pwd) throw new Error("PASSWORD_REQUIRED");

    const users = readAuthUsers();
    const idx = users.findIndex((u) => u.username === uname);
    const target = idx >= 0 ? users[idx] : null;
    const salt = target ? b64Decode(target.salt) : DUMMY_AUTH_SALT;
    const iters = target ? target.iters : PBKDF2_ITERS;
    const derived = await derivePasswordBits(pwd, salt, iters);
    const expected = target ? b64Decode(target.hash) : new Uint8Array(32);

    if (!target || !timingSafeEqual(derived, expected)) {
      const fail = recordSiteFailure();
      await appendAuthAudit(fail.lockedMs > 0 ? "LOCKOUT_TRIGGERED" : "LOGIN_FAILED", `Attempt ${fail.fails}`, uname);
      const err = new Error(fail.lockedMs > 0 ? "LOCKED_OUT" : "BAD_AUTH_CREDENTIALS");
      err.failInfo = fail;
      err.lockedMs = fail.lockedMs;
      throw err;
    }

    const now = new Date().toISOString();
    users[idx] = { ...target, lastLoginAt: now };
    await writeAuthUsers(users);
    resetSiteGuard();
    if (opts.rememberUser !== false) setLastSiteUser(uname);
    else setLastSiteUser("");
    await appendAuthAudit("LOGIN_SUCCESS", `Signed in as ${target.role.toUpperCase()}`, uname);
    return createSiteSession(users[idx]);
  }

  async function createSiteUser({ username, password, displayName = "", role = "editor" }) {
    if (!hasCrypto()) throw new Error("CRYPTO_UNAVAILABLE");
    const sess = getSiteSession();
    if (!sess || sess.role !== "admin") throw new Error("FORBIDDEN_ROLE");
    const uname = normalizeUsername(username);
    if (!USER_RE.test(uname)) throw new Error("INVALID_USERNAME");
    const pwd = String(password ?? "");
    if (pwd.length < 8) throw new Error("PASSWORD_TOO_SHORT");
    const cleanRole = ALLOWED_ROLES.has(role) ? role : "editor";

    const users = readAuthUsers();
    if (users.some((u) => u.username === uname)) throw new Error("USER_EXISTS");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const derived = await derivePasswordBits(pwd, salt, PBKDF2_ITERS);
    const now = new Date().toISOString();
    users.push({
      username: uname,
      displayName: str(displayName || uname, 48) || uname,
      role: cleanRole,
      kdf: "PBKDF2-SHA256",
      iters: PBKDF2_ITERS,
      salt: b64Encode(salt),
      hash: b64Encode(derived),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: "",
    });
    await writeAuthUsers(users);
    await appendAuthAudit("USER_ADDED", `Created ${uname} (${cleanRole})`, sess.username);
    return listSiteUsers();
  }

  async function updateSiteUserRole(username, role) {
    const sess = getSiteSession();
    if (!sess || sess.role !== "admin") throw new Error("FORBIDDEN_ROLE");
    const uname = normalizeUsername(username);
    const cleanRole = ALLOWED_ROLES.has(role) ? role : "editor";
    const users = readAuthUsers();
    const idx = users.findIndex((u) => u.username === uname);
    if (idx < 0) throw new Error("USER_NOT_FOUND");
    if (users[idx].role === "admin" && cleanRole !== "admin") {
      const admins = users.filter((u) => u.role === "admin").length;
      if (admins <= 1) throw new Error("LAST_ADMIN_REQUIRED");
    }
    users[idx] = { ...users[idx], role: cleanRole, updatedAt: new Date().toISOString() };
    await writeAuthUsers(users);
    if (sess.username === uname) createSiteSession(users[idx]);
    await appendAuthAudit("ROLE_UPDATED", `${uname} -> ${cleanRole}`, sess.username);
    return listSiteUsers();
  }

  async function deleteSiteUser(username) {
    const sess = getSiteSession();
    if (!sess || sess.role !== "admin") throw new Error("FORBIDDEN_ROLE");
    const uname = normalizeUsername(username);
    if (uname === sess.username) throw new Error("CANNOT_DELETE_ACTIVE_USER");
    const users = readAuthUsers();
    const target = users.find((u) => u.username === uname);
    if (!target) throw new Error("USER_NOT_FOUND");
    if (target.role === "admin" && users.filter((u) => u.role === "admin").length <= 1) {
      throw new Error("LAST_ADMIN_REQUIRED");
    }
    const next = users.filter((u) => u.username !== uname);
    await writeAuthUsers(next);
    await appendAuthAudit("USER_REMOVED", `Deleted ${uname}`, sess.username);
    return listSiteUsers();
  }

  async function changeSitePassword(currentPassword, newPassword) {
    if (!hasCrypto()) throw new Error("CRYPTO_UNAVAILABLE");
    const sess = getSiteSession();
    if (!sess) throw new Error("NOT_AUTHENTICATED");
    const users = readAuthUsers();
    const idx = users.findIndex((u) => u.username === sess.username);
    if (idx < 0) throw new Error("USER_NOT_FOUND");
    const target = users[idx];
    const oldDerived = await derivePasswordBits(String(currentPassword ?? ""), b64Decode(target.salt), target.iters);
    if (!timingSafeEqual(oldDerived, b64Decode(target.hash))) {
      await appendAuthAudit("LOGIN_FAILED", "Password change verification failed", sess.username);
      throw new Error("BAD_AUTH_CREDENTIALS");
    }
    const nextPwd = String(newPassword ?? "");
    if (nextPwd.length < 8) throw new Error("PASSWORD_TOO_SHORT");

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const derived = await derivePasswordBits(nextPwd, salt, PBKDF2_ITERS);
    users[idx] = {
      ...target,
      salt: b64Encode(salt),
      hash: b64Encode(derived),
      iters: PBKDF2_ITERS,
      updatedAt: new Date().toISOString(),
    };
    await writeAuthUsers(users);
    await appendAuthAudit("PASSWORD_CHANGED", "Password updated cleanly", sess.username);
    return true;
  }

  async function resetSiteAuthVault() {
    try {
      localStorage.removeItem(AUTH_USERS_KEY);
      localStorage.removeItem(AUTH_GUARD_KEY);
      localStorage.removeItem(AUTH_AUDIT_KEY);
      localStorage.removeItem(LAST_USER_KEY);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch (e) {}
    wipeVault();
    await mirrorKv("auth_users", null);
    await mirrorKv("auth_audit", null);
    stopIdleWatcher();
    notifySiteSession({ type: "locked", reason: "reset" });
  }

  if (typeof window !== "undefined") {
    try {
      if (getSiteSession()) startIdleWatcher();
    } catch (e) {}
  }

  /* ---------- Security Posture Audit ---------- */
  function getPosture(sessionInfo) {
    const isHttps = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    const cspMeta = Boolean(document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
    const siteSess = getSiteSession();
    return [
      {
        id: "https",
        ok: isHttps,
        label: { th: "การเชื่อมต่อปลอดภัย (HTTPS / Secure Context)", en: "Secure Context (HTTPS)" },
        detail: { th: location.origin, en: location.origin },
      },
      {
        id: "csp",
        ok: cspMeta,
        label: { th: "Content Security Policy (บล็อก Inline Script XSS)", en: "Content Security Policy (strict script-src 'self')" },
        detail: { th: cspMeta ? "เปิดใช้งานแล้ว" : "ไม่พบ", en: cspMeta ? "Active" : "Missing" },
      },
      {
        id: "siteauth",
        ok: hasSiteUsers(),
        label: { th: "ระบบล็อกอินผู้ใช้งาน (PBKDF2-SHA256 · 310,000 รอบ)", en: "Operator Auth Vault (PBKDF2-SHA256 · 310k iters)" },
        detail: (() => {
          const cnt = readAuthUsers().length;
          return {
            th: cnt ? `${cnt} บัญชีใช้งาน · ${siteSess ? `เข้าสู่ระบบเป็น @${siteSess.username} (${siteSess.role.toUpperCase()})` : "ยังไม่ล็อกอิน"}` : "ยังไม่ได้สร้างบัญชีผู้ดูแล",
            en: cnt ? `${cnt} account(s) · ${siteSess ? `Signed in as @${siteSess.username} (${siteSess.role.toUpperCase()})` : "Locked"}` : "No admin initialized yet",
          };
        })(),
      },
      {
        id: "idb",
        ok: typeof indexedDB !== "undefined",
        label: { th: "คลังรูปภาพและข้อมูลในเว็บไซต์ (IndexedDB 100 MB)", en: "Website Media & Profile Vault (IndexedDB 100 MB)" },
        detail: (() => {
          const st = getMediaStats();
          const mb = (st.bytes / (1024 * 1024)).toFixed(2);
          return {
            th: typeof indexedDB !== "undefined" ? `พร้อมใช้งาน (ใช้ไป ${mb} / 100 MB · ${st.count} รูป)` : "ใช้ localStorage สำรอง",
            en: typeof indexedDB !== "undefined" ? `Ready (${mb} / 100 MB used · ${st.count} images)` : "Using localStorage fallback",
          };
        })(),
      },
      {
        id: "vault",
        ok: true,
        label: { th: "คลังรหัส GitHub (ทางเลือก — เข้ารหัส AES-256-GCM)", en: "Optional GitHub Vault (AES-256-GCM)" },
        detail: {
          th: hasVault() ? "เข้ารหัสในเครื่องแล้ว" : (sessionInfo?.login ? `ซิงก์เป็น @${sessionInfo.login}` : "โหมดบันทึกบนเว็บไซต์โดยตรง"),
          en: hasVault() ? "Encrypted locally" : (sessionInfo?.login ? `Synced as @${sessionInfo.login}` : "Direct Website Mode"),
        },
      },
    ];
  }

  window.Security = {
    esc,
    safeUrl,
    safeInputUrl,
    safeImgUrl,
    resolveImgUrl,
    cleanImages,
    validateProfile,
    hasCrypto,
    hasVault,
    getVaultMeta,
    saveEncryptedVault,
    unlockEncryptedVault,
    wipeVault,
    getGuardStatus,
    resetGuard,
    pinStrength,
    hasSiteUsers,
    listSiteUsers,
    registerFirstAdmin,
    loginSiteUser,
    getSiteSession,
    isSiteAuthed,
    logoutSiteUser,
    touchSiteActivity,
    createSiteUser,
    updateSiteUserRole,
    deleteSiteUser,
    changeSitePassword,
    resetSiteAuthVault,
    getAuthAuditLog,
    getSiteGuardStatus,
    getSiteIdleMinutes,
    setSiteIdleMinutes,
    getLastSiteUser,
    onSiteSessionChange,
    saveDraft,
    loadDraft,
    clearDraft,
    hasLocalProfile,
    saveLocalProfile,
    loadLocalProfile,
    clearLocalProfile,
    initSiteStorage,
    getMediaStats,
    saveMediaBlob,
    collectMediaRefs,
    listMediaAssets,
    deleteMediaAsset,
    gcUnusedMedia,
    getMediaDataUrl,
    hydrateMediaForExport,
    ingestImportedMedia,
    saveSiteProfile,
    loadSiteProfile,
    clearSiteProfile,
    processImageFile,
    getPosture,
  };
})();
