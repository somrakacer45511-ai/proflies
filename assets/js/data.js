/* =========================================================
   ✏️  แก้ไขข้อมูลโปรไฟล์ทั้งหมดได้ที่ไฟล์นี้ไฟล์เดียว
   Edit all profile content in this single file.

   - ข้อความที่มี { th: "...", en: "..." } จะสลับตามภาษาที่เลือก
   - ถ้าใส่เป็นข้อความธรรมดา (string) จะแสดงเหมือนกันทั้งสองภาษา
   - ลบรายการใดออก ส่วนนั้นจะถูกซ่อนอัตโนมัติ (เช่น ไม่มี certifications)

   ⚠️ ข้อมูลด้านล่างเป็น "ตัวอย่าง" — กรุณาแทนที่ด้วยข้อมูลจริง
   ========================================================= */

window.PROFILE = {
  initials: "SR",
  name: { th: "สมรักษ์ ใจดี", en: "Somrak Jaidee" },
  role: { th: "นักพัฒนาซอฟต์แวร์ Full-stack", en: "Full-stack Software Developer" },
  tagline: {
    th: "สร้างเว็บและระบบที่ใช้งานง่าย เร็ว และดูแลต่อได้ ด้วยประสบการณ์ทำงานจริงกว่า 5 ปี",
    en: "Building web products and systems that are simple, fast and maintainable — 5+ years of hands-on experience.",
  },

  // รูปโปรไฟล์ (ไม่บังคับ) เช่น "assets/img/profile.jpg" — ถ้าเว้นว่างจะแสดงอักษรย่อ
  photo: "",
  // ลิงก์ไฟล์ CV (PDF) — ถ้าเว้นว่าง ปุ่มจะสั่ง "พิมพ์/บันทึกเป็น PDF" จากหน้านี้แทน
  cvUrl: "",
  // true = พร้อมรับงาน, false = ไม่ว่าง
  available: true,

  contact: {
    email: "somrak@example.com",
    phone: "081-234-5678",
    location: { th: "กรุงเทพมหานคร, ประเทศไทย", en: "Bangkok, Thailand" },
  },

  // type ที่รองรับ: github, linkedin, facebook, line, x, instagram, youtube, tiktok, website
  socials: [
    { type: "github", url: "https://github.com/somrakacer45511-ai" },
    { type: "linkedin", url: "https://www.linkedin.com/" },
    { type: "facebook", url: "https://www.facebook.com/" },
    { type: "line", url: "https://line.me/" },
  ],

  stats: [
    { value: "5+", label: { th: "ปีประสบการณ์", en: "Years of experience" } },
    { value: "30+", label: { th: "โปรเจกต์ที่ส่งมอบ", en: "Projects delivered" } },
    { value: "12", label: { th: "ลูกค้าและองค์กร", en: "Clients & companies" } },
    { value: "98%", label: { th: "ความพึงพอใจลูกค้า", en: "Client satisfaction" } },
  ],

  about: {
    th: [
      "ผมชอบเปลี่ยนปัญหาที่ซับซ้อนให้กลายเป็นเครื่องมือที่ใช้งานง่าย และให้ความสำคัญกับคุณภาพของงานตั้งแต่บรรทัดแรก",
      "มีประสบการณ์ออกแบบและพัฒนาเว็บแอปพลิเคชันตั้งแต่ฝั่งหน้าบ้านจนถึงระบบหลังบ้าน ทำงานร่วมกับทีมออกแบบ ทีมธุรกิจ และลูกค้าโดยตรง",
      "ถนัดการวางโครงสร้างระบบให้ขยายต่อได้ เขียนโค้ดที่อ่านง่าย มีการทดสอบ และส่งมอบงานตรงเวลา พร้อมเรียนรู้เทคโนโลยีใหม่อยู่เสมอ",
    ],
    en: [
      "I enjoy turning complex problems into tools that feel effortless, and I care about quality from the very first line.",
      "I design and build web applications end-to-end — from the interface to the backend — working closely with designers, business teams and clients.",
      "I focus on scalable architecture, readable and tested code, and on-time delivery, while continuously learning new technologies.",
    ],
  },

  experience: [
    {
      period: { th: "2565 – ปัจจุบัน", en: "2022 – Present" },
      current: true,
      title: { th: "Senior Full-stack Developer", en: "Senior Full-stack Developer" },
      org: { th: "บริษัท ตัวอย่าง เทคโนโลยี จำกัด", en: "Example Technology Co., Ltd." },
      points: {
        th: [
          "นำทีม 4 คนพัฒนาระบบจัดการคำสั่งซื้อที่รองรับผู้ใช้กว่า 50,000 คนต่อเดือน",
          "ลดเวลาโหลดหน้าเว็บลง 60% ด้วยการปรับโครงสร้าง Frontend และระบบแคช",
          "วางมาตรฐาน Code Review และ CI/CD ให้ทั้งทีม",
        ],
        en: [
          "Led a team of 4 building an order-management platform serving 50,000+ monthly users",
          "Cut page load times by 60% through frontend restructuring and caching",
          "Established code-review and CI/CD standards for the team",
        ],
      },
      tags: ["React", "Node.js", "PostgreSQL", "AWS"],
    },
    {
      period: { th: "2563 – 2565", en: "2020 – 2022" },
      title: { th: "Web Developer", en: "Web Developer" },
      org: { th: "บริษัท ดิจิทัล เอเจนซี่ จำกัด", en: "Digital Agency Co., Ltd." },
      points: {
        th: [
          "พัฒนาเว็บไซต์และระบบหลังบ้านให้ลูกค้ากว่า 20 ราย",
          "เชื่อมต่อระบบชำระเงินและ API ภายนอก",
        ],
        en: [
          "Built websites and admin systems for 20+ clients",
          "Integrated payment gateways and third-party APIs",
        ],
      },
      tags: ["Vue", "Laravel", "MySQL"],
    },
    {
      period: { th: "2562 – 2563", en: "2019 – 2020" },
      title: { th: "นักศึกษาฝึกงาน ฝ่ายพัฒนาซอฟต์แวร์", en: "Software Developer Intern" },
      org: { th: "บริษัท สตาร์ทอัพ จำกัด", en: "Startup Co., Ltd." },
      points: {
        th: ["พัฒนาฟีเจอร์แอปพลิเคชันมือถือและเขียนชุดทดสอบอัตโนมัติ"],
        en: ["Built mobile app features and automated test suites"],
      },
      tags: ["Flutter", "Firebase"],
    },
  ],

  // ใช้ level (0–100) เพื่อแสดงแถบระดับ หรือไม่ใส่ level เพื่อแสดงเป็นป้ายคำ
  skills: [
    {
      group: { th: "Frontend", en: "Frontend" },
      items: [
        { name: "JavaScript / TypeScript", level: 92 },
        { name: "React / Next.js", level: 88 },
        { name: "HTML / CSS", level: 95 },
      ],
    },
    {
      group: { th: "Backend & Data", en: "Backend & Data" },
      items: [
        { name: "Node.js", level: 85 },
        { name: "PostgreSQL / MySQL", level: 80 },
        { name: "REST / GraphQL", level: 82 },
      ],
    },
    {
      group: { th: "เครื่องมือและทักษะอื่น", en: "Tools & Soft skills" },
      items: [
        { name: "Git" }, { name: "Docker" }, { name: "Figma" }, { name: "CI/CD" },
        { name: { th: "การสื่อสาร", en: "Communication" } },
        { name: { th: "ภาวะผู้นำ", en: "Leadership" } },
        { name: { th: "แก้ปัญหา", en: "Problem solving" } },
      ],
    },
  ],

  // category ใช้สำหรับปุ่มกรองผลงาน, image (ไม่บังคับ) เช่น "assets/img/project-1.jpg"
  projects: [
    {
      title: { th: "ระบบจองคิวออนไลน์", en: "Online Booking System" },
      desc: {
        th: "แพลตฟอร์มจองคิวสำหรับคลินิก พร้อมแจ้งเตือนผ่าน LINE และแดชบอร์ดสำหรับพนักงาน",
        en: "Appointment platform for clinics with LINE notifications and a staff dashboard.",
      },
      year: "2024",
      category: "Web App",
      tags: ["Next.js", "Prisma", "LINE API"],
      url: "",
      repo: "",
    },
    {
      title: { th: "ร้านค้าออนไลน์", en: "E-commerce Store" },
      desc: {
        th: "เว็บไซต์ขายสินค้าครบวงจร ตะกร้าสินค้า ชำระเงิน และระบบจัดการสต็อก",
        en: "Full e-commerce site with cart, checkout and inventory management.",
      },
      year: "2023",
      category: "E-commerce",
      tags: ["Vue", "Laravel", "Stripe"],
      url: "",
      repo: "",
    },
    {
      title: { th: "แอปบันทึกรายรับรายจ่าย", en: "Expense Tracker App" },
      desc: {
        th: "แอปมือถือบันทึกรายรับรายจ่าย พร้อมกราฟสรุปรายเดือน",
        en: "Mobile app for tracking income and expenses with monthly charts.",
      },
      year: "2022",
      category: "Mobile",
      tags: ["Flutter", "Firebase"],
      url: "",
      repo: "",
    },
  ],

  education: [
    {
      period: { th: "2558 – 2562", en: "2015 – 2019" },
      degree: { th: "วิทยาศาสตรบัณฑิต สาขาวิทยาการคอมพิวเตอร์", en: "B.Sc. in Computer Science" },
      school: { th: "มหาวิทยาลัยตัวอย่าง", en: "Example University" },
    },
  ],

  certifications: [
    { period: { th: "2567", en: "2024" }, degree: "AWS Certified Developer – Associate", school: "Amazon Web Services" },
    { period: { th: "2566", en: "2023" }, degree: "Professional Scrum Master I", school: "Scrum.org" },
  ],
};

/* ---------- ข้อความบนหน้าเว็บ (UI strings) ---------- */
window.UI = {
  th: {
    skip: "ข้ามไปยังเนื้อหา",
    nav_about: "เกี่ยวกับ",
    nav_experience: "ประสบการณ์",
    nav_skills: "ทักษะ",
    nav_projects: "ผลงาน",
    nav_education: "การศึกษา",
    nav_contact: "ติดต่อ",
    cta_contact: "ติดต่อฉัน",
    cta_cv: "ดาวน์โหลด CV",
    available: "พร้อมรับงานใหม่",
    busy: "ไม่ว่างรับงานชั่วคราว",
    fact_location: "ที่อยู่",
    fact_email: "อีเมล",
    fact_phone: "โทรศัพท์",
    current: "ปัจจุบัน",
    all: "ทั้งหมด",
    view: "ดูผลงาน",
    code: "ซอร์สโค้ด",
    edu_title: "การศึกษา",
    cert_title: "ใบรับรองและหลักสูตร",
    contact_title: "มาร่วมงานกันเถอะ",
    contact_sub: "สนใจร่วมงาน มีโปรเจกต์ หรืออยากพูดคุย ติดต่อได้ทุกช่องทาง ยินดีตอบกลับภายใน 24 ชั่วโมง",
    copy: "คัดลอกอีเมล",
    copied: "คัดลอกอีเมลแล้ว ✓",
    to_top: "กลับขึ้นด้านบน",
  },
  en: {
    skip: "Skip to content",
    nav_about: "About",
    nav_experience: "Experience",
    nav_skills: "Skills",
    nav_projects: "Projects",
    nav_education: "Education",
    nav_contact: "Contact",
    cta_contact: "Get in touch",
    cta_cv: "Download CV",
    available: "Open to new work",
    busy: "Currently unavailable",
    fact_location: "Location",
    fact_email: "Email",
    fact_phone: "Phone",
    current: "Current",
    all: "All",
    view: "Live",
    code: "Source",
    edu_title: "Education",
    cert_title: "Certifications",
    contact_title: "Let's work together",
    contact_sub: "Have a role, a project, or just want to chat? Reach out on any channel — I usually reply within 24 hours.",
    copy: "Copy email",
    copied: "Email copied ✓",
    to_top: "Back to top",
  },
};
