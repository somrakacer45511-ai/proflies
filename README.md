# proflies

เว็บไซต์โปรไฟล์และเรซูเม่ส่วนตัวของ **นาย สมรักษ์ ดิษสละ (Somrak Didsala)** — พนักงานช่วยด้านสาธารณสุขและสารสนเทศ ณ สำนักงานสัตวแพทย์สาธารณสุข  
ออนไลน์ที่: **https://somrakacer45511-ai.github.io/proflies/**

## ฟีเจอร์เด่น

### หน้าเว็บไซต์สาธารณะ (2 โหมดสไตล์ + 2 ภาษา)
- 🐾💼 **สลับโหมดน่ารัก (หมา-แมว) ↔ โหมดทางการ (Executive)** ได้ในคลิกเดียว
- 🌐 **สองภาษา (ไทย / English)** + **โหมดกลางวัน / กลางคืน** (พร้อมดาวระยิบระยับ)
- 🐱🐶 **มัสคอตแมว & หมาโต้ตอบได้** มองตามเมาส์ กดลูบหัวมีเสียงร้อง เด้งหลับตาพริ้ม และนับจำนวนครั้ง
- 🖼️ **ส่งออกเรซูเม่ PNG** และ **พิมพ์ / บันทึกเป็น PDF CV** พร้อมรูปโปรไฟล์และข้อมูลครบถ้วน
- 📇 **นามบัตรดิจิทัล (QR Code + ดาวน์โหลดรายชื่อ `.vcf`)** สแกนเปิดเว็บหรือบันทึกลงมือถือได้ทันที
- 🔍 **Command Palette (`Ctrl+K`)** ค้นหาทักษะ ประสบการณ์ การศึกษา และสั่งงานด่วน
- 💡 **บันทึกไอที (IT Notes)** + **หน้าต่างรายละเอียดผลงาน (Project Modal)**
- 📱 **PWA (Progressive Web App)** ติดตั้งลงมือถือ/เดสก์ท็อปและใช้งานออฟไลน์ได้

### ระบบผู้ดูแล & ความปลอดภัย
- 🔐 **เข้าสู่ระบบด้วย GitHub Fine-grained PAT** ยืนยันตัวตนเจ้าของ repo และสิทธิ์เขียนจริง
- 🛡️ **AES-256-GCM + PBKDF2-SHA256 (310,000 รอบ) Token Vault** + **Brute-force Guard** (หน่วงเวลาและล้าง Vault อัตโนมัติเมื่อใส่ PIN ผิด 8 ครั้ง) + **Auto-Lock**
- 📜 **Strict CSP (`script-src 'self'`, `style-src 'self'`)** + **EXIF/GPS Stripping** เมื่ออัปโหลดรูปภาพ + **Diff Preview** ก่อนบันทึก + **Revision History & Rollback**
- 🤖 **GitHub Actions CI** (`.github/workflows/ci.yml`) ตรวจ JSON schema, JS syntax, CSP และ secret leak อัตโนมัติทุกครั้งที่ push

## โครงสร้างไฟล์

```
index.html                  โครงหน้าเว็บ + Strict CSP + SEO JSON-LD + Modals
manifest.webmanifest        ข้อมูล PWA
sw.js                       Service Worker สำหรับออฟไลน์และแคช
sitemap.xml / robots.txt    SEO indexing
data/profile.json           ฐานข้อมูลโปรไฟล์จริง (อัปเดตผ่าน GitHub API)
assets/img/avatar.webp      รูปโปรไฟล์
assets/css/style.css        ดีไซน์หลัก (Cute & Formal mode, Light/Dark, Print CV)
assets/css/admin.css        ดีไซน์ระบบล็อกอิน & Admin Studio
assets/js/boot.js           ตั้งค่าธีม/โหมด/ภาษาก่อนเรนเดอร์
assets/js/data.js           ค่าเริ่มต้นสำรอง & ข้อความ UI สองภาษา
assets/js/security.js       Web Crypto Vault, Guard, Schema Validator, EXIF Strip
assets/js/github.js         GitHub REST API Client & Session Auto-Lock
assets/js/main.js           การแสดงผลหลัก, มัสคอต, Notes และ Style toggle
assets/js/extras.js         Pure-JS QR, vCard (.vcf), Resume PNG Export & Ctrl+K
assets/js/admin.js          แผงล็อกอิน & Admin Studio Editor + Diff Preview
.github/workflows/ci.yml    CI Security & Quality Pipeline
```
