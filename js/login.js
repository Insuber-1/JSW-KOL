const loginForm = document.getElementById("loginForm");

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

loginForm.addEventListener("submit", function (event) {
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

    // ยังไม่มี backend จริง เลยจำลองว่า login ไม่สำเร็จไปก่อน
    // พอต่อ API แล้วค่อยย้าย showFormError() ไปไว้ตรง response ของ login ที่ผิดแทน
    showFormError(getText("อีเมลหรือรหัสผ่านไม่ถูกต้อง", "Email or password is incorrect"));
});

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
