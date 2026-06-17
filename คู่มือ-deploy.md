# 📋 คู่มือ Deploy Apex Fitness Booking ขึ้น Vercel
## ไม่ต้องรู้ coding — ทำตามขั้นตอนได้เลย

---

## สิ่งที่ต้องมีก่อน
- คอมพิวเตอร์ (Windows หรือ Mac)
- อินเทอร์เน็ต
- Email address สำหรับสมัครบัญชี

---

## ขั้นตอนที่ 1: สมัคร GitHub (คลังเก็บโค้ด)

1. เปิดเบราว์เซอร์ ไปที่ **github.com**
2. คลิก **"Sign up"** (มุมบนขวา)
3. กรอก **Email** → **Password** → **Username** (ชื่อภาษาอังกฤษ เช่น apexfitness)
4. ยืนยัน email ที่กล่องจดหมาย
5. Login เข้าสู่ GitHub

---

## ขั้นตอนที่ 2: สร้าง Repository (โฟลเดอร์โปรเจค)

1. Login แล้ว คลิกปุ่ม **"+"** มุมบนขวา → เลือก **"New repository"**
2. ตั้งชื่อ: `apex-booking`
3. เลือก **"Public"**
4. ✅ ติ๊ก **"Add a README file"**
5. คลิก **"Create repository"** (สีเขียว)

---

## ขั้นตอนที่ 3: อัพโหลดไฟล์โปรเจค

1. ใน repository ที่สร้าง คลิก **"uploading an existing file"**
   (หรือคลิก "Add file" → "Upload files")

2. **แตกไฟล์ zip** ที่ได้รับออกมาก่อน จะได้โฟลเดอร์ชื่อ `apex-booking`

3. **Drag & drop ไฟล์และโฟลเดอร์** ทั้งหมดใน `apex-booking` ลงในหน้า GitHub
   (ต้องอัพโหลดทั้ง `src/`, `package.json`, `vite.config.js`, `index.html`)

   ⚠️ สำคัญ: ต้องอัพโหลด **โฟลเดอร์ src** พร้อมไฟล์ข้างใน ไม่ใช่แค่ไฟล์ใน src

4. เลื่อนลงมาด้านล่าง คลิก **"Commit changes"** (สีเขียว)

5. รอสักครู่จนอัพโหลดเสร็จ

---

## ขั้นตอนที่ 4: Deploy ขึ้น Vercel

1. เปิดแท็บใหม่ ไปที่ **vercel.com**
2. คลิก **"Sign Up"**
3. เลือก **"Continue with GitHub"** → อนุญาต (Authorize)
4. Vercel จะถาม "What are you building?" → เลือก **Personal**
5. คลิก **"Add New..."** → เลือก **"Project"**
6. จะเห็น repository `apex-booking` → คลิก **"Import"**
7. ตรวจสอบว่า Framework Preset เป็น **"Vite"** ✓
8. คลิก **"Deploy"** (สีดำ)
9. รอ **1–2 นาที** ระบบ build อัตโนมัติ

10. ✅ เสร็จแล้ว! จะได้ URL เช่น:
    `https://apex-booking-xxx.vercel.app`

---

## ขั้นตอนที่ 5: ทดสอบระบบ

เปิด URL ที่ได้ ทดลอง login:

| ประเภท | ชื่อ/เบอร์ | รหัส |
|--------|-----------|------|
| สมาชิก | 0812345678 | PIN: 1234 |
| Admin  | admin      | apex2024  |

---

## ขั้นตอนที่ 6: ฝังใน Wix

1. เปิด **Wix Editor** ของ apexfitness
2. คลิก **"Add Elements"** (ซ้ายมือ)
3. เลือก **"Embed & Social"** → **"HTML iFrame"**
4. ลาก Element ไปวางในหน้าที่ต้องการ
5. คลิก **"Enter Code"** แล้วใส่:

```html
<iframe
  src="https://apex-booking-xxx.vercel.app"
  width="100%"
  height="750"
  frameborder="0"
  style="border-radius:16px;">
</iframe>
```

   ⚠️ เปลี่ยน URL เป็น URL จริงที่ได้จาก Vercel

6. คลิก **"Apply"** → **"Publish"**

---

## ✅ เสร็จสมบูรณ์!

ระบบจอง Apex Fitness ออนไลน์แล้ว

---

## ⚠️ หมายเหตุสำคัญ

ระบบที่ deploy ขึ้นไปตอนนี้ยังเป็น **Demo Version**
- ข้อมูลจะ reset ทุกครั้งที่ reload
- สมาชิกมีแค่ 5 คนที่ hardcode ไว้

**สำหรับใช้งานจริง** ต้องเพิ่ม:
- Google Sheets เป็น database (เก็บข้อมูลถาวร)
- ระบบเพิ่ม/จัดการสมาชิก
- LINE Notify แจ้งเตือนจริง

ส่วนนี้ต้องการ developer ช่วย ใช้เวลาประมาณ 2–3 วันทำงาน

---

## 🆘 ถ้าติดปัญหา

ถ่ายรูปหน้าจอที่ติดปัญหา แล้วส่งมาที่ Claude เพื่อแก้ไขได้เลย
