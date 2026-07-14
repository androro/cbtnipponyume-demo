/* ==========================================================================
   PENGATURAN.JS
   Logika khusus untuk halaman Pengaturan.

   PENTING:
   - File ini TIDAK menulis ulang logika Dark Mode yang sudah ada.
   - Logika penyimpanan tema tetap memakai kunci localStorage 'theme' dan
     atribut 'data-theme' pada <html>, persis seperti yang dipakai module
     "theme.js" pada Dashboard, sehingga tetap konsisten & kompatibel.
   - Semua data di halaman ini masih dummy (belum terhubung Firebase).
   - REVISI: Layout kini satu halaman vertikal (semua section tampil
     sekaligus), sehingga logic tab-switching sudah tidak diperlukan lagi.
     Skeleton loading hanya dipakai sekali saat halaman pertama kali dibuka.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ----------------------------------------------------------------
       1. SKELETON LOADING AWAL HALAMAN (Skeleton, bukan spinner)
       ---------------------------------------------------------------- */
    const skeletonEl = document.getElementById('settingsSkeleton');
    const contentArea = document.getElementById('settingsContentArea');

    if (skeletonEl && contentArea) {
        contentArea.style.display = 'none';
        skeletonEl.style.display = 'flex';
        window.setTimeout(() => {
            skeletonEl.style.display = 'none';
            contentArea.style.display = 'flex';
        }, 550);
    }

    /* ----------------------------------------------------------------
       2. TOAST NOTIFIKASI (khusus halaman Pengaturan)
       ---------------------------------------------------------------- */
    let toastEl = document.getElementById('settingsToast');
    if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'settingsToast';
        toastEl.className = 'settings-toast';
        toastEl.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"></path></svg><span id="settingsToastText"></span>';
        document.body.appendChild(toastEl);
    }
    let toastTimer = null;
    function showToast(message) {
        document.getElementById('settingsToastText').textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
    }

    /* ----------------------------------------------------------------
       3. PROFIL: Ganti Password (inline reveal, bukan popup)
       ---------------------------------------------------------------- */
    const gantiPasswordBtn = document.getElementById('gantiPasswordBtn');
    const passwordFields = document.getElementById('passwordFields');
    if (gantiPasswordBtn && passwordFields) {
        gantiPasswordBtn.addEventListener('click', () => {
            passwordFields.classList.toggle('open');
            const isOpen = passwordFields.classList.contains('open');
            gantiPasswordBtn.textContent = isOpen ? 'Batal Ganti Password' : 'Ganti Password';
        });
    }

    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('Simulasi: menyimpan perubahan profil... siap diintegrasikan ke Firebase.');
            showToast('Perubahan profil berhasil disimpan (simulasi).');
        });
    }

    /* ----------------------------------------------------------------
       3b. PROFIL: Tombol Logout (dummy, konsisten dengan logout di Header)
       ---------------------------------------------------------------- */
    const profileLogoutBtn = document.getElementById('profileLogoutBtn');
    if (profileLogoutBtn) {
        profileLogoutBtn.addEventListener('click', () => {
            console.log('Simulasi Logout dari halaman Pengaturan... Bersiap koneksi Firebase auth.signOut()');
            window.location.href = '../../login/';
        });
    }

    /* ----------------------------------------------------------------
       4. TAMPILAN: Pilihan Tema (Light / Dark / Ikuti Sistem)
          Menggunakan mekanisme localStorage 'theme' yang sudah ada.
       ---------------------------------------------------------------- */
    const themeOptions = document.querySelectorAll('.theme-option');
    const htmlElement = document.documentElement;

    function getStoredThemePreference() {
        // 'light' | 'dark' | null (null = ikuti sistem, sama seperti logic asli)
        return localStorage.getItem('theme');
    }

    function markActiveThemeOption() {
        const stored = getStoredThemePreference();
        const activeValue = stored ? stored : 'system';
        themeOptions.forEach(opt => {
            opt.classList.toggle('selected', opt.dataset.theme === activeValue);
        });
    }

    function applyThemeChoice(choice) {
        if (choice === 'system') {
            // Ikuti preferensi sistem: hapus override, lalu deteksi ulang
            localStorage.removeItem('theme');
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            htmlElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        } else {
            localStorage.setItem('theme', choice);
            htmlElement.setAttribute('data-theme', choice);
        }
        markActiveThemeOption();
        showToast('Preferensi tampilan berhasil diperbarui.');
    }

    themeOptions.forEach(opt => {
        opt.addEventListener('click', () => applyThemeChoice(opt.dataset.theme));
    });

    markActiveThemeOption();

    /* ----------------------------------------------------------------
       5. INFORMASI LEMBAGA: Preview Logo & Simpan (dummy)
       ---------------------------------------------------------------- */
    const logoInput = document.getElementById('logoLembagaInput');
    const logoPreview = document.getElementById('logoPreview');
    if (logoInput && logoPreview) {
        logoInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                logoPreview.innerHTML = `<img src="${ev.target.result}" alt="Logo Lembaga">`;
            };
            reader.readAsDataURL(file);
        });
    }

    const lembagaForm = document.getElementById('lembagaForm');
    if (lembagaForm) {
        lembagaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('Simulasi: menyimpan informasi lembaga... siap diintegrasikan ke Firebase.');
            showToast('Informasi lembaga berhasil disimpan (simulasi).');
        });
    }
});
