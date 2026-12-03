const express = require("express");

const {
    readData,
    createRecord,
    findRecord,
    updateRecord
} = require("../db");

const { authenticate, authorize } = require("../middleware");

const router = express.Router();

router.get("/opportunities", async (req, res) => {
    try {
        const jobs = await readData("jobs");
        const internships = await readData("internships");

        const allOpportunities = [
            ...jobs.filter(item => item.active).map(item => ({
                ...item,
                type: "job"
            })),

            ...internships.filter(item => item.active).map(item => ({
                ...item,
                type: "internship"
            }))
        ];

        res.json(allOpportunities);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load opportunities"
        });
    }
});

router.get("/opportunities/:type/:id", async (req, res) => {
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

        if (!opportunity || !opportunity.active) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.json({
            ...opportunity,
            type
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to load opportunity"
        });
    }
});

router.use(authenticate);
router.use(authorize("student"));

router.post("/applications", async (req, res) => {
    try {
        const {
            opportunityId,
            opportunityType
        } = req.body;

        if (!opportunityId || !opportunityType) {
            return res.status(400).json({
                message: "Opportunity information is required"
            });
        }

        if (!["job", "internship"].includes(opportunityType)) {
            return res.status(400).json({
                message: "Invalid opportunity type"
            });
        }

        const collection = opportunityType === "job"
            ? "jobs"
            : "internships";

        const opportunity = await findRecord(
            collection,
            opportunityId
        );

        if (!opportunity || !opportunity.active) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        const applications = await readData("applications");

        const alreadyApplied = applications.find(application =>
            application.studentId === req.user.id &&
            application.opportunityId === opportunityId &&
            application.status !== "Withdrawn"
        );

        if (alreadyApplied) {
            return res.status(409).json({
                message: "You have already applied for this opportunity"
            });
        }

        const newApplication = await createRecord("applications", {
            studentId: req.user.id,
            studentName: req.user.name,
            opportunityId,
            opportunityType,
            opportunityTitle: opportunity.title,
            company: opportunity.company,
            recruiterId: opportunity.recruiterId,
            status: "Applied"
        });

        res.status(201).json({
            message: "Application submitted successfully",
            application: newApplication
        });

    } catch (error) {
        res.status(500).json({
            message: "Application submission failed"
        });
    }
});

router.get("/applications", async (req, res) => {
    try {
        const applications = await readData("applications");

        const myApplications = applications.filter(
            application => application.studentId === req.user.id
        );

        res.json(myApplications);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load applications"
        });
    }
});

router.patch("/applications/:id/withdraw", async (req, res) => {
    try {
        const application = await findRecord(
            "applications",
            req.params.id
        );

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        if (application.studentId !== req.user.id) {
            return res.status(403).json({
                message: "You cannot withdraw another student's application"
            });
        }

        if (application.status === "Withdrawn") {
            return res.status(400).json({
                message: "Application is already withdrawn"
            });
        }

        const updatedApplication = await updateRecord(
            "applications",
            application.id,
            {
                status: "Withdrawn"
            }
        );

        res.json({
            message: "Application withdrawn successfully",
            application: updatedApplication
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to withdraw application"
        });
    }
});

module.exports = router;