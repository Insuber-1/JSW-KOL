const nodemailer = require("nodemailer");

// บัญชี Gmail ของ "แพลตฟอร์ม" ที่ใช้เป็นผู้ส่งอีเมล (ต้องเปิด 2-Step Verification
// แล้วสร้าง App Password มาใส่ใน .env — ห้ามใช้รหัสผ่าน Gmail ปกติ)
// อ่านวิธีสร้าง App Password: https://myaccount.google.com/apppasswords
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

let verified = false;
async function ensureTransporter() {
  if (verified) return true;
  try {
    await transporter.verify();
    verified = true;
    return true;
  } catch (err) {
    console.error("[mailer] SMTP connection failed:", err.message);
    return false;
  }
}

async function sendVerificationEmail(toEmail, firstName, code) {
  const ok = await ensureTransporter();
  if (!ok) {
    throw new Error("SMTP_NOT_CONFIGURED");
  }

  await transporter.sendMail({
    from: `"JSW KOL Platform" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: `รหัสยืนยันของคุณ: ${code} - JSW KOL Platform`,
    text:
      `สวัสดีคุณ ${firstName},\n\n` +
      `รหัสยืนยันอีเมลของคุณคือ: ${code}\n` +
      `รหัสนี้จะหมดอายุใน 10 นาที\n\n` +
      `หากคุณไม่ได้เป็นผู้ทำรายการสมัครสมาชิกนี้ กรุณาเพิกเฉยต่ออีเมลนี้\n\n` +
      `JSW KOL Platform`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #1f2933;">
        <h2 style="color: #6c3ce9;">JSW KOL Platform</h2>
        <p>สวัสดีคุณ ${escapeHtml(firstName)},</p>
        <p>กรุณาใช้รหัสด้านล่างเพื่อยืนยันอีเมลของคุณ:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; background: #f4f1fc; color: #6c3ce9; padding: 16px 24px; text-align: center; border-radius: 8px; margin: 16px 0;">
          ${escapeHtml(code)}
        </div>
        <p style="color: #6b7280; font-size: 14px;">รหัสนี้จะหมดอายุใน 10 นาที หากคุณไม่ได้เป็นผู้ทำรายการนี้ กรุณาเพิกเฉยต่ออีเมลฉบับนี้</p>
      </div>
    `,
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

module.exports = { sendVerificationEmail, ensureTransporter };
