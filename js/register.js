const registerForm = document.getElementById("registerForm");
const registerSubmitButton = document.getElementById("registerSubmitButton");

registerForm.addEventListener("submit", async function (event) {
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
    } else if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
        error("registerUsername", th(
            "Username ต้องมี 3-32 ตัวอักษร (a-z, 0-9, _ . -)",
            "Username must be 3-32 characters (a-z, 0-9, _ . -)."
        ));
        valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        error("email", th("กรุณากรอก Email", "Please enter your email."));
        valid = false;
    } else if (!emailPattern.test(email)) {
        error("email", th("รูปแบบ Email ไม่ถูกต้อง", "Invalid email format."));
        valid = false;
    }

    if (!password) {
        error("registerPassword", th("กรุณากรอกรหัสผ่าน", "Please enter a password."));
        valid = false;
    } else if (password.length < 8) {
        error("registerPassword", th("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร", "Password must be at least 8 characters."));
        valid = false;
    }

    if (!confirmPassword) {
        error("confirmPassword", th("กรุณายืนยันรหัสผ่าน", "Please confirm your password."));
        valid = false;
    } else if (password !== confirmPassword) {
        error("confirmPassword", th("รหัสผ่านไม่ตรงกัน", "Passwords do not match."));
        valid = false;
    }

    if (!valid) return;

    setLoading(registerSubmitButton, true);

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                firstName, lastName, username, email, password, confirmPassword
            }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            if (data.fieldErrors) {
                for (const [field, fieldError] of Object.entries(data.fieldErrors)) {
                    const inputId =
                        field === "email" ? "email" :
                        field === "username" ? "registerUsername" :
                        field === "password" ? "registerPassword" :
                        field === "confirmPassword" ? "confirmPassword" :
                        field;
                    error(inputId, localizedError(fieldError.code, fieldError.message));
                }
            } else {
                showRegisterFormError(localizedError(data.code, data.message));
            }
            return;
        }

        // สมัครเสร็จแล้วไปหน้า Login ทันที
        alert(th(
            "สมัครสมาชิกสำเร็จ! สามารถเข้าสู่ระบบได้ทันที",
            "Registration successful! You can log in now."
        ));
        window.location.href = "index.html";
    } catch (err) {
        console.error(err);
        showRegisterFormError(
            th("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง",
               "Could not reach the server. Please try again.")
        );
    } finally {
        setLoading(registerSubmitButton, false);
    }
});

function setLoading(button, isLoading) {
    if (!button) return;
    button.disabled = isLoading;
    button.style.opacity = isLoading ? "0.65" : "";
}

function showRegisterFormError(message) {
    const formError = document.getElementById("registerFormError");
    formError.style.display = "block";
    formError.style.background = "#ffebee";
    formError.style.color = "#c62828";
    formError.textContent = message;
}

function error(inputId, message) {
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(`${inputId}Error`);
    if (input) input.classList.add("input-error");
    if (errorElement) errorElement.textContent = message;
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
