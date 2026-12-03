document.addEventListener('DOMContentLoaded', function () {
    const user = CB.getUser();

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const studentDashboard = document.getElementById('studentDashboard');
    const recruiterDashboard = document.getElementById('recruiterDashboard');
    const adminDashboard = document.getElementById('adminDashboard');

    if (studentDashboard) {
        studentDashboard.classList.add('hidden');
    }

    if (recruiterDashboard) {
        recruiterDashboard.classList.add('hidden');
    }

    if (adminDashboard) {
        adminDashboard.classList.add('hidden');
    }

    const dashboardMessage = document.getElementById('dashboardMessage');

    if (dashboardMessage) {
        dashboardMessage.textContent = 'Welcome, ' + user.name;
    }

    if (user.role === 'student') {
        if (studentDashboard) {
            studentDashboard.classList.remove('hidden');
        }

        if (typeof StudentModule !== 'undefined') {
            StudentModule.renderDashboard();
        } else {
            console.error('StudentModule is not loaded.');
        }
    }

    else if (user.role === 'recruiter') {
        if (recruiterDashboard) {
            recruiterDashboard.classList.remove('hidden');
        }

        if (typeof RecruiterModule !== 'undefined') {
            RecruiterModule.renderDashboard();
        } else {
            console.error('RecruiterModule is not loaded.');
        }
    }

    else if (user.role === 'admin') {
        if (adminDashboard) {
            adminDashboard.classList.remove('hidden');
        }

        if (typeof AdminModule !== 'undefined') {
            AdminModule.renderDashboard();
        } else {
            console.error('AdminModule is not loaded.');
        }
    }

    else {
        CB.logout();
        window.location.href = 'login.html';
    }
});