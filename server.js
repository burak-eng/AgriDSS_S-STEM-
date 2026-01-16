require('dotenv').config(); // Ayarları yükle
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { exec } = require('child_process'); // Tarayıcıyı otomatik açmak için

const app = express();
const PORT = process.env.PORT || 3001; // Port 3001 olsun

// 1. AYARLAR (Middleware)
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Dosyaların (HTML, CSS, JS) yerlerini gösteriyoruz
// Bu satırlar sayesinde tarayıcı dosyaları bulabilir
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));
app.use(express.static(__dirname));

const apiRoutes = require('./routes/apiRoutes');
app.use('/api', apiRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/index.html'));
});

// Diğer sayfaların yönlendirmeleri
app.get('/panel', (req, res) => res.sendFile(path.join(__dirname, 'views/index.html')));
app.get('/barajlar', (req, res) => res.sendFile(path.join(__dirname, 'views/barajlar.html')));
app.get('/tarlalar', (req, res) => res.sendFile(path.join(__dirname, 'views/tarlalar.html')));
app.get('/planlama', (req, res) => res.sendFile(path.join(__dirname, 'views/planlama.html')));
app.get('/harita', (req, res) => res.sendFile(path.join(__dirname, 'views/harita.html')));

// 4. SUNUCUYU BAŞLAT
app.listen(PORT, () => {
    console.log(`🚀 SİSTEM AÇILDI: http://localhost:${PORT}`);
    // Otomatik olarak tarayıcıyı aç
    exec(`explorer "http://localhost:${PORT}"`);
});