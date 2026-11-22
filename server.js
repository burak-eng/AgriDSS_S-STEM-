require('dotenv').config({ quiet: true });
const express = require('express');
const session = require('express-session');
const path = require('path');
const { exec } = require('child_process');

const authController = require('./controllers/authController');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

if (!process.env.SESSION_SECRET) {
    console.warn('⚠️  .env içinde SESSION_SECRET yok; geçici bir anahtar kullanılıyor (yeniden başlatınca oturumlar düşer).');
}

// 1. ORTAK AYARLAR
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET || require('crypto').randomBytes(32).toString('hex'),
    name: 'agridss.sid',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 } // 8 saat
}));

// 2. GİRİŞ GEREKTİRMEYEN KISIMLAR (giriş sayfası ve stil dosyası)
app.get('/login', (req, res) => {
    if (req.session.kullanici) return res.redirect('/');
    res.sendFile(path.join(__dirname, 'views/login.html'));
});
app.post('/api/giris', authController.giris);
app.post('/api/cikis', authController.cikis);
app.use('/css', express.static(path.join(__dirname, 'public/css')));

// 3. BURADAN SONRASI OTURUM İSTER
app.use(authController.oturumGerekli);

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', apiRoutes);

// Sayfa -> [dosya, izinli roller] (admin her sayfaya girer)
const { rolGerekli } = authController;
const sayfalar = {
    '/':            ['index',       ['mudurluk']],
    '/panel':       ['index',       ['mudurluk']],
    '/mudurluk':    ['mudurluk',    ['mudurluk']],
    '/kooperatif':  ['kooperatif',  ['kooperatif']],
    '/muhendis':    ['muhendis',    ['muhendis']],
    '/ciftci':      ['ciftci',      ['ciftci']],
    '/rapor':       ['rapor',       ['mudurluk', 'kooperatif', 'muhendis', 'ciftci']],
    '/barajlar':    ['barajlar',    ['mudurluk']],
    '/harita':      ['harita',      ['mudurluk']],
    '/tarlalar':    ['tarlalar',    ['mudurluk', 'kooperatif', 'muhendis']],
    '/planlama':    ['planlama',    ['mudurluk', 'kooperatif', 'muhendis', 'ciftci']],
    '/gecmis-test': ['gecmis-test', ['mudurluk', 'kooperatif', 'muhendis']]
};
for (const [yol, [dosya, roller]] of Object.entries(sayfalar)) {
    app.get(yol, rolGerekli(...roller), (req, res) => res.sendFile(path.join(__dirname, `views/${dosya}.html`)));
}

// 4. 404 ve genel hata yakalayıcı
app.use((req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ success: false, message: 'Böyle bir API yok.' });
    res.status(404).send('Sayfa bulunamadı');
});
app.use((err, req, res, _next) => {
    console.error('Beklenmeyen hata:', err.message);
    res.status(err.status || 500).json({ success: false, message: 'Sunucu hatası.' });
});

// 5. SUNUCUYU BAŞLAT
app.listen(PORT, () => {
    console.log(`🚀 SİSTEM AÇILDI: http://localhost:${PORT}`);
    if (process.env.TARAYICI_AC !== '0') exec(`explorer "http://localhost:${PORT}"`);
});
