// --- 1. TÜRKİYE YAPISI VE RİSK SENARYOLARI ---
const turkiye_yapisi = {
    "Akdeniz": ["Adana", "Antalya", "Burdur", "Hatay", "Isparta", "Kahramanmaraş", "Mersin", "Osmaniye"],
    "Doğu Anadolu": ["Erzurum", "Malatya", "Van", "Erzincan", "Elazığ", "Kars", "Ağrı", "Ardahan", "Bingöl", "Bitlis", "Iğdır", "Muş", "Tunceli", "Hakkari"],
    "Ege": ["İzmir", "Aydın", "Denizli", "Manisa", "Muğla", "Afyon", "Kütahya", "Uşak"],
    "Güneydoğu Anadolu": ["Diyarbakır", "Gaziantep", "Şanlıurfa", "Mardin", "Adıyaman", "Batman", "Siirt", "Şırnak", "Kilis"],
    "İç Anadolu": ["Ankara", "Konya", "Kayseri", "Eskişehir", "Sivas", "Aksaray", "Niğde", "Nevşehir", "Kırşehir", "Kırıkkale", "Yozgat", "Çankırı", "Karaman"],
    "Karadeniz": ["Samsun", "Trabzon", "Ordu", "Rize", "Bolu", "Zonguldak", "Amasya", "Artvin", "Bartın", "Bayburt", "Çorum", "Düzce", "Giresun", "Gümüşhane", "Karabük", "Kastamonu", "Sinop", "Tokat"],
    "Marmara": ["İstanbul", "Bursa", "Kocaeli", "Balıkesir", "Sakarya", "Tekirdağ", "Çanakkale", "Edirne", "Kırklareli", "Yalova", "Bilecik"]
};

let yagisGrafik, suGrafik;

// --- 2. DİNAMİK GÜNCELLEME MOTORU ---
function updateDashboard(bolge, il) {
    const banner = document.getElementById('riskBanner');
    const aiBox = document.getElementById('aiAssistantBox');

    // Risk ve AI Senaryoları
    if (bolge === "İç Anadolu") {
        banner.innerHTML = `<div class="risk-content"><h4><i class="fa-solid fa-triangle-exclamation"></i> KRİTİK: Yeraltı Suyu Çöküşü</h4><p>${il} havzasında yeraltı su seviyesi kritik eşiğin (50m) altına inmek üzere.</p><span style="color:#B2FF59; font-weight:bold;">👉 Aksiyon: Vahşi sulama yasağı getirilmesi öneriliyor.</span></div><div class="risk-impact-box"><small>Tahmini Finansal Etki</small><h2>₺450M</h2><span style="background:red; color:white; padding:3px 10px; border-radius:4px; font-weight:900;">KRİTİK</span></div>`;
        aiBox.innerHTML = "Hububat hasat dönemine 20 gün kaldı. TMO alım noktalarındaki yoğunluğu azaltmak için randevu sisteminin %20 kapasite artışıyla çalıştırılması öneriliyor.";
    } else if (bolge === "Akdeniz") {
        banner.innerHTML = `<div class="risk-content"><h4><i class="fa-solid fa-bug"></i> YÜKSEK: Akdeniz Meyve Sineği</h4><p>İhracatlık narenciye bahçelerinde popülasyon artışı tespit edildi.</p><span style="color:#B2FF59; font-weight:bold;">👉 Aksiyon: Toplu ilaçlama takvimi öne çekilmeli.</span></div><div class="risk-impact-box"><small>Tahmini Finansal Etki</small><h2>₺120M</h2></div>`;
        aiBox.innerHTML = "Rusya pazarındaki talep artışı nedeniyle, Narenciye ihracatında gümrük koordinasyonu sağlanmalı.";
    } else if (bolge === "Karadeniz") {
        banner.innerHTML = `<div class="risk-content"><h4><i class="fa-solid fa-cloud-showers-heavy"></i> YÜKSEK: Sel ve Taşkın</h4><p>Metrekareye 100kg yağış bekleniyor. Dere yatakları risk altında.</p><span style="color:#B2FF59; font-weight:bold;">👉 Aksiyon: AFAD ve DSİ teyakkuzda.</span></div><div class="risk-impact-box"><small>Tahmini Finansal Etki</small><h2>₺85M</h2></div>`;
        aiBox.innerHTML = "Aşırı yağışlar fındık kurutma süreçlerini olumsuz etkileyebilir, kapalı alan depolama kapasitesi kontrol edilmeli.";
    } else {
        banner.innerHTML = `<div class="risk-content"><h4><i class="fa-solid fa-shield-halved"></i> Girdi Maliyeti Artışı</h4><p>Gübre fiyatlarındaki belirsizlik ${bolge} ekim kararlarını geciktiriyor.</p><span style="color:#B2FF59; font-weight:bold;">👉 Aksiyon: Destekleme avans ödemesi planlanmalı.</span></div><div class="risk-impact-box"><small>Tahmini Finansal Etki</small><h2>₺20M</h2></div>`;
        aiBox.innerHTML = "Bölge genelinde girdi maliyetlerindeki artış nedeniyle ÇKS başvuru sürelerinin uzatılması tavsiye edilir.";
    }

    renderCharts(bolge, il);
}

function renderCharts(bolge, il) {
    const yCtx = document.getElementById('yagisGrafigi').getContext('2d');
    const sBaslik = document.getElementById('yagisBaslik');
    if (yagisGrafik) yagisGrafik.destroy();

    if (bolge === "Tüm Bölgeler (Özet)") {
        sBaslik.innerHTML = `<i class="fa-solid fa-cloud-rain"></i> Bölgesel Yağış Dağılımı (Mevsimlik)`;
        yagisGrafik = new Chart(yCtx, {
            type: 'bar',
            data: { labels: ['Akdeniz', 'D.Anadolu', 'Ege', 'G.D.Anadolu', 'İç Anadolu', 'Karadeniz', 'Marmara'], datasets: [{ label: 'Yağış (mm)', data: [290, 320, 350, 270, 350, 600, 310], backgroundColor: '#2196F3' }] },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });
    } else {
        // 6 AYLIK TAHMİN
        sBaslik.innerHTML = `<i class="fa-solid fa-calendar-days"></i> ${il} 6 Aylık Stratejik Yağış Projeksiyonu`;
        const aylar = ["Aralık", "Ocak", "Şubat", "Mart", "Nisan", "Mayıs"];
        const bolgeGucu = { "Karadeniz": 90, "Akdeniz": 70, "Ege": 60, "İç Anadolu": 40 };
        const guc = bolgeGucu[bolge] || 50;
        yagisGrafik = new Chart(yCtx, {
            type: 'bar',
            data: { labels: aylar, datasets: [{ label: 'Tahmini Yağış (mm)', data: aylar.map(() => (Math.random() * guc + guc).toFixed(1)), backgroundColor: 'rgba(33, 150, 243, 0.7)', borderColor: '#2196F3', borderWidth: 1 }] },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });
    }

    const sCtx = document.getElementById('barajGrafigi').getContext('2d');
    if (suGrafik) suGrafik.destroy();
    const suBaz = { "Marmara": 70, "Akdeniz": 65, "Karadeniz": 80, "İç Anadolu": 35 }[bolge] || 50;
    suGrafik = new Chart(sCtx, {
        type: 'line',
        data: { labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'], datasets: [{ data: [suBaz - 5, suBaz + 5, suBaz + 10, suBaz + 2, suBaz - 8, suBaz - 15], fill: true, backgroundColor: 'rgba(33, 150, 243, 0.2)', borderColor: '#2196F3', tension: 0.4 }] },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 100 } } }
    });
}

// --- 3. BAŞLATICI ---
function init() {
    const rSelect = document.getElementById('regionSelect');
    const cSelect = document.getElementById('citySelect');

    // Güvenlik kontrolü: Eğer bu sayfa index.html değilse (yani grafik elementleri yoksa) kod çalışmasın.
    if (!rSelect || !cSelect) return;

    Object.keys(turkiye_yapisi).sort().forEach(b => rSelect.innerHTML += `<option value="${b}">${b}</option>`);

    rSelect.addEventListener('change', (e) => {
        const b = e.target.value;
        cSelect.innerHTML = '<option value="Bölge Geneli (Özet)">Bölge Geneli (Özet)</option>';
        if (b !== "Tüm Bölgeler (Özet)") turkiye_yapisi[b].sort().forEach(il => cSelect.innerHTML += `<option value="${il}">${il}</option>`);
        updateDashboard(b, cSelect.value);
    });
    cSelect.addEventListener('change', () => updateDashboard(rSelect.value, cSelect.value));
    updateDashboard("Tüm Bölgeler (Özet)", "Bölge Geneli (Özet)");
}
document.addEventListener('DOMContentLoaded', init);