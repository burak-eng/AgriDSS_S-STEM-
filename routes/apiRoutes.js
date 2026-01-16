// DOSYA: routes/apiRoutes.js

const express = require('express');
const router = express.Router();

// Az önce oluşturduğumuz "Beyin" dosyasını (Controller) buraya çağırıyoruz
// NOT: Eğer controller dosyasının adını farklı koyduysan burayı düzelt
const dashboardController = require('../controllers/dashboardController');

// --- YÖNLENDİRMELER ---

// Tarayıcı "/api/dashboard" adresine giderse, dashboardController çalışsın
router.get('/dashboard', dashboardController.getDashboardVerileri);

// Bu sayfayı dışarıya açıyoruz ki server.js kullanabilsin
module.exports = router;
// --- MEVCUT KODLARININ ALTINA EKLE ---

// Silme Rotası (Örnek: /api/baraj-sil/5)
router.delete('/baraj-sil/:id', dashboardController.barajSil);

// Güncelleme Rotası
router.put('/baraj-guncelle/:id', dashboardController.barajGuncelle);
// Tarlaları listeleme rotası
router.get('/tarlalar', dashboardController.getTarlalar);