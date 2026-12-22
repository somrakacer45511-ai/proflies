# proflies

เว็บไซต์โปรไฟล์ / พอร์ตโฟลิโอส่วนตัว สไตล์สติกเกอร์น้องหมาน้องแมว 🐶🐱 (ไทย / English) พร้อม **ระบบเข้าสู่ระบบเจ้าของเว็บ (GitHub Auth) · แผงแก้ไขข้อมูลถาวร · ระบบความปลอดภัยขั้นสูง**  
ออนไลน์ที่: **https://somrakacer45511-ai.github.io/proflies/**

## ฟีเจอร์หลัก

### หน้าเว็บไซต์สาธารณะ
- 🐱🐶 **น้องแมว & น้องหมาแบบโต้ตอบได้** — ดวงตากลมโตมองตามเมาส์, กดลูบหัวมีเสียงร้อง เด้งหลับตาพริ้ม (`^ ^`) และนับจำนวนครั้งที่ลูบ (พร้อมโบนัสครบ 10 / 50 / 100 ครั้ง)
- 🎨 **สลับธีม 2 สไตล์ + กลางวัน/กลางคืน** — สลับโหมดน้องแมว/น้องหมา และโหมดสว่าง/กลางคืน (มีดาวระยิบระยับ)
- ✨ **ลูกเล่นโต้ตอบ** — รอยเท้าน้องหมาแมวตามเมาส์, การ์ดเอียง 3 มิติ, ข้อความพิมพ์อัตโนมัติ, แถบตัววิ่ง, แถบ progress รอยเท้าด้านบน และ Easter egg เมื่อกดโลโก้ 5 ครั้ง
- 🔍 **หน้าต่างรายละเอียดผลงาน (Project Modal)** + กรองตามหมวดหมู่
- 🧾 **พิมพ์ / บันทึกเป็น CV (PDF)** + **ปุ่มแชร์โปรไฟล์**
- 🌐 **สองภาษา (TH / EN)** — สลับภาษาไทย/อังกฤษได้ทันที พร้อมจำค่าที่เลือกไว้

### ระบบจัดการข้อมูลผู้ดูแล (Admin Studio) & การบันทึกถาวร
- 🔐 **เข้าสู่ระบบผ่าน GitHub Fine-grained PAT** (ยืนยันตัวตนเจ้าของ repository `somrakacer45511-ai/proflies` และสิทธิ์เขียนจริงผ่าน GitHub REST API)
- ✏️ **แผงแก้ไขข้อมูลครบทุกส่วนแบบ Live Preview** — ข้อมูลทั่วไป, ช่องทางติดต่อ, เกี่ยวกับ & สถิติ, ประสบการณ์, ทักษะ, ผลงาน, การศึกษา, ใบรับรอง
- 🖼️ **อัปโหลดรูปภาพตรงจากเครื่อง** — ปรับขนาดและลบข้อมูล EXIF/GPS อัตโนมัติก่อนบันทึกขึ้น GitHub (`assets/img/`)
- 🕒 **ประวัติการแก้ไข (Revisions) & กู้คืนเวอร์ชัน** — ดูประวัติ commit ของ `data/profile.json` และกู้คืนข้อมูลย้อนหลังได้
- 💾 **ส่งออก / นำเข้าไฟล์สำรอง (.json)**

## ระบบความปลอดภัย

1. **Strict Content Security Policy (CSP)** — บังคับ `script-src 'self'` และ `style-src 'self'` (ไม่มี inline script/style) จำกัดการเชื่อมต่อไปยัง `'self'` และ `https://api.github.com` เท่านั้น
2. **AES-256-GCM + PBKDF2-SHA256 Token Vault** — ไม่เก็บรหัส Token แบบข้อความธรรมดาใน `localStorage`; หากเลือกจำการเข้าสู่ระบบ Token จะถูกเข้ารหัสด้วย `PBKDF2` (310,000 รอบ) + `AES-256-GCM` ผูกกับรหัส PIN ส่วนตัว (หรือเลือกใช้แบบ Session ในหน่วยความจำอย่างเดียวก็ได้)
3. **Brute-force Protection** — หน่วงเวลาเมื่อใส่ PIN ผิดซ้ำ (30 วินาที / 2 นาที) และล้าง Vault อัตโนมัติเมื่อผิดครบ 8 ครั้ง
4. **Idle Auto-Lock & Owner Check** — ล็อกเซสชันอัตโนมัติเมื่อไม่ใช้งาน (ปรับได้ 5–60 นาที) และตรวจสิทธิ์เจ้าของ repo + เตือนเมื่อใช้ Classic Token ที่มีสิทธิ์กว้างเกินจำเป็น
5. **XSS & Metadata Protection** — ตรวจสอบ schema ของ JSON, sanitize URL และ strip ข้อมูล EXIF/GPS ออกจากรูปที่อัปโหลด

## ดูบนเครื่อง

```bash
python3 -m http.server 8000
# เปิด http://localhost:8000
```

## โครงสร้างไฟล์

```
index.html              โครงหน้าเว็บ + Strict CSP + Modals
data/profile.json       ฐานข้อมูลโปรไฟล์ (อัปเดตผ่าน GitHub API)
assets/css/style.css    ดีไซน์หลัก (cat/dog, light/dark, responsive, print CV)
assets/css/admin.css    ดีไซน์ระบบล็อกอิน & Admin Studio
assets/js/boot.js       ตั้งค่าธีม/ภาษาก่อนเรนเดอร์ (CSP-safe)
assets/js/data.js       ค่าเริ่มต้นสำรอง & ข้อความ UI สองภาษา
assets/js/security.js   Web Crypto Vault, Guard, Schema Validator, EXIF Strip
assets/js/github.js     GitHub REST API Client & Session Auto-Lock
assets/js/main.js       การแสดงผลหลัก, มัสคอต, เสียง และลูกเล่น
assets/js/admin.js      แผงล็อกอิน & Admin Studio Editor
assets/favicon.svg      ไอคอนรอยเท้า
```
