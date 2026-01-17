// src/routes/api.js
const express = require('express');
const router = express.Router();

// Import Route Pecahan
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const assetRoutes = require('./assetRoutes');
const categoryRoutes = require('./categoryRoutes');

// === MENGHUBUNGKAN SEMUA ROUTE ===

// 1. Auth (Login/Register)
// Hasil URL: /register, /login
router.use('/', authRoutes); 

// 2. Assets (Home, Search, Upload)
// Hasil URL: /assets, /search, /upload
// Kita mount di root '/' biar path-nya sesuai sama kodingan Android (/upload, /search)
router.use('/', assetRoutes); 

// 3. Categories
// Hasil URL: /categories
router.use('/categories', categoryRoutes);

// 4. Users (Profile)
// Hasil URL: /users/1, /users/1/photo
router.use('/users', userRoutes);

module.exports = router;