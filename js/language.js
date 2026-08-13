let currentLanguage = localStorage.getItem("language") || "th";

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
