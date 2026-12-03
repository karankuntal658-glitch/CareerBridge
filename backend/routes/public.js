const express = require("express");

const {
    readData,
    createRecord
} = require("../db");

const router = express.Router();

router.get("/companies", async (req, res) => {
    try {
        const companies = await readData("companies");

        res.json(companies);

    } catch (error) {
        res.status(500).json({
            message: "Unable to load companies"
        });
    }
});

router.post("/messages", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const newMessage = await createRecord("messages", {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            message: message.trim()
        });

        res.status(201).json({
            message: "Your message has been sent successfully",
            record: newMessage
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to send message"
        });
    }
});

module.exports = router;