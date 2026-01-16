// --- 1. YARDIMCI VERİ YAPILARI (Python'dan Aktarıldı) ---
const turkiye_yapisi = {
    "Akdeniz": ["Adana", "Antalya", "Burdur", "Hatay", "Isparta", "Kahramanmaraş", "Mersin", "Osmaniye"],
    "Doğu Anadolu": ["Ağrı", "Ardahan", "Bingöl", "Bitlis", "Elazığ", "Erzincan", "Erzurum", "Hakkari", "Iğdır", "Kars", "Malatya", "Muş", "Tunceli", "Van"],
    "Ege": ["Afyonkarahisar", "Aydın", "Denizli", "İzmir", "Kütahya", "Manisa", "Muğla", "Uşak"],
    "Güneydoğu Anadolu": ["Adıyaman", "Batman", "Diyarbakır", "Gaziantep", "Kilis", "Mardin", "Şanlıurfa", "Siirt", "Şırnak"],
    "İç Anadolu": ["Ankara", "Aksaray", "Çankırı", "Eskişehir", "Karaman", "Kayseri", "Kırıkkale", "Kırşehir", "Konya", "Nevşehir", "Niğde", "Sivas", "Yozgat"],
    "Karadeniz": ["Amasya", "Artvin", "Bartın", "Bayburt", "Bolu", "Çorum", "Düzce", "Giresun", "Gümüşhane", "Karabük", "Kastamonu", "Ordu", "Rize", "Samsun", "Sinop", "Tokat", "Trabzon", "Zonguldak"],
    "Marmara": ["Balıkesir", "Bilecik", "Bursa", "Çanakkale", "Edirne", "İstanbul", "Kırklareli", "Kocaeli", "Sakarya", "Tekirdağ", "Yalova"]
};

let yagisGrafik, suGrafik;

document.addEventListener('DOMContentLoaded', () => {
    initFilters();
    updateDashboard("Tüm Bölgeler (Özet)", "Bölge Geneli (Özet)");
});

// --- 2. FİLTRE MOTORU ---
function initFilters() {
    const regionSelect = document.getElementById('regionSelect');
    const citySelect = document.getElementById('citySelect');

    Object.keys(turkiye_yapisi).sort().forEach(bolge => {
        regionSelect.innerHTML += `<option value="${bolge}">${bolge}</option>`;
    });

    regionSelect.addEventListener('change', (e) => {
        const bolge = e.target.value;
        citySelect.innerHTML = '<option value="Bölge Geneli (Özet)">Bölge Geneli (Özet)</option>';
        if (bolge !== "Tüm Bölgeler (Özet)") {
            turkiye_yapisi[bolge].sort().forEach(il => {
                citySelect.innerHTML += `<option value="${il}">${il}</option>`;
            });
        }
        updateDashboard(bolge, citySelect.value);
    });

    citySelect.addEventListener('change', () => {
        updateDashboard(regionSelect.value, citySelect.value);
    });
}

// --- 3. DASHBOARD GÜNCELLEME ANA FONKSİYONU ---
function updateDashboard(bolge, il) {
    updateRiskReport(bolge, il);
    updateAIAssistant(bolge);
    renderCharts(bolge, il);
}

// --- 4. RİSK RAPORU MANTIĞI (Python'daki get_advanced_risk_report karşılığı) ---
function updateRiskReport(bolge, il) {
    const riskArea = document.querySelector('.risk-management-banner');
    let riskHTML = "";

    if (bolge === "İç Anadolu") {
        riskHTML = `
            <div class="risk-content">
                <h4 style="margin:0;"><i class="fa-solid fa-triangle-exclamation text-danger"></i> KRİTİK: Yeraltı Suyu Çöküşü</h4>
                <p>${il} havzasında yeraltı su seviyesi kritik eşiğin altına inmek üzere.</p>
                <span class="vurgu-yesili">👉 Aksiyon: Vahşi sulama yasağı öneriliyor.</span>
            </div>
            <div class="risk-impact-box">
                <small>Tahmini Finansal Etki</small>
                <h2>₺450 Milyon</h2>
                <span class="risk-badge">KRİTİK</span>
            </div>`;
    } else if (bolge === "Akdeniz") {
        riskHTML = `
            <div class="risk-content">
                <h4 style="margin:0;"><i class="fa-solid fa-bug text-warning"></i> YÜKSEK: Akdeniz Meyve Sineği</h4>
                <p>Narenciye bahçelerinde popülasyon artışı tespit edildi.</p>
                <span class="vurgu-yesili">👉 Aksiyon: Toplu ilaçlama takvimi öne çekilmeli.</span>
            </div>
            <div class="risk-impact-box">
                <small>Tahmini Finansal Etki</small>
                <h2>₺120 Milyon</h2>
                <span class="risk-badge">Yüksek</span>
            </div>`;
    } else {
        riskHTML = `
            <div class="risk-content">
                <h4 style="margin:0;"><i class="fa-solid fa-shield-halved"></i> Ekonomik Girdi Riski</h4>
                <p>Gübre fiyatlarındaki belirsizlik ekim kararlarını geciktiriyor.</p>
                <span class="vurgu-yesili">👉 Aksiyon: Destekleme avans ödemesi planlanmalı.</span>
            </div>
            <div class="risk-impact-box">
                <small>Tahmini Finansal Etki</small>
                <h2>₺20 Milyon</h2>
                <span class="risk-badge">Düşük</span>
            </div>`;
    }
    riskArea.innerHTML = riskHTML;
}

// --- 5. AI ASİSTAN MANTIĞI ---
function updateAIAssistant(bolge) {
    const aiBox = document.getElementById('aiAssistantBox');
    if (!aiBox) return;

    let tavsiye = "";
    if (bolge === "İç Anadolu") tavsiye = "Hububat hasat dönemine 20 gün kaldı. TMO noktalarında %20 kapasite artışı öneriliyor.";
    else if (bolge === "Akdeniz") tavsiye = "Narenciye ihracatında gümrük koordinasyonu kritik.";
    else tavsiye = "Girdi maliyetleri artışı nedeniyle ÇKS başvuru sürelerinin uzatılması tavsiye edilir.";

    aiBox.innerHTML = `<p>${tavsiye}</p>`;
}

// --- 6. GRAFİK MOTORU (Chart.js) ---
function renderCharts(bolge, il) {
    // Yağış Grafiği (Bar)
    const yagisCtx = document.getElementById('yagisGrafigi').getContext('2d');
    if (yagisGrafik) yagisGrafik.destroy();

    yagisGrafik = new Chart(yagisCtx, {
        type: 'bar',
        data: {
            labels: ['Akdeniz', 'Doğu Anadolu', 'Ege', 'G.Doğu Anadolu', 'İç Anadolu', 'Karadeniz', 'Marmara'],
            datasets: [{
                label: 'Yağış (mm)',
                data: [290, 320, 350, 270, 350, 600, 310],
                backgroundColor: '#2196F3'
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
    });

    // Su Rezervi (Area)
    const suCtx = document.getElementById('barajGrafigi').getContext('2d');
    if (suGrafik) suGrafik.destroy();

    suGrafik = new Chart(suCtx, {
        type: 'line',
        data: {
            labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'],
            datasets: [{
                label: 'Doluluk (%)',
                data: [45, 48, 55, 60, 52, 40],
                fill: true,
                backgroundColor: 'rgba(33, 150, 243, 0.2)',
                borderColor: '#2196F3',
                tension: 0.4
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
    });
}