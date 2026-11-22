// GLOBAL DEĞİŞKENLER
let barajVerileri = []; // Artık boş, veritabanından dolacak
let chartInstance = null;

// Şehir Listesi (Filtreleme için senin listeni koruyoruz)
const sehirler = {
    "Marmara": ["Balıkesir", "Bursa", "Çanakkale", "Bilecik"],
    "Ege": ["Afyonkarahisar", "Uşak", "Kütahya", "Manisa", "Denizli", "Aydın", "İzmir", "Muğla"],
    "Akdeniz": ["Burdur", "Isparta", "Antalya", "Adana", "Mersin", "Kahramanmaraş", "Osmaniye"],
    "İç Anadolu": ["Kırşehir", "Ankara", "Konya", "Eskişehir", "Kayseri", "Aksaray", "Kırıkkale", "Sivas"],
    "Karadeniz": ["Samsun", "Artvin", "Sinop", "Tokat", "Sivas"],
    "Doğu Anadolu": ["Elazığ", "Bingöl", "Muş", "Van", "Erzurum", "Erzincan"],
    "Güneydoğu Anadolu": ["Şanlıurfa", "Diyarbakır", "Mardin", "Gaziantep", "Batman"]
};

// SAYFA YÜKLENDİĞİNDE ÇALIŞACAK KISIM
document.addEventListener('DOMContentLoaded', () => {
    fetchVerileriGetir(); // Veritabanına git
});

// --- 1. VERİTABANINDAN VERİ ÇEKME ---
function fetchVerileriGetir() {
    fetch('/api/all-data')
        .then(res => res.json())
        .then(data => {
            // Backend'den gelen veriyi senin formatına çeviriyoruz (Mapping)
            // Backend: baraj_adi, doluluk_orani -> Frontend: ad, doluluk
            barajVerileri = data.barajlar.map(b => ({
                id: b.id,  // Silme işlemi için ID şart
                ad: b.baraj_adi,
                // Eğer veritabanında şehir/bölge boşsa varsayılan ata
                bolge: b.bolge || "Genel",
                il: b.sehir || "Belirtilmemiş",
                kapasite: Number(b.kapasite) || 0,
                doluluk: Number(b.doluluk_orani) || 0,
                amac: b.tipi || "Su Yönetimi"
            }));

            // Veriler geldi, sayfayı çiz
            renderPage("Tümü");
        })
        .catch(err => console.error("Veri Çekme Hatası:", err));
}

// --- 2. FİLTRELEME FONKSİYONLARI ---
function handleRegionChange() {
    const region = document.getElementById('bolgeFilter').value;
    const ilFilter = document.getElementById('ilFilter');
    ilFilter.innerHTML = region === "Tümü" ? '<option value="">Önce Bölge Seçiniz</option>' : '<option value="Tümü">Tüm İller</option>';
    ilFilter.disabled = (region === "Tümü");

    if (region !== "Tümü" && sehirler[region]) {
        sehirler[region].sort().forEach(il => {
            const opt = document.createElement('option');
            opt.value = il;
            opt.innerText = il;
            ilFilter.appendChild(opt);
        });
    }
    updateView();
}

function updateView() {
    const region = document.getElementById('bolgeFilter').value;
    const city = document.getElementById('ilFilter').value;
    renderPage(region, city);
}

// --- 3. SAYFAYI ÇİZME (RENDER) ---
function renderPage(filterBolge, filterIl) {
    let filteredData = barajVerileri;

    // Filtreleme Mantığı
    if (filterBolge && filterBolge !== "Tümü") filteredData = filteredData.filter(b => b.bolge === filterBolge);
    if (filterIl && filterIl !== "Tümü") filteredData = filteredData.filter(b => b.il === filterIl);

    filteredData.sort((a, b) => a.kapasite - b.kapasite);

    // İstatistik Hesaplama
    const totalWater = filteredData.reduce((acc, curr) => acc + (curr.kapasite * curr.doluluk / 100), 0);
    const avg = filteredData.reduce((acc, curr) => acc + curr.doluluk, 0) / (filteredData.length || 1);

    // Kartları Güncelle
    const elAvg = document.getElementById('avgFill');
    if (elAvg) elAvg.innerText = "%" + avg.toFixed(1);

    const elTotal = document.getElementById('totalWater');
    if (elTotal) elTotal.innerText = Math.floor(totalWater).toLocaleString() + " hm³";

    const elCount = document.getElementById('totalDams');
    if (elCount) elCount.innerText = filteredData.length;

    // Risk Tablosunu Güncelle
    const riskTable = document.getElementById('riskTableBody');
    if (riskTable) {
        riskTable.innerHTML = "";
        const riskyDams = filteredData.filter(b => b.doluluk < 30);
        if (riskyDams.length === 0) {
            riskTable.innerHTML = "<tr><td colspan='3' style='text-align:center; padding:20px; color:#2e7d32;'>Riskli baraj bulunmuyor.</td></tr>";
        } else {
            riskyDams.forEach(b => {
                riskTable.innerHTML += `<tr><td>${esc(b.ad)}</td><td>${esc(b.il)}</td><td class="risk-val">%${b.doluluk.toFixed(1)}</td></tr>`;
            });
        }
    }

    // --- ANA TABLOYU GÜNCELLE (SİL BUTONU EKLENDİ) ---
    const detailTable = document.getElementById('detailTableBody');
    // HTML'de ID="baraj-tablo-body" yaptıysan burayı ona göre düzeltmen gerekir.
    // Senin kodunda 'detailTableBody' kullanılmış gibi görünüyor, aynen bırakıyorum.

    if (detailTable) {
        detailTable.innerHTML = "";
        if (filteredData.length === 0) {
            detailTable.innerHTML = "<tr><td colspan='7' style='text-align:center; padding:20px;'>Veri bulunamadı.</td></tr>";
        }

        filteredData.forEach(b => {
            let colorClass = b.doluluk < 30 ? 'bg-danger' : (b.doluluk < 60 ? 'bg-warning' : 'bg-success');
            let textClass = b.doluluk < 30 ? 'text-danger' : (b.doluluk < 60 ? 'text-warning' : 'text-success');

            detailTable.innerHTML += `
                <tr>
                    <td style="font-weight:600;">${esc(b.ad)}</td>
                    <td style="color:#666;">${esc(b.bolge)}</td>
                    <td>${esc(b.il)}</td>
                    <td style="font-family:monospace; font-weight:bold;">${Number(b.kapasite).toLocaleString()}</td>
                    <td>
                        <div class="prog-wrapper">
                            <div class="prog-container">
                                <div class="prog-fill ${colorClass}" style="width: ${b.doluluk}%;"></div>
                            </div>
                            <span class="prog-val ${textClass}">%${b.doluluk.toFixed(1)}</span>
                        </div>
                    </td>
                    <td style="font-size:0.85rem; color:#555;">${esc(b.amac)}</td>
                    
                    <td style="text-align:center;">
                        <button onclick="barajSil(${Number(b.id)})" style="background:none; border:none; cursor:pointer; color:#e74c3c;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>`;
        });
    }

    drawChart(filteredData);
}

// --- 4. GRAFİK ÇİZME ---
function drawChart(data) {
    const ctxElement = document.getElementById('barajChart');
    if (!ctxElement) return; // Grafik elementi yoksa hata verme

    const ctx = ctxElement.getContext('2d');
    const labels = data.map(d => d.ad);
    const values = data.map(d => d.doluluk);
    const colors = values.map(v => v < 30 ? '#c62828' : (v < 60 ? '#f9a825' : '#2e7d32'));

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Doluluk Oranı (%)',
                data: values,
                backgroundColor: colors,
                borderRadius: 4,
                barPercentage: 0.7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, max: 100, grid: { color: '#eee' }, ticks: { color: '#666' } },
                x: { grid: { display: false }, ticks: { color: '#333', autoSkip: false, maxRotation: 90, minRotation: 45 } }
            }
        }
    });
}

// --- 5. SİLME İŞLEMİ (BACKEND İLE KONUŞUR) ---
window.barajSil = function (id) {
    if (confirm("Bu barajı kalıcı olarak silmek istiyor musunuz?")) {
        fetch(`/api/baraj-sil/${id}`, { method: 'DELETE' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert("Baraj silindi!");
                    fetchVerileriGetir(); // Tabloyu yenile
                } else {
                    alert("Hata: " + data.message);
                }
            })
            .catch(err => console.error(err));
    }
};

// Fonksiyonları HTML'den erişilebilir yap (Gerekirse)
window.handleRegionChange = handleRegionChange;
window.updateView = updateView;