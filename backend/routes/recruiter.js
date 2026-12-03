const express = require("express");

const {
    readData,
    createRecord,
    findRecord,
    updateRecord,
    deleteRecord
} = require("../db");

const { authenticate, authorize } = require("../middleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("recruiter"));

router.get("/opportunities", async (req, res) => {
    try {
        const jobs = await readData("jobs");
        const internships = await readData("internships");

        const myJobs = jobs.filter(
            job => job.recruiterId === req.user.id
        ).map(job => ({
            ...job,
            type: "job"
        }));

        const myInternships = internships.filter(
            internship => internship.recruiterId === req.user.id
        ).map(internship => ({
            ...internship,
            type: "internship"
        }));

        res.json([...myJobs, ...myInternships]);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load your opportunities"
        });
    }
});

router.post("/opportunities", async (req, res) => {
    try {
        const {
            type,
            title,
            company,
            location,
            description,
            salary,
            skills
        } = req.body;

        if (!type || !title || !company || !location || !description) {
            return res.status(400).json({
                message: "Please complete all required fields"
            });
        }

        if (!["job", "internship"].includes(type)) {
            return res.status(400).json({
                message: "Invalid opportunity type"
            });
        }

        const collection = type === "job"
            ? "jobs"
            : "internships";

        const newOpportunity = await createRecord(collection, {
            title,
            company,
            location,
            description,
            salary: salary || "Not specified",
            skills: Array.isArray(skills) ? skills : [],
            recruiterId: req.user.id,
            recruiterName: req.user.name,
            active: true
        });

        res.status(201).json({
            message: "Opportunity created successfully",
            opportunity: newOpportunity
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to create opportunity"
        });
    }
});

router.put("/opportunities/:type/:id", async (req, res) => {
    try {
        const { type, id } = req.params;

        if (!["job", "internship"].includes(type)) {
            return res.status(400).json({
                message: "Invalid opportunity type"
            });
        }

        const collection = type === "job"
            ? "jobs"
            : "internships";

        const opportunity = await findRecord(collection, id);

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        if (opportunity.recruiterId !== req.user.id) {
            return res.status(403).json({
                message: "You cannot edit this opportunity"
            });
        }

        const updatedOpportunity = await updateRecord(
            collection,
            id,
            req.body
        );

        res.json({
            message: "Opportunity updated successfully",
            opportunity: updatedOpportunity
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update opportunity"
        });
    }
});

router.delete("/opportunities/:type/:id", async (req, res) => {
    try {
        const { type, id } = req.params;

        if (!["job", "internship"].includes(type)) {
            return res.status(400).json({
                message: "Invalid opportunity type"
            });
        }

        const collection = type === "job"
            ? "jobs"
            : "internships";

        const opportunity = await findRecord(collection, id);

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        if (opportunity.recruiterId !== req.user.id) {
            return res.status(403).json({
                message: "You cannot delete this opportunity"
            });
        }

        await deleteRecord(collection, id);

        res.json({
            message: "Opportunity deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete opportunity"
        });
    }
});

router.get("/applications", async (req, res) => {
    try {
        const applications = await readData("applications");

        const myApplicants = applications.filter(
            application => application.recruiterId === req.user.id
        );

        res.json(myApplicants);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load applicants"
        });
    }
});

router.patch("/applications/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Applied",
            "Shortlisted",
            "Interview",
            "Hired",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        const application = await findRecord(
            "applications",
            req.params.id
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        if (application.recruiterId !== req.user.id) {
            return res.status(403).json({
                message: "You cannot update this application"
            });
        }

        if (application.status === "Withdrawn") {
            return res.status(400).json({
                message: "Withdrawn application cannot be updated"
            });
        }

        const updatedApplication = await updateRecord(
            "applications",
            application.id,
            { status }
        );

        res.json({
            message: "Application status updated",
            application: updatedApplication
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update application status"
        });
    }
});

module.exports = router;