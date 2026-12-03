const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const role = document.getElementById("role").value;

        if (password !== confirmPassword) {
            showMessage(
                "registerMessage",
                "Passwords do not match",
                "error"
            );
            return;
        }

        try {
            const result = await api("/auth/register", {
                method: "POST",
                body: {
                    name,
                    email,
                    password,
                    role
                }
            });

            showMessage(
                "registerMessage",
                result.message
            );

            registerForm.reset();

        } catch (error) {
            showMessage(
                "registerMessage",
                error.message,
                "error"
            );
        }
    });
}

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {
            const result = await api("/auth/login", {
                method: "POST",
                body: {
                    email,
                    password
                }
            });

            saveLogin(result);

            const nextPage = new URLSearchParams(
                window.location.search
            ).get("next");

            if (nextPage && nextPage.startsWith("/")) {
                window.location.href = nextPage;
            } else {
                goToDashboard();
            }

        } catch (error) {
            showMessage(
                "loginMessage",
                error.message,
                "error"
            );
        }
    });
}