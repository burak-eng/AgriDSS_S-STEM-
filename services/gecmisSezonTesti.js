// DOSYA: services/gecmisSezonTesti.js
// Geçmiş sezon testi (backtest): "Model her yıl ekim kararını verseydi ne olurdu?"
//
// Kural: Y yılı kararı yalnızca Y-1 ve öncesindeki bilgiyle verilir (geleceği görmek yok).
// Sonuç Y yılının GERÇEKLEŞEN verim ve fiyatıyla değerlendirilir.
//
// Tahminler (ekim anında bilinen):
//   beklenen verim  = son 3 yılın ortalama verimi
//   beklenen fiyat  = geçen yılın fiyatı x geçen yılki tarım enflasyonu (endeks_{Y-1}/endeks_{Y-2})
//   beklenen maliyet= referans maliyet x (endeks_{Y-1}/endeks_ref) x aynı enflasyon
// Gerçekleşen:
//   net = gerçek verim x gerçek fiyat - referans maliyet x (endeks_Y/endeks_ref)
// Tüm yılların sonuçları karşılaştırılabilsin diye referans yıl TL'sine çevrilir.

const VERIM_PENCERESI = 3;

/**
 * @param {object} p
 * @param {Array<{urun_adi:string, yil:number, verim_kg_da:number, fiyat_tl_kg:number}>} p.seri
 * @param {Object<number, number>} p.endeks  yıl -> fiyat endeksi
 * @param {Array<{urun_adi:string, maliyet_tl_da:number, referans_yil:number}>} p.maliyetler
 * @param {string[]} p.urunler       karşılaştırılacak ürünler
 * @param {string}   p.gelenekselUrun "hep aynı ürün" stratejisinin ürünü
 * @param {number}   [p.maliyetCarpani=1]  duyarlılık analizi için maliyetleri ölçekler
 */
function calistir({ seri, endeks, maliyetler, urunler, gelenekselUrun, maliyetCarpani = 1 }) {
    const veri = {};
    for (const r of seri) (veri[r.urun_adi] ||= {})[r.yil] = r;
    const maliyet = Object.fromEntries(maliyetler.map(m => [m.urun_adi, m]));
    const refYil = maliyetler[0].referans_yil;
    const reel = (tutar, yil) => tutar * endeks[refYil] / endeks[yil]; // Y yılı TL -> referans yıl TL

    const tumYillar = [...new Set(seri.map(r => r.yil))].sort((a, b) => a - b);
    const ilkYil = tumYillar[0] + VERIM_PENCERESI;
    const yillar = tumYillar.filter(y => y >= ilkYil && endeks[y] && endeks[y - 1] && endeks[y - 2]);

    const gercekNet = (u, y) => {
        const r = veri[u][y], m = maliyet[u];
        return r.verim_kg_da * r.fiyat_tl_kg - m.maliyet_tl_da * maliyetCarpani * endeks[y] / endeks[m.referans_yil];
    };

    const sonuc = [];
    let oncekiEnIyi = null;

    for (const y of yillar) {
        const enf = endeks[y - 1] / endeks[y - 2];
        const satirlar = [];
        for (const u of urunler) {
            if (!veri[u] || !veri[u][y] || !maliyet[u]) continue;
            const gecmis = [];
            for (let k = 1; k <= VERIM_PENCERESI; k++) if (veri[u][y - k]) gecmis.push(veri[u][y - k].verim_kg_da);
            if (gecmis.length < VERIM_PENCERESI || !veri[u][y - 1]) continue;

            const bVerim = gecmis.reduce((a, b) => a + b, 0) / gecmis.length;
            const bFiyat = veri[u][y - 1].fiyat_tl_kg * enf;
            const bMaliyet = maliyet[u].maliyet_tl_da * maliyetCarpani * endeks[y - 1] / endeks[maliyet[u].referans_yil] * enf;
            const net = gercekNet(u, y);
            satirlar.push({
                urun: u,
                beklenen_net: bVerim * bFiyat - bMaliyet,
                gercek_net: net,
                gercek_net_reel: reel(net, y)
            });
        }
        if (satirlar.length < 2) continue;

        const modelSecimi = satirlar.reduce((a, b) => (b.beklenen_net > a.beklenen_net ? b : a));
        const enIyi = satirlar.reduce((a, b) => (b.gercek_net > a.gercek_net ? b : a));
        const gelenek = satirlar.find(s => s.urun === gelenekselUrun) || null;
        // "Geçen yıl en çok kazandıran ürünü ek" — çiftçinin sık yaptığı şey
        const takip = (oncekiEnIyi && satirlar.find(s => s.urun === oncekiEnIyi)) || null;
        const ortalama = satirlar.reduce((a, s) => a + s.gercek_net_reel, 0) / satirlar.length;

        // Tahmin edilen sıralama ile gerçek sıralama arasındaki Spearman korelasyonu
        const sira = (arr, key) => {
            const s = [...arr].sort((a, b) => b[key] - a[key]).map(x => x.urun);
            return Object.fromEntries(s.map((u, i) => [u, i + 1]));
        };
        const rb = sira(satirlar, 'beklenen_net'), rg = sira(satirlar, 'gercek_net');
        const n = satirlar.length;
        const d2 = satirlar.reduce((a, s) => a + (rb[s.urun] - rg[s.urun]) ** 2, 0);
        const spearman = 1 - (6 * d2) / (n * (n * n - 1));

        sonuc.push({
            yil: y,
            model: { urun: modelSecimi.urun, net_reel: Math.round(modelSecimi.gercek_net_reel) },
            en_iyi: { urun: enIyi.urun, net_reel: Math.round(enIyi.gercek_net_reel) },
            gecen_yili_takip: takip ? { urun: takip.urun, net_reel: Math.round(takip.gercek_net_reel) } : null,
            geleneksel: gelenek ? { urun: gelenek.urun, net_reel: Math.round(gelenek.gercek_net_reel) } : null,
            ortalama_net_reel: Math.round(ortalama),
            isabet: modelSecimi.urun === enIyi.urun,
            ilk_ikide: rg[modelSecimi.urun] <= 2,
            spearman: Math.round(spearman * 100) / 100,
            urunler: satirlar.map(s => ({ urun: s.urun, beklenen: Math.round(s.beklenen_net), gercek: Math.round(s.gercek_net) }))
        });
        oncekiEnIyi = enIyi.urun;
    }

    const ort = (f) => {
        const v = sonuc.map(f).filter(x => x != null);
        return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
    };
    const tavan = ort(s => s.en_iyi.net_reel);
    const strateji = (ad, aciklama, f) => {
        const o = ort(f);
        return { ad, aciklama, ort_net_reel: o, tavana_gore_yuzde: tavan > 0 && o != null ? Math.round(o / tavan * 100) : null };
    };

    return {
        referans_yil: refYil,
        donem: sonuc.length ? `${sonuc[0].yil}–${sonuc[sonuc.length - 1].yil}` : '-',
        yil_sayisi: sonuc.length,
        ozet: {
            isabet_orani: Math.round(sonuc.filter(s => s.isabet).length / (sonuc.length || 1) * 100),
            ilk_iki_orani: Math.round(sonuc.filter(s => s.ilk_ikide).length / (sonuc.length || 1) * 100),
            ort_spearman: Math.round(sonuc.reduce((a, s) => a + s.spearman, 0) / (sonuc.length || 1) * 100) / 100,
            stratejiler: [
                strateji('AgriDSS modeli', 'Beklenen net kârı en yüksek ürün', s => s.model.net_reel),
                strateji('Geçen yılın kazananı', 'Geçen yıl en çok kazandıran ürün', s => s.gecen_yili_takip && s.gecen_yili_takip.net_reel),
                strateji(`Hep ${gelenekselUrun}`, 'Her yıl aynı geleneksel ürün', s => s.geleneksel && s.geleneksel.net_reel),
                strateji('Rastgele / karışık', 'Tüm ürünlerin ortalaması', s => s.ortalama_net_reel),
                strateji('Tavan (geleceği bilen)', 'Ulaşılabilecek en iyi sonuç', s => s.en_iyi.net_reel)
            ]
        },
        yillar: sonuc
    };
}

module.exports = { calistir, VERIM_PENCERESI };
