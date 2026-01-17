// src/controllers/userController.js
const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// GET Profile
// src/controllers/userController.js
exports.getUserProfile = (req, res) => {
    const userId = req.params.id;
    const sqlUser = `SELECT user_id, username, email, full_name, bio, profile_photo, location FROM users WHERE user_id = ?`;

    // === UPDATE QUERY ASET DISINI (TAMBAH JOIN TAGS) ===
    const sqlAssets = `
        SELECT assets.*, 
        GROUP_CONCAT(asset_tags.tag_name SEPARATOR ', ') as tags 
        FROM assets 
        LEFT JOIN asset_tags ON assets.asset_id = asset_tags.asset_id
        WHERE assets.user_id = ? 
        GROUP BY assets.asset_id
        ORDER BY assets.uploaded_at DESC
    `;
    // ===================================================

    db.query(sqlUser, [userId], (err, userResults) => {
        if (err || userResults.length === 0) return res.status(404).json({ error: true, message: 'User tidak ditemukan' });

        db.query(sqlAssets, [userId], (err, assetResults) => {
            if (err) return res.status(500).json({ error: true, message: 'DB Error' });
            res.json({ error: false, message: 'Berhasil ambil profil', user: userResults[0], assets: assetResults });
        });
    });
};

// UPDATE Profile
exports.updateUserProfile = (req, res) => {
    const userId = req.params.id;
    const { full_name, username, bio, location } = req.body;
    const checkSql = 'SELECT user_id FROM users WHERE username = ? AND user_id != ?';

    db.query(checkSql, [username, userId], (err, results) => {
        if (err) return res.status(500).json({ error: true, message: 'DB Error Check' });

        // Kalau ketemu hasilnya, berarti username udah dipake orang lain
        if (results.length > 0) {
            return res.status(400).json({ error: true, message: 'Username sudah dipakai! Ganti yang lain.' });
        }

        // 2. KALO AMAN (Kosong), BARU KITA UPDATE
        const updateSql = `UPDATE users SET full_name = ?, username = ?, bio = ?, location = ? WHERE user_id = ?`;
        
        db.query(updateSql, [full_name, username, bio, location, userId], (err) => {
            if (err) return res.status(500).json({ error: true, message: 'Gagal update' });
            
            // Sukses!
            res.json({ error: false, message: 'Profil berhasil diperbarui!' });
        });
    });
};


// UPLOAD Photo
exports.uploadProfilePhoto = (req, res) => {
    const userId = req.params.id;
    if (!req.file) return res.status(400).json({ error: true, message: 'Tidak ada gambar!' });

    const newFilePath = 'uploads/profiles/' + req.file.filename;
    
    // Cari foto lama buat dihapus
    db.query('SELECT profile_photo FROM users WHERE user_id = ?', [userId], (err, results) => {
        if (!err && results.length > 0 && results[0].profile_photo) {
            fs.unlink(path.join(__dirname, '../../', results[0].profile_photo), () => {});
        }
        
        // Update DB
        db.query('UPDATE users SET profile_photo = ? WHERE user_id = ?', [newFilePath, userId], (err) => {
            if (err) return res.status(500).json({ error: true, message: 'DB Error' });
            res.json({ error: false, message: 'Foto berhasil diperbarui!', new_photo: newFilePath });
        });
    });
};

// DELETE Photo
exports.deleteProfilePhoto = (req, res) => {
    const userId = req.params.id;
    db.query('SELECT profile_photo FROM users WHERE user_id = ?', [userId], (err, results) => {
        if (err || !results[0]?.profile_photo) return res.json({ error: false, message: 'Tidak ada foto.' });

        fs.unlink(path.join(__dirname, '../../', results[0].profile_photo), () => {
            db.query('UPDATE users SET profile_photo = NULL WHERE user_id = ?', [userId], () => {
                res.json({ error: false, message: 'Foto dihapus.' });
            });
        });
    });
};