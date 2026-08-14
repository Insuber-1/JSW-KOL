const loginForm = document.getElementById("loginForm");
const loginSubmitButton = loginForm.querySelector(".login-button");

function togglePassword() {
    const password = document.getElementById("password");
    const button = document.querySelector(".password-toggle");

    if (password.type === "password") {
        password.type = "text";
        if (button) button.textContent = "🙈";
    } else {
        password.type = "password";
        if (button) button.textContent = "👁";
    }
}

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors(); // ล้าง error เก่าก่อนทุกครั้ง

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    let valid = true;

    // email
    if (username === "") {
        showError("username", getText("กรุณากรอกอีเมล", "Please enter your email address."));
        valid = false;
    } else {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(username)) {
            showError("username", getText("กรุณากรอกอีเมลให้ถูกต้อง", "Enter a valid email address"));
            valid = false;
        }
    }

    // password
    if (password === "") {
        showError("password", getText("กรุณากรอกรหัสผ่าน", "Please enter your password."));
        valid = false;
    }

    if (!valid) return;

    setLoading(true);

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: username, password }),
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
            showFormError(localizedError(data.code, data.message));
            return;
        }

        // เข้าสู่ระบบสำเร็จ พาไปหน้า dashboard
        window.location.href = "dashboard.html";
    } catch (err) {
        showFormError(getText("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง", "Could not reach the server. Please try again."));
    } finally {
        setLoading(false);
    }
});

function setLoading(isLoading) {
    if (!loginSubmitButton) return;
    loginSubmitButton.disabled = isLoading;
    loginSubmitButton.style.opacity = isLoading ? "0.65" : "";
}

function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(inputId + "Error");

    if (input) input.classList.add("input-error");

    if (error) {
        error.textContent = message;
        error.classList.add("show");
    }
}

function showFormError(message) {
    const formError = document.getElementById("formError");
    if (!formError) return;

    formError.textContent = message;
    formError.style.display = "block";
    formError.classList.add("show");
}

function clearErrors() {
    document.querySelectorAll(".error").forEach(error => {
        error.textContent = "";
        error.classList.remove("show");
    });

    document.querySelectorAll("input").forEach(input => {
        input.classList.remove("input-error");
    });

    const formError = document.getElementById("formError");
    if (formError) {
        formError.textContent = "";
        formError.style.display = "none";
        formError.classList.remove("show");
    }
}

function getText(thai, english) {
    if (typeof currentLanguage !== "undefined" && currentLanguage === "en") return english;
    return thai;
}
