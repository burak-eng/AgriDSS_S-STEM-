// DOSYA: controllers/rolController.js — Müdürlük, Kooperatif, Ziraat Mühendisi ve Çiftçi ekranlarının API'leri
const db = require('../config/db');
const motor = require('../services/oneriMotoru');
const { parselKapsami, BOLGE_ADLARI } = require('../services/kapsam');

const hata = (res, etiket, e, mesaj = 'Sunucu hatası.') => {
    console.error(`${etiket}:`, e.message);
    res.status(500).json({ success: false, message: mesaj });
};
const topla = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);

// Mevcut ekim deseni ile önerilen deseni ürün bazında karşılaştırır
function desenKarsilastir(liste) {
    const d = {};
    const al = (ad) => (d[ad] ||= { urun: ad, mevcut_alan_da: 0, onerilen_alan_da: 0, onerilen_uretim_ton: 0, onerilen_net_kar_tl: 0, su_ihtiyaci_m3: 0 });
    for (const p of liste) {
        if (p.son_urun) al(p.son_urun).mevcut_alan_da += Number(p.alan_da) || 0;
        const o = al(p.oneri.urun_adi);
        o.onerilen_alan_da += Number(p.alan_da) || 0;
        o.onerilen_uretim_ton += p.oneri.beklenen_uretim_ton;
        o.onerilen_net_kar_tl += p.oneri.beklenen_net_kar_tl;
        o.su_ihtiyaci_m3 += p.oneri.su_ihtiyaci_m3;
    }
    return Object.values(d).map(x => ({ ...x, onerilen_uretim_ton: Math.round(x.onerilen_uretim_ton) }))
        .sort((a, b) => b.onerilen_alan_da - a.onerilen_alan_da);
}

// Mevcut desen sürerse ve önerilere uyulursa beklenen toplam net kâr
function ekonomikEtki(liste) {
    const mevcut = topla(liste.filter(p => p.mevcut_urun_net_kar_tl != null), p => p.mevcut_urun_net_kar_tl);
    const onerilen = topla(liste.filter(p => p.mevcut_urun_net_kar_tl != null), p => p.oneri.beklenen_net_kar_tl);
    return { mevcut_desen_net_tl: Math.round(mevcut), onerilen_desen_net_tl: Math.round(onerilen), fark_tl: Math.round(onerilen - mevcut) };
}

async function kapsamdakiler(req) {
    const kapsam = parselKapsami(req.session.kullanici);
    const [parseller, urunler] = await Promise.all([motor.parselleriGetir(kapsam), motor.katalog()]);
    return { kapsam, liste: motor.topluOneri(parseller, urunler), urunler };
}

// ---------------------------------------------------------------- MÜDÜRLÜK
// GET /api/mudurluk/ozet
exports.mudurlukOzet = async (req, res) => {
    try {
        const k = req.session.kullanici;
        const { kapsam, liste } = await kapsamdakiler(req);
        let kapsamAdi = kapsam.etiket;
        if (k.rol === 'mudurluk' && k.sehir_id) {
            const [[s]] = await db.query('SELECT sehir_adi FROM tbl_sehirler WHERE id = ?', [k.sehir_id]);
            kapsamAdi = `${s ? s.sehir_adi : ''} İl Müdürlüğü`;
        }

        // İl bazında tablo
        const iller = {};
        for (const p of liste) {
            const il = (iller[p.il || '-'] ||= { il: p.il || '-', bolge: BOLGE_ADLARI[p.bolge_no] || '-', parsel: 0, alan_da: 0, ciftci: new Set(),
                zarar_riski_parsel: 0, kritik_su_parsel: 0, mevcut: {}, onerilen: {} });
            il.parsel++; il.alan_da += Number(p.alan_da) || 0; il.ciftci.add(p.kullanici_id);
            if (p.mevcut_urun_net_kar_tl != null && p.mevcut_urun_net_kar_tl < 0) il.zarar_riski_parsel++;
            if (p.sulama === 'sulu' && p.doluluk != null && p.doluluk < 30) il.kritik_su_parsel++;
            if (p.son_urun) il.mevcut[p.son_urun] = (il.mevcut[p.son_urun] || 0) + Number(p.alan_da);
            il.onerilen[p.oneri.urun_adi] = (il.onerilen[p.oneri.urun_adi] || 0) + Number(p.alan_da);
        }
        const enCok = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
        const ilTablosu = Object.values(iller).map(i => ({
            il: i.il, bolge: i.bolge, parsel: i.parsel, alan_da: Math.round(i.alan_da), ciftci: i.ciftci.size,
            zarar_riski_parsel: i.zarar_riski_parsel, kritik_su_parsel: i.kritik_su_parsel,
            mevcut_baskin_urun: enCok(i.mevcut), onerilen_baskin_urun: enCok(i.onerilen)
        })).sort((a, b) => b.alan_da - a.alan_da);

        // Kapsamdaki parselleri besleyen ve riskli olan su kaynakları
        const kaynak = {};
        for (const p of liste.filter(x => x.su_kaynagi_id && x.doluluk < 50)) {
            const s = (kaynak[p.su_kaynagi_id] ||= { kaynak: p.su_kaynagi, doluluk: p.doluluk, parsel: 0, alan_da: 0, sulu_alan_da: 0 });
            s.parsel++; s.alan_da += Number(p.alan_da); if (p.sulama === 'sulu') s.sulu_alan_da += Number(p.alan_da);
        }
        const riskliKaynaklar = Object.values(kaynak).sort((a, b) => a.doluluk - b.doluluk).slice(0, 10);

        res.json({
            success: true,
            kapsam: kapsamAdi,
            gostergeler: {
                parsel: liste.length,
                alan_da: Math.round(topla(liste, p => p.alan_da)),
                sulu_alan_da: Math.round(topla(liste.filter(p => p.sulama === 'sulu'), p => p.alan_da)),
                ciftci: new Set(liste.map(p => p.kullanici_id)).size,
                kooperatif: new Set(liste.map(p => p.kooperatif_id).filter(Boolean)).size,
                il: ilTablosu.length,
                zarar_riski_parsel: liste.filter(p => p.mevcut_urun_net_kar_tl != null && p.mevcut_urun_net_kar_tl < 0).length,
                analizsiz_parsel: liste.filter(p => p.ph == null).length
            },
            ekonomik_etki: ekonomikEtki(liste),
            desen: desenKarsilastir(liste),
            iller: ilTablosu,
            riskli_kaynaklar: riskliKaynaklar
        });
    } catch (e) { hata(res, 'Müdürlük özeti', e); }
};

// ---------------------------------------------------------------- KOOPERATİF
// GET /api/kooperatif/ozet
exports.kooperatifOzet = async (req, res) => {
    try {
        const k = req.session.kullanici;
        const [[koop]] = await db.query(`SELECT ko.*, s.sehir_adi FROM tbl_kooperatifler ko LEFT JOIN tbl_sehirler s ON s.id = ko.sehir_id WHERE ko.id = ?`, [k.kooperatif_id || -1]);
        const { liste } = await kapsamdakiler(req);
        const [uyeler] = await db.query(`
            SELECT u.id, u.ad_soyad, u.telefon, m.ad_soyad AS muhendis,
                   COUNT(p.id) AS parsel, COALESCE(SUM(p.arazi_buyuklugu_da), 0) AS alan_da
            FROM tbl_kullanicilar u
            LEFT JOIN tbl_kullanicilar m ON m.id = u.muhendis_id
            LEFT JOIN tbl_parseller p ON p.kullanici_id = u.id
            WHERE u.rol = 'ciftci' AND u.kooperatif_id = ?
            GROUP BY u.id ORDER BY u.ad_soyad`, [k.kooperatif_id || -1]);
        res.json({
            success: true,
            kooperatif: koop || { ad: k.rol === 'admin' ? 'Tüm kooperatifler (yönetici görünümü)' : '-' },
            gostergeler: {
                uye: uyeler.length || new Set(liste.map(p => p.kullanici_id)).size,
                parsel: liste.length,
                alan_da: Math.round(topla(liste, p => p.alan_da)),
                beklenen_uretim_ton: Math.round(topla(liste, p => p.oneri.beklenen_uretim_ton)),
                beklenen_net_kar_tl: Math.round(topla(liste, p => p.oneri.beklenen_net_kar_tl)),
                su_ihtiyaci_m3: Math.round(topla(liste, p => p.oneri.su_ihtiyaci_m3))
            },
            ekonomik_etki: ekonomikEtki(liste),
            plan: desenKarsilastir(liste),
            uyeler
        });
    } catch (e) { hata(res, 'Kooperatif özeti', e); }
};

// ---------------------------------------------------------------- ORTAK: kapsamdaki parseller + önerileri
// GET /api/parseller  (mühendis ve çiftçi ekranları)
exports.parseller = async (req, res) => {
    try {
        const { liste, urunler } = await kapsamdakiler(req);
        const ucOneri = req.query.detay === '1';
        res.json({
            success: true,
            parseller: liste.map(p => ({
                id: p.id, parsel_no: p.parsel_no, il: p.il, konum: p.konum, alan_da: p.alan_da, sulama: p.sulama,
                ciftci: p.ciftci, kullanici_id: p.kullanici_id, su_kaynagi: p.su_kaynagi, doluluk: p.doluluk, mesafe_km: p.mesafe_km,
                ph: p.ph, analiz_tarihi: p.analiz_tarihi, son_urun: p.son_urun, tum_zararda: p.tum_zararda,
                oneri: { urun_adi: p.oneri.urun_adi, puan: p.oneri.puan, beklenen_net_kar_tl: p.oneri.beklenen_net_kar_tl },
                alternatifler: ucOneri ? motor.urunleriPuanla(p, urunler, p.son_urun_id).slice(0, 3)
                    .map(o => ({ urun_adi: o.urun_adi, puan: o.puan, beklenen_net_kar_tl: o.beklenen_net_kar_tl, gerekce: o.gerekce })) : undefined
            }))
        });
    } catch (e) { hata(res, 'Parsel listesi', e); }
};

// ---------------------------------------------------------------- MÜHENDİS
// GET /api/muhendis/ciftciler
exports.muhendisCiftcileri = async (req, res) => {
    try {
        const k = req.session.kullanici;
        const kosul = k.rol === 'admin' ? "u.rol = 'ciftci'" : "u.rol = 'ciftci' AND u.muhendis_id = ?";
        const [rows] = await db.query(`
            SELECT u.id, u.ad_soyad, u.telefon, s.sehir_adi AS il, ko.ad AS kooperatif,
                   COUNT(p.id) AS parsel, COALESCE(SUM(p.arazi_buyuklugu_da), 0) AS alan_da,
                   SUM(NOT EXISTS (SELECT 1 FROM tbl_toprak_analiz t WHERE t.parsel_id = p.id
                                   AND t.analiz_tarihi >= DATE_SUB(CURDATE(), INTERVAL 3 YEAR))) AS analiz_gereken
            FROM tbl_kullanicilar u
            LEFT JOIN tbl_sehirler s ON s.id = u.sehir_id
            LEFT JOIN tbl_kooperatifler ko ON ko.id = u.kooperatif_id
            LEFT JOIN tbl_parseller p ON p.kullanici_id = u.id
            WHERE ${kosul}
            GROUP BY u.id ORDER BY s.sehir_adi, u.ad_soyad`, k.rol === 'admin' ? [] : [k.id]);
        res.json({ success: true, ciftciler: rows.map(r => ({ ...r, analiz_gereken: Number(r.analiz_gereken) || 0 })) });
    } catch (e) { hata(res, 'Çiftçi listesi', e); }
};

const temizMetin = (v, max = 150) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const sayi = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null; };

// POST /api/muhendis/ciftci  {ad_soyad, telefon, sehir_id, kooperatif_id}
exports.ciftciEkle = async (req, res) => {
    const b = req.body || {};
    const ad = temizMetin(b.ad_soyad, 100);
    const sehir = sayi(b.sehir_id, 1, 81);
    if (!ad || !sehir) return res.status(400).json({ success: false, message: 'Ad soyad ve il zorunlu.' });
    try {
        const kadi = `ciftci_${Date.now().toString(36)}`;
        const [r] = await db.query(
            `INSERT INTO tbl_kullanicilar (kullanici_adi, sifre, ad_soyad, rol, sehir_id, kooperatif_id, muhendis_id, telefon)
             VALUES (?, NULL, ?, 'ciftci', ?, ?, ?, ?)`,
            [kadi, ad, sehir, sayi(b.kooperatif_id, 1, 1e9), req.session.kullanici.id, temizMetin(b.telefon, 20) || null]);
        res.json({ success: true, id: r.insertId, message: 'Çiftçi eklendi.' });
    } catch (e) { hata(res, 'Çiftçi ekleme', e, 'Çiftçi eklenemedi.'); }
};

// Çiftçi bu mühendise mi bağlı?
async function ciftciBenimMi(k, ciftciId) {
    if (k.rol === 'admin') return true;
    const [[r]] = await db.query("SELECT id FROM tbl_kullanicilar WHERE id = ? AND rol = 'ciftci' AND muhendis_id = ?", [ciftciId, k.id]);
    return !!r;
}
// Parsel kullanıcının kapsamında mı?
async function parselErisimi(k, parselId) {
    const kapsam = parselKapsami(k);
    const [[r]] = await db.query(`SELECT p.id FROM tbl_parseller p LEFT JOIN tbl_sehirler c ON c.id = p.sehir_id WHERE ${kapsam.sql} AND p.id = ?`, [...kapsam.params, parselId]);
    return !!r;
}

// POST /api/parsel {ciftci_id, parsel_no, sehir_id, ilce, alan_da, sulama, en_yakin_su_id, suya_mesafe_km, enlem, boylam}
exports.parselEkle = async (req, res) => {
    const b = req.body || {};
    const ciftci = sayi(b.ciftci_id, 1, 1e9), sehir = sayi(b.sehir_id, 1, 81), alan = sayi(b.alan_da, 0.1, 1e6);
    const no = temizMetin(b.parsel_no, 50);
    if (!ciftci || !sehir || !alan || !no) return res.status(400).json({ success: false, message: 'Çiftçi, parsel no, il ve alan zorunlu.' });
    if (!['sulu', 'kuru'].includes(b.sulama)) return res.status(400).json({ success: false, message: 'Sulama tipi sulu veya kuru olmalı.' });
    try {
        if (!(await ciftciBenimMi(req.session.kullanici, ciftci))) return res.status(403).json({ success: false, message: 'Bu çiftçi size bağlı değil.' });
        const [[il]] = await db.query('SELECT sehir_adi FROM tbl_sehirler WHERE id = ?', [sehir]);
        const [[bolge]] = await db.query('SELECT id FROM tbl_bolgeler WHERE sehir_adi = ? LIMIT 1', [il ? il.sehir_adi : '']);
        const [r] = await db.query(
            `INSERT INTO tbl_parseller (parsel_kodu, parsel_no, bolge_id, sehir_id, ilce, arazi_buyuklugu_da, sulama,
                                        en_yakin_su_id, suya_mesafe_km, enlem, boylam, kullanici_id, toprak_tipi)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Bilinmiyor')`,
            [`P-${Date.now().toString(36).toUpperCase()}`, no, bolge ? bolge.id : null, sehir, temizMetin(b.ilce, 50) || null, alan, b.sulama,
             sayi(b.en_yakin_su_id, 1, 1e9), sayi(b.suya_mesafe_km, 0, 500), sayi(b.enlem, 35, 43), sayi(b.boylam, 25, 45), ciftci]);
        res.json({ success: true, id: r.insertId, message: 'Parsel eklendi.' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Bu parsel kodu zaten var.' });
        hata(res, 'Parsel ekleme', e, 'Parsel eklenemedi.');
    }
};

// POST /api/toprak-analiz {parsel_id, analiz_tarihi, ph_degeri, organik_madde_orani, azot, fosfor, potasyum, iletkenlik_ec}
exports.toprakAnaliziEkle = async (req, res) => {
    const b = req.body || {};
    const parsel = sayi(b.parsel_id, 1, 1e9), ph = sayi(b.ph_degeri, 3, 11);
    const tarih = /^\d{4}-\d{2}-\d{2}$/.test(b.analiz_tarihi || '') ? b.analiz_tarihi : null;
    if (!parsel || ph == null || !tarih) return res.status(400).json({ success: false, message: 'Parsel, analiz tarihi ve pH (3-11) zorunlu.' });
    try {
        if (!(await parselErisimi(req.session.kullanici, parsel))) return res.status(403).json({ success: false, message: 'Bu parsele erişiminiz yok.' });
        await db.query(
            `INSERT INTO tbl_toprak_analiz (parsel_id, analiz_tarihi, ph_degeri, organik_madde_orani, azot, fosfor, potasyum, iletkenlik_ec)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [parsel, tarih, ph, sayi(b.organik_madde_orani, 0, 100), sayi(b.azot, 0, 1e5), sayi(b.fosfor, 0, 1e5), sayi(b.potasyum, 0, 1e5), sayi(b.iletkenlik_ec, 0, 100)]);
        res.json({ success: true, message: 'Toprak analizi kaydedildi.' });
    } catch (e) { hata(res, 'Toprak analizi', e, 'Analiz kaydedilemedi.'); }
};

// POST /api/ekim-kaydi {parsel_id, urun_id, yil, verim_ton}
exports.ekimKaydiEkle = async (req, res) => {
    const b = req.body || {};
    const parsel = sayi(b.parsel_id, 1, 1e9), urun = sayi(b.urun_id, 1, 1e9), yil = sayi(b.yil, 1990, 2100);
    if (!parsel || !urun || !yil) return res.status(400).json({ success: false, message: 'Parsel, ürün ve yıl zorunlu.' });
    try {
        if (!(await parselErisimi(req.session.kullanici, parsel))) return res.status(403).json({ success: false, message: 'Bu parsele erişiminiz yok.' });
        await db.query('INSERT INTO tbl_uretim_kayitlari (parsel_id, urun_id, yil, verim_ton) VALUES (?, ?, ?, ?)', [parsel, urun, yil, sayi(b.verim_ton, 0, 1e6)]);
        res.json({ success: true, message: 'Ekim kaydı eklendi.' });
    } catch (e) { hata(res, 'Ekim kaydı', e, 'Kayıt eklenemedi.'); }
};

// ---------------------------------------------------------------- SEÇİM LİSTELERİ
exports.sehirler = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, sehir_adi, bolge_id FROM tbl_sehirler ORDER BY sehir_adi');
        res.json({ success: true, sehirler: rows.map(r => ({ ...r, bolge: BOLGE_ADLARI[r.bolge_id] })) });
    } catch (e) { hata(res, 'Şehirler', e); }
};
exports.suKaynaklari = async (req, res) => {
    try {
        const sehir = sayi(req.query.sehir_id, 1, 81);
        const [rows] = await db.query(
            `SELECT id, kaynak_adi, kapasite_doluluk_orani AS doluluk FROM tbl_su_kaynaklari ${sehir ? 'WHERE sehir_id = ?' : ''} ORDER BY kaynak_adi`,
            sehir ? [sehir] : []);
        res.json({ success: true, kaynaklar: rows });
    } catch (e) { hata(res, 'Su kaynakları', e); }
};
exports.kooperatifler = async (req, res) => {
    try {
        const sehir = sayi(req.query.sehir_id, 1, 81);
        const [rows] = await db.query(`SELECT id, ad FROM tbl_kooperatifler ${sehir ? 'WHERE sehir_id = ?' : ''} ORDER BY ad`, sehir ? [sehir] : []);
        res.json({ success: true, kooperatifler: rows });
    } catch (e) { hata(res, 'Kooperatifler', e); }
};
exports.urunKatalogu = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, urun_adi, urun_kategorisi, tarim_tipi FROM tbl_urun_katalog ORDER BY urun_adi');
        res.json({ success: true, urunler: rows });
    } catch (e) { hata(res, 'Ürünler', e); }
};
