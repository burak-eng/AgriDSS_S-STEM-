-- AgriDSS: rol yapısı (Müdürlük / Kooperatif / Ziraat Mühendisi / Çiftçi) ve gerçek ürün kataloğu
-- tarihsel_veri.sql'den SONRA çalıştırın. Tekrar çalıştırılabilir değildir (ALTER ... ADD COLUMN).
SET NAMES utf8mb4;

-- 1) KOOPERATİFLER
CREATE TABLE IF NOT EXISTS tbl_kooperatifler (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ad VARCHAR(150) NOT NULL,
  sehir_id INT NOT NULL,
  olusturulma_tarihi DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY (sehir_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_turkish_ci;

-- 2) KULLANICILAR: rol ve bağlılıklar
--   mudurluk: sehir_id dolu -> il müdürlüğü; bolge_no dolu -> bölge müdürlüğü; ikisi boş -> ulusal (bakanlık)
--   kooperatif: kooperatif_id
--   ciftci: muhendis_id (danışmanı), kooperatif_id (üyesi olduğu), sehir_id
--   Şifresi NULL olan çiftçi sisteme giriş yapamaz; mühendisi onun adına kayıt tutar.
ALTER TABLE tbl_kullanicilar
  MODIFY sifre VARCHAR(255) NULL,
  ADD COLUMN rol ENUM('admin','mudurluk','kooperatif','muhendis','ciftci') NOT NULL DEFAULT 'ciftci' AFTER ad_soyad,
  ADD COLUMN sehir_id INT NULL AFTER rol,
  ADD COLUMN bolge_no TINYINT NULL AFTER sehir_id,
  ADD COLUMN kooperatif_id INT NULL AFTER bolge_no,
  ADD COLUMN muhendis_id INT NULL AFTER kooperatif_id,
  ADD COLUMN telefon VARCHAR(20) NULL AFTER muhendis_id,
  ADD KEY (rol), ADD KEY (sehir_id), ADD KEY (kooperatif_id), ADD KEY (muhendis_id);
UPDATE tbl_kullanicilar SET rol = 'admin' WHERE kullanici_adi = 'admin';

-- 3) PARSELLER: il (81 il tablosuna bağlı) ve sulama tipi
ALTER TABLE tbl_parseller
  ADD COLUMN sehir_id INT NULL AFTER bolge_id,
  ADD COLUMN sulama ENUM('sulu','kuru') NOT NULL DEFAULT 'kuru' AFTER suya_mesafe_km,
  ADD KEY (sehir_id), ADD KEY (kullanici_id);
UPDATE tbl_parseller p JOIN tbl_bolgeler b ON b.id = p.bolge_id JOIN tbl_sehirler s ON s.sehir_adi = b.sehir_adi
   SET p.sehir_id = s.id;
UPDATE tbl_parseller SET sulama = IF(suya_mesafe_km <= 10, 'sulu', 'kuru');

-- Su kaynaklarında şehri boş olanları bölge tablosundan doldur
UPDATE tbl_su_kaynaklari k JOIN tbl_bolgeler b ON b.id = k.bolge_id JOIN tbl_sehirler s ON s.sehir_adi = b.sehir_adi
   SET k.sehir_id = s.id WHERE k.sehir_id IS NULL;

-- 4) ÜRÜN KATALOĞU: FAOSTAT 2024 Türkiye ortalama verim ve üretici fiyatı (TÜİK kaynaklı),
--    maliyet tbl_maliyet_referans'tan. pH, su ihtiyacı ve Ky literatür referansıdır; mühendis doğrulamalıdır.
ALTER TABLE tbl_urun_katalog
  ADD COLUMN tarim_tipi SET('kuru','sulu') NOT NULL DEFAULT 'sulu' AFTER urun_kategorisi,
  ADD COLUMN veri_kaynagi VARCHAR(120) NULL AFTER tarim_tipi;

UPDATE tbl_urun_katalog SET ortalama_verim_kg_da=300, baz_fiyat_tl=9.18, uretim_maliyeti_tl_da=3265, urun_kategorisi='Hububat', tarim_tipi='kuru,sulu', veri_kaynagi='FAOSTAT 2024 + TZOB 2024 maliyet' WHERE urun_adi='Buğday';
UPDATE tbl_urun_katalog SET ortalama_verim_kg_da=1026, baz_fiyat_tl=7.48, uretim_maliyeti_tl_da=6800, urun_kategorisi='Hububat', tarim_tipi='sulu', veri_kaynagi='FAOSTAT 2024; maliyet tahmin' WHERE urun_adi='Mısır';
UPDATE tbl_urun_katalog SET urun_kategorisi='Endüstri', tarim_tipi='sulu', veri_kaynagi='Tahmin (FAOSTAT fiyat yok)' WHERE urun_adi='Pamuk';
UPDATE tbl_urun_katalog SET ortalama_verim_kg_da=226, baz_fiyat_tl=21.28, uretim_maliyeti_tl_da=3500, urun_kategorisi='Yağlı Tohum', tarim_tipi='kuru,sulu', veri_kaynagi='FAOSTAT 2024; maliyet tahmin' WHERE urun_adi='Ayçiçeği';
UPDATE tbl_urun_katalog SET ortalama_verim_kg_da=8017, baz_fiyat_tl=12.95, uretim_maliyeti_tl_da=75000, urun_kategorisi='Sebze', tarim_tipi='sulu', veri_kaynagi='FAOSTAT 2024; maliyet tahmin' WHERE urun_adi='Domates';

INSERT INTO tbl_urun_katalog (urun_adi, su_ihtiyaci_mm, su_stres_katsayisi_ky, min_ph, max_ph, ideal_sicaklik_min, ideal_sicaklik_max,
                              ortalama_verim_kg_da, baz_fiyat_tl, uretim_maliyeti_tl_da, urun_kategorisi, tarim_tipi, veri_kaynagi) VALUES
('Arpa',          400, 1.00, 6.00, 8.50, 12, 28, 254,  7.33,  2800,  'Hububat',     'kuru',      'FAOSTAT 2024; maliyet tahmin'),
('Nohut',         350, 1.15, 6.00, 8.00, 15, 30, 125,  33.57, 3300,  'Baklagil',    'kuru',      'FAOSTAT 2024; maliyet tahmin'),
('Mercimek',      300, 1.15, 6.00, 8.00, 10, 28, 167,  19.25, 3000,  'Baklagil',    'kuru',      'FAOSTAT 2024; maliyet tahmin'),
('Şeker Pancarı', 650, 1.00, 6.50, 8.00, 15, 30, 7093, 1.91,  11500, 'Endüstri',    'sulu',      'FAOSTAT 2024; maliyet tahmin'),
('Patates',       550, 1.10, 5.00, 6.50, 15, 25, 3525, 9.21,  26000, 'Yumru',       'sulu',      'FAOSTAT 2024; maliyet tahmin');
