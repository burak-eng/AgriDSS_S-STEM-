// DOSYA: controllers/kdsController.js — Karar Destek Motoru ve özet göstergeler
const db = require('../config/db');

const motor = require('../services/oneriMotoru');
const { parselKapsami } = require('../services/kapsam');

const KRITIK_DOLULUK = 30;   // % altı kritik
const UYARI_DOLULUK = 50;    // % altı dikkat

// GET /api/oneri/:parselNo — kullanıcı yalnızca kendi kapsamındaki parsele erişebilir
exports.parselOnerisi = async (req, res) => {
    try {
        const kapsam = parselKapsami(req.session.kullanici);
        const no = req.params.parselNo;
        const [parsel] = await motor.parselleriGetir(kapsam, 'AND (p.parsel_no = ? OR p.parsel_kodu = ?)', [no, no]);
        if (!parsel) return res.status(404).json({ success: false, message: 'Parsel bulunamadı veya erişim yetkiniz yok.' });

        const urunler = await motor.katalog();
        const [gecmis] = await db.query(`
            SELECT k.yil, u.id AS urun_id, u.urun_adi, k.verim_ton FROM tbl_uretim_kayitlari k
            JOIN tbl_urun_katalog u ON u.id = k.urun_id
            WHERE k.parsel_id = ? ORDER BY k.yil DESC`, [parsel.id]);
        const [toprak] = await db.query(`SELECT * FROM tbl_toprak_analiz WHERE parsel_id = ? ORDER BY analiz_tarihi DESC, id DESC LIMIT 1`, [parsel.id]);

        const oneriler = motor.urunleriPuanla(parsel, urunler, gecmis[0] && gecmis[0].urun_id);
        let uyari = null;
        if (oneriler.every(o => o.beklenen_net_kar_tl <= 0)) {
            uyari = parsel.sulama === 'kuru'
                ? 'Güncel fiyat ve maliyetlerle kuru tarım ürünlerinin hiçbiri bu parselde kâr beklentisi vermiyor. Destek ödemeleri, ' +
                  'sözleşmeli üretim veya sulama imkânı değerlendirilmeli.'
                : 'Bu parselde sulama suyu hiçbir ürün için kârlı üretime yetmiyor. Kuru tarım, nadas veya su kaynağı ' +
                  'iyileştirmesi (damla sulama, gölet) değerlendirilmeli.';
        }
        res.json({ success: true, parsel, toprak: toprak[0] || null, gecmis, oneriler, uyari });
    } catch (error) {
        console.error('Öneri hatası:', error.message);
        res.status(500).json({ success: false, message: 'Öneri hesaplanamadı.' });
    }
};

// GET /api/ozet — ana sayfa göstergeleri (tamamı veritabanından)
exports.ozet = async (req, res) => {
    try {
        const kapsam = parselKapsami(req.session.kullanici);
        const [[tarla]] = await db.query(`SELECT COUNT(*) AS adet, COALESCE(SUM(p.arazi_buyuklugu_da),0) AS alan
            FROM tbl_parseller p LEFT JOIN tbl_sehirler c ON c.id = p.sehir_id WHERE ${kapsam.sql}`, kapsam.params);
        const [[su]] = await db.query(`
            SELECT COUNT(*) AS adet,
                   ROUND(AVG(kapasite_doluluk_orani), 1) AS ort_doluluk,
                   SUM(kapasite_doluluk_orani < ?) AS kritik,
                   SUM(kapasite_doluluk_orani >= ? AND kapasite_doluluk_orani < ?) AS uyari
            FROM tbl_su_kaynaklari`, [KRITIK_DOLULUK, KRITIK_DOLULUK, UYARI_DOLULUK]);
        const [[sonYil]] = await db.query('SELECT MAX(yil) AS yil FROM tbl_uretim_kayitlari');
        const [urunDagilimi] = await db.query(`
            SELECT u.urun_adi, COUNT(*) AS parsel_sayisi
            FROM tbl_uretim_kayitlari k JOIN tbl_urun_katalog u ON u.id = k.urun_id
            JOIN tbl_parseller p ON p.id = k.parsel_id LEFT JOIN tbl_sehirler c ON c.id = p.sehir_id
            WHERE k.yil = ? AND ${kapsam.sql} GROUP BY u.id ORDER BY parsel_sayisi DESC`, [sonYil.yil, ...kapsam.params]);
        const [kritikKaynaklar] = await db.query(`
            SELECT kaynak_adi, kapasite_doluluk_orani AS doluluk FROM tbl_su_kaynaklari
            WHERE kapasite_doluluk_orani < ? ORDER BY kapasite_doluluk_orani LIMIT 5`, [KRITIK_DOLULUK]);
        res.json({
            success: true,
            tarla: { adet: tarla.adet, toplam_alan_da: Number(tarla.alan) },
            su: { adet: su.adet, ort_doluluk: su.ort_doluluk, kritik: Number(su.kritik), uyari: Number(su.uyari) },
            sezon: sonYil.yil,
            urun_dagilimi: urunDagilimi,
            kritik_kaynaklar: kritikKaynaklar
        });
    } catch (error) {
        console.error('Özet hatası:', error.message);
        res.status(500).json({ success: false, message: 'Özet çekilemedi.' });
    }
};

exports.KRITIK_DOLULUK = KRITIK_DOLULUK;
exports.UYARI_DOLULUK = UYARI_DOLULUK;
exports._urunleriPuanla = motor.urunleriPuanla; // test için

// GET /api/gecmis-test?tip=kuru|sulu&maliyet=1
// Geçmiş sezon testi: FAOSTAT (TÜİK kaynaklı) Türkiye verisiyle modelin geçmiş yıllardaki başarısı
const gecmisSezonTesti = require('../services/gecmisSezonTesti');
exports.gecmisSezonTesti = async (req, res) => {
    const tip = req.query.tip === 'sulu' ? 'sulu' : 'kuru';
    const carpan = Math.min(2, Math.max(0.5, Number(req.query.maliyet) || 1));
    try {
        const [maliyetler] = await db.query('SELECT * FROM tbl_maliyet_referans WHERE tarim_tipi = ?', [tip]);
        const urunler = maliyetler.map(m => m.urun_adi);
        if (!urunler.length) return res.json({ success: false, message: 'Bu grup için maliyet tanımı yok.' });
        const [seri] = await db.query('SELECT urun_adi, yil, verim_kg_da, fiyat_tl_kg FROM tbl_tarihsel_seri WHERE urun_adi IN (?)', [urunler]);
        const [endeksRows] = await db.query('SELECT yil, endeks FROM tbl_fiyat_endeksi');
        const endeks = Object.fromEntries(endeksRows.map(r => [r.yil, r.endeks]));
        const sonuc = gecmisSezonTesti.calistir({
            seri, endeks, maliyetler, urunler,
            gelenekselUrun: tip === 'kuru' ? 'Buğday' : 'Mısır',
            maliyetCarpani: carpan
        });
        res.json({ success: true, tip, maliyet_carpani: carpan, urunler, maliyetler, ...sonuc,
            kaynak: 'FAOSTAT (CC BY 4.0) — Türkiye verim ve üretici fiyatları (TÜİK kaynaklı), tarım üretici fiyat endeksi' });
    } catch (error) {
        console.error('Geçmiş sezon testi hatası:', error.message);
        res.status(500).json({ success: false, message: 'Test çalıştırılamadı.' });
    }
};
