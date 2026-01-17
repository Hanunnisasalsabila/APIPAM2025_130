// server.js (Versi Modular & Support folder SRC)
const express = require('express');
const bodyParser = require('body-parser'); // Pastikan ini terinstall
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// 1. Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 2. Folder Static (Akses Gambar/Video)
// Ini sudah benar: mengakses folder uploads di root
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 3. Routing Modular
// ⚠️ PERBAIKAN DISINI: Kita harus masuk ke folder 'src' dulu!
const apiRoutes = require('./src/routes/api'); 
app.use('/', apiRoutes); 

// Cek Server Hidup
app.get('/', (req, res) => {
    res.send('Server ClipVault Berjalan! 🚀');
});

// 4. Jalankan Server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n===================================================`);
    console.log(`🚀 SERVER CLIPVAULTSERVER NYALA!`);
    console.log(`📂 Storage: ${path.join(__dirname, 'uploads')}`);
    console.log(`📡 Gunakan IP Wi-Fi Laptopmu di Android (Port ${PORT})`);
    console.log(`===================================================\n`);
});