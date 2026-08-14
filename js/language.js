let currentLanguage = localStorage.getItem("language") || "th";

// ข้อความ error ที่ server ส่ง code กลับมา (server เก็บเป็นไทยอย่างเดียว ฝั่ง client ค่อยแปลตามภาษาที่เลือก)
const ERROR_MESSAGES = {
    INVALID_CREDENTIALS: { th: "อีเมลหรือรหัสผ่านไม่ถูกต้อง", en: "Email or password is incorrect." },
    EMAIL_NOT_VERIFIED: { th: "กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ", en: "Please verify your email before logging in." },
    RATE_LIMITED: { th: "มีการเรียกใช้งานถี่เกินไป กรุณาลองใหม่ภายหลัง", en: "Too many attempts. Please try again later." },
    SERVER_ERROR: { th: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์", en: "Something went wrong on our end. Please try again." },
    REQUIRED_FIRST_NAME: { th: "กรุณากรอกชื่อ", en: "Please enter your first name." },
    REQUIRED_LAST_NAME: { th: "กรุณากรอกนามสกุล", en: "Please enter your last name." },
    REQUIRED_USERNAME: { th: "กรุณากรอก Username", en: "Please enter a username." },
    INVALID_USERNAME_FORMAT: { th: "Username ต้องมี 3-32 ตัวอักษร (a-z, 0-9, _ . -)", en: "Username must be 3-32 characters (a-z, 0-9, _ . -)." },
    USERNAME_TAKEN: { th: "Username นี้ถูกใช้งานแล้ว", en: "This username is already taken." },
    REQUIRED_EMAIL: { th: "กรุณากรอก Email", en: "Please enter your email." },
    INVALID_EMAIL_FORMAT: { th: "รูปแบบ Email ไม่ถูกต้อง", en: "Invalid email format." },
    EMAIL_TAKEN: { th: "อีเมลนี้ถูกใช้งานแล้ว", en: "This email is already registered." },
    REQUIRED_PASSWORD: { th: "กรุณากรอกรหัสผ่าน", en: "Please enter a password." },
    PASSWORD_TOO_SHORT: { th: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร", en: "Password must be at least 8 characters." },
    REQUIRED_CONFIRM_PASSWORD: { th: "กรุณายืนยันรหัสผ่าน", en: "Please confirm your password." },
    PASSWORD_MISMATCH: { th: "รหัสผ่านไม่ตรงกัน", en: "Passwords do not match." },
};

// แปล error ที่มาจาก server ตาม currentLanguage — ถ้าไม่รู้จัก code ก็ใช้ข้อความที่ server ส่งมาแทน (เป็นไทย)
function localizedError(code, fallbackMessage) {
    const entry = ERROR_MESSAGES[code];
    if (!entry) return fallbackMessage;
    return currentLanguage === "en" ? entry.en : entry.th;
}

function setLanguage(language) {
    currentLanguage = language;
    localStorage.setItem("language", language);
    document.documentElement.lang = language;

    document.querySelectorAll("[data-th]").forEach(element => {
        const text = element.dataset[language];
        if (text !== undefined) element.textContent = text;
    });

    document.querySelectorAll("[data-placeholder-th]").forEach(element => {
        const placeholder = element.dataset[`placeholder${capitalize(language)}`];
        if (placeholder !== undefined) element.placeholder = placeholder;
    });
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

document.addEventListener("DOMContentLoaded", () => {
    setLanguage(currentLanguage);
});
