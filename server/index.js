require("dotenv").config();

const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

if (!process.env.JWT_SECRET) {
  console.error("[FATAL] ไม่พบ JWT_SECRET ใน .env — กรุณาคัดลอก .env.example เป็น .env แล้วกำหนดค่า");
  process.exit(1);
}

const authRoutes = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT_DIR = path.join(__dirname, "..");

app.set("trust proxy", 1);

// contentSecurityPolicy ปิดไว้เพราะหน้าเว็บเดิมใช้ onclick="" (inline event handler)
// ยังคงได้ประโยชน์ด้านความปลอดภัยอื่นๆ จาก helmet (X-Content-Type-Options, X-Frame-Options ฯลฯ)
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(cookieParser());

// จำกัดจำนวนครั้งของ endpoint ที่มีความเสี่ยงถูกยิงสแปม/บรูทฟอร์ซ
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: "RATE_LIMITED", message: "มีการเรียกใช้งานถี่เกินไป กรุณาลองใหม่ภายหลัง" },
});
app.use("/api/register", authLimiter);
app.use("/api/login", authLimiter);

app.use("/api", authRoutes);

// เสิร์ฟไฟล์หน้าเว็บ (html/css/js/assets) จาก root ของโปรเจกต์
app.use(express.static(ROOT_DIR, { index: "index.html", extensions: ["html"] }));

app.use((req, res) => {
  res.status(404).json({ success: false, message: "ไม่พบหน้าที่ต้องการ" });
});

app.listen(PORT, () => {
  console.log(`JSW KOL Platform server running on http://localhost:${PORT}`);
});
