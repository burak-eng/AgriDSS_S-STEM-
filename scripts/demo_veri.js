// Demo kullanıcıları, kooperatifleri ve parsel sahipliklerini oluşturur.
// Kullanım: node scripts/demo_veri.js [sifre]
// Tekrar çalıştırılabilir: önce 'demo_' ile başlayan kullanıcıları ve demo kooperatifleri siler.
const db = require('../config/db');
const { sifreHashle } = require('../controllers/authController');

const SIFRE = process.argv[2] || 'Demo12345!';
const ILLER = [42, 6, 35, 45, 1, 7, 63, 22]; // demo parsellerin bulunduğu iller
const MUHENDIS_ILLERI = [[42, 6], [35, 45], [1, 7], [63, 22]];
const CIFTCI_PER_IL = 3;

(async () => {
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query("UPDATE tbl_parseller SET kullanici_id = 1");
        await conn.query("DELETE FROM tbl_kullanicilar WHERE kullanici_adi LIKE 'demo\\_%'");
        await conn.query("DELETE FROM tbl_kooperatifler WHERE ad LIKE '% (Demo)'");

        const [sehirler] = await conn.query('SELECT id, sehir_adi, bolge_id FROM tbl_sehirler WHERE id IN (?)', [ILLER]);
        const sehirAdi = Object.fromEntries(sehirler.map(s => [s.id, s.sehir_adi]));
        const hash = sifreHashle(SIFRE);
        const ekle = async (k) => {
            const [r] = await conn.query('INSERT INTO tbl_kullanicilar SET ?', [k]);
            return r.insertId;
        };

        // Kooperatifler: her ilde bir tane
        const koop = {};
        for (const il of ILLER) {
            const [r] = await conn.query('INSERT INTO tbl_kooperatifler (ad, sehir_id) VALUES (?, ?)', [`${sehirAdi[il]} Tarımsal Kalkınma Kooperatifi (Demo)`, il]);
            koop[il] = r.insertId;
        }

        // Ziraat mühendisleri: her biri 2 ilden sorumlu; ilki giriş yapabilir
        const muhendis = {};
        for (let i = 0; i < MUHENDIS_ILLERI.length; i++) {
            const id = await ekle({
                kullanici_adi: i === 0 ? 'demo_muhendis' : `demo_muhendis${i + 1}`,
                sifre: i === 0 ? hash : null,
                ad_soyad: `Ziraat Müh. ${i + 1} (${MUHENDIS_ILLERI[i].map(x => sehirAdi[x]).join('/')})`,
                rol: 'muhendis', sehir_id: MUHENDIS_ILLERI[i][0]
            });
            for (const il of MUHENDIS_ILLERI[i]) muhendis[il] = id;
        }

        // Çiftçiler ve parsel sahipliği
        let ilkCiftci = true;
        for (const il of ILLER) {
            const ids = [];
            for (let j = 1; j <= CIFTCI_PER_IL; j++) {
                ids.push(await ekle({
                    kullanici_adi: ilkCiftci ? 'demo_ciftci' : `demo_ciftci_${il}_${j}`,
                    sifre: ilkCiftci ? hash : null,
                    ad_soyad: `Çiftçi ${j} (${sehirAdi[il]})`,
                    rol: 'ciftci', sehir_id: il, kooperatif_id: koop[il], muhendis_id: muhendis[il]
                }));
                ilkCiftci = false;
            }
            const [parseller] = await conn.query('SELECT id FROM tbl_parseller WHERE sehir_id = ? ORDER BY id', [il]);
            for (let k = 0; k < parseller.length; k++) {
                await conn.query('UPDATE tbl_parseller SET kullanici_id = ? WHERE id = ?', [ids[k % ids.length], parseller[k].id]);
            }
        }

        // Kooperatif yöneticisi (Konya) ve müdürlükler
        await ekle({ kullanici_adi: 'demo_kooperatif', sifre: hash, ad_soyad: 'Kooperatif Yöneticisi (Konya)', rol: 'kooperatif', kooperatif_id: koop[42], sehir_id: 42 });
        await ekle({ kullanici_adi: 'demo_il_mudurlugu', sifre: hash, ad_soyad: 'Konya İl Tarım Müdürlüğü', rol: 'mudurluk', sehir_id: 42 });
        await ekle({ kullanici_adi: 'demo_bolge_mudurlugu', sifre: hash, ad_soyad: 'İç Anadolu Bölge Müdürlüğü', rol: 'mudurluk', bolge_no: 4 });
        await ekle({ kullanici_adi: 'demo_bakanlik', sifre: hash, ad_soyad: 'Genel Müdürlük (Tüm Türkiye)', rol: 'mudurluk' });

        await conn.commit();
        console.log(`✅ Demo veri hazır. Giriş yapabilen demo hesaplar (şifre: ${SIFRE}):`);
        console.log('   demo_bakanlik, demo_bolge_mudurlugu, demo_il_mudurlugu, demo_kooperatif, demo_muhendis, demo_ciftci');
    } catch (e) {
        await conn.rollback();
        console.error('❌ Hata, değişiklikler geri alındı:', e.message);
        process.exitCode = 1;
    } finally {
        conn.release();
        await db.end();
    }
})();
