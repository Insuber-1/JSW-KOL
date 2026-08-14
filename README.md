# JSW KOL Platform - Login & Register

หน้า Login/Register สำหรับ JSW KOL Platform รองรับสองภาษา (ไทย/อังกฤษ)

## เทคโนโลยีที่ใช้

HTML, CSS, JavaScript (Vanilla) — ไม่มี dependency หรือ framework ใดๆ ทั้งสิ้น

## โครงสร้างไฟล์

```
├── index.html          หน้า Login
├── register.html       หน้า Register
├── css/style.css        สไตล์ทั้งหมด
├── js/
│   ├── language.js      สลับภาษา ไทย/อังกฤษ
│   ├── login.js          validate ฟอร์ม login
│   └── register.js       validate ฟอร์ม register
└── assets/creator.jpg
```

## วิธีติดตั้ง

ไม่ต้องติดตั้งอะไร แค่ clone หรือดาวน์โหลดโปรเจกต์มา:

```bash
git clone https://github.com/Insuber-1/ชื่อ-repo.git
cd ชื่อ-repo
```

## วิธีรัน

**วิธีที่ 1 — เปิดไฟล์ตรงๆ**

ดับเบิลคลิก `index.html` เปิดผ่าน browser ได้เลย

**วิธีที่ 2 — รันผ่าน local server (แนะนำ)**

เปิดตรงๆ บางฟีเจอร์อาจมีปัญหาเรื่อง path/CORS ถ้ามี Python:

```bash
python -m http.server 8000
```

หรือถ้ามี Node.js:

```bash
npx serve .
```

จากนั้นเข้า `http://localhost:8000`

## หมายเหตุ

- ฟอร์ม login/register เป็นแค่ validate ฝั่ง frontend ยังไม่ได้ต่อ backend จริง
- กด login แล้วจะขึ้น error "อีเมลหรือรหัสผ่านไม่ถูกต้อง" เสมอ (จำลองไว้รอต่อ API)
