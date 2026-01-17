//Koneksi Database
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'clipvault_db'
});

db.connect((err) => {
    if (err) {
        console.error('❌ Gagal konek ke Database:', err);
        return;
    }
    console.log('✅ Berhasil konek ke Database MySQL (clipvault_db)');
});

module.exports = db;