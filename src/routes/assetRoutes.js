const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const { uploadVideo } = require('../middleware/upload'); 

// GET /assets (Home Feed)
router.get('/assets', assetController.getAllAssets);

// GET /search (Search)
router.get('/search', assetController.searchAssets);

// POST /upload (Upload Video)
router.post('/upload', uploadVideo.single('video'), assetController.uploadAsset); 

// DELETE /assets/:id
router.delete('/assets/:id', assetController.deleteAsset);

// ✅ GANTI JADI INI (Gabungkan URL yang benar dengan Fungsi yang benar):
router.post('/assets/:id/download', assetController.trackDownload);

module.exports = router;