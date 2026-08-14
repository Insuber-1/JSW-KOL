# JSW KOL Platform

ระบบ Login / Register / Dashboard สำหรับ JSW KOL Platform รองรับภาษาไทย-อังกฤษ มี backend + database จริง ไม่ใช่แค่หน้าฟอร์มเฉยๆ

## ใช้อะไรบ้าง

- **Frontend** — HTML/CSS/JS ธรรมดา ไม่มี framework
- **Backend** — Node.js + Express
- **Database** — SQLite (ไฟล์เดียว ไม่ต้องติดตั้งอะไรเพิ่ม) ผ่าน `better-sqlite3`
- **Auth** — hash รหัสผ่านด้วย bcrypt, session เป็น JWT เก็บใน httpOnly cookie

สมัครสมาชิกแล้วเข้าสู่ระบบได้ทันที ไม่มีขั้นตอนยืนยันอีเมล (โค้ดส่วน OTP/Nodemailer ใน `server/mailer.js` ยังอยู่ในโปรเจกต์เผื่อเอากลับมาใช้ทีหลัง แต่ตอนนี้ไม่ได้ถูกเรียกใช้งาน)

## เริ่มใช้งาน

```bash
npm install
cp .env.example .env
```

เปิด `.env` แล้วตั้งค่า `JWT_SECRET` เป็นสตริงสุ่มยาวๆ (จะ generate ก็ได้ด้วยคำสั่งนี้):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

จากนั้นรัน:

```bash
npm start
```

เปิด `http://localhost:3000` — หน้าเว็บกับ API รันจาก server เดียวกัน พอร์ตเดียวกัน ไม่มีปัญหา CORS

รันแบบ dev (auto-restart เวลาแก้โค้ด):

```bash
npm run dev
```

## รันผ่าน Docker แทน

```bash
cp .env.example .env   # ตั้งค่า JWT_SECRET ก่อนตามด้านบน
docker compose up -d --build
```

ข้อมูล SQLite จะถูกเก็บไว้ที่โฟลเดอร์ `./data` บนเครื่อง host ลบ container แล้วข้อมูลไม่หาย

## โครงสร้างไฟล์

```
├── index.html                 หน้า Login
├── register.html              หน้า Register
├── dashboard.html             หน้าหลังล็อกอิน
├── css/style.css
├── js/
│   ├── language.js            สลับภาษา ไทย/อังกฤษ
│   ├── login.js                 เรียก POST /api/login
│   ├── register.js               เรียก POST /api/register
│   └── dashboard.js               เรียก GET /api/me, POST /api/logout
├── server/
│   ├── index.js                Express app หลัก
│   ├── db.js                    เปิด SQLite + สร้างตาราง users
│   ├── mailer.js                 ส่งอีเมล OTP (เตรียมไว้ ยังไม่ได้ใช้งานจริง)
│   ├── middleware/auth.js         ตรวจ JWT cookie
│   └── routes/auth.js             endpoint ทั้งหมด
├── data/                       ไฟล์ SQLite จะถูกสร้างที่นี่ (ไม่ commit ขึ้น git)
├── .env.example
├── Dockerfile
└── docker-compose.yml
```

## API

| Method | Path | ทำอะไร |
|---|---|---|
| POST | `/api/register` | สมัครสมาชิก เข้าระบบได้ทันที |
| POST | `/api/login` | เข้าสู่ระบบ |
| POST | `/api/logout` | ออกจากระบบ |
| GET | `/api/me` | ข้อมูลผู้ใช้ปัจจุบัน (ต้อง login แล้ว) |
| POST | `/api/verify-email`, `/api/resend-code` | เหลือไว้เผื่อ frontend เก่าเรียกอยู่ ปัจจุบันไม่ทำอะไร (no-op) |

## Database

ตาราง `users` ใน `data/database.sqlite`:

| column | คืออะไร |
|---|---|
| id | รหัสผู้ใช้ |
| first_name, last_name | ชื่อ-นามสกุล |
| username | ชื่อผู้ใช้ (unique) |
| email | อีเมล (unique) |
| password_hash | รหัสผ่านที่ hash แล้ว ไม่เก็บ plain text |
| email_verified | ตอนนี้ตั้งเป็น 1 เสมอตอนสมัคร (ไม่มี OTP flow แล้ว) |
| created_at | วันที่สมัคร |

(คอลัมน์ `verification_code`, `verification_expires_at` ฯลฯ ยังอยู่ในตาราง เผื่อเปิด OTP กลับมาใช้ทีหลัง แต่ตอนนี้ไม่ได้ใช้)

## เรื่องความปลอดภัยที่ทำไว้แล้ว

- รหัสผ่าน hash ด้วย bcrypt (12 rounds)
- query ฐานข้อมูลทุกจุดใช้ prepared statement กัน SQL injection
- `/api/register` กับ `/api/login` มี rate limit (20 ครั้ง/15 นาที ต่อ IP)
- session เป็น JWT ใน httpOnly cookie เข้าถึงจาก JS ฝั่ง client ไม่ได้
- อย่า commit `.env` หรือ `data/*.sqlite` ขึ้น git (กันไว้ใน `.gitignore` แล้ว)

ข้อควรรู้: CSP ของ `helmet` ปิดไว้อยู่ เพราะหน้าเว็บยังใช้ `onclick=""` แบบ inline อยู่บ้าง ถ้าจะเปิด CSP กลับมาต้องย้ายไปใช้ `addEventListener` ทั้งหมดก่อน
