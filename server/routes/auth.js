const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function setAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function publicUser(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    username: row.username,
    email: row.email,
    emailVerified: true,
  };
}

// สมัครสมาชิก
router.post("/register", async (req, res) => {
  try {
    const firstName = String(req.body.firstName || "").trim();
    const lastName = String(req.body.lastName || "").trim();
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const confirmPassword = String(req.body.confirmPassword || "");

    const fieldErrors = {};

    if (!firstName) fieldErrors.firstName = { code: "REQUIRED_FIRST_NAME", message: "กรุณากรอกชื่อ" };
    if (!lastName) fieldErrors.lastName = { code: "REQUIRED_LAST_NAME", message: "กรุณากรอกนามสกุล" };
    if (!username) fieldErrors.username = { code: "REQUIRED_USERNAME", message: "กรุณากรอก Username" };
    else if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
      fieldErrors.username = { code: "INVALID_USERNAME_FORMAT", message: "Username ต้องมี 3-32 ตัวอักษร (a-z, 0-9, _ . -)" };
    }

    if (!email) fieldErrors.email = { code: "REQUIRED_EMAIL", message: "กรุณากรอก Email" };
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = { code: "INVALID_EMAIL_FORMAT", message: "รูปแบบ Email ไม่ถูกต้อง" };
    }

    if (!password) fieldErrors.password = { code: "REQUIRED_PASSWORD", message: "กรุณากรอกรหัสผ่าน" };
    else if (password.length < 8) fieldErrors.password = { code: "PASSWORD_TOO_SHORT", message: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };

    if (!confirmPassword) fieldErrors.confirmPassword = { code: "REQUIRED_CONFIRM_PASSWORD", message: "กรุณายืนยันรหัสผ่าน" };
    else if (password !== confirmPassword) fieldErrors.confirmPassword = { code: "PASSWORD_MISMATCH", message: "รหัสผ่านไม่ตรงกัน" };

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({ success: false, fieldErrors });
    }

    if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
      return res.status(409).json({
        success: false,
        fieldErrors: { email: { code: "EMAIL_TAKEN", message: "อีเมลนี้ถูกใช้งานแล้ว" } },
      });
    }

    if (db.prepare("SELECT id FROM users WHERE username = ?").get(username)) {
      return res.status(409).json({
        success: false,
        fieldErrors: { username: { code: "USERNAME_TAKEN", message: "Username นี้ถูกใช้งานแล้ว" } },
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // สมัครสำเร็จทันที ไม่ต้องส่ง OTP / ไม่ต้องใช้ SMTP
    const insert = db.prepare(`
      INSERT INTO users
        (first_name, last_name, username, email, password_hash, email_verified)
      VALUES (?, ?, ?, ?, ?, 1)
    `);

    const info = insert.run(firstName, lastName, username, email, passwordHash);

    return res.status(201).json({
      success: true,
      message: "สมัครสมาชิกสำเร็จ สามารถเข้าสู่ระบบได้ทันที",
      email,
      userId: Number(info.lastInsertRowid),
    });
  } catch (err) {
    console.error("[register] error:", err);
    return res.status(500).json({
      success: false,
      code: "SERVER_ERROR",
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
    });
  }
});

// รองรับ API เดิม แต่ไม่ต้องทำอะไร เพราะไม่มีการยืนยันอีเมลแล้ว
router.post("/verify-email", (req, res) => {
  res.json({ success: true, message: "ระบบปิดการยืนยันอีเมลแล้ว" });
});

router.post("/resend-code", (req, res) => {
  res.json({ success: true, message: "ระบบปิดการส่งรหัสยืนยันแล้ว" });
});

// เข้าสู่ระบบ
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  const genericError = { success: false, code: "INVALID_CREDENTIALS", message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };

  if (!email || !password) return res.status(400).json(genericError);

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user) return res.status(401).json(genericError);

  const passwordOk = await bcrypt.compare(password, user.password_hash);
  if (!passwordOk) return res.status(401).json(genericError);

  // บัญชีเดิมจากเวอร์ชัน OTP ก็ให้เข้าได้เช่นกัน
  if (!user.email_verified) {
    db.prepare(`
      UPDATE users
      SET email_verified = 1,
          verification_code = NULL,
          verification_expires_at = NULL,
          verification_attempts = 0,
          last_code_sent_at = NULL
      WHERE id = ?
    `).run(user.id);
    user.email_verified = 1;
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return res.json({
    success: true,
    message: "เข้าสู่ระบบสำเร็จ",
    user: publicUser(user)
  });
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "ไม่พบผู้ใช้" });
  res.json({ success: true, user: publicUser(user) });
});

module.exports = router;
