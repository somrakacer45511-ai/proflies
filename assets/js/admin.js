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
        "กดปุ่มด้านล่างเพื่อเปิดหน้าสร้าง Token ของ GitHub (Fine-grained)",
        "ตรง Repository access: เปลี่ยนจาก Public เป็น Only select repositories → เลือก proflies",
        "เปิดเมนู Permissions → Repository permissions → หา Contents แล้วตั้งเป็น Read and write (สำคัญมาก!)",
        "กด Generate token แล้วนำมาวางด้านล่าง (หรือใช้ Classic PAT ที่ติ๊กช่อง repo)",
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
      err_no_contents_write: "Token ของคุณขาดสิทธิ์ Contents: Read and write (GitHub แจ้ง Resource not accessible by personal access token) จึงยังเขียนไฟล์ขึ้น repo proflies ไม่ได้",
      staged_local_fallback: "⚠️ Token ยังไม่มีสิทธิ์เขียนขึ้น GitHub — ระบบใส่ภาพตัวอย่างในร่างให้อัตโนมัติแล้ว กรุณาอัปเดต Token (ตั้ง Contents: Read and write)",
      open_token_settings: "ตั้งค่า Token ใหม่ ↗",
      fix_token_btn: "🔑 วาง Token ใหม่ (เก็บงานที่แก้ไว้)",
      use_local_temp: "💾 ใช้โหมดบันทึกในเครื่องชั่วคราว",
      err_pin_short: "กรุณาตั้งรหัส PIN อย่างน้อย 8 ตัวอักษร",
      err_pin_mismatch: "รหัส PIN ทั้งสองช่องไม่ตรงกัน",
      err_conflict: "พบการแก้ไขใหม่บน GitHub ระหว่างที่คุณกำลังแก้ กรุณาโหลดข้อมูลล่าสุดก่อน",
      load_revs: "โหลดประวัติการแก้ไขจาก GitHub",
      restore_rev: "กู้คืนเวอร์ชันนี้",
      export_json: "ส่งออกไฟล์สำรอง (.json)",
      import_json: "นำเข้าไฟล์ (.json)",
      change_pin_btn: "บันทึก / เปลี่ยนรหัส PIN Vault",
      local_mode_btn: "🛠️ เปิด Studio แก้ไขและอัปโหลดรูปบนเว็บไซต์",
      local_mode_desc: "อัปโหลดรูปได้สูงสุด 100 MB (บีบอัดเป็น WebP อัตโนมัติ) และบันทึกอยู่ในเว็บไซต์นี้ทันทีโดยไม่ต้องเชื่อมต่อ GitHub",
      site_studio_title: "จัดการข้อมูลและรูปภาพบนเว็บไซต์",
      site_studio_sub: "แก้ไขข้อความ เปลี่ยนภาพโปรไฟล์ และอัปโหลดรูปผลงานได้โดยตรงในเว็บเดียว",
      github_adv_title: "ตัวเลือกขั้นสูง: เชื่อมต่อ GitHub Sync (สำหรับซิงก์ข้ามเครื่อง)",
      quota_tpl: "📦 คลังรูปในเว็บ: {used} / {max} MB ({n} รูป)",
      confirm_reset_site: "ต้องการล้างรูปที่อัปโหลดและการแก้ไขทั้งหมด เพื่อกลับไปใช้ข้อมูลเว็บตั้งต้นใช่หรือไม่?",
      local_banner: "💾 โหมดบันทึกในเว็บไซต์",
      local_save: "💾 บันทึกบนเว็บไซต์",
      local_saved_ok: "บันทึกข้อมูลและรูปลงในเว็บไซต์เรียบร้อยแล้ว ✓",
      local_reset: "ล้างค่ากลับเป็นเว็บตั้งต้น",
      local_storage_full: "พื้นที่คลังภาพเต็ม 100 MB แล้ว กรุณาลบรูปที่ไม่ได้ใช้ก่อนเพิ่มใหม่",
      sync_github_btn: "เข้าสู่ระบบ GitHub เพื่อเผยแพร่",
      preset_pick: "เลือกด่วนจากคลังภาพในเว็บ:",
      set_cover: "ตั้งเป็นปก",
      cover_badge: "ภาพปก",
      add_imgs: "+ เพิ่มหลายรูป",
      add_img_url: "+ เพิ่ม URL รูป",
      clear_img: "ล้างภาพ",
      dup: "ทำซ้ำ",
      search_ph: "ค้นหาชื่อรายการ แท็ก หรือรายละเอียด...",
      clear_filter: "ล้างคำค้น",
      confirm_del: "ต้องการลบรายการนี้ใช่หรือไม่?",
      confirm_del_img: "ต้องการนำภาพนี้ออกจากรายการใช่หรือไม่?",
      added_imgs: "เพิ่มภาพสำเร็จ {n} รูป ✓",
      deck_full: "ครบ 8 รูปแล้ว (เต็มจำนวน)",
      run_health: "ตรวจสุขภาพระบบทั้งหมด",
      health_running: "กำลังตรวจสอบระบบและรูปภาพ...",
    },
    en: {
      admin_btn: "Admin",
      admin_unlocked: "Edit Mode",
      unlock_title: "Unlock GitHub Sync",
      unlock_sub: "Enter your Master PIN to decrypt your GitHub token from the local AES-256-GCM vault.",
      login_title: "Owner Sign In (GitHub)",
      login_sub: "Optional: connect a GitHub token only if you want to commit changes back to the repository.",
      guide_title: "How to create a minimal-scope token (~30 sec):",
      guide_steps: [
        "Click the button below to open GitHub's Fine-grained Token page",
        "Under Repository access, change Public to Only select repositories → proflies",
        "Open Permissions → Repository permissions → set Contents to Read and write (required!)",
        "Generate the token and paste it below (or use a Classic PAT with repo checked)",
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
      err_no_contents_write: "Your GitHub token is missing 'Contents: Read and write' permission on proflies (Resource not accessible by personal access token).",
      staged_local_fallback: "⚠️ Saved image to Website Storage (100 MB vault) instead of GitHub because Token lacks write permission.",
      open_token_settings: "Fix Token Permissions ↗",
      fix_token_btn: "🔑 Paste New Token (Keep Draft)",
      use_local_temp: "💾 Switch to Website Storage (100 MB)",
      err_pin_short: "Master PIN must be at least 8 characters",
      err_pin_mismatch: "PIN confirmation does not match",
      err_conflict: "Remote file changed on GitHub while editing. Reload latest before saving.",
      load_revs: "Load Commit History",
      restore_rev: "Restore",
      export_json: "Export Backup (.json)",
      import_json: "Import (.json)",
      change_pin_btn: "Save / Update Vault PIN",
      local_mode_btn: "🛠️ Open Website Studio (No GitHub Needed)",
      local_mode_desc: "Upload images (up to 100 MB, auto-compressed to WebP) and save directly on this site without any GitHub token.",
      site_studio_title: "Website Content & Media Studio",
      site_studio_sub: "Edit text, swap portraits, and upload photos directly inside this website.",
      github_adv_title: "Advanced (Optional): Connect GitHub Sync",
      quota_tpl: "📦 Media Vault: {used} / {max} MB ({n} files)",
      confirm_reset_site: "Clear all uploaded images & edits and revert to default site data?",
      local_banner: "💾 Website Storage Mode",
      local_save: "💾 Save to Website",
      local_saved_ok: "Saved profile & images to website storage ✓",
      local_reset: "Reset to default site",
      local_storage_full: "Media quota exceeded (100 MB limit). Remove unused images first.",
      sync_github_btn: "Sign in to GitHub to Publish",
      preset_pick: "Quick pick from site library:",
      set_cover: "Set Cover",
      cover_badge: "Cover",
      add_imgs: "+ Add images",
      add_img_url: "+ Add image URL",
      clear_img: "Clear image",
      dup: "Duplicate",
      search_ph: "Filter items by title, tag, or description...",
      clear_filter: "Clear",
      confirm_del: "Delete this item?",
      confirm_del_img: "Remove this image from the deck?",
      added_imgs: "Added {n} image(s) ✓",
      deck_full: "Gallery limit reached (max 8 images)",
      run_health: "Run Full System Check",
      health_running: "Checking system & assets...",
    },
  };

  const PRESET_ASSETS = [
    { src: "assets/img/showcase-it.svg", label: "IT" },
    { src: "assets/img/showcase-camera.svg", label: "Cam" },
    { src: "assets/img/showcase-vet.svg", label: "Vet" },
    { src: "assets/img/showcase-field.svg", label: "Field" },
    { src: "assets/img/avatar.webp", label: "Photo" },
    { src: "assets/img/avatar-cutout.webp", label: "Cutout" },
    { src: "assets/img/sticker-tech.webp", label: "Tech" },
    { src: "assets/img/sticker-repair.webp", label: "Repair" },
    { src: "assets/img/sticker-laptop.webp", label: "Laptop" },
    { src: "assets/img/sticker-tea.webp", label: "Tea" },
    { src: "assets/img/sticker-thumbsup.webp", label: "OK" },
    { src: "assets/img/sticker-think.webp", label: "Think" },
    { src: "assets/img/sticker-happy.webp", label: "Hi" },
  ];

  const L = () => (App.getLang() === "en" ? TEXT.en : TEXT.th);
  const biTxt = (th, en) => (App.getLang() === "en" ? en : th);
  const biGet = (v, lang) => (v && typeof v === "object" ? v[lang] || "" : v || "");
  const resolveSafeImg = (src) => (typeof App.resolveImg === "function" ? App.resolveImg(src) : (Sec.resolveImgUrl ? Sec.resolveImgUrl(src) : Sec.safeImgUrl(src)));
  const formatQuota = () => {
    const st = Sec.getMediaStats ? Sec.getMediaStats() : { bytes: 0, maxBytes: 100 * 1024 * 1024, count: 0 };
    const mb = (st.bytes / (1024 * 1024)).toFixed(st.bytes > 0 && st.bytes < 1024 * 1024 ? 2 : 1);
    const maxMb = Math.round((st.maxBytes || 100 * 1024 * 1024) / (1024 * 1024));
    return L().quota_tpl.replace("{used}", mb).replace("{max}", maxMb).replace("{n}", st.count || 0);
  };

  let rootEl = $("#admin-root");
  let authOpen = false;
  let studioOpen = false;
  let localMode = false;
  let activeTab = "general";
  let draft = null;
  let baselineJson = "";
  let forceTokenSetup = false;
  let revisions = [];
  let revLoaded = false;
  let healthResults = null;
  let healthBusy = false;
  let lockoutTimer = null;
  let workFilter = "";
  let portfolioFilter = "";
  let studioWriteError = "";

  const stopLockoutTimer = () => { if (lockoutTimer) { clearInterval(lockoutTimer); lockoutTimer = null; } };
  const isDirty = () => Boolean(draft) && JSON.stringify(draft) !== baselineJson;

  /* ---------- header / banner sync ---------- */
  function updateAdminChrome() {
    const authed = GH.isAuthenticated();
    const hasLocal = Sec.hasLocalProfile && Sec.hasLocalProfile();
    document.body.classList.toggle("is-editing", Boolean(authed || hasLocal));
    const hdrBtn = $("#admin-btn");
    const hdrIcon = $("#admin-btn-icon");
    if (hdrBtn && hdrIcon) {
      hdrBtn.classList.toggle("is-unlocked", authed || hasLocal);
      hdrIcon.textContent = authed ? "🔓" : (hasLocal ? "🛠️" : "🔐");
      hdrBtn.setAttribute("aria-label", authed ? L().admin_unlocked : L().admin_btn);
      hdrBtn.title = authed ? L().admin_unlocked : L().admin_btn;
    }

    let banner = $(".admin-banner");
    if (authed || hasLocal) {
      if (!banner) {
        banner = document.createElement("div");
        banner.className = "admin-banner";
        document.body.appendChild(banner);
      }
      if (authed) {
        banner.classList.remove("is-local");
        const s = GH.getSessionInfo();
        banner.innerHTML = `
          <span>🔓 @${esc(s?.login || CFG.owner)}${isDirty() ? " *" : ""}</span>
          <button type="button" data-act="open-studio">${esc(L().admin_unlocked)}</button>
          <button type="button" data-act="lock">${esc(L().lock_now)}</button>
        `;
      } else {
        banner.classList.add("is-local");
        banner.innerHTML = `
          <span>${esc(L().local_banner)}${isDirty() ? " *" : ""}</span>
          <button type="button" data-act="open-local">${esc(L().admin_unlocked)}</button>
          <button type="button" data-act="open-auth">GitHub</button>
          <button type="button" data-act="reset-local">${esc(L().local_reset)}</button>
        `;
      }
      banner.onclick = async (e) => {
        const b = e.target.closest("button[data-act]");
        if (!b) return;
        if (b.dataset.act === "open-studio") openStudio(false);
        if (b.dataset.act === "open-local") openStudio(true);
        if (b.dataset.act === "open-auth") { authOpen = true; forceTokenSetup = false; renderAuthModal(); }
        if (b.dataset.act === "lock") { GH.lockSession("manual"); closeStudio(); }
        if (b.dataset.act === "reset-local") {
          const st = Sec.getMediaStats ? Sec.getMediaStats() : { count: 0 };
          if ((st.count > 0 || isDirty()) && !confirm(L().confirm_reset_site)) return;
          if (Sec.clearSiteProfile) await Sec.clearSiteProfile();
          else Sec.clearLocalProfile();
          Sec.clearDraft();
          draft = null;
          localMode = false;
          closeStudio();
          await App.reloadFromStore(true);
          updateAdminChrome();
          App.toast("✓ " + L().local_reset);
        }
      };
    } else if (banner) {
      banner.remove();
    }
  }

  /* ---------- Auth Modal ---------- */
  function openAuthModal() {
    if (GH.isAuthenticated()) { openStudio(false); return; }
    authOpen = true;
    forceTokenSetup = false;
    renderAuthModal();
  }

  function closeAuthModal() {
    stopLockoutTimer();
    authOpen = false;
    const modal = $("#auth-modal");
    if (modal) {
      if (typeof App.closeModal === "function") App.closeModal(modal);
      modal.remove();
    }
  }

  function mapAuthError(err) {
    const t = L();
    if (!err) return "Error";
    if (err.message === "MEDIA_QUOTA_EXCEEDED") return t.local_storage_full;
    if (err.message === "FILE_TOO_LARGE") return biTxt("ไฟล์ภาพมีขนาดใหญ่เกิน 20 MB", "Image file exceeds 20 MB limit");
    if (err.message === "UNSUPPORTED_TYPE") return biTxt("รองรับเฉพาะไฟล์ JPG, PNG และ WebP เท่านั้น", "Only JPG, PNG, and WebP images are supported");
    if (err.message === "BAD_PIN") return t.err_bad_pin.replace("{n}", err.failInfo?.fails || "?");
    if (err.message === "VAULT_WIPED") return t.err_vault_wiped;
    if (err.message === "LOCKED_OUT") return t.err_locked_out.replace("{s}", Math.ceil((err.lockedMs || 0) / 1000));
    if (err.message === "BAD_CREDENTIALS" || err.message === "INVALID_TOKEN_FORMAT") return t.err_bad_token;
    if (err.message === "UNAUTHORIZED_OWNER") return `${t.err_not_owner} (@${err.login || "?"})`;
    if (err.message === "NO_PUSH_PERMISSION") return t.err_no_push;
    if (err.message === "TOKEN_NO_CONTENTS_WRITE" || err.message === "NO_WRITE_PERMISSION" || /resource not accessible by personal access token/i.test(err.message || "")) {
      return t.err_no_contents_write;
    }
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
    stopLockoutTimer();
    let modal = $("#auth-modal");
    const isNew = !modal;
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
    const openAdv = Boolean(errorMsg || forceTokenSetup);

    const siteBoxHtml = `
      <div class="auth-head">
        <span class="auth-badge">🛠️</span>
        <div><h2>${esc(t.site_studio_title)}</h2></div>
      </div>
      <p class="auth-sub">${esc(t.site_studio_sub)}</p>
      <div class="auth-site-box">
        <div class="quota-pill" id="auth-quota-pill">${esc(formatQuota())}</div>
        <button type="button" class="btn btn-primary auth-site-btn" id="enter-local-mode">${esc(t.local_mode_btn)}</button>
        <p>${esc(t.local_mode_desc)}</p>
      </div>`;

    if (hasVault) {
      const waitSec = Math.ceil(guard.lockedMs / 1000);
      modal.innerHTML = `
        <div class="modal-card auth-card">
          <button type="button" class="modal-close" id="auth-close" aria-label="${esc(t.close)}">✕</button>
          ${siteBoxHtml}
          <details class="auth-advanced"${openAdv ? " open" : ""}>
            <summary>${esc(t.github_adv_title)}</summary>
            <p class="auth-sub">${esc(t.unlock_title)}${meta?.login ? ` (@${esc(meta.login)})` : ""} — ${esc(t.unlock_sub)}</p>
            ${errorMsg ? `<div class="adm-error" role="alert">${esc(errorMsg)}</div>` : ""}
            ${waitSec > 0 ? `<div class="adm-warn" id="unlock-cooldown">${esc(t.err_locked_out.replace("{s}", waitSec))}</div>` : ""}
            <form id="unlock-form" autocomplete="off">
              <div class="adm-field">
                <label for="vault-pin">${esc(t.pin_label)}</label>
                <input class="adm-input" type="password" id="vault-pin" required minlength="8" autocomplete="current-password" ${waitSec > 0 ? "disabled" : ""} />
              </div>
              <div class="auth-actions">
                <button type="submit" class="btn btn-primary" id="unlock-submit" ${waitSec > 0 ? "disabled" : ""}>${esc(t.unlock_btn)}</button>
                <button type="button" class="link-btn" id="switch-to-token">${esc(t.reset_vault)}</button>
              </div>
            </form>
          </details>
        </div>`;

      if (waitSec > 0) {
        lockoutTimer = setInterval(() => {
          const rem = Math.ceil((Sec.getGuardStatus().lockedMs || 0) / 1000);
          const warnEl = $("#unlock-cooldown", modal);
          if (rem <= 0) {
            stopLockoutTimer();
            if (warnEl) warnEl.remove();
            const pinEl = $("#vault-pin", modal);
            const subEl = $("#unlock-submit", modal);
            if (pinEl) { pinEl.disabled = false; pinEl.focus(); }
            if (subEl) subEl.disabled = false;
            return;
          }
          if (warnEl) warnEl.textContent = L().err_locked_out.replace("{s}", rem);
        }, 1000);
      }

      $("#auth-close", modal).onclick = closeAuthModal;
      modal.onclick = (e) => { if (e.target === modal) closeAuthModal(); };
      $("#enter-local-mode", modal).onclick = () => { closeAuthModal(); openStudio(true); };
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
      const focusEl = openAdv ? (waitSec > 0 ? $("#auth-close", modal) : $("#vault-pin", modal)) : $("#enter-local-mode", modal);
      if (isNew && typeof App.openModal === "function") App.openModal(modal, focusEl);
    } else {
      const fineUrl = "https://github.com/settings/personal-access-tokens/new";
      modal.innerHTML = `
        <div class="modal-card auth-card">
          <button type="button" class="modal-close" id="auth-close" aria-label="${esc(t.close)}">✕</button>
          ${siteBoxHtml}
          <details class="auth-advanced"${openAdv ? " open" : ""}>
            <summary>${esc(t.github_adv_title)}</summary>
            <p class="auth-sub">${esc(t.login_title)} — ${esc(t.login_sub)}</p>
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
          </details>
        </div>`;

      $("#auth-close", modal).onclick = closeAuthModal;
      modal.onclick = (e) => { if (e.target === modal) closeAuthModal(); };
      $("#enter-local-mode", modal).onclick = () => { closeAuthModal(); openStudio(true); };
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
      const focusEl = openAdv ? $("#gh-token", modal) : $("#enter-local-mode", modal);
      if (isNew && typeof App.openModal === "function") App.openModal(modal, focusEl);
    }
  }

  async function afterLoginSuccess() {
    closeAuthModal();
    localMode = false;
    studioWriteError = "";
    try {
      const live = await GH.fetchLiveProfileFromApi();
      baselineJson = JSON.stringify(live.profile);
      const localObj = Sec.loadLocalProfile ? Sec.loadLocalProfile() : null;
      const savedDraft = localObj || Sec.loadDraft();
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
    openStudio(false);
  }

  /* ---------- Studio Drawer ---------- */
  function openStudio(asLocal = false) {
    if (asLocal && !GH.isAuthenticated()) {
      localMode = true;
    } else if (GH.isAuthenticated()) {
      localMode = false;
    } else {
      openAuthModal();
      return;
    }
    if (!draft) {
      const saved = localMode && Sec.loadLocalProfile ? Sec.loadLocalProfile() : null;
      draft = saved || App.getProfile();
      baselineJson = JSON.stringify(draft);
    }
    studioOpen = true;
    document.body.classList.add("is-editing");
    renderStudio();
  }

  function closeStudio() {
    studioOpen = false;
    const el = $("#studio-backdrop");
    if (el) {
      if (typeof App.closeModal === "function") App.closeModal(el);
      el.remove();
    }
    updateAdminChrome();
  }

  function commitDraftChange(rerenderStudio = false) {
    Sec.saveDraft(draft);
    const body = $("#studio-body");
    const prevScroll = body ? body.scrollTop : 0;
    App.setProfile(draft);
    updateDirtyIndicator();
    updateAdminChrome();
    if (rerenderStudio) {
      renderTabBody();
      const newBody = $("#studio-body");
      if (newBody) newBody.scrollTop = prevScroll;
    }
  }

  function refreshStudioQuota() {
    const label = formatQuota();
    ["#studio-quota", "#auth-quota-pill", "#sec-quota-pill"].forEach((sel) => {
      const el = $(sel);
      if (el) el.textContent = label;
    });
  }

  function updateDirtyIndicator() {
    const el = $("#studio-dirty");
    if (!el) return;
    const t = L();
    const dirtyMsg = localMode
      ? (App.getLang() === "en" ? "Unsaved website changes" : "มีข้อมูลที่ยังไม่ได้บันทึกลงเว็บไซต์")
      : t.dirty;
    el.textContent = isDirty() ? dirtyMsg : (localMode ? t.local_banner : t.synced);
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

  function ensureImagesList(item) {
    if (!item) return [];
    const list = [];
    const push = (x) => {
      const s = String(x || "").trim();
      if (s && Sec.safeImgUrl(s) && !list.includes(s)) list.push(s);
    };
    if (item.image) push(item.image);
    if (Array.isArray(item.images)) item.images.forEach(push);
    item.images = list;
    return list;
  }

  function renderPresetBar(targetType, targetKey, idx = -1) {
    const t = L();
    return `<div class="preset-box">
      <span class="preset-label">${esc(t.preset_pick)}</span>
      <div class="preset-bar">
        ${PRESET_ASSETS.map((a) => `<button type="button" class="preset-btn" data-preset-type="${esc(targetType)}" data-preset-key="${esc(targetKey)}" data-preset-idx="${idx}" data-preset-src="${esc(a.src)}" title="${esc(a.label)}"><img src="${esc(a.src)}" alt="${esc(a.label)}" /></button>`).join("")}
      </div>
    </div>`;
  }

  function renderImgDeck(scope, idx, item) {
    const t = L();
    const list = ensureImagesList(item);
    return `
      <div class="adm-field">
        <div class="photo-preview-row">
          <label class="btn btn-ghost btn-sm">
            ${esc(t.add_imgs)}
            <input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-deck-upload="${esc(scope)}" data-deck-idx="${idx}" />
          </label>
          <button type="button" class="btn btn-ghost btn-sm" data-deck-addurl="${esc(scope)}" data-deck-idx="${idx}">${esc(t.add_img_url)}</button>
        </div>
        ${list.length ? `<div class="img-deck">
          ${list.map((src, di) => `
            <div class="img-deck-item${di === 0 ? " is-cover" : ""}">
              <img src="${esc(resolveSafeImg(src))}" alt="" />
              ${di === 0 ? `<span class="img-cover-pill">${esc(t.cover_badge)}</span>` : ""}
              <div class="img-deck-actions">
                ${di > 0 ? `<button type="button" data-deck-cover="${esc(scope)}" data-deck-idx="${idx}" data-deck-pos="${di}" title="${esc(t.set_cover)}">★</button>` : ""}
                <button type="button" data-deck-move="${esc(scope)}" data-deck-idx="${idx}" data-deck-pos="${di}" data-dir="-1" title="←">‹</button>
                <button type="button" data-deck-move="${esc(scope)}" data-deck-idx="${idx}" data-deck-pos="${di}" data-dir="1" title="→">›</button>
                <button type="button" class="del" data-deck-del="${esc(scope)}" data-deck-idx="${idx}" data-deck-pos="${di}" title="${esc(t.remove)}">✕</button>
              </div>
            </div>`).join("")}
        </div>` : ""}
      </div>`;
  }

  async function runSystemHealthCheck(prof) {
    const lang = App.getLang();
    const checks = [];
    const safeProf = Sec.validateProfile(prof || {});
    const reqOk = Boolean(biGet(safeProf.name, "th") && biGet(safeProf.role, "th"));
    checks.push({
      ok: reqOk,
      label: lang === "en" ? "Profile Schema (name, role, contact)" : "โครงสร้างข้อมูลหลัก (ชื่อ, ตำแหน่ง, ติดต่อ)",
      detail: `${(safeProf.experience || []).length} exp · ${(safeProf.skills || []).length} skills · ${(safeProf.projects || []).length} projects · ${(safeProf.gallery || []).length} gallery`,
    });

    const imgs = new Set();
    if (safeProf.photo) imgs.add(safeProf.photo);
    if (safeProf.altPhoto) imgs.add(safeProf.altPhoto);
    (safeProf.projects || []).forEach((p) => { if (p.image) imgs.add(p.image); (p.images || []).forEach((u) => imgs.add(u)); });
    (safeProf.gallery || []).forEach((g) => { if (g.image) imgs.add(g.image); (g.images || []).forEach((u) => imgs.add(u)); });
    const imgArr = Array.from(imgs);
    let broken = [];
    await Promise.all(imgArr.map((src) => new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve();
      im.onerror = () => { broken.push(src); resolve(); };
      im.src = resolveSafeImg(src);
    })));
    checks.push({
      ok: broken.length === 0,
      label: lang === "en" ? `Image Assets (${imgArr.length - broken.length}/${imgArr.length} loaded)` : `ความสมบูรณ์ไฟล์ภาพ (${imgArr.length - broken.length}/${imgArr.length} ภาพโหลดได้)`,
      detail: broken.length ? broken.slice(0, 3).join(", ") : (lang === "en" ? "All images verified" : "ภาพทุกรายการเปิดได้ครบถ้วน"),
    });

    let missEn = 0;
    const chkBi = (v) => { if (v && typeof v === "object" && !Array.isArray(v) && v.th && !v.en) missEn++; };
    const chkArrBi = (v) => { if (v && typeof v === "object" && (v.th || []).length && !(v.en || []).length) missEn++; };
    chkBi(safeProf.name); chkBi(safeProf.role); chkBi(safeProf.tagline);
    chkBi(safeProf.personal?.birthdate); chkBi(safeProf.personal?.age); chkBi(safeProf.personal?.interests); chkBi(safeProf.personal?.hobbies);
    chkBi(safeProf.contact?.location);
    chkArrBi(safeProf.about);
    (safeProf.facts || []).forEach((f) => { chkBi(f.label); chkBi(f.value); });
    (safeProf.likes || []).forEach((l) => { chkBi(l.title); chkBi(l.text); });
    (safeProf.stats || []).forEach((s) => chkBi(s.label));
    (safeProf.experience || []).forEach((x) => { chkBi(x.title); chkBi(x.org); chkBi(x.period); chkArrBi(x.points); });
    (safeProf.skills || []).forEach((g) => { chkBi(g.group); (g.items || []).forEach((it) => chkBi(it.name)); });
    (safeProf.projects || []).forEach((p) => { chkBi(p.title); chkBi(p.desc); });
    (safeProf.gallery || []).forEach((g) => { chkBi(g.tag); chkBi(g.title); chkBi(g.caption); });
    (safeProf.posts || []).forEach((p) => { chkBi(p.tag); chkBi(p.title); chkBi(p.body); });
    (safeProf.education || []).forEach((e) => { chkBi(e.degree); chkBi(e.school); chkBi(e.period); });
    (safeProf.certifications || []).forEach((c) => { chkBi(c.degree); chkBi(c.school); chkBi(c.period); });
    checks.push({
      ok: missEn === 0,
      label: lang === "en" ? "Bilingual Coverage (TH / EN)" : "ความครบถ้วนสองภาษา (TH / EN)",
      detail: missEn === 0 ? (lang === "en" ? "Complete TH & EN entries" : "ครบถ้วนทั้งไทยและอังกฤษ") : (lang === "en" ? `${missEn} field(s) missing EN` : `ขาดข้อความภาษาอังกฤษ ${missEn} ช่อง`),
    });

    const jsonStr = JSON.stringify(safeProf);
    const idbMatches = jsonStr.match(/idb:\/\/img\/[a-z0-9._-]+/gi) || [];
    const hasDataUrl = /data:image\//i.test(jsonStr);
    const mStats = Sec.getMediaStats ? Sec.getMediaStats() : { bytes: 0, maxBytes: 100 * 1024 * 1024, count: 0, idbReady: false };
    const usedMb = (mStats.bytes / (1024 * 1024)).toFixed(mStats.bytes > 0 && mStats.bytes < 1024 * 1024 ? 2 : 1);
    const maxMb = Math.round((mStats.maxBytes || 100 * 1024 * 1024) / (1024 * 1024));
    const overQuota = (mStats.bytes || 0) > (mStats.maxBytes || 100 * 1024 * 1024);
    const hasLocal = Sec.hasLocalProfile && Sec.hasLocalProfile();
    checks.push({
      ok: !overQuota && (mStats.idbReady || jsonStr.length < 900000),
      label: lang === "en" ? "Website Storage & IndexedDB (100 MB)" : "หน่วยความจำเว็บไซต์ (IndexedDB 100 MB)",
      detail: `${usedMb} / ${maxMb} MB (${mStats.count || 0} ${lang === "en" ? "media file(s)" : "รูป"}) · ${hasLocal ? (lang === "en" ? "Saved in website storage" : "บันทึกข้อมูลอยู่ในเว็บไซต์นี้") : (lang === "en" ? "Synced with profile.json" : "อ้างอิงจาก profile.json")}`,
    });

    checks.push({
      ok: (!hasDataUrl && idbMatches.length === 0) || !GH.isAuthenticated(),
      label: lang === "en" ? "Media Vault & Asset Hygiene" : "คลังภาพและไฟล์รูปภาพ",
      detail: (idbMatches.length || hasDataUrl)
        ? (GH.isAuthenticated()
            ? (lang === "en" ? "Contains website uploaded image(s) — auto-uploaded on GitHub Publish" : "มีภาพในคลังเว็บ — จะอัปโหลดเป็นไฟล์ขึ้น GitHub เมื่อกดบันทึก")
            : (lang === "en" ? `Stored cleanly in IndexedDB binary vault (${idbMatches.length} reference(s))` : `จัดเก็บในคลังไบนารี IndexedDB เรียบร้อย (${idbMatches.length} จุด)`))
        : (lang === "en" ? "All images stored as clean URLs/files" : "รูปภาพทั้งหมดอ้างอิงไฟล์/URL สะอาด"),
    });
    return checks;
  }

  const cardToolsHtml = (scope, idx, canDup = true) => {
    const t = L();
    return `<div class="adm-card-tools">
      ${canDup ? `<button type="button" class="adm-icon-sm" data-dup="${esc(scope)}" data-idx="${idx}" title="${esc(t.dup)}" aria-label="${esc(t.dup)}">📋</button>` : ""}
      <button type="button" class="adm-icon-sm" data-move="${esc(scope)}" data-idx="${idx}" data-dir="-1" title="${esc(t.up)}" aria-label="${esc(t.up)}">${t.up}</button>
      <button type="button" class="adm-icon-sm" data-move="${esc(scope)}" data-idx="${idx}" data-dir="1" title="${esc(t.down)}" aria-label="${esc(t.down)}">${t.down}</button>
      <button type="button" class="adm-icon-sm del" data-del="${esc(scope)}" data-idx="${idx}" title="${esc(t.remove)}" aria-label="${esc(t.remove)}">🗑</button>
    </div>`;
  };

  const renderFilterBar = (tabId, val) => {
    const t = L();
    return `<div class="adm-filter-bar">
      <input class="adm-input" type="search" id="adm-filter-${esc(tabId)}" data-studio-filter="${esc(tabId)}" value="${esc(val)}" placeholder="🔎 ${esc(t.search_ph)}" aria-label="${esc(t.search_ph)}" />
      <button type="button" class="btn btn-ghost btn-sm" data-filter-clear="${esc(tabId)}" ${val ? "" : "hidden"}>${esc(t.clear_filter)}</button>
    </div>`;
  };

  /* ---------- Tab Renderers ---------- */
  function renderTabGeneral() {
    const t = L();
    const lang = App.getLang();
    const facts = draft.facts || [];
    const socials = draft.socials || [];
    const socialTypes = ["github", "line", "email", "linkedin", "facebook", "x", "instagram", "youtube", "tiktok", "website"];
    const factIcons = ["building", "cake", "camera", "line", "heart", "github", "location", "email", "phone", "website"];

    return `
      <h3 class="adm-section-title" data-adm-sec="hero">${biTxt("ข้อมูลหลัก (Hero)", "Hero & Identity")}</h3>
      ${fieldBi(biTxt("ชื่อ / ชื่อเล่นบนเว็บ (TH | EN)", "Display Name (TH | EN)"), "name")}
      ${fieldText(biTxt("ไอคอนย่อ / อักษรย่อ", "Initials / Brand Mark"), "initials", "text", "SD")}
      ${fieldBi(biTxt("ตำแหน่ง / บทบาท (TH | EN)", "Role / Headline (TH | EN)"), "role")}
      ${fieldBi(biTxt("คำแนะนำตัวสั้น ๆ (TH | EN)", "Tagline / Summary (TH | EN)"), "tagline", true)}
      <div class="adm-grid-2">
        <div class="adm-field">
          <label>${biTxt("สัตว์เลี้ยงประจำตัว / ธีมสี (Default Pet)", "Default Pet & Accent Theme")}</label>
          <select class="adm-select" data-path="defaultPet">
            <option value="cat" ${draft.defaultPet !== "dog" ? "selected" : ""}>🐱 ${biTxt("น้องแมว / โทนครีมอบอุ่น (Cat)", "Cat · Warm Cream Theme")}</option>
            <option value="dog" ${draft.defaultPet === "dog" ? "selected" : ""}>🐶 ${biTxt("น้องหมา / โทนฟ้าคล่องตัว (Dog)", "Dog · Cool Blue Theme")}</option>
          </select>
        </div>
        <div class="adm-field">
          <label>${biTxt("สไตล์เว็บไซต์เริ่มต้น (Default Style)", "Default Website Mode")}</label>
          <select class="adm-select" data-path="defaultStyle">
            <option value="cute" ${draft.defaultStyle !== "formal" ? "selected" : ""}>🐾 ${biTxt("โหมดน่ารัก (Cute Pet)", "Cute Pet Mode")}</option>
            <option value="formal" ${draft.defaultStyle === "formal" ? "selected" : ""}>💼 ${biTxt("โหมดทางการ (Executive)", "Formal Executive Mode")}</option>
          </select>
        </div>
      </div>
      <label class="adm-check">
        <input type="checkbox" data-bool-path="available" ${draft.available !== false ? "checked" : ""} />
        <span>${biTxt("พร้อมทำงานและเรียนรู้สิ่งใหม่ (Available)", "Open to work & continuous learning")}</span>
      </label>

      <div class="adm-field">
        <label>${biTxt("รูปโปรไฟล์หลัก (URL หรืออัปโหลดไฟล์ใหม่ — ลบ EXIF/GPS อัตโนมัติ)", "Primary Profile Photo (URL or upload — EXIF auto-stripped)")}</label>
        <div class="photo-preview-row">
          ${draft.photo ? `<img class="photo-thumb" src="${esc(resolveSafeImg(draft.photo))}" alt="preview" />` : ""}
          <input class="adm-input" type="text" data-path="photo" value="${esc(draft.photo || "")}" placeholder="assets/img/avatar.webp" />
          ${draft.photo ? `<button type="button" class="adm-icon-sm del" data-clear-img="photo" title="${esc(t.clear_img)}" aria-label="${esc(t.clear_img)}">✕</button>` : ""}
          <label class="btn btn-ghost btn-sm">
            ${esc(t.upload_img)}
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-target="photo" data-prefix="avatar" data-maxdim="640" />
          </label>
        </div>
        ${renderPresetBar("path", "photo")}
      </div>
      <div class="adm-field">
        <label>${biTxt("รูปสำรอง / สติกเกอร์ (แสดงเมื่อเอาเมาส์ชี้หรือกดสลับมุมมอง — ไม่บังคับ)", "Alternate Photo / Sticker (hover/toggle view — optional)")}</label>
        <div class="photo-preview-row">
          ${draft.altPhoto ? `<img class="photo-thumb" src="${esc(resolveSafeImg(draft.altPhoto))}" alt="alt preview" />` : ""}
          <input class="adm-input" type="text" data-path="altPhoto" value="${esc(draft.altPhoto || "")}" placeholder="assets/img/sticker-tech.webp" />
          ${draft.altPhoto ? `<button type="button" class="adm-icon-sm del" data-clear-img="altPhoto" title="${esc(t.clear_img)}" aria-label="${esc(t.clear_img)}">✕</button>` : ""}
          <label class="btn btn-ghost btn-sm">
            ${esc(t.upload_img)}
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-target="altPhoto" data-prefix="alt-avatar" data-maxdim="800" />
          </label>
        </div>
        ${renderPresetBar("path", "altPhoto")}
      </div>
      ${fieldText(biTxt("ลิงก์ไฟล์ CV (PDF) — ถ้าเว้นว่าง ปุ่มจะใช้พิมพ์หน้าเว็บเป็น CV แทน", "CV PDF URL (optional — leaves blank to use browser Print CV)"), "cvUrl", "text", "assets/cv.pdf")}

      <h3 class="adm-section-title" data-adm-sec="personal">${biTxt("ประวัติส่วนตัว (ใช้ในหน้าเรซูเม่ / การ์ด)", "Personal Info (About strip & Resume)")}</h3>
      ${fieldBi(biTxt("วันเกิด (TH | EN)", "Birthdate (TH | EN)"), "personal.birthdate")}
      ${fieldBi(biTxt("อายุ (TH | EN)", "Age (TH | EN)"), "personal.age")}
      ${fieldBi(biTxt("สิ่งที่ชอบ (TH | EN)", "Interests (TH | EN)"), "personal.interests")}
      ${fieldBi(biTxt("งานอดิเรก (TH | EN)", "Hobbies (TH | EN)"), "personal.hobbies")}

      <h3 class="adm-section-title" data-adm-sec="contact">${biTxt("ช่องทางติดต่อ", "Contact Channels")}</h3>
      <div class="adm-grid-2">
        ${fieldText(biTxt("อีเมล (Email)", "Email Address"), "contact.email", "email", "name@example.com")}
        ${fieldText(biTxt("โทรศัพท์ (Phone)", "Phone Number"), "contact.phone", "tel", "08x-xxx-xxxx")}
      </div>
      ${fieldText("LINE ID", "contact.line", "text", "ACER4551")}
      ${fieldBi(biTxt("ที่อยู่ / จังหวัด (TH | EN)", "Location / Province (TH | EN)"), "contact.location")}

      <h3 class="adm-section-title" data-adm-sec="facts">${biTxt("ข้อมูลเด่นในการ์ด (Facts)", "Quick Facts Card")} <button type="button" class="btn btn-ghost btn-sm" data-add="facts">${esc(t.add)}</button></h3>
      ${facts.map((f, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(biGet(f.label, lang) || "Fact")}</span>
            ${cardToolsHtml("facts", i, true)}
          </div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>${biTxt("ไอคอน", "Icon")}</label>
              <select class="adm-select" data-arr="facts" data-idx="${i}" data-key="icon">
                ${factIcons.map((ic) => `<option value="${ic}" ${f.icon === ic ? "selected" : ""}>${ic}</option>`).join("")}
              </select>
            </div>
            <div class="adm-field">
              <label>${biTxt("ลิงก์ (ไม่บังคับ)", "Link URL (optional)")}</label>
              <input class="adm-input" type="text" data-arr="facts" data-idx="${i}" data-key="url" value="${esc(f.url || "")}" placeholder="https://..." />
            </div>
          </div>
          ${fieldBi(biTxt("หัวข้อ (TH | EN)", "Label (TH | EN)"), `facts.${i}.label`)}
          ${fieldBi(biTxt("ข้อความ (TH | EN)", "Value (TH | EN)"), `facts.${i}.value`)}
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="socials">${biTxt("ลิงก์โซเชียล", "Social Links")} <button type="button" class="btn btn-ghost btn-sm" data-add="socials">${esc(t.add)}</button></h3>
      ${socials.map((s, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(s.type || "link")}</span>
            ${cardToolsHtml("socials", i, false)}
          </div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>${biTxt("ประเภท", "Platform")}</label>
              <select class="adm-select" data-arr="socials" data-idx="${i}" data-key="type">
                ${socialTypes.map((st) => `<option value="${st}" ${s.type === st ? "selected" : ""}>${st}</option>`).join("")}
              </select>
            </div>
            <div class="adm-field">
              <label>URL</label>
              <input class="adm-input" type="url" data-arr="socials" data-idx="${i}" data-key="url" value="${esc(s.url || "")}" placeholder="https://..." />
            </div>
          </div>
        </div>`).join("")}
    `;
  }

  function renderTabAbout() {
    const t = L();
    const lang = App.getLang();
    const aboutTh = (draft.about?.th || []).join("\n\n");
    const aboutEn = (draft.about?.en || []).join("\n\n");
    const likes = draft.likes || [];
    const stats = draft.stats || [];

    return `
      <h3 class="adm-section-title" data-adm-sec="about">${biTxt("ข้อความแนะนำตัว (แยกย่อหน้าด้วยการเว้นบรรทัด)", "About Bio (separate paragraphs with a blank line)")}</h3>
      <div class="adm-grid-2">
        <div class="adm-field">
          <label>${biTxt("ภาษาไทย (TH)", "Thai Bio (TH)")}</label>
          <textarea class="adm-textarea" data-about-lang="th">${esc(aboutTh)}</textarea>
        </div>
        <div class="adm-field">
          <label>English (EN)</label>
          <textarea class="adm-textarea" data-about-lang="en">${esc(aboutEn)}</textarea>
        </div>
      </div>

      <h3 class="adm-section-title" data-adm-sec="likes">${biTxt("การ์ดตัวตน / สิ่งที่รัก (Pillars)", "Identity Pillars")} <button type="button" class="btn btn-ghost btn-sm" data-add="likes">${esc(t.add)}</button></h3>
      ${likes.map((l, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>${esc(l.emoji || "🐾")} #${i + 1} · ${esc(biGet(l.title, lang) || "Pillar")}</span>
            ${cardToolsHtml("likes", i, true)}
          </div>
          <div class="adm-field">
            <label>${biTxt("อิโมจิ", "Emoji")}</label>
            <input class="adm-input" type="text" data-arr="likes" data-idx="${i}" data-key="emoji" value="${esc(l.emoji || "")}" />
          </div>
          ${fieldBi(biTxt("ชื่อ (TH | EN)", "Title (TH | EN)"), `likes.${i}.title`)}
          ${fieldBi(biTxt("คำอธิบาย (TH | EN)", "Description (TH | EN)"), `likes.${i}.text`)}
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="stats">${biTxt("ตัวเลขสถิติ (Stats)", "Highlight Stats")} <button type="button" class="btn btn-ghost btn-sm" data-add="stats">${esc(t.add)}</button></h3>
      ${stats.map((s, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(s.value || "Stat")}</span>
            ${cardToolsHtml("stats", i, true)}
          </div>
          <div class="adm-field">
            <label>${biTxt("ตัวเลข / ค่า (เช่น 5+, 99%)", "Metric Value (e.g. 5+, 99%)")}</label>
            <input class="adm-input" type="text" data-arr="stats" data-idx="${i}" data-key="value" value="${esc(s.value || "")}" />
          </div>
          ${fieldBi(biTxt("คำอธิบาย (TH | EN)", "Label (TH | EN)"), `stats.${i}.label`)}
        </div>`).join("")}
    `;
  }

  function renderTabWork() {
    const t = L();
    const lang = App.getLang();
    const exp = draft.experience || [];
    const skills = draft.skills || [];

    return `
      ${renderFilterBar("work", workFilter)}
      <h3 class="adm-section-title" data-adm-sec="experience">${biTxt("ประสบการณ์ทำงาน", "Work Experience")} <button type="button" class="btn btn-ghost btn-sm" data-add="experience">${esc(t.add)}</button></h3>
      ${exp.map((x, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(x.title, "th")} ${biGet(x.title, "en")} ${biGet(x.org, "th")} ${biGet(x.org, "en")} ${(x.tags || []).join(" ")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(biGet(x.title, lang) || biTxt("งาน", "Role"))}</span>
            ${cardToolsHtml("experience", i, true)}
          </div>
          ${fieldBi(biTxt("ตำแหน่ง (TH | EN)", "Job Title (TH | EN)"), `experience.${i}.title`)}
          ${fieldBi(biTxt("องค์กร / สถานที่ (TH | EN)", "Organization / Workplace (TH | EN)"), `experience.${i}.org`)}
          ${fieldBi(biTxt("ช่วงเวลา (เช่น 2566 – ปัจจุบัน | 2023 – Present)", "Period (e.g. 2023 – Present)"), `experience.${i}.period`)}
          <label class="adm-check">
            <input type="checkbox" data-arr-bool="experience" data-idx="${i}" data-key="current" ${x.current ? "checked" : ""} />
            <span>${biTxt("ทำอยู่ในปัจจุบัน (Current)", "Current role")}</span>
          </label>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>${biTxt("รายละเอียดผลงาน (ไทย — 1 ข้อต่อ 1 บรรทัด)", "Highlights (TH — 1 bullet per line)")}</label>
              <textarea class="adm-textarea" data-exp-points="${i}" data-bi-lang="th">${esc((x.points?.th || []).join("\n"))}</textarea>
            </div>
            <div class="adm-field">
              <label>${biTxt("Key Highlights (EN — 1 per line)", "Key Highlights (EN — 1 per line)")}</label>
              <textarea class="adm-textarea" data-exp-points="${i}" data-bi-lang="en">${esc((x.points?.en || []).join("\n"))}</textarea>
            </div>
          </div>
          <div class="adm-field">
            <label>${biTxt("แท็ก (คั่นด้วยจุลภาค เช่น Network, Windows Server, Helpdesk)", "Tags (comma-separated, e.g. Network, IT Support, AI)")}</label>
            <input class="adm-input" type="text" data-arr-tags="experience" data-idx="${i}" value="${esc((x.tags || []).join(", "))}" />
          </div>
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="skills">${biTxt("กลุ่มทักษะ", "Skill Groups")} <button type="button" class="btn btn-ghost btn-sm" data-add="skills">${esc(t.add)}</button></h3>
      ${skills.map((g, gi) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(g.group, "th")} ${biGet(g.group, "en")} ${(g.items || []).map((it) => `${biGet(it.name, "th")} ${biGet(it.name, "en")}`).join(" ")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>#${gi + 1} · ${esc(biGet(g.group, lang) || biTxt("กลุ่มทักษะ", "Skill Group"))}</span>
            <div class="adm-card-tools">
              <button type="button" class="adm-icon-sm" data-add-skill="${gi}" title="${esc(biTxt("+ เพิ่มทักษะ", "+ Add skill"))}">+</button>
              <button type="button" class="adm-icon-sm" data-move="skills" data-idx="${gi}" data-dir="-1" title="${esc(t.up)}">${t.up}</button>
              <button type="button" class="adm-icon-sm" data-move="skills" data-idx="${gi}" data-dir="1" title="${esc(t.down)}">${t.down}</button>
              <button type="button" class="adm-icon-sm del" data-del="skills" data-idx="${gi}" title="${esc(t.remove)}">🗑</button>
            </div>
          </div>
          ${fieldBi(biTxt("ชื่อกลุ่ม (TH | EN)", "Group Title (TH | EN)"), `skills.${gi}.group`)}
          ${(g.items || []).map((it, si) => `
            <div class="adm-card">
              <div class="adm-card-head">
                <span>${biTxt(`ทักษะ #${si + 1}`, `Skill #${si + 1}`)}</span>
                <div class="adm-card-tools">
                  <button type="button" class="adm-icon-sm" data-move-skill="${gi}.${si}" data-dir="-1" title="${esc(t.up)}">${t.up}</button>
                  <button type="button" class="adm-icon-sm" data-move-skill="${gi}.${si}" data-dir="1" title="${esc(t.down)}">${t.down}</button>
                  <button type="button" class="adm-icon-sm del" data-del-skill="${gi}.${si}" title="${esc(t.remove)}">🗑</button>
                </div>
              </div>
              <div class="adm-grid-2">
                <div class="adm-field">
                  <label>${biTxt("ชื่อทักษะ (TH)", "Skill Name (TH)")}</label>
                  <input class="adm-input" type="text" data-skill-bi="${gi}.${si}" data-bi-lang="th" value="${esc(typeof it.name === "object" ? biGet(it.name, "th") : it.name || "")}" />
                </div>
                <div class="adm-field">
                  <label>${biTxt("ชื่อทักษะ (EN)", "Skill Name (EN)")}</label>
                  <input class="adm-input" type="text" data-skill-bi="${gi}.${si}" data-bi-lang="en" value="${esc(typeof it.name === "object" ? biGet(it.name, "en") : it.name || "")}" />
                </div>
              </div>
              <div class="adm-field">
                <label>${biTxt("ระดับ 0–100 (ว่าง = ป้ายคำ)", "Proficiency 0–100 (blank = chip pill)")}</label>
                <input class="adm-input" type="number" min="0" max="100" data-skill-lvl="${gi}.${si}" value="${typeof it.level === "number" ? it.level : ""}" placeholder="85" />
              </div>
            </div>`).join("")}
        </div>`).join("")}
    `;
  }

  function renderTabPortfolio() {
    const t = L();
    const lang = App.getLang();
    const projects = draft.projects || [];
    const gallery = draft.gallery || [];
    const posts = draft.posts || [];
    const edu = draft.education || [];
    const certs = draft.certifications || [];

    return `
      ${renderFilterBar("portfolio", portfolioFilter)}
      <h3 class="adm-section-title" data-adm-sec="gallery">${biTxt("แกลเลอรี Showcase & ภาพถ่ายผลงาน (Gallery)", "Showcase Gallery")} <button type="button" class="btn btn-ghost btn-sm" data-add="gallery">${esc(t.add)}</button></h3>
      ${gallery.map((g, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(g.tag, "th")} ${biGet(g.tag, "en")} ${biGet(g.title, "th")} ${biGet(g.title, "en")} ${biGet(g.caption, "th")} ${biGet(g.caption, "en")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>📷 #${i + 1} · ${esc(biGet(g.title, lang) || "Showcase")}</span>
            ${cardToolsHtml("gallery", i, true)}
          </div>
          <div class="adm-field">
            <label>${biTxt("ภาพปกหลัก (URL หรืออัปโหลดไฟล์ใหม่ — ลบ EXIF อัตโนมัติ)", "Cover Image (URL or upload — EXIF auto-stripped)")}</label>
            <div class="photo-preview-row">
              ${g.image ? `<img class="photo-thumb" src="${esc(resolveSafeImg(g.image))}" alt="preview" />` : ""}
              <input class="adm-input" type="text" data-arr="gallery" data-idx="${i}" data-key="image" value="${esc(g.image || "")}" placeholder="assets/img/..." />
              ${g.image ? `<button type="button" class="adm-icon-sm del" data-clear-item-img="gallery" data-idx="${i}" title="${esc(t.clear_img)}" aria-label="${esc(t.clear_img)}">✕</button>` : ""}
              <label class="btn btn-ghost btn-sm">
                ${esc(t.upload_img)}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-gal="${i}" />
              </label>
            </div>
            ${renderPresetBar("gallery", "image", i)}
          </div>
          ${renderImgDeck("gallery", i, g)}
          ${fieldBi(biTxt("ป้ายหมวด (TH | EN)", "Category Badge (TH | EN)"), `gallery.${i}.tag`)}
          ${fieldBi(biTxt("หัวข้อภาพ (TH | EN)", "Title (TH | EN)"), `gallery.${i}.title`)}
          ${fieldBi(biTxt("คำอธิบาย (TH | EN)", "Caption (TH | EN)"), `gallery.${i}.caption`, true)}
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="projects">${biTxt("ผลงาน / โปรเจกต์", "Projects")} <button type="button" class="btn btn-ghost btn-sm" data-add="projects">${esc(t.add)}</button></h3>
      ${projects.map((p, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(p.title, "th")} ${biGet(p.title, "en")} ${biGet(p.desc, "th")} ${biGet(p.desc, "en")} ${p.category || ""} ${(p.tags || []).join(" ")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>${esc(p.emoji || "🐾")} #${i + 1} · ${esc(biGet(p.title, lang) || "Project")}</span>
            ${cardToolsHtml("projects", i, true)}
          </div>
          ${fieldBi(biTxt("ชื่อผลงาน (TH | EN)", "Project Title (TH | EN)"), `projects.${i}.title`)}
          ${fieldBi(biTxt("คำอธิบาย (TH | EN)", "Description (TH | EN)"), `projects.${i}.desc`, true)}
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("ปี", "Year")}</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="year" value="${esc(p.year || "")}" /></div>
            <div class="adm-field"><label>${biTxt("หมวดหมู่ (ใช้กรอง)", "Category (filter key)")}</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="category" value="${esc(p.category || "")}" /></div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("อิโมจิหน้าปก (ถ้าไม่ใส่รูป)", "Fallback Emoji (when no image)")}</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="emoji" value="${esc(p.emoji || "🐾")}" /></div>
            <div class="adm-field"><label>${biTxt("แท็ก (คั่นด้วยจุลภาค)", "Tags (comma-separated)")}</label><input class="adm-input" type="text" data-arr-tags="projects" data-idx="${i}" value="${esc((p.tags || []).join(", "))}" /></div>
          </div>
          <div class="adm-field">
            <label>${biTxt("รูปหน้าปก (URL หรืออัปโหลดไฟล์ — ลบ EXIF อัตโนมัติ)", "Cover Image (URL or upload — EXIF auto-stripped)")}</label>
            <div class="photo-preview-row">
              ${p.image ? `<img class="photo-thumb" src="${esc(resolveSafeImg(p.image))}" alt="preview" />` : ""}
              <input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="image" value="${esc(p.image || "")}" placeholder="assets/img/..." />
              ${p.image ? `<button type="button" class="adm-icon-sm del" data-clear-item-img="projects" data-idx="${i}" title="${esc(t.clear_img)}" aria-label="${esc(t.clear_img)}">✕</button>` : ""}
              <label class="btn btn-ghost btn-sm">
                ${esc(t.upload_img)}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-proj="${i}" />
              </label>
            </div>
            ${renderPresetBar("projects", "image", i)}
          </div>
          ${renderImgDeck("projects", i, p)}
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("ลิงก์เว็บ (Live URL)", "Live Website URL")}</label><input class="adm-input" type="url" data-arr="projects" data-idx="${i}" data-key="url" value="${esc(p.url || "")}" /></div>
            <div class="adm-field"><label>${biTxt("ลิงก์ซอร์สโค้ด (Repo URL)", "Source Repo URL")}</label><input class="adm-input" type="url" data-arr="projects" data-idx="${i}" data-key="repo" value="${esc(p.repo || "")}" /></div>
          </div>
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="posts">${biTxt("บันทึกไอที & บทความ (IT Notes)", "IT Field Notes & Articles")} <button type="button" class="btn btn-ghost btn-sm" data-add="posts">${esc(t.add)}</button></h3>
      ${posts.map((p, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(p.tag, "th")} ${biGet(p.tag, "en")} ${biGet(p.title, "th")} ${biGet(p.title, "en")} ${biGet(p.body, "th")} ${biGet(p.body, "en")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>${esc(p.emoji || "💡")} #${i + 1} · ${esc(biGet(p.title, lang) || "Note")}</span>
            ${cardToolsHtml("posts", i, true)}
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("อิโมจิ", "Emoji")}</label><input class="adm-input" type="text" data-arr="posts" data-idx="${i}" data-key="emoji" value="${esc(p.emoji || "💡")}" /></div>
            <div class="adm-field"><label>${biTxt("วันที่ (YYYY-MM-DD)", "Date (YYYY-MM-DD)")}</label><input class="adm-input" type="text" data-arr="posts" data-idx="${i}" data-key="date" value="${esc(p.date || "")}" /></div>
          </div>
          ${fieldBi(biTxt("หมวดหมู่ (TH | EN)", "Category (TH | EN)"), `posts.${i}.tag`)}
          ${fieldBi(biTxt("หัวข้อ (TH | EN)", "Title (TH | EN)"), `posts.${i}.title`)}
          ${fieldBi(biTxt("เนื้อหา (TH | EN)", "Body (TH | EN)"), `posts.${i}.body`, true)}
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="education">${biTxt("การศึกษา", "Education")} <button type="button" class="btn btn-ghost btn-sm" data-add="education">${esc(t.add)}</button></h3>
      ${edu.map((e, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(e.degree, "th")} ${biGet(e.degree, "en")} ${biGet(e.school, "th")} ${biGet(e.school, "en")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(biGet(e.degree, lang) || "Education")}</span>
            ${cardToolsHtml("education", i, true)}
          </div>
          ${fieldBi(biTxt("วุฒิการศึกษา / สาขา (TH | EN)", "Degree / Major (TH | EN)"), `education.${i}.degree`)}
          ${fieldBi(biTxt("สถาบัน (TH | EN)", "Institution (TH | EN)"), `education.${i}.school`)}
          ${fieldBi(biTxt("ช่วงปี (TH | EN)", "Period (TH | EN)"), `education.${i}.period`)}
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="certifications">${biTxt("ใบรับรอง / หลักสูตร", "Certifications & Courses")} <button type="button" class="btn btn-ghost btn-sm" data-add="certifications">${esc(t.add)}</button></h3>
      ${certs.map((c, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(c.degree, "th")} ${biGet(c.degree, "en")} ${biGet(c.school, "th")} ${biGet(c.school, "en")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>#${i + 1} · ${esc(biGet(c.degree, lang) || "Cert")}</span>
            ${cardToolsHtml("certifications", i, true)}
          </div>
          ${fieldBi(biTxt("ชื่อใบรับรอง (TH | EN)", "Certificate Name (TH | EN)"), `certifications.${i}.degree`)}
          ${fieldBi(biTxt("หน่วยงานที่ออกให้ (TH | EN)", "Issuer (TH | EN)"), `certifications.${i}.school`)}
          ${fieldBi(biTxt("ปีที่ได้รับ (TH | EN)", "Year / Period (TH | EN)"), `certifications.${i}.period`)}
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
        expiryWarn = `<div class="adm-warn">⚠️ ${biTxt(`GitHub Token จะหมดอายุใน ${Math.max(0, daysLeft)} วัน (${sess.expiry})`, `GitHub Token expires in ${Math.max(0, daysLeft)} day(s) (${sess.expiry})`)}</div>`;
      }
    }

    return `
      ${expiryWarn}
      <h3 class="adm-section-title" data-adm-sec="health">
        ${biTxt("ตรวจสอบความสมบูรณ์ระบบ & ไฟล์ภาพ", "System & Asset Health Check")}
        <button type="button" class="btn btn-ghost btn-sm" id="btn-health-check">${esc(healthBusy ? t.health_running : t.run_health)}</button>
      </h3>
      <div class="posture-list" id="health-list">
        ${healthResults
          ? healthResults.map((h) => `
            <div class="posture-item">
              <span class="posture-badge ${h.ok ? "ok" : "warn"}">${h.ok ? "✓" : "!"}</span>
              <div>
                <strong>${esc(h.label)}</strong>
                <div><small>${esc(h.detail)}</small></div>
              </div>
            </div>`).join("")
          : `<p><small>${biTxt("กดปุ่มเพื่อตรวจไฟล์ภาพผลงาน โครงสร้างข้อมูล ความครบถ้วน TH/EN และพื้นที่จัดเก็บ", "Click to verify all portfolio images, schema integrity, bilingual fields, and storage.")}</small></p>`}
      </div>

      <h3 class="adm-section-title">${biTxt("สถานะความปลอดภัยระบบ (Security Posture)", "Security Posture Overview")}</h3>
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
            <label>${biTxt("ล็อกอัตโนมัติเมื่อไม่ได้ใช้งาน (Auto-Lock)", "Auto-Lock Idle Timeout")}</label>
            <select class="adm-select" id="idle-select">
              ${[5, 15, 30, 60].map((m) => `<option value="${m}" ${idleMins === m ? "selected" : ""}>${m} ${biTxt("นาที", "min")}</option>`).join("")}
            </select>
          </div>
          <div class="adm-field">
            <label>${biTxt("จัดการเซสชัน", "Session Controls")}</label>
            <div class="auth-actions">
              ${localMode
                ? `<button type="button" class="btn btn-primary btn-sm" id="sec-gh-btn">${esc(t.sync_github_btn)}</button>
                   <button type="button" class="btn btn-danger btn-sm" id="sec-local-reset">${esc(t.local_reset)}</button>`
                : `<button type="button" class="btn btn-ghost btn-sm" id="sec-lock-btn">${esc(t.lock_now)}</button>
                   <button type="button" class="btn btn-danger btn-sm" id="sec-wipe-btn">${esc(t.sign_out)}</button>`}
            </div>
          </div>
        </div>
      </div>

      ${!localMode ? `
      <h3 class="adm-section-title">${biTxt("ตั้งค่า / เปลี่ยนรหัส PIN ของ Vault", "Update Vault Master PIN")}</h3>
      <form class="adm-card" id="change-pin-form">
        <div class="adm-grid-2">
          <div class="adm-field"><label>${biTxt("รหัส PIN ใหม่ (8+ ตัว)", "New PIN (8+ chars)")}</label><input class="adm-input" type="password" id="new-pin-1" minlength="8" required /></div>
          <div class="adm-field"><label>${biTxt("ยืนยันรหัส PIN", "Confirm New PIN")}</label><input class="adm-input" type="password" id="new-pin-2" minlength="8" required /></div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm">${esc(t.change_pin_btn)}</button>
      </form>

      <h3 class="adm-section-title">
        ${biTxt("ประวัติการแก้ไขบน GitHub (Revisions)", "GitHub Commit History (Revisions)")}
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
              : `<p>${biTxt("ไม่พบประวัติ", "No commit history found")}</p>`)
          : `<p><small>${biTxt(`กดปุ่ม "${t.load_revs}" เพื่อดูรายการบันทึกย้อนหลังและกู้คืนข้อมูล`, `Click "${t.load_revs}" to view commit history and rollback.`)}</small></p>`}
      </div>` : ""}

      <h3 class="adm-section-title">${biTxt("สำรอง / นำเข้าข้อมูล JSON", "Backup & Restore (.json)")}</h3>
      <div class="auth-actions">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-export-json">${esc(t.export_json)}</button>
        <label class="btn btn-ghost btn-sm">
          ${esc(t.import_json)}
          <input type="file" accept="application/json,.json" hidden id="inp-import-json" />
        </label>
      </div>
    `;
  }

  function renderWriteAlert() {
    const slot = $("#studio-write-alert");
    if (!slot) return;
    if (!studioWriteError || localMode) {
      slot.hidden = true;
      slot.innerHTML = "";
      return;
    }
    const t = L();
    slot.hidden = false;
    slot.innerHTML = `
      <div class="adm-warn studio-alert" role="alert">
        <p><strong>⚠️ ${esc(biTxt("ไม่สามารถอัปโหลดหรือบันทึกขึ้น GitHub ได้", "GitHub Write Permission Needed"))}</strong></p>
        <p>${esc(studioWriteError)}</p>
        <div class="auth-actions">
          <a class="btn btn-ghost btn-sm" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">${esc(t.open_token_settings)}</a>
          <button type="button" class="btn btn-primary btn-sm" id="studio-fix-token">${esc(t.fix_token_btn)}</button>
          <button type="button" class="btn btn-ghost btn-sm" id="studio-switch-local">${esc(t.use_local_temp)}</button>
        </div>
      </div>`;
    $("#studio-fix-token", slot).onclick = () => {
      Sec.saveDraft(draft);
      closeStudio();
      authOpen = true;
      forceTokenSetup = true;
      renderAuthModal();
    };
    $("#studio-switch-local", slot).onclick = async () => {
      studioWriteError = "";
      if (GH.isAuthenticated()) GH.lockSession("manual");
      localMode = true;
      studioOpen = true;
      renderStudio();
      await handlePublish();
    };
  }

  function renderStudio() {
    if (!studioOpen) return;
    let backdrop = $("#studio-backdrop");
    const isNew = !backdrop;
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
            ${s?.avatarUrl ? `<img src="${esc(Sec.safeImgUrl(s.avatarUrl))}" alt="${esc(s.login)}" />` : ""}
            <div>
              <strong>${esc(t.studio_title)}</strong>
              <span>${localMode ? esc(t.local_banner) : `@${esc(s?.login || CFG.owner)} · ${esc(CFG.owner)}/${esc(CFG.repo)}`}</span>
            </div>
          </div>
          <div class="studio-head-actions">
            <span class="quota-pill" id="studio-quota">${esc(formatQuota())}</span>
            ${localMode
              ? `<button type="button" class="btn btn-ghost btn-sm" id="studio-gh-login">GitHub ↗</button>`
              : `<button type="button" class="btn btn-ghost btn-sm" id="studio-lock">${esc(t.lock_now)}</button>`}
            <button type="button" class="modal-close" id="studio-close" aria-label="${esc(t.close)}">✕</button>
          </div>
        </header>
        <div class="studio-tabs" role="tablist">
          ${tabs.map(([id, label]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === activeTab}">${esc(label)}</button>`).join("")}
        </div>
        <div id="studio-write-alert" hidden></div>
        <div class="studio-body" id="studio-body"></div>
        <footer class="studio-foot">
          <span class="dirty-badge" id="studio-dirty">${esc(isDirty() ? t.dirty : (localMode ? t.local_banner : t.synced))}</span>
          <div class="studio-foot-actions">
            ${!localMode ? `<input class="adm-input" type="text" id="commit-msg" placeholder="${esc(t.commit_ph)}" />` : ""}
            <button type="button" class="btn btn-ghost btn-sm" id="studio-discard">${esc(localMode ? t.local_reset : t.discard)}</button>
            <button type="button" class="btn btn-primary btn-sm" id="studio-publish">${esc(localMode ? t.local_save : t.publish)}</button>
          </div>
        </footer>
      </div>`;

    if (isNew && typeof App.openModal === "function") App.openModal(backdrop, $(".studio-tabs button", backdrop));
    backdrop.onclick = (e) => { if (e.target === backdrop) closeStudio(); };
    $("#studio-close", backdrop).onclick = closeStudio;
    if ($("#studio-lock", backdrop)) $("#studio-lock", backdrop).onclick = () => { GH.lockSession("manual"); closeStudio(); };
    if ($("#studio-gh-login", backdrop)) $("#studio-gh-login", backdrop).onclick = () => { closeStudio(); authOpen = true; forceTokenSetup = false; renderAuthModal(); };
    $$(".studio-tabs button", backdrop).forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.tab; $$(".studio-tabs button", backdrop).forEach((x) => x.setAttribute("aria-selected", String(x === b))); renderTabBody(); };
    });

    $("#studio-discard", backdrop).onclick = async () => {
      if (localMode) {
        const mStats = Sec.getMediaStats ? Sec.getMediaStats() : { count: 0 };
        const dirtyNow = (Sec.hasLocalProfile && Sec.hasLocalProfile()) || isDirty() || (mStats.count || 0) > 0;
        if (dirtyNow && !confirm(t.confirm_reset_site)) return;
        await Sec.clearSiteProfile();
        Sec.clearDraft();
        draft = await App.reloadFromStore(true);
        baselineJson = JSON.stringify(draft);
        renderTabBody();
        updateDirtyIndicator();
        updateAdminChrome();
        refreshStudioQuota();
        App.toast("✓ " + t.local_reset);
        return;
      }
      draft = JSON.parse(baselineJson);
      Sec.clearDraft();
      App.setProfile(draft, { applyPet: true });
      renderTabBody();
      updateDirtyIndicator();
      updateAdminChrome();
    };

    $("#studio-publish", backdrop).onclick = handlePublish;
    renderWriteAlert();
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
        const item = arr && arr[el.dataset.idx];
        if (item) {
          item[el.dataset.key] = el.value;
          if ((el.dataset.arr === "projects" || el.dataset.arr === "gallery") && el.dataset.key === "image") {
            const safe = Sec.safeImgUrl(el.value);
            const rest = (Array.isArray(item.images) ? item.images : []).filter((u) => u && u !== safe).slice(0, 7);
            item.images = safe ? [safe, ...rest] : rest;
          }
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

    // Live card filter bar (Work & Portfolio tabs)
    const applyFilter = (q) => {
      const query = String(q || "").trim().toLowerCase();
      $$(".adm-card[data-filter-text]", body).forEach((card) => {
        const hay = card.dataset.filterText || "";
        card.hidden = Boolean(query && !hay.includes(query));
      });
      $$("[data-filter-clear]", body).forEach((b) => { b.hidden = !query; });
    };
    $$("[data-studio-filter]", body).forEach((inp) => {
      applyFilter(inp.value);
      inp.oninput = () => {
        if (inp.dataset.studioFilter === "work") workFilter = inp.value;
        else portfolioFilter = inp.value;
        applyFilter(inp.value);
      };
    });
    $$("[data-filter-clear]", body).forEach((b) => {
      b.onclick = () => {
        const tabId = b.dataset.filterClear;
        if (tabId === "work") workFilter = "";
        else portfolioFilter = "";
        const inp = $(`[data-studio-filter="${tabId}"]`, body);
        if (inp) { inp.value = ""; inp.focus(); }
        applyFilter("");
      };
    });

    // Clear image controls
    $$("[data-clear-img]", body).forEach((b) => {
      b.onclick = () => {
        setByPath(draft, b.dataset.clearImg, "");
        commitDraftChange(true);
      };
    });
    $$("[data-clear-item-img]", body).forEach((b) => {
      b.onclick = () => {
        const item = draft[b.dataset.clearItemImg]?.[Number(b.dataset.idx)];
        if (!item) return;
        const oldCover = item.image;
        const rest = (Array.isArray(item.images) ? item.images : []).filter((u) => u && u !== oldCover);
        item.image = rest[0] || "";
        item.images = rest;
        commitDraftChange(true);
      };
    });

    // Skills items (bilingual TH | EN preserved)
    $$("[data-skill-bi]", body).forEach((el) => {
      el.oninput = () => {
        const [gi, si] = el.dataset.skillBi.split(".").map(Number);
        const it = draft.skills?.[gi]?.items?.[si];
        if (!it) return;
        const cur = it.name;
        const next = cur && typeof cur === "object" ? { ...cur } : { th: cur || "", en: cur || "" };
        next[el.dataset.biLang] = el.value;
        it.name = next;
        commitDraftChange(false);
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
        draft.skills[gi].items.push({ name: { th: "ทักษะใหม่", en: "New Skill" }, level: 80 });
        commitDraftChange(true);
      };
    });
    $$("[data-move-skill]", body).forEach((b) => {
      b.onclick = () => {
        const [gi, si] = b.dataset.moveSkill.split(".").map(Number);
        const list = draft.skills?.[gi]?.items;
        if (Array.isArray(list)) {
          moveItem(list, si, Number(b.dataset.dir));
          commitDraftChange(true);
        }
      };
    });
    $$("[data-del-skill]", body).forEach((b) => {
      b.onclick = () => {
        if (!confirm(L().confirm_del)) return;
        const [gi, si] = b.dataset.delSkill.split(".").map(Number);
        draft.skills[gi].items.splice(si, 1);
        commitDraftChange(true);
      };
    });

    // Add / Duplicate / Delete / Move array items
    const defaults = {
      facts: () => ({ icon: "heart", label: { th: "หัวข้อ", en: "Label" }, value: { th: "ข้อมูล", en: "Value" }, url: "" }),
      socials: () => ({ type: "website", url: "https://" }),
      likes: () => ({ emoji: "✨", title: { th: "หัวข้อ", en: "Title" }, text: { th: "คำอธิบาย", en: "Description" } }),
      stats: () => ({ value: "10+", label: { th: "โปรเจกต์", en: "Projects" } }),
      experience: () => ({ period: { th: "2567 – ปัจจุบัน", en: "2024 – Present" }, current: false, title: { th: "ตำแหน่ง", en: "Role" }, org: { th: "องค์กร", en: "Organization" }, points: { th: [], en: [] }, tags: [] }),
      skills: () => ({ group: { th: "กลุ่มทักษะ", en: "Skill Group" }, items: [{ name: { th: "ทักษะใหม่", en: "New Skill" }, level: 80 }] }),
      projects: () => ({ emoji: "💻", image: "assets/img/showcase-it.svg", images: ["assets/img/showcase-it.svg"], title: { th: "ชื่อโปรเจกต์", en: "Project Title" }, desc: { th: "รายละเอียด", en: "Description" }, year: String(new Date().getFullYear()), category: "IT", tags: [], url: "", repo: "" }),
      gallery: () => ({ image: "assets/img/showcase-camera.svg", images: ["assets/img/showcase-camera.svg"], tag: { th: "ภาพกิจกรรม", en: "Showcase" }, title: { th: "ชื่อภาพ / ผลงาน", en: "Photo Title" }, caption: { th: "รายละเอียดสั้นๆ...", en: "Short caption..." } }),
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
    $$("[data-dup]", body).forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.dup;
        const idx = Number(b.dataset.idx);
        const arr = draft[k];
        if (!Array.isArray(arr) || !arr[idx]) return;
        arr.splice(idx + 1, 0, JSON.parse(JSON.stringify(arr[idx])));
        commitDraftChange(true);
        App.toast(`✓ ${L().dup}`);
      };
    });
    $$("[data-del]", body).forEach((b) => {
      b.onclick = () => {
        if (!confirm(L().confirm_del)) return;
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

    // Built-in image preset picker (1-click swap)
    $$("[data-preset-type]", body).forEach((b) => {
      b.onclick = () => {
        const type = b.dataset.presetType;
        const src = b.dataset.presetSrc;
        const idx = Number(b.dataset.presetIdx);
        if (type === "path") {
          setByPath(draft, b.dataset.presetKey, src);
        } else if (draft[type]?.[idx]) {
          const item = draft[type][idx];
          const list = ensureImagesList(item).filter((u) => u !== src);
          item.image = src;
          item.images = [src, ...list].slice(0, 8);
        }
        commitDraftChange(true);
        App.toast(`✓ ${src.split("/").pop()}`);
      };
    });

    // Shared upload handler supporting GitHub mode AND 100 MB IndexedDB Website Vault / 403-fallback mode
    const handleSingleFile = async (file, prefix, maxDim) => {
      if (GH.isAuthenticated() && !localMode) {
        try {
          const up = await GH.uploadImageAsset(file, prefix, maxDim);
          studioWriteError = "";
          renderWriteAlert();
          App.setTempImage(up.path, up.previewDataUrl);
          return { url: up.path, bytes: up.bytes, label: up.path };
        } catch (err) {
          if (err?.message === "TOKEN_NO_CONTENTS_WRITE" || err?.message === "NO_WRITE_PERMISSION") {
            studioWriteError = mapAuthError(err);
            const processed = await Sec.processImageFile(file, Math.min(maxDim || 1200, 1200));
            const stored = await Sec.saveMediaBlob(processed.blob, prefix, { width: processed.width, height: processed.height });
            refreshStudioQuota();
            renderWriteAlert();
            return { url: stored.url, bytes: stored.bytes, label: biTxt("คลังรูปในเว็บ", "website media"), fellBack: true };
          }
          throw err;
        }
      }
      const processed = await Sec.processImageFile(file, Math.min(maxDim || 1200, 1200));
      const stored = await Sec.saveMediaBlob(processed.blob, prefix, { width: processed.width, height: processed.height });
      refreshStudioQuota();
      return { url: stored.url, bytes: stored.bytes, label: biTxt("คลังรูปในเว็บ", "website WebP") };
    };

    // Multi-image deck editor actions
    $$("[data-deck-upload]", body).forEach((inp) => {
      inp.onchange = async () => {
        const files = Array.from(inp.files || []);
        if (!files.length) return;
        const scope = inp.dataset.deckUpload;
        const idx = Number(inp.dataset.deckIdx);
        const item = draft[scope]?.[idx];
        if (!item) { inp.value = ""; return; }
        App.toast(L().uploading);
        try {
          const list = ensureImagesList(item);
          let added = 0;
          let usedFallback = false;
          for (const f of files.slice(0, 6)) {
            if (list.length >= 8) break;
            const res = await handleSingleFile(f, `${scope}-${idx + 1}`, 1000);
            if (res.fellBack) usedFallback = true;
            if (!list.includes(res.url)) { list.push(res.url); added++; }
          }
          item.images = list;
          if (!item.image && list.length) item.image = list[0];
          commitDraftChange(true);
          App.toast(usedFallback ? L().staged_local_fallback : (added ? L().added_imgs.replace("{n}", added) : L().deck_full));
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          inp.value = "";
        }
      };
    });
    $$("[data-deck-addurl]", body).forEach((b) => {
      b.onclick = () => {
        const scope = b.dataset.deckAddurl;
        const idx = Number(b.dataset.deckIdx);
        const item = draft[scope]?.[idx];
        if (!item) return;
        const raw = prompt(biTxt("ใส่ URL รูปภาพ หรือ path เช่น assets/img/...:", "Enter image URL or assets/img/... path:"));
        const safe = Sec.safeImgUrl(raw || "");
        if (!safe) { if (raw) App.toast(biTxt("URL รูปภาพไม่ถูกต้อง", "Invalid image URL")); return; }
        const list = ensureImagesList(item);
        if (!list.includes(safe) && list.length < 8) list.push(safe);
        item.images = list;
        if (!item.image) item.image = safe;
        commitDraftChange(true);
      };
    });
    $$("[data-deck-cover]", body).forEach((b) => {
      b.onclick = () => {
        const item = draft[b.dataset.deckCover]?.[Number(b.dataset.deckIdx)];
        if (!item) return;
        const pos = Number(b.dataset.deckPos);
        const list = ensureImagesList(item);
        if (pos <= 0 || pos >= list.length) return;
        const [picked] = list.splice(pos, 1);
        list.unshift(picked);
        item.image = picked;
        item.images = list;
        commitDraftChange(true);
      };
    });
    $$("[data-deck-move]", body).forEach((b) => {
      b.onclick = () => {
        const item = draft[b.dataset.deckMove]?.[Number(b.dataset.deckIdx)];
        if (!item) return;
        const list = ensureImagesList(item);
        moveItem(list, Number(b.dataset.deckPos), Number(b.dataset.dir));
        item.images = list;
        item.image = list[0] || "";
        commitDraftChange(true);
      };
    });
    $$("[data-deck-del]", body).forEach((b) => {
      b.onclick = () => {
        if (!confirm(L().confirm_del_img)) return;
        const item = draft[b.dataset.deckDel]?.[Number(b.dataset.deckIdx)];
        if (!item) return;
        const list = ensureImagesList(item);
        list.splice(Number(b.dataset.deckPos), 1);
        item.images = list;
        item.image = list[0] || "";
        commitDraftChange(true);
      };
    });

    // Single cover image uploads (avatar, gallery & project covers)
    $$("[data-upload-target]", body).forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        App.toast(L().uploading);
        try {
          const res = await handleSingleFile(file, inp.dataset.prefix || "img", Number(inp.dataset.maxdim || 640));
          setByPath(draft, inp.dataset.uploadTarget, res.url);
          commitDraftChange(true);
          App.toast(res.fellBack ? L().staged_local_fallback : `✓ ${res.label} (${Math.round(res.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          inp.value = "";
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
          const res = await handleSingleFile(file, `project-${idx + 1}`, 1000);
          const item = draft.projects[idx];
          const list = ensureImagesList(item).filter((u) => u !== res.url);
          item.image = res.url;
          item.images = [res.url, ...list].slice(0, 8);
          commitDraftChange(true);
          App.toast(res.fellBack ? L().staged_local_fallback : `✓ ${res.label} (${Math.round(res.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          inp.value = "";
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
          const res = await handleSingleFile(file, `gallery-${idx + 1}`, 1000);
          const item = draft.gallery[idx];
          const list = ensureImagesList(item).filter((u) => u !== res.url);
          item.image = res.url;
          item.images = [res.url, ...list].slice(0, 8);
          commitDraftChange(true);
          App.toast(res.fellBack ? L().staged_local_fallback : `✓ ${res.label} (${Math.round(res.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          inp.value = "";
        }
      };
    });

    // Security & System Health bindings
    const healthBtn = $("#btn-health-check", body);
    if (healthBtn) {
      healthBtn.onclick = async () => {
        healthBusy = true;
        healthBtn.disabled = true;
        healthBtn.textContent = L().health_running;
        healthResults = await runSystemHealthCheck(draft);
        healthBusy = false;
        renderTabBody();
      };
    }

    const secGh = $("#sec-gh-btn", body);
    if (secGh) secGh.onclick = () => { closeStudio(); authOpen = true; forceTokenSetup = false; renderAuthModal(); };

    const secLocalReset = $("#sec-local-reset", body);
    if (secLocalReset) secLocalReset.onclick = async () => {
      const t = L();
      const mStats = Sec.getMediaStats ? Sec.getMediaStats() : { count: 0 };
      const dirtyNow = (Sec.hasLocalProfile && Sec.hasLocalProfile()) || isDirty() || (mStats.count || 0) > 0;
      if (dirtyNow && !confirm(t.confirm_reset_site)) return;
      await Sec.clearSiteProfile();
      Sec.clearDraft();
      draft = await App.reloadFromStore(true);
      baselineJson = JSON.stringify(draft);
      renderTabBody();
      updateDirtyIndicator();
      updateAdminChrome();
      refreshStudioQuota();
      App.toast("✓ " + t.local_reset);
    };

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
      expBtn.onclick = async () => {
        expBtn.disabled = true;
        try {
          const hydrated = Sec.hydrateMediaForExport ? await Sec.hydrateMediaForExport(draft) : draft;
          const blob = new Blob([JSON.stringify(Sec.validateProfile(hydrated), null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `proflies-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          expBtn.disabled = false;
        }
      };
    }
    const impInp = $("#inp-import-json", body);
    if (impInp) {
      impInp.onchange = async () => {
        const file = impInp.files?.[0];
        if (!file) return;
        try {
          const txt = await file.text();
          const parsed = Sec.validateProfile(JSON.parse(txt));
          const ingested = Sec.ingestImportedMedia ? await Sec.ingestImportedMedia(parsed) : parsed;
          draft = Sec.validateProfile(ingested);
          commitDraftChange(true);
          refreshStudioQuota();
          App.toast("✓ Imported into draft");
        } catch (err) {
          App.toast(err?.message === "MEDIA_QUOTA_EXCEEDED" ? mapAuthError(err) : "Invalid JSON file");
        } finally {
          impInp.value = "";
        }
      };
    }
  }

  function summarizeDiff(baseObj, nextObj) {
    const keys = ["name", "role", "tagline", "photo", "altPhoto", "cvUrl", "available", "personal", "facts", "contact", "socials", "stats", "likes", "about", "experience", "skills", "projects", "gallery", "posts", "education", "certifications", "defaultPet", "defaultStyle"];
    return keys.filter((k) => JSON.stringify(baseObj?.[k]) !== JSON.stringify(nextObj?.[k]));
  }

  async function uploadPendingDataUrls(profObj) {
    const next = JSON.parse(JSON.stringify(profObj));
    const isPendingImg = (s) => /^data:image\/(webp|png|jpeg);base64,/i.test(String(s || "")) || /^idb:\/\/img\/[a-z0-9._-]+$/i.test(String(s || ""));
    const uploadedMap = new Map();
    const mapUrl = async (val, prefix) => {
      if (!isPendingImg(val)) return val;
      if (uploadedMap.has(val)) return uploadedMap.get(val);
      const rawUrl = val.startsWith("idb://") && Sec.getMediaDataUrl ? await Sec.getMediaDataUrl(val) : val;
      if (!rawUrl || !/^data:image\//i.test(rawUrl)) return val;
      const up = await GH.uploadDataUrlAsset(rawUrl, prefix);
      uploadedMap.set(val, up.path);
      App.setTempImage(up.path, up.previewDataUrl);
      return up.path;
    };
    next.photo = await mapUrl(next.photo, "avatar");
    next.altPhoto = await mapUrl(next.altPhoto, "alt-avatar");
    for (let i = 0; i < (next.projects || []).length; i++) {
      const p = next.projects[i];
      p.image = await mapUrl(p.image, `project-${i + 1}`);
      if (Array.isArray(p.images)) {
        for (let j = 0; j < p.images.length; j++) p.images[j] = await mapUrl(p.images[j], `project-${i + 1}-${j + 1}`);
      }
    }
    for (let i = 0; i < (next.gallery || []).length; i++) {
      const g = next.gallery[i];
      g.image = await mapUrl(g.image, `gallery-${i + 1}`);
      if (Array.isArray(g.images)) {
        for (let j = 0; j < g.images.length; j++) g.images[j] = await mapUrl(g.images[j], `gallery-${i + 1}-${j + 1}`);
      }
    }
    return next;
  }

  async function handlePublish() {
    const t = L();
    if (localMode) {
      const btn = $("#studio-publish");
      if (btn) btn.disabled = true;
      try {
        const res = await Sec.saveSiteProfile({ ...draft, updatedAt: new Date().toISOString() });
        if (!res.ok) { App.toast(res.error === "MEDIA_QUOTA_EXCEEDED" ? t.local_storage_full : (res.error || t.local_storage_full)); return; }
        Sec.clearDraft();
        baselineJson = JSON.stringify(draft);
        App.setProfile(draft, { applyPet: true, applyStyle: true });
        updateDirtyIndicator();
        updateAdminChrome();
        refreshStudioQuota();
        App.toast(`${t.local_saved_ok} (${formatQuota()})`);
      } finally {
        if ($("#studio-publish")) $("#studio-publish").disabled = false;
      }
      return;
    }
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
      const prepared = await uploadPendingDataUrls(draft);
      const res = await GH.commitProfile(prepared, msg);
      await Sec.clearSiteProfile();
      studioWriteError = "";
      renderWriteAlert();
      draft = JSON.parse(JSON.stringify(res.profile));
      baselineJson = JSON.stringify(res.profile);
      App.setProfile(draft, { applyPet: true, applyStyle: true });
      revLoaded = false;
      updateDirtyIndicator();
      updateAdminChrome();
      refreshStudioQuota();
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
        if (err?.message === "TOKEN_NO_CONTENTS_WRITE" || err?.message === "NO_WRITE_PERMISSION" || /resource not accessible by personal access token/i.test(err?.message || "")) {
          studioWriteError = mapAuthError(err);
          renderWriteAlert();
        }
        App.toast(mapAuthError(err));
      }
    } finally {
      if ($("#studio-publish")) {
        $("#studio-publish").disabled = false;
        $("#studio-publish").textContent = localMode ? t.local_save : t.publish;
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
  });

  window.addEventListener("studio:modal-closed", (e) => {
    if (e.detail?.id === "studio-backdrop") {
      studioOpen = false;
      $("#studio-backdrop")?.remove();
      updateAdminChrome();
    } else if (e.detail?.id === "auth-modal") {
      stopLockoutTimer();
      authOpen = false;
      $("#auth-modal")?.remove();
    }
  });

  window.addEventListener("studio:open", (e) => {
    const reqTab = e.detail?.tab || "general";
    const reqSec = e.detail?.sec || "";
    activeTab = reqTab;
    if (GH.isAuthenticated()) openStudio(false);
    else if ((Sec.hasLocalProfile && Sec.hasLocalProfile()) || localMode) openStudio(true);
    else { openAuthModal(); return; }
    if (reqSec) {
      requestAnimationFrame(() => {
        const target = $(`[data-adm-sec="${reqSec}"]`, $("#studio-body"));
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          target.classList.remove("is-target");
          void target.offsetWidth;
          target.classList.add("is-target");
        }
      });
    }
  });

  GH.onSessionChange((ev) => {
    updateAdminChrome();
    if (ev.type === "unlocked") {
      studioWriteError = "";
      if (studioOpen) renderWriteAlert();
    } else if (ev.type === "write-denied") {
      studioWriteError = L().err_no_contents_write;
      if (studioOpen) renderWriteAlert();
    } else if (ev.type === "locked") {
      studioWriteError = "";
      closeStudio();
      if (ev.reason === "idle") App.toast(L().locked_idle);
    }
  });

  window.addEventListener("profile:lang", () => {
    updateAdminChrome();
    if (authOpen) renderAuthModal();
    if (studioOpen) renderStudio();
  });

  window.addEventListener("profile:source", () => {
    updateAdminChrome();
  });

  updateAdminChrome();
})();
