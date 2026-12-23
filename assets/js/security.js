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

  function safeImgUrl(u) {
    const raw = String(u ?? "").trim().replace(/[\u0000-\u001F\u007F]/g, "");
    if (!raw) return "";
    if (/^(https?:\/\/|assets\/|\.\/|\/(?!\/))/i.test(raw) || DATA_IMG_RE.test(raw)) return raw;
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
            return {
              emoji: str(p?.emoji || "🐾", 8),
              image: image || images[0] || "",
              images,
              title: bi(p?.title, 160),
              desc: bi(p?.desc, 600),
              year: str(p?.year, 16),
              category: str(p?.category, 40),
              tags: Array.isArray(p?.tags) ? p.tags.slice(0, 12).map((g) => str(g, 40)).filter(Boolean) : [],
              url: safeInputUrl(p?.url),
              repo: safeInputUrl(p?.repo),
            };
          }).filter((p) => p.title.th || p.title.en)
        : [],
      gallery: Array.isArray(src.gallery)
        ? src.gallery.slice(0, 12).map((g) => {
            const image = safeImgUrl(g?.image);
            const images = cleanImages(g?.images, image);
            return {
              image: image || images[0] || "",
              images,
              tag: bi(g?.tag, 50),
              title: bi(g?.title, 140),
              caption: bi(g?.caption, 400),
            };
          }).filter((g) => g.image || g.images.length || g.title.th || g.title.en)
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
    try { return Boolean(localStorage.getItem(LOCAL_KEY)); } catch (e) { return false; }
  }
  function saveLocalProfile(profileObj) {
    try {
      const clean = validateProfile(profileObj);
      const json = JSON.stringify(clean);
      localStorage.setItem(LOCAL_KEY, json);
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
    try { localStorage.removeItem(LOCAL_KEY); } catch (e) {}
  }

  /* ---------- EXIF-Stripping Image Processor ---------- */
  async function processImageFile(file, maxDim = 900) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!file || !allowed.includes(file.type)) throw new Error("UNSUPPORTED_TYPE");
    if (file.size > 8 * 1024 * 1024) throw new Error("FILE_TOO_LARGE");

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
      return { base64, dataUrl, ext, mime, width: w, height: h, approxBytes: Math.round((base64.length * 3) / 4) };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /* ---------- Security Posture Audit ---------- */
  function getPosture(sessionInfo) {
    const isHttps = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    const cspMeta = Boolean(document.querySelector('meta[http-equiv="Content-Security-Policy"]'));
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
        id: "vault",
        ok: hasVault(),
        label: { th: "คลังรหัสเข้ารหัส AES-256-GCM + PBKDF2", en: "Encrypted Token Vault (AES-256-GCM)" },
        detail: {
          th: hasVault() ? "เข้ารหัสใน localStorage แล้ว" : "โหมด Session ชั่วคราว (ไม่เก็บลงเครื่อง)",
          en: hasVault() ? "Encrypted in localStorage" : "Memory/session only",
        },
      },
      {
        id: "owner",
        ok: Boolean(sessionInfo?.ownerVerified),
        label: { th: "ยืนยันสิทธิ์เจ้าของ Repository", en: "Repository Owner Verified" },
        detail: {
          th: sessionInfo?.login ? `@${sessionInfo.login} (Push access)` : "ยังไม่ได้เข้าสู่ระบบ",
          en: sessionInfo?.login ? `@${sessionInfo.login} (Push access)` : "Not signed in",
        },
      },
      {
        id: "scope",
        ok: sessionInfo ? !sessionInfo.broadClassicWarning : true,
        label: { th: "ขอบเขตสิทธิ์ Token (Fine-grained แนะนำ)", en: "Token Scope Hygiene" },
        detail: {
          th: sessionInfo?.broadClassicWarning
            ? "พบ Classic PAT ที่มีสิทธิ์กว้าง — แนะนำเปลี่ยนเป็น Fine-grained PAT เฉพาะ repo นี้"
            : sessionInfo
              ? "สิทธิ์จำกัด/เหมาะสมแล้ว"
              : "รอตรวจสอบเมื่อเข้าสู่ระบบ",
          en: sessionInfo?.broadClassicWarning
            ? "Broad Classic PAT detected — prefer Fine-grained PAT scoped to this repo only"
            : sessionInfo
              ? "Scoped / minimal"
              : "Checked upon login",
        },
      },
    ];
  }

  window.Security = {
    esc,
    safeUrl,
    safeInputUrl,
    safeImgUrl,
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
    saveDraft,
    loadDraft,
    clearDraft,
    hasLocalProfile,
    saveLocalProfile,
    loadLocalProfile,
    clearLocalProfile,
    processImageFile,
    getPosture,
  };
})();
