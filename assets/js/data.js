/* =========================================================
   ✏️  แก้ไขข้อมูลโปรไฟล์ทั้งหมดได้ที่ไฟล์นี้ไฟล์เดียว
   Edit all profile content in this single file.

   - { th: "...", en: "..." } = สลับตามภาษา / ข้อความธรรมดา = เหมือนกันทั้งสองภาษา
   - ส่วนที่ไม่มีข้อมูล (ว่าง / [] ) จะถูกซ่อนอัตโนมัติ ทั้งในเมนูและหน้าเว็บ
   - ตอนนี้ใส่เฉพาะข้อมูลที่ยืนยันได้จริงเท่านั้น (ไม่แต่งข้อมูลเพิ่ม)
     ข้อมูลที่ยังไม่มี ให้เพิ่มตามตัวอย่างในคอมเมนต์ด้านล่างได้เลย
   ========================================================= */

window.PROFILE = {
  initials: "🐾",
  // TODO: ใส่ชื่อ-นามสกุลจริง เช่น { th: "ชื่อ นามสกุล", en: "Firstname Lastname" }
  name: "somrakacer45511-ai",
  role: { th: "ไอที @ สำนักงานสัตวแพทย์สาธารณสุข", en: "IT @ Veterinary Public Health Office" },
  tagline: {
    th: "คนไอทีที่ใจอยู่กับน้องหมาน้องแมว 🐶🐱",
    en: "An IT person whose heart belongs to dogs and cats 🐶🐱",
  },

  photo: "",   // เช่น "assets/img/profile.jpg"
  cvUrl: "",   // เช่น "assets/cv.pdf" (ถ้าว่าง ปุ่มดาวน์โหลด CV จะถูกซ่อน)
  available: true,

  // ข้อมูลในการ์ดด้านขวาของหน้าแรก (icon: building, heart, github, location, email, phone)
  facts: [
    {
      icon: "building",
      label: { th: "ที่ทำงาน", en: "Workplace" },
      value: { th: "สำนักงานสัตวแพทย์สาธารณสุข", en: "Veterinary Public Health Office" },
    },
    {
      icon: "heart",
      label: { th: "สิ่งที่รัก", en: "Loves" },
      value: { th: "ไอที · หมา · แมว", en: "IT · Dogs · Cats" },
    },
    {
      icon: "github",
      label: "GitHub",
      value: "@somrakacer45511-ai",
      url: "https://github.com/somrakacer45511-ai",
    },
  ],

  contact: {
    // email: "you@example.com",
    // phone: "0xx-xxx-xxxx",
    // location: { th: "...", en: "..." },
  },

  // type: github, linkedin, facebook, line, x, instagram, youtube, tiktok, website
  socials: [{ type: "github", url: "https://github.com/somrakacer45511-ai" }],

  // ตัวอย่าง: { value: "5+", label: { th: "ปีประสบการณ์", en: "Years of experience" } }
  stats: [],

  likes: [
    {
      emoji: "💻",
      title: { th: "ไอที", en: "IT" },
      text: { th: "ทำงานด้านไอทีที่สำนักงานสัตวแพทย์สาธารณสุข", en: "Working in IT at the Veterinary Public Health Office" },
    },
    {
      emoji: "🐶",
      title: { th: "หมา", en: "Dogs" },
      text: { th: "ซื่อสัตย์ ร่าเริง หางกระดิกทุกครั้งที่เจอ", en: "Loyal, cheerful, tail-wagging every time" },
    },
    {
      emoji: "🐱",
      title: { th: "แมว", en: "Cats" },
      text: { th: "ขี้อ้อน ขี้เล่น และชอบนั่งทับคีย์บอร์ด", en: "Cuddly, playful, loves sitting on keyboards" },
    },
  ],

  about: {
    th: [
      "สวัสดี! 👋 ฉันทำงานด้านไอทีที่สำนักงานสัตวแพทย์สาธารณสุข และเป็นคนรักหมารักแมว",
      "เว็บนี้เป็นพื้นที่เล็ก ๆ สำหรับแนะนำตัวและเก็บข้อมูลการทำงาน — กำลังเพิ่มเนื้อหาเรื่อย ๆ นะ 🐾",
    ],
    en: [
      "Hi there! 👋 I work in IT at the Veterinary Public Health Office, and I'm a big fan of dogs and cats.",
      "This site is a cozy little corner to introduce myself and keep my work info — more content coming soon 🐾",
    ],
  },

  /* ตัวอย่างการเพิ่มประสบการณ์:
     { period: { th: "2565 – 2567", en: "2022 – 2024" }, title: {...}, org: {...},
       points: { th: ["..."], en: ["..."] }, tags: ["..."] } */
  experience: [
    {
      current: true,
      title: { th: "งานด้านไอที", en: "IT" },
      org: { th: "สำนักงานสัตวแพทย์สาธารณสุข", en: "Veterinary Public Health Office" },
    },
  ],

  /* ตัวอย่างทักษะ: { group: {th:"..",en:".."}, items: [{ name: "Excel", level: 80 }, { name: "Network" }] } */
  skills: [],

  projects: [
    {
      emoji: "🐾",
      title: { th: "เว็บไซต์โปรไฟล์ (เว็บนี้เอง)", en: "Profile website (this site!)" },
      desc: {
        th: "เว็บแนะนำตัวและข้อมูลการทำงาน สองภาษา มีโหมดมืด/สว่าง และมีน้องหมาน้องแมวให้ลูบเล่น",
        en: "A bilingual profile site with light/dark mode and a dog & cat to pet.",
      },
      year: "2026",
      category: "Web",
      tags: ["HTML", "CSS", "JavaScript"],
      url: "https://somrakacer45511-ai.github.io/proflies/",
      repo: "https://github.com/somrakacer45511-ai/proflies",
    },
  ],

  education: [],
  certifications: [],
};

/* ---------- ข้อความบนหน้าเว็บ (UI strings) ---------- */
window.UI = {
  th: {
    skip: "ข้ามไปยังเนื้อหา",
    nav_about: "เกี่ยวกับ",
    nav_experience: "งานที่ทำ",
    nav_skills: "ทักษะ",
    nav_projects: "ผลงาน",
    nav_education: "การศึกษา",
    nav_contact: "ติดต่อ",
    hello: "สวัสดี! ฉันคือ 👋",
    rotator_prefix: "ชีวิตฉันมีแต่",
    rotator_words: ["ไอที 💻", "น้องหมา 🐶", "น้องแมว 🐱"],
    cta_contact: "ทักทายกัน",
    cta_cv: "ดาวน์โหลด CV",
    available: "ยินดีที่ได้รู้จัก",
    busy: "ไม่ว่างชั่วคราว",
    current: "ปัจจุบัน",
    all: "ทั้งหมด",
    view: "ดูเว็บ",
    code: "ซอร์สโค้ด",
    edu_title: "การศึกษา",
    cert_title: "ใบรับรองและหลักสูตร",
    contact_title: "มาทักทายกันนะ 🐾",
    contact_sub: "อยากคุยเรื่องไอที เรื่องหมาแมว หรือแค่ทักทาย ติดต่อได้เลย",
    contact_github: "ไปที่ GitHub",
    contact_email: "ส่งอีเมล",
    copy: "คัดลอกอีเมล",
    copied: "คัดลอกอีเมลแล้ว ✓",
    to_top: "กลับขึ้นด้านบน",
    made_with: "ทำด้วย 🐾 และความรัก",
    pets: "ลูบแล้ว {n} ครั้ง",
    pets_zero: "ลองลูบหัวน้องดูสิ ✋",
    sound: "เสียง",
    lines_cat: [
      "เมี๊ยว~ 🐱", "ขอปลาทูหน่อยนะ 🐟", "ลูบอีกสิ~ 💕", "แมวนั่งทับคีย์บอร์ดอยู่ อย่าเพิ่งส่งงาน!",
      "ระบบล่มเพราะแมวเดินผ่านสาย LAN ไหมนะ?", "พรืด~ พรืด~ (เสียงครางจ๊ะ)", "เดี๋ยวนอนบนจอมอนิเตอร์นะ",
    ],
    lines_dog: [
      "โฮ่ง! โฮ่ง! 🐶", "พาไปเดินเล่นหน่อยนะ 🦮", "เห็นบั๊กแล้ว! (เห่าใส่)", "หางกระดิกรัว ๆ เลย~ 💕",
      "ขอขนมหน่อย 🦴", "ฉันเฝ้าเซิร์ฟเวอร์ให้เอง!", "ลูบหัวอีกทีได้ไหม 🥹",
    ],
    milestones: { 10: "ใจดีจัง! ลูบครบ 10 ครั้งแล้ว 🥰", 50: "50 ครั้ง! น้องรักคุณไปแล้ว 💖", 100: "100 ครั้ง! คุณคือเพื่อนแท้ 🏆" },
    pet_to_dog: "สลับเป็นน้องหมา",
    pet_to_cat: "สลับเป็นน้องแมว",
    marquee: ["ไอที", "หมา", "แมว", "สำนักงานสัตวแพทย์สาธารณสุข", "น่ารักทุกวัน"],
  },
  en: {
    skip: "Skip to content",
    nav_about: "About",
    nav_experience: "Work",
    nav_skills: "Skills",
    nav_projects: "Projects",
    nav_education: "Education",
    nav_contact: "Contact",
    hello: "Hi! I'm 👋",
    rotator_prefix: "My life is all about",
    rotator_words: ["IT 💻", "dogs 🐶", "cats 🐱"],
    cta_contact: "Say hi",
    cta_cv: "Download CV",
    available: "Nice to meet you",
    busy: "Currently busy",
    current: "Current",
    all: "All",
    view: "Live",
    code: "Source",
    edu_title: "Education",
    cert_title: "Certifications",
    contact_title: "Come say hi 🐾",
    contact_sub: "Want to chat about IT, about dogs and cats, or just say hello? Reach out anytime.",
    contact_github: "Open GitHub",
    contact_email: "Send email",
    copy: "Copy email",
    copied: "Email copied ✓",
    to_top: "Back to top",
    made_with: "Made with 🐾 and love",
    pets: "Petted {n} times",
    pets_zero: "Try petting me ✋",
    sound: "Sound",
    lines_cat: [
      "Meow~ 🐱", "Tuna, please? 🐟", "Pet me more~ 💕", "I'm sitting on the keyboard. Don't hit send!",
      "Was the outage because a cat walked over the LAN cable?", "Purr~ purr~", "Going to nap on the monitor now.",
    ],
    lines_dog: [
      "Woof! Woof! 🐶", "Take me for a walk? 🦮", "Found a bug! (barks at it)", "Tail wagging like crazy~ 💕",
      "Treat, please? 🦴", "I'll guard the server!", "Pet my head again? 🥹",
    ],
    milestones: { 10: "So kind! 10 pets already 🥰", 50: "50 pets! I love you now 💖", 100: "100 pets! You're a true friend 🏆" },
    pet_to_dog: "Switch to the dog",
    pet_to_cat: "Switch to the cat",
    marquee: ["IT", "Dogs", "Cats", "Veterinary Public Health Office", "Cute every day"],
  },
};
