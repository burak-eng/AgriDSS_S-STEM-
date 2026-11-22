// Tüm sayfalarda ortak: rol bazlı menü, oturum bilgisi, çıkış, yardımcı fonksiyonlar
(function () {
    // HTML kaçışı: veritabanından gelen metinleri innerHTML'e basmadan önce kullan
    window.esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    window.fmt = (n, ondalik = 0) => (n == null || n === '' ? '-' : Number(n).toLocaleString('tr-TR', { maximumFractionDigits: ondalik }));

    // Herhangi bir API çağrısı 401 dönerse giriş sayfasına git
    const asilFetch = window.fetch.bind(window);
    window.fetch = async (...args) => {
        const res = await asilFetch(...args);
        if (res.status === 401 && String(args[0]).startsWith('/api/')) location.href = '/login';
        return res;
    };

    // JSON API yardımcısı: hata mesajını fırlatır
    window.api = async (url, govde, metot) => {
        const opt = govde === undefined ? {} : { method: metot || 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(govde) };
        const r = await fetch(url, opt);
        const d = await r.json().catch(() => ({ success: false, message: 'Sunucu yanıtı okunamadı.' }));
        if (!d.success) throw new Error(d.message || 'İşlem başarısız.');
        return d;
    };

    window.cikisYap = async () => { await asilFetch('/api/cikis', { method: 'POST' }); location.href = '/login'; };

    const ROL_ADI = { admin: 'Yönetici', mudurluk: 'Müdürlük', kooperatif: 'Kooperatif', muhendis: 'Ziraat Mühendisi', ciftci: 'Çiftçi' };
    const M = (yol, ikon, ad) => ({ yol, ikon, ad });
    const MENU = {
        mudurluk: [M('/mudurluk', 'fa-landmark', 'Müdürlük Paneli'), M('/', 'fa-house', 'Piyasa Özeti'), M('/barajlar', 'fa-water', 'Barajlar'),
                   M('/tarlalar', 'fa-list-check', 'Envanter'), M('/harita', 'fa-map-location-dot', 'CBS Harita'),
                   M('/planlama', 'fa-chart-line', 'Planlama'), M('/gecmis-test', 'fa-clock-rotate-left', 'Geçmiş Sezon Testi')],
        kooperatif: [M('/kooperatif', 'fa-people-group', 'Kooperatif Paneli'), M('/tarlalar', 'fa-list-check', 'Üye Parselleri'),
                     M('/planlama', 'fa-chart-line', 'Planlama'), M('/gecmis-test', 'fa-clock-rotate-left', 'Geçmiş Sezon Testi')],
        muhendis: [M('/muhendis', 'fa-user-gear', 'Mühendis Paneli'), M('/tarlalar', 'fa-list-check', 'Parseller'),
                   M('/planlama', 'fa-chart-line', 'Planlama'), M('/gecmis-test', 'fa-clock-rotate-left', 'Geçmiş Sezon Testi')],
        ciftci: [M('/ciftci', 'fa-tractor', 'Tarlalarım'), M('/planlama', 'fa-chart-line', 'Hesaplama')]
    };
    MENU.admin = [...MENU.mudurluk, M('/kooperatif', 'fa-people-group', 'Kooperatif Paneli'), M('/muhendis', 'fa-user-gear', 'Mühendis Paneli'), M('/ciftci', 'fa-tractor', 'Çiftçi Ekranı')];

    window.oturumHazir = (async () => {
        try {
            const d = await (await asilFetch('/api/ben')).json();
            window.kullanici = d.kullanici || null;
            return window.kullanici;
        } catch { return null; }
    })();

    document.addEventListener('DOMContentLoaded', async () => {
        const k = await window.oturumHazir;
        const sidebar = document.querySelector('.sidebar');
        if (!sidebar || !k) return;

        // Menü
        const ul = sidebar.querySelector('ul');
        if (ul) {
            ul.innerHTML = '';
            for (const m of (MENU[k.rol] || [])) {
                const li = document.createElement('li');
                if (m.yol === location.pathname) li.className = 'active';
                li.innerHTML = `<a href="${m.yol}"><i class="fa-solid ${m.ikon}"></i> ${esc(m.ad)}</a>`;
                ul.appendChild(li);
            }
        }

        // Kullanıcı kutusu
        const kutu = document.createElement('div');
        kutu.style.cssText = 'position:absolute;bottom:0;left:0;right:0;padding:14px 18px;border-top:1px solid rgba(255,255,255,.15);color:#fff;font-size:.85rem;';
        kutu.innerHTML = `<div style="margin-bottom:2px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><i class="fa-solid fa-user"></i> ${esc(k.ad_soyad)}</div>
            <div style="margin-bottom:8px;opacity:.65;font-size:.75rem;">${esc(ROL_ADI[k.rol] || k.rol)}</div>`;
        const btn = document.createElement('button');
        btn.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> Çıkış Yap';
        btn.style.cssText = 'width:100%;padding:8px;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:6px;cursor:pointer;';
        btn.onclick = window.cikisYap;
        kutu.appendChild(btn);
        if (getComputedStyle(sidebar).position === 'static') sidebar.style.position = 'fixed';
        sidebar.appendChild(kutu);
    });
})();
