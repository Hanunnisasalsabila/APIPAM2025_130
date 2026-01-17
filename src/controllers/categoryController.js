// src/controllers/categoryController.js
const db = require('../config/database');

exports.getAllCategories = (req, res) => {
    const sql = 'SELECT category_id, category_name, icon FROM categories ORDER BY category_name ASC';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: true });
        res.json({ error: false, categories: results });
    });
};