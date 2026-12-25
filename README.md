# Anatomy Adventure: Challenge League

เกม 2D Platformer + ควิซชีววิทยา ม.4 เรื่องกายวิภาคศาสตร์ (4 ด่าน / 20 คำถาม) พร้อมระบบบันทึกคะแนนลง Google Sheets และตารางอันดับ

## โครงสร้างไฟล์
- `index.html` — หน้าหลักของเกม
- `css/styles.css` — สไตล์และการจัดวางหน้าจอ
- `js/config.js` — ตั้งค่าลิงก์ Google Apps Script Web App และ Google Sheet
- `js/data.js` — คลังคำถาม 20 ข้อ, ด่านทั้ง 4 ด่าน, ตัวละคร
- `js/storage.js` — บันทึกและดึงคะแนน (Google Sheets + LocalStorage)
- `js/audio.js` — เสียงเอฟเฟกต์ Web Audio API
- `js/game.js` — เกมเอนจิน ฟิสิกส์ แอนิเมชัน และระบบควิซ
- `google-apps-script/Code.gs` — สคริปต์สำหรับเชื่อมต่อ Google Sheets

## เชื่อมต่อ Google Sheets เก็บคะแนนออนไลน์
Google Sheet ของโปรเจกต์นี้:
https://docs.google.com/spreadsheets/d/1oAty-9LEQlvARrvENZiWPfxRLde5Dn6UpRep3jy3Iho/edit

1. เปิด Google Sheet ด้านบน แล้วไปที่เมนู **ส่วนขยาย (Extensions) → Apps Script**
2. นำโค้ดจากไฟล์ `google-apps-script/Code.gs` ไปวางแทนโค้ดเดิม แล้วกด **บันทึก**
3. กด **ทำให้ใช้งานได้ (Deploy) → การทำให้ใช้งานได้รายการใหม่ (New deployment)**
4. เลือกประเภท **เว็บแอป (Web app)** → ดำเนินการในฐานะ **ฉัน (Me)** → ผู้ที่มีสิทธิ์เข้าถึง **ทุกคน (Anyone)** → กด **Deploy**
5. คัดลอก **Web app URL** มาใส่ในไฟล์ `js/config.js` ที่ค่า `GOOGLE_SCRIPT_URL` แล้ว push ขึ้น GitHub
