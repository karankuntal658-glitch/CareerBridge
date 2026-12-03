const bcrypt = require("bcryptjs");

const { readData, writeData } = require("./db");

async function initializeDatabase() {
    const users = await readData("users");

    if (users.length === 0) {
        const studentPassword = await bcrypt.hash("Student@123", 10);
        const recruiterPassword = await bcrypt.hash("Recruiter@123", 10);
        const adminPassword = await bcrypt.hash("Admin@123", 10);

        await writeData("users", [
            {
                id: "student-1",
                name: "Rahul Sharma",
                email: "student@careerbridge.com",
                password: studentPassword,
                role: "student",
                active: true
            },
            {
                id: "recruiter-1",
                name: "Priya Verma",
                email: "recruiter@careerbridge.com",
                password: recruiterPassword,
                role: "recruiter",
                active: true
            },
            {
                id: "admin-1",
                name: "CareerBridge Admin",
                email: "admin@careerbridge.com",
                password: adminPassword,
                role: "admin",
                active: true
            }
        ]);
    }

    const jobs = await readData("jobs");

    if (jobs.length === 0) {
        await writeData("jobs", [
            {
                id: "job-101",
                title: "Java Developer",
                company: "TechNova",
                location: "Delhi",
                salary: "5 LPA",
                description: "Java backend development position.",
                skills: ["Java", "SQL", "Spring"],
                recruiterId: "recruiter-1",
                recruiterName: "Priya Verma",
                active: true
            },
            {
                id: "job-102",
                title: "Frontend Developer",
                company: "WebWorks",
                location: "Noida",
                salary: "4 LPA",
                description: "Develop modern responsive websites.",
                skills: ["HTML", "CSS", "JavaScript"],
                recruiterId: "recruiter-1",
                recruiterName: "Priya Verma",
                active: true
            },
            {
                id: "job-103",
                title: "Data Analyst",
                company: "DataPoint",
                location: "Gurgaon",
                salary: "6 LPA",
                description: "Analyze data and prepare reports.",
                skills: ["Python", "SQL", "Excel"],
                recruiterId: "recruiter-1",
                recruiterName: "Priya Verma",
                active: true
            }
        ]);
    }

    const internships = await readData("internships");

    if (internships.length === 0) {
        await writeData("internships", [
            {
                id: "internship-101",
                title: "Web Development Intern",
                company: "TechNova",
                location: "Remote",
                salary: "10000/month",
                description: "Learn frontend and backend development.",
                skills: ["HTML", "CSS", "JavaScript"],
                recruiterId: "recruiter-1",
                recruiterName: "Priya Verma",
                active: true
            },
            {
                id: "internship-102",
                title: "Java Intern",
                company: "WebWorks",
                location: "Noida",
                salary: "8000/month",
                description: "Work on Java application development.",
                skills: ["Java", "OOP"],
                recruiterId: "recruiter-1",
                recruiterName: "Priya Verma",
                active: true
            },
            {
                id: "internship-103",
                title: "Data Science Intern",
                company: "DataPoint",
                location: "Remote",
                salary: "12000/month",
                description: "Work with data analysis and Python.",
                skills: ["Python", "Pandas"],
                recruiterId: "recruiter-1",
                recruiterName: "Priya Verma",
                active: true
            }
        ]);
    }

    const companies = await readData("companies");

    if (companies.length === 0) {
        await writeData("companies", [
            {
                id: "company-101",
                name: "TechNova",
                location: "Delhi",
                description: "Software development company",
                website: "https://example.com"
            },
            {
                id: "company-102",
                name: "WebWorks",
                location: "Noida",
                description: "Web design and development company",
                website: "https://example.com"
            },
            {
                id: "company-103",
                name: "DataPoint",
                location: "Gurgaon",
                description: "Data analytics company",
                website: "https://example.com"
            }
        ]);
    }

    console.log("CareerBridge database initialized");
}

module.exports = initializeDatabase;