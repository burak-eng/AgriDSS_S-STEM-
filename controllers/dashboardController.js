// DOSYA: controllers/dashboardController.js
// Sorgular agridss_db şemasına (agridss_db (4).sql) göre yazılmıştır.
// Frontend'in beklediği alan adları SQL takma adlarıyla (AS) üretilir.

const db = require('../config/db');
const { parselKapsami } = require('../services/kapsam');

// tbl_sehirler.bolge_id standart 7 bölge numaralandırmasını kullanıyor (1=Marmara ... 7=Güneydoğu)
const BOLGE_CASE = `
    CASE c.bolge_id
        WHEN 1 THEN 'Marmara'
        WHEN 2 THEN 'Ege'
        WHEN 3 THEN 'Akdeniz'
        WHEN 4 THEN 'İç Anadolu'
        WHEN 5 THEN 'Karadeniz'
        WHEN 6 THEN 'Doğu Anadolu'
        WHEN 7 THEN 'Güneydoğu Anadolu'
    END`;

// Şehri olan barajlar için şehir tablosu, olmayanlar için tbl_bolgeler kullanılır.
// Kapasite: 1.000.000 ve üzeri değerler m³ kabul edilip hm³'e çevrilir, diğerleri zaten hm³.
const BARAJ_SQL = `
    SELECT
        s.id,
        s.kaynak_adi AS baraj_adi,
        COALESCE(NULLIF(s.tipi, ''), 'Baraj') AS tipi,
        COALESCE(c.sehir_adi, b.sehir_adi) AS sehir,
        COALESCE(${BOLGE_CASE},
                 CASE WHEN b.bolge_adi = 'Güneydoğu' THEN 'Güneydoğu Anadolu' ELSE b.bolge_adi END) AS bolge,
        CASE WHEN s.max_kapasite_m3 >= 1000000 THEN s.max_kapasite_m3 / 1000000
             ELSE s.max_kapasite_m3 END AS kapasite,
        s.kapasite_doluluk_orani AS doluluk_orani,
        CASE WHEN s.kapasite_doluluk_orani < 30 THEN 'Kritik'
             WHEN s.kapasite_doluluk_orani < 50 THEN 'Dikkat'
             ELSE 'Normal' END AS risk_durumu,
        s.enlem,
        s.boylam
    FROM tbl_su_kaynaklari s
    LEFT JOIN tbl_sehirler c ON c.id = s.sehir_id
    LEFT JOIN tbl_bolgeler b ON b.id = s.bolge_id
    ORDER BY s.id`;

function hataYanit(res, etiket, error, mesaj) {
    console.error(`${etiket}:`, error.message);
    res.status(500).json({ success: false, mesaj, message: mesaj });
}

// GET /api/dashboard
exports.getDashboardVerileri = async (req, res) => {
    try {
        const [barajlar] = await db.query(BARAJ_SQL);
        res.json({ success: true, mesaj: "Veriler sunucudan başarıyla çekildi", baraj_verileri: barajlar });
    } catch (error) {
        hataYanit(res, "Dashboard Hatası", error, "Sunucu hatası!");
    }
};

// GET /api/all-data  (barajlar.html ve tarla.js kullanıyor)
exports.getAllData = async (req, res) => {
    try {
        const [barajlar] = await db.query(BARAJ_SQL);
        const [bolgeler] = await db.query("SELECT id, bolge_adi, sehir_adi, cografi_ozellik FROM tbl_bolgeler ORDER BY id");
        res.json({ success: true, barajlar, bolgeler });
    } catch (error) {
        hataYanit(res, "All-Data Hatası", error, "Veriler çekilemedi.");
    }
};

// POST /api/baraj-ekle
exports.barajEkle = async (req, res) => {
    const { baraj_adi, kapasite, doluluk_orani } = req.body || {};
    const ad = (baraj_adi || '').trim();
    const kap = Number(kapasite);
    const dol = Number(doluluk_orani);

    if (!ad || !Number.isFinite(kap) || kap <= 0 || !Number.isFinite(dol) || dol < 0 || dol > 100) {
        return res.status(400).json({ success: false, message: "Geçersiz veri: ad boş olamaz, kapasite > 0, doluluk 0-100 arası olmalı." });
    }
    try {
        const risk = dol < 30 ? '⚠️ Kritik Seviye' : (dol < 50 ? '⚠️ Dikkat' : '✅ Normal Seviye');
        const [r] = await db.query(
            "INSERT INTO tbl_su_kaynaklari (kaynak_adi, tipi, max_kapasite_m3, kapasite_doluluk_orani, risk_durumu) VALUES (?, 'Baraj', ?, ?, ?)",
            [ad, kap, dol, risk]
        );
        res.json({ success: true, id: r.insertId, message: "Baraj eklendi." });
    } catch (error) {
        hataYanit(res, "Baraj Ekleme Hatası", error, "Baraj eklenemedi.");
    }
};

// DELETE /api/baraj-sil/:id
exports.barajSil = async (req, res) => {
    const { id } = req.params;
    try {
        const [r] = await db.query("DELETE FROM tbl_su_kaynaklari WHERE id = ?", [id]);
        if (r.affectedRows === 0) return res.status(404).json({ success: false, message: "Kayıt bulunamadı." });
        res.json({ success: true, message: "Baraj başarıyla silindi." });
    } catch (err) {
        if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED') {
            return res.status(409).json({ success: false, message: "Bu su kaynağına bağlı tarlalar var, önce onları başka kaynağa bağlayın." });
        }
        hataYanit(res, "Silme Hatası", err, "Silinemedi.");
    }
};

// PUT /api/baraj-guncelle/:id
exports.barajGuncelle = async (req, res) => {
    const { id } = req.params;
    const dol = Number((req.body || {}).yeni_doluluk);
    if (!Number.isFinite(dol) || dol < 0 || dol > 100) {
        return res.status(400).json({ success: false, message: "Doluluk 0-100 arası olmalı." });
    }
    try {
        const risk = dol < 30 ? '⚠️ Kritik Seviye' : (dol < 50 ? '⚠️ Dikkat' : '✅ Normal Seviye');
        const [r] = await db.query("UPDATE tbl_su_kaynaklari SET kapasite_doluluk_orani = ?, risk_durumu = ? WHERE id = ?", [dol, risk, id]);
        if (r.affectedRows === 0) return res.status(404).json({ success: false, message: "Kayıt bulunamadı." });
        res.json({ success: true, message: "Veri güncellendi." });
    } catch (err) {
        hataYanit(res, "Güncelleme Hatası", err, "Güncellenemedi.");
    }
};

// GET /api/tarlalar
// Ürün: parselin en son yılki üretim kaydından alınır (tbl_parseller.urun kolonu boş).
exports.getTarlalar = async (req, res) => {
    try {
        const kapsam = parselKapsami(req.session.kullanici);
        const sql = `
            SELECT
                COALESCE(p.parsel_no, p.parsel_kodu) AS parsel_no,
                COALESCE(p.ilce, c.sehir_adi, '-') AS ilce,
                COALESCE(p.alan, p.arazi_buyuklugu_da) AS alan_da,
                (SELECT t.ph_degeri FROM tbl_toprak_analiz t WHERE t.parsel_id = p.id
                 ORDER BY t.analiz_tarihi DESC, t.id DESC LIMIT 1) AS ph,
                COALESCE(p.urun, (SELECT u.urun_adi FROM tbl_uretim_kayitlari k JOIN tbl_urun_katalog u ON u.id = k.urun_id
                                  WHERE k.parsel_id = p.id ORDER BY k.yil DESC, k.id DESC LIMIT 1)) AS urun_adi,
                s.kaynak_adi AS su_kaynagi,
                CONCAT(IF(p.sulama = 'sulu', 'Sulu', 'Kuru'), ' · kaynağa ', p.suya_mesafe_km, ' km') AS sulama_tipi
            FROM tbl_parseller p
            LEFT JOIN tbl_sehirler c ON c.id = p.sehir_id
            LEFT JOIN tbl_su_kaynaklari s ON s.id = p.en_yakin_su_id
            WHERE ${kapsam.sql}
            ORDER BY p.id`;
        const [rows] = await db.query(sql, kapsam.params);
        res.json({ success: true, tarlalar: rows });
    } catch (error) {
        hataYanit(res, "Tarla Verisi Çekme Hatası", error, "Veriler çekilemedi.");
    }
};

// GET /api/urunler  (planlama.html, planlama.js, sim.js)
exports.getUrunKatalogu = async (req, res) => {
    try {
        const sql = `
            SELECT
                id,
                urun_adi,
                urun_kategorisi AS kategori,
                ortalama_verim_kg_da AS baz_verim_kg_da,
                baz_fiyat_tl AS baz_fiyat_tl_kg,
                su_ihtiyaci_mm,
                su_ihtiyaci_mm AS su_ayak_izi_m3_da,  -- 1 mm yağış/sulama 1 dekarda = 1 m³
                min_ph, max_ph, ideal_sicaklik_min, ideal_sicaklik_max
            FROM tbl_urun_katalog
            ORDER BY id`;
        const [urunler] = await db.query(sql);
        res.json({ success: true, urunler });
    } catch (error) {
        hataYanit(res, "Ürün Kataloğu Çekme Hatası", error, "Ürünler getirilemedi.");
    }
};
