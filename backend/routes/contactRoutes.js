
const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");

// Save contact message
router.post("/", async (req, res) => {
    try {
        const { name, email, service, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const newContact = new Contact({
            name,
            email,
            service,
            message
        });

        await newContact.save();

        res.status(201).json({
            success: true,
            message: "Message saved successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
