// src/middleware/auth.js
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'kuncirahasiaclipvault123'; // Pastikan sama dengan controller

exports.verifyToken = (req, res, next) => {
    // Ambil token dari header Authorization: Bearer <token>
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: true, message: 'Akses ditolak (Token hilang)' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: true, message: 'Token tidak valid' });
        req.user = user; // Simpan data user di request
        next();
    });
};

exports.checkOwnership = (req, res, next) => {
    // Cek apakah ID di parameter URL sama dengan ID di Token
    const urlUserId = parseInt(req.params.id);
    const tokenUserId = req.user.id;

    if (urlUserId !== tokenUserId) {
        return res.status(403).json({ error: true, message: 'Anda tidak berhak mengedit data orang lain!' });
    }
    next();
};