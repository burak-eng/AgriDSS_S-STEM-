// DOSYA: services/kapsam.js — Kullanıcının hangi parselleri görebileceğini belirler
// Sorgularda tbl_parseller "p", tbl_sehirler "c" takma adıyla kullanılmalıdır.

const BOLGE_ADLARI = { 1: 'Marmara', 2: 'Ege', 3: 'Akdeniz', 4: 'İç Anadolu', 5: 'Karadeniz', 6: 'Doğu Anadolu', 7: 'Güneydoğu Anadolu' };

function parselKapsami(k) {
    switch (k && k.rol) {
        case 'admin':
            return { sql: '1=1', params: [], etiket: 'Tüm Türkiye' };
        case 'mudurluk':
            if (k.sehir_id) return { sql: 'p.sehir_id = ?', params: [k.sehir_id], etiket: 'İl' };
            if (k.bolge_no) return { sql: 'c.bolge_id = ?', params: [k.bolge_no], etiket: `${BOLGE_ADLARI[k.bolge_no]} Bölgesi` };
            return { sql: '1=1', params: [], etiket: 'Tüm Türkiye' };
        case 'kooperatif':
            return { sql: 'p.kullanici_id IN (SELECT id FROM tbl_kullanicilar WHERE kooperatif_id = ?)', params: [k.kooperatif_id || -1], etiket: 'Kooperatif üyeleri' };
        case 'muhendis':
            return { sql: 'p.kullanici_id IN (SELECT id FROM tbl_kullanicilar WHERE muhendis_id = ?)', params: [k.id], etiket: 'Danışmanlık verdiğim çiftçiler' };
        case 'ciftci':
            return { sql: 'p.kullanici_id = ?', params: [k.id], etiket: 'Tarlalarım' };
        default:
            return { sql: '1=0', params: [], etiket: '-' };
    }
}

// Rol -> giriş sonrası açılacak sayfa
const ANA_SAYFA = { admin: '/', mudurluk: '/mudurluk', kooperatif: '/kooperatif', muhendis: '/muhendis', ciftci: '/ciftci' };

module.exports = { parselKapsami, ANA_SAYFA, BOLGE_ADLARI };
