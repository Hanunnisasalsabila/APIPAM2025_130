// src/controllers/assetController.js
const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// UPLOAD Video (Fungsi ini dipanggil sebagai 'uploadAsset' di routes)
exports.uploadAsset = (req, res) => {
    console.log("\n➡️  UPLOAD REQUEST");
    if (!req.file) return res.status(400).json({ error: true, message: 'File wajib!' });

    const { user_id, title, description, category_id, tags } = req.body;
    if (!user_id || !title || !category_id) return res.status(400).json({ error: true, message: 'Data kurang!' });
    
    //Simpan Metadata ke Tabel ASSETS

    const filePath = 'uploads/assets/' + req.file.filename;
    const sql = `INSERT INTO assets (user_id, category_id, title, description, file_path, file_size, file_type) VALUES (?, ?, ?, ?, ?, ?, ?)`;

    db.query(sql, [user_id, category_id, title, description, filePath, req.file.size, req.file.mimetype], (err, result) => {
        if (err) return res.status(500).json({ error: true, message: 'DB Error' });

        const newAssetId = result.insertId;
        
        // Simpan Tags
        if (tags) {
            const tagArray = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
            tagArray.forEach(tag => {
                db.query(`INSERT INTO asset_tags (asset_id, tag_name) VALUES (?, ?)`, [newAssetId, tag]);
            });
        }
        res.json({ error: false, message: 'Upload Berhasil!', asset_id: newAssetId });
    });
};

// GET All Assets
exports.getAllAssets = (req, res) => {
    // Kita pakai LEFT JOIN ke asset_tags dan GROUP_CONCAT biar tags muncul "tag1,tag2,tag3"
    const sql = `
        SELECT assets.*, users.username, users.profile_photo, 
        GROUP_CONCAT(asset_tags.tag_name SEPARATOR ', ') as tags
        FROM assets 
        JOIN users ON assets.user_id = users.user_id 
        LEFT JOIN asset_tags ON assets.asset_id = asset_tags.asset_id
        GROUP BY assets.asset_id
        ORDER BY assets.uploaded_at DESC
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err); // Biar kelihatan kalau ada error SQL
            return res.status(500).json({ error: true, message: 'DB Error' });
        }
        res.json({ error: false, message: 'Success', assets: results });
    });
};

// === SEARCH ASSETS (REVISI: Support Tags Sesuai REQ-17 & REQ-18) ===
exports.searchAssets = (req, res) => {
    const keyword = req.query.q || "";
    const categoryId = req.query.category_id;

    if (!keyword && !categoryId) {
        return res.json({ error: false, assets: [] });
    }

    const searchQuery = `%${keyword}%`;
    
    // Kita pakai DISTINCT supaya kalau tag-nya double (misal judul "anime", tag "anime"), 
    // videonya gak muncul 2 kali.
    let sql = `
        SELECT assets.*, users.username, users.profile_photo, categories.category_name,
        GROUP_CONCAT(asset_tags.tag_name SEPARATOR ', ') as tags
        FROM assets 
        JOIN users ON assets.user_id = users.user_id 
        LEFT JOIN categories ON assets.category_id = categories.category_id
        LEFT JOIN asset_tags ON assets.asset_id = asset_tags.asset_id
        WHERE (
            assets.title LIKE ? OR 
            assets.description LIKE ? OR 
            users.username LIKE ? OR
            asset_tags.tag_name LIKE ?
        )
    `;

    // Parameter urutannya harus sama dengan tanda tanya (?) di atas
    let params = [searchQuery, searchQuery, searchQuery, searchQuery];

    if (categoryId) {
        sql += ` AND assets.category_id = ?`;
        params.push(categoryId);
    }

    sql += ` GROUP BY assets.asset_id ORDER BY assets.uploaded_at DESC`;

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("❌ Error Search:", err);
            return res.status(500).json({ error: true, message: 'Database Error' });
        }
        res.json({ error: false, message: 'Search berhasil', assets: results });
    });
};

// DELETE Asset
exports.deleteAsset = (req, res) => {
    const assetId = req.params.id;

    // 1. Cari File-nya dulu
    db.query('SELECT file_path FROM assets WHERE asset_id = ?', [assetId], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ error: true, message: 'Not Found' });

        const filePath = results[0].file_path;

        // 2. HAPUS TAGS DULU (Manual Cascade)
        db.query('DELETE FROM asset_tags WHERE asset_id = ?', [assetId], (err) => {
            if (err) {
                // Jangan stop, lanjut aja coba hapus asetnya
                console.log("Gagal hapus tags atau tidak ada tags");
            }

            // 3. BARU HAPUS ASETNYA
            db.query('DELETE FROM assets WHERE asset_id = ?', [assetId], (err) => {
                if (err) return res.status(500).json({ error: true, message: 'Gagal hapus DB' });

                // 4. Hapus File Fisik (REQ-37)
                fs.unlink(path.join(__dirname, '../../', filePath), (err) => {
                    if (err) console.log("Gagal hapus file fisik: " + err);
                });

                res.json({ error: false, message: 'Video berhasil dihapus' });
            });
        });
    });
};

// DOWNLOAD Counter
exports.incrementDownloadCount = (req, res) => {
    const assetId = req.params.id;
    db.query('UPDATE assets SET download_count = download_count + 1 WHERE asset_id = ?', [assetId], (err) => {
        if (err) return res.status(500).json({ error: true });
        res.json({ error: false, message: 'Counted' });
    });
};

// src/controllers/assetController.js

exports.trackDownload = (req, res) => {
    const assetId = req.params.id;
    const userId = req.body.user_id; // Android akan kirim User ID
    const ipAddress = req.ip || req.connection.remoteAddress; // Otomatis ambil IP

    if (!userId) {
        return res.status(400).json({ error: true, message: "User ID diperlukan" });
    }

    // 1. Masukkan ke tabel history 'downloads'
    const sqlInsert = `INSERT INTO downloads (user_id, asset_id, ip_address, downloaded_at) VALUES (?, ?, ?, NOW())`;

    db.query(sqlInsert, [userId, assetId, ipAddress], (err, result) => {
        if (err) {
            console.error("Gagal insert download:", err);
            return res.status(500).json({ error: true, message: "DB Error" });
        }

        // 2. Update jumlah download di tabel 'assets' (Increment +1)
        const sqlUpdate = `UPDATE assets SET download_count = download_count + 1 WHERE asset_id = ?`;
        
        db.query(sqlUpdate, [assetId], (err) => {
            if (err) console.error("Gagal update counter:", err);
            
            // Sukses lapor
            res.json({ error: false, message: "Download tercatat" });
        });
    });
};