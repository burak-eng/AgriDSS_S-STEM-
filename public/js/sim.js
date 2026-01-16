let urunData = {};
document.addEventListener('DOMContentLoaded', async () => {
    const res = await fetch('/api/data');
    const data = await res.json();
    urunData = data.urunler;

    const select = document.getElementById('urunSec');
    Object.keys(urunData).forEach(u => {
        let opt = document.createElement('option');
        opt.value = u;
        opt.innerText = u;
        select.appendChild(opt);
    });
});

function guncelle() {
    document.getElementById('verimVal').innerText = document.getElementById('verimRange').value;
    document.getElementById('fiyatVal').innerText = document.getElementById('fiyatRange').value;
}

function hesapla() {
    const urun = document.getElementById('urunSec').value;
    const vDeg = parseInt(document.getElementById('verimRange').value);
    const fDeg = parseInt(document.getElementById('fiyatRange').value);

    // Basit Simülasyon
    const bazVerim = 500; // kg/dönüm
    const bazFiyat = parseFloat(urunData[urun].Fiyat);

    const eski = 1000 * bazVerim * bazFiyat;
    const yeni = 1000 * (bazVerim * (1 + vDeg / 100)) * (bazFiyat * (1 + fDeg / 100));

    document.getElementById('eskiSonuc').innerText = eski.toLocaleString('tr-TR') + " ₺";
    document.getElementById('yeniSonuc').innerText = yeni.toLocaleString('tr-TR') + " ₺";

    const fark = yeni - eski;
    const farkEl = document.getElementById('farkSonuc');
    farkEl.innerText = (fark > 0 ? "+" : "") + fark.toLocaleString('tr-TR') + " ₺";
    farkEl.className = fark >= 0 ? "text-success" : "text-danger";
}