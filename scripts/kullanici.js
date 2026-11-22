// Kullanıcı ekleme / şifre değiştirme aracı
// Kullanım:
//   node scripts/kullanici.js <kullanici_adi> <yeni_sifre> ["Ad Soyad"]
// Kullanıcı varsa şifresi değişir, yoksa yeni kullanıcı oluşturulur.
const db = require('../config/db');
const { sifreHashle } = require('../controllers/authController');

(async () => {
    const [kadi, sifre, adSoyad] = process.argv.slice(2);
    if (!kadi || !sifre) {
        console.log('Kullanım: node scripts/kullanici.js <kullanici_adi> <yeni_sifre> ["Ad Soyad"]');
        process.exit(1);
    }
    if (sifre.length < 8) {
        console.log('❌ Şifre en az 8 karakter olmalı.');
        process.exit(1);
    }
    try {
        const hash = sifreHashle(sifre);
        const [r] = await db.query(
            `INSERT INTO tbl_kullanicilar (kullanici_adi, sifre, ad_soyad) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE sifre = VALUES(sifre), ad_soyad = COALESCE(?, ad_soyad)`,
            [kadi, hash, adSoyad || kadi, adSoyad || null]
        );
        console.log(r.affectedRows === 1 ? `✅ Kullanıcı oluşturuldu: ${kadi}` : `✅ Şifre güncellendi: ${kadi}`);
    } catch (e) {
        console.error('❌ Hata:', e.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
})();
