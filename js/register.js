const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearRegisterErrors();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const username = document.getElementById("registerUsername").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    let valid = true;

    if (!firstName) {
        error("firstName", th("กรุณากรอกชื่อ", "Please enter your first name."));
        valid = false;
    }

    if (!lastName) {
        error("lastName", th("กรุณากรอกนามสกุล", "Please enter your last name."));
        valid = false;
    }

    if (!username) {
        error("registerUsername", th("กรุณากรอก Username", "Please enter a username."));
        valid = false;
    }

    // email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        error("email", th("กรุณากรอก Email", "Please enter your email."));
        valid = false;
    } else if (!emailPattern.test(email)) {
        error("email", th("รูปแบบ Email ไม่ถูกต้อง", "Invalid email format."));
        valid = false;
    }

    // password
    if (!password) {
        error("registerPassword", th("กรุณากรอกรหัสผ่าน", "Please enter a password."));
        valid = false;
    } else if (password.length < 8) {
        error("registerPassword", th("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร", "Password must be at least 8 characters."));
        valid = false;
    }

    // confirm password
    if (!confirmPassword) {
        error("confirmPassword", th("กรุณายืนยันรหัสผ่าน", "Please confirm your password."));
        valid = false;
    } else if (password !== confirmPassword) {
        error("confirmPassword", th("รหัสผ่านไม่ตรงกัน", "Passwords do not match."));
        valid = false;
    }

    if (!valid) return;

    const formError = document.getElementById("registerFormError");
    formError.style.display = "block";
    formError.style.background = "#e8f5e9";
    formError.style.color = "#2e7d32";
    formError.textContent = th("ข้อมูลถูกต้อง สามารถส่งไปยัง Backend ได้", "Validation successful. Ready to submit to the backend.");
});

function error(inputId, message) {
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(`${inputId}Error`);

    input.classList.add("input-error");
    errorElement.textContent = message;
}

function clearRegisterErrors() {
    document.querySelectorAll(".error").forEach(element => {
        element.textContent = "";
    });

    document.querySelectorAll("input").forEach(input => {
        input.classList.remove("input-error");
    });

    const formError = document.getElementById("registerFormError");
    formError.style.display = "none";
}

function th(thai, english) {
    return currentLanguage === "th" ? thai : english;
}
