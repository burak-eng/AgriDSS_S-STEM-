require('dotenv').config({ quiet: true });
const mysql = require('mysql2');

// Bağlantı ayarları .env dosyasından okunur
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'agridss_db',
    charset: 'utf8mb4',
    decimalNumbers: true, // DECIMAL kolonlar string yerine sayı olarak gelsin
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool.promise();
