document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch("/api/me");
        const data = await response.json();

        if (!response.ok || !data.success) {
            window.location.href = "index.html";
            return;
        }

        const { user } = data;
        const welcomeMessage = document.getElementById("welcomeMessage");
        welcomeMessage.textContent = getText(
            `สวัสดีคุณ ${user.firstName} ${user.lastName}`,
            `Hello, ${user.firstName} ${user.lastName}`
        );

        const info = document.getElementById("dashboardInfo");
        info.innerHTML = "";
        info.appendChild(infoRow(getText("Username", "Username"), user.username));
        info.appendChild(infoRow(getText("อีเมล", "Email"), user.email));
    } catch (err) {
        window.location.href = "index.html";
    }
});

function infoRow(label, value) {
    const row = document.createElement("div");
    row.className = "dashboard-info-row";

    const labelEl = document.createElement("span");
    labelEl.className = "dashboard-info-label";
    labelEl.textContent = label;

    const valueEl = document.createElement("span");
    valueEl.className = "dashboard-info-value";
    valueEl.textContent = value;

    row.appendChild(labelEl);
    row.appendChild(valueEl);
    return row;
}

document.getElementById("logoutButton").addEventListener("click", async () => {
    try {
        await fetch("/api/logout", { method: "POST" });
    } finally {
        window.location.href = "index.html";
    }
});

function getText(thai, english) {
    if (typeof currentLanguage !== "undefined" && currentLanguage === "en") return english;
    return thai;
}
