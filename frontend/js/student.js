async function loadOpportunities() {
    try {
        const opportunities = await api("/student/opportunities");

        const currentPage = window.location.pathname.toLowerCase();

        let filteredOpportunities = opportunities;

        if (currentPage.endsWith("jobs.html")) {
            filteredOpportunities = opportunities.filter(
                item => item.type === "job"
            );
        }

        if (currentPage.endsWith("internships.html")) {
            filteredOpportunities = opportunities.filter(
                item => item.type === "internship"
            );
        }

        renderOpportunities(filteredOpportunities);

        const searchInput = document.getElementById("searchInput");
        const locationInput = document.getElementById("locationInput");

        if (searchInput && locationInput) {
            searchInput.addEventListener("input", filterOpportunities);
            locationInput.addEventListener("input", filterOpportunities);
        }

    } catch (error) {
        showMessage(
            "opportunityMessage",
            error.message,
            "error"
        );
    }
}

function renderOpportunities(opportunities) {
    const container = document.getElementById("opportunityList");

    if (!container) return;

    if (opportunities.length === 0) {
        container.innerHTML = "<p>No opportunities found.</p>";
        return;
    }

    container.innerHTML = opportunities.map(item => `
        <div class="card">
            <span class="badge">${escapeHTML(item.type)}</span>

            <h3>${escapeHTML(item.title)}</h3>

            <p><strong>Company:</strong> ${escapeHTML(item.company)}</p>

            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>

            <p><strong>Salary:</strong> ${escapeHTML(item.salary || "Not specified")}</p>

            <p>${escapeHTML(item.description)}</p>

            <a
                href="job-details.html?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(item.type)}"
                class="btn"
            >
                View Details
            </a>
        </div>
    `).join("");
}

function filterOpportunities() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const location = document.getElementById("locationInput").value.toLowerCase();

    api("/student/opportunities")
        .then(opportunities => {
            const currentPage = window.location.pathname.toLowerCase();

            if (currentPage.endsWith("jobs.html")) {
                opportunities = opportunities.filter(
                    item => item.type === "job"
                );
            }

            if (currentPage.endsWith("internships.html")) {
                opportunities = opportunities.filter(
                    item => item.type === "internship"
                );
            }

            const filtered = opportunities.filter(item =>
                (item.title.toLowerCase().includes(search) ||
                item.company.toLowerCase().includes(search)) &&
                item.location.toLowerCase().includes(location)
            );

            renderOpportunities(filtered);
        })
        .catch(error => {
            showMessage("opportunityMessage", error.message, "error");
        });
}

async function initStudentDashboard() {
    await loadDashboardOpportunities();
    await loadStudentApplications();
}

async function loadDashboardOpportunities() {
    try {
        const opportunities = await api("/student/opportunities");

        const container = document.getElementById("studentOpportunityList");

        container.innerHTML = opportunities.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.title)}</h3>

                <p>${escapeHTML(item.company)}</p>

                <p>${escapeHTML(item.location)}</p>

                <p>${escapeHTML(item.type)}</p>

                <a
                    class="btn"
                    href="job-details.html?id=${encodeURIComponent(item.id)}&type=${encodeURIComponent(item.type)}"
                >
                    View Details
                </a>
            </div>
        `).join("");

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}

async function loadStudentApplications() {
    try {
        const applications = await api("/student/applications");

        const container = document.getElementById("studentApplications");

        if (applications.length === 0) {
            container.innerHTML = "<p>You have not applied yet.</p>";
            return;
        }

        container.innerHTML = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Opportunity</th>
                            <th>Company</th>
                            <th>Type</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${applications.map(application => `
                            <tr>
                                <td>${escapeHTML(application.opportunityTitle)}</td>
                                <td>${escapeHTML(application.company)}</td>
                                <td>${escapeHTML(application.opportunityType)}</td>
                                <td>
                                    <span class="status">
                                        ${escapeHTML(application.status)}
                                    </span>
                                </td>
                                <td>
                                    ${
                                        application.status !== "Withdrawn"
                                        ? `<button
                                            class="btn btn-danger"
                                            onclick="withdrawApplication('${application.id}')"
                                        >
                                            Withdraw
                                        </button>`
                                        : "Withdrawn"
                                    }
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}

async function withdrawApplication(applicationId) {
    const confirmWithdraw = confirm(
        "Are you sure you want to withdraw this application?"
    );

    if (!confirmWithdraw) return;

    try {
        const result = await api(
            "/student/applications/" + applicationId + "/withdraw",
            {
                method: "PATCH"
            }
        );

        showMessage("dashboardMessage", result.message);

        await loadStudentApplications();

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}

async function loadOpportunityDetails() {
    const params = new URLSearchParams(window.location.search);

    const id = params.get("id");
    const type = params.get("type");

    const container = document.getElementById("opportunityDetails");

    if (!container || !id || !type) return;

    try {
        const opportunity = await api(
            "/student/opportunities/" + type + "/" + id
        );

        container.innerHTML = `
            <div class="card">
                <h1>${escapeHTML(opportunity.title)}</h1>

                <p><strong>Company:</strong> ${escapeHTML(opportunity.company)}</p>

                <p><strong>Location:</strong> ${escapeHTML(opportunity.location)}</p>

                <p><strong>Salary/Stipend:</strong> ${escapeHTML(opportunity.salary || "Not specified")}</p>

                <p><strong>Type:</strong> ${escapeHTML(opportunity.type)}</p>

                <p><strong>Skills:</strong> ${escapeHTML((opportunity.skills || []).join(", "))}</p>

                <h3>Description</h3>

                <p>${escapeHTML(opportunity.description)}</p>

                <button class="btn" id="applyButton">
                    Apply Now
                </button>

                <div id="applyMessage"></div>
            </div>
        `;

        document.getElementById("applyButton").addEventListener(
            "click",
            () => applyForOpportunity(opportunity)
        );

    } catch (error) {
        container.innerHTML = `
            <div class="notice error">
                ${escapeHTML(error.message)}
            </div>
        `;
    }
}

async function applyForOpportunity(opportunity) {
    const user = getUser();

    if (!getToken() || !user) {
        const next = encodeURIComponent(
            window.location.pathname + window.location.search
        );

        window.location.href = "login.html?next=" + next;
        return;
    }

    if (user.role !== "student") {
        showMessage(
            "applyMessage",
            "Only students can apply for opportunities",
            "error"
        );
        return;
    }

    try {
        const result = await api("/student/applications", {
            method: "POST",
            body: {
                opportunityId: opportunity.id,
                opportunityType: opportunity.type
            }
        });

        showMessage("applyMessage", result.message);

    } catch (error) {
        showMessage("applyMessage", error.message, "error");
    }
}

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("opportunityList")) {
        loadOpportunities();
    }

    if (document.getElementById("opportunityDetails")) {
        loadOpportunityDetails();
    }
});