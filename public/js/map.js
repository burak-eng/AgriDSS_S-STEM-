// =================================================================
// 1. AYARLAR VE VERİLER
// =================================================================
const cityCoordinates = {
    "Adana": [37.00, 35.32], "Adıyaman": [37.76, 38.27], "Afyonkarahisar": [38.75, 30.54],
    "Ağrı": [39.72, 43.05], "Aksaray": [38.37, 34.02], "Amasya": [40.65, 35.83],
    "Ankara": [39.93, 32.85], "Antalya": [36.89, 30.71], "Ardahan": [41.11, 42.70],
    "Artvin": [41.18, 41.82], "Aydın": [37.84, 27.84], "Balıkesir": [39.65, 27.88],
    "Bartın": [41.63, 32.33], "Batman": [37.88, 41.12], "Bayburt": [40.26, 40.22],
    "Bilecik": [40.14, 29.98], "Bingöl": [38.88, 40.49], "Bitlis": [38.40, 42.10],
    "Bolu": [40.73, 31.60], "Burdur": [37.72, 30.29], "Bursa": [40.18, 29.06],
    "Çanakkale": [40.15, 26.41], "Çankırı": [40.60, 33.61], "Çorum": [40.54, 34.95],
    "Denizli": [37.77, 29.08], "Diyarbakır": [37.91, 40.24], "Düzce": [40.84, 31.16],
    "Edirne": [41.67, 26.55], "Elazığ": [38.68, 39.22], "Erzincan": [39.75, 39.50],
    "Erzurum": [39.90, 41.27], "Eskişehir": [39.76, 30.52], "Gaziantep": [37.06, 37.38],
    "Giresun": [40.91, 38.39], "Gümüşhane": [40.46, 39.48], "Hakkari": [37.57, 43.74],
    "Hatay": [36.40, 36.17], "Iğdır": [39.92, 44.04], "Isparta": [37.76, 30.55],
    "İstanbul": [41.00, 28.97], "İzmir": [38.42, 27.14], "Kahramanmaraş": [37.57, 36.93],
    "Karabük": [41.20, 32.62], "Karaman": [37.18, 33.22], "Kars": [40.60, 43.09],
    "Kastamonu": [41.37, 33.77], "Kayseri": [38.72, 35.48], "Kilis": [36.71, 37.11],
    "Kırıkkale": [39.84, 33.51], "Kırklareli": [41.73, 27.22], "Kırşehir": [39.14, 34.16],
    "Kocaeli": [40.85, 29.88], "Konya": [37.87, 32.48], "Kütahya": [39.42, 29.98],
    "Malatya": [38.35, 38.30], "Manisa": [38.61, 27.42], "Mardin": [37.31, 40.74],
    "Mersin": [36.81, 34.64], "Muğla": [37.21, 28.36], "Muş": [38.73, 41.49],
    "Nevşehir": [38.62, 34.71], "Niğde": [37.96, 34.68], "Ordu": [40.98, 37.88],
    "Osmaniye": [37.07, 36.25], "Rize": [41.02, 40.51], "Sakarya": [40.77, 30.40],
    "Samsun": [41.28, 36.33], "Şanlıurfa": [37.16, 38.79], "Siirt": [37.93, 41.94],
    "Sinop": [42.02, 35.15], "Sivas": [39.75, 37.01], "Şırnak": [37.52, 42.45],
    "Tekirdağ": [40.97, 27.51], "Tokat": [40.32, 36.55], "Trabzon": [41.00, 39.71],
    "Tunceli": [39.10, 39.54], "Uşak": [38.68, 29.40], "Van": [38.50, 43.37],
    "Yalova": [40.65, 29.27], "Yozgat": [39.82, 34.80], "Zonguldak": [41.45, 31.79]
};

const bolgeler = {
    "Marmara": ["Edirne", "Kırklareli", "Tekirdağ", "İstanbul", "Kocaeli", "Sakarya", "Bilecik", "Bursa", "Balıkesir", "Çanakkale", "Yalova"],
    "Ege": ["İzmir", "Manisa", "Aydın", "Denizli", "Muğla", "Afyonkarahisar", "Kütahya", "Uşak"],
    "Akdeniz": ["Antalya", "Burdur", "Isparta", "Mersin", "Adana", "Hatay", "Osmaniye", "Kahramanmaraş"],
    "İç Anadolu": ["Ankara", "Konya", "Eskişehir", "Sivas", "Kayseri", "Kırıkkale", "Niğde", "Nevşehir", "Yozgat", "Kırşehir", "Çankırı", "Aksaray", "Karaman"],
    "Karadeniz": ["Trabzon", "Rize", "Artvin", "Giresun", "Ordu", "Samsun", "Sinop", "Çorum", "Amasya", "Tokat", "Kastamonu", "Zonguldak", "Bartın", "Karabük", "Bolu", "Düzce", "Gümüşhane", "Bayburt"],
    "Doğu Anadolu": ["Erzurum", "Erzincan", "Kars", "Ardahan", "Ağrı", "Iğdır", "Van", "Hakkari", "Muş", "Bitlis", "Bingöl", "Tunceli", "Elazığ", "Malatya"],
    "Güneydoğu Anadolu": ["Gaziantep", "Kilis", "Adıyaman", "Şanlıurfa", "Diyarbakır", "Mardin", "Batman", "Siirt", "Şırnak"]
};

// Ürünlerin Su İhtiyacı Skoru (1: Düşük, 10: Yüksek)
const urunOzellikleri = {
    "Pamuk": 10, "Mısır": 9, "Çeltik": 10, "Şeker Pancarı": 8, "Sera": 8,
    "Patates": 7, "Narenciye": 7, "Ayçiçeği": 6, "Fındık": 6, "Çay": 9,
    "Buğday": 4, "Arpa": 3, "Zeytin": 2, "Üzüm": 3, "İncir": 3, "Antep Fıstığı": 2,
    "Kayısı": 5
};

// --- 2024 GÜNCEL ÜRETİM VE ÜRÜN BİLGİSİ (TÜİK & ZİRAAT ODALARI) ---
const tuikDatabase = {
    // AKDENİZ
    "Adana": { urun: "Mısır/Narenciye", ton: 1250000 },
    "Antalya": { urun: "Sera (Sebze)", ton: 4100000 }, // Çok yüksek katma değer
    "Burdur": { urun: "Süt/Yem Bitkileri", ton: 600000 },
    "Hatay": { urun: "Pamuk/Narenciye", ton: 650000 },
    "Isparta": { urun: "Elma/Gül", ton: 950000 },
    "Kahramanmaraş": { urun: "Biber/Pamuk", ton: 300000 },
    "Mersin": { urun: "Narenciye/Muz", ton: 1550000 },
    "Osmaniye": { urun: "Yer Fıstığı", ton: 140000 },

    // EGE
    "Afyonkarahisar": { urun: "Haşhaş/Patates", ton: 500000 },
    "Aydın": { urun: "İncir/Zeytin", ton: 320000 }, // İncir çok değerli
    "Denizli": { urun: "Üzüm/Kekik", ton: 600000 },
    "İzmir": { urun: "Üzüm/Sera/Süt", ton: 800000 },
    "Kütahya": { urun: "Şeker Pancarı", ton: 700000 },
    "Manisa": { urun: "Üzüm (Kuru)", ton: 1600000 }, // Kuru üzüm ihracatı
    "Muğla": { urun: "Zeytin/Bal", ton: 350000 },
    "Uşak": { urun: "Buğday/Deri", ton: 250000 },

    // MARMARA
    "Balıkesir": { urun: "Zeytin/Süt", ton: 600000 },
    "Bilecik": { urun: "Şerbetçiotu/Buğday", ton: 80000 },
    "Bursa": { urun: "Şeftali/Zeytin", ton: 850000 },
    "Çanakkale": { urun: "Domates/Meyve", ton: 900000 },
    "Edirne": { urun: "Çeltik/Ayçiçeği", ton: 600000 },
    "İstanbul": { urun: "Kanola/Sera", ton: 150000 },
    "Kırklareli": { urun: "Ayçiçeği/Buğday", ton: 500000 },
    "Kocaeli": { urun: "Sebze/Yem", ton: 200000 },
    "Sakarya": { urun: "Fındık/Süs", ton: 250000 },
    "Tekirdağ": { urun: "Ayçiçeği/Kanola", ton: 550000 },
    "Yalova": { urun: "Kivi/Süs", ton: 70000 },

    // İÇ ANADOLU
    "Aksaray": { urun: "Şeker Pancarı", ton: 1100000 },
    "Ankara": { urun: "Buğday/Arpa", ton: 1800000 },
    "Çankırı": { urun: "Buğday/Tuz", ton: 350000 },
    "Eskişehir": { urun: "Buğday/Pancar", ton: 750000 },
    "Karaman": { urun: "Elma/Bisküvi", ton: 700000 },
    "Kayseri": { urun: "Ayçekirdeği/Et", ton: 300000 },
    "Kırıkkale": { urun: "Buğday", ton: 300000 },
    "Kırşehir": { urun: "Buğday/Mercimek", ton: 400000 },
    "Konya": { urun: "Buğday/Pancar", ton: 3800000 }, // Tahıl ambarı
    "Nevşehir": { urun: "Patates/Üzüm", ton: 850000 },
    "Niğde": { urun: "Patates/Elma", ton: 1000000 },
    "Sivas": { urun: "Buğday/Yem", ton: 1200000 },
    "Yozgat": { urun: "Yeşil Mercimek", ton: 300000 },

    // KARADENİZ
    "Amasya": { urun: "Elma/Soğan", ton: 450000 },
    "Artvin": { urun: "Çay/Fındık", ton: 110000 },
    "Bartın": { urun: "Mısır/Fındık", ton: 70000 },
    "Bayburt": { urun: "Tahıl", ton: 100000 },
    "Bolu": { urun: "Tavuk/Patates", ton: 250000 },
    "Çorum": { urun: "Leblebi/Buğday", ton: 500000 },
    "Düzce": { urun: "Fındık", ton: 140000 },
    "Giresun": { urun: "Fındık (Kalite)", ton: 200000 },
    "Gümüşhane": { urun: "Kuşburnu/Pestil", ton: 40000 },
    "Karabük": { urun: "Orman/Yem", ton: 60000 },
    "Kastamonu": { urun: "Sarımsak/Siyez", ton: 80000 },
    "Ordu": { urun: "Fındık", ton: 350000 }, // En çok fındık
    "Rize": { urun: "Yaş Çay", ton: 1450000 },
    "Samsun": { urun: "Çeltik/Tütün", ton: 300000 },
    "Sinop": { urun: "Çeltik/Kestane", ton: 120000 },
    "Tokat": { urun: "Domates/Yaprak", ton: 600000 },
    "Trabzon": { urun: "Fındık/Çay", ton: 160000 },
    "Zonguldak": { urun: "Mısır/Kestane", ton: 80000 },

    // DOĞU ANADOLU
    "Ağrı": { urun: "Hayvancılık", ton: 800000 },
    "Ardahan": { urun: "Kaşar (Süt)", ton: 150000 },
    "Bingöl": { urun: "Ceviz/Bal", ton: 50000 },
    "Bitlis": { urun: "Tütün/Fasulye", ton: 70000 },
    "Elazığ": { urun: "Üzüm (Öküzgözü)", ton: 200000 },
    "Erzincan": { urun: "Tulum/Pancar", ton: 400000 },
    "Erzurum": { urun: "Hayvancılık/Yem", ton: 1100000 },
    "Hakkari": { urun: "Ceviz/Bal", ton: 40000 },
    "Iğdır": { urun: "Kayısı/Pamuk", ton: 90000 },
    "Kars": { urun: "Arpa/Kaşar", ton: 300000 },
    "Malatya": { urun: "Kayısı (Kuru)", ton: 380000 }, // Dünya lideri
    "Muş": { urun: "Tütün/Pancar", ton: 500000 },
    "Tunceli": { urun: "Fasulye/Dut", ton: 25000 },
    "Van": { urun: "Otluk/Hayvancılık", ton: 1200000 },

    // GÜNEYDOĞU
    "Adıyaman": { urun: "Badem/Tütün", ton: 120000 },
    "Batman": { urun: "Mısır/Petrol", ton: 350000 },
    "Diyarbakır": { urun: "Karpuz/Buğday", ton: 1300000 },
    "Gaziantep": { urun: "Antep Fıstığı", ton: 280000 },
    "Kilis": { urun: "Zeytin", ton: 95000 },
    "Mardin": { urun: "Makarnalık Buğday", ton: 900000 },
    "Siirt": { urun: "Siirt Fıstığı", ton: 70000 },
    "Şanlıurfa": { urun: "Pamuk/Mercimek", ton: 2100000 },
    "Şırnak": { urun: "Hayvancılık", ton: 200000 }
};

const colors = {
    "Marmara": "#2980B9", "Ege": "#2ECC71", "Akdeniz": "#F39C12", "İç Anadolu": "#F1C40F",
    "Karadeniz": "#16A085", "Doğu Anadolu": "#9B59B6", "Güneydoğu Anadolu": "#E74C3C",
    risk: ["#27AE60", "#F1C40F", "#C0392B"],
    gelir: ["#C0392B", "#F1C40F", "#27AE60"]
};

let map, geoLayer, mainChart, pieChart, cityTrendChartInstance;
let allData = [];

document.addEventListener('DOMContentLoaded', async () => {
    initMap();
    allData = generateFullData();
    populateFilters();
    updateDashboard();
    await loadGeoJson();

    const ids = ['regionSelect', 'citySelect', 'layerSelect', 'senaryoSelect'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('change', () => {
                if (id === 'senaryoSelect') {
                    document.getElementById('layerSelect').value = 'risk';
                    const curCity = document.getElementById('citySelect').value;
                    const curRegion = document.getElementById('regionSelect').value;
                    if (curCity && curCity !== "Tümü") showCityDetail(curCity);
                    else if (curRegion && curRegion !== "Tümü") showRegionDetail(curRegion);
                }

                if (id === 'regionSelect') handleRegionChange();
                if (id === 'citySelect') handleCityChange();

                updateMapVisuals();
                updateDashboard();
                updateLegend();
            });
        }
    });
});

function initMap() {
    if (!document.getElementById('map')) return;
    map = L.map('map', { zoomControl: false }).setView([39.0, 35.5], 6);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);
}

function generateFullData() {
    let d = [];
    Object.keys(bolgeler).forEach(b => {
        bolgeler[b].forEach(il => {
            let info = tuikDatabase[il] || { urun: "Karışık", ton: 50000 };

            let suIhtiyaci = 5;
            for (const [k, v] of Object.entries(urunOzellikleri)) {
                if (info.urun.includes(k)) suIhtiyaci = v;
            }

            // --- 2024 GERÇEKÇİ PİYASA FİYATLARI (TL/Ton) ---
            let birimFiyat = 9000; // Baz fiyat (Ortalama hububat)

            if (info.urun.includes("Pamuk")) birimFiyat = 28000; // Antbirlik
            if (info.urun.includes("Fıstık") || info.urun.includes("Badem")) birimFiyat = 270000; // Antep Fıstığı (Yüksek Katma Değer)
            if (info.urun.includes("Fındık")) birimFiyat = 130000; // TMO Fiyatı
            if (info.urun.includes("Çay")) birimFiyat = 19000; // Yaş Çay Taban Fiyatı
            if (info.urun.includes("Zeytin")) birimFiyat = 75000; // Sofralık/Yağlık Ortalaması
            if (info.urun.includes("Buğday") || info.urun.includes("Arpa")) birimFiyat = 10500; // TMO + Destek
            if (info.urun.includes("Mısır")) birimFiyat = 9500; // Piyasa
            if (info.urun.includes("Çeltik")) birimFiyat = 24000; // TMO Osmancık
            if (info.urun.includes("Ayçiçeği")) birimFiyat = 21500; // Trakya Birlik
            if (info.urun.includes("Sera") || info.urun.includes("Domates") || info.urun.includes("Biber")) birimFiyat = 25000; // İhracat/Hal Ortalaması
            if (info.urun.includes("Kayısı") || info.urun.includes("İncir")) birimFiyat = 120000; // Kuru Meyve İhracatı

            d.push({
                il: il, bolge: b, urun: info.urun,
                uretim: info.ton, su: suIhtiyaci,
                gelir: info.ton * birimFiyat
            });
        });
    });
    return d;
}

// --- SENARYO ETKİSİ ---
function calculateScenarioEffect(data) {
    const senaryo = document.getElementById('senaryoSelect').value;
    let risk = 1;
    let multiplier = 1.0;

    if (senaryo === "Normal") {
        risk = 2; multiplier = 1.0;
    }
    else if (senaryo === "Kuraklık") {
        if (data.su >= 8) { risk = 9; multiplier = 0.4; } // %60 Kayıp (Mısır, Pamuk)
        else if (data.su >= 6) { risk = 6; multiplier = 0.7; }
        else { risk = 3; multiplier = 0.9; } // Kuraklığa dayanıklı (Zeytin, Fıstık) az etkilenir
    }
    else if (senaryo === "Sel") {
        if (data.bolge === "Karadeniz") { risk = 9; multiplier = 0.5; }
        else if (data.urun.includes("Sera")) { risk = 8; multiplier = 0.3; } // Seralar selde batar
        else { risk = 5; multiplier = 0.8; }
    }
    else if (senaryo === "Ekonomik") {
        if (data.urun.includes("Fındık") || data.urun.includes("İncir") || data.urun.includes("Kayısı") || data.urun.includes("Sera")) {
            risk = 3; multiplier = 0.95; // İhracat ürünü dövizle korunur
        } else {
            risk = 7; multiplier = 0.65; // İç piyasa ürünü (Buğday) maliyetten ezilir
        }
    }
    return { risk, multiplier };
}

async function loadGeoJson() {
    try {
        const response = await fetch('https://raw.githubusercontent.com/cihadturhan/tr-geojson/master/geo/tr-cities-utf8.json');
        if (!response.ok) throw new Error("Veri hatası");
        window.turkeyGeoJson = await response.json();
        updateMapVisuals();
        updateLegend();
    } catch (error) { console.error(error); }
}

function updateMapVisuals() {
    if (geoLayer) map.removeLayer(geoLayer);
    if (!window.turkeyGeoJson) return;

    geoLayer = L.geoJson(window.turkeyGeoJson, {
        style: getStyle,
        onEachFeature: onFeatureClick
    }).addTo(map);
}

function getStyle(feature) {
    let ilAdi = feature.properties.name;
    if (ilAdi === 'Afyon') ilAdi = 'Afyonkarahisar';

    const cityData = allData.find(d => d.il === ilAdi);
    const selectedRegion = document.getElementById('regionSelect').value;
    const selectedCity = document.getElementById('citySelect').value;

    let isDimmed = false;

    if (selectedCity && selectedCity !== "" && selectedCity !== "Tümü") {
        if (ilAdi !== selectedCity) isDimmed = true;
    }
    else if (selectedRegion && selectedRegion !== "Tümü") {
        if (cityData && cityData.bolge !== selectedRegion) isDimmed = true;
    }

    if (isDimmed) return { weight: 1, color: '#999', fillOpacity: 0.1, fillColor: '#eee' };

    let style = { weight: 1, color: 'white', fillOpacity: 0.9, fillColor: '#ccc' };

    if (cityData) {
        const mode = document.getElementById('layerSelect').value;
        const effect = calculateScenarioEffect(cityData);

        if (mode === 'bolge') style.fillColor = colors[cityData.bolge];
        else if (mode === 'risk') {
            if (effect.risk >= 8) style.fillColor = colors.risk[2];
            else if (effect.risk >= 5) style.fillColor = colors.risk[1];
            else style.fillColor = colors.risk[0];
        }
        else if (mode === 'verim') {
            if (effect.multiplier >= 0.9) style.fillColor = colors.gelir[2];
            else if (effect.multiplier >= 0.6) style.fillColor = colors.gelir[1];
            else style.fillColor = colors.gelir[0];
        }
    }
    return style;
}

function handleRegionChange() {
    const r = document.getElementById('regionSelect').value;
    const cs = document.getElementById('citySelect');
    cs.innerHTML = '<option value="">Tüm İller</option>';
    cs.disabled = (r === "Tümü");

    if (r !== "Tümü") {
        bolgeler[r].forEach(il => {
            let opt = document.createElement('option'); opt.value = il; opt.innerText = il;
            cs.appendChild(opt);
        });
        const points = bolgeler[r].map(c => cityCoordinates[c]).filter(Boolean);
        if (points.length > 0) map.fitBounds(points);
        showRegionDetail(r);
    } else {
        map.setView([39.0, 35.5], 6);
        closeCityPanel();
    }
    updateMapVisuals();
    updateDashboard();
}

function handleCityChange() {
    const city = document.getElementById('citySelect').value;
    if (city && city !== "Tümü") {
        if (cityCoordinates[city]) map.setView(cityCoordinates[city], 8);
        showCityDetail(city);
    } else {
        const r = document.getElementById('regionSelect').value;
        if (r !== "Tümü") showRegionDetail(r);
        else closeCityPanel();
    }
    updateMapVisuals();
}

function onFeatureClick(feature, layer) {
    let name = feature.properties.name;
    if (name === 'Afyon') name = 'Afyonkarahisar';
    layer.bindTooltip(`<b>${name}</b>`, { sticky: true });

    layer.on('click', () => {
        const cityData = allData.find(d => d.il === name);
        if (cityData && document.getElementById('regionSelect').value !== cityData.bolge) {
            document.getElementById('regionSelect').value = cityData.bolge;
            const cs = document.getElementById('citySelect');
            cs.innerHTML = '<option value="">Tüm İller</option>';
            cs.disabled = false;
            bolgeler[cityData.bolge].forEach(il => {
                let opt = document.createElement('option'); opt.value = il; opt.innerText = il; cs.appendChild(opt);
            });
        }
        document.getElementById('citySelect').value = name;
        handleCityChange();
    });
}

function showCityDetail(cityName) {
    const panel = document.getElementById('cityDetailPanel');
    document.getElementById('panelCityName').innerText = cityName + " Analizi";
    panel.style.display = 'block';

    const d = allData.find(x => x.il === cityName);
    const effect = calculateScenarioEffect(d);

    if (d) {
        document.getElementById('panelInfo').innerHTML = `
            <b>Bölge:</b> ${d.bolge}<br>
            <b>Ana Ürün:</b> ${d.urun}<br>
            <b>Senaryo Kaybı:</b> <span style="color:${effect.multiplier < 1 ? 'red' : 'green'}">
                %${((1 - effect.multiplier) * 100).toFixed(0)}
            </span><br>
            <b>Beklenen Hasıla:</b> ${(d.gelir * effect.multiplier / 1000000).toFixed(1)} Milyon ₺
        `;
    }
    drawChart(d ? d.uretim : 100000, effect.multiplier);
}

function showRegionDetail(regionName) {
    const panel = document.getElementById('cityDetailPanel');
    document.getElementById('panelCityName').innerText = regionName + " Geneli";
    panel.style.display = 'block';

    const regionData = allData.filter(d => d.bolge === regionName);
    const totalProd = regionData.reduce((a, b) => a + b.uretim, 0);

    let totalRev = 0;
    let weightedMultiplier = 0;

    regionData.forEach(d => {
        const eff = calculateScenarioEffect(d);
        totalRev += (d.gelir * eff.multiplier);
        weightedMultiplier += (d.uretim * eff.multiplier);
    });

    const avgMult = weightedMultiplier / totalProd;

    document.getElementById('panelInfo').innerHTML = `
        <b>Kapsam:</b> ${regionData.length} İl<br>
        <b>Toplam Üretim:</b> ${(totalProd / 1000).toFixed(1)} Bin Ton<br>
        <b>Beklenen Hasıla:</b> ${(totalRev / 1000000000).toFixed(2)} Milyar ₺
    `;
    drawChart(totalProd, avgMult);
}

function drawChart(baseValue, multiplier) {
    const ctx = document.getElementById('predictionChart').getContext('2d');
    if (cityTrendChartInstance) cityTrendChartInstance.destroy();

    const h1 = baseValue * 0.95;
    const h2 = baseValue * 1.02;
    const curr = baseValue;
    const f1 = baseValue * (1 - (1 - multiplier) * 0.6);
    const f2 = baseValue * multiplier;

    cityTrendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['2022', '2023', 'Mevcut', '+6 Ay', '+1 Yıl'],
            datasets: [{
                label: 'Üretim Trendi (Ton)',
                data: [h1, h2, curr, f1, f2],
                borderColor: ['#7f8c8d', '#7f8c8d', '#2e7d32', '#f39c12', multiplier < 0.9 ? '#c0392b' : '#27AE60'],
                segment: {
                    borderColor: ctx => {
                        if (ctx.p0DataIndex < 2) return '#7f8c8d';
                        if (ctx.p0DataIndex === 2) return multiplier < 0.9 ? '#c0392b' : '#2e7d32';
                        return multiplier < 0.9 ? '#c0392b' : '#2e7d32';
                    },
                    borderDash: ctx => ctx.p0DataIndex >= 2 ? [5, 5] : undefined
                },
                backgroundColor: 'rgba(46,125,50,0.1)',
                pointRadius: 4,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    suggestedMax: baseValue * 1.3
                }
            }
        }
    });
}

function closeCityPanel() {
    document.getElementById('cityDetailPanel').style.display = 'none';
}

function populateFilters() {
    const rs = document.getElementById('regionSelect');
    Object.keys(bolgeler).forEach(b => {
        let opt = document.createElement('option'); opt.value = b; opt.innerText = b;
        rs.appendChild(opt);
    });
}

function updateDashboard() {
    const r = document.getElementById('regionSelect').value;
    let filtered = allData;
    if (r !== "Tümü") filtered = allData.filter(d => d.bolge === r);

    let totalRevenue = 0;
    let riskliSayi = 0;
    let pieD = {};
    let barD = {};

    filtered.forEach(d => {
        const effect = calculateScenarioEffect(d);
        totalRevenue += (d.gelir * effect.multiplier);
        if (effect.risk >= 8) riskliSayi++;

        pieD[d.urun] = (pieD[d.urun] || 0) + d.uretim;
        let k = r === "Tümü" ? d.bolge : d.il;
        barD[k] = (barD[k] || 0) + (d.gelir * effect.multiplier);
    });

    let paraYazi = (totalRevenue / 1000000000).toFixed(1) + " Mr ₺";
    document.getElementById('kpi-total').innerText = paraYazi;
    document.getElementById('kpi-risk').innerText = riskliSayi;

    updateRiskList(filtered);
    drawCharts(barD, pieD);
}

function updateRiskList(data) {
    const list = document.getElementById('riskListContent');
    const risky = data.filter(d => calculateScenarioEffect(d).risk >= 8);
    if (risky.length === 0) { list.innerHTML = '<span style="color:green">Kritik risk yok.</span>'; return; }

    let html = '<ul style="padding-left:20px; margin:0;">';
    risky.slice(0, 10).forEach(d => { html += `<li><b>${d.il}</b>: ${d.urun}</li>`; });
    html += '</ul>';
    list.innerHTML = html;
}

function updateLegend() {
    const m = document.getElementById('layerSelect').value;
    const l = document.getElementById('legendContent');
    if (m === 'risk') l.innerHTML = '<span style="color:#27AE60">■</span> Düşük <span style="color:#F1C40F">■</span> Orta <span style="color:#C0392B">■</span> Yüksek';
    else if (m === 'verim') l.innerHTML = '<span style="color:#27AE60">■</span> İyi <span style="color:#F1C40F">■</span> Orta <span style="color:#C0392B">■</span> Kötü';
    else l.innerHTML = 'Standart Görünüm';
}

function drawCharts(barD, pieD) {
    const ctxBar = document.getElementById('barChart');
    const ctxPie = document.getElementById('pieChart');

    if (mainChart) mainChart.destroy();
    if (pieChart) pieChart.destroy();

    mainChart = new Chart(ctxBar, {
        type: 'bar',
        data: {
            labels: Object.keys(barD).slice(0, 10),
            datasets: [{ label: 'Hasıla', data: Object.values(barD).slice(0, 10), backgroundColor: '#27AE60' }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const labels = Object.keys(pieD).slice(0, 5);
    const data = Object.values(pieD).slice(0, 5);
    pieChart = new Chart(ctxPie, {
        type: 'doughnut',
        data: { labels: labels, datasets: [{ data: data, backgroundColor: ['#E74C3C', '#3498DB', '#F1C40F', '#9B59B6', '#2ECC71'] }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
    });
}