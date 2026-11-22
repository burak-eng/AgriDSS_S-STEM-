// DOSYA: controllers/authController.js — giriş / çıkış / oturum kontrolü
const crypto = require('crypto');
const db = require('../config/db');
const { ANA_SAYFA } = require('../services/kapsam');

// --- Şifre hash yardımcıları (scrypt, ek paket gerektirmez) ---
// Saklama biçimi: scrypt$<salt hex>$<hash hex>
function sifreHashle(sifre) {
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(sifre, salt, 64);
    return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function sifreDogrula(sifre, kayitli) {
    if (!kayitli) return false;
    if (!kayitli.startsWith('scrypt$')) {
        // Eski düz metin kayıt: sabit zamanlı karşılaştır
        const a = Buffer.from(String(sifre)), b = Buffer.from(String(kayitli));
        return a.length === b.length && crypto.timingSafeEqual(a, b);
    }
    const [, saltHex, hashHex] = kayitli.split('$');
    const beklenen = Buffer.from(hashHex, 'hex');
    const hesaplanan = crypto.scryptSync(String(sifre), Buffer.from(saltHex, 'hex'), beklenen.length);
    return crypto.timingSafeEqual(beklenen, hesaplanan);
}

// --- Basit kaba kuvvet koruması: IP başına 15 dakikada 10 hatalı deneme ---
const denemeler = new Map();
const PENCERE_MS = 15 * 60 * 1000, LIMIT = 10;

function engelliMi(ip) {
    const k = denemeler.get(ip);
    if (!k || Date.now() - k.ilk > PENCERE_MS) return false;
    return k.sayi >= LIMIT;
}
function hataliDeneme(ip) {
    const k = denemeler.get(ip);
    if (!k || Date.now() - k.ilk > PENCERE_MS) denemeler.set(ip, { ilk: Date.now(), sayi: 1 });
    else k.sayi++;
}

// POST /api/giris
exports.giris = async (req, res) => {
    const ip = req.ip;
    if (engelliMi(ip)) {
        return res.status(429).json({ success: false, message: 'Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.' });
    }
    const { kullanici_adi, sifre } = req.body || {};
    if (!kullanici_adi || !sifre) {
        return res.status(400).json({ success: false, message: 'Kullanıcı adı ve şifre gerekli.' });
    }
    try {
        const [rows] = await db.query(
            `SELECT id, kullanici_adi, sifre, ad_soyad, rol, sehir_id, bolge_no, kooperatif_id
             FROM tbl_kullanicilar WHERE kullanici_adi = ? AND sifre IS NOT NULL`, [kullanici_adi]);
        const k = rows[0];
        if (!k || !sifreDogrula(sifre, k.sifre)) {
            hataliDeneme(ip);
            return res.status(401).json({ success: false, message: 'Kullanıcı adı veya şifre hatalı.' });
        }
        // Düz metin şifre kaldıysa ilk başarılı girişte hash'e çevir
        if (!k.sifre.startsWith('scrypt$')) {
            await db.query('UPDATE tbl_kullanicilar SET sifre = ? WHERE id = ?', [sifreHashle(sifre), k.id]);
        }
        denemeler.delete(ip);
        req.session.regenerate(err => {
            if (err) return res.status(500).json({ success: false, message: 'Oturum açılamadı.' });
            req.session.kullanici = {
                id: k.id, kullanici_adi: k.kullanici_adi, ad_soyad: k.ad_soyad || k.kullanici_adi,
                rol: k.rol, sehir_id: k.sehir_id, bolge_no: k.bolge_no, kooperatif_id: k.kooperatif_id
            };
            res.json({ success: true, kullanici: req.session.kullanici, yonlendir: ANA_SAYFA[k.rol] || '/' });
        });
    } catch (error) {
        console.error('Giriş hatası:', error.message);
        res.status(500).json({ success: false, message: 'Sunucu hatası.' });
    }
};

// POST /api/cikis
exports.cikis = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('agridss.sid');
        res.json({ success: true });
    });
};

// GET /api/ben
exports.ben = (req, res) => res.json({ success: true, kullanici: req.session.kullanici, ana_sayfa: ANA_SAYFA[req.session.kullanici.rol] || '/' });

// Ara katman: yalnızca belirtilen rollere izin ver (admin her zaman geçer)
exports.rolGerekli = (...roller) => (req, res, next) => {
    const rol = req.session.kullanici && req.session.kullanici.rol;
    if (rol === 'admin' || roller.includes(rol)) return next();
    if (req.originalUrl.startsWith('/api/')) return res.status(403).json({ success: false, message: 'Bu işlem için yetkiniz yok.' });
    res.redirect(ANA_SAYFA[rol] || '/login');
};

// Ara katman: oturum yoksa sayfaları /login'e, API'leri 401'e yönlendir
exports.oturumGerekli = (req, res, next) => {
    if (req.session && req.session.kullanici) return next();
    if (req.path.startsWith('/api/')) return res.status(401).json({ success: false, message: 'Oturum gerekli.' });
    res.redirect('/login');
};

exports.sifreHashle = sifreHashle;
