async function loadCompanies() {
    try {
        const companies = await api("/public/companies");

        const container = document.getElementById("companiesList");

        if (!container) return;

        if (companies.length === 0) {
            container.innerHTML = "<p>No companies available.</p>";
            return;
        }

        container.innerHTML = companies.map(company => `
            <div class="card">
                <h3>${escapeHTML(company.name)}</h3>

                <p><strong>Location:</strong> ${escapeHTML(company.location)}</p>

                <p>${escapeHTML(company.description || "")}</p>

                ${
                    company.website && company.website.startsWith("http")
                    ? `<a
                        href="${escapeHTML(company.website)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn"
                    >
                        Visit Website
                    </a>`
                    : ""
                }
            </div>
        `).join("");

    } catch (error) {
        showMessage("companiesMessage", error.message, "error");
    }
}

function setupContactForm() {
    const form = document.getElementById("contactForm");

    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const message = document.getElementById("contactText").value.trim();

        try {
            const result = await api("/public/messages", {
                method: "POST",
                body: {
                    name,
                    email,
                    message
                }
            });

            showMessage("contactMessage", result.message);

            form.reset();

        } catch (error) {
            showMessage("contactMessage", error.message, "error");
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("companiesList")) {
        loadCompanies();
    }

    setupContactForm();
});