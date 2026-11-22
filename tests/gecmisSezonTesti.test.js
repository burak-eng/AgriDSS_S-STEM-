const { test } = require('node:test');
const assert = require('node:assert');
const { calistir } = require('../services/gecmisSezonTesti');

function ornekVeri() {
    const seri = [];
    for (let y = 2010; y <= 2020; y++) {
        seri.push({ urun_adi: 'A', yil: y, verim_kg_da: 300, fiyat_tl_kg: 10 });
        seri.push({ urun_adi: 'B', yil: y, verim_kg_da: 200, fiyat_tl_kg: 12 });
    }
    const endeks = {};
    for (let y = 2008; y <= 2020; y++) endeks[y] = 100;
    const maliyetler = [
        { urun_adi: 'A', maliyet_tl_da: 1000, referans_yil: 2020 },
        { urun_adi: 'B', maliyet_tl_da: 1000, referans_yil: 2020 }
    ];
    return { seri, endeks, maliyetler, urunler: ['A', 'B'], gelenekselUrun: 'A' };
}

test('geleceği görmez: son yılın verisi değişse de önceki yılların kararı değişmez', () => {
    const p1 = ornekVeri();
    const r1 = calistir(p1);
    const p2 = ornekVeri();
    p2.seri.find(r => r.urun_adi === 'B' && r.yil === 2020).fiyat_tl_kg = 999; // 2020'de B patlıyor
    const r2 = calistir(p2);
    const once = r => r.yillar.filter(y => y.yil < 2020).map(y => y.model.urun);
    assert.deepStrictEqual(once(r1), once(r2));
    // 2020 kararı da değişmemeli: model 2020 fiyatını karar anında bilemez
    assert.strictEqual(r1.yillar.at(-1).model.urun, r2.yillar.at(-1).model.urun);
    // ama gerçekleşen en iyi ürün 2020'de B olmalı
    assert.strictEqual(r2.yillar.at(-1).en_iyi.urun, 'B');
});

test('sabit koşullarda model her yıl doğru ürünü bulur', () => {
    const r = calistir(ornekVeri());
    assert.ok(r.yillar.length > 0);
    r.yillar.forEach(y => assert.strictEqual(y.model.urun, 'A')); // A: 3000-1000 > B: 2400-1000
    assert.strictEqual(r.ozet.isabet_orani, 100);
});
