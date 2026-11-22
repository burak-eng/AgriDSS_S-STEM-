# 🌱 AgriDSS — Tarımsal Karar Destek Sistemi

[![Testler](https://github.com/burak-eng/AgriDSS_S-STEM-/actions/workflows/test.yml/badge.svg)](https://github.com/burak-eng/AgriDSS_S-STEM-/actions/workflows/test.yml)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Veri](https://img.shields.io/badge/Veri-FAOSTAT%20%2F%20T%C3%9C%C4%B0K-2e7d32)

**"Bu tarlaya bu yıl ne ekilmeli?"** sorusunu su kaynağı, toprak analizi ve ekonomik verilerle cevaplayan,
**Müdürlük → Kooperatif → Ziraat Mühendisi → Çiftçi** olmak üzere dört kademeli, web tabanlı bir karar destek sistemi.

> 🇬🇧 *English summary at the bottom.*

<p align="center">
  <img src="docs/ekran/02-mudurluk.png" width="68%" alt="Müdürlük paneli">
  &nbsp;
  <img src="docs/ekran/05-ciftci-mobil.png" width="24%" alt="Çiftçi mobil ekranı">
</p>

---

## İçindekiler
- [Ne yapar?](#ne-yapar)
- [Dört kademe](#dört-kademe)
- [Öneri motoru](#öneri-motoru)
- [Geçmiş sezon testi (backtest)](#geçmiş-sezon-testi-backtest)
- [Mimari](#mimari)
- [Kurulum](#kurulum)
- [Güvenlik](#güvenlik)
- [Bilinen sınırlar ve yol haritası](#bilinen-sınırlar-ve-yol-haritası)

## Ne yapar?
- **Parsel bazlı ekim önerisi.** Her tarla için 10 ürünü 0–100 arası puanlar ve sıralar. Beklenen verimi, geliri, net kârı ve su ihtiyacını hesaplar. **Her önerinin gerekçesini** de yazar.
- **Bölgesel planlama.** Müdürlük ve kooperatifler için mevcut ve önerilen ekim desenini, zarar riskini ve riskli su kaynaklarını gösterir.
- **Saha veri girişi.** Ziraat mühendisi çiftçi, parsel (telefondan konum alarak), toprak analizi ve ekim/hasat kaydı girer.
- **Çiftçiye rapor.** Yazdırılabilir, imza alanlı ekim planlama raporu üretir.
- **Bilimsel doğrulama.** Model, 2007–2024 arası **gerçek Türkiye verisiyle** geriye dönük test edilir ve basit stratejilerle karşılaştırılır.

## Dört kademe
| Kademe | Ekran | Ne görür / yapar |
|---|---|---|
| 🏛️ **Müdürlük** (il, bölge veya ulusal) | `/mudurluk` | Kapsamındaki parsellerin ekim deseni, il bazında tablo, zarar riski, riskli barajlar, önerilere uyulursa ekonomik etki |
| 👥 **Kooperatif** | `/kooperatif` | Üyelerin toplu ekim ve satış planı, beklenen üretim (ton), su ihtiyacı, üye listesi |
| 🧑‍🔬 **Ziraat Mühendisi** | `/muhendis` | Kendi çiftçileri ve parselleri, veri girişi, öneri ve rapor |
| 🚜 **Çiftçi** | `/ciftci` | Telefona uygun sade ekran: *"Bu yıl önerimiz: Nohut — tahmini net kazanç: …"* |

Her kullanıcı **yalnızca kendi kapsamındaki veriyi** görür. Örneğin il müdürlüğü sadece kendi ilini, mühendis sadece kendi çiftçilerini görür. Kapsam kuralları [`services/kapsam.js`](services/kapsam.js) dosyasındadır.
Sistem 81 ilin tamamını destekler.

<table>
<tr>
<td width="50%"><img src="docs/ekran/04-muhendis.png" alt="Mühendis paneli"><br><sub>Mühendis paneli: çiftçiler, parseller, öneriler</sub></td>
<td width="50%"><img src="docs/ekran/03-kooperatif.png" alt="Kooperatif paneli"><br><sub>Kooperatif paneli: toplu ekim ve satış planı</sub></td>
</tr>
<tr>
<td><img src="docs/ekran/08-oneri-penceresi.png" alt="Öneri penceresi"><br><sub>Gerekçeli ekim önerisi</sub></td>
<td><img src="docs/ekran/06-rapor.png" alt="Çiftçi raporu"><br><sub>Yazdırılabilir çiftçi raporu</sub></td>
</tr>
</table>

## Öneri motoru
Kaynak kod: [`services/oneriMotoru.js`](services/oneriMotoru.js)

| Bileşen | Ağırlık | Nasıl hesaplanır |
|---|---|---|
| 💧 Su yeterliliği | %40 | Sulu parselde en yakın kaynağın doluluğu × mesafe katsayısı, ürünün su ihtiyacıyla karşılaştırılır |
| 🧪 Toprak uyumu | %30 | Son analizdeki pH, ürünün ideal aralığıyla karşılaştırılır; aralık dışındaki her birim için −40 puan |
| 💰 Net kâr | %30 | Beklenen verim × fiyat − üretim maliyeti. Fark korunur ama tek bir ürünün diğerlerini ezmemesi için karekök ölçeği kullanılır |
| 🔄 Ekim nöbeti | −10 | Geçen yıl ekilen ürün cezalandırılır |

- **Su stresinin verime etkisi** FAO-33 yöntemiyle hesaplanır: `1 − Ya/Ym = Ky × (1 − ETa/ETm)`. Mısır suya çok hassas (Ky = 1,25), pamuk dayanıklı (Ky = 0,85).
- **Kuru parsellerde** sadece kuru tarıma uygun ürünler değerlendirilir; sulu parsellerde sulu tarım ürünleri.
- **Verim ve fiyatlar** FAOSTAT 2024 Türkiye verisidir (kaynağı TÜİK). Buğday maliyeti TZOB 2024 verisine dayanır.

## Geçmiş sezon testi (backtest)
Kaynak kod: [`services/gecmisSezonTesti.js`](services/gecmisSezonTesti.js) · Ekran: `/gecmis-test`

Model 2007–2024 arasında her yıl için **sadece o yıldan önceki bilgiyle** karar verir. Sonuç, o yılın **gerçekleşen** verim ve fiyatıyla ölçülür. Geleceği görmediği birim testle doğrulanmıştır.

**Kuru tarım** (buğday, arpa, nohut, mercimek, ayçiçeği), 18 sezon, yıllık ortalama net kâr (2024 TL/dekar):

| Strateji | Net kâr | Ulaşılabilecek en iyiye göre |
|---|---:|---:|
| Tavan (geleceği bilen) | 3.037 | %100 |
| Geçen yılın en kârlısını ek | 2.989 | %98 |
| **AgriDSS modeli** | **2.802** | **%92** |
| Rastgele / karışık | 656 | %22 |
| Hep buğday | −550 | zarar |

Model, geleneksel tek ürün stratejisinden ve rastgele seçimden çok daha iyi sonuç veriyor. Ama **basit "geçen yılın kazananı" kuralını henüz geçemiyor.** Bu sonucu gizlemiyorum; modelin hangi noktalarda geliştirilmesi gerektiğini gösteriyor. Ayrıntılar için [yol haritası](#bilinen-sınırlar-ve-yol-haritası)na bakın.

<details><summary>Geçmiş sezon testi ekranı</summary>
<img src="docs/ekran/07-gecmis-sezon-testi.png" alt="Geçmiş sezon testi">
</details>

## Mimari
```
views/            HTML sayfaları (rol ekranları, rapor, giriş)
public/           CSS ve istemci JS (oturum.js: rol bazlı menü, yardımcılar)
routes/           REST API rotaları + rol yetkileri
controllers/      auth, kds (öneri ve özet), rol panelleri, baraj CRUD
services/
  oneriMotoru.js      puanlama motoru (tek parsel ve toplu)
  gecmisSezonTesti.js geriye dönük test motoru
  kapsam.js           rol → görünür veri kapsamı
database/         şema, FAOSTAT verisi, rol migrasyonu
scripts/          demo veri ve kullanıcı yönetimi
tests/            node:test birim testleri (GitHub Actions'ta çalışır)
```
**Teknolojiler:** Node.js (Express 5), MySQL 8, express-session, Chart.js, Leaflet. Şifreler Node'un yerleşik `crypto.scrypt` fonksiyonuyla hash'lenir; ek bir framework kullanılmaz.

## Kurulum
Gereksinimler: Node.js 20+ ve MySQL 8 (WAMP/XAMPP olabilir).

```bash
npm install
cp .env.example .env                        # SESSION_SECRET değerini doldurun

mysql -uroot < database/agridss_db.sql
mysql -uroot agridss_db < database/tarihsel_veri.sql
mysql -uroot agridss_db < database/roller_migrasyon.sql
node scripts/demo_veri.js                   # demo kullanıcılar

npm start                                   # http://localhost:3001
```

**Demo hesaplar** (şifre: `Demo12345!`):

| Hesap | Rol |
|---|---|
| `demo_bakanlik` | Ulusal müdürlük (tüm iller) |
| `demo_bolge_mudurlugu` | İç Anadolu Bölge Müdürlüğü |
| `demo_il_mudurlugu` | Konya İl Müdürlüğü |
| `demo_kooperatif` | Konya kooperatifi |
| `demo_muhendis` | Ziraat mühendisi (Konya/Ankara) |
| `demo_ciftci` | Çiftçi (Konya) |

Yönetici hesabı `admin / 1234`'tür; ilk iş değiştirin: `npm run kullanici -- admin YeniSifre123`

| Komut | Açıklama |
|---|---|
| `npm start` | Sunucuyu başlatır |
| `npm test` | Birim testleri (öneri motoru, geçmiş sezon testi, kapsam) |
| `npm run lint` | ESLint |
| `npm run kullanici -- <ad> <şifre> ["Ad Soyad"]` | Kullanıcı ekler veya şifre değiştirir |

## Güvenlik
- Oturum zorunlu; sayfa ve API erişimi role göre sınırlı (`rolGerekli`). Her sorgu kullanıcının kapsamıyla filtrelenir.
- Şifreler scrypt ile tuzlanıp hash'lenir. Eski düz metin şifreler ilk girişte otomatik dönüştürülür.
- Giriş denemesi sınırı var: IP başına 15 dakikada 10 hatalı deneme.
- Tüm SQL sorguları parametrelidir. Veritabanından gelen metinler ekrana HTML kaçışıyla basılır (XSS koruması).
- `.env` dosyası ve proje kökü dışarıya servis edilmez.

## Bilinen sınırlar ve yol haritası
**Şu anki sınırlar**
- **Demo veri sentetiktir.** Parseller, su kaynakları ve üretim kayıtları gerçek değildir. FAOSTAT serileri ise gerçek veridir.
- **Model yağışı henüz hesaba katmıyor;** kuru tarımda ortalama verim varsayılıyor.
- **Ürün kısıtı yok.** Ürün başına pazar kapasitesi ve çok yıllık ekim nöbeti sınırı olmadığı için öneriler tek ürüne (ayçiçeği) yığılabiliyor.
- **Maliyetler tahmindir.** Buğday dışındaki ürünlerin maliyetleri referans tahminidir ve bir ziraat mühendisince doğrulanmalıdır.
- **Geçmiş sezon testi Türkiye ortalamasıyla yapıldı.** İl bazlı TÜİK verisiyle tekrarlanmalı.

**Yol haritası**
- [ ] Open-Meteo ile yağış ve sıcaklık verisinin modele eklenmesi
- [ ] Pazar kapasitesi ve ekim nöbeti kısıtlı optimizasyon (doğrusal programlama)
- [ ] Hava tahminine dayalı hastalık erken uyarısı
- [ ] Sentinel-2 uydu görüntüsüyle parsel NDVI takibi
- [ ] Çevrimdışı çalışan mobil sürüm (PWA)
- [ ] İl bazlı TÜİK verisiyle geçmiş sezon testinin yenilenmesi

## Veri kaynakları
- **FAOSTAT** (CC BY 4.0): Türkiye ürün verimi, hasat alanı, üretici fiyatları ve tarım üretici fiyat endeksi (TÜİK kaynaklı)
- **TZOB:** 2024 buğday üretim maliyeti
- **FAO Irrigation and Drainage Paper 33:** su stresi–verim katsayıları (Ky)

---

## 🇬🇧 English summary
**AgriDSS** is a role-based agricultural decision support system for Turkey. It answers *"what should be planted on this field this season?"*

- **Four tiers with row-level data scoping:** Ministry/regional directorate, cooperative, agronomist, farmer.
- **Explainable scoring engine.** It combines water availability (reservoir level × distance), soil pH fit and expected net profit. Yield under water stress follows the FAO-33 relationship `1 − Ya/Ym = Ky(1 − ETa/ETm)`. A crop-rotation penalty is applied.
- **Walk-forward backtest on real FAOSTAT data (2007–2024).** Each season's decision uses only prior information. The model reaches 92% of the hindsight optimum and clearly beats monoculture and random baselines. It does not yet beat the naive "plant last year's winner" rule; the limitations are documented openly above.
- **Stack:** Node.js/Express 5, MySQL, server-side sessions with scrypt password hashing, Chart.js. Unit tests run with `node:test` on GitHub Actions.

---
*Bu proje bir lisans projesi olarak başlamış ve geliştirilmeye devam etmektedir.*
