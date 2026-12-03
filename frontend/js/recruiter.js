async function initRecruiterDashboard() {
    const form = document.getElementById("opportunityForm");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const type = document.getElementById("opportunityType").value;
        const title = document.getElementById("opportunityTitle").value.trim();
        const company = document.getElementById("opportunityCompany").value.trim();
        const location = document.getElementById("opportunityLocation").value.trim();
        const salary = document.getElementById("opportunitySalary").value.trim();
        const description = document.getElementById("opportunityDescription").value.trim();

        const skills = document.getElementById("opportunitySkills").value
            .split(",")
            .map(skill => skill.trim())
            .filter(skill => skill !== "");

        try {
            const result = await api("/recruiter/opportunities", {
                method: "POST",
                body: {
                    type,
                    title,
                    company,
                    location,
                    salary,
                    description,
                    skills
                }
            });

            showMessage("dashboardMessage", result.message);

            form.reset();

            await loadRecruiterOpportunities();
            await loadRecruiterApplications();

        } catch (error) {
            showMessage("dashboardMessage", error.message, "error");
        }
    });

    await loadRecruiterOpportunities();
    await loadRecruiterApplications();
}

async function loadRecruiterOpportunities() {
    try {
        const opportunities = await api("/recruiter/opportunities");

        const container = document.getElementById("recruiterOpportunities");

        if (opportunities.length === 0) {
            container.innerHTML = "<p>You have not posted any opportunities.</p>";
            return;
        }

        container.innerHTML = opportunities.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.title)}</h3>

                <p>${escapeHTML(item.company)}</p>

                <p>${escapeHTML(item.location)}</p>

                <p>Type: ${escapeHTML(item.type)}</p>

                <p>Status: ${item.active ? "Active" : "Inactive"}</p>

                <div class="actions">
                    <button
                        class="btn"
                        onclick="editOpportunity('${item.id}', '${item.type}')"
                    >
                        Edit
                    </button>

                    <button
                        class="btn btn-danger"
                        onclick="deleteOpportunity('${item.id}', '${item.type}')"
                    >
                        Delete
                    </button>
                </div>
            </div>
        `).join("");

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}

async function editOpportunity(id, type) {
    try {
        const opportunities = await api("/recruiter/opportunities");

        const opportunity = opportunities.find(
            item => item.id === id && item.type === type
        );

        if (!opportunity) {
            showMessage("dashboardMessage", "Opportunity not found", "error");
            return;
        }

        const title = prompt("Enter new title:", opportunity.title);
        if (title === null) return;

        const location = prompt("Enter new location:", opportunity.location);
        if (location === null) return;

        const company = prompt("Enter company name:", opportunity.company);
        if (company === null) return;

        const salary = prompt("Enter salary/stipend:", opportunity.salary);
        if (salary === null) return;

        const description = prompt("Enter description:", opportunity.description);
        if (description === null) return;

        await api("/recruiter/opportunities/" + type + "/" + id, {
            method: "PUT",
            body: {
                title,
                location,
                company,
                salary,
                description
            }
        });

        showMessage("dashboardMessage", "Opportunity updated successfully");

        await loadRecruiterOpportunities();

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}

async function deleteOpportunity(id, type) {
    if (!confirm("Are you sure you want to delete this opportunity?")) {
        return;
    }

    try {
        const result = await api(
            "/recruiter/opportunities/" + type + "/" + id,
            {
                method: "DELETE"
            }
        );

        showMessage("dashboardMessage", result.message);

        await loadRecruiterOpportunities();
        await loadRecruiterApplications();

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}

async function loadRecruiterApplications() {
    try {
        const applications = await api("/recruiter/applications");

        const container = document.getElementById("recruiterApplications");

        if (applications.length === 0) {
            container.innerHTML = "<p>No applications received yet.</p>";
            return;
        }

        container.innerHTML = `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Opportunity</th>
                            <th>Company</th>
                            <th>Status</th>
                            <th>Update</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${applications.map(application => `
                            <tr>
                                <td>${escapeHTML(application.studentName)}</td>
                                <td>${escapeHTML(application.opportunityTitle)}</td>
                                <td>${escapeHTML(application.company)}</td>
                                <td>${escapeHTML(application.status)}</td>
                                <td>
                                    ${
                                        application.status !== "Withdrawn"
                                        ? `<select
                                            onchange="updateApplicationStatus('${application.id}', this.value)"
                                        >
                                            <option value="">Change Status</option>
                                            <option value="Applied">Applied</option>
                                            <option value="Shortlisted">Shortlisted</option>
                                            <option value="Interview">Interview</option>
                                            <option value="Hired">Hired</option>
                                            <option value="Rejected">Rejected</option>
                                        </select>`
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

async function updateApplicationStatus(applicationId, status) {
    if (!status) return;

    try {
        const result = await api(
            "/recruiter/applications/" + applicationId + "/status",
            {
                method: "PATCH",
                body: {
                    status
                }
            }
        );

        showMessage("dashboardMessage", result.message);

        await loadRecruiterApplications();

    } catch (error) {
        showMessage("dashboardMessage", error.message, "error");
    }
}