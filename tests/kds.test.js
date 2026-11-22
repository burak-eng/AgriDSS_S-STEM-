const { test } = require('node:test');
const assert = require('node:assert');
const { _urunleriPuanla } = require('../controllers/kdsController');

const urunler = [
    { id: 1, urun_adi: 'Buğday', urun_kategorisi: 'Hububat', su_ihtiyaci_mm: 450, min_ph: 6, max_ph: 7.5, ortalama_verim_kg_da: 280, baz_fiyat_tl: 11.5 },
    { id: 3, urun_adi: 'Pamuk', urun_kategorisi: 'Endüstri', su_ihtiyaci_mm: 800, min_ph: 6, max_ph: 7.5, ortalama_verim_kg_da: 480, baz_fiyat_tl: 24 },
    { id: 5, urun_adi: 'Domates', urun_kategorisi: 'Sebze', su_ihtiyaci_mm: 600, min_ph: 5.5, max_ph: 6.8, ortalama_verim_kg_da: 6500, baz_fiyat_tl: 8 }
];

test('su kıtlığında az su isteyen ürün su puanında öne geçer', () => {
    const parsel = { ph: 7, doluluk: 20, mesafe_km: 18, alan_da: 100 };
    const o = _urunleriPuanla(parsel, urunler, null);
    const bugday = o.find(x => x.urun_adi === 'Buğday');
    const pamuk = o.find(x => x.urun_adi === 'Pamuk');
    assert.ok(bugday.alt_puanlar.su > pamuk.alt_puanlar.su);
});

test('pH aralık dışıysa toprak puanı düşer', () => {
    const parsel = { ph: 8.4, doluluk: 90, mesafe_km: 2, alan_da: 100 };
    const domates = _urunleriPuanla(parsel, urunler, null).find(x => x.urun_adi === 'Domates');
    assert.ok(domates.alt_puanlar.toprak < 100);
    assert.ok(domates.gerekce.some(g => g.includes('dışında')));
});

test('geçen yıl ekilen ürüne ekim nöbeti cezası uygulanır', () => {
    const parsel = { ph: 6.5, doluluk: 80, mesafe_km: 3, alan_da: 50 };
    const normal = _urunleriPuanla(parsel, urunler, null).find(x => x.urun_id === 1);
    const cezali = _urunleriPuanla(parsel, urunler, 1).find(x => x.urun_id === 1);
    assert.strictEqual(normal.puan - cezali.puan, 10);
});

test('sonuçlar puana göre azalan sıralıdır ve 0-100 aralığındadır', () => {
    const o = _urunleriPuanla({ ph: 6.5, doluluk: 60, mesafe_km: 8, alan_da: 200 }, urunler, null);
    for (let i = 1; i < o.length; i++) assert.ok(o[i - 1].puan >= o[i].puan);
    o.forEach(x => assert.ok(x.puan >= 0 && x.puan <= 100));
});

test('maliyeti gelirini aşan ürün ekonomi puanı 0 alır ve zarar uyarısı verir', () => {
    const pahali = [{ id: 9, urun_adi: 'Pahalı', su_ihtiyaci_mm: 500, min_ph: 6, max_ph: 7, ortalama_verim_kg_da: 100, baz_fiyat_tl: 10, uretim_maliyeti_tl_da: 5000 },
                    { id: 1, urun_adi: 'Buğday', su_ihtiyaci_mm: 450, min_ph: 6, max_ph: 7.5, ortalama_verim_kg_da: 280, baz_fiyat_tl: 11.5, uretim_maliyeti_tl_da: 2000 }];
    const o = _urunleriPuanla({ ph: 6.5, doluluk: 80, mesafe_km: 3, alan_da: 10 }, pahali, null).find(x => x.urun_id === 9);
    assert.strictEqual(o.alt_puanlar.ekonomi, 0);
    assert.ok(o.beklenen_net_kar_tl < 0);
    assert.ok(o.gerekce.some(g => g.includes('zarar')));
});

test('kuru parselde yalnız kuru tarıma uygun ürünler değerlendirilir', () => {
    const katalog = [
        { id: 1, urun_adi: 'Buğday', tarim_tipi: 'kuru,sulu', su_ihtiyaci_mm: 450, min_ph: 6, max_ph: 7.5, ortalama_verim_kg_da: 300, baz_fiyat_tl: 9, uretim_maliyeti_tl_da: 2000 },
        { id: 2, urun_adi: 'Mısır', tarim_tipi: 'sulu', su_ihtiyaci_mm: 700, min_ph: 5.5, max_ph: 7, ortalama_verim_kg_da: 1000, baz_fiyat_tl: 7.5, uretim_maliyeti_tl_da: 6000 },
        { id: 3, urun_adi: 'Nohut', tarim_tipi: 'kuru', su_ihtiyaci_mm: 350, min_ph: 6, max_ph: 8, ortalama_verim_kg_da: 125, baz_fiyat_tl: 33, uretim_maliyeti_tl_da: 3000 }
    ];
    const kuru = _urunleriPuanla({ ph: 7, doluluk: 10, mesafe_km: 30, alan_da: 10, sulama: 'kuru' }, katalog, null).map(o => o.urun_adi).sort();
    assert.deepStrictEqual(kuru, ['Buğday', 'Nohut']);
    const sulu = _urunleriPuanla({ ph: 7, doluluk: 80, mesafe_km: 2, alan_da: 10, sulama: 'sulu' }, katalog, null).map(o => o.urun_adi).sort();
    assert.deepStrictEqual(sulu, ['Buğday', 'Mısır']);
});
