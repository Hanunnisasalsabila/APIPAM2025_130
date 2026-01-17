// src/routes/user.routes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { uploadProfile } = require('../middleware/upload');
const { verifyToken, checkOwnership } = require('../middleware/auth');

// GET /api/users/:id (Public - siapa aja bisa lihat profil orang)
router.get('/:id', userController.getUserProfile);

// PUT (Edit Profil - Langsung panggil controller)
router.put('/:id', userController.updateUserProfile);

// POST (Upload Foto - Langsung panggil upload & controller)
router.post('/:id/photo', uploadProfile.single('photo'), userController.uploadProfilePhoto);

// DELETE (Hapus Foto - Langsung panggil controller)
router.delete('/:id/photo', userController.deleteProfilePhoto);

module.exports = router;