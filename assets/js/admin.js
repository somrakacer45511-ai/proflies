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
      tab_card: "🎨 การ์ด & ลูกเล่น",
      tab_general: "ทั่วไป & ติดต่อ",
      tab_about: "เกี่ยวกับ & สถิติ",
      tab_work: "งาน & ทักษะ",
      tab_portfolio: "ผลงาน & การศึกษา",
      tab_security: "ความปลอดภัย & ประวัติ",
      ease_btn_on: "⚡ โหมดใช้ง่าย (ภาษาเดียว)",
      ease_btn_off: "🌐 โหมด 2 ภาษา (TH | EN)",
      ease_desc_on: "กำลังแก้ไขแบบภาษาเดียวที่ใช้งานง่าย (ซิงก์ช่องว่างให้อัตโนมัติ)",
      ease_desc_off: "กำลังแสดงช่องกรอก ไทย | อังกฤษ คู่กันทั้งหมด",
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
      cyber_title_login: "SYSTEM ACCESS PORTAL",
      cyber_sub_login: "ยืนยันตัวตนด้วย Username และ Password ที่เข้ารหัสด้วย PBKDF2-SHA256",
      cyber_title_init: "INITIALIZE ADMIN ACCESS",
      cyber_sub_init: "ตั้งค่าบัญชีผู้ดูแลระบบครั้งแรก เพื่อปกป้อง Studio และคลังภาพ 100 MB",
      cyber_tab_login: "🔐 เข้าสู่ระบบ (Sign In)",
      cyber_tab_setup: "⚡ สร้างบัญชี (Setup)",
      user_label: "ชื่อผู้ใช้ (Username)",
      user_ph: "เช่น somrak หรือ admin01 (3-32 ตัวอักษร)",
      display_label: "ชื่อแสดงผล (Display Name — ไม่บังคับ)",
      display_ph: "เช่น Somrak (Admin)",
      pass_label: "รหัสผ่าน (Password อย่างน้อย 8 ตัว)",
      pass_confirm: "ยืนยันรหัสผ่านอีกครั้ง",
      remember_user: "จำชื่อผู้ใช้ไว้ในเครื่อง (ไม่บันทึกรหัสผ่าน)",
      btn_cyber_login: "🔓 ยืนยันตัวตนและเข้าสู่ระบบ",
      btn_cyber_setup: "⚡ เข้ารหัสและสร้างบัญชีผู้ดูแล",
      cyber_verifying: "กำลังถอดรหัส PBKDF2-SHA256 และตรวจสอบสิทธิ์...",
      cyber_granted: "✓ ACCESS GRANTED — ยินดีต้อนรับ @{u} ({role})",
      cyber_setup_locked_note: "มีบัญชีผู้ดูแลหลักอยู่ในระบบแล้ว กรุณาเข้าสู่ระบบที่แท็บ Sign In (สามารถเพิ่มผู้ใช้ใหม่ได้หลังเข้าสู่ระบบในแท็บ ความปลอดภัย)",
      cyber_reset_lbl: "ลืมรหัสผ่าน หรือต้องการตั้งค่าบัญชีในเครื่องใหม่?",
      cyber_reset_btn: "ล้างบัญชีในเครื่อง",
      cyber_reset_confirm: "คำเตือน: การล้างบัญชีจะลบบัญชีผู้ใช้และรหัสผ่านทั้งหมดในเบราว์เซอร์นี้ (ข้อมูลเว็บและรูปที่อัปโหลดยังคงอยู่) ต้องการดำเนินการต่อหรือไม่?",
      err_bad_auth: "Username หรือ Password ไม่ถูกต้อง (ผิด {n} ครั้ง)",
      err_user_short: "Username ต้องมี 3–32 ตัว (ใช้ได้เฉพาะ a-z, 0-9, ., _, -)",
      err_pass_short: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร",
      err_pass_mismatch: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
      err_user_exists: "Username นี้ถูกใช้งานแล้ว",
      err_crypto: "Web Crypto API ต้องทำงานภายใต้ HTTPS หรือ localhost เท่านั้น",
      err_forbidden_role: "สิทธิ์บัญชีนี้ไม่สามารถดำเนินการคำสั่งนี้ได้",
      err_last_admin: "ต้องมีบัญชีสิทธิ์ Admin อย่างน้อย 1 บัญชีเสมอ",
      caps_on: "CAPS LOCK เปิดอยู่",
      banner_locked: "💾 มีข้อมูลเว็บที่ปรับแต่งไว้ · 🔒 ล็อกอยู่",
      unlock_login_btn: "🔐 เข้าสู่ระบบ",
      viewer_ro: "👁️ บัญชีสิทธิ์ VIEWER (โหมดดูข้อมูลและตรวจสุขภาพระบบอย่างเดียว — แก้ไข/บันทึกไม่ได้)",
      admin_only_note: "เฉพาะสิทธิ์ ADMIN เท่านั้น",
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
      tab_card: "🎨 Card & Extras",
      tab_general: "General & Contact",
      tab_about: "About & Stats",
      tab_work: "Work & Skills",
      tab_portfolio: "Projects & Edu",
      tab_security: "Security & History",
      ease_btn_on: "⚡ Easy Mode (Single Lang)",
      ease_btn_off: "🌐 Bilingual (TH | EN)",
      ease_desc_on: "Editing in 1 clean language (auto-syncs empty fields)",
      ease_desc_off: "Showing both Thai & English side-by-side inputs",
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
      cyber_title_login: "SYSTEM ACCESS PORTAL",
      cyber_sub_login: "Authenticate with Username & Password protected by PBKDF2-SHA256.",
      cyber_title_init: "INITIALIZE ADMIN ACCESS",
      cyber_sub_init: "Set up your primary Admin account to lock & protect the studio & 100 MB vault.",
      cyber_tab_login: "🔐 Sign In",
      cyber_tab_setup: "⚡ Create Admin",
      user_label: "Username",
      user_ph: "e.g. somrak or admin01 (3-32 chars)",
      display_label: "Display Name (Optional)",
      display_ph: "e.g. Somrak (Admin)",
      pass_label: "Password (min 8 chars)",
      pass_confirm: "Confirm Password",
      remember_user: "Remember username on this browser (password never stored)",
      btn_cyber_login: "🔓 Authenticate & Enter",
      btn_cyber_setup: "⚡ Initialize & Enter Studio",
      cyber_verifying: "Deriving PBKDF2-SHA256 key & verifying...",
      cyber_granted: "✓ ACCESS GRANTED — Welcome @{u} ({role})",
      cyber_setup_locked_note: "An Admin account already exists on this browser. Please sign in on the Sign In tab (additional users can be added inside Studio → Security).",
      cyber_reset_lbl: "Forgot password or want to reset local accounts?",
      cyber_reset_btn: "Reset Auth Vault",
      cyber_reset_confirm: "Warning: This will delete all local user accounts & credentials in this browser (your website edits and images remain safe). Continue?",
      err_bad_auth: "Invalid username or password ({n} failed attempt(s))",
      err_user_short: "Username must be 3–32 chars (a-z, 0-9, ., _, -)",
      err_pass_short: "Password must be at least 8 characters",
      err_pass_mismatch: "Password confirmation does not match",
      err_user_exists: "Username already exists",
      err_crypto: "Web Crypto API requires HTTPS or localhost",
      err_forbidden_role: "Your account role cannot perform this action",
      err_last_admin: "At least one Admin account must remain",
      caps_on: "CAPS LOCK ON",
      banner_locked: "💾 Custom edits saved · 🔒 Locked",
      unlock_login_btn: "🔐 Sign In",
      viewer_ro: "👁️ VIEWER Mode (Read-only inspection — editing and saving are disabled)",
      admin_only_note: "Admin role required",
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
  let authTab = "login";
  let studioOpen = false;
  let localMode = false;
  let activeTab = "card";
  let easyMode = true;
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
  const activeSiteSess = () => (Sec.getSiteSession ? Sec.getSiteSession() : null);
  const isViewerRole = () => !GH.isAuthenticated() && activeSiteSess()?.role === "viewer";
  const isAdminRole = () => GH.isAuthenticated() || activeSiteSess()?.role === "admin";
  const strengthScore = (pwd) => {
    const s = String(pwd || "");
    if (!s) return 0;
    const st = Sec.pinStrength(s);
    return Math.min(4, Math.max(1, st.level + 1));
  };

  /* ---------- header / banner sync ---------- */
  function updateAdminChrome() {
    const ghAuthed = GH.isAuthenticated();
    const siteSess = activeSiteSess();
    const authed = Boolean(ghAuthed || siteSess);
    const hasLocal = Sec.hasLocalProfile && Sec.hasLocalProfile();
    document.body.classList.toggle("is-editing", Boolean(ghAuthed || (siteSess && siteSess.role !== "viewer")));

    const hdrBtn = $("#admin-btn");
    const hdrIcon = $("#admin-btn-icon");
    if (hdrBtn && hdrIcon) {
      hdrBtn.classList.toggle("is-unlocked", authed);
      hdrIcon.textContent = ghAuthed ? "🔓" : (siteSess ? "🛡️" : "🔐");
      hdrBtn.setAttribute("aria-label", authed ? L().admin_unlocked : L().admin_btn);
      hdrBtn.title = authed ? `${L().admin_unlocked}${siteSess ? ` (@${siteSess.username})` : ""}` : L().admin_btn;
    }

    let banner = $(".admin-banner");
    if (authed || hasLocal) {
      if (!banner) {
        banner = document.createElement("div");
        banner.className = "admin-banner";
        document.body.appendChild(banner);
      }
      if (ghAuthed) {
        banner.classList.remove("is-local");
        const s = GH.getSessionInfo();
        banner.innerHTML = `
          <span>🔓 @${esc(s?.login || CFG.owner)}${isDirty() ? " *" : ""}</span>
          <button type="button" data-act="open-studio">${esc(L().admin_unlocked)}</button>
          <button type="button" data-act="lock">${esc(L().lock_now)}</button>
        `;
      } else if (siteSess) {
        banner.classList.add("is-local");
        banner.innerHTML = `
          <span>🛡️ @${esc(siteSess.username)} · ${esc(siteSess.role.toUpperCase())}${isDirty() ? " *" : ""}</span>
          <button type="button" data-act="open-local">${esc(L().admin_unlocked)}</button>
          <button type="button" data-act="site-lock">${esc(L().lock_now)}</button>
        `;
      } else {
        banner.classList.add("is-local");
        banner.innerHTML = `
          <span>${esc(L().banner_locked)}</span>
          <button type="button" data-act="open-auth">${esc(L().unlock_login_btn)}</button>
        `;
      }
      banner.onclick = async (e) => {
        const b = e.target.closest("button[data-act]");
        if (!b) return;
        if (b.dataset.act === "open-studio") openStudio(false);
        if (b.dataset.act === "open-local") openStudio(true);
        if (b.dataset.act === "open-auth") openAuthModal();
        if (b.dataset.act === "lock") { GH.lockSession("manual"); closeStudio(); }
        if (b.dataset.act === "site-lock") { Sec.logoutSiteUser && Sec.logoutSiteUser("manual"); closeStudio(); App.toast("🔒"); }
      };
    } else if (banner) {
      banner.remove();
    }
  }

  /* ---------- High-Tech Cyber Auth Portal Modal ---------- */
  function openAuthModal() {
    if (GH.isAuthenticated()) { openStudio(false); return; }
    if (Sec.isSiteAuthed && Sec.isSiteAuthed()) { openStudio(true); return; }
    authTab = Sec.hasSiteUsers && !Sec.hasSiteUsers() ? "setup" : "login";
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
    if (err.message === "BAD_AUTH_CREDENTIALS") return t.err_bad_auth.replace("{n}", err.failInfo?.fails || 1);
    if (err.message === "INVALID_USERNAME") return t.err_user_short;
    if (err.message === "PASSWORD_TOO_SHORT" || err.message === "PASSWORD_REQUIRED") return t.err_pass_short;
    if (err.message === "USER_EXISTS") return t.err_user_exists;
    if (err.message === "ADMIN_ALREADY_EXISTS") return t.cyber_setup_locked_note;
    if (err.message === "CRYPTO_UNAVAILABLE") return t.err_crypto;
    if (err.message === "FORBIDDEN_ROLE") return t.err_forbidden_role;
    if (err.message === "LAST_ADMIN_REQUIRED") return t.err_last_admin;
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

  function renderAuthModal(errorMsg = "", opts = {}) {
    if (!authOpen) return;
    stopLockoutTimer();
    let modal = $("#auth-modal");
    const isNew = !modal;
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "auth-modal";
      modal.className = "modal-backdrop cyber-backdrop";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      rootEl.appendChild(modal);
    }
    const t = L();
    const hasUsers = Boolean(Sec.hasSiteUsers && Sec.hasSiteUsers());
    const userCount = Sec.listSiteUsers ? Sec.listSiteUsers().length : 0;
    const siteGuard = Sec.getSiteGuardStatus ? Sec.getSiteGuardStatus() : { fails: 0, lockedMs: 0 };
    const siteWaitSec = Math.ceil((siteGuard.lockedMs || 0) / 1000);
    const lastUser = Sec.getLastSiteUser ? Sec.getLastSiteUser() : "";

    const hasVault = !forceTokenSetup && Sec.hasVault();
    const meta = hasVault ? Sec.getVaultMeta() : null;
    const ghGuard = Sec.getGuardStatus();
    const ghWaitSec = Math.ceil(ghGuard.lockedMs / 1000);
    const canCrypto = Sec.hasCrypto();
    const openGhAdv = Boolean(forceTokenSetup || opts.openGh);

    const statusState = siteWaitSec > 0 ? "locked" : (errorMsg ? "denied" : "ready");
    const statusText = siteWaitSec > 0
      ? `LOCKDOWN ${siteWaitSec}s`
      : (errorMsg ? "AUTH DENIED" : (authTab === "setup" && !hasUsers ? "INIT REQUIRED" : (lastUser ? `ID: @${lastUser}` : "AWAITING KEY")));

    const reticleSvg = `
      <div class="cyber-reticle" aria-hidden="true">
        <svg class="cyber-ring" viewBox="0 0 80 80" fill="none">
          <circle cx="40" cy="40" r="35" stroke="currentColor" stroke-width="1.5" stroke-dasharray="10 6 3 6" />
          <polygon points="40,4 71,22 71,58 40,76 9,58 9,22" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55" />
        </svg>
        <svg class="cyber-ring-inner" viewBox="0 0 60 60" fill="none">
          <circle cx="30" cy="30" r="24" stroke="currentColor" stroke-width="1.4" stroke-dasharray="14 8" />
        </svg>
        <div class="cyber-core-icon">${authTab === "setup" && !hasUsers ? "⚡" : "🛡️"}</div>
      </div>`;

    const loginPanelHtml = `
      ${errorMsg && authTab === "login" ? `<div class="cyber-alert" id="cyber-err" role="alert">${esc(errorMsg)}</div>` : ""}
      ${siteWaitSec > 0 ? `<div class="cyber-alert is-warn" id="cyber-cooldown">${esc(t.err_locked_out.replace("{s}", siteWaitSec))}</div>` : ""}
      <form id="cyber-login-form" autocomplete="on">
        <div class="cyber-field">
          <div class="cyber-label-row"><label for="cyber-user">${esc(t.user_label)}</label></div>
          <div class="cyber-input-row">
            <span class="cyber-prefix">USR</span>
            <input class="cyber-input" type="text" id="cyber-user" value="${esc(lastUser)}" placeholder="${esc(t.user_ph)}" required minlength="3" maxlength="32" autocomplete="username" spellcheck="false" ${siteWaitSec > 0 ? "disabled" : ""} />
          </div>
        </div>
        <div class="cyber-field">
          <div class="cyber-label-row">
            <label for="cyber-pass">${esc(t.pass_label)}</label>
            <span class="cyber-caps-warn" id="cyber-caps-login" hidden>${esc(t.caps_on)}</span>
          </div>
          <div class="cyber-input-row">
            <span class="cyber-prefix">KEY</span>
            <input class="cyber-input" type="password" id="cyber-pass" placeholder="••••••••" required autocomplete="current-password" ${siteWaitSec > 0 ? "disabled" : ""} />
            <button type="button" class="cyber-eye-btn" id="cyber-toggle-pass">${esc(t.show)}</button>
          </div>
        </div>
        <label class="cyber-check">
          <input type="checkbox" id="cyber-rem-user" checked />
          <span>${esc(t.remember_user)}</span>
        </label>
        <button type="submit" class="cyber-submit" id="cyber-login-submit" ${siteWaitSec > 0 ? "disabled" : ""}>${esc(t.btn_cyber_login)}</button>
      </form>`;

    const setupPanelHtml = hasUsers
      ? `<div class="cyber-alert is-warn" role="status">${esc(t.cyber_setup_locked_note)}</div>
         <button type="button" class="cyber-submit" id="btn-back-to-login">${esc(t.cyber_tab_login)}</button>`
      : `${errorMsg && authTab === "setup" ? `<div class="cyber-alert" id="cyber-err" role="alert">${esc(errorMsg)}</div>` : ""}
         <form id="cyber-setup-form" autocomplete="off">
           <div class="cyber-field">
             <div class="cyber-label-row"><label for="setup-user">${esc(t.user_label)}</label></div>
             <div class="cyber-input-row">
               <span class="cyber-prefix">USR</span>
               <input class="cyber-input" type="text" id="setup-user" placeholder="${esc(t.user_ph)}" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9._\\-]{3,32}" spellcheck="false" autocomplete="username" />
             </div>
           </div>
           <div class="cyber-field">
             <div class="cyber-label-row"><label for="setup-display">${esc(t.display_label)}</label></div>
             <div class="cyber-input-row">
               <span class="cyber-prefix">TAG</span>
               <input class="cyber-input" type="text" id="setup-display" placeholder="${esc(t.display_ph)}" maxlength="48" />
             </div>
           </div>
           <div class="cyber-field">
             <div class="cyber-label-row">
               <label for="setup-pass">${esc(t.pass_label)}</label>
               <span class="cyber-caps-warn" id="cyber-caps-setup" hidden>${esc(t.caps_on)}</span>
             </div>
             <div class="cyber-input-row">
               <span class="cyber-prefix">KEY</span>
               <input class="cyber-input" type="password" id="setup-pass" placeholder="••••••••" required minlength="8" autocomplete="new-password" />
               <button type="button" class="cyber-eye-btn" id="setup-toggle-pass">${esc(t.show)}</button>
             </div>
             <div class="cyber-strength" id="setup-strength" data-level="0">
               <div class="cyber-segs"><span class="cyber-seg"></span><span class="cyber-seg"></span><span class="cyber-seg"></span><span class="cyber-seg"></span></div>
               <span class="cyber-strength-txt" id="setup-strength-txt"></span>
             </div>
           </div>
           <div class="cyber-field">
             <div class="cyber-label-row"><label for="setup-pass2">${esc(t.pass_confirm)}</label></div>
             <div class="cyber-input-row">
               <span class="cyber-prefix">CHK</span>
               <input class="cyber-input" type="password" id="setup-pass2" placeholder="••••••••" required minlength="8" autocomplete="new-password" />
             </div>
           </div>
           <button type="submit" class="cyber-submit" id="cyber-setup-submit">${esc(t.btn_cyber_setup)}</button>
         </form>`;

    const ghUnlockHtml = `
      <p class="auth-sub">${esc(t.unlock_title)}${meta?.login ? ` (@${esc(meta.login)})` : ""} — ${esc(t.unlock_sub)}</p>
      ${ghWaitSec > 0 ? `<div class="cyber-alert is-warn" id="unlock-cooldown">${esc(t.err_locked_out.replace("{s}", ghWaitSec))}</div>` : ""}
      <form id="unlock-form" autocomplete="off">
        <div class="adm-field">
          <label for="vault-pin">${esc(t.pin_label)}</label>
          <input class="adm-input" type="password" id="vault-pin" required minlength="8" autocomplete="current-password" ${ghWaitSec > 0 ? "disabled" : ""} />
        </div>
        <div class="auth-actions">
          <button type="submit" class="btn btn-primary btn-sm" id="unlock-submit" ${ghWaitSec > 0 ? "disabled" : ""}>${esc(t.unlock_btn)}</button>
          <button type="button" class="link-btn" id="switch-to-token">${esc(t.reset_vault)}</button>
        </div>
      </form>`;

    const fineUrl = "https://github.com/settings/personal-access-tokens/new";
    const ghTokenHtml = `
      <p class="auth-sub">${esc(t.login_title)} — ${esc(t.login_sub)}</p>
      <div class="guide-box">
        <strong>${esc(t.guide_title)}</strong>
        <ol>${t.guide_steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <a class="guide-link" href="${fineUrl}" target="_blank" rel="noopener">${esc(t.create_token)}</a>
      </div>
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
            <div class="cyber-strength" id="pin-strength" data-level="0">
              <div class="cyber-segs"><span class="cyber-seg"></span><span class="cyber-seg"></span><span class="cyber-seg"></span><span class="cyber-seg"></span></div>
              <span class="cyber-strength-txt" id="pin-meter-label"></span>
            </div>
          </div>
          <div class="adm-field">
            <label for="setup-pin2">${esc(t.pin_confirm)}</label>
            <input class="adm-input" type="password" id="setup-pin2" minlength="8" autocomplete="new-password" />
          </div>
        </div>
        <div class="auth-actions">
          <button type="submit" class="btn btn-primary btn-sm" id="token-submit">${esc(t.login_btn)}</button>
        </div>
      </form>`;

    modal.innerHTML = `
      <div class="modal-card cyber-auth-card${opts.shake ? " is-shake" : ""}" id="cyber-auth-card">
        <span class="cyber-corner tl" aria-hidden="true"></span>
        <span class="cyber-corner tr" aria-hidden="true"></span>
        <span class="cyber-corner bl" aria-hidden="true"></span>
        <span class="cyber-corner br" aria-hidden="true"></span>
        <div class="cyber-scanline" aria-hidden="true"></div>
        <button type="button" class="cyber-close" id="auth-close" aria-label="${esc(t.close)}">✕</button>

        <div class="cyber-hud-bar">
          <span class="cyber-chip">SEC-CORE v2.4</span>
          <span class="cyber-chip">PBKDF2-310K</span>
          <span class="cyber-status-pill" id="cyber-status-pill" data-state="${statusState}">${esc(statusText)}</span>
        </div>

        <div class="cyber-hero">
          ${reticleSvg}
          <div>
            <h2 class="cyber-title">${esc(authTab === "setup" && !hasUsers ? t.cyber_title_init : t.cyber_title_login)}</h2>
            <p class="cyber-sub">${esc(authTab === "setup" && !hasUsers ? t.cyber_sub_init : t.cyber_sub_login)}</p>
          </div>
        </div>

        <div class="cyber-tabs" role="tablist">
          <button type="button" role="tab" id="tab-cyber-login" aria-selected="${authTab === "login"}">${esc(t.cyber_tab_login)}</button>
          <button type="button" role="tab" id="tab-cyber-setup" aria-selected="${authTab === "setup"}">${esc(t.cyber_tab_setup)}</button>
        </div>

        ${authTab === "login" ? loginPanelHtml : setupPanelHtml}

        <div class="cyber-progress-wrap" id="cyber-progress" hidden><div class="cyber-progress-bar"></div></div>
        <div class="cyber-alert is-ok" id="cyber-granted-box" hidden role="status"></div>

        <div class="cyber-footer-meta">
          <span class="cyber-quota-chip" id="auth-quota-pill">${esc(formatQuota())}</span>
          <span>OPERATORS: ${userCount}</span>
        </div>

        <details class="cyber-advanced"${openGhAdv ? " open" : ""}>
          <summary>${esc(t.github_adv_title)}</summary>
          ${hasUsers ? `
            <div class="cyber-reset-box">
              <span>${esc(t.cyber_reset_lbl)}</span>
              <button type="button" class="cyber-reset-btn" id="btn-reset-auth">${esc(t.cyber_reset_btn)}</button>
            </div>` : ""}
          ${hasVault ? ghUnlockHtml : ghTokenHtml}
        </details>
      </div>`;

    const card = $("#cyber-auth-card", modal);
    const pill = $("#cyber-status-pill", modal);
    const prog = $("#cyber-progress", modal);
    const grantedBox = $("#cyber-granted-box", modal);

    const playGrantedSequence = async (sess) => {
      if (prog) prog.hidden = true;
      if (card) card.classList.add("is-granted");
      if (pill) {
        pill.dataset.state = "granted";
        pill.textContent = `VERIFIED · ${(sess.role || "admin").toUpperCase()}`;
      }
      if (grantedBox) {
        grantedBox.hidden = false;
        grantedBox.textContent = t.cyber_granted.replace("{u}", sess.username).replace("{role}", (sess.role || "admin").toUpperCase());
      }
      updateAdminChrome();
      await new Promise((r) => setTimeout(r, 340));
      closeAuthModal();
      openStudio(true);
    };

    const bindCaps = (inp, warnEl) => {
      if (!inp || !warnEl) return;
      const syncCaps = (ev) => {
        if (typeof ev.getModifierState === "function") warnEl.hidden = !ev.getModifierState("CapsLock");
      };
      inp.addEventListener("keydown", syncCaps);
      inp.addEventListener("keyup", syncCaps);
      inp.addEventListener("blur", () => { warnEl.hidden = true; });
    };

    if (siteWaitSec > 0 || ghWaitSec > 0) {
      lockoutTimer = setInterval(() => {
        const sRem = Math.ceil(((Sec.getSiteGuardStatus ? Sec.getSiteGuardStatus().lockedMs : 0) || 0) / 1000);
        const sWarn = $("#cyber-cooldown", modal);
        if (sWarn) {
          if (sRem <= 0) {
            sWarn.remove();
            if ($("#cyber-user", modal)) $("#cyber-user", modal).disabled = false;
            if ($("#cyber-pass", modal)) $("#cyber-pass", modal).disabled = false;
            if ($("#cyber-login-submit", modal)) $("#cyber-login-submit", modal).disabled = false;
            if (pill) { pill.dataset.state = "ready"; pill.textContent = "AWAITING KEY"; }
          } else {
            sWarn.textContent = L().err_locked_out.replace("{s}", sRem);
            if (pill) pill.textContent = `LOCKDOWN ${sRem}s`;
          }
        }
        const gRem = Math.ceil((Sec.getGuardStatus().lockedMs || 0) / 1000);
        const gWarn = $("#unlock-cooldown", modal);
        if (gWarn) {
          if (gRem <= 0) {
            gWarn.remove();
            if ($("#vault-pin", modal)) $("#vault-pin", modal).disabled = false;
            if ($("#unlock-submit", modal)) $("#unlock-submit", modal).disabled = false;
          } else {
            gWarn.textContent = L().err_locked_out.replace("{s}", gRem);
          }
        }
        if (sRem <= 0 && gRem <= 0) stopLockoutTimer();
      }, 1000);
    }

    $("#auth-close", modal).onclick = closeAuthModal;
    modal.onclick = (e) => { if (e.target === modal) closeAuthModal(); };
    $("#tab-cyber-login", modal).onclick = () => { if (authTab !== "login") { authTab = "login"; renderAuthModal(); } };
    $("#tab-cyber-setup", modal).onclick = () => { if (authTab !== "setup") { authTab = "setup"; renderAuthModal(); } };
    if ($("#btn-back-to-login", modal)) {
      $("#btn-back-to-login", modal).onclick = () => { authTab = "login"; renderAuthModal(); };
    }
    if ($("#btn-reset-auth", modal)) {
      $("#btn-reset-auth", modal).onclick = async () => {
        if (!confirm(t.cyber_reset_confirm)) return;
        await Sec.resetSiteAuthVault();
        authTab = "setup";
        updateAdminChrome();
        renderAuthModal();
        App.toast("✓ Auth Vault Reset");
      };
    }

    const loginForm = $("#cyber-login-form", modal);
    if (loginForm) {
      const uInp = $("#cyber-user", modal);
      const pInp = $("#cyber-pass", modal);
      bindCaps(pInp, $("#cyber-caps-login", modal));
      uInp.oninput = () => {
        const val = uInp.value.trim().toLowerCase();
        if (pill && pill.dataset.state !== "locked") {
          pill.dataset.state = "ready";
          pill.textContent = val ? `ID: @${val}` : "AWAITING KEY";
        }
      };
      $("#cyber-toggle-pass", modal).onclick = (e) => {
        const show = pInp.type === "password";
        pInp.type = show ? "text" : "password";
        e.target.textContent = show ? t.hide : t.show;
      };
      loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = $("#cyber-login-submit", modal);
        btn.disabled = true;
        if (pill) { pill.dataset.state = "verifying"; pill.textContent = "VERIFYING..."; }
        if (prog) prog.hidden = false;
        try {
          const sess = await Sec.loginSiteUser(uInp.value, pInp.value, { rememberUser: $("#cyber-rem-user", modal).checked });
          await playGrantedSequence(sess);
        } catch (err) {
          renderAuthModal(mapAuthError(err), { shake: true });
        }
      };
    }

    const setupForm = $("#cyber-setup-form", modal);
    if (setupForm) {
      const su = $("#setup-user", modal);
      const sd = $("#setup-display", modal);
      const sp1 = $("#setup-pass", modal);
      const sp2 = $("#setup-pass2", modal);
      const stWrap = $("#setup-strength", modal);
      const stTxt = $("#setup-strength-txt", modal);
      bindCaps(sp1, $("#cyber-caps-setup", modal));
      bindCaps(sp2, $("#cyber-caps-setup", modal));
      $("#setup-toggle-pass", modal).onclick = (e) => {
        const show = sp1.type === "password";
        sp1.type = show ? "text" : "password";
        sp2.type = show ? "text" : "password";
        e.target.textContent = show ? t.hide : t.show;
      };
      sp1.oninput = () => {
        const st = Sec.pinStrength(sp1.value);
        stWrap.dataset.level = sp1.value ? String(strengthScore(sp1.value)) : "0";
        stTxt.textContent = sp1.value ? (App.getLang() === "en" ? st.label.en : st.label.th) : "";
      };
      setupForm.onsubmit = async (e) => {
        e.preventDefault();
        if (sp1.value.length < 8) { renderAuthModal(t.err_pass_short, { shake: true }); return; }
        if (sp1.value !== sp2.value) { renderAuthModal(t.err_pass_mismatch, { shake: true }); return; }
        const btn = $("#cyber-setup-submit", modal);
        btn.disabled = true;
        if (pill) { pill.dataset.state = "verifying"; pill.textContent = "ENCRYPTING..."; }
        if (prog) prog.hidden = false;
        try {
          const created = await Sec.registerFirstAdmin(su.value, sp1.value, sd.value);
          await playGrantedSequence(created.session);
        } catch (err) {
          renderAuthModal(mapAuthError(err), { shake: true });
        }
      };
    }

    if (hasVault && $("#unlock-form", modal)) {
      $("#switch-to-token", modal).onclick = () => {
        Sec.wipeVault();
        forceTokenSetup = true;
        renderAuthModal("", { openGh: true });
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
          renderAuthModal(mapAuthError(err), { openGh: true, shake: true });
        }
      };
    } else if ($("#token-form", modal)) {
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
        const bar = $("#pin-strength", modal);
        const lbl = $("#pin-meter-label", modal);
        bar.dataset.level = e.target.value ? String(strengthScore(e.target.value)) : "0";
        lbl.textContent = e.target.value ? (App.getLang() === "en" ? st.label.en : st.label.th) : "";
      };

      $("#token-form", modal).onsubmit = async (e) => {
        e.preventDefault();
        const tok = $("#gh-token", modal).value.trim();
        const save = chk.checked;
        const pin1 = $("#setup-pin", modal).value;
        const pin2 = $("#setup-pin2", modal).value;
        if (save) {
          if (pin1.length < 8) { renderAuthModal(t.err_pin_short, { openGh: true, shake: true }); return; }
          if (pin1 !== pin2) { renderAuthModal(t.err_pin_mismatch, { openGh: true, shake: true }); return; }
        }
        const btn = $("#token-submit", modal);
        btn.disabled = true;
        try {
          const sess = await GH.loginWithToken(tok);
          if (save) await Sec.saveEncryptedVault(tok, pin1, sess);
          await afterLoginSuccess();
        } catch (err) {
          renderAuthModal(mapAuthError(err), { openGh: true, shake: true });
        }
      };
    }

    const focusTarget = authTab === "setup"
      ? ($("#setup-user", modal) || $("#btn-back-to-login", modal))
      : (siteWaitSec > 0 ? $("#auth-close", modal) : (lastUser ? $("#cyber-pass", modal) : $("#cyber-user", modal)));
    if (isNew && typeof App.openModal === "function") App.openModal(modal, focusTarget);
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
    if (GH.isAuthenticated()) {
      localMode = false;
    } else if (Sec.isSiteAuthed && Sec.isSiteAuthed()) {
      localMode = true;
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
    updateAdminChrome();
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
    const cls = multiline ? "adm-textarea" : "adm-input";
    const inp = (l, v, ph = l.toUpperCase()) =>
      multiline
        ? `<textarea class="${cls}" data-bi-path="${esc(path)}" data-bi-lang="${l}" placeholder="${esc(ph)}">${esc(v)}</textarea>`
        : `<input class="${cls}" type="text" data-bi-path="${esc(path)}" data-bi-lang="${l}" value="${esc(v)}" placeholder="${esc(ph)}" />`;
    if (easyMode) {
      const al = App.getLang();
      const singleLabel = String(label || "").replace(/\s*\(TH\s*\|\s*EN\)/i, "");
      const v = biGet(val, al) || biGet(val, al === "en" ? "th" : "en");
      return `<div class="adm-field">
        <label>${esc(singleLabel)}</label>
        ${inp(al, v, al === "en" ? "Type in English..." : "พิมพ์ข้อความ...")}
      </div>`;
    }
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
          <button type="button" class="btn btn-ghost btn-sm" data-vault-pick="${esc(scope)}" data-vault-idx="${idx}">🗂️ ${esc(biTxt("จากคลังรูป", "From Vault"))}</button>
        </div>
        <div class="drop-upload-zone" tabindex="0" data-drop-scope="${esc(scope)}" data-drop-idx="${idx}">
          <span>🖱️ ${esc(biTxt("ลากไฟล์รูปหลายใบมาวางตรงนี้ หรือกด Ctrl+V วางภาพที่ก๊อปปี้มาได้เลย (สูงสุด 8 รูป)", "Drag & drop multiple images here, or press Ctrl+V to paste clipboard image (max 8)"))}</span>
        </div>
        ${list.length ? `<div class="img-deck">
          ${list.map((src, di) => `
            <div class="img-deck-item${di === 0 ? " is-cover" : ""}">
              <img src="${esc(resolveSafeImg(src))}" alt="" />
              ${di === 0 ? `<span class="img-cover-pill">${esc(t.cover_badge)}</span>` : ""}
              <div class="img-deck-actions">
                ${di > 0 ? `<button type="button" data-deck-cover="${esc(scope)}" data-deck-idx="${idx}" data-deck-pos="${di}" title="${esc(t.set_cover)}">★</button>` : ""}
                <button type="button" data-crop-src="${esc(src)}" data-crop-scope="${esc(scope)}" data-crop-idx="${idx}" data-crop-pos="${di}" title="${esc(biTxt("ครอป/หมุน", "Crop/Rotate"))}">✂️</button>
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
    (safeProf.projects || []).forEach((p) => { if (p.image) imgs.add(p.image); if (p.beforeImage) imgs.add(p.beforeImage); if (p.afterImage) imgs.add(p.afterImage); (p.images || []).forEach((u) => imgs.add(u)); });
    (safeProf.gallery || []).forEach((g) => { if (g.image) imgs.add(g.image); if (g.beforeImage) imgs.add(g.beforeImage); if (g.afterImage) imgs.add(g.afterImage); (g.images || []).forEach((u) => imgs.add(u)); });
    (safeProf.customBlocks || []).forEach((b) => { if (b.image) imgs.add(b.image); });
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
    (safeProf.projects || []).forEach((p) => { chkBi(p.title); chkBi(p.desc); if (p.caseStudy) { chkBi(p.caseStudy.problem); chkBi(p.caseStudy.solution); chkBi(p.caseStudy.impact); } });
    (safeProf.gallery || []).forEach((g) => { chkBi(g.tag); chkBi(g.title); chkBi(g.caption); });
    (safeProf.posts || []).forEach((p) => { chkBi(p.tag); chkBi(p.title); chkBi(p.body); });
    (safeProf.education || []).forEach((e) => { chkBi(e.degree); chkBi(e.school); chkBi(e.period); });
    (safeProf.certifications || []).forEach((c) => { chkBi(c.degree); chkBi(c.school); chkBi(c.period); });
    if (safeProf.heroCard) {
      chkBi(safeProf.heroCard.ribbon);
      chkBi(safeProf.heroCard.nowLabel);
      (safeProf.heroCard.badges || []).forEach((b) => chkBi(b.text));
      (safeProf.heroCard.bubbles || []).forEach((b) => chkBi(b));
      (safeProf.heroCard.extraLinks || []).forEach((l) => chkBi(l.label));
    }
    (safeProf.customBlocks || []).forEach((b) => { chkBi(b.badge); chkBi(b.title); chkBi(b.body); chkBi(b.btnText); });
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

  /* ---------- Tab Renderers & Visual Card Studio ---------- */
  const EMOJI_QUICK = ["✨", "🔥", "💻", "📷", "🐾", "🐱", "🐶", "❤️", "🚀", "🎯", "⚡", "🎉", "📢", "☕", "💡", "🛠️", "🏆", "📌"];
  const BADGE_COLORS = ["amber", "teal", "coral", "pink", "sky", "violet"];

  const splitLeadingEmoji = (raw, fallback = "✨") => {
    const s = String(raw || "").trim();
    if (!s) return { emoji: fallback, label: "" };
    const idx = s.indexOf(" ");
    if (idx > 0 && idx <= 4) return { emoji: s.slice(0, idx).trim(), label: s.slice(idx + 1).trim() };
    return { emoji: fallback, label: s };
  };

  function ensureHeroCard(seedBadges = false, seedBubbles = false) {
    if (!draft.heroCard || typeof draft.heroCard !== "object") {
      draft.heroCard = {
        ribbon: { th: "", en: "" },
        bubbles: [],
        frameStyle: "rainbow",
        fxPack: "default",
        showVerified: true,
        showGreetingCount: true,
        nowEmoji: "",
        nowLabel: { th: "", en: "" },
        extraLinks: [],
      };
    }
    const hc = draft.heroCard;
    if (!Array.isArray(hc.bubbles)) hc.bubbles = [];
    if (!Array.isArray(hc.extraLinks)) hc.extraLinks = [];
    const thUi = window.UI?.th || {};
    const enUi = window.UI?.en || {};
    if (seedBadges && !Array.isArray(hc.badges)) {
      const thList = Array.isArray(thUi.float_badges) ? thUi.float_badges : [];
      const enList = Array.isArray(enUi.float_badges) ? enUi.float_badges : [];
      const defColors = ["teal", "amber", "pink"];
      hc.badges = thList.map((raw, i) => {
        const pTh = splitLeadingEmoji(raw, "✨");
        const pEn = splitLeadingEmoji(enList[i] || raw, pTh.emoji);
        return { emoji: pTh.emoji, text: { th: pTh.label, en: pEn.label }, color: defColors[i % defColors.length] };
      });
    }
    if (seedBubbles && !hc.bubbles.length) {
      const thLines = Array.isArray(thUi.lines_owner) ? thUi.lines_owner : ["สวัสดีครับ ยินดีต้อนรับ ✨"];
      const enLines = Array.isArray(enUi.lines_owner) ? enUi.lines_owner : thLines;
      hc.bubbles = thLines.map((line, i) => ({ th: line, en: enLines[i] || line }));
    }
    return hc;
  }

  function makeCustomBlock(tpl = "highlight") {
    const map = {
      highlight: {
        type: "highlight", accent: "coral", emoji: "⭐",
        badge: { th: "ไฮไลต์พิเศษ", en: "Featured Highlight" },
        title: { th: "พร้อมร่วมงานและช่วยพัฒนาโปรเจกต์ใหม่", en: "Ready to collaborate on new IT & Creative builds" },
        body: { th: "เขียนรายละเอียดจุดเด่น ผลงานล่าสุด หรือบริการที่คุณอยากนำเสนอเป็นพิเศษตรงนี้ได้เลย", en: "Share your latest highlight, achievement, or featured offering right here." },
        image: "", btnText: { th: "ติดต่อพูดคุย", en: "Get in Touch" }, btnUrl: "#contact",
      },
      announcement: {
        type: "announcement", accent: "amber", emoji: "📢",
        badge: { th: "ประกาศล่าสุด", en: "Announcement" },
        title: { th: "เปิดรับโปรเจกต์พัฒนาเว็บ & IT Support", en: "Now Open for Web & IT Support Inquiries" },
        body: { th: "สามารถทักมาสอบถามรายละเอียด ปรึกษาด้านฮาร์ดแวร์/ซอฟต์แวร์ หรือดูผลงานเพิ่มเติมได้ทันที", en: "Reach out anytime for hardware/software consulting, automation, or web development." },
        image: "", btnText: { th: "ดูโปรเจกต์", en: "View Work" }, btnUrl: "#projects",
      },
      photo: {
        type: "photo", accent: "teal", emoji: "📸",
        badge: { th: "ภาพเล่าเรื่อง", en: "Photo Story" },
        title: { th: "เบื้องหลังการทำงานและมุมมองผ่านเลนส์", en: "Behind the Scenes & Visual Storytelling" },
        body: { th: "อัปโหลดภาพถ่ายจริงของคุณ (รองรับสูงสุด 100 MB บันทึกในเว็บทันที) เพื่อเล่าเรื่องราวหรือโชว์ผลงาน", en: "Upload your own photo directly into website storage to showcase a story or event." },
        image: "assets/img/showcase-camera.svg", btnText: { th: "", en: "" }, btnUrl: "",
      },
      link: {
        type: "link", accent: "sky", emoji: "🔗",
        badge: { th: "ลิงก์แนะนำ", en: "Quick Resource" },
        title: { th: "รวมลิงก์ช่องทางติดตาม & ผลงานสำคัญ", en: "Featured Link & Resource Hub" },
        body: { th: "พาผู้เยี่ยมชมไปยังพอร์ตโฟลิโอ คลังโค้ด วิดีโอ หรือเพจสำคัญได้ในคลิกเดียว", en: "Guide visitors straight to your GitHub, portfolio showcase, video, or social page." },
        image: "", btnText: { th: "เปิดลิงก์", en: "Open Link" }, btnUrl: "https://github.com/somrakacer45511-ai",
      },
      quote: {
        type: "quote", accent: "pink", emoji: "💬",
        badge: { th: "คติประจำตัว", en: "Personal Motto" },
        title: { th: "เรียนรู้ไว ลงมือจริง และใส่ใจทุกรายละเอียด", en: "Learn Fast, Build Real, Care About Every Detail" },
        body: { th: "เทคโนโลยีที่ดีที่สุดคือเทคโนโลยีที่ช่วยให้คนและสัตว์รอบตัวมีความสุขและทำงานง่ายขึ้น", en: "Great technology makes daily life smoother for the people and pets around us." },
        image: "", btnText: { th: "", en: "" }, btnUrl: "",
      },
    };
    const base = map[tpl] || map.highlight;
    return {
      id: `blk_${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 4)}`,
      ...JSON.parse(JSON.stringify(base)),
    };
  }

  function emojiPickBarHtml(target, idx = 0, limit = 10) {
    return `<div class="emoji-pick-bar">${EMOJI_QUICK.slice(0, limit).map((e) => `<button type="button" class="emoji-pick-btn" data-emoji-pick="${esc(e)}" data-emoji-target="${esc(target)}" data-idx="${idx}" title="${esc(e)}">${e}</button>`).join("")}</div>`;
  }

  function colorDotBarHtml(idx, current) {
    const cur = current || "amber";
    return `<div class="color-dot-bar" aria-label="${esc(biTxt("เลือกสีป้าย", "Badge color"))}">
      ${BADGE_COLORS.map((c) => `<button type="button" class="color-dot-btn" data-hc-badge-color="${c}" data-idx="${idx}" data-color-val="${c}" aria-pressed="${String(cur === c)}" title="${c}"></button>`).join("")}
    </div>`;
  }

  function renderMiniCardStage() {
    const lang = App.getLang();
    const hc = draft.heroCard || {};
    const uiLang = window.UI?.[lang] || window.UI?.th || {};
    const bubbleTxt = (Array.isArray(hc.bubbles) && hc.bubbles.length)
      ? (biGet(hc.bubbles[0], lang) || biGet(hc.bubbles[0], lang === "en" ? "th" : "en"))
      : (Array.isArray(uiLang.lines_owner) && uiLang.lines_owner[0]) || "";
    const badges = Array.isArray(hc.badges)
      ? hc.badges.map((b) => ({
          label: `${b.emoji ? `${b.emoji} ` : ""}${biGet(b.text, lang) || biGet(b.text, lang === "en" ? "th" : "en")}`.trim(),
          color: b.color || "amber",
        })).filter((b) => b.label)
      : (uiLang.float_badges || []).map((txt, i) => ({ label: txt, color: ["teal", "amber", "pink"][i % 3] }));
    const frameStyle = hc.frameStyle || "rainbow";
    const imgSrc = resolveSafeImg(draft.photo || "assets/img/avatar.webp");
    const ribbonTxt = biGet(hc.ribbon, lang) || biGet(hc.ribbon, lang === "en" ? "th" : "en") || uiLang.owner_badge || biGet(draft.name, lang);
    const nowTxt = biGet(hc.nowLabel, lang) || biGet(hc.nowLabel, lang === "en" ? "th" : "en");
    const linksCount = Array.isArray(hc.extraLinks) ? hc.extraLinks.filter((l) => l && l.url && (biGet(l.label, "th") || biGet(l.label, "en"))).length : 0;

    return `<div class="mini-card-stage" id="mini-card-stage">
      <button type="button" class="mini-card-bubble" data-preview-jump="bubbles" title="${esc(biTxt("คลิกเพื่อแก้ไขข้อความทักทาย", "Click to edit bubbles"))}">${esc(bubbleTxt || biTxt("💬 เพิ่มข้อความทักทาย", "💬 Add greeting"))}</button>
      <div class="mini-card-orbit">
        ${badges.length
          ? badges.map((b) => `<button type="button" class="mini-card-pill" data-pill-color="${esc(b.color)}" data-preview-jump="badges">${esc(b.label)}</button>`).join("")
          : `<button type="button" class="mini-card-pill" data-pill-color="sky" data-preview-jump="badges">+ ${esc(biTxt("เพิ่มป้ายลอย", "Add Badges"))}</button>`}
      </div>
      <div class="mini-card-ring" data-frame-style="${esc(frameStyle)}" data-preview-jump="style" title="${esc(biTxt("คลิกเพื่อเปลี่ยนกรอบและเอฟเฟกต์", "Click to customize frame"))}">
        <img src="${esc(imgSrc)}" alt="${esc(biGet(draft.name, lang))}" />
        ${hc.showVerified !== false ? '<span class="mini-card-verified" aria-hidden="true">✓</span>' : ""}
      </div>
      <button type="button" class="mini-card-ribbon" data-preview-jump="ribbon" title="${esc(biTxt("คลิกเพื่อแก้ไขป้ายชื่อการ์ด", "Click to edit ribbon"))}">${esc(ribbonTxt)}</button>
      ${nowTxt ? `<button type="button" class="mini-card-now" data-preview-jump="now">${esc(`${hc.nowEmoji || "✨"} ${nowTxt}`.trim())}</button>` : ""}
      <small>${esc(biTxt(`ตัวอย่างการ์ดสด · คลิกจุดใดก็ได้เพื่อแก้ไข (${linksCount} ลิงก์ด่วน, ${(draft.customBlocks || []).length} บล็อกเสริม)`, `Live Card Preview · Click any part to jump (${linksCount} links, ${(draft.customBlocks || []).length} extra blocks)`))}</small>
    </div>`;
  }

  function bindMiniPreviewJump(body) {
    $$("[data-preview-jump]", body).forEach((el) => {
      el.onclick = () => {
        const target = $(`#hc-sec-${el.dataset.previewJump}`, body);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          target.classList.remove("is-target");
          void target.offsetWidth;
          target.classList.add("is-target");
        }
      };
    });
  }

  function refreshMiniCardPreview(body) {
    const slot = $("#mini-card-stage", body);
    if (!slot) return;
    slot.outerHTML = renderMiniCardStage();
    bindMiniPreviewJump(body);
  }

  function renderTabCard() {
    const t = L();
    const lang = App.getLang();
    const hc = draft.heroCard || {};
    const uiLang = window.UI?.[lang] || window.UI?.th || {};
    const frameStyle = hc.frameStyle || "rainbow";
    const fxPack = hc.fxPack || "default";
    const badges = Array.isArray(hc.badges)
      ? hc.badges
      : (window.UI?.th?.float_badges || []).map((raw, i) => {
          const pTh = splitLeadingEmoji(raw, "✨");
          const pEn = splitLeadingEmoji(window.UI?.en?.float_badges?.[i] || raw, pTh.emoji);
          return { emoji: pTh.emoji, text: { th: pTh.label, en: pEn.label }, color: ["teal", "amber", "pink"][i % 3] };
        });
    const bubbles = (Array.isArray(hc.bubbles) && hc.bubbles.length)
      ? hc.bubbles
      : (window.UI?.th?.lines_owner || []).map((line, i) => ({ th: line, en: window.UI?.en?.lines_owner?.[i] || line }));
    const links = Array.isArray(hc.extraLinks) ? hc.extraLinks : [];
    const blocks = Array.isArray(draft.customBlocks) ? draft.customBlocks : [];

    const frames = [
      ["rainbow", biTxt("🌈 เรนโบว์สดใส", "🌈 Rainbow")],
      ["cyber", biTxt("🤖 ไซเบอร์นีออน", "🤖 Cyber Neon")],
      ["gold", biTxt("🥇 ทองพรีเมียม", "🥇 Executive Gold")],
      ["pastel", biTxt("🌸 พาสเทลละมุน", "🌸 Soft Pastel")],
      ["minimal", biTxt("⬛ มินิมอลคมเข้ม", "⬛ Minimal Clean")],
    ];
    const fxs = [
      ["default", biTxt("💖 หัวใจน่ารัก", "💖 Warm Hearts")],
      ["pets", biTxt("🐾 อุ้งเท้าน้องหมาน้องแมว", "🐾 Cute Paws")],
      ["tech", biTxt("💻 ไอที & โค้ด", "💻 Tech & Code")],
      ["cyber", biTxt("⚡ นีออนไฮเทค", "⚡ Cyber Sparks")],
      ["celebrate", biTxt("🎉 ฉลองปาร์ตี้", "🎉 Party Burst")],
    ];
    const nowTpls = [
      { e: "🚀", th: "เปิดรับโปรเจกต์ & งาน IT ใหม่", en: "Open for new IT & Web builds" },
      { e: "💻", th: "กำลังเขียนโค้ด & ทดสอบ AI", en: "Building Web & AI workflows" },
      { e: "📷", th: "กำลังออกทริปถ่ายภาพ", en: "Out shooting photography" },
      { e: "☕", th: "กำลังจิบกาแฟ วางแผนงาน", en: "Coffee & creative planning" },
      { e: "", th: "", en: "", clear: true },
    ];
    const blockTypes = [
      ["highlight", biTxt("⭐ การ์ดไฮไลต์ (Highlight)", "⭐ Highlight Card")],
      ["announcement", biTxt("📢 แถบประกาศสำคัญ (Announcement)", "📢 Announcement")],
      ["photo", biTxt("📸 การ์ดภาพเล่าเรื่อง (Photo Story)", "📸 Photo Story")],
      ["link", biTxt("🔗 การ์ดลิงก์ & ปุ่มกด (CTA Link)", "🔗 Link & CTA Card")],
      ["quote", biTxt("💬 การ์ดคำคม / แนวคิด (Quote)", "💬 Quote / Philosophy")],
    ];
    const blockAccents = [
      ["coral", biTxt("ส้มคอรัล (Coral)", "Coral")],
      ["teal", biTxt("เขียวมินต์ (Teal)", "Teal")],
      ["amber", biTxt("เหลืองอำพัน (Amber)", "Amber")],
      ["pink", biTxt("ชมพูพาสเทล (Pink)", "Pink")],
      ["sky", biTxt("ฟ้าสดใส (Sky)", "Sky")],
    ];

    const renderBiInline = (attrName, valObj, idx, phTh, phEn) => {
      if (easyMode) {
        const curVal = biGet(valObj, lang) || biGet(valObj, lang === "en" ? "th" : "en");
        return `<input class="adm-input compact-row-main" type="text" ${attrName}="${idx}" data-bi-lang="${lang}" value="${esc(curVal)}" placeholder="${esc(lang === "en" ? phEn : phTh)}" />`;
      }
      return `<div class="adm-grid-2 compact-row-main">
        <input class="adm-input" type="text" ${attrName}="${idx}" data-bi-lang="th" value="${esc(biGet(valObj, "th"))}" placeholder="TH · ${esc(phTh)}" />
        <input class="adm-input" type="text" ${attrName}="${idx}" data-bi-lang="en" value="${esc(biGet(valObj, "en"))}" placeholder="EN · ${esc(phEn)}" />
      </div>`;
    };

    return `
      ${renderMiniCardStage()}

      <h3 class="adm-section-title" id="hc-sec-style" data-adm-sec="style">${biTxt("🎨 สไตล์กรอบการ์ด & เอฟเฟกต์กดทักทาย", "🎨 Card Frame & Tap Reactions")}</h3>
      <div class="adm-field">
        <label>${biTxt("เลือกสไตล์วงแหวนรอบรูปโปรไฟล์ (คลิกเลือก 1 ครั้งเปลี่ยนทันที)", "Ring Frame Style (1-click apply)")}</label>
        <div class="style-chip-bar">
          ${frames.map(([k, lbl]) => `<button type="button" class="style-chip-btn" data-hc-frame="${k}" aria-pressed="${String(frameStyle === k)}">${esc(lbl)}</button>`).join("")}
        </div>
      </div>
      <div class="adm-field">
        <label>${biTxt("ชุดเอฟเฟกต์อิโมจิลอยเมื่อคลิกทักทายบนรูป", "Floating Tap Reaction Pack")}</label>
        <div class="style-chip-bar">
          ${fxs.map(([k, lbl]) => `<button type="button" class="style-chip-btn" data-hc-fx="${k}" aria-pressed="${String(fxPack === k)}">${esc(lbl)}</button>`).join("")}
        </div>
      </div>
      <div class="adm-grid-2">
        <label class="adm-check">
          <input type="checkbox" data-hc-bool="showVerified" ${hc.showVerified !== false ? "checked" : ""} />
          <span>${biTxt("แสดงเครื่องหมาย ✓ ยืนยันตัวตนบนมุมรูป", "Show ✓ Verified Badge on ring")}</span>
        </label>
        <label class="adm-check">
          <input type="checkbox" data-hc-bool="showGreetingCount" ${hc.showGreetingCount !== false ? "checked" : ""} />
          <span>${biTxt("แสดงป้ายนับจำนวนครั้งที่กดทักทาย", "Show Tap Greeting Counter")}</span>
        </label>
      </div>

      <h3 class="adm-section-title" id="hc-sec-ribbon" data-adm-sec="ribbon">${biTxt("👑 ป้ายชื่อเจ้าของการ์ด (Ribbon)", "👑 Owner Ribbon Badge")}</h3>
      ${fieldBi(biTxt(`ข้อความป้ายชื่อใต้วงแหวน (ค่าเริ่มต้น: ${uiLang.owner_badge || ""})`, "Ribbon Label below avatar"), "heroCard.ribbon")}

      <h3 class="adm-section-title" id="hc-sec-now" data-adm-sec="now">${biTxt("🟢 ป้ายสถานะสด 'กำลังทำอะไรอยู่' (Now Status)", "🟢 Live 'Now Status' Pill")}</h3>
      <div class="adm-field">
        <label>${biTxt("เลือกข้อความด่วน 1 คลิก (หรือซ่อนป้าย):", "Quick Status Templates:")}</label>
        <div class="style-chip-bar">
          ${nowTpls.map((p) => {
            const txt = p.clear ? biTxt("🚫 ซ่อนป้าย", "🚫 Hide Pill") : `${p.e} ${lang === "en" ? p.en : p.th}`;
            return `<button type="button" class="style-chip-btn" data-hc-now-tpl="${p.clear ? "clear" : "set"}" data-now-emoji="${esc(p.e)}" data-now-th="${esc(p.th)}" data-now-en="${esc(p.en)}">${esc(txt)}</button>`;
          }).join("")}
        </div>
      </div>
      <div class="adm-grid-2">
        <div class="adm-field">
          <label>${biTxt("อิโมจิสถานะ", "Status Emoji")}</label>
          <input class="adm-input" type="text" data-path="heroCard.nowEmoji" value="${esc(hc.nowEmoji || "")}" placeholder="🚀" />
          ${emojiPickBarHtml("hc-now", 0, 10)}
        </div>
        <div>
          ${fieldBi(biTxt("ข้อความสถานะ (TH | EN)", "Status Message (TH | EN)"), "heroCard.nowLabel")}
        </div>
      </div>

      <h3 class="adm-section-title" id="hc-sec-badges" data-adm-sec="badges">
        ${biTxt("🏷️ ป้ายลอยรอบรูปโปรไฟล์ (สูงสุด 6 ป้าย)", "🏷️ Orbital Floating Badges (Max 6)")}
        <div>
          <button type="button" class="btn btn-ghost btn-sm" data-hc-reset-badges="1">${biTxt("↺ ค่าเริ่มต้น", "↺ Reset")}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-hc-add-badge="1">${esc(t.add)}</button>
        </div>
      </h3>
      <div class="compact-list">
        ${badges.map((b, i) => `
          <div class="adm-card">
            <div class="compact-row">
              <input class="adm-input compact-emoji-inp" type="text" data-hc-badge-emoji="${i}" value="${esc(b.emoji || "✨")}" aria-label="Badge emoji ${i + 1}" />
              ${renderBiInline("data-hc-badge-text", b.text, i, "ป้ายสั้นๆ...", "Short badge...")}
              ${colorDotBarHtml(i, b.color)}
              <div class="adm-card-tools">
                <button type="button" class="adm-icon-sm" data-hc-move-badge="${i}" data-dir="-1" title="${esc(t.up)}">${t.up}</button>
                <button type="button" class="adm-icon-sm" data-hc-move-badge="${i}" data-dir="1" title="${esc(t.down)}">${t.down}</button>
                <button type="button" class="adm-icon-sm del" data-hc-del-badge="${i}" title="${esc(t.remove)}">🗑</button>
              </div>
            </div>
            ${emojiPickBarHtml("hc-badge", i, 8)}
          </div>`).join("") || `<p><small>${esc(biTxt("ยังไม่มีป้ายลอย กด '+ เพิ่ม' เพื่อสร้างใหม่ได้เลย", "No floating badges yet."))}</small></p>`}
      </div>

      <h3 class="adm-section-title" id="hc-sec-bubbles" data-adm-sec="bubbles">
        ${biTxt("💬 ข้อความทักทายด้านบนการ์ด (สุ่มสลับอัตโนมัติ)", "💬 Rotating Greeting Bubbles")}
        <button type="button" class="btn btn-ghost btn-sm" data-hc-add-bubble="1">${esc(t.add)}</button>
      </h3>
      <div class="compact-list">
        ${bubbles.map((b, i) => `
          <div class="compact-row">
            <span>💬 #${i + 1}</span>
            ${renderBiInline("data-hc-bubble", b, i, "ข้อความทักทายน่ารัก ๆ...", "Friendly greeting...")}
            <button type="button" class="adm-icon-sm del" data-hc-del-bubble="${i}" title="${esc(t.remove)}">🗑</button>
          </div>`).join("")}
      </div>

      <h3 class="adm-section-title" id="hc-sec-links" data-adm-sec="links">
        ${biTxt("🔗 ปุ่มลิงก์ด่วนบนการ์ด (สูงสุด 4 ปุ่ม)", "🔗 Card Quick Action Links (Max 4)")}
        <button type="button" class="btn btn-ghost btn-sm" data-hc-add-link="1">${esc(t.add)}</button>
      </h3>
      <div class="compact-list">
        ${links.map((l, i) => `
          <div class="adm-card">
            <div class="compact-row">
              <input class="adm-input compact-emoji-inp" type="text" data-hc-link-emoji="${i}" value="${esc(l.emoji || "🔗")}" aria-label="Link emoji ${i + 1}" />
              ${renderBiInline("data-hc-link-label", l.label, i, "ชื่อปุ่ม...", "Button label...")}
              <button type="button" class="adm-icon-sm del" data-hc-del-link="${i}" title="${esc(t.remove)}">🗑</button>
            </div>
            <div class="adm-field">
              <input class="adm-input" type="url" data-hc-link-url="${i}" value="${esc(l.url || "")}" placeholder="https://... หรือ #projects" />
            </div>
            ${emojiPickBarHtml("hc-link", i, 8)}
          </div>`).join("") || `<p><small>${esc(biTxt("ยังไม่มีปุ่มลิงก์บนการ์ด กด '+ เพิ่ม' เพื่อใส่ปุ่ม Line / Portfolio / ติดต่อด่วนใต้การ์ดได้", "Optional quick link pills displayed directly under your hero portrait card."))}</small></p>`}
      </div>

      <h3 class="adm-section-title" id="hc-sec-blocks" data-adm-sec="customBlocks">
        ${biTxt("✨ เพิ่มบล็อกใหม่ / ลูกเล่นบนหน้าเว็บ (Custom Showcase)", "✨ Custom Showcase Blocks (Add New Widgets)")}
      </h3>
      <div class="adm-field">
        <label>${biTxt("สร้างบล็อกใหม่ทันใจ (คลิกเทมเพลตที่ชอบเพื่อเพิ่มเข้าหน้าเว็บทันที):", "1-Click Add Block Template:")}</label>
        <div class="quick-add-grid">
          <button type="button" class="quick-tpl-btn" data-tpl-block="highlight">${biTxt("⭐ การ์ดไฮไลต์", "⭐ Highlight")}</button>
          <button type="button" class="quick-tpl-btn" data-tpl-block="announcement">${biTxt("📢 แถบประกาศ", "📢 Announcement")}</button>
          <button type="button" class="quick-tpl-btn" data-tpl-block="photo">${biTxt("📸 ภาพเล่าเรื่อง", "📸 Photo Story")}</button>
          <button type="button" class="quick-tpl-btn" data-tpl-block="link">${biTxt("🔗 การ์ดลิงก์เด่น", "🔗 Featured Link")}</button>
          <button type="button" class="quick-tpl-btn" data-tpl-block="quote">${biTxt("💬 คำคมประจำตัว", "💬 Motto Quote")}</button>
        </div>
      </div>

      ${blocks.map((b, i) => `
        <div class="adm-card" data-custom-block-card="${i}">
          <div class="adm-card-head">
            <span>${esc(b.emoji || "✨")} #${i + 1} · ${esc(biGet(b.title, lang) || "Block")}</span>
            ${cardToolsHtml("customBlocks", i, true)}
          </div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>${biTxt("รูปแบบบล็อก", "Block Layout")}</label>
              <select class="adm-select" data-arr="customBlocks" data-idx="${i}" data-key="type">
                ${blockTypes.map(([k, lbl]) => `<option value="${k}" ${(b.type || "highlight") === k ? "selected" : ""}>${esc(lbl)}</option>`).join("")}
              </select>
            </div>
            <div class="adm-field">
              <label>${biTxt("โทนสีการ์ด", "Accent Color")}</label>
              <select class="adm-select" data-arr="customBlocks" data-idx="${i}" data-key="accent">
                ${blockAccents.map(([k, lbl]) => `<option value="${k}" ${(b.accent || "coral") === k ? "selected" : ""}>${esc(lbl)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="adm-field">
            <label>${biTxt("อิโมจิประจำบล็อก", "Block Emoji")}</label>
            <input class="adm-input" type="text" data-arr="customBlocks" data-idx="${i}" data-key="emoji" value="${esc(b.emoji || "✨")}" />
            ${emojiPickBarHtml("customBlocks", i, 10)}
          </div>
          ${fieldBi(biTxt("ป้ายกำกับด้านบน (TH | EN — ไม่บังคับ)", "Top Badge (optional)"), `customBlocks.${i}.badge`)}
          ${fieldBi(biTxt("หัวข้อหลัก (TH | EN)", "Heading (TH | EN)"), `customBlocks.${i}.title`)}
          ${fieldBi(biTxt("ข้อความรายละเอียด (TH | EN)", "Content / Story (TH | EN)"), `customBlocks.${i}.body`, true)}
          <div class="adm-field">
            <label>${biTxt("รูปภาพประกอบ (ไม่บังคับ — อัปโหลดจากเครื่องได้สูงสุด 100 MB)", "Optional Cover Photo (upload up to 100 MB vault)")}</label>
            <div class="photo-preview-row">
              ${b.image ? `<img class="photo-thumb" src="${esc(resolveSafeImg(b.image))}" alt="preview" />` : ""}
              <input class="adm-input" type="text" data-arr="customBlocks" data-idx="${i}" data-key="image" value="${esc(b.image || "")}" placeholder="assets/img/... หรืออัปโหลด" />
              ${b.image ? `<button type="button" class="adm-icon-sm del" data-clear-img="customBlocks.${i}.image" title="${esc(t.clear_img)}">✕</button>` : ""}
              <label class="btn btn-ghost btn-sm">
                ${esc(t.upload_img)}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-block="${i}" />
              </label>
            </div>
            ${renderPresetBar("customBlocks", "image", i)}
          </div>
          <div class="adm-grid-2">
            ${fieldBi(biTxt("ข้อความปุ่มกด (TH | EN — เว้นว่างได้)", "Button Text (optional)"), `customBlocks.${i}.btnText`)}
            <div class="adm-field">
              <label>${biTxt("ลิงก์ปุ่มกด (เช่น #contact หรือ https://...)", "Button URL (e.g. #contact or https://...)")}</label>
              <input class="adm-input" type="url" data-arr="customBlocks" data-idx="${i}" data-key="btnUrl" value="${esc(b.btnUrl || "")}" placeholder="#contact" />
            </div>
          </div>
        </div>`).join("") || `<p><small>${esc(biTxt("ยังไม่มีบล็อกเสริม คลิกปุ่มเทมเพลตด้านบนเพื่อสร้างการ์ดประกาศ ไฮไลต์ หรือโชว์เคสภาพใหม่ได้ทันที!", "Click any quick template above to add announcements, photo stories, or custom links directly onto your page."))}</small></p>`}
    `;
  }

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
      ${easyMode
        ? `<div class="adm-field">
             <label>${esc(lang === "en" ? "Bio Paragraphs (EN)" : "ข้อความแนะนำตัว (ภาษาไทย)")}</label>
             <textarea class="adm-textarea" data-about-lang="${lang}">${esc(lang === "en" ? (aboutEn || aboutTh) : aboutTh)}</textarea>
           </div>`
        : `<div class="adm-grid-2">
             <div class="adm-field">
               <label>${biTxt("ภาษาไทย (TH)", "Thai Bio (TH)")}</label>
               <textarea class="adm-textarea" data-about-lang="th">${esc(aboutTh)}</textarea>
             </div>
             <div class="adm-field">
               <label>English (EN)</label>
               <textarea class="adm-textarea" data-about-lang="en">${esc(aboutEn)}</textarea>
             </div>
           </div>`}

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
            ${emojiPickBarHtml("likes", i, 10)}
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

    const fitOptions = (cur) => `
      <option value="auto" ${!cur || cur === "auto" ? "selected" : ""}>${biTxt("ภาพ: อัตโนมัติ (Auto)", "Fit: Auto")}</option>
      <option value="cover" ${cur === "cover" ? "selected" : ""}>${biTxt("ภาพ: เต็มกรอบ (Cover)", "Fit: Cover")}</option>
      <option value="contain" ${cur === "contain" ? "selected" : ""}>${biTxt("ภาพ: เห็นเต็มใบ (Contain)", "Fit: Contain")}</option>`;

    const baPairHtml = (scope, idx, item) => `
      <div class="adm-grid-2">
        <div class="adm-field">
          <label>${biTxt("ภาพก่อนทำ (Before)", "Before Image")}</label>
          <div class="photo-preview-row">
            ${item.beforeImage ? `<img class="photo-thumb" src="${esc(resolveSafeImg(item.beforeImage))}" alt="before" />` : ""}
            <input class="adm-input" type="text" data-arr="${esc(scope)}" data-idx="${idx}" data-key="beforeImage" value="${esc(item.beforeImage || "")}" placeholder="Before..." />
            ${item.beforeImage ? `<button type="button" class="adm-icon-sm" data-crop-src="${esc(item.beforeImage)}" data-crop-path="${esc(scope)}.${idx}.beforeImage" title="${esc(biTxt("ครอป/หมุน", "Crop/Rotate"))}">✂️</button><button type="button" class="adm-icon-sm del" data-clear-img="${esc(scope)}.${idx}.beforeImage" title="${esc(t.clear_img)}">✕</button>` : ""}
            <button type="button" class="adm-icon-sm" data-vault-pick="${esc(scope)}" data-vault-idx="${idx}" data-vault-key="beforeImage" title="${esc(biTxt("เลือกจากคลัง", "Vault"))}">🗂️</button>
            <label class="btn btn-ghost btn-sm">
              ${esc(t.upload_img)}
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-ba="${esc(scope)}.${idx}.beforeImage" data-prefix="${esc(scope)}-${idx + 1}-before" />
            </label>
          </div>
        </div>
        <div class="adm-field">
          <label>${biTxt("ภาพหลังทำ (After)", "After Image")}</label>
          <div class="photo-preview-row">
            ${item.afterImage ? `<img class="photo-thumb" src="${esc(resolveSafeImg(item.afterImage))}" alt="after" />` : ""}
            <input class="adm-input" type="text" data-arr="${esc(scope)}" data-idx="${idx}" data-key="afterImage" value="${esc(item.afterImage || "")}" placeholder="After..." />
            ${item.afterImage ? `<button type="button" class="adm-icon-sm" data-crop-src="${esc(item.afterImage)}" data-crop-path="${esc(scope)}.${idx}.afterImage" title="${esc(biTxt("ครอป/หมุน", "Crop/Rotate"))}">✂️</button><button type="button" class="adm-icon-sm del" data-clear-img="${esc(scope)}.${idx}.afterImage" title="${esc(t.clear_img)}">✕</button>` : ""}
            <button type="button" class="adm-icon-sm" data-vault-pick="${esc(scope)}" data-vault-idx="${idx}" data-vault-key="afterImage" title="${esc(biTxt("เลือกจากคลัง", "Vault"))}">🗂️</button>
            <label class="btn btn-ghost btn-sm">
              ${esc(t.upload_img)}
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden data-upload-ba="${esc(scope)}.${idx}.afterImage" data-prefix="${esc(scope)}-${idx + 1}-after" />
            </label>
          </div>
        </div>
      </div>`;

    return `
      ${renderFilterBar("portfolio", portfolioFilter)}
      <h3 class="adm-section-title" data-adm-sec="gallery">
        ${biTxt("แกลเลอรี Showcase & ภาพถ่ายผลงาน (Gallery)", "Showcase Gallery")}
        <div>
          <button type="button" class="btn btn-ghost btn-sm" data-open-vault="1">🗂️ ${biTxt("คลังรูป", "Media Vault")}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-add="gallery">${esc(t.add)}</button>
        </div>
      </h3>
      <div class="quick-drop-bar" data-quick-drop="gallery">
        <small><strong>⚡ ${biTxt("สร้าง Showcase ด่วนจากรูป:", "Quick Drop Showcase:")}</strong> ${biTxt("ลากรูป 1–8 ใบมาปล่อยตรงนี้ หรือกด Ctrl+V วางภาพเพื่อสร้างการ์ดทันที", "Drop 1–8 photos here (or Ctrl+V) to auto-create a card")}</small>
        <label class="btn btn-primary btn-sm">
          + ${biTxt("โยนรูปสร้างการ์ดใหม่", "Drop / Pick Photos")}
          <input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-quick-drop-inp="gallery" />
        </label>
      </div>
      ${gallery.map((g, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(g.tag, "th")} ${biGet(g.tag, "en")} ${biGet(g.title, "th")} ${biGet(g.title, "en")} ${biGet(g.caption, "th")} ${biGet(g.caption, "en")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>📷 #${i + 1} · ${esc(biGet(g.title, lang) || "Showcase")}${g.featured ? `<span class="status-chip-pill">⭐ ${esc(biTxt("แนะนำ", "Featured"))}</span>` : ""}${g.hidden ? `<span class="status-chip-pill is-draft">🙈 ${esc(biTxt("ซ่อนอยู่", "Draft"))}</span>` : ""}</span>
            ${cardToolsHtml("gallery", i, true)}
          </div>
          <div class="adm-flag-bar">
            <label class="adm-check"><input type="checkbox" data-arr-bool="gallery" data-idx="${i}" data-key="featured" ${g.featured ? "checked" : ""} /><span>⭐ ${biTxt("ปักหมุดเด่น (Featured)", "Featured")}</span></label>
            <label class="adm-check"><input type="checkbox" data-arr-bool="gallery" data-idx="${i}" data-key="hidden" ${g.hidden ? "checked" : ""} /><span>🙈 ${biTxt("ซ่อนชั่วคราว (Draft)", "Draft / Hidden")}</span></label>
            <select class="adm-select" data-arr="gallery" data-idx="${i}" data-key="fit" aria-label="Image fit">${fitOptions(g.fit)}</select>
          </div>
          <div class="adm-field">
            <label>${biTxt("ภาพปกหลัก (URL หรืออัปโหลดไฟล์ใหม่ — ลบ EXIF อัตโนมัติ)", "Cover Image (URL or upload — EXIF auto-stripped)")}</label>
            <div class="photo-preview-row">
              ${g.image ? `<img class="photo-thumb" src="${esc(resolveSafeImg(g.image))}" alt="preview" />` : ""}
              <input class="adm-input" type="text" data-arr="gallery" data-idx="${i}" data-key="image" value="${esc(g.image || "")}" placeholder="assets/img/..." />
              ${g.image ? `<button type="button" class="adm-icon-sm" data-crop-src="${esc(g.image)}" data-crop-scope="gallery" data-crop-idx="${i}" data-crop-pos="0" title="${esc(biTxt("ครอป/หมุนภาพ", "Crop / Rotate"))}">✂️</button><button type="button" class="adm-icon-sm del" data-clear-item-img="gallery" data-idx="${i}" title="${esc(t.clear_img)}" aria-label="${esc(t.clear_img)}">✕</button>` : ""}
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
          <details class="adm-subpanel"${g.beforeImage || g.afterImage || g.videoUrl ? " open" : ""}>
            <summary>↔️ ${biTxt("ลูกเล่นเสริม: ภาพเปรียบเทียบ ก่อน–หลัง (Before / After) & 🎬 วิดีโอสาธิต", "Extras: Before / After Slider & Video Demo")}</summary>
            ${baPairHtml("gallery", i, g)}
            <div class="adm-field">
              <label>${biTxt("🎬 ลิงก์วิดีโอสาธิต (YouTube หรือลิงก์ .mp4 — ไม่บังคับ)", "🎬 Video Demo URL (YouTube / .mp4 — optional)")}</label>
              <input class="adm-input" type="url" data-arr="gallery" data-idx="${i}" data-key="videoUrl" value="${esc(g.videoUrl || "")}" placeholder="https://www.youtube.com/watch?v=..." />
            </div>
          </details>
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="projects">${biTxt("ผลงาน / โปรเจกต์", "Projects")} <button type="button" class="btn btn-ghost btn-sm" data-add="projects">${esc(t.add)}</button></h3>
      <div class="quick-drop-bar" data-quick-drop="projects">
        <small><strong>⚡ ${biTxt("สร้างโปรเจกต์ด่วนจากรูป:", "Quick Drop Project:")}</strong> ${biTxt("ลากรูป 1–8 ใบมาปล่อยตรงนี้ เพื่อสร้างโปรเจกต์ใหม่ทันที", "Drop 1–8 photos here to auto-create a Project card")}</small>
        <label class="btn btn-primary btn-sm">
          + ${biTxt("โยนรูปสร้างโปรเจกต์", "Drop / Pick Photos")}
          <input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-quick-drop-inp="projects" />
        </label>
      </div>
      ${projects.map((p, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(p.title, "th")} ${biGet(p.title, "en")} ${biGet(p.desc, "th")} ${biGet(p.desc, "en")} ${p.category || ""} ${(p.tags || []).join(" ")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>${esc(p.emoji || "🐾")} #${i + 1} · ${esc(biGet(p.title, lang) || "Project")}${p.featured ? `<span class="status-chip-pill">⭐ ${esc(biTxt("แนะนำ", "Featured"))}</span>` : ""}${p.hidden ? `<span class="status-chip-pill is-draft">🙈 ${esc(biTxt("ซ่อนอยู่", "Draft"))}</span>` : ""}</span>
            ${cardToolsHtml("projects", i, true)}
          </div>
          <div class="adm-flag-bar">
            <label class="adm-check"><input type="checkbox" data-arr-bool="projects" data-idx="${i}" data-key="featured" ${p.featured ? "checked" : ""} /><span>⭐ ${biTxt("ปักหมุดเด่น (Featured)", "Featured")}</span></label>
            <label class="adm-check"><input type="checkbox" data-arr-bool="projects" data-idx="${i}" data-key="hidden" ${p.hidden ? "checked" : ""} /><span>🙈 ${biTxt("ซ่อนชั่วคราว (Draft)", "Draft / Hidden")}</span></label>
            <select class="adm-select" data-arr="projects" data-idx="${i}" data-key="fit" aria-label="Image fit">${fitOptions(p.fit)}</select>
          </div>
          ${fieldBi(biTxt("ชื่อผลงาน (TH | EN)", "Project Title (TH | EN)"), `projects.${i}.title`)}
          ${fieldBi(biTxt("คำอธิบาย (TH | EN)", "Description (TH | EN)"), `projects.${i}.desc`, true)}
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("ปี", "Year")}</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="year" value="${esc(p.year || "")}" /></div>
            <div class="adm-field"><label>${biTxt("หมวดหมู่ (ใช้กรอง)", "Category (filter key)")}</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="category" value="${esc(p.category || "")}" /></div>
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("อิโมจิหน้าปก (ถ้าไม่ใส่รูป)", "Fallback Emoji (when no image)")}</label><input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="emoji" value="${esc(p.emoji || "🐾")}" />${emojiPickBarHtml("projects", i, 8)}</div>
            <div class="adm-field"><label>${biTxt("แท็ก (คั่นด้วยจุลภาค)", "Tags (comma-separated)")}</label><input class="adm-input" type="text" data-arr-tags="projects" data-idx="${i}" value="${esc((p.tags || []).join(", "))}" /></div>
          </div>
          <div class="adm-field">
            <label>${biTxt("รูปหน้าปก (URL หรืออัปโหลดไฟล์ — ลบ EXIF อัตโนมัติ)", "Cover Image (URL or upload — EXIF auto-stripped)")}</label>
            <div class="photo-preview-row">
              ${p.image ? `<img class="photo-thumb" src="${esc(resolveSafeImg(p.image))}" alt="preview" />` : ""}
              <input class="adm-input" type="text" data-arr="projects" data-idx="${i}" data-key="image" value="${esc(p.image || "")}" placeholder="assets/img/..." />
              ${p.image ? `<button type="button" class="adm-icon-sm" data-crop-src="${esc(p.image)}" data-crop-scope="projects" data-crop-idx="${i}" data-crop-pos="0" title="${esc(biTxt("ครอป/หมุนภาพ", "Crop / Rotate"))}">✂️</button><button type="button" class="adm-icon-sm del" data-clear-item-img="projects" data-idx="${i}" title="${esc(t.clear_img)}" aria-label="${esc(t.clear_img)}">✕</button>` : ""}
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
          <div class="adm-field">
            <label>${biTxt("🎬 ลิงก์วิดีโอสาธิต (YouTube หรือลิงก์ .mp4 — ไม่บังคับ)", "🎬 Video Demo URL (YouTube / .mp4 — optional)")}</label>
            <input class="adm-input" type="url" data-arr="projects" data-idx="${i}" data-key="videoUrl" value="${esc(p.videoUrl || "")}" placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <details class="adm-subpanel"${p.beforeImage || p.afterImage ? " open" : ""}>
            <summary>↔️ ${biTxt("ภาพเปรียบเทียบ ก่อน–หลัง (Before / After Slider)", "Before / After Interactive Comparison")}</summary>
            ${baPairHtml("projects", i, p)}
          </details>
          <details class="adm-subpanel"${biGet(p.caseStudy?.problem, "th") || biGet(p.caseStudy?.solution, "th") || biGet(p.caseStudy?.impact, "th") || biGet(p.caseStudy?.problem, "en") ? " open" : ""}>
            <summary>🧩 ${biTxt("แม่แบบ Case Study สั้น (โจทย์ → วิธีแก้ → ผลลัพธ์)", "Mini Case Study (Challenge → Solution → Impact)")}</summary>
            ${fieldBi(biTxt("โจทย์ / ปัญหาที่เจอ (TH | EN)", "Challenge / Problem (TH | EN)"), `projects.${i}.caseStudy.problem`)}
            ${fieldBi(biTxt("วิธีแก้ & เครื่องมือที่ใช้ (TH | EN)", "Solution & Tools (TH | EN)"), `projects.${i}.caseStudy.solution`)}
            ${fieldBi(biTxt("ผลลัพธ์ที่ได้ (TH | EN)", "Impact & Result (TH | EN)"), `projects.${i}.caseStudy.impact`)}
          </details>
        </div>`).join("")}

      <h3 class="adm-section-title" data-adm-sec="posts">${biTxt("บันทึกไอที & บทความ (IT Notes)", "IT Field Notes & Articles")} <button type="button" class="btn btn-ghost btn-sm" data-add="posts">${esc(t.add)}</button></h3>
      ${posts.map((p, i) => `
        <div class="adm-card" data-filter-text="${esc(`${biGet(p.tag, "th")} ${biGet(p.tag, "en")} ${biGet(p.title, "th")} ${biGet(p.title, "en")} ${biGet(p.body, "th")} ${biGet(p.body, "en")}`.toLowerCase())}">
          <div class="adm-card-head">
            <span>${esc(p.emoji || "💡")} #${i + 1} · ${esc(biGet(p.title, lang) || "Note")}</span>
            ${cardToolsHtml("posts", i, true)}
          </div>
          <div class="adm-grid-2">
            <div class="adm-field"><label>${biTxt("อิโมจิ", "Emoji")}</label><input class="adm-input" type="text" data-arr="posts" data-idx="${i}" data-key="emoji" value="${esc(p.emoji || "💡")}" />${emojiPickBarHtml("posts", i, 8)}</div>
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
    const siteSess = activeSiteSess();
    const posture = Sec.getPosture(sess);
    const idleMins = localMode && Sec.getSiteIdleMinutes ? Sec.getSiteIdleMinutes() : GH.getIdleMinutes();
    const canAdmin = isAdminRole();
    const users = Sec.listSiteUsers ? Sec.listSiteUsers() : [];
    const audits = Sec.getAuthAuditLog ? Sec.getAuthAuditLog() : [];
    let expiryWarn = "";
    if (sess?.expiry) {
      const expTime = Date.parse(sess.expiry);
      const daysLeft = Number.isNaN(expTime) ? 999 : Math.ceil((expTime - Date.now()) / 86400000);
      if (daysLeft <= 7) {
        expiryWarn = `<div class="adm-warn">⚠️ ${biTxt(`GitHub Token จะหมดอายุใน ${Math.max(0, daysLeft)} วัน (${sess.expiry})`, `GitHub Token expires in ${Math.max(0, daysLeft)} day(s) (${sess.expiry})`)}</div>`;
      }
    }

    const auditBadgeCls = (tp) => {
      if (/SUCCESS|CREATED|ADDED|CHANGED/.test(tp)) return "is-ok";
      if (/FAILED|LOCKOUT|REMOVED/.test(tp)) return "is-bad";
      return "is-warn";
    };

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
            <select class="adm-select" id="idle-select" ${isViewerRole() ? "disabled" : ""}>
              ${[5, 15, 30, 60].map((m) => `<option value="${m}" ${idleMins === m ? "selected" : ""}>${m} ${biTxt("นาที", "min")}</option>`).join("")}
            </select>
          </div>
          <div class="adm-field">
            <label>${biTxt("จัดการเซสชัน", "Session Controls")}</label>
            <div class="auth-actions">
              ${localMode
                ? `<button type="button" class="btn btn-ghost btn-sm" id="sec-site-lock-btn">🔒 ${esc(t.lock_now)}</button>
                   ${canAdmin ? `<button type="button" class="btn btn-primary btn-sm" id="sec-gh-btn">${esc(t.sync_github_btn)}</button>
                   <button type="button" class="btn btn-danger btn-sm" id="sec-local-reset">${esc(t.local_reset)}</button>` : ""}`
                : `<button type="button" class="btn btn-ghost btn-sm" id="sec-lock-btn">${esc(t.lock_now)}</button>
                   <button type="button" class="btn btn-danger btn-sm" id="sec-wipe-btn">${esc(t.sign_out)}</button>`}
            </div>
          </div>
        </div>
      </div>

      ${siteSess ? `
      <h3 class="adm-section-title">${biTxt(`เปลี่ยนรหัสผ่านบัญชี (@${siteSess.username})`, `Change Password (@${siteSess.username})`)}</h3>
      <form class="adm-card" id="form-change-site-pwd" autocomplete="off">
        <div class="adm-field">
          <label for="site-pwd-cur">${biTxt("รหัสผ่านปัจจุบัน", "Current Password")}</label>
          <input class="adm-input" type="password" id="site-pwd-cur" required autocomplete="current-password" />
        </div>
        <div class="adm-grid-2">
          <div class="adm-field">
            <label for="site-pwd-new">${biTxt("รหัสผ่านใหม่ (8+ ตัว)", "New Password (8+ chars)")}</label>
            <input class="adm-input" type="password" id="site-pwd-new" minlength="8" required autocomplete="new-password" />
            <div class="cyber-strength" id="site-pwd-strength" data-level="0">
              <div class="cyber-segs"><span class="cyber-seg"></span><span class="cyber-seg"></span><span class="cyber-seg"></span><span class="cyber-seg"></span></div>
              <span class="cyber-strength-txt" id="site-pwd-strength-txt"></span>
            </div>
          </div>
          <div class="adm-field">
            <label for="site-pwd-new2">${biTxt("ยืนยันรหัสผ่านใหม่", "Confirm New Password")}</label>
            <input class="adm-input" type="password" id="site-pwd-new2" minlength="8" required autocomplete="new-password" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm">${biTxt("🔐 อัปเดตรหัสผ่าน", "🔐 Update Password")}</button>
      </form>` : ""}

      ${users.length ? `
      <h3 class="adm-section-title">
        ${biTxt("จัดการบัญชีผู้ใช้และสิทธิ์ (RBAC Operators)", "Operator Accounts & Roles (RBAC)")}
        ${!canAdmin ? `<small>${esc(t.admin_only_note)}</small>` : ""}
      </h3>
      <div class="posture-list">
        ${users.map((u) => `
          <div class="user-row">
            <div class="user-row-meta">
              <strong>@${esc(u.username)}</strong>
              <span class="role-pill is-${esc(u.role)}">${esc(u.role)}</span>
              <span class="user-row-sub">${esc(u.displayName !== u.username ? u.displayName : "")}${u.lastLoginAt ? ` · ${esc(new Date(u.lastLoginAt).toLocaleString(lang === "th" ? "th-TH" : "en-US"))}` : ""}</span>
            </div>
            ${canAdmin ? `
              <div class="user-row-acts">
                <select class="adm-select" data-role-user="${esc(u.username)}" aria-label="Role for ${esc(u.username)}">
                  ${["admin", "editor", "viewer"].map((r) => `<option value="${r}" ${u.role === r ? "selected" : ""}>${r.toUpperCase()}</option>`).join("")}
                </select>
                <button type="button" class="adm-icon-sm del" data-del-user="${esc(u.username)}" ${u.username === siteSess?.username ? "disabled" : ""} title="${esc(t.remove)}" aria-label="${esc(t.remove)}">🗑</button>
              </div>` : ""}
          </div>`).join("")}
      </div>
      ${canAdmin && siteSess ? `
      <form class="adm-card" id="form-add-user" autocomplete="off">
        <div class="adm-card-head"><span>${biTxt("➕ เพิ่มบัญชีผู้ใช้งานใหม่", "➕ Add Operator Account")}</span></div>
        <div class="adm-grid-2">
          <div class="adm-field">
            <label for="add-usr-name">${esc(t.user_label)}</label>
            <input class="adm-input" type="text" id="add-usr-name" minlength="3" maxlength="32" pattern="[a-zA-Z0-9._\\-]{3,32}" required placeholder="editor01" />
          </div>
          <div class="adm-field">
            <label for="add-usr-disp">${esc(t.display_label)}</label>
            <input class="adm-input" type="text" id="add-usr-disp" maxlength="48" placeholder="Team Editor" />
          </div>
          <div class="adm-field">
            <label for="add-usr-role">${biTxt("ระดับสิทธิ์ (Role)", "Role")}</label>
            <select class="adm-select" id="add-usr-role">
              <option value="editor">EDITOR (${biTxt("แก้ไขและอัปโหลดรูปได้", "Edit & Upload")})</option>
              <option value="viewer">VIEWER (${biTxt("ดูข้อมูลอย่างเดียว", "Read-Only")})</option>
              <option value="admin">ADMIN (${biTxt("สิทธิ์ผู้ดูแลเต็มรูปแบบ", "Full Admin")})</option>
            </select>
          </div>
          <div class="adm-field">
            <label for="add-usr-pass">${esc(t.pass_label)}</label>
            <input class="adm-input" type="password" id="add-usr-pass" minlength="8" required autocomplete="new-password" placeholder="••••••••" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" id="btn-add-user">${biTxt("+ สร้างบัญชีผู้ใช้", "+ Create Account")}</button>
      </form>` : ""}` : ""}

      <h3 class="adm-section-title">${biTxt("บันทึกกิจกรรมความปลอดภัย (Security Audit Log)", "Security Audit Log")}</h3>
      <div class="audit-list">
        ${audits.length
          ? audits.slice(0, 20).map((a) => `
            <div class="audit-item">
              <div class="audit-left">
                <span class="audit-type ${auditBadgeCls(a.type)}">${esc(a.type)}</span>
                ${a.user ? `<strong>@${esc(a.user)}</strong>` : ""}
                <span>${esc(a.detail)}</span>
              </div>
              <span class="audit-ts">${esc(new Date(a.ts).toLocaleString(lang === "th" ? "th-TH" : "en-US"))}</span>
            </div>`).join("")
          : `<div class="audit-item"><span>${biTxt("ยังไม่มีบันทึกเหตุการณ์", "No security events logged yet")}</span></div>`}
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
        ${!isViewerRole() ? `
        <label class="btn btn-ghost btn-sm">
          ${esc(t.import_json)}
          <input type="file" accept="application/json,.json" hidden id="inp-import-json" />
        </label>` : ""}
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

  let lastPasteTarget = null;

  function openCropperModal(imgSrc, onSaved) {
    const old = $("#crop-submodal");
    if (old) old.remove();
    const wrap = document.createElement("div");
    wrap.id = "crop-submodal";
    wrap.className = "studio-submodal-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.innerHTML = `
      <div class="studio-submodal-card">
        <div class="studio-submodal-head">
          <strong>✂️ ${esc(biTxt("ครอป / หมุนรูปภาพ", "Crop & Rotate Image"))}</strong>
          <button type="button" class="modal-close" id="crop-close" aria-label="${esc(L().close)}">✕</button>
        </div>
        <div class="studio-submodal-body">
          <div class="crop-ctrl-bar">
            <button type="button" class="btn btn-ghost btn-sm" id="crop-rot-l">↺ ${esc(biTxt("หมุนซ้าย 90°", "Rotate -90°"))}</button>
            <button type="button" class="btn btn-ghost btn-sm" id="crop-rot-r">↻ ${esc(biTxt("หมุนขวา 90°", "Rotate +90°"))}</button>
            <button type="button" class="style-chip-btn" data-crop-ratio="0" aria-pressed="true">${esc(biTxt("สัดส่วนต้นฉบับ", "Original"))}</button>
            <button type="button" class="style-chip-btn" data-crop-ratio="1.7778" aria-pressed="false">16:9</button>
            <button type="button" class="style-chip-btn" data-crop-ratio="1.3333" aria-pressed="false">4:3</button>
            <button type="button" class="style-chip-btn" data-crop-ratio="1" aria-pressed="false">1:1</button>
          </div>
          <div class="crop-stage"><canvas id="crop-canvas"></canvas></div>
          <div class="adm-grid-2">
            <div class="adm-field">
              <label>${esc(biTxt("ซูมภาพ (Zoom)", "Zoom"))} <span id="crop-zoom-val">100%</span></label>
              <input class="adm-input" type="range" id="crop-zoom" min="100" max="250" value="100" />
            </div>
            <div class="adm-field">
              <label>${esc(biTxt("เลื่อนแนวนอน / แนวตั้ง", "Pan X / Pan Y (or drag canvas)"))}</label>
              <div class="adm-grid-2">
                <input class="adm-input" type="range" id="crop-pan-x" min="-100" max="100" value="0" />
                <input class="adm-input" type="range" id="crop-pan-y" min="-100" max="100" value="0" />
              </div>
            </div>
          </div>
        </div>
        <footer class="studio-foot">
          <small>${esc(biTxt("บันทึกเป็น WebP พร้อมลบ EXIF อัตโนมัติ", "Exports clean WebP without EXIF"))}</small>
          <div class="studio-foot-actions">
            <button type="button" class="btn btn-ghost btn-sm" id="crop-cancel">${esc(L().close)}</button>
            <button type="button" class="btn btn-primary btn-sm" id="crop-apply">✓ ${esc(biTxt("ใช้ภาพที่ปรับแล้ว", "Apply & Save"))}</button>
          </div>
        </footer>
      </div>`;
    rootEl.appendChild(wrap);
    if (typeof App.openModal === "function") App.openModal(wrap, $("#crop-rot-r", wrap));

    const close = () => {
      if (typeof App.closeModal === "function") App.closeModal(wrap);
      wrap.remove();
    };
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
    $("#crop-close", wrap).onclick = close;
    $("#crop-cancel", wrap).onclick = close;

    let rot = 0;
    let ratio = 0;
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    const canvas = $("#crop-canvas", wrap);
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.crossOrigin = "anonymous";

    const draw = (exportScale = false) => {
      if (!img.naturalWidth) return;
      const rw = rot % 180 === 0 ? img.naturalWidth : img.naturalHeight;
      const rh = rot % 180 === 0 ? img.naturalHeight : img.naturalWidth;
      const targetRatio = ratio > 0 ? ratio : (rw / rh);
      const maxOut = exportScale ? 1100 : 480;
      let outW, outH;
      if (targetRatio >= 1) { outW = maxOut; outH = Math.max(120, Math.round(maxOut / targetRatio)); }
      else { outH = maxOut; outW = Math.max(120, Math.round(maxOut * targetRatio)); }
      canvas.width = outW;
      canvas.height = outH;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
      const baseScale = Math.max(outW / rw, outH / rh);
      const s = baseScale * zoom;
      const maxShiftX = Math.max(0, (rw * s - outW) / 2);
      const maxShiftY = Math.max(0, (rh * s - outH) / 2);
      const ox = (panX / 100) * maxShiftX;
      const oy = (panY / 100) * maxShiftY;

      ctx.save();
      ctx.translate(outW / 2 + ox, outH / 2 + oy);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(s, s);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();
    };

    img.onload = () => draw(false);
    img.onerror = () => { App.toast(biTxt("ไม่สามารถโหลดภาพสำหรับครอปได้ (ติดสิทธิ์ CORS ของลิงก์ภายนอก)", "Cannot crop external CORS-restricted image")); close(); };
    img.src = imgSrc;

    $("#crop-rot-l", wrap).onclick = () => { rot = (rot + 270) % 360; draw(false); };
    $("#crop-rot-r", wrap).onclick = () => { rot = (rot + 90) % 360; draw(false); };
    $$("[data-crop-ratio]", wrap).forEach((b) => {
      b.onclick = () => {
        ratio = Number(b.dataset.cropRatio || 0);
        $$("[data-crop-ratio]", wrap).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        draw(false);
      };
    });
    $("#crop-zoom", wrap).oninput = (e) => {
      zoom = Number(e.target.value || 100) / 100;
      $("#crop-zoom-val", wrap).textContent = `${Math.round(zoom * 100)}%`;
      draw(false);
    };
    $("#crop-pan-x", wrap).oninput = (e) => { panX = Number(e.target.value || 0); draw(false); };
    $("#crop-pan-y", wrap).oninput = (e) => { panY = Number(e.target.value || 0); draw(false); };

    let dragStart = null;
    canvas.onpointerdown = (e) => { dragStart = { x: e.clientX, y: e.clientY, px: panX, py: panY }; canvas.setPointerCapture?.(e.pointerId); };
    canvas.onpointermove = (e) => {
      if (!dragStart) return;
      panX = Math.max(-100, Math.min(100, Math.round(dragStart.px + (e.clientX - dragStart.x) * 0.6)));
      panY = Math.max(-100, Math.min(100, Math.round(dragStart.py + (e.clientY - dragStart.y) * 0.6)));
      $("#crop-pan-x", wrap).value = String(panX);
      $("#crop-pan-y", wrap).value = String(panY);
      draw(false);
    };
    canvas.onpointerup = () => { dragStart = null; };

    $("#crop-apply", wrap).onclick = async () => {
      const btn = $("#crop-apply", wrap);
      btn.disabled = true;
      draw(true);
      try {
        const blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/webp", 0.88));
        if (!blob) throw new Error("CROP_FAILED");
        await onSaved(blob, canvas.width, canvas.height);
        close();
      } catch (err) {
        App.toast(mapAuthError(err));
        btn.disabled = false;
      }
    };
  }

  function purgeAssetFromDraft(assetId) {
    if (!draft) return;
    const strip = (u) => (u === assetId ? "" : u);
    draft.photo = strip(draft.photo);
    draft.altPhoto = strip(draft.altPhoto);
    (draft.projects || []).forEach((p) => {
      p.image = strip(p.image);
      p.beforeImage = strip(p.beforeImage);
      p.afterImage = strip(p.afterImage);
      if (Array.isArray(p.images)) {
        p.images = p.images.filter((u) => u !== assetId);
        if (!p.image && p.images.length) p.image = p.images[0];
      }
    });
    (draft.gallery || []).forEach((g) => {
      g.image = strip(g.image);
      g.beforeImage = strip(g.beforeImage);
      g.afterImage = strip(g.afterImage);
      if (Array.isArray(g.images)) {
        g.images = g.images.filter((u) => u !== assetId);
        if (!g.image && g.images.length) g.image = g.images[0];
      }
    });
    (draft.customBlocks || []).forEach((b) => { b.image = strip(b.image); });
  }

  async function openMediaVaultModal(onPick = null) {
    const old = $("#vault-submodal");
    if (old) old.remove();
    const wrap = document.createElement("div");
    wrap.id = "vault-submodal";
    wrap.className = "studio-submodal-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.innerHTML = `
      <div class="studio-submodal-card">
        <div class="studio-submodal-head">
          <strong>🗂️ ${esc(biTxt("คลังสื่อในเว็บไซต์ (สูงสุด 100 MB)", "Website Media Vault (Max 100 MB)"))}</strong>
          <button type="button" class="modal-close" id="vault-close" aria-label="${esc(L().close)}">✕</button>
        </div>
        <div class="studio-submodal-body" id="vault-body"></div>
      </div>`;
    rootEl.appendChild(wrap);
    if (typeof App.openModal === "function") App.openModal(wrap, $("#vault-close", wrap));

    const close = () => {
      if (typeof App.closeModal === "function") App.closeModal(wrap);
      wrap.remove();
    };
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
    $("#vault-close", wrap).onclick = close;

    const renderList = async () => {
      const vb = $("#vault-body", wrap);
      if (!vb) return;
      const items = Sec.listMediaAssets ? await Sec.listMediaAssets(draft) : [];
      const unusedCount = items.filter((a) => !a.used).length;
      vb.innerHTML = `
        <div class="vault-toolbar">
          <span class="quota-pill">${esc(formatQuota())}</span>
          <div class="studio-foot-actions">
            <label class="btn btn-primary btn-sm">
              + ${esc(biTxt("อัปโหลดเข้าคลัง", "Upload to Vault"))}
              <input type="file" accept="image/png,image/jpeg,image/webp" multiple hidden id="vault-batch-up" />
            </label>
            ${unusedCount ? `<button type="button" class="btn btn-ghost btn-sm" id="vault-gc-btn">🧹 ${esc(biTxt(`กวาดลบรูปที่ไม่ได้ใช้ (${unusedCount})`, `Sweep Unused (${unusedCount})`))}</button>` : ""}
          </div>
        </div>
        ${items.length
          ? `<div class="vault-grid">
              ${items.map((a) => `
                <div class="vault-item">
                  <img src="${esc(a.url)}" alt="" />
                  <div class="vault-meta">
                    <span>${a.width && a.height ? `${a.width}×${a.height}` : "WebP"} · ${Math.max(1, Math.round((a.bytes || 0) / 1024))} KB</span>
                    <span class="vault-status ${a.used ? "is-used" : "is-unused"}">${esc(a.used ? biTxt("ใช้งานอยู่", "In Use") : biTxt("ไม่ได้ใช้", "Unused"))}</span>
                  </div>
                  <div class="vault-acts">
                    ${onPick ? `<button type="button" class="btn btn-primary btn-sm" data-vpick="${esc(a.id)}">+ ${esc(biTxt("เลือก", "Pick"))}</button>` : ""}
                    <button type="button" class="adm-icon-sm" data-vcrop="${esc(a.id)}" title="${esc(biTxt("ครอป/หมุน", "Crop/Rotate"))}">✂️</button>
                    <button type="button" class="adm-icon-sm del" data-vdel="${esc(a.id)}" title="${esc(L().remove)}">🗑</button>
                  </div>
                </div>`).join("")}
            </div>`
          : `<p><small>${esc(biTxt("ยังไม่มีภาพที่อัปโหลดเก็บในคลัง 100 MB (กดอัปโหลดด้านบน หรือลากวางภาพในการ์ดผลงานได้เลย)", "No uploaded images stored in your 100 MB browser vault yet."))}</small></p>`}`;

      $("#vault-batch-up", vb).onchange = async (e) => {
        const files = Array.from(e.target.files || []).filter((f) => /^image\/(png|jpeg|webp)$/i.test(f.type));
        if (!files.length) return;
        App.toast(L().uploading);
        try {
          for (const f of files.slice(0, 12)) {
            const p = await Sec.processImageFile(f, 1200);
            await Sec.saveMediaBlob(p.blob, "vault", { width: p.width, height: p.height });
          }
          refreshStudioQuota();
          await renderList();
          App.toast(biTxt(`✓ เพิ่มเข้าคลัง ${files.length} รูปแล้ว`, `✓ Added ${files.length} image(s) to Vault`));
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          e.target.value = "";
        }
      };

      const gcBtn = $("#vault-gc-btn", vb);
      if (gcBtn && Sec.gcUnusedMedia) {
        gcBtn.onclick = async () => {
          await Sec.gcUnusedMedia(draft);
          refreshStudioQuota();
          await renderList();
          App.toast(biTxt("🧹 กวาดลบรูปที่ไม่ได้ใช้เรียบร้อยแล้ว", "🧹 Swept unused media files"));
        };
      }

      $$("[data-vpick]", vb).forEach((b) => {
        b.onclick = () => {
          if (onPick) onPick(b.dataset.vpick);
          close();
        };
      });
      $$("[data-vcrop]", vb).forEach((b) => {
        b.onclick = () => {
          const item = items.find((x) => x.id === b.dataset.vcrop);
          if (!item?.url) return;
          openCropperModal(item.url, async (blob, w, h) => {
            await Sec.saveMediaBlob(blob, "crop", { width: w, height: h });
            refreshStudioQuota();
            await renderList();
            App.toast(biTxt("✓ บันทึกรูปครอปใหม่เข้าคลังแล้ว", "✓ Saved cropped copy to Vault"));
          });
        };
      });
      $$("[data-vdel]", vb).forEach((b) => {
        b.onclick = async () => {
          const assetId = b.dataset.vdel;
          const item = items.find((x) => x.id === assetId);
          if (item?.used) {
            if (!confirm(biTxt("ภาพนี้กำลังถูกใช้งานบนการ์ดอยู่ ต้องการลบออกจากคลังและถอดออกจากหน้าเว็บด้วยหรือไม่?", "This image is currently used in a card. Remove it from the vault and unlink it from cards?"))) return;
            purgeAssetFromDraft(assetId);
            commitDraftChange(true);
          } else if (!confirm(L().confirm_del_img)) {
            return;
          }
          if (Sec.deleteMediaAsset) await Sec.deleteMediaAsset(assetId);
          refreshStudioQuota();
          await renderList();
        };
      });
    };

    await renderList();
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
    const siteSess = activeSiteSess();
    const viewer = isViewerRole();
    const canAdmin = isAdminRole();
    const tabs = [
      ["card", t.tab_card],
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
              <span>${localMode && siteSess
                ? `@${esc(siteSess.username)} <span class="role-pill is-${esc(siteSess.role)}">${esc(siteSess.role)}</span>`
                : (localMode ? esc(t.local_banner) : `@${esc(s?.login || CFG.owner)} · ${esc(CFG.owner)}/${esc(CFG.repo)}`)}</span>
            </div>
          </div>
          <div class="studio-head-actions">
            <button type="button" class="quota-pill-btn" id="studio-quota" title="${esc(biTxt("คลิกเพื่อเปิดคลังสื่อ 100 MB", "Click to manage 100 MB Media Vault"))}">${esc(formatQuota())}</button>
            ${localMode
              ? `<button type="button" class="btn btn-ghost btn-sm" id="studio-site-lock">🔒 ${esc(t.lock_now)}</button>
                 ${canAdmin ? `<button type="button" class="btn btn-ghost btn-sm" id="studio-gh-login">GitHub ↗</button>` : ""}`
              : `<button type="button" class="btn btn-ghost btn-sm" id="studio-lock">${esc(t.lock_now)}</button>`}
            <button type="button" class="modal-close" id="studio-close" aria-label="${esc(t.close)}">✕</button>
          </div>
        </header>
        <div class="studio-tabs" role="tablist">
          ${tabs.map(([id, label]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${id === activeTab}">${esc(label)}</button>`).join("")}
        </div>
        <div class="studio-ease-bar">
          <span id="ease-mode-hint">${esc(easyMode ? t.ease_desc_on : t.ease_desc_off)}</span>
          <button type="button" class="ease-toggle-btn" id="btn-toggle-easy" aria-pressed="${String(easyMode)}">${esc(easyMode ? t.ease_btn_on : t.ease_btn_off)}</button>
        </div>
        <div id="studio-write-alert" hidden></div>
        <div class="studio-body" id="studio-body"></div>
        <footer class="studio-foot">
          <span class="dirty-badge" id="studio-dirty">${esc(viewer ? "VIEWER (READ-ONLY)" : (isDirty() ? t.dirty : (localMode ? t.local_banner : t.synced)))}</span>
          <div class="studio-foot-actions">
            ${!localMode ? `<input class="adm-input" type="text" id="commit-msg" placeholder="${esc(t.commit_ph)}" />` : ""}
            <button type="button" class="btn btn-ghost btn-sm" id="studio-discard" ${localMode && !canAdmin ? "disabled" : ""}>${esc(localMode ? t.local_reset : t.discard)}</button>
            <button type="button" class="btn btn-primary btn-sm" id="studio-publish" ${viewer ? "disabled" : ""}>${esc(localMode ? t.local_save : t.publish)}</button>
          </div>
        </footer>
      </div>`;

    if (isNew && typeof App.openModal === "function") App.openModal(backdrop, $(".studio-tabs button", backdrop));
    if (Sec.touchSiteActivity) {
      backdrop.onpointerdown = () => Sec.touchSiteActivity();
      backdrop.onkeydown = () => Sec.touchSiteActivity();
    }
    backdrop.onclick = (e) => { if (e.target === backdrop) closeStudio(); };
    $("#studio-close", backdrop).onclick = closeStudio;
    if ($("#studio-quota", backdrop)) $("#studio-quota", backdrop).onclick = () => { if (!viewer) openMediaVaultModal(null); };
    if ($("#studio-lock", backdrop)) $("#studio-lock", backdrop).onclick = () => { GH.lockSession("manual"); closeStudio(); };
    if ($("#studio-site-lock", backdrop)) $("#studio-site-lock", backdrop).onclick = () => { Sec.logoutSiteUser && Sec.logoutSiteUser("manual"); closeStudio(); App.toast("🔒"); };
    if ($("#studio-gh-login", backdrop)) $("#studio-gh-login", backdrop).onclick = () => { closeStudio(); authOpen = true; forceTokenSetup = false; renderAuthModal("", { openGh: true }); };
    $$(".studio-tabs button", backdrop).forEach((b) => {
      b.onclick = () => { activeTab = b.dataset.tab; $$(".studio-tabs button", backdrop).forEach((x) => x.setAttribute("aria-selected", String(x === b))); renderTabBody(); };
    });
    const easyBtn = $("#btn-toggle-easy", backdrop);
    if (easyBtn) {
      easyBtn.onclick = () => {
        easyMode = !easyMode;
        easyBtn.setAttribute("aria-pressed", String(easyMode));
        easyBtn.textContent = easyMode ? t.ease_btn_on : t.ease_btn_off;
        const hint = $("#ease-mode-hint", backdrop);
        if (hint) hint.textContent = easyMode ? t.ease_desc_on : t.ease_desc_off;
        renderTabBody();
      };
    }

    $("#studio-discard", backdrop).onclick = async () => {
      if (localMode) {
        if (!isAdminRole()) { App.toast(t.err_forbidden_role); return; }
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
    if (activeTab === "card") body.innerHTML = renderTabCard();
    else if (activeTab === "general") body.innerHTML = renderTabGeneral();
    else if (activeTab === "about") body.innerHTML = renderTabAbout();
    else if (activeTab === "work") body.innerHTML = renderTabWork();
    else if (activeTab === "portfolio") body.innerHTML = renderTabPortfolio();
    else body.innerHTML = renderTabSecurity();
    if (isViewerRole() && activeTab !== "security") {
      body.insertAdjacentHTML("afterbegin", `<div class="viewer-notice">${esc(L().viewer_ro)}</div>`);
      $$("input, textarea, select, button", body).forEach((el) => { el.disabled = true; });
      return;
    }
    bindBodyEvents(body);
  }

  function bindBodyEvents(body) {
    // Simple scalar paths
    $$("[data-path]", body).forEach((el) => {
      const update = () => {
        if (el.dataset.path.startsWith("heroCard.")) ensureHeroCard();
        setByPath(draft, el.dataset.path, el.value);
        commitDraftChange(false);
        refreshMiniCardPreview(body);
      };
      el.oninput = update;
      if (el.tagName === "SELECT") el.onchange = update;
    });
    $$("[data-bool-path]", body).forEach((el) => {
      el.onchange = () => { setByPath(draft, el.dataset.boolPath, el.checked); commitDraftChange(false); refreshMiniCardPreview(body); };
    });
    // Bilingual inputs (auto-sync opposite language in Easy Mode only when empty/mirrored)
    $$("[data-bi-path]", body).forEach((el) => {
      el.oninput = () => {
        if (el.dataset.biPath.startsWith("heroCard.")) ensureHeroCard();
        const langKey = el.dataset.biLang;
        const other = langKey === "en" ? "th" : "en";
        const cur = getByPath(draft, el.dataset.biPath);
        const next = cur && typeof cur === "object" ? { ...cur } : { th: cur || "", en: cur || "" };
        const prev = cur && typeof cur === "object" ? (cur[langKey] || "") : (cur || "");
        next[langKey] = el.value;
        if (easyMode && (!next[other] || next[other] === prev)) next[other] = el.value;
        setByPath(draft, el.dataset.biPath, next);
        commitDraftChange(false);
        refreshMiniCardPreview(body);
      };
    });
    // About paragraphs
    $$("[data-about-lang]", body).forEach((el) => {
      el.oninput = () => {
        if (!draft.about || typeof draft.about !== "object") draft.about = { th: [], en: [] };
        const langKey = el.dataset.aboutLang;
        const other = langKey === "en" ? "th" : "en";
        const paras = el.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
        draft.about[langKey] = paras;
        if (easyMode && (!Array.isArray(draft.about[other]) || !draft.about[other].length)) draft.about[other] = [...paras];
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
      projects: () => ({ emoji: "💻", image: "assets/img/showcase-it.svg", images: ["assets/img/showcase-it.svg"], beforeImage: "", afterImage: "", videoUrl: "", fit: "auto", featured: false, hidden: false, title: { th: "ชื่อโปรเจกต์", en: "Project Title" }, desc: { th: "รายละเอียด", en: "Description" }, year: String(new Date().getFullYear()), category: "IT", tags: [], url: "", repo: "", caseStudy: { problem: { th: "", en: "" }, solution: { th: "", en: "" }, impact: { th: "", en: "" } } }),
      gallery: () => ({ image: "assets/img/showcase-camera.svg", images: ["assets/img/showcase-camera.svg"], beforeImage: "", afterImage: "", videoUrl: "", fit: "auto", featured: false, hidden: false, tag: { th: "ภาพกิจกรรม", en: "Showcase" }, title: { th: "ชื่อภาพ / ผลงาน", en: "Photo Title" }, caption: { th: "รายละเอียดสั้นๆ...", en: "Short caption..." } }),
      posts: () => ({ date: new Date().toISOString().slice(0, 10), emoji: "💡", tag: { th: "ไอที", en: "IT" }, title: { th: "หัวข้อบันทึก", en: "Note Title" }, body: { th: "เนื้อหา...", en: "Content..." } }),
      education: () => ({ period: { th: "", en: "" }, degree: { th: "ปริญญา / สาขา", en: "Degree" }, school: { th: "สถาบัน", en: "Institution" } }),
      certifications: () => ({ period: { th: "", en: "" }, degree: { th: "ใบรับรอง", en: "Certification" }, school: { th: "ผู้รับรอง", en: "Issuer" } }),
      customBlocks: () => makeCustomBlock("highlight"),
    };

    $$("[data-add]", body).forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.add;
        draft[k] = draft[k] || [];
        const maxCaps = { customBlocks: 12, gallery: 24, projects: 30 };
        if (maxCaps[k] && draft[k].length >= maxCaps[k]) { App.toast(biTxt(`เพิ่มได้สูงสุด ${maxCaps[k]} รายการ`, `Max ${maxCaps[k]} items`)); return; }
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
        if (k === "customBlocks" && arr.length >= 12) { App.toast(biTxt("เพิ่มบล็อกได้สูงสุด 12 บล็อก", "Max 12 custom blocks")); return; }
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
        } else if (type === "customBlocks" && draft.customBlocks?.[idx]) {
          draft.customBlocks[idx].image = src;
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
    $$("[data-upload-block]", body).forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const idx = Number(inp.dataset.uploadBlock);
        App.toast(L().uploading);
        try {
          const res = await handleSingleFile(file, `block-${idx + 1}`, 1000);
          if (draft.customBlocks?.[idx]) {
            draft.customBlocks[idx].image = res.url;
            commitDraftChange(true);
            App.toast(res.fellBack ? L().staged_local_fallback : `✓ ${res.label} (${Math.round(res.bytes / 1024)} KB)`);
          }
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          inp.value = "";
        }
      };
    });

    const addFilesToItemDeck = async (scope, idx, fileList) => {
      const files = Array.from(fileList || []).filter((f) => /^image\/(png|jpeg|webp)$/i.test(f.type));
      if (!files.length) { App.toast(biTxt("รองรับเฉพาะไฟล์ PNG, JPG, WEBP", "Only PNG, JPG, WEBP images supported")); return; }
      const item = draft[scope]?.[idx];
      if (!item) return;
      App.toast(L().uploading);
      try {
        const list = ensureImagesList(item);
        let added = 0;
        let usedFallback = false;
        for (const f of files.slice(0, 8)) {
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
      }
    };

    const runQuickDropCreate = async (scope, fileList) => {
      const files = Array.from(fileList || []).filter((f) => /^image\/(png|jpeg|webp)$/i.test(f.type));
      if (!files.length) { App.toast(biTxt("กรุณาเลือกหรือลากไฟล์รูปภาพ PNG/JPG/WEBP", "Please drop PNG/JPG/WEBP image files")); return; }
      const maxCap = scope === "gallery" ? 24 : 30;
      draft[scope] = draft[scope] || [];
      if (draft[scope].length >= maxCap) {
        App.toast(biTxt(`เพิ่มรายการได้สูงสุด ${maxCap} รายการ`, `Maximum ${maxCap} items reached`));
        return;
      }
      App.toast(L().uploading);
      try {
        const urls = [];
        let usedFallback = false;
        for (const f of files.slice(0, 8)) {
          const res = await handleSingleFile(f, `${scope}-qd`, 1000);
          if (res.fellBack) usedFallback = true;
          if (!urls.includes(res.url)) urls.push(res.url);
        }
        if (!urls.length) return;
        const cleanTitle = (files[0].name || "")
          .replace(/\.[^.]+$/, "")
          .replace(/[_-]+/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 70) || (scope === "gallery" ? "ผลงานใหม่" : "โปรเจกต์ใหม่");
        const entry = defaults[scope]();
        entry.image = urls[0];
        entry.images = urls;
        entry.title = { th: cleanTitle, en: cleanTitle };
        draft[scope].unshift(entry);
        commitDraftChange(true);
        App.toast(usedFallback ? L().staged_local_fallback : biTxt(`✨ สร้างการ์ดใหม่พร้อมรูป ${urls.length} ใบแล้ว!`, `✨ Created card with ${urls.length} photo(s)!`));
      } catch (err) {
        App.toast(mapAuthError(err));
      }
    };

    // Quick Drop Auto-Create controls
    $$("[data-quick-drop-inp]", body).forEach((inp) => {
      inp.onchange = async () => {
        const scope = inp.dataset.quickDropInp;
        await runQuickDropCreate(scope, inp.files);
        inp.value = "";
      };
    });
    $$("[data-quick-drop]", body).forEach((box) => {
      box.ondragover = (e) => { e.preventDefault(); box.classList.add("is-dragover"); };
      box.ondragleave = () => { box.classList.remove("is-dragover"); };
      box.ondrop = async (e) => {
        e.preventDefault();
        box.classList.remove("is-dragover");
        await runQuickDropCreate(box.dataset.quickDrop, e.dataTransfer?.files);
      };
    });

    // Per-card Drag & Drop deck zone + focus tracking for Ctrl+V paste
    $$("[data-drop-scope]", body).forEach((zone) => {
      const remember = () => { lastPasteTarget = { scope: zone.dataset.dropScope, idx: Number(zone.dataset.dropIdx) }; };
      zone.onfocus = remember;
      zone.onmouseenter = remember;
      zone.ondragover = (e) => { e.preventDefault(); zone.classList.add("is-dragover"); remember(); };
      zone.ondragleave = () => { zone.classList.remove("is-dragover"); };
      zone.ondrop = async (e) => {
        e.preventDefault();
        zone.classList.remove("is-dragover");
        await addFilesToItemDeck(zone.dataset.dropScope, Number(zone.dataset.dropIdx), e.dataTransfer?.files);
      };
      zone.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const card = zone.closest(".adm-card");
          card?.querySelector("[data-deck-upload]")?.click();
        }
      };
    });

    // Before / After photo uploads
    $$("[data-upload-ba]", body).forEach((inp) => {
      inp.onchange = async () => {
        const file = inp.files?.[0];
        if (!file) return;
        App.toast(L().uploading);
        try {
          const res = await handleSingleFile(file, inp.dataset.prefix || "ba", 1000);
          setByPath(draft, inp.dataset.uploadBa, res.url);
          commitDraftChange(true);
          App.toast(res.fellBack ? L().staged_local_fallback : `✓ ${res.label} (${Math.round(res.bytes / 1024)} KB)`);
        } catch (err) {
          App.toast(mapAuthError(err));
        } finally {
          inp.value = "";
        }
      };
    });

    // Open Cropper / Rotate Editor modal
    $$("[data-crop-src]", body).forEach((b) => {
      b.onclick = () => {
        const rawSrc = b.dataset.cropSrc;
        const resolved = resolveSafeImg(rawSrc);
        if (!resolved) return;
        openCropperModal(resolved, async (blob, w, h) => {
          const fileObj = new File([blob], "cropped.webp", { type: blob.type || "image/webp" });
          const res = await handleSingleFile(fileObj, "crop", Math.max(w || 1000, h || 1000));
          const cPath = b.dataset.cropPath;
          const cScope = b.dataset.cropScope;
          if (cPath) {
            setByPath(draft, cPath, res.url);
          } else if (cScope && draft[cScope]?.[Number(b.dataset.cropIdx)]) {
            const item = draft[cScope][Number(b.dataset.cropIdx)];
            const pos = Number(b.dataset.cropPos);
            const list = ensureImagesList(item);
            if (!Number.isNaN(pos) && pos >= 0 && pos < list.length) {
              list[pos] = res.url;
              item.images = list;
              if (pos === 0) item.image = res.url;
            } else {
              item.image = res.url;
              item.images = [res.url, ...list.filter((u) => u !== res.url)].slice(0, 8);
            }
          }
          commitDraftChange(true);
          App.toast(biTxt("✂️ บันทึกภาพที่ครอป/หมุนแล้ว ✓", "✂️ Saved cropped/rotated image ✓"));
        });
      };
    });

    // Media Vault Manager launch / Reuse existing uploaded photo into a card
    $$("[data-open-vault]", body).forEach((b) => {
      b.onclick = () => openMediaVaultModal(null);
    });
    $$("[data-vault-pick]", body).forEach((b) => {
      b.onclick = () => {
        const scope = b.dataset.vaultPick;
        const idx = Number(b.dataset.vaultIdx);
        const targetKey = b.dataset.vaultKey || "";
        openMediaVaultModal((idOrUrl) => {
          const item = draft[scope]?.[idx];
          if (!item) return;
          if (targetKey) {
            item[targetKey] = idOrUrl;
          } else {
            const list = ensureImagesList(item);
            if (!list.includes(idOrUrl) && list.length < 8) list.unshift(idOrUrl);
            item.images = list;
            item.image = list[0] || idOrUrl;
          }
          commitDraftChange(true);
          App.toast(biTxt("✓ เลือกใช้ภาพจากคลังแล้ว", "✓ Assigned media from vault"));
        });
      };
    });

    // Global Clipboard Image Paste (Ctrl+V) inside open Studio
    const studioBack = $("#studio-backdrop");
    if (studioBack) {
      studioBack.onpaste = async (e) => {
        if (isViewerRole()) return;
        const imgFiles = Array.from(e.clipboardData?.items || [])
          .filter((it) => it.kind === "file" && /^image\//i.test(it.type))
          .map((it) => it.getAsFile())
          .filter(Boolean);
        if (!imgFiles.length) return;
        e.preventDefault();
        const zone = e.target?.closest?.(".adm-card")?.querySelector?.("[data-drop-scope]");
        if (zone) {
          await addFilesToItemDeck(zone.dataset.dropScope, Number(zone.dataset.dropIdx), imgFiles);
        } else if (lastPasteTarget && draft[lastPasteTarget.scope]?.[lastPasteTarget.idx]) {
          await addFilesToItemDeck(lastPasteTarget.scope, lastPasteTarget.idx, imgFiles);
        } else if (activeTab === "portfolio") {
          await runQuickDropCreate("gallery", imgFiles);
        }
      };
    }

    // Clickable emoji picker bar
    $$("[data-emoji-pick]", body).forEach((b) => {
      b.onclick = () => {
        const em = b.dataset.emojiPick;
        const tgt = b.dataset.emojiTarget;
        const idx = Number(b.dataset.idx);
        if (tgt === "hc-now") {
          ensureHeroCard().nowEmoji = em;
        } else if (tgt === "hc-badge") {
          const hc = ensureHeroCard(true);
          if (hc.badges[idx]) hc.badges[idx].emoji = em;
        } else if (tgt === "hc-link") {
          const hc = ensureHeroCard();
          if (hc.extraLinks[idx]) hc.extraLinks[idx].emoji = em;
        } else if (draft[tgt]?.[idx]) {
          draft[tgt][idx].emoji = em;
        }
        commitDraftChange(true);
      };
    });

    // Hero Card Visual Studio & Custom Blocks actions
    $$("[data-hc-frame]", body).forEach((b) => {
      b.onclick = () => {
        ensureHeroCard().frameStyle = b.dataset.hcFrame;
        commitDraftChange(true);
      };
    });
    $$("[data-hc-fx]", body).forEach((b) => {
      b.onclick = () => {
        ensureHeroCard().fxPack = b.dataset.hcFx;
        commitDraftChange(true);
      };
    });
    $$("[data-hc-bool]", body).forEach((el) => {
      el.onchange = () => {
        ensureHeroCard()[el.dataset.hcBool] = el.checked;
        commitDraftChange(true);
      };
    });
    $$("[data-hc-now-tpl]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard();
        hc.nowEmoji = b.dataset.nowEmoji || "";
        hc.nowLabel = b.dataset.nowTh ? { th: b.dataset.nowTh, en: b.dataset.nowEn || b.dataset.nowTh } : { th: "", en: "" };
        commitDraftChange(true);
      };
    });
    $$("[data-hc-add-badge]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard(true);
        if (hc.badges.length >= 6) { App.toast(biTxt("เพิ่มป้ายลอยได้สูงสุด 6 อัน", "Max 6 orbital badges")); return; }
        hc.badges.push({ emoji: "✨", text: { th: "ป้ายใหม่", en: "New Badge" }, color: "sky" });
        commitDraftChange(true);
      };
    });
    $$("[data-hc-badge-emoji]", body).forEach((el) => {
      el.oninput = () => {
        const hc = ensureHeroCard(true);
        const it = hc.badges[Number(el.dataset.hcBadgeEmoji)];
        if (!it) return;
        it.emoji = el.value;
        commitDraftChange(false);
        refreshMiniCardPreview(body);
      };
    });
    $$("[data-hc-badge-text]", body).forEach((el) => {
      el.oninput = () => {
        const hc = ensureHeroCard(true);
        const it = hc.badges[Number(el.dataset.hcBadgeText)];
        if (!it) return;
        const langKey = el.dataset.biLang;
        const other = langKey === "en" ? "th" : "en";
        const cur = it.text && typeof it.text === "object" ? { ...it.text } : { th: "", en: "" };
        const prev = cur[langKey] || "";
        cur[langKey] = el.value;
        if (easyMode && (!cur[other] || cur[other] === prev)) cur[other] = el.value;
        it.text = cur;
        commitDraftChange(false);
        refreshMiniCardPreview(body);
      };
    });
    $$("[data-hc-badge-color]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard(true);
        const it = hc.badges[Number(b.dataset.idx)];
        if (!it) return;
        it.color = b.dataset.hcBadgeColor;
        commitDraftChange(true);
      };
    });
    $$("[data-hc-move-badge]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard(true);
        moveItem(hc.badges, Number(b.dataset.hcMoveBadge), Number(b.dataset.dir));
        commitDraftChange(true);
      };
    });
    $$("[data-hc-del-badge]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard(true);
        hc.badges.splice(Number(b.dataset.hcDelBadge), 1);
        commitDraftChange(true);
      };
    });
    $$("[data-hc-reset-badges]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard();
        delete hc.badges;
        commitDraftChange(true);
      };
    });
    $$("[data-hc-add-bubble]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard(false, true);
        if (hc.bubbles.length >= 12) { App.toast(biTxt("เพิ่มข้อความได้สูงสุด 12 ข้อความ", "Max 12 bubbles")); return; }
        hc.bubbles.push({ th: "ยินดีต้อนรับสู่โปรไฟล์ครับ ✨", en: "Welcome to my profile ✨" });
        commitDraftChange(true);
      };
    });
    $$("[data-hc-bubble]", body).forEach((el) => {
      el.oninput = () => {
        const hc = ensureHeroCard(false, true);
        const idx = Number(el.dataset.hcBubble);
        if (!hc.bubbles[idx]) return;
        const langKey = el.dataset.biLang;
        const other = langKey === "en" ? "th" : "en";
        const cur = typeof hc.bubbles[idx] === "object" ? { ...hc.bubbles[idx] } : { th: "", en: "" };
        const prev = cur[langKey] || "";
        cur[langKey] = el.value;
        if (easyMode && (!cur[other] || cur[other] === prev)) cur[other] = el.value;
        hc.bubbles[idx] = cur;
        commitDraftChange(false);
        refreshMiniCardPreview(body);
      };
    });
    $$("[data-hc-del-bubble]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard(false, true);
        hc.bubbles.splice(Number(b.dataset.hcDelBubble), 1);
        commitDraftChange(true);
      };
    });
    $$("[data-hc-add-link]", body).forEach((b) => {
      b.onclick = () => {
        const hc = ensureHeroCard();
        if (hc.extraLinks.length >= 4) { App.toast(biTxt("เพิ่มลิงก์บนการ์ดได้สูงสุด 4 ปุ่ม", "Max 4 card quick links")); return; }
        hc.extraLinks.push({ emoji: "🔗", label: { th: "ดูเพิ่มเติม", en: "Learn More" }, url: "https://" });
        commitDraftChange(true);
      };
    });
    $$("[data-hc-link-emoji]", body).forEach((el) => {
      el.oninput = () => {
        const it = ensureHeroCard().extraLinks[Number(el.dataset.hcLinkEmoji)];
        if (it) { it.emoji = el.value; commitDraftChange(false); refreshMiniCardPreview(body); }
      };
    });
    $$("[data-hc-link-label]", body).forEach((el) => {
      el.oninput = () => {
        const it = ensureHeroCard().extraLinks[Number(el.dataset.hcLinkLabel)];
        if (!it) return;
        const langKey = el.dataset.biLang;
        const other = langKey === "en" ? "th" : "en";
        const cur = it.label && typeof it.label === "object" ? { ...it.label } : { th: "", en: "" };
        const prev = cur[langKey] || "";
        cur[langKey] = el.value;
        if (easyMode && (!cur[other] || cur[other] === prev)) cur[other] = el.value;
        it.label = cur;
        commitDraftChange(false);
        refreshMiniCardPreview(body);
      };
    });
    $$("[data-hc-link-url]", body).forEach((el) => {
      el.oninput = () => {
        const it = ensureHeroCard().extraLinks[Number(el.dataset.hcLinkUrl)];
        if (it) { it.url = el.value; commitDraftChange(false); }
      };
    });
    $$("[data-hc-del-link]", body).forEach((b) => {
      b.onclick = () => {
        ensureHeroCard().extraLinks.splice(Number(b.dataset.hcDelLink), 1);
        commitDraftChange(true);
      };
    });
    $$("[data-tpl-block]", body).forEach((b) => {
      b.onclick = () => {
        draft.customBlocks = draft.customBlocks || [];
        if (draft.customBlocks.length >= 12) { App.toast(biTxt("เพิ่มบล็อกได้สูงสุด 12 บล็อก", "Max 12 custom blocks")); return; }
        draft.customBlocks.push(makeCustomBlock(b.dataset.tplBlock));
        commitDraftChange(true);
        requestAnimationFrame(() => {
          const cards = $$("[data-custom-block-card]", $("#studio-body"));
          const last = cards[cards.length - 1];
          if (last) last.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      };
    });
    bindMiniPreviewJump(body);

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
    if (secGh) secGh.onclick = () => { closeStudio(); authOpen = true; forceTokenSetup = false; renderAuthModal("", { openGh: true }); };

    const secSiteLock = $("#sec-site-lock-btn", body);
    if (secSiteLock) secSiteLock.onclick = () => { Sec.logoutSiteUser && Sec.logoutSiteUser("manual"); closeStudio(); App.toast("🔒"); };

    const secLocalReset = $("#sec-local-reset", body);
    if (secLocalReset) secLocalReset.onclick = async () => {
      const t = L();
      if (!isAdminRole()) { App.toast(t.err_forbidden_role); return; }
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
    if (idleSel) {
      idleSel.onchange = () => {
        GH.setIdleMinutes(idleSel.value);
        if (Sec.setSiteIdleMinutes) Sec.setSiteIdleMinutes(idleSel.value);
        App.toast("✓");
      };
    }

    const secLock = $("#sec-lock-btn", body);
    if (secLock) secLock.onclick = () => { GH.lockSession("manual"); closeStudio(); };

    const secWipe = $("#sec-wipe-btn", body);
    if (secWipe) secWipe.onclick = () => { GH.signOutAndWipe(); closeStudio(); App.toast("✓"); };

    const pwdForm = $("#form-change-site-pwd", body);
    if (pwdForm) {
      const np1 = $("#site-pwd-new", body);
      const npMeter = $("#site-pwd-strength", body);
      const npTxt = $("#site-pwd-strength-txt", body);
      if (np1 && npMeter && npTxt) {
        np1.oninput = () => {
          const st = Sec.pinStrength(np1.value);
          npMeter.dataset.level = np1.value ? String(strengthScore(np1.value)) : "0";
          npTxt.textContent = np1.value ? (App.getLang() === "en" ? st.label.en : st.label.th) : "";
        };
      }
      pwdForm.onsubmit = async (e) => {
        e.preventDefault();
        const cur = $("#site-pwd-cur", body).value;
        const p1 = np1.value;
        const p2 = $("#site-pwd-new2", body).value;
        if (p1.length < 8) { App.toast(L().err_pass_short); return; }
        if (p1 !== p2) { App.toast(L().err_pass_mismatch); return; }
        try {
          await Sec.changeSitePassword(cur, p1);
          pwdForm.reset();
          if (npMeter) npMeter.dataset.level = "0";
          if (npTxt) npTxt.textContent = "";
          renderTabBody();
          App.toast(biTxt("✓ เปลี่ยนรหัสผ่านสำเร็จ (PBKDF2-SHA256)", "✓ Password updated cleanly"));
        } catch (err) {
          App.toast(mapAuthError(err));
        }
      };
    }

    const addUserForm = $("#form-add-user", body);
    if (addUserForm) {
      addUserForm.onsubmit = async (e) => {
        e.preventDefault();
        const u = $("#add-usr-name", body).value;
        const disp = $("#add-usr-disp", body).value;
        const role = $("#add-usr-role", body).value;
        const p = $("#add-usr-pass", body).value;
        try {
          await Sec.createSiteUser({ username: u, displayName: disp, role, password: p });
          renderTabBody();
          App.toast(`✓ ${biTxt("เพิ่มผู้ใช้", "Added user")} @${u.trim().toLowerCase()}`);
        } catch (err) {
          App.toast(mapAuthError(err));
        }
      };
    }

    $$("[data-role-user]", body).forEach((sel) => {
      sel.onchange = async () => {
        try {
          await Sec.updateSiteUserRole(sel.dataset.roleUser, sel.value);
          renderStudio();
          App.toast("✓ Role updated");
        } catch (err) {
          App.toast(mapAuthError(err));
          renderTabBody();
        }
      };
    });

    $$("[data-del-user]", body).forEach((btn) => {
      btn.onclick = async () => {
        const u = btn.dataset.delUser;
        if (!confirm(biTxt(`ต้องการลบบัญชี @${u} ใช่หรือไม่?`, `Delete user @${u}?`))) return;
        try {
          await Sec.deleteSiteUser(u);
          renderTabBody();
          App.toast(`✓ ${biTxt("ลบบัญชีแล้ว", "Deleted")} @${u}`);
        } catch (err) {
          App.toast(mapAuthError(err));
        }
      };
    });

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
    const keys = ["name", "role", "tagline", "photo", "altPhoto", "cvUrl", "available", "personal", "facts", "contact", "socials", "stats", "likes", "about", "experience", "skills", "projects", "gallery", "posts", "education", "certifications", "heroCard", "customBlocks", "defaultPet", "defaultStyle"];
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
      p.beforeImage = await mapUrl(p.beforeImage, `project-${i + 1}-before`);
      p.afterImage = await mapUrl(p.afterImage, `project-${i + 1}-after`);
      if (Array.isArray(p.images)) {
        for (let j = 0; j < p.images.length; j++) p.images[j] = await mapUrl(p.images[j], `project-${i + 1}-${j + 1}`);
      }
    }
    for (let i = 0; i < (next.gallery || []).length; i++) {
      const g = next.gallery[i];
      g.image = await mapUrl(g.image, `gallery-${i + 1}`);
      g.beforeImage = await mapUrl(g.beforeImage, `gallery-${i + 1}-before`);
      g.afterImage = await mapUrl(g.afterImage, `gallery-${i + 1}-after`);
      if (Array.isArray(g.images)) {
        for (let j = 0; j < g.images.length; j++) g.images[j] = await mapUrl(g.images[j], `gallery-${i + 1}-${j + 1}`);
      }
    }
    for (let i = 0; i < (next.customBlocks || []).length; i++) {
      const b = next.customBlocks[i];
      b.image = await mapUrl(b.image, `block-${i + 1}`);
    }
    return next;
  }

  async function handlePublish() {
    const t = L();
    if (localMode) {
      if (isViewerRole()) { App.toast(t.err_forbidden_role); return; }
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
    const reqTab = e.detail?.tab || "card";
    const reqSec = e.detail?.sec || "";
    activeTab = reqTab;
    if (GH.isAuthenticated()) openStudio(false);
    else if (Sec.isSiteAuthed && Sec.isSiteAuthed()) openStudio(true);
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

  if (Sec.onSiteSessionChange) {
    Sec.onSiteSessionChange((ev) => {
      updateAdminChrome();
      if (ev.type === "locked" && !GH.isAuthenticated()) {
        closeStudio();
        if (ev.reason === "idle") App.toast(L().locked_idle);
      }
    });
  }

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
