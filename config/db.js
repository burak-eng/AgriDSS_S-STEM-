// config/db.js - DÜZELTİLMİŞ HALİ

// İŞTE EKSİK OLAN SATIR BU:
const mysql = require('mysql2');

require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'agridss_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Promise yapısını dışarı açıyoruz
module.exports = pool.promise();