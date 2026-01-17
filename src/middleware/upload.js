// src/middleware/upload.js
const multer = require('multer');
const path = require('path');

// === CONFIG UPLOAD VIDEO ===
const videoStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Simpan video di folder uploads/assets (Pastikan folder ini ada!)
        cb(null, 'uploads/assets/');
    },
    filename: (req, file, cb) => {
        // Nama file unik: timestamp + nama asli
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const videoFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Bukan file video!'), false);
    }
};

// Export konfigurasi video biar bisa dipanggil di routes
exports.uploadVideo = multer({ 
    storage: videoStorage,
    limits: { fileSize: 100 * 1024 * 1024 }, // Maks 100MB
    fileFilter: videoFilter
});


// === CONFIG UPLOAD FOTO PROFIL ===
const profileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/profiles/');
    },
    filename: (req, file, cb) => {
        const userId = req.params.id || 'temp';
        cb(null, `profile-${userId}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const imageFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Hanya boleh upload gambar!'), false);
    }
};

// Export konfigurasi foto
exports.uploadProfile = multer({ 
    storage: profileStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Maks 5MB
    fileFilter: imageFilter
});