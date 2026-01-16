document.addEventListener('DOMContentLoaded', () => {
    fetch('/api/all-data')
        .then(res => res.json())
        .then(data => {
            const tablo = document.getElementById('tarla-tablo-body');
            if (!tablo) return;
            tablo.innerHTML = "";

            data.bolgeler.forEach(bolge => {
                // Şemadaki sütun isimlerini kullanıyoruz: bolge_adi, sehir_adi
                tablo.innerHTML += `
                    <tr>
                        <td>${bolge.bolge_adi}</td>
                        <td>${bolge.sehir_adi}</td>
                        <td><span class="badge bg-success">Aktif</span></td>
                    </tr>`;
            });
        });
});