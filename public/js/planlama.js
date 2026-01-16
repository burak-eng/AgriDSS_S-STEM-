// public/js/planlama.js

// =================================================================
// 1. PARAMETRELER (Verim kg/da, Fiyat TL/kg, Su m3/da)
// =================================================================
const cropParams = {
    "Buğday": { yield: 350, price: 9.5, water: 300, cat: "Stratejik" },
    "Arpa": { yield: 300, price: 7.5, water: 250, cat: "Stratejik" },
    "Mısır": { yield: 1200, price: 8, water: 800, cat: "Endüstriyel" },
    "Pamuk": { yield: 500, price: 26, water: 950, cat: "Endüstriyel" },
    "Ayçiçeği": { yield: 280, price: 18, water: 450, cat: "Stratejik" },
    "Şeker Pancarı": { yield: 6000, price: 2.2, water: 900, cat: "Stratejik" },
    "Domates": { yield: 8000, price: 12, water: 750, cat: "İhracat" },
    "Fındık": { yield: 150, price: 135, water: 600, cat: "İhracat" },
    "Zeytin": { yield: 250, price: 90, water: 400, cat: "İhracat" },
    "Çay": { yield: 1500, price: 19, water: 1200, cat: "Stratejik" },
    "Kayısı": { yield: 1000, price: 40, water: 650, cat: "İhracat" },
    "Üzüm": { yield: 1500, price: 28, water: 550, cat: "İhracat" },
    "İncir": { yield: 800, price: 85, water: 500, cat: "İhracat" },
    "Narenciye": { yield: 3500, price: 15, water: 850, cat: "İhracat" },
    "Patates": { yield: 4000, price: 12, water: 600, cat: "Stratejik" },
    "Mercimek": { yield: 150, price: 25, water: 200, cat: "Stratejik" },
    "Çeltik": { yield: 800, price: 28, water: 1300, cat: "Stratejik" },
    "Yer Fıstığı": { yield: 400, price: 35, water: 600, cat: "Endüstriyel" },
    "Elma": { yield: 2500, price: 15, water: 700, cat: "İhracat" }
};

// =================================================================
// 2. BÖLGESEL SU KAPASİTESİ (Milyon m3 - Tahmini Yıllık Kullanılabilir)
// =================================================================
const regionWaterCapacity = {
    "Marmara": 15000,
    "Ege": 12000,
    "Akdeniz": 18000,
    "İç Anadolu": 8000,  // Düşük (Yüksek Stres Beklenir)
    "Karadeniz": 25000,  // Yüksek (Düşük Stres)
    "Doğu Anadolu": 20000,
    "Güneydoğu Anadolu": 10000
};

// =================================================================
// 3. TAM VERİTABANI (81 İL)
// =================================================================
const fullDatabase = [
    // MARMARA
    { city: "Edirne", region: "Marmara", product: "Ayçiçeği", real: 450000 },
    { city: "Kırklareli", region: "Marmara", product: "Buğday", real: 350000 },
    { city: "Tekirdağ", region: "Marmara", product: "Ayçiçeği", real: 380000 },
    { city: "İstanbul", region: "Marmara", product: "Ayçiçeği", real: 80000 },
    { city: "Kocaeli", region: "Marmara", product: "Mısır", real: 120000 },
    { city: "Sakarya", region: "Marmara", product: "Fındık", real: 100000 },
    { city: "Bilecik", region: "Marmara", product: "Buğday", real: 150000 },
    { city: "Bursa", region: "Marmara", product: "Domates", real: 500000 },
    { city: "Balıkesir", region: "Marmara", product: "Zeytin", real: 400000 },
    { city: "Çanakkale", region: "Marmara", product: "Domates", real: 650000 },
    { city: "Yalova", region: "Marmara", product: "Zeytin", real: 40000 },

    // EGE
    { city: "İzmir", region: "Ege", product: "Pamuk", real: 250000 },
    { city: "Manisa", region: "Ege", product: "Üzüm", real: 1400000 },
    { city: "Aydın", region: "Ege", product: "İncir", real: 190000 },
    { city: "Denizli", region: "Ege", product: "Üzüm", real: 450000 },
    { city: "Muğla", region: "Ege", product: "Zeytin", real: 220000 },
    { city: "Afyonkarahisar", region: "Ege", product: "Arpa", real: 300000 },
    { city: "Kütahya", region: "Ege", product: "Şeker Pancarı", real: 500000 },
    { city: "Uşak", region: "Ege", product: "Buğday", real: 220000 },

    // AKDENİZ
    { city: "Antalya", region: "Akdeniz", product: "Domates", real: 3800000 },
    { city: "Burdur", region: "Akdeniz", product: "Arpa", real: 400000 },
    { city: "Isparta", region: "Akdeniz", product: "Elma", real: 950000 },
    { city: "Mersin", region: "Akdeniz", product: "Narenciye", real: 1500000 },
    { city: "Adana", region: "Akdeniz", product: "Mısır", real: 1100000 },
    { city: "Hatay", region: "Akdeniz", product: "Pamuk", real: 350000 },
    { city: "Osmaniye", region: "Akdeniz", product: "Yer Fıstığı", real: 140000 },
    { city: "Kahramanmaraş", region: "Akdeniz", product: "Mısır", real: 250000 },

    // İÇ ANADOLU
    { city: "Ankara", region: "İç Anadolu", product: "Buğday", real: 1200000 },
    { city: "Konya", region: "İç Anadolu", product: "Buğday", real: 2250000 },
    { city: "Eskişehir", region: "İç Anadolu", product: "Arpa", real: 450000 },
    { city: "Sivas", region: "İç Anadolu", product: "Buğday", real: 950000 },
    { city: "Kayseri", region: "İç Anadolu", product: "Ayçiçeği", real: 150000 },
    { city: "Kırıkkale", region: "İç Anadolu", product: "Buğday", real: 250000 },
    { city: "Niğde", region: "İç Anadolu", product: "Patates", real: 850000 },
    { city: "Nevşehir", region: "İç Anadolu", product: "Patates", real: 600000 },
    { city: "Yozgat", region: "İç Anadolu", product: "Mercimek", real: 200000 },
    { city: "Kırşehir", region: "İç Anadolu", product: "Buğday", real: 320000 },
    { city: "Çankırı", region: "İç Anadolu", product: "Buğday", real: 300000 },
    { city: "Aksaray", region: "İç Anadolu", product: "Şeker Pancarı", real: 900000 },
    { city: "Karaman", region: "İç Anadolu", product: "Elma", real: 600000 },

    // KARADENİZ
    { city: "Trabzon", region: "Karadeniz", product: "Fındık", real: 150000 },
    { city: "Rize", region: "Karadeniz", product: "Çay", real: 1300000 },
    { city: "Artvin", region: "Karadeniz", product: "Çay", real: 90000 },
    { city: "Giresun", region: "Karadeniz", product: "Fındık", real: 200000 },
    { city: "Ordu", region: "Karadeniz", product: "Fındık", real: 240000 },
    { city: "Samsun", region: "Karadeniz", product: "Çeltik", real: 180000 },
    { city: "Sinop", region: "Karadeniz", product: "Çeltik", real: 90000 },
    { city: "Çorum", region: "Karadeniz", product: "Buğday", real: 450000 },
    { city: "Amasya", region: "Karadeniz", product: "Elma", real: 350000 },
    { city: "Tokat", region: "Karadeniz", product: "Domates", real: 400000 },
    { city: "Kastamonu", region: "Karadeniz", product: "Buğday", real: 200000 },
    { city: "Zonguldak", region: "Karadeniz", product: "Mısır", real: 60000 },
    { city: "Bartın", region: "Karadeniz", product: "Mısır", real: 50000 },
    { city: "Karabük", region: "Karadeniz", product: "Buğday", real: 40000 },
    { city: "Bolu", region: "Karadeniz", product: "Patates", real: 150000 },
    { city: "Düzce", region: "Karadeniz", product: "Fındık", real: 90000 },
    { city: "Gümüşhane", region: "Karadeniz", product: "Arpa", real: 30000 },
    { city: "Bayburt", region: "Karadeniz", product: "Arpa", real: 80000 },

    // DOĞU ANADOLU
    { city: "Erzurum", region: "Doğu Anadolu", product: "Arpa", real: 350000 },
    { city: "Erzincan", region: "Doğu Anadolu", product: "Şeker Pancarı", real: 300000 },
    { city: "Kars", region: "Doğu Anadolu", product: "Arpa", real: 200000 },
    { city: "Ardahan", region: "Doğu Anadolu", product: "Arpa", real: 80000 },
    { city: "Ağrı", region: "Doğu Anadolu", product: "Buğday", real: 250000 },
    { city: "Iğdır", region: "Doğu Anadolu", product: "Kayısı", real: 45000 },
    { city: "Van", region: "Doğu Anadolu", product: "Arpa", real: 300000 },
    { city: "Hakkari", region: "Doğu Anadolu", product: "Buğday", real: 40000 },
    { city: "Muş", region: "Doğu Anadolu", product: "Buğday", real: 350000 },
    { city: "Bitlis", region: "Doğu Anadolu", product: "Patates", real: 200000 },
    { city: "Bingöl", region: "Doğu Anadolu", product: "Buğday", real: 50000 },
    { city: "Tunceli", region: "Doğu Anadolu", product: "Arpa", real: 30000 },
    { city: "Elazığ", region: "Doğu Anadolu", product: "Üzüm", real: 150000 },
    { city: "Malatya", region: "Doğu Anadolu", product: "Kayısı", real: 350000 },

    // GÜNEYDOĞU ANADOLU
    { city: "Gaziantep", region: "Güneydoğu Anadolu", product: "Antep Fıstığı", real: 250000 },
    { city: "Kilis", region: "Güneydoğu Anadolu", product: "Zeytin", real: 80000 },
    { city: "Adıyaman", region: "Güneydoğu Anadolu", product: "Buğday", real: 300000 },
    { city: "Şanlıurfa", region: "Güneydoğu Anadolu", product: "Pamuk", real: 1200000 },
    { city: "Diyarbakır", region: "Güneydoğu Anadolu", product: "Buğday", real: 1100000 },
    { city: "Mardin", region: "Güneydoğu Anadolu", product: "Buğday", real: 850000 },
    { city: "Batman", region: "Güneydoğu Anadolu", product: "Mısır", real: 200000 },
    { city: "Siirt", region: "Güneydoğu Anadolu", product: "Antep Fıstığı", real: 50000 },
    { city: "Şırnak", region: "Güneydoğu Anadolu", product: "Buğday", real: 150000 }
];

let treeChart, bubbleChart, radarChart;
let currentScopeData = [];

document.addEventListener('DOMContentLoaded', () => {
    initCharts();

    // Event Listeners
    const regionSelect = document.getElementById('regionFilter');
    regionSelect.addEventListener('change', () => {
        populateCities();
        updateDashboard();
    });

    document.getElementById('ilFilter').addEventListener('change', updateDashboard);

    document.getElementById('slider-area').addEventListener('input', runScenarioSimulation);
    document.getElementById('slider-yield').addEventListener('input', runScenarioSimulation);
    document.getElementById('simProductSelect').addEventListener('change', resetSimValues);

    updateDashboard();
});

// --- ŞEHİRLERİ DOLDURMA ---
function populateCities() {
    const region = document.getElementById('regionFilter').value;
    const ilSelect = document.getElementById('ilFilter');

    ilSelect.innerHTML = '<option value="">Tüm İller</option>';

    if (region === 'Tümü') {
        ilSelect.disabled = true;
        ilSelect.innerHTML = '<option value="">Önce Bölge Seçiniz</option>';
    } else {
        ilSelect.disabled = false;
        const cities = [...new Set(fullDatabase
            .filter(d => d.region === region)
            .map(d => d.city)
        )].sort();

        cities.forEach(city => {
            const opt = document.createElement('option');
            opt.value = city;
            opt.innerText = city;
            ilSelect.appendChild(opt);
        });
    }
}

// --- GRAFİKLERİ BAŞLAT ---
function initCharts() {
    const ctxRadar = document.getElementById('radarChart').getContext('2d');
    radarChart = new Chart(ctxRadar, {
        type: 'radar',
        data: {
            labels: ['Gıda Arzı', 'Ekonomik Kazanç', 'Su Tasarrufu', 'Üretim Riski'],
            datasets: [{
                label: 'Simülasyon Etkisi',
                data: [50, 50, 50, 50],
                backgroundColor: 'rgba(255, 152, 0, 0.2)',
                borderColor: '#f57c00',
                pointBackgroundColor: '#f57c00'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { r: { min: 0, max: 100, ticks: { display: false } } }
        }
    });
}

// --- DASHBOARD GÜNCELLEME ---
function updateDashboard() {
    const region = document.getElementById('regionFilter').value;
    const selectedCity = document.getElementById('ilFilter').value;

    let data = fullDatabase;

    if (region !== "Tümü") data = data.filter(d => d.region === region);
    if (selectedCity && selectedCity !== "") data = data.filter(d => d.city === selectedCity);

    currentScopeData = data;

    // KPI HESAPLAMA
    let totalRev = 0, totalWat = 0;
    const productStats = {};

    data.forEach(d => {
        const params = cropParams[d.product] || cropParams["Buğday"];

        const area = (d.real * 1000) / params.yield;
        const rev = (d.real * 1000) * params.price;
        const wat = area * params.water;

        if (!productStats[d.product]) {
            productStats[d.product] = {
                area: 0, water: 0, revenue: 0,
                cat: params.cat, realProd: 0
            };
        }

        productStats[d.product].area += area;
        productStats[d.product].revenue += rev;
        productStats[d.product].water += wat;
        productStats[d.product].realProd += d.real;

        totalRev += rev;
        totalWat += wat;
    });

    // KPI Ekran Yazdırma
    document.getElementById('kpi-revenue').innerText = "₺" + (totalRev / 1000000000).toFixed(1) + " Mr";
    document.getElementById('kpi-water').innerText = (totalWat / 1000000).toFixed(1) + " M m³";

    // SU STRES HESAPLAMA (YENİ)
    let waterCapacity = 0;

    if (region === "Tümü") {
        // Tüm Türkiye kapasitesini topla
        waterCapacity = Object.values(regionWaterCapacity).reduce((a, b) => a + b, 0) * 1000000;
    } else {
        // Seçili bölge kapasitesi
        waterCapacity = (regionWaterCapacity[region] || 10000) * 1000000;

        // Eğer il seçiliyse, ilin kapasitesini bölgenin %10'u varsay (Basitleştirme)
        if (selectedCity) waterCapacity = waterCapacity * 0.15;
    }

    // Su Stres Oranı: Kullanılan / Kapasite
    let stressRatio = (totalWat / waterCapacity) * 100;
    if (stressRatio > 100) stressRatio = 99; // Cap

    const elStress = document.getElementById('kpi-stress');
    elStress.innerText = "%" + stressRatio.toFixed(1);

    // Renk Ayarı
    if (stressRatio > 80) {
        elStress.style.color = "#c62828"; // Kırmızı
        elStress.parentElement.querySelector('.kpi-sub').innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> KRİTİK SEVİYE';
    } else if (stressRatio > 50) {
        elStress.style.color = "#f9a825"; // Sarı
        elStress.parentElement.querySelector('.kpi-sub').innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Orta Risk';
    } else {
        elStress.style.color = "#2e7d32"; // Yeşil (Bunu stil dosyasından ezmek gerekebilir)
        elStress.parentElement.parentElement.style.background = "#2e7d32"; // Kart rengini yeşil yap
        elStress.parentElement.querySelector('.kpi-sub').innerHTML = '<i class="fa-solid fa-check-circle"></i> Sürdürülebilir';
    }

    // Başlık Güncelleme
    let contextTitle = region;
    if (selectedCity) contextTitle += " / " + selectedCity;
    document.getElementById('sim-context-msg').innerHTML = `<i class="fa-solid fa-circle-info"></i> <strong>${contextTitle}</strong> verileri üzerinden simülasyon yapıyorsunuz.`;

    // Simülatör Selectbox
    const simSelect = document.getElementById('simProductSelect');
    simSelect.innerHTML = "";
    Object.keys(productStats).forEach(p => {
        let opt = document.createElement('option');
        opt.value = p; opt.innerText = p;
        simSelect.appendChild(opt);
    });

    drawCharts(productStats);

    if (Object.keys(productStats).length > 0) resetSimValues();
}

// --- GRAFİK ÇİZİMLERİ ---
function drawCharts(stats) {
    const treeData = Object.keys(stats).map(key => ({
        category: stats[key].cat,
        product: key,
        value: Math.round(stats[key].area)
    }));

    const ctxTree = document.getElementById('treeMapChart').getContext('2d');
    if (treeChart) treeChart.destroy();

    treeChart = new Chart(ctxTree, {
        type: 'treemap',
        data: {
            datasets: [{
                tree: treeData,
                key: 'value',
                groups: ['category', 'product'],
                backgroundColor: (ctx) => {
                    if (!ctx.raw) return '#eee';
                    return ctx.raw._data.category === 'Stratejik' ? '#66bb6a' : '#ffa726';
                },
                labels: { display: true, formatter: (ctx) => ctx.raw._data.product + "\n" + (ctx.raw.v / 1000).toFixed(0) + "k da" },
                borderWidth: 1, borderColor: '#fff'
            }]
        },
        options: { maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const bubbleData = Object.keys(stats).map(key => ({
        x: Math.round(stats[key].water / 1000000),
        y: Math.round(stats[key].revenue / 1000000),
        r: Math.sqrt(stats[key].area) / 80,
        label: key
    }));

    const ctxBubble = document.getElementById('bubbleChart').getContext('2d');
    if (bubbleChart) bubbleChart.destroy();

    bubbleChart = new Chart(ctxBubble, {
        type: 'bubble',
        data: {
            datasets: [{ label: 'Ürün Analizi', data: bubbleData, backgroundColor: '#42a5f5' }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            scales: {
                x: { title: { display: true, text: 'Su Tüketimi (M m³)' } },
                y: { title: { display: true, text: 'Ekonomik Getiri (M ₺)' } }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.raw.label + ": " + context.raw.y + "M ₺ / " + context.raw.x + "M m³";
                        }
                    }
                }
            }
        }
    });
}

// --- SİMÜLASYON ---
function resetSimValues() {
    document.getElementById('slider-area').value = 0;
    document.getElementById('slider-yield').value = 0;
    runScenarioSimulation();
}

function runScenarioSimulation() {
    const product = document.getElementById('simProductSelect').value;
    if (!product) return;

    let baseProd = 0;
    currentScopeData.filter(d => d.product === product).forEach(d => { baseProd += d.real; });

    const params = cropParams[product];
    if (!params) return;

    const baseRevenue = (baseProd * 1000) * params.price;
    const baseArea = (baseProd * 1000) / params.yield;
    const baseWater = baseArea * params.water;

    const areaPct = parseInt(document.getElementById('slider-area').value);
    const yieldPct = parseInt(document.getElementById('slider-yield').value);

    document.getElementById('slider-area-val').innerText = (areaPct > 0 ? "+" : "") + areaPct + "%";
    document.getElementById('slider-area-val').style.color = areaPct >= 0 ? "#2e7d32" : "#c62828";

    let yieldLabel = "Normal";
    if (yieldPct > 0) yieldLabel = "Verimli (+" + yieldPct + "%)";
    if (yieldPct < 0) yieldLabel = "Kuraklık (" + yieldPct + "%)";
    document.getElementById('slider-yield-val').innerText = yieldLabel;
    document.getElementById('slider-yield-val').style.color = yieldPct >= 0 ? "#2e7d32" : "#c62828";

    const areaFactor = 1 + (areaPct / 100);
    const yieldFactor = 1 + (yieldPct / 100);

    const newProd = baseProd * areaFactor * yieldFactor;
    const newRevenue = baseRevenue * areaFactor * yieldFactor;
    const newWater = baseWater * areaFactor;

    const diffProd = newProd - baseProd;
    const diffRev = newRevenue - baseRevenue;
    const diffWater = newWater - baseWater;

    const elProd = document.getElementById('res-prod');
    const elMoney = document.getElementById('res-money');
    const elWater = document.getElementById('res-water');

    elProd.innerText = formatNumber(diffProd) + " Ton";
    elProd.style.color = diffProd >= 0 ? "#2e7d32" : "#c62828";

    elMoney.innerText = formatMoney(diffRev);
    elMoney.style.color = diffRev >= 0 ? "#2e7d32" : "#c62828";

    elWater.innerText = formatNumber(diffWater) + " m³";
    elWater.style.color = diffWater > 0 ? "#0277bd" : "#555";

    if (radarChart) {
        let scoreFood = 50 + (areaPct / 2) + (yieldPct / 2);
        let scoreEcon = 50 + (areaPct / 2) + (yieldPct / 2);
        let scoreWater = 50 - (areaPct / 2);
        let scoreRisk = 50 + (areaPct / 4) - (yieldPct / 2);

        radarChart.data.datasets[0].data = [scoreFood, scoreEcon, scoreWater, scoreRisk];
        radarChart.update();
    }
}

function formatNumber(num) {
    if (Math.abs(num) > 1000000) return (num / 1000000).toFixed(1) + " M";
    if (Math.abs(num) > 1000) return (num / 1000).toFixed(1) + " B";
    return num.toFixed(0);
}

function formatMoney(num) {
    if (Math.abs(num) > 1000000000) return (num > 0 ? "+" : "") + (num / 1000000000).toFixed(1) + " Mr ₺";
    if (Math.abs(num) > 1000000) return (num > 0 ? "+" : "") + (num / 1000000).toFixed(1) + " M ₺";
    return (num > 0 ? "+" : "") + num.toLocaleString() + " ₺";
}