const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();

const { readData, writeData, createRecord } = require('../db');
const { authenticate } = require('../middleware');

router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password, role, company } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all required fields.'
            });
        }

        if (!['student', 'recruiter'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Choose student or recruiter role.'
            });
        }

        if (!/^[A-Za-z ]{2,}$/.test(name.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain letters and spaces only.'
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();

        if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a Gmail address ending with @gmail.com.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters.'
            });
        }

        const users = await readData('users');

        if (users.some(user => user.email.toLowerCase() === cleanEmail)) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        const newUser = await createRecord('users', {
            name: name.trim(),
            email: cleanEmail,
            password: await bcrypt.hash(password, 10),
            role,
            company: role === 'recruiter' ? (company || '').trim() : '',
            active: true,
            skills: []
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful. Please login.',
            user: safeUser(newUser)
        });

    } catch (error) {
        next(error);
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const { email, password, role } = req.body;

        const cleanEmail = String(email || '').trim().toLowerCase();
        const users = await readData('users');

        const user = users.find(
            item => item.email.toLowerCase() === cleanEmail
        );

        if (!user || !await bcrypt.compare(password || '', user.password)) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect email or password.'
            });
        }

        if (role && user.role !== role) {
            return res.status(403).json({
                success: false,
                message: `This account is registered as ${user.role}. Please select the correct role.`
            });
        }

        if (!user.active) {
            return res.status(403).json({
                success: false,
                message: 'Your account is disabled.'
            });
        }

        const token = `cb-${Date.now()}-${Math.random().toString(36).slice(2)}`;

        await createRecord('sessions', {
            token,
            userId: user.id
        });

        res.json({
            success: true,
            message: 'Login successful.',
            token,
            user: safeUser(user)
        });

    } catch (error) {
        next(error);
    }
});

router.get('/me', authenticate, (req, res) => {
    res.json({
        success: true,
        user: safeUser(req.user)
    });
});

router.post('/logout', authenticate, async (req, res, next) => {
    try {
        const sessions = await readData('sessions');

        await writeData(
            'sessions',
            sessions.filter(session => session.token !== req.token)
        );

        res.json({
            success: true,
            message: 'Logged out.'
        });

    } catch (error) {
        next(error);
    }
});

function safeUser(user) {
    const { password, ...details } = user;
    return details;
}

module.exports = router;