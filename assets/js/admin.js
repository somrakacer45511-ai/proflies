/* =========================================================
   Admin Studio & Auth Vault UI (Bilingual TH / EN)
   - Token login + PBKDF2/AES-256-GCM encrypted vault unlock
   - Tabbed profile editor with live preview & image upload (EXIF stripped)
   - GitHub commit history & 1-click rollback
   - Live Security Posture Dashboard & Idle Auto-Lock controls
   ========================================================= */
(function () {
  "use strict";

  const Sec = window.Security;
  const GH = window.GitHubSync;
  const App = window.ProfileApp;
  const CFG = window.REPO_CONFIG || { owner: "somrakacer45511-ai", repo: "proflies", branch: "main" };
  const esc = Sec.esc;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const TEXT = {
    th: {
      admin_btn: "ผู้ดูแลระบบ",
      admin_unlocked: "โหมดแก้ไข",
      unlock_title: "ปลดล็อกระบบจัดการโปรไฟล์",
      unlock_sub: "กรอกรหัส PIN ที่ตั้งไว้เพื่อถอดรหัส Token จาก Vault (AES-256-GCM)",
      login_title: "เข้าสู่ระบบผู้ดูแล (GitHub)",
      login_sub: "เชื่อมต่อด้วย Fine-grained Personal Access Token ที่ให้สิทธิ์เฉพาะ repository นี้เท่านั้น",
      guide_title: "วิธีสร้าง Token แบบปลอดภัย (ใช้เวลา ~30 วินาที):",
      guide_steps: [
        "กดปุ่มด้านล่างเพื่อเปิดหน้าสร้าง Token ของ GitHub",
        "เลือก Repository access → Only select repositories → เลือก proflies",
        "ใน Permissions → Repository permissions → เลือก Contents: Read and write",
        "กด Generate token แล้วนำมาวางด้านล่าง",
      ],
      create_token: "เปิดหน้าสร้าง GitHub Token ↗",
      token_label: "GitHub Personal Access Token",
      token_ph: "github_pat_...",
      pin_label: "รหัส PIN / รหัสผ่านปลดล็อก (อย่างน้อย 8 ตัวอักษร)",
      pin_confirm: "ยืนยันรหัส PIN อีกครั้ง",
      remember_vault: "จำการเข้าสู่ระบบอย่างปลอดภัย (เข้ารหัส Token ด้วย AES-256-GCM ในเครื่องนี้)",
      session_only_note: "หากไม่ติ๊ก Token จะอยู่ในหน่วยความจำชั่วคราวและหายทันทีเมื่อปิดแท็บ",
      unlock_btn: "ปลดล็อก",
      login_btn: "ยืนยันตัวตนและเข้าสู่ระบบ",
      reset_vault: "เปลี่ยน Token / ล้าง Vault ที่บันทึกไว้",
      close: "ปิด",
      show: "แสดง",
      hide: "ซ่อน",
      studio_title: "ระบบจัดการข้อมูลโปรไฟล์",
      tab_general: "ทั่วไป & ติดต่อ",
      tab_about: "เกี่ยวกับ & สถิติ",
      tab_work: "งาน & ทักษะ",
      tab_portfolio: "ผลงาน & การศึกษา",
      tab_security: "ความปลอดภัย & ประวัติ",
      dirty: "มีข้อมูลที่ยังไม่ได้บันทึกขึ้น GitHub",
      synced: "ข้อมูลตรงกับ GitHub แล้ว ✓",
      discard: "ยกเลิกการแก้",
      publish: "💾 บันทึกขึ้น GitHub",
      publishing: "กำลังบันทึก...",
      commit_ph: "รายละเอียดการแก้ไข (ไม่บังคับ)",
      lock_now: "ล็อกหน้าจอ",
      sign_out: "ออกจากระบบ & ล้างข้อมูล",
      add: "+ เพิ่มรายการ",
      remove: "ลบ",
      up: "↑",
      down: "↓",
      upload_img: "อัปโหลดรูป",
      uploading: "กำลังอัปโหลด...",
      restore_draft: "พบฉบับร่างที่ยังไม่บันทึก ต้องการกู้คืนหรือไม่?",
      saved_ok: "บันทึกขึ้น GitHub สำเร็จ! กำลังอัปเดตหน้าเว็บ...",
      pages_built: "อัปเดต GitHub Pages ออนไลน์แล้ว ✓",
      locked_idle: "ล็อกระบบอัตโนมัติเนื่องจากไม่มีการใช้งาน",
      err_bad_pin: "รหัส PIN ไม่ถูกต้อง (ผิด {n}/8 ครั้ง)",
      err_locked_out: "ใส่รหัสผิดหลายครั้ง กรุณารอ {s} วินาที",
      err_vault_wiped: "ใส่รหัสผิดครบ 8 ครั้ง ระบบได้ล้าง Vault เพื่อความปลอดภัยแล้ว",
      err_bad_token: "Token ไม่ถูกต้อง หรือหมดอายุแล้ว",
      err_not_owner: "ปฏิเสธการเข้าถึง: บัญชีนี้ไม่ใช่เจ้าของเว็บไซต์",
      err_no_push: "Token นี้ไม่มีสิทธิ์เขียน (Contents: Read and write) ใน repo proflies",
      err_pin_short: "กรุณาตั้งรหัส PIN อย่างน้อย 8 ตัวอักษร",
      err_pin_mismatch: "รหัส PIN ทั้งสองช่องไม่ตรงกัน",
      err_conflict: "พบการแก้ไขใหม่บน GitHub ระหว่างที่คุณกำลังแก้ กรุณาโหลดข้อมูลล่าสุดก่อน",
      load_revs: "โหลดประวัติการแก้ไขจาก GitHub",
      restore_rev: "กู้คืนเวอร์ชันนี้",
      export_json: "ส่งออกไฟล์สำรอง (.json)",
      import_json: "นำเข้าไฟล์ (.json)",
      change_pin_btn: "บันทึก / เปลี่ยนรหัส PIN Vault",
    },
    en: {
      admin_btn: "Admin",
      admin_unlocked: "Edit Mode",
      unlock_title: "Unlock Profile Admin",
      unlock_sub: "Enter your Master PIN to decrypt your GitHub token from the local AES-256-GCM vault.",
      login_title: "Owner Sign In (GitHub)",
      login_sub: "Authenticate using a Fine-grained Personal Access Token scoped only to this repository.",
      guide_title: "How to create a minimal-scope token (~30 sec):",
      guide_steps: [
        "Click the button below to open GitHub's Fine-grained Token page",
        "Under Repository access, pick Only select repositories → proflies",
        "Under Permissions → Repository permissions, set Contents to Read and write",
        "Generate the token and paste it below",
      ],
      create_token: "Create GitHub Token ↗",
      token_label: "GitHub Personal Access Token",
      token_ph: "github_pat_...",
      pin_label: "Master PIN / Passphrase (min 8 chars)",
      pin_confirm: "Confirm Master PIN",
      remember_vault: "Remember sign-in securely (AES-256-GCM encrypted in this browser)",
      session_only_note: "If unchecked, token stays in memory only and clears when closing the tab.",
      unlock_btn: "Unlock",
      login_btn: "Verify & Sign In",
      reset_vault: "Use another Token / Reset saved vault",
      close: "Close",
      show: "Show",
      hide: "Hide",
      studio_title: "Profile CMS Studio",
      tab_general: "General & Contact",
      tab_about: "About & Stats",
      tab_work: "Work & Skills",
      tab_portfolio: "Projects & Edu",
      tab_security: "Security & History",
      dirty: "Unsaved changes (live preview active)",
      synced: "Synced with GitHub ✓",
      discard: "Discard",
      publish: "💾 Publish to GitHub",
      publishing: "Publishing...",
      commit_ph: "Commit message (optional)",
      lock_now: "Lock",
      sign_out: "Sign Out & Wipe",
      add: "+ Add item",
      remove: "Delete",
      up: "↑",
      down: "↓",
      upload_img: "Upload image",
      uploading: "Uploading...",
      restore_draft: "Unsaved draft found. Restore it?",
      saved_ok: "Committed to GitHub! Updating live site...",
      pages_built: "GitHub Pages build completed ✓",
      locked_idle: "Session auto-locked due to inactivity",
      err_bad_pin: "Incorrect PIN ({n}/8 failed attempts)",
      err_locked_out: "Too many failed attempts. Wait {s}s",
      err_vault_wiped: "Vault wiped after 8 failed PIN attempts for your security",
      err_bad_token: "Invalid or expired GitHub token",
      err_not_owner: "Access denied: account is not the repository owner",
      err_no_push: "Token lacks write access (Contents: Read & Write) on proflies",
      err_pin_short: "Master PIN must be at least 8 characters",
      err_pin_mismatch: "PIN confirmation does not match",
      err_conflict: "Remote file changed on GitHub while editing. Reload latest before saving.",
      load_revs: "Load Commit History",
      restore_rev: "Restore",
      export_json: "Export Backup (.json)",
      import_json: "Import (.json)",
      change_pin_btn: "Save / Update Vault PIN",
    },
  };

  const L = () => (App.getLang() === "en" ? TEXT.en : TEXT.th);
  const biGet = (v, lang) => (v && typeof v === "object" ? v[lang] || "" : v || "");

  let rootEl = $("#admin-root");
  let authOpen = false;
  let studioOpen = false;
  let activeTab = "general";
  let draft = null;
  let baselineJson = "";
  let forceTokenSetup = false;
  let revisions = [];
  let revLoaded = false;

  const isDirty = () => Boolean(draft) && JSON.stringify(draft) !== baselineJson;

  /* ---------- header / banner sync ---------- */
  function updateAdminChrome() {
    const authed = GH.isAuthenticated();
    const hdrBtn = $("#admin-btn");
    const hdrIcon = $("#admin-btn-icon");
    if (hdrBtn && hdrIcon) {
      hdrBtn.classList.toggle("is-unlocked", authed);
      hdrIcon.textContent = authed ? "🔓" : "🔐";
      hdrBtn.setAttribute("aria-label", authed ? L().admin_unlocked : L().admin_btn);
      hdrBtn.title = authed ? L().admin_unlocked : L().admin_btn;
    }

    let banner = $(".admin-banner");
    if (authed) {
      if (!banner) {
        banner = document.createElement("div");
        banner.className = "admin-banner";
        document.body.appendChild(banner);
      }
      const s = GH.getSessionInfo();
      banner.innerHTML = `
        <span>🔓 @${esc(s?.login || CFG.owner)}${isDirty() ? " *" : ""}</span>
        <button type="button" data-act="open-studio">${esc(L().admin_unlocked)}</button>
        <button type="button" data-act="lock">${esc(L().lock_now)}</button>
      `;
      banner.onclick = (e) => {
        const b = e.target.closest("button[data-act]");
        if (!b) return;
        if (b.dataset.act === "open-studio") openStudio();
        if (b.dataset.act === "lock") { GH.lockSession("manual"); closeStudio(); }
      };
    } else if (banner) {
      banner.remove();
    }
  }

  /* ---------- Auth Modal ---------- */
  function openAuthModal() {
    if (GH.isAuthenticated()) { openStudio(); return; }
    authOpen = true;
    forceTokenSetup = false;
    renderAuthModal();
  }

  function closeAuthModal() {
    authOpen = false;
    const modal = $("#auth-modal");
    if (modal) modal.remove();
  }

  function mapAuthError(err) {
    const t = L();
    if (!err) return "Error";
    if (err.message === "BAD_PIN") return t.err_bad_pin.replace("{n}", err.failInfo?.fails || "?");
    if (err.message === "VAULT_WIPED") return t.err_vault_wiped;
    if (err.message === "LOCKED_OUT") return t.err_locked_out.replace("{s}", Math.ceil((err.lockedMs || 0) / 1000));
    if (err.message === "BAD_CREDENTIALS" || err.message === "INVALID_TOKEN_FORMAT") return t.err_bad_token;
    if (err.message === "UNAUTHORIZED_OWNER") return `${t.err_not_owner} (@${err.login || "?"})`;
    if (err.message === "NO_PUSH_PERMISSION") return t.err_no_push;
    if (err.message === "PIN_TOO_SHORT") return t.err_pin_short;
    if (/failed to fetch|networkerror|load failed/i.test(err.message || "")) {
      return App.getLang() === "en"
        ? "Could not reach api.github.com (check your internet connection)"
        : "ไม่สามารถเชื่อมต่อ api.github.com ได้ (กรุณาตรวจสอบอินเทอร์เน็ต)";
    }
    return err.message || "Authentication failed";
  }

  function renderAuthModal(errorMsg = "") {
    if (!authOpen) return;
    let modal = $("#auth-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "auth-modal";
      modal.className = "modal-backdrop";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      rootEl.appendChild(modal);
    }
    const t = L();
    const hasVault = !forceTokenSetup && Sec.hasVault();
    const meta = hasVault ? Sec.getVaultMeta() : null;
    const guard = Sec.getGuardStatus();
    const canCrypto = Sec.hasCrypto();

    if (hasVault) {
      const waitSec = Math.ceil(guard.lockedMs / 1000);
      modal.innerHTML = `
        <div class="modal-card auth-card">
          <button type="button" class="modal-close" id="auth-close" aria-label="${esc(t.close)}">✕</button>
          <div class="auth-head">
            <span class="auth-badge">🔐</span>
            <div><h2>${esc(t.unlock_title)}</h2></div>
          </div>
          <p class="auth-sub">${esc(t.unlock_sub)}${meta?.login ? ` (@${esc(meta.login)})` : ""}</p>
          ${errorMsg ? `<div class="adm-error" role="alert">${esc(errorMsg)}</div>` : ""}
          ${waitSec > 0 ? `<div class="adm-warn">${esc(t.err_locked_out.replace("{s}", waitSec))}</div>` : ""}
          <form id="unlock-form" autocomplete="off">
            <div class="adm-field">
              <label for="vault-pin">${esc(t.pin_label)}</label>
              <input class="adm-input" type="password" id="vault-pin" required minlength="8" autocomplete="current-password" autofocus />
            </div>
            <div class="auth-actions">
              <button type="submit" class="btn btn-primary" id="unlock-submit">${esc(t.unlock_btn)}</button>
              <button type="button" class="link-btn" id="switch-to-token">${esc(t.reset_vault)}</button>
            </div>
          </form>
        </div>`;

      $("#auth-close", modal).onclick = closeAuthModal;
      modal.onclick = (e) => { if (e.target === modal) closeAuthModal(); };
      $("#switch-to-token", modal).onclick = () => {
        Sec.wipeVault();
        forceTokenSetup = true;
        renderAuthModal();
      };
      $("#unlock-form", modal).onsubmit = async (e) => {
        e.preventDefault();
        const pin = $("#vault-pin", modal).value;
        const btn = $("#unlock-submit", modal);
        btn.disabled = true;
        try {
          const res = await Sec.unlockEncryptedVault(pin);
          await GH.loginWithToken(res.token);
          await afterLoginSuccess();
        } catch (err) {
          renderAuthModal(mapAuthError(err));
        }
      };
    } else {
      const fineUrl = "https://github.com/settings/personal-access-tokens/new";
      modal.innerHTML = `
        <div class="modal-card auth-card">
          <button type="button" class="modal-close" id="auth-close" aria-label="${esc(t.close)}">✕</button>
          <div class="auth-head">
            <span class="auth-badge">🔑</span>
            <div><h2>${esc(t.login_title)}</h2></div>
          </div>
          <p class="auth-sub">${esc(t.login_sub)}</p>
          <div class="guide-box">
            <strong>${esc(t.guide_title)}</strong>
            <ol>${t.guide_steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
            <a class="guide-link" href="${fineUrl}" target="_blank" rel="noopener">${esc(t.create_token)}</a>
          </div>
          ${errorMsg ? `<div class="adm-error" role="alert">${esc(errorMsg)}</div>` : ""}
          <form id="token-form" autocomplete="off">
            <div class="adm-field">
              <label for="gh-token">${esc(t.token_label)}</label>
              <div class="input-row">
                <input class="adm-input" type="password" id="gh-token" placeholder="${esc(t.token_ph)}" required autocomplete="off" spellcheck="false" />
                <button type="button" class="btn btn-ghost btn-sm" id="toggle-tok">${esc(t.show)}</button>
              </div>
            </div>
            <label class="adm-check">
              <input type="checkbox" id="save-vault" ${canCrypto ? "checked" : "disabled"} />
              <span>${esc(t.remember_vault)}<br><small>${esc(t.session_only_note)}</small></span>
            </label>
            <div id="pin-wrap">
              <div class="adm-field">
                <label for="setup-pin">${esc(t.pin_label)}</label>
                <input class="adm-input" type="password" id="setup-pin" minlength="8" autocomplete="new-password" />
                <div class="strength-bar"><span id="pin-meter"></span></div>
                <span class="strength-label" id="pin-meter-label"></span>
              </div>
              <div class="adm-field">
                <label for="setup-pin2">${esc(t.pin_confirm)}</label>
                <input class="adm-input" type="password" id="setup-pin2" minlength="8" autocomplete="new-password" />
              </div>
            </div>
            <div class="auth-actions">
              <button type="submit" class="btn btn-primary" id="token-submit">${esc(t.login_btn)}</button>
            </div>
          </form>
        </div>`;

      $("#auth-close", modal).onclick = closeAuthModal;
      modal.onclick = (e) => { if (e.target === modal) closeAuthModal(); };
      $("#toggle-tok", modal).onclick = (e) => {
        const inp = $("#gh-token", modal);
        const show = inp.type === "password";
        inp.type = show ? "text" : "password";
        e.target.textContent = show ? t.hide : t.show;
      };
      const chk = $("#save-vault", modal);
      const pinWrap = $("#pin-wrap", modal);
      const syncPinVis = () => { pinWrap.hidden = !chk.checked; };
      chk.onchange = syncPinVis;
      syncPinVis();

      $("#setup-pin", modal).oninput = (e) => {
        const st = Sec.pinStrength(e.target.value);
        const bar = $("#pin-meter", modal);
        const lbl = $("#pin-meter-label", modal);
        const widths = ["20%", "45%", "75%", "100%"];
        const colors = ["hsl(0 75% 60%)", "hsl(38 90% 58%)", "hsl(160 55% 48%)", "hsl(145 65% 42%)"];
        bar.style.width = e.target.value ? widths[st.level] : "0";
        bar.style.backgroundColor = colors[st.level];
        lbl.textContent = e.target.value ? (App.getLang() === "en" ? st.label.en : st.label.th) : "";
      };

      $("#token-form", modal).onsubmit = async (e) => {
        e.preventDefault();
        const tok = $("#gh-token", modal).value.trim();
        const save = chk.checked;
        const pin1 = $("#setup-pin", modal).value;
        const pin2 = $("#setup-pin2", modal).value;
        if (save) {
          if (pin1.length < 8) { renderAuthModal(t.err_pin_short); return; }
          if (pin1 !== pin2) { renderAuthModal(t.err_pin_mismatch); return; }
        }
        const btn = $("#token-submit", modal);
        btn.disabled = true;
        try {
          const sess = await GH.loginWithToken(tok);
          if (save) await Sec.saveEncryptedVault(tok, pin1, sess);
          await afterLoginSuccess();
        } catch (err) {
          renderAuthModal(mapAuthError(err));
        }
      };
    }
  }

  async function afterLoginSuccess() {
    closeAuthModal();
    try {
      const live = await GH.fetchLiveProfileFromApi();
      baselineJson = JSON.stringify(live.profile);
      const savedDraft = Sec.loadDraft();
      if (savedDraft && JSON.stringify(savedDraft) !== baselineJson && confirm(L().restore_draft)) {
        draft = savedDraft;
      } else {
        draft = JSON.parse(baselineJson);
        Sec.clearDraft();
      }
      App.setProfile(draft, { applyPet: true });
    } catch (err) {
      draft = App.getProfile();
      baselineJson = JSON.stringify(draft);
    }
    revLoaded = false;
    revisions = [];
    updateAdminChrome();
    openStudio();
  }

  /* ---------- Studio Drawer ---------- */
  function openStudio() {
    if (!GH.isAuthenticated()) { openAuthModal(); return; }
    if (!draft) {
      draft = App.getProfile();
      baselineJson = JSON.stringify(draft);
    }
    studioOpen = true;
    renderStudio();
  }

  function closeStudio() {
    studioOpen = false;
    const el = $("#studio-backdrop");
    if (el) el.remove();
    updateAdminChrome();
  }

  function commitDraftChange(rerenderStudio = false) {
    Sec.saveDraft(draft);
    App.setProfile(draft);
    updateDirtyIndicator();
    updateAdminChrome();
    if (rerenderStudio) renderTabBody();
  }

  function updateDirtyIndicator() {
    const el = $("#studio-dirty");
    if (!el) return;
    const t = L();
    el.textContent = isDirty() ? t.dirty : t.synced;
    el.classList.toggle("is-dirty", isDirty());
  }

  /* ---------- Helper field builders ---------- */
  function fieldBi(label, path, multiline = false) {
    const val = getByPath(draft, path);
    const th = biGet(val, "th");
    const en = biGet(val, "en");
    const tag = multiline ? "textarea" : "input";
    const cls = multiline ? "adm-textarea" : "adm-input";
    const inp = (l, v) =>
      multiline
        ? `<textarea class="${cls}" data-bi-path="${esc(path)}" data-bi-lang="${l}" placeholder="${l.toUpperCase()}">${esc(v)}</textarea>`
        : `<input class="${cls}" type="text" data-bi-path="${esc(path)}" data-bi-lang="${l}" value="${esc(v)}" placeholder="${l.toUpperCase()}" />`;
    return `<div class="adm-field">
      <label>${esc(label)}</label>
      <div class="adm-grid-2">
        <div>${inp("th", th)}</div>
        <div>${inp("en", en)}</div>
      </div>
    </div>`;
  }

  function fieldText(label, path, type = "text", placeholder = "") {
    const v = getByPath(draft, path) ?? "";
    return `<div class="adm-field">
      <label>${esc(label)}</label>
      <input class="adm-input" type="${type}" data-path="${esc(path)}" value="${esc(v)}" placeholder="${esc(placeholder)}" />
    </div>`;
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  }
  function setByPath(obj, path, val) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] == null || typeof cur[k] !== "object") cur[k] = {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
  }

  function moveItem(arr, idx, dir) {
    const next = idx + dir;
    if (next < 0 || next >= arr.length) return;
    [arr[idx], arr[next]] = [arr[next], arr[idx]];
  }

  /* ---------- Tab Renderers ---------- */
  function renderTabGeneral() {
    const t = L();
    const facts = draft.facts || [];
    const socials = draft.socials || [];
    const socialTypes = ["github", "line", "email", "linkedin", "facebook", "x", "instagram", "youtube", "tiktok", "website"];
    const factIcons = ["building", "cake", "camera", "line", "heart", "github", "location", "email", "phone", "website"];

    return `
      <h3 class="adm-section-title">ข้อมูลหลัก (Hero)</h3>
      ${fieldBi("ชื่อ / ชื่อเล่นบนเว็บ (TH | EN)", "name")}
      ${fieldText("ไอคอนย่อ / อักษรย่อ", "initials", "text", "SD")}
      ${fieldBi("ตำแหน่ง / บทบาท (TH | EN)", "role")}
      ${fieldBi("คำแนะนำตัวสั้น ๆ (TH | EN)", "tagline", true)}
      <div class="adm-grid-2">
        <div class="adm-field">
          <label>สัตว์เลี้ยงประจำตัว (Default Pet)</label>
          <select class="adm-select" data-path="defaultPet">
            <option value="cat" ${draft.defaultPet !== "dog" ? "selected" : ""}>🐱 น้องแมว (Cat)</option>
            <option value="dog" ${draft.defaultPet === "dog" ? "selected" : ""}>🐶 น้องหมา (Dog)</option>
          </select>
        </div>
        <div class="adm-field">
          <label>สไตล์เว็บไซต์เริ่มต้น (Default Style)</label>
          <select class="adm-select" data-path="defaultStyle">
            <option value="cute" ${draft.defaultStyle !== "formal" ? "selected" : ""}>🐾 โหมดน่ารัก (Cute Pet)</option>
            <option value="formal" ${draft.defaultStyle === "formal" ? "selected" : ""}>💼 โหมดทางการ (Executive)</option>
          </select>
        </div>
      </div>
      <label class="adm-check">
        <input type="checkbox" data-bool-path="available" ${draft.available !== false ? "checked" : ""} />
        <span>พร้อมทำงานและเรียนรู้สิ่งใหม่</span>
      </label>

      <div class="adm-field">
        <label>รูปโปรไฟล์หลัก (URL หรืออัปโหลดไฟล์ใหม่ — ลบ EXIF/GPS อัตโนมัติ)</label>
        <div class="photo-preview-row">
          ${draft.photo ? `<img class="photo-thumb" src="${esc(Sec.safeUrl(draft.photo))}" alt="preview" />` : ""}
          <input class="adm-input" type="text" data-path="photo" value="${esc(draft.photo || "")}" placeholder="assets/img/avatar.webp" />
          <label class="btn btn-ghost btn-sm">
            ${esc(t.upload_img)}
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-target="photo" data-prefix="avatar" data-maxdim="640" />
          </label>
        </div>
      </div>
      <div class="adm-field">
        <label>รูปสำรอง / รูปถือกล้องทำงาน (แสดงเมื่อเอาเมาส์ชี้หรือกดสลับมุมมอง — ไม่บังคับ)</label>
        <div class="photo-preview-row">
          ${draft.altPhoto ? `<img class="photo-thumb" src="${esc(Sec.safeUrl(draft.altPhoto))}" alt="alt preview" />` : ""}
          <input class="adm-input" type="text" data-path="altPhoto" value="${esc(draft.altPhoto || "")}" placeholder="assets/img/alt-avatar.webp" />
          <label class="btn btn-ghost btn-sm">
            ${esc(t.upload_img)}
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-target="altPhoto" data-prefix="alt-avatar" data-maxdim="800" />
          </label>
        </div>
      </div>
      ${fieldText("ลิงก์ไฟล์ CV (PDF) — ถ้าเว้นว่าง ปุ่มจะใช้พิมพ์หน้าเว็บเป็น CV แทน", "cvUrl", "text", "assets/cv.pdf")}

      <h3 class="adm-section-title">ประวัติส่วนตัว (ใช้ในหน้าเรซูเม่ / การ์ด)</h3>
      ${fieldBi("วันเกิด (TH | EN)", "personal.birthdate")}
      ${fieldBi("อายุ (TH | EN)", "personal.age")}
      ${fieldBi("สิ่งที่ชอบ (TH | EN)", "personal.interests")}
      ${fieldBi("งานอดิเรก (TH | EN)", "personal.hobbies")}

      <h3 class="adm-section-title">ช่องทางติดต่อ</h3>
      <div class="adm-grid-2">
        ${fieldText("อีเมล (Email)", "contact.email", "email", "name@example.com")}
        ${fieldText("โทรศัพท์ (Phone)", "contact.phone", "tel", "08x-xxx-xxxx")}
      </div>
      ${fieldText("LINE ID", "contact.line", "text", "ACER4551")}
      ${fieldBi("ที่อยู่ / จังหวัด (TH | EN)", "contact.location")}

      <h3 class="adm-section-title">ข้อมูลเด่นในการ์ด (Facts) <button type="button" class="btn btn-ghost btn-sm" data-add="facts">${esc(t.add)}</button></h3>
      ${facts.map((f, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>Fact #${i + 1}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm del" data-del="facts" data-idx="${i}" title="${esc(t.remove)}">🗑</button>
            </div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>ไอคอน</label>
              <select class="adm-select" data-arr="facts" data-idx="${i}" data-key="icon">
                ${factIcons.map((ic) => `<option value="${ic}" ${f.icon === ic ? "selected" : ""}>${ic}</option>`).join("")}
              </select>
            </div>
            <div class="adm-field">
              <label>ลิงก์ (ไม่บังคับ)</label>
              <input class="adm-input" type="text" data-arr="facts" data-idx="${i}" data-key="url" value="${esc(f.url || "")}" placeholder="https://..." />
            </div>
          </div>
          ${fieldBi("หัวข้อ (TH | EN)", `facts.${i}.label`)}
          ${fieldBi("ข้อความ (TH | EN)", `facts.${i}.value`)}
        </div>`).join("")}

      <h3 class="adm-section-title">ลิงก์โซเชียล <button type="button" class="btn btn-ghost btn-sm" data-add="socials">${esc(t.add)}</button></h3>
      ${socials.map((s, i) => `
        <div class="adm-card">
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>ประเภท</label>
              <select class="adm-select" data-arr="socials" data-idx="${i}" data-key="type">
                ${socialTypes.map((st) => `<option value="${st}" ${s.type === st ? "selected" : ""}>${st}</option>`).join("")}
              </select>
            </div>
            <div class="adm-field">
              <label>URL <button type="button" class="link-btn" data-del="socials" data-idx="${i}">(${esc(t.remove)})</button></label>
              <input class="adm-input" type="url" data-arr="socials" data-idx="${i}" data-key="url" value="${esc(s.url || "")}" placeholder="https://..." />
            </div>
          </div>
        </div>`).join("")}
    `;
  }

  function renderTabAbout() {
    const t = L();
    const aboutTh = (draft.about?.th || []).join("\n\n");
    const aboutEn = (draft.about?.en || []).join("\n\n");
    const likes = draft.likes || [];
    const stats = draft.stats || [];

    return `
      <h3 class="adm-section-title">ข้อความแนะนำตัว (แยกย่อหน้าด้วยการเว้นบรรทัด)</h3>
      <div class="adm-grid-2">
        <div class="adm-field">
          <label>ภาษาไทย (TH)</label>
          <textarea class="adm-textarea" data-about-lang="th">${esc(aboutTh)}</textarea>
        </div>
        <div class="adm-field">
          <label>English (EN)</label>
          <textarea class="adm-textarea" data-about-lang="en">${esc(aboutEn)}</textarea>
        </div>
      </div>

      <h3 class="adm-section-title">การ์ดตัวตน / สิ่งที่รัก (Pillars) <button type="button" class="btn btn-ghost btn-sm" data-add="likes">${esc(t.add)}</button></h3>
      ${likes.map((l, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>${esc(l.emoji || "🐾")} #${i + 1}</span>
            <button type="button" class="adm-icon-sm del" data-del="likes" data-idx="${i}">🗑</button>
          </div>
          <div class="adm-field">
            <label>อิโมจิ</label>
            <input class="adm-input" type="text" data-arr="likes" data-idx="${i}" data-key="emoji" value="${esc(l.emoji || "")}" />
          </div>
          ${fieldBi("ชื่อ (TH | EN)", `likes.${i}.title`)}
          ${fieldBi("คำอธิบาย (TH | EN)", `likes.${i}.text`)}
        </div>`).join("")}

      <h3 class="adm-section-title">ตัวเลขสถิติ (Stats) <button type="button" class="btn btn-ghost btn-sm" data-add="stats">${esc(t.add)}</button></h3>
      ${stats.map((s, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>Stat #${i + 1}</span>
            <button type="button" class="adm-icon-sm del" data-del="stats" data-idx="${i}">🗑</button>
          </div>
          <div class="adm-field">
            <label>ตัวเลข / ค่า (เช่น 5+, 99%)</label>
            <input class="adm-input" type="text" data-arr="stats" data-idx="${i}" data-key="value" value="${esc(s.value || "")}" />
          </div>
          ${fieldBi("คำอธิบาย (TH | EN)", `stats.${i}.label`)}
        </div>`).join("")}
    `;
  }

  function renderTabWork() {
    const t = L();
    const exp = draft.experience || [];
    const skills = draft.skills || [];

    return `
      <h3 class="adm-section-title">ประสบการณ์ทำงาน <button type="button" class="btn btn-ghost btn-sm" data-add="experience">${esc(t.add)}</button></h3>
      ${exp.map((x, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(biGet(x.title, App.getLang()) || "งาน")}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm" data-move="experience" data-idx="${i}" data-dir="-1">${t.up}</button>
              <button type="button" class="adm-icon-sm" data-move="experience" data-idx="${i}" data-dir="1">${t.down}</button>
              <button type="button" class="adm-icon-sm del" data-del="experience" data-idx="${i}">🗑</button>
            </div>
          </div>
          ${fieldBi("ตำแหน่ง (TH | EN)", `experience.${i}.title`)}
          ${fieldBi("องค์กร / สถานที่ (TH | EN)", `experience.${i}.org`)}
          ${fieldBi("ช่วงเวลา (เช่น 2566 – ปัจจุบัน | 2023 – Present)", `experience.${i}.period`)}
          <label class="adm-check">
            <input type="checkbox" data-arr-bool="experience" data-idx="${i}" data-key="current" ${x.current ? "checked" : ""} />
            <span>ทำอยู่ในปัจจุบัน (Current)</span>
          </label>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>รายละเอียดผลงาน (ไทย — 1 ข้อต่อ 1 บรรทัด)</label>
              <textarea class="adm-textarea" data-exp-points="${i}" data-bi-lang="th">${esc((x.points?.th || []).join("\n"))}</textarea>
            </div>
            <div class="adm-field">
              <label>Key Highlights (EN — 1 per line)</label>
              <textarea class="adm-textarea" data-exp-points="${i}" data-bi-lang="en">${esc((x.points?.en || []).join("\n"))}</textarea>
            </div>
          </div>
          <div class="adm-field">
            <label>แท็ก (คั่นด้วยจุลภาค เช่น Network, Windows Server, Helpdesk)</label>
            <input class="adm-input" type="text" data-arr-tags="experience" data-idx="${i}" value="${esc((x.tags || []).join(", "))}" />
          </div>
        </div>`).join("")}

      <h3 class="adm-section-title">กลุ่มทักษะ <button type="button" class="btn btn-ghost btn-sm" data-add="skills">${esc(t.add)}</button></h3>
      ${skills.map((g, gi) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>Skill Group #${gi + 1}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm" data-add-skill="${gi}">+ ทักษะ</button>
              <button type="button" class="adm-icon-sm del" data-del="skills" data-idx="${gi}">🗑</button>
            </div>
          </div>
          ${fieldBi("ชื่อกลุ่ม (TH | EN)", `skills.${gi}.group`)}
          ${(g.items || []).map((it, si) => `
            <div class="adm-grid-2">
              <div class="adm-field">
                <label>ทักษะ #${si + 1}</label>
                <input class="adm-input" type="text" data-skill-name="${gi}.${si}" value="${esc(typeof it.name === "object" ? biGet(it.name, "th") : it.name || "")}" />
              </div>
              <div class="adm-field">
                <label>ระดับ 0–100 (ว่าง = ป้ายคำ) <button type="button" class="link-btn" data-del-skill="${gi}.${si}">(${esc(t.remove)})</button></label>
                <input class="adm-input" type="number" min="0" max="100" data-skill-lvl="${gi}.${si}" value="${typeof it.level === "number" ? it.level : ""}" placeholder="เช่น 85" />
              </div>
            </div>`).join("")}
        </div>`).join("")}
    `;
  }

  function renderTabPortfolio() {
    const t = L();
    const projects = draft.projects || [];
    const gallery = draft.gallery || [];
    const posts = draft.posts || [];
    const edu = draft.education || [];
    const certs = draft.certifications || [];

    return `
      <h3 class="adm-section-title">แกลเลอรี Showcase & ภาพถ่ายผลงาน (Gallery) <button type="button" class="btn btn-ghost btn-sm" data-add="gallery">${esc(t.add)}</button></h3>
      ${gallery.map((g, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>📷 #${i + 1} · ${esc(biGet(g.title, App.getLang()) || "Showcase")}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm" data-move="gallery" data-idx="${i}" data-dir="-1">${t.up}</button>
              <button type="button" class="adm-icon-sm" data-move="gallery" data-idx="${i}" data-dir="1">${t.down}</button>
              <button type="button" class="adm-icon-sm del" data-del="gallery" data-idx="${i}">🗑</button>
            </div>
          </div>
          <div class="adm-field">
            <label>รูปภาพ (URL หรืออัปโหลดไฟล์ใหม่ — ลบ EXIF อัตโนมัติ)</label>
            <div class="photo-preview-row">
              ${g.image ? `<img class="photo-thumb" src="${esc(Sec.safeUrl(g.image))}" alt="preview" />` : ""}
              <input class="adm-input" type="text" data-arr="gallery" data-idx="${i}" data-key="image" value="${esc(g.image || "")}" placeholder="assets/img/..." />
              <label class="btn btn-ghost btn-sm">
                ${esc(t.upload_img)}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-gal="${i}" />
              </label>
            </div>
          </div>
          ${fieldBi("ป้ายหมวด (TH | EN)", `gallery.${i}.tag`)}
          ${fieldBi("หัวข้อภาพ (TH | EN)", `gallery.${i}.title`)}
          ${fieldBi("คำอธิบาย (TH | EN)", `gallery.${i}.caption`, true)}
        </div>`).join("")}

      <h3 class="adm-section-title">ผลงาน / โปรเจกต์ <button type="button" class="btn btn-ghost btn-sm" data-add="projects">${esc(t.add)}</button></h3>
      ${projects.map((p, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>${esc(p.emoji || "🐾")} #${i + 1} · ${esc(biGet(p.title, App.getLang()) || "Project")}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm" data-move="projects" data-idx="${i}" data-dir="-1">${t.up}</button>
              <button type="button" class="adm-icon-sm" data-move="projects" data-idx="${i}" data-dir="1">${t.down}</button>
              <button type="button" class="adm-icon-sm del" data-del="projects" data-idx="${i}">🗑</button>
            </div>
          </div>
          ${fieldBi("ชื่อผลงาน (TH | EN)", `projects.${i}.title`)}
          ${fieldBi("คำอธิบาย (TH | EN)", `projects.${i}.desc`, true)}
          <div class="adm-grid-2">
            <div class="adm-field"><label>ปี</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="year" value="${esc(p.year || "")}" /></div>
            <div class="adm-field"><label>หมวดหมู่ (ใช้กรอง)</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="category" value="${esc(p.category || "")}" /></div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>อิโมจิหน้าปก (ถ้าไม่ใส่รูป)</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="emoji" value="${esc(p.emoji || "🐾")}" /></div>
            <div class="adm-field"><label>แท็ก (คั่นด้วยจุลภาค)</label><input class="adm-input" type="text" data-arr-tags="projects" data-idx="${i}" value="${esc((p.tags || []).join(", "))}" /></div>
          </div>
          <div class="adm-field">
            <label>รูปหน้าปก (URL หรืออัปโหลดไฟล์ — ลบ EXIF อัตโนมัติ)</label>
            <div class="photo-preview-row">
              <input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="image" value="${esc(p.image || "")}" placeholder="assets/img/..." />
              <label class="btn btn-ghost btn-sm">
                ${esc(t.upload_img)}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-proj="${i}" />
              </label>
            </div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>ลิงก์เว็บ (Live URL)</label><input class="adm-input" type="url" data-arr="projects" data-idx="${i}" data-key="url" value="${esc(p.url || "")}" /></div>
            <div class="adm-field"><label>ลิงก์ซอร์สโค้ด (Repo URL)</label><input class="adm-input" type="url" data-arr="projects" data-idx="${i}" data-key="repo" value="${esc(p.repo || "")}" /></div>
          </div>
        </div>`).join("")}

      <h3 class="adm-section-title">บันทึกไอที & บทความ (IT Notes) <button type="button" class="btn btn-ghost btn-sm" data-add="posts">${esc(t.add)}</button></h3>
      ${posts.map((p, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>${esc(p.emoji || "💡")} #${i + 1} · ${esc(biGet(p.title, App.getLang()) || "Note")}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm" data-move="posts" data-idx="${i}" data-dir="-1">${t.up}</button>
              <button type="button" class="adm-icon-sm" data-move="posts" data-idx="${i}" data-dir="1">${t.down}</button>
              <button type="button" class="adm-icon-sm del" data-del="posts" data-idx="${i}">🗑</button>
            </div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>อิโมจิ</label><input class="adm-input" type="text" data-arr="posts" data-idx="${i}" data-key="emoji" value="${esc(p.emoji || "💡")}" /></div>
            <div class="adm-field"><label>วันที่ (YYYY-MM-DD)</label><input class="adm-input" type="text" data-arr="posts" data-idx="${i}" data-key="date" value="${esc(p.date || "")}" /></div>
          </div>
          ${fieldBi("หมวดหมู่ (TH | EN)", `posts.${i}.tag`)}
          ${fieldBi("หัวข้อ (TH | EN)", `posts.${i}.title`)}
          ${fieldBi("เนื้อหา (TH | EN)", `posts.${i}.body`, true)}
        </div>`).join("")}

      <h3 class="adm-section-title">การศึกษา <button type="button" class="btn btn-ghost btn-sm" data-add="education">${esc(t.add)}</button></h3>
      ${edu.map((e, i) => `
        <div class="adm-card">
          <div class="adm-card-head"><span>#${i + 1}</span><button type="button" class="adm-icon-sm del" data-del="education" data-idx="${i}">🗑</button></div>
          ${fieldBi("วุฒิการศึกษา / สาขา (TH | EN)", `education.${i}.degree`)}
          ${fieldBi("สถาบัน (TH | EN)", `education.${i}.school`)}
          ${fieldBi("ช่วงปี (TH | EN)", `education.${i}.period`)}
        </div>`).join("")}

      <h3 class="adm-section-title">ใบรับรอง / หลักสูตร <button type="button" class="btn btn-ghost btn-sm" data-add="certifications">${esc(t.add)}</button></h3>
      ${certs.map((c, i) => `
        <div class="adm-card">
          <div class="adm-card-head"><span>#${i + 1}</span><button type="button" class="adm-icon-sm del" data-del="certifications" data-idx="${i}">🗑</button></div>
          ${fieldBi("ชื่อใบรับรอง (TH | EN)", `certifications.${i}.degree`)}
          ${fieldBi("หน่วยงานที่ออกให้ (TH | EN)", `certifications.${i}.school`)}
          ${fieldBi("ปีที่ได้รับ (TH | EN)", `certifications.${i}.period`)}
        </div>`).join("")}
    `;
  }

  function renderTabSecurity() {
    const t = L();
    const lang = App.getLang();
    const sess = GH.getSessionInfo();
    const posture = Sec.getPosture(sess);
    const idleMins = GH.getIdleMinutes();
    let expiryWarn = "";
    if (sess?.expiry) {
      const expTime = Date.parse(sess.expiry);
      const daysLeft = Number.isNaN(expTime) ? 999 : Math.ceil((expTime - Date.now()) / 86400000);
      if (daysLeft <= 7) {
        expiryWarn = `<div class="adm-warn">⚠️ ${lang === "en" ? `GitHub Token expires in ${Math.max(0, daysLeft)} day(s) (${sess.expiry})` : `GitHub Token จะหมดอายุใน ${Math.max(0, daysLeft)} วัน (${sess.expiry})`}</div>`;
      }
    }

    return `
      ${expiryWarn}
      <h3 class="adm-section-title">สถานะความปลอดภัยระบบ (Security Posture)</h3>
      <div class="posture-list">
        ${posture.map((p) => `
          <div class="posture-item">
            <span class="posture-badge ${p.ok ? "ok" : "warn"}">${p.ok ? "✓" : "!"}</span>
            <div>
              <strong>${esc(p.label[lang] || p.label.th)}</strong>
              <div><small>${esc(p.detail[lang] || p.detail.th)}</small></div>
            </div>
          </div>`).join("")}
      </div>

      <div class="adm-card">
        <div class="adm-grid-2">
          <div class="adm-field">
            <label>ล็อกอัตโนมัติเมื่อไม่ได้ใช้งาน (Auto-Lock)</label>
            <select class="adm-select" id="idle-select">
              ${[5, 15, 30, 60].map((m) => `<option value="${m}" ${idleMins === m ? "selected" : ""}>${m} นาที / min</option>`).join("")}
            </select>
          </div>
          <div class="adm-field">
            <label>จัดการเซสชัน</label>
            <div class="auth-actions">
              <button type="button" class="btn btn-ghost btn-sm" id="sec-lock-btn">${esc(t.lock_now)}</button>
              <button type="button" class="btn btn-danger btn-sm" id="sec-wipe-btn">${esc(t.sign_out)}</button>
            </div>
          </div>
        </div>
      </div>

      <h3 class="adm-section-title">ตั้งค่า / เปลี่ยนรหัส PIN ของ Vault</h3>
      <form class="adm-card" id="change-pin-form">
        <div class="adm-grid-2">
          <div class="adm-field"><label>รหัส PIN ใหม่ (8+ ตัว)</label><input class="adm-input" type="password" id="new-pin-1" minlength="8" required /></div>
          <div class="adm-field"><label>ยืนยันรหัส PIN</label><input class="adm-input" type="password" id="new-pin-2" minlength="8" required /></div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm">${esc(t.change_pin_btn)}</button>
      </form>

      <h3 class="adm-section-title">
        ประวัติการแก้ไขบน GitHub (Revisions)
        <button type="button" class="btn btn-ghost btn-sm" id="btn-load-revs">${esc(t.load_revs)}</button>
      </h3>
      <div class="rev-list" id="rev-list">
        ${revLoaded
          ? (revisions.length
              ? revisions.map((r) => `
                <div class="rev-item">
                  <div class="rev-meta">
                    <strong>${esc(r.message)}</strong>
                    <span>${esc(r.shortSha)} · ${esc(r.date ? new Date(r.date).toLocaleString(lang === "th" ? "th-TH" : "en-US") : "")}</span>
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm" data-restore-sha="${esc(r.sha)}">${esc(t.restore_rev)}</button>
                </div>`).join("")
              : "<p>ไม่พบประวัติ</p>")
          : `<p><small>กดปุ่ม "${esc(t.load_revs)}" เพื่อดูรายการบันทึกย้อนหลังและกู้คืนข้อมูล</small></p>`}
      </div>

      <h3 class="adm-section-title">สำรอง / นำเข้าข้อมูล JSON</h3>
      <div class="auth-actions">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-export-json">${esc(t.export_json)}</button>
        <label class="btn btn-ghost btn-sm">
          ${esc(t.import_json)}
          <input type="file" accept="application/json,.json" hidden id="inp-import-json" />
        </label>
      </div>
    `;
  }

  function renderStudio() {
    if (!studioOpen) return;
    let backdrop = $("#studio-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "studio-backdrop";
      backdrop.className = "studio-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      rootEl.appendChild(backdrop);
    }
    const t = L();
    const s = GH.getSessionInfo();
    const tabs = [
      ["general", t.tab_general],
      ["about", t.tab_about],
      ["work", t.tab_work],
      ["portfolio", t.tab_portfolio],
      ["security", t.tab_security],
    ];

    backdrop.innerHTML = `
      <div class="studio-drawer">
        <header class="studio-head">
          <div class="studio-user">
            ${s?.avatarUrl ? `<img src="${esc(Sec.safeUrl(s.avatarUrl))}" alt="${esc(s.login)}" />` : ""}
            <div>
              <strong>${esc(t.studio_title)}</strong>
              <span>@${esc(s?.login || CFG.owner)} · ${esc(CFG.owner)}/${esc(CFG.repo)}</span>
            </div>
          </div>
          <div class="studio-head-actions">
            <button type="button" class="btn btn-ghost btn-sm" id="studio-lock">${esc(t.lock_now)}</button>
            <button type="button" class="modal-close" id="studio-close" aria-label="${esc(t.close)}">✕</button>
          </div>
        </header>
        <div class="studio-tabs" role="tablist">
          ${tabs.map(([id, label]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === activeTab}">${esc(label)}</button>`).join("")}
        </div>
        <div class="studio-body" id="studio-body"></div>
        <footer class="studio-foot">
          <span class="dirty-badge" id="studio-dirty">${esc(isDirty() ? t.dirty : t.synced)}</span>
          <div class="studio-foot-actions">
            <input class="adm-input" type="text" id="commit-msg" placeholder="${esc(t.commit_ph)}" />
            <button type="button" class="btn btn-ghost btn-sm" id="studio-discard">${esc(t.discard)}</button>
            <button type="button" class="btn btn-primary btn-sm" id="studio-publish">${esc(t.publish)}</button>
          </div>
        </footer>
      </div>`;

    backdrop.onclick = (e) => { if (e.target === backdrop) closeStudio(); };
    $("#studio-close", backdrop).onclick = closeStudio;
    $("#studio-lock", backdrop).onclick = () => { GH.lockSession("manual"); closeStudio(); };
    $$(".studio-tabs button", backdrop).forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.tab; $$(".studio-tabs button", backdrop).forEach((x) => x.setAttribute("aria-selected", String(x === b))); renderTabBody(); };
    });

    $("#studio-discard", backdrop).onclick = () => {
      draft = JSON.parse(baselineJson);
      Sec.clearDraft();
      App.setProfile(draft, { applyPet: true });
      renderTabBody();
      updateDirtyIndicator();
      updateAdminChrome();
    };

    $("#studio-publish", backdrop).onclick = handlePublish;
    renderTabBody();
  }

  function renderTabBody() {
    const body = $("#studio-body");
    if (!body) return;
    if (activeTab === "general") body.innerHTML = renderTabGeneral();
    else if (activeTab === "about") body.innerHTML = renderTabAbout();
    else if (activeTab === "work") body.innerHTML = renderTabWork();
    else if (activeTab === "portfolio") body.innerHTML = renderTabPortfolio();
    else body.innerHTML = renderTabSecurity();
    bindBodyEvents(body);
  }

  function bindBodyEvents(body) {
    // Simple scalar paths
    $$("[data-path]", body).forEach((el) => {
      el.oninput = () => { setByPath(draft, el.dataset.path, el.value); commitDraftChange(false); };
      if (el.tagName === "SELECT") el.onchange = () => { setByPath(draft, el.dataset.path, el.value); commitDraftChange(false); };
    });
    $$("[data-bool-path]", body).forEach((el) => {
      el.onchange = () => { setByPath(draft, el.dataset.boolPath, el.checked); commitDraftChange(false); };
    });
    // Bilingual inputs
    $$("[data-bi-path]", body).forEach((el) => {
      el.oninput = () => {
        const cur = getByPath(draft, el.dataset.biPath);
        const next = cur && typeof cur === "object" ? { ...cur } : { th: cur || "", en: cur || "" };
        next[el.dataset.biLang] = el.value;
        setByPath(draft, el.dataset.biPath, next);
        commitDraftChange(false);
      };
    });
    // About paragraphs
    $$("[data-about-lang]", body).forEach((el) => {
      el.oninput = () => {
        if (!draft.about || typeof draft.about !== "object") draft.about = { th: [], en: [] };
        draft.about[el.dataset.aboutLang] = el.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
        commitDraftChange(false);
      };
    });
    // Array scalar fields
    $$("[data-arr]", body).forEach((el) => {
      const handler = () => {
        const arr = draft[el.dataset.arr];
        if (arr && arr[el.dataset.idx]) {
          arr[el.dataset.idx][el.dataset.key] = el.value;
          commitDraftChange(false);
        }
      };
      el.oninput = handler;
      if (el.tagName === "SELECT") el.onchange = handler;
    });
    $$("[data-arr-bool]", body).forEach((el) => {
      el.onchange = () => {
        const arr = draft[el.dataset.arrBool];
        if (arr && arr[el.dataset.idx]) { arr[el.dataset.idx][el.dataset.key] = el.checked; commitDraftChange(false); }
      };
    });
    $$("[data-arr-tags]", body).forEach((el) => {
      el.oninput = () => {
        const arr = draft[el.dataset.arrTags];
        if (arr && arr[el.dataset.idx]) {
          arr[el.dataset.idx].tags = el.value.split(",").map((s) => s.trim()).filter(Boolean);
          commitDraftChange(false);
        }
      };
    });
    $$("[data-exp-points]", body).forEach((el) => {
      el.oninput = () => {
        const item = draft.experience?.[el.dataset.expPoints];
        if (!item) return;
        if (!item.points || typeof item.points !== "object") item.points = { th: [], en: [] };
        item.points[el.dataset.biLang] = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
        commitDraftChange(false);
      };
    });

    // Skills items
    $$("[data-skill-name]", body).forEach((el) => {
      el.oninput = () => {
        const [gi, si] = el.dataset.skillName.split(".").map(Number);
        const it = draft.skills?.[gi]?.items?.[si];
        if (it) { it.name = el.value; commitDraftChange(false); }
      };
    });
    $$("[data-skill-lvl]", body).forEach((el) => {
      el.oninput = () => {
        const [gi, si] = el.dataset.skillLvl.split(".").map(Number);
        const it = draft.skills?.[gi]?.items?.[si];
        if (!it) return;
        if (el.value === "") delete it.level;
        else it.level = Math.max(0, Math.min(100, Number(el.value)));
        commitDraftChange(false);
      };
    });
    $$("[data-add-skill]", body).forEach((b) => {
      b.onclick = () => {
        const gi = Number(b.dataset.addSkill);
        draft.skills[gi].items.push({ name: "New Skill", level: 80 });
        commitDraftChange(true);
      };
    });
    $$("[data-del-skill]", body).forEach((b) => {
      b.onclick = () => {
        const [gi, si] = b.dataset.delSkill.split(".").map(Number);
        draft.skills[gi].items.splice(si, 1);
        commitDraftChange(true);
      };
    });

    // Add / Delete / Move array items
    const defaults = {
      facts: () => ({ icon: "heart", label: { th: "หัวข้อ", en: "Label" }, value: { th: "ข้อมูล", en: "Value" }, url: "" }),
      socials: () => ({ type: "website", url: "https://" }),
      likes: () => ({ emoji: "✨", title: { th: "หัวข้อ", en: "Title" }, text: { th: "คำอธิบาย", en: "Description" } }),
      stats: () => ({ value: "10+", label: { th: "โปรเจกต์", en: "Projects" } }),
      experience: () => ({ period: { th: "2567 – ปัจจุบัน", en: "2024 – Present" }, current: false, title: { th: "ตำแหน่ง", en: "Role" }, org: { th: "องค์กร", en: "Organization" }, points: { th: [], en: [] }, tags: [] }),
      skills: () => ({ group: { th: "กลุ่มทักษะ", en: "Skill Group" }, items: [{ name: "Skill", level: 80 }] }),
      projects: () => ({ emoji: "💻", image: "", title: { th: "ชื่อโปรเจกต์", en: "Project Title" }, desc: { th: "รายละเอียด", en: "Description" }, year: String(new Date().getFullYear()), category: "IT", tags: [], url: "", repo: "" }),
      gallery: () => ({ image: "", tag: { th: "ภาพกิจกรรม", en: "Showcase" }, title: { th: "ชื่อภาพ / ผลงาน", en: "Photo Title" }, caption: { th: "รายละเอียดสั้นๆ...", en: "Short caption..." } }),
      posts: () => ({ date: new Date().toISOString().slice(0, 10), emoji: "💡", tag: { th: "ไอที", en: "IT" }, title: { th: "หัวข้อบันทึก", en: "Note Title" }, body: { th: "เนื้อหา...", en: "Content..." } }),
      education: () => ({ period: { th: "", en: "" }, degree: { th: "ปริญญา / สาขา", en: "Degree" }, school: { th: "สถาบัน", en: "Institution" } }),
      certifications: () => ({ period: { th: "", en: "" }, degree: { th: "ใบรับรอง", en: "Certification" }, school: { th: "ผู้รับรอง", en: "Issuer" } }),
    };

    $$("[data-add]", body).forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.add;
        draft[k] = draft[k] || [];
        draft[k].push(defaults[k]());
        commitDraftChange(true);
      };
    });
    $$("[data-del]", body).forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.del;
        draft[k].splice(Number(b.dataset.idx), 1);
        commitDraftChange(true);
      };
    });
    $$("[data-move]", body).forEach((b) => {
      b.onclick = () => {
        moveItem(draft[b.dataset.move], Number(b.dataset.idx), Number(b.dataset.dir));
        commitDraftChange(true);
      };
    });

    // Image uploads (avatar, gallery & project covers)
    $$("[data-upload-target]", body).forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const t = L();
        App.toast(t.uploading);
        try {
          const up = await GH.uploadImageAsset(file, inp.dataset.prefix || "img", Number(inp.dataset.maxdim || 640));
          App.setTempImage(up.path, up.previewDataUrl);
          setByPath(draft, inp.dataset.uploadTarget, up.path);
          commitDraftChange(true);
          App.toast(`✓ ${up.path} (${Math.round(up.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(err.message || "Upload failed");
        }
      };
    });
    $$("[data-upload-proj]", body).forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const idx = Number(inp.dataset.uploadProj);
        App.toast(L().uploading);
        try {
          const up = await GH.uploadImageAsset(file, `project-${idx + 1}`, 1200);
          App.setTempImage(up.path, up.previewDataUrl);
          draft.projects[idx].image = up.path;
          commitDraftChange(true);
          App.toast(`✓ ${up.path} (${Math.round(up.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(err.message || "Upload failed");
        }
      };
    });
    $$("[data-upload-gal]", body).forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const idx = Number(inp.dataset.uploadGal);
        App.toast(L().uploading);
        try {
          const up = await GH.uploadImageAsset(file, `gallery-${idx + 1}`, 1200);
          App.setTempImage(up.path, up.previewDataUrl);
          draft.gallery[idx].image = up.path;
          commitDraftChange(true);
          App.toast(`✓ ${up.path} (${Math.round(up.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(err.message || "Upload failed");
        }
      };
    });

    // Security tab bindings
    const idleSel = $("#idle-select", body);
    if (idleSel) idleSel.onchange = () => { GH.setIdleMinutes(idleSel.value); App.toast("✓"); };

    const secLock = $("#sec-lock-btn", body);
    if (secLock) secLock.onclick = () => { GH.lockSession("manual"); closeStudio(); };

    const secWipe = $("#sec-wipe-btn", body);
    if (secWipe) secWipe.onclick = () => { GH.signOutAndWipe(); closeStudio(); App.toast("✓"); };

    const pinForm = $("#change-pin-form", body);
    if (pinForm) {
      pinForm.onsubmit = async (e) => {
        e.preventDefault();
        const p1 = $("#new-pin-1", body).value;
        const p2 = $("#new-pin-2", body).value;
        if (p1.length < 8) { App.toast(L().err_pin_short); return; }
        if (p1 !== p2) { App.toast(L().err_pin_mismatch); return; }
        try {
          await GH.changePin(p1);
          pinForm.reset();
          renderTabBody();
          App.toast("✓ AES-256-GCM Vault Updated");
        } catch (err) { App.toast(err.message); }
      };
    }

    const loadRevs = $("#btn-load-revs", body);
    if (loadRevs) {
      loadRevs.onclick = async () => {
        loadRevs.disabled = true;
        try {
          revisions = await GH.fetchCommitHistory(12);
          revLoaded = true;
          renderTabBody();
        } catch (err) { App.toast(err.message); loadRevs.disabled = false; }
      };
    }
    $$("[data-restore-sha]", body).forEach((b) => {
      b.onclick = async () => {
        try {
          const hist = await GH.fetchProfileAtCommit(b.dataset.restoreSha);
          draft = hist;
          commitDraftChange(true);
          activeTab = "general";
          renderStudio();
          App.toast("✓ Restored into draft — click Publish to save");
        } catch (err) { App.toast(err.message); }
      };
    });

    const expBtn = $("#btn-export-json", body);
    if (expBtn) {
      expBtn.onclick = () => {
        const blob = new Blob([JSON.stringify(Sec.validateProfile(draft), null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `proflies-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      };
    }
    const impInp = $("#inp-import-json", body);
    if (impInp) {
      impInp.onchange = async () => {
        const file = impInp.files?.[0];
        if (!file) return;
        try {
          const txt = await file.text();
          draft = Sec.validateProfile(JSON.parse(txt));
          commitDraftChange(true);
          App.toast("✓ Imported into draft");
        } catch (err) { App.toast("Invalid JSON file"); }
      };
    }
  }

  function summarizeDiff(baseObj, nextObj) {
    const keys = ["name", "role", "tagline", "photo", "personal", "facts", "contact", "socials", "stats", "likes", "about", "experience", "skills", "projects", "posts", "education", "certifications", "defaultPet", "defaultStyle"];
    return keys.filter((k) => JSON.stringify(baseObj?.[k]) !== JSON.stringify(nextObj?.[k]));
  }

  async function handlePublish() {
    const t = L();
    const base = baselineJson ? JSON.parse(baselineJson) : {};
    const changed = summarizeDiff(base, draft);
    if (changed.length) {
      const promptMsg = App.getLang() === "en"
        ? `Ready to commit changes to GitHub (${changed.join(", ")})?`
        : `ยืนยันการบันทึกข้อมูลขึ้น GitHub (${changed.length} ส่วน: ${changed.join(", ")})?`;
      if (!confirm(promptMsg)) return;
    }
    const btn = $("#studio-publish");
    const msg = ($("#commit-msg")?.value || "").trim() || `Update ${changed.join(", ") || "profile"} via Admin Studio`;
    btn.disabled = true;
    btn.textContent = t.publishing;
    try {
      const res = await GH.commitProfile(draft, msg);
      draft = JSON.parse(JSON.stringify(res.profile));
      baselineJson = JSON.stringify(res.profile);
      App.setProfile(draft, { applyPet: true, applyStyle: true });
      revLoaded = false;
      updateDirtyIndicator();
      updateAdminChrome();
      App.toast(t.saved_ok);
      pollPagesBuild(res.commitSha);
    } catch (err) {
      if (err.message === "SHA_CONFLICT") {
        if (confirm(`${t.err_conflict}\n\nOK = Load latest from GitHub / Cancel = Keep editing`)) {
          const live = await GH.fetchLiveProfileFromApi();
          draft = live.profile;
          baselineJson = JSON.stringify(live.profile);
          App.setProfile(draft);
          renderTabBody();
        }
      } else {
        App.toast(mapAuthError(err));
      }
    } finally {
      if ($("#studio-publish")) {
        $("#studio-publish").disabled = false;
        $("#studio-publish").textContent = t.publish;
      }
    }
  }

  async function pollPagesBuild(targetCommit) {
    if (!targetCommit) return;
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 8000));
      if (!GH.isAuthenticated()) return;
      const b = await GH.fetchPagesBuildStatus();
      if (b && b.commit === targetCommit && b.status === "built") {
        App.toast(L().pages_built);
        return;
      }
      if (b && b.status === "errored") return;
    }
  }

  /* ---------- wire global triggers ---------- */
  $("#admin-btn")?.addEventListener("click", openAuthModal);
  $("#footer-admin-btn")?.addEventListener("click", openAuthModal);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
      e.preventDefault();
      openAuthModal();
    }
    if (e.key === "Escape") {
      if (studioOpen) closeStudio();
      else if (authOpen) closeAuthModal();
    }
  });

  GH.onSessionChange((ev) => {
    updateAdminChrome();
    if (ev.type === "locked") {
      closeStudio();
      if (ev.reason === "idle") App.toast(L().locked_idle);
    }
  });

  window.addEventListener("profile:lang", () => {
    updateAdminChrome();
    if (authOpen) renderAuthModal();
    if (studioOpen) renderStudio();
  });

  updateAdminChrome();
})();
