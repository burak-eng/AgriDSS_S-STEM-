// DOSYA: controllers/dashboardController.js

// Veritabanı bağlantını çağır
const db = require('../config/db');

exports.getDashboardVerileri = async (req, res) => {
    try {
        // İŞTE BURASI BACKEND! 
        // Veritabanından verileri çekiyoruz (Örnek sorgular)

        // 1. Baraj Doluluklarını Çek
        const [barajlar] = await db.execute("SELECT * FROM barajlar");

        // 2. Senin "turkiye_yapisi" verini de buradan gönderebiliriz (Opsiyonel)
        // Şimdilik frontend'deki yapıyı bozmuyoruz ama veriler buradan gitmeli.

        res.json({
            success: true,
            mesaj: "Veriler sunucudan başarıyla çekildi",
            baraj_verileri: barajlar,
            // İleride buraya başka veriler de ekleyeceğiz
        });

    } catch (error) {
        console.error("Controller Hatası:", error);
        res.status(500).json({ success: false, mesaj: "Sunucu hatası!" });
    }
};
// --- MEVCUT KODLARININ ALTINA EKLE ---

// BARAJ SİLME (DELETE)
exports.barajSil = async (req, res) => {
    const { id } = req.params; // Silinecek barajın ID'si

    try {
        // Gerçek tablo ismin: tbl_su_kaynaklari
        await db.query("DELETE FROM tbl_su_kaynaklari WHERE id = ?", [id]);
        res.json({ success: true, message: "Baraj başarıyla silindi." });
    } catch (err) {
        console.error("Silme Hatası:", err);
        res.status(500).json({ success: false, message: "Silinemedi." });
    }
};

// BARAJ GÜNCELLEME (UPDATE) - Örneğin doluluk oranını değiştirme
exports.barajGuncelle = async (req, res) => {
    const { id } = req.params;
    const { yeni_doluluk } = req.body;

    try {
        await db.query("UPDATE tbl_su_kaynaklari SET kapasite_doluluk_orani = ? WHERE id = ?", [yeni_doluluk, id]);
        res.json({ success: true, message: "Veri güncellendi." });
    } catch (err) {
        console.error("Güncelleme Hatası:", err);
        res.status(500).json({ success: false, message: "Güncellenemedi." });
    }
};
// --- TARLALAR SAYFASI İÇİN VERİ ÇEKME ---
exports.getTarlalar = async (req, res) => {
    try {
        // Tarlaları, Ürünleri ve Su Kaynaklarını birleştiriyoruz (JOIN)
        const sql = `
            SELECT 
                p.parsel_no,
                p.ilce,
                p.alan_da,
                p.egim,
                u.urun_adi,
                s.kaynak_adi as su_kaynagi
            FROM tbl_parseller p
            LEFT JOIN tbl_urun_katalog u ON p.urun_id = u.id
            LEFT JOIN tbl_su_kaynaklari s ON p.en_yakin_su_id = s.id
        `;

        const [sonuc] = await db.query(sql);
        res.json({ success: true, tarlalar: sonuc });

    } catch (err) {
        console.error("Tarla Hatası:", err);
        res.status(500).json({ success: false, message: "Veri çekilemedi" });
    }
};