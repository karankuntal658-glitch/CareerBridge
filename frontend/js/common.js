function getToken() {
    return localStorage.getItem("careerbridgeToken");
}

function getUser() {
    const userData = localStorage.getItem("careerbridgeUser");

    return userData ? JSON.parse(userData) : null;
}

function saveLogin(data) {
    localStorage.setItem("careerbridgeToken", data.token);
    localStorage.setItem("careerbridgeUser", JSON.stringify(data.user));
}

function clearLogin() {
    localStorage.removeItem("careerbridgeToken");
    localStorage.removeItem("careerbridgeUser");
}

async function api(endpoint, options = {}) {
    const headers = {
        "Content-Type": "application/json"
    };

    if (getToken()) {
        headers.Authorization = "Bearer " + getToken();
    }

    const response = await fetch("/api" + endpoint, {
        method: options.method || "GET",
        headers,
        body: options.body
            ? JSON.stringify(options.body)
            : undefined
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

function showMessage(elementId, message, type = "success") {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;
    element.className = "notice " + type;
}

function requireRole(role) {
    const user = getUser();

    if (!getToken() || !user) {
        window.location.href = "login.html";
        return false;
    }

    if (user.role !== role) {
        window.location.href = "dashboard.html";
        return false;
    }

    return true;
}

function goToDashboard() {
    const user = getUser();

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    window.location.href = "dashboard.html";
}

async function logoutUser() {
    try {
        await api("/auth/logout", {
            method: "POST"
        });
    } catch (error) {
        console.log(error.message);
    }

    clearLogin();
    window.location.href = "index.html";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];
    });
}

function showToast(message, type = "success") {
    let toast = document.getElementById("cb-toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "cb-toast";

        toast.style.position = "fixed";
        toast.style.bottom = "20px";
        toast.style.right = "20px";
        toast.style.padding = "14px 20px";
        toast.style.borderRadius = "8px";
        toast.style.color = "white";
        toast.style.zIndex = "99999";
        toast.style.fontSize = "14px";

        document.body.appendChild(toast);
    }

    toast.textContent = message;

    toast.style.backgroundColor =
        type === "error" ? "#dc3545" : "#198754";

    toast.style.display = "block";
}

function initDashboard() {
    const user = getUser();

    if (!getToken() || !user) {
        window.location.href = "login.html";
        return;
    }

    if (user.role === "student") {
        if (window.StudentModule) {
            StudentModule.renderDashboard();
        } else {
            console.error("StudentModule not loaded");
        }
    } else if (user.role === "recruiter") {
        if (window.RecruiterModule) {
            RecruiterModule.renderDashboard();
        } else {
            console.error("RecruiterModule not loaded");
        }
    } else if (user.role === "admin") {
        if (window.AdminModule) {
            AdminModule.renderDashboard();
        } else {
            console.error("AdminModule not loaded");
        }
    } else {
        window.location.href = "login.html";
    }
}

window.CB = {
    api: api,
    saveSession: saveLogin,
    clearSession: clearLogin,
    getToken: getToken,
    getUser: getUser,
    requireRole: requireRole,
    goToDashboard: goToDashboard,
    logout: logoutUser,
    toast: showToast,
    showMessage: showMessage,
    escapeHTML: escapeHTML,
    initDashboard: initDashboard
};

document.addEventListener("DOMContentLoaded", function () {
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            CB.logout();
        });
    }
});