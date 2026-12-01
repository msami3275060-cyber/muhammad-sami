
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Contact = require("../models/Contact");
const protectAdmin = require("../middleware/authMiddleware");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (
            email.trim().toLowerCase() !==
            process.env.ADMIN_EMAIL.trim().toLowerCase()
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // DEBUG: Check JWT secret
        console.log(
            "Login JWT Secret Loaded:",
            !!process.env.JWT_SECRET
        );

        const token = jwt.sign(
            { role: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.json({
            success: true,
            message: "Admin login successful",
            token
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
});

// GET ALL CONTACT MESSAGES (ADMIN ONLY)
router.get("/messages", protectAdmin, async (req, res) => {
    try {
        const messages = await Contact.find().sort({
            createdAt: -1
        });

        return res.json({
            success: true,
            count: messages.length,
            messages
        });

    } catch (error) {
        console.error("Fetch Messages Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch messages"
        });
    }
});

router.delete("/messages/:id", protectAdmin, async (req, res) => {
    try {
        const deletedMessage = await Contact.findByIdAndDelete(
            req.params.id
        );

        if (!deletedMessage) {
            return res.status(404).json({
                success: false,
                message: "Message not found"
            });
        }

        return res.json({
            success: true,
            message: "Message deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete message"
        });
    }
});

// MARK MESSAGE AS READ
router.patch("/messages/:id/read", protectAdmin, async (req, res) => {
    try {
        const updatedMessage = await Contact.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );

        if (!updatedMessage) {
            return res.status(404).json({
                success: false,
                message: "Message not found"
            });
        }

        return res.json({
            success: true,
            message: "Message marked as read",
            data: updatedMessage
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update message"
        });
    }
});

module.exports = router;
