// DOSYA: services/oneriMotoru.js — Ekim öneri motoru (tek parsel ve toplu)
const db = require('../config/db');

// Puan ağırlıkları (toplam 1)
const AGIRLIK = { su: 0.40, toprak: 0.30, ekonomi: 0.30 };
const NOBET_CEZASI = 10; // geçen yıl aynı ürün ekildiyse düşülen puan

// Su kaynağına mesafeye göre erişim katsayısı (0-1)
function mesafeKatsayisi(km) {
    if (km == null) return 0.5;
    if (km <= 5) return 1;
    if (km <= 10) return 0.85;
    if (km <= 15) return 0.7;
    return 0.55;
}

// pH aralık dışına çıkılan her 1 birim için 40 puan düşer
function toprakPuani(ph, min, max) {
    if (ph == null || min == null || max == null) return 50;
    if (ph >= min && ph <= max) return 100;
    const sapma = ph < min ? min - ph : ph - max;
    return Math.max(0, Math.round(100 - sapma * 40));
}

// Parselin sulama tipine uygun ürünler (katalogda tarim_tipi yoksa hepsi)
function uygunUrunler(parsel, urunler) {
    if (!parsel.sulama) return urunler;
    const uygun = urunler.filter(u => !u.tarim_tipi || String(u.tarim_tipi).split(',').includes(parsel.sulama));
    return uygun.length ? uygun : urunler;
}

/**
 * Bir parsel için uygun ürünleri puanlar, en yüksek puan önde.
 * parsel: { ph, doluluk, mesafe_km, alan_da, sulama? }
 */
function urunleriPuanla(parsel, tumUrunler, gecenYilUrunId) {
    const urunler = uygunUrunler(parsel, tumUrunler);
    const kuru = parsel.sulama === 'kuru';
    const erisim = (parsel.doluluk ?? 50) / 100 * mesafeKatsayisi(parsel.mesafe_km); // 0-1
    const maxIhtiyac = Math.max(...urunler.map(u => u.su_ihtiyaci_mm || 0), 1);

    const ara = urunler.map(u => {
        let suOrani;
        if (kuru) {
            suOrani = 1; // yağışa dayalı: model henüz yağışı hesaplamıyor, ortalama verim varsayılır
        } else {
            const talep = (u.su_ihtiyaci_mm || 0) / maxIhtiyac;
            suOrani = talep === 0 ? 1 : Math.min(1, erisim / talep);
        }
        const suPuani = Math.round(suOrani * 100);
        const tPuani = toprakPuani(parsel.ph, u.min_ph, u.max_ph);
        // FAO-33 su-verim ilişkisi: 1 - Ya/Ym = Ky × (1 - ETa/ETm)
        const ky = u.su_stres_katsayisi_ky ?? 1;
        const verimCarpani = Math.max(0, 1 - ky * (1 - suOrani));
        const beklenenVerim = (u.ortalama_verim_kg_da || 0) * verimCarpani;
        const dekarGelir = beklenenVerim * (u.baz_fiyat_tl || 0);
        const dekarNet = dekarGelir - (u.uretim_maliyeti_tl_da || 0);
        return { u, suPuani, tPuani, suOrani, beklenenVerim, dekarGelir, dekarNet };
    });

    // Ekonomi puanı net kârın karekökü ile ölçeklenir: fark korunur ama tek ürün diğerlerini sıfırlamaz
    const maxNet = Math.max(...ara.map(a => a.dekarNet), 1);
    const alan = parsel.alan_da || 0;

    return ara.map(a => {
        const ePuani = a.dekarNet <= 0 ? 0 : Math.round(Math.sqrt(a.dekarNet / maxNet) * 100);
        let puan = a.suPuani * AGIRLIK.su + a.tPuani * AGIRLIK.toprak + ePuani * AGIRLIK.ekonomi;
        const gerekce = [];

        if (kuru) gerekce.push('Kuru tarım parseli: yağışa dayalı üretim, ortalama verim varsayıldı');
        else if (a.suPuani >= 90) gerekce.push('Su kaynağı ürün ihtiyacını karşılıyor');
        else if (a.suPuani >= 60) gerekce.push('Su yeterliliği orta, verimde hafif kayıp beklenir');
        else gerekce.push(`Su yetersiz (karşılanan oran %${Math.round(a.suOrani * 100)}), verim ciddi düşer`);

        if (a.tPuani === 100) gerekce.push(`Toprak pH (${parsel.ph}) ürün için ideal aralıkta`);
        else gerekce.push(`Toprak pH (${parsel.ph ?? 'bilinmiyor'}) ideal aralığın (${a.u.min_ph}–${a.u.max_ph}) dışında`);

        if (a.dekarNet <= 0) gerekce.push('Bu koşullarda beklenen gelir üretim maliyetini karşılamıyor (zarar)');

        if (gecenYilUrunId && gecenYilUrunId === a.u.id) {
            puan -= NOBET_CEZASI;
            gerekce.push('Geçen yıl aynı ürün ekildi: ekim nöbeti için önerilmez');
        }

        return {
            urun_id: a.u.id,
            urun_adi: a.u.urun_adi,
            kategori: a.u.urun_kategorisi,
            puan: Math.max(0, Math.round(puan)),
            alt_puanlar: { su: a.suPuani, toprak: a.tPuani, ekonomi: ePuani },
            beklenen_verim_kg_da: Math.round(a.beklenenVerim),
            beklenen_uretim_ton: Math.round(a.beklenenVerim * alan / 100) / 10,
            beklenen_gelir_tl: Math.round(a.dekarGelir * alan),
            beklenen_net_kar_tl: Math.round(a.dekarNet * alan),
            su_ihtiyaci_m3: kuru ? 0 : Math.round((a.u.su_ihtiyaci_mm || 0) * alan), // 1 mm × 1 da = 1 m³
            gerekce
        };
    }).sort((x, y) => y.puan - x.puan);
}

// Parselleri öneri motorunun ihtiyaç duyduğu alanlarla getirir. kapsam: { sql, params } (services/kapsam.js)
async function parselleriGetir(kapsam, ekKosul = '', ekParams = []) {
    const [rows] = await db.query(`
        SELECT p.id, COALESCE(p.parsel_no, p.parsel_kodu) AS parsel_no, p.parsel_kodu,
               p.sehir_id, c.sehir_adi AS il, c.bolge_id AS bolge_no,
               COALESCE(p.ilce, c.sehir_adi) AS konum,
               p.arazi_buyuklugu_da AS alan_da, p.suya_mesafe_km AS mesafe_km, p.sulama,
               p.enlem, p.boylam, p.kullanici_id,
               u.ad_soyad AS ciftci, u.kooperatif_id, u.muhendis_id,
               s.id AS su_kaynagi_id, s.kaynak_adi AS su_kaynagi, s.kapasite_doluluk_orani AS doluluk,
               (SELECT t.ph_degeri FROM tbl_toprak_analiz t WHERE t.parsel_id = p.id
                ORDER BY t.analiz_tarihi DESC, t.id DESC LIMIT 1) AS ph,
               (SELECT t.analiz_tarihi FROM tbl_toprak_analiz t WHERE t.parsel_id = p.id
                ORDER BY t.analiz_tarihi DESC, t.id DESC LIMIT 1) AS analiz_tarihi,
               (SELECT k.urun_id FROM tbl_uretim_kayitlari k WHERE k.parsel_id = p.id
                ORDER BY k.yil DESC LIMIT 1) AS son_urun_id
        FROM tbl_parseller p
        LEFT JOIN tbl_sehirler c ON c.id = p.sehir_id
        LEFT JOIN tbl_kullanicilar u ON u.id = p.kullanici_id
        LEFT JOIN tbl_su_kaynaklari s ON s.id = p.en_yakin_su_id
        WHERE ${kapsam.sql} ${ekKosul}
        ORDER BY p.id`, [...kapsam.params, ...ekParams]);
    return rows;
}

async function katalog() {
    const [urunler] = await db.query('SELECT * FROM tbl_urun_katalog ORDER BY id');
    return urunler;
}

// Her parsel için en iyi öneriyi ve mevcut ürünün durumunu ekler
function topluOneri(parseller, urunler) {
    const urunAdi = Object.fromEntries(urunler.map(u => [u.id, u.urun_adi]));
    return parseller.map(p => {
        const o = urunleriPuanla(p, urunler, p.son_urun_id);
        const mevcut = o.find(x => x.urun_id === p.son_urun_id) || null;
        return {
            ...p,
            son_urun: urunAdi[p.son_urun_id] || null,
            oneri: o[0],
            mevcut_urun_net_kar_tl: mevcut ? mevcut.beklenen_net_kar_tl : null,
            tum_zararda: o.every(x => x.beklenen_net_kar_tl <= 0)
        };
    });
}

module.exports = { urunleriPuanla, parselleriGetir, katalog, topluOneri, AGIRLIK, NOBET_CEZASI };
