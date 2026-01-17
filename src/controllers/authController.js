// src/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const JWT_SECRET = 'kuncirahasiaclipvault123';

exports.register = async (req, res) => {
    console.log("\n➡️  REQUEST REGISTER MASUK!");
    const { username, email, password, full_name } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: true, message: 'Data tidak lengkap!' });
    }

    try {
        const checkQuery = 'SELECT * FROM users WHERE email = ? OR username = ?';
        db.query(checkQuery, [email, username], async (err, results) => {
            if (err) return res.status(500).json({ error: true, message: 'Database Error' });
            if (results.length > 0) return res.status(400).json({ error: true, message: 'Username/Email sudah terdaftar!' });

            console.log("🔒 Sedang mengamankan password...");
            const hashedPassword = await bcrypt.hash(password, 10);

            const insertQuery = 'INSERT INTO users (username, email, password, full_name) VALUES (?, ?, ?, ?)';
            db.query(insertQuery, [username, email, hashedPassword, full_name], (err, result) => {
                if (err) return res.status(500).json({ error: true, message: 'Gagal simpan user' });
                console.log("✅ SUKSES: User baru dibuat!");
                res.json({ error: false, message: 'Registrasi Berhasil! Silakan Login.' });
            });
        });
    } catch (err) {
        res.status(500).json({ error: true, message: 'Server Error Internal' });
    }
};

exports.login = (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT * FROM users WHERE email = ?';

    db.query(sql, [email], async (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ error: true, message: 'Email tidak ditemukan' });

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: true, message: 'Password salah!' });

        const token = jwt.sign({ id: user.user_id, username: user.username }, JWT_SECRET);
        res.json({
            error: false, message: 'Login Berhasil', token,
            user: { id: user.user_id, username: user.username, email: user.email, full_name: user.full_name, photo: user.profile_photo }
        });
    });
};