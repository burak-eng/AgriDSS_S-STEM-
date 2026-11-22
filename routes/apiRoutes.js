// DOSYA: routes/apiRoutes.js
// Tüm rotalar oturum ister (server.js). rolGerekli(...) ek rol kısıtı koyar; admin her zaman geçer.
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const kdsController = require('../controllers/kdsController');
const authController = require('../controllers/authController');
const rol = require('../controllers/rolController');
const { rolGerekli } = authController;

const YONETIM = rolGerekli('mudurluk');
const SAHA = rolGerekli('muhendis');

// Oturum
router.get('/ben', authController.ben);

// Seçim listeleri (tüm roller)
router.get('/sehirler', rol.sehirler);
router.get('/su-kaynaklari', rol.suKaynaklari);
router.get('/kooperatifler', rol.kooperatifler);
router.get('/urun-listesi', rol.urunKatalogu);
router.get('/urunler', dashboardController.getUrunKatalogu);

// Parsel ve öneri (kapsam controller içinde uygulanır)
router.get('/parseller', rol.parseller);
router.get('/oneri/:parselNo', kdsController.parselOnerisi);
router.get('/tarlalar', rolGerekli('mudurluk', 'kooperatif', 'muhendis'), dashboardController.getTarlalar);

// Rol panelleri
router.get('/mudurluk/ozet', YONETIM, rol.mudurlukOzet);
router.get('/kooperatif/ozet', rolGerekli('kooperatif'), rol.kooperatifOzet);
router.get('/muhendis/ciftciler', SAHA, rol.muhendisCiftcileri);
router.post('/muhendis/ciftci', SAHA, rol.ciftciEkle);
router.post('/parsel', SAHA, rol.parselEkle);
router.post('/toprak-analiz', SAHA, rol.toprakAnaliziEkle);
router.post('/ekim-kaydi', rolGerekli('muhendis', 'ciftci'), rol.ekimKaydiEkle);

// Genel göstergeler ve analiz
router.get('/ozet', YONETIM, kdsController.ozet);
router.get('/dashboard', YONETIM, dashboardController.getDashboardVerileri);
router.get('/all-data', rolGerekli('mudurluk', 'kooperatif', 'muhendis'), dashboardController.getAllData);
router.get('/gecmis-test', rolGerekli('mudurluk', 'kooperatif', 'muhendis'), kdsController.gecmisSezonTesti);

// Baraj yönetimi (yalnız müdürlük / yönetici)
router.post('/baraj-ekle', YONETIM, dashboardController.barajEkle);
router.put('/baraj-guncelle/:id', YONETIM, dashboardController.barajGuncelle);
router.delete('/baraj-sil/:id', YONETIM, dashboardController.barajSil);

module.exports = router;
