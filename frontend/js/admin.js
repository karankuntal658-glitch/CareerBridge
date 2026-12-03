const AdminModule = (() => {
  const statusOptions = [
    'Applied',
    'Under Review',
    'Shortlisted',
    'Interview',
    'Selected',
    'Rejected',
    'Withdrawn'
  ];

  function emptyRow(colspan, message) {
    return `<tr><td colspan="${colspan}" class="empty">${CB.escapeHTML(message)}</td></tr>`;
  }

  function opportunityForm(type) {
    const isInternship = type === 'internship';

    return `<form class="form-grid admin-opportunity-form" data-create-opportunity="${type}">
      <label>Title<input name="title" required></label>
      <label>Company<input name="company" required></label>
      <label>Location<input name="location" required></label>
      <label>${isInternship ? 'Duration' : 'Salary'}<input name="${isInternship ? 'duration' : 'salary'}" placeholder="${isInternship ? '3 months' : '₹4–6 LPA'}"></label>
      ${isInternship ? '<label>Stipend<input name="stipend" placeholder="₹10,000/month"></label>' : ''}
      <label>Skills (comma separated)<input name="skills" placeholder="Java, SQL, HTML"></label>
      <label class="wide">Description<textarea name="description" rows="3" required></textarea></label>
      <div class="wide"><button class="btn" type="submit">Add ${isInternship ? 'internship' : 'job'}</button></div>
    </form>`;
  }

  function renderUsers(users) {
    return users.map(user => `<tr>
      <td>${CB.escapeHTML(user.name)}</td>
      <td>${CB.escapeHTML(user.email)}</td>
      <td>${CB.escapeHTML(user.role)}</td>
      <td>${user.active ? 'Active' : 'Disabled'}</td>
      <td class="table-actions">
        ${user.role === 'admin'
          ? 'Admin account'
          : `<button class="btn btn-sm btn-outline" data-toggle-user="${user.id}">${user.active ? 'Disable' : 'Enable'}</button>
             <button class="btn btn-sm btn-danger" data-delete-user="${user.id}">Delete</button>`
        }
      </td>
    </tr>`).join('') || emptyRow(5, 'No user records found.');
  }

  function renderOpportunities(items) {
    return items.map(item => `<tr>
      <td>${CB.escapeHTML(item.title)}</td>
      <td>${CB.escapeHTML(item.company)}</td>
      <td>${CB.escapeHTML(item.location)}</td>
      <td>${item.active === false ? 'Hidden' : 'Active'}</td>
      <td class="table-actions">
        <button class="btn btn-sm btn-outline" data-edit-op="${item.id}" data-type="${item.type}">Edit</button>
        <button class="btn btn-sm btn-outline" data-toggle-op="${item.id}" data-type="${item.type}">${item.active === false ? 'Activate' : 'Deactivate'}</button>
        <button class="btn btn-sm btn-danger" data-delete-op="${item.id}" data-type="${item.type}">Delete</button>
      </td>
    </tr>`).join('') || emptyRow(5, 'No opportunities added yet.');
  }

  function renderCompanies(companies) {
    return companies.map(company => `<tr>
      <td>${CB.escapeHTML(company.name)}</td>
      <td>${CB.escapeHTML(company.industry)}</td>
      <td>${CB.escapeHTML(company.location)}</td>
      <td>${CB.escapeHTML(company.description || '')}</td>
      <td class="table-actions">
        <button class="btn btn-sm btn-outline" data-edit-company="${company.id}">Edit</button>
        <button class="btn btn-sm btn-danger" data-delete-company="${company.id}">Delete</button>
      </td>
    </tr>`).join('') || emptyRow(5, 'No companies found.');
  }

  function renderApplications(applications) {
    return applications.map(application => `<tr>
      <td>${CB.escapeHTML(application.studentName || 'Unknown')}</td>
      <td>${CB.escapeHTML(application.studentEmail || '')}</td>
      <td>${CB.escapeHTML(application.opportunityTitle || '')}</td>
      <td>${CB.escapeHTML(application.company || '')}</td>
      <td>
        <select data-app-status="${application.id}">
          ${statusOptions.map(status => `<option ${status === application.status ? 'selected' : ''}>${status}</option>`).join('')}
        </select>
      </td>
      <td>
        <button class="btn btn-sm btn-danger" data-delete-app="${application.id}">Delete</button>
      </td>
    </tr>`).join('') || emptyRow(6, 'No applications have been submitted.');
  }

  function renderMessages(messages) {
    return messages.map(message => `<tr>
      <td>${CB.escapeHTML(message.name)}</td>
      <td>${CB.escapeHTML(message.email)}</td>
      <td>${CB.escapeHTML(message.subject || '')}</td>
      <td>${CB.escapeHTML(message.message)}</td>
      <td>
        <button class="btn btn-sm btn-danger" data-delete-message="${message.id}">Delete</button>
      </td>
    </tr>`).join('') || emptyRow(5, 'No messages received.');
  }

  async function renderDashboard() {
    const target = document.getElementById('dashboardContent');

    try {
      const data = await CB.api('/admin/overview');

      const opportunities = [
        ...data.jobs.map(item => ({ ...item, type: 'job' })),
        ...data.internships.map(item => ({ ...item, type: 'internship' }))
      ];

      target.innerHTML = `
        <div class="dashboard-head">
          <div>
            <span class="eyebrow">ADMINISTRATION</span>
            <h1>Admin dashboard</h1>
            <p>Manage portal accounts, jobs, internships, companies, applications and messages.</p>
          </div>
        </div>

        <div class="stats-grid admin-stats">
          <div class="stat-card"><small>Total Users</small><strong>${data.counts.users}</strong></div>
          <div class="stat-card"><small>Students</small><strong>${data.counts.students}</strong></div>
          <div class="stat-card"><small>Recruiters</small><strong>${data.counts.recruiters}</strong></div>
          <div class="stat-card"><small>Jobs</small><strong>${data.counts.jobs}</strong><small>Active: ${data.counts.activeJobs}</small></div>
          <div class="stat-card"><small>Internships</small><strong>${data.counts.internships}</strong><small>Active: ${data.counts.activeInternships}</small></div>
          <div class="stat-card"><small>Applications</small><strong>${data.counts.applications}</strong></div>
          <div class="stat-card"><small>Companies</small><strong>${data.counts.companies}</strong></div>
          <div class="stat-card"><small>Messages</small><strong>${data.counts.messages}</strong></div>
        </div>

        <section class="panel">
          <h2>Manage Users</h2>
          <p>Enable or disable accounts, or remove a user from the portal.</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>${renderUsers(data.users)}</tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <h2>Add Job</h2>
          ${opportunityForm('job')}
        </section>

        <section class="panel">
          <h2>Manage Jobs (${data.jobs.length})</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Job title</th><th>Company</th><th>Location</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>${renderOpportunities(data.jobs.map(item => ({ ...item, type: 'job' })))}</tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <h2>Add Internship</h2>
          ${opportunityForm('internship')}
        </section>

        <section class="panel">
          <h2>Manage Internships (${data.internships.length})</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Internship</th><th>Company</th><th>Location</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>${renderOpportunities(data.internships.map(item => ({ ...item, type: 'internship' })))}</tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <h2>Add Company</h2>
          <form id="companyForm" class="form-grid">
            <label>Company name<input name="name" required></label>
            <label>Industry<input name="industry" required></label>
            <label>Location<input name="location" required></label>
            <label>Description<input name="description"></label>
            <div class="wide"><button class="btn" type="submit">Add company</button></div>
          </form>
        </section>

        <section class="panel">
          <h2>Manage Companies (${data.companies.length})</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Industry</th><th>Location</th><th>Description</th><th>Actions</th></tr>
              </thead>
              <tbody>${renderCompanies(data.companies)}</tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <h2>Manage Applications (${data.applications.length})</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Student</th><th>Email</th><th>Opportunity</th><th>Company</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>${renderApplications(data.applications)}</tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <h2>Contact Messages (${data.messages.length})</h2>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Subject</th><th>Message</th><th>Action</th></tr>
              </thead>
              <tbody>${renderMessages(data.messages)}</tbody>
            </table>
          </div>
        </section>
      `;

      target.querySelectorAll('[data-toggle-user]').forEach(button => {
        button.addEventListener('click', async () => {
          try {
            await CB.api(`/admin/users/${button.dataset.toggleUser}/active`, {
              method: 'PATCH'
            });

            CB.toast('User status updated.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-delete-user]').forEach(button => {
        button.addEventListener('click', async () => {
          if (!confirm('Delete this user account?')) return;

          try {
            await CB.api(`/admin/users/${button.dataset.deleteUser}`, {
              method: 'DELETE'
            });

            CB.toast('User deleted.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-create-opportunity]').forEach(form => {
        form.addEventListener('submit', async event => {
          event.preventDefault();

          const body = Object.fromEntries(new FormData(form));

          try {
            await CB.api(`/admin/opportunities/${form.dataset.createOpportunity}`, {
              method: 'POST',
              body
            });

            CB.toast('Opportunity added.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-edit-op]').forEach(button => {
        button.addEventListener('click', async () => {
          const item = opportunities.find(
            opportunity => opportunity.id === button.dataset.editOp
          );

          if (!item) return;

          const title = prompt('Opportunity title:', item.title);
          if (title === null) return;

          const company = prompt('Company:', item.company);
          if (company === null) return;

          const location = prompt('Location:', item.location);
          if (location === null) return;

          const description = prompt('Description:', item.description);
          if (description === null) return;

          const skills = prompt(
            'Skills (comma separated):',
            (item.skills || []).join(', ')
          );

          if (skills === null) return;

          const salary = prompt('Salary (for jobs):', item.salary || '');
          const stipend = prompt('Stipend (for internships):', item.stipend || '');
          const duration = prompt('Duration (for internships):', item.duration || '');

          try {
            await CB.api(`/admin/opportunities/${item.type}/${item.id}`, {
              method: 'PUT',
              body: {
                title,
                company,
                location,
                description,
                skills,
                salary: salary || '',
                stipend: stipend || '',
                duration: duration || ''
              }
            });

            CB.toast('Opportunity updated.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-toggle-op]').forEach(button => {
        button.addEventListener('click', async () => {
          try {
            await CB.api(
              `/admin/opportunities/${button.dataset.type}/${button.dataset.toggleOp}/active`,
              { method: 'PATCH' }
            );

            CB.toast('Opportunity visibility changed.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-delete-op]').forEach(button => {
        button.addEventListener('click', async () => {
          if (!confirm('Delete this opportunity?')) return;

          try {
            await CB.api(
              `/admin/opportunities/${button.dataset.type}/${button.dataset.deleteOp}`,
              { method: 'DELETE' }
            );

            CB.toast('Opportunity deleted.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelector('#companyForm').addEventListener('submit', async event => {
        event.preventDefault();

        const body = Object.fromEntries(new FormData(event.target));

        try {
          await CB.api('/admin/companies', {
            method: 'POST',
            body
          });

          CB.toast('Company added.');
          await renderDashboard();

        } catch (error) {
          CB.toast(error.message);
        }
      });

      target.querySelectorAll('[data-edit-company]').forEach(button => {
        button.addEventListener('click', async () => {
          const company = data.companies.find(
            item => item.id === button.dataset.editCompany
          );

          if (!company) return;

          const name = prompt('Company name:', company.name);
          if (name === null) return;

          const industry = prompt('Industry:', company.industry);
          if (industry === null) return;

          const location = prompt('Location:', company.location);
          if (location === null) return;

          const description = prompt('Description:', company.description || '');
          if (description === null) return;

          try {
            await CB.api(`/admin/companies/${company.id}`, {
              method: 'PUT',
              body: { name, industry, location, description }
            });

            CB.toast('Company updated.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-delete-company]').forEach(button => {
        button.addEventListener('click', async () => {
          if (!confirm('Delete this company record?')) return;

          try {
            await CB.api(`/admin/companies/${button.dataset.deleteCompany}`, {
              method: 'DELETE'
            });

            CB.toast('Company deleted.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-app-status]').forEach(select => {
        select.addEventListener('change', async () => {
          try {
            await CB.api(`/admin/applications/${select.dataset.appStatus}/status`, {
              method: 'PATCH',
              body: { status: select.value }
            });

            CB.toast('Application status saved.');

          } catch (error) {
            CB.toast(error.message);
            await renderDashboard();
          }
        });
      });

      target.querySelectorAll('[data-delete-app]').forEach(button => {
        button.addEventListener('click', async () => {
          if (!confirm('Delete this application record?')) return;

          try {
            await CB.api(`/admin/applications/${button.dataset.deleteApp}`, {
              method: 'DELETE'
            });

            CB.toast('Application deleted.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

      target.querySelectorAll('[data-delete-message]').forEach(button => {
        button.addEventListener('click', async () => {
          if (!confirm('Delete this contact message?')) return;

          try {
            await CB.api(`/admin/messages/${button.dataset.deleteMessage}`, {
              method: 'DELETE'
            });

            CB.toast('Message deleted.');
            await renderDashboard();

          } catch (error) {
            CB.toast(error.message);
          }
        });
      });

    } catch (error) {
      target.innerHTML = `<div class="message error">${CB.escapeHTML(error.message)}</div>`;
    }
  }

  return {
    renderDashboard
  };
})();