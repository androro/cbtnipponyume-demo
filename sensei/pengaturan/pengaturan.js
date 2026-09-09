/* ==========================================================================
   MODULE: core.js — Fungsi Dasar & Layout
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const displayDate = document.getElementById('displayDate');
    if (displayDate) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        displayDate.textContent = new Date().toLocaleDateString('id-ID', options);
    }

    const sidebar = document.getElementById('sidebar');
    const mainWrapper = document.getElementById('mainWrapper');
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle && sidebar && mainWrapper) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            mainWrapper.classList.toggle('expanded');
        });
    }

    const clockElement = document.querySelector('#liveClock span');
    const hourProgress = document.getElementById('hourProgress');
    const radius = 9;
    const circumference = 2 * Math.PI * radius;

    if (hourProgress) {
        hourProgress.style.strokeDasharray = circumference;
        hourProgress.style.strokeDashoffset = circumference;
    }

    const updateClock = () => {
        const now = new Date();
        if (clockElement) {
            clockElement.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        }

        if (hourProgress) {
            const elapsedSeconds = ((now.getHours() % 12) * 3600) + (now.getMinutes() * 60) + now.getSeconds();
            const progressPercentage = elapsedSeconds / (12 * 60 * 60);
            hourProgress.style.strokeDashoffset = circumference - (progressPercentage * circumference);
        }
    };
    setInterval(updateClock, 1000);
    updateClock();
});

/* ==========================================================================
   MODULE: profile.js — Dropdown Akun
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const profileToggle = document.getElementById('profileToggle');
    const profileDropdown = document.getElementById('profileDropdown');
    const logoutBtn = document.getElementById('logoutBtn');

    if (profileToggle && profileDropdown) {
        profileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log("Simulasi Logout... Bersiap koneksi Firebase auth.signOut()");
            window.location.href = "../../login/";
        });
    }
});

/* ==========================================================================
   MODULE: global-events.js — Klik di luar area dropdown dll
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const profileDropdown = document.getElementById('profileDropdown');

    document.addEventListener('click', (e) => {
        if (profileDropdown && profileDropdown.classList.contains('show')) {
            const profileToggle = document.getElementById('profileToggle');
            if (!profileDropdown.contains(e.target) && profileToggle && !profileToggle.contains(e.target)) {
                profileDropdown.classList.remove('show');
            }
        }
    });
});

/* ==========================================================================
   PENGATURAN.JS (Sensei)
   Logika khusus untuk halaman Pengaturan milik role Sensei.
   Struktur & mekanisme identik dengan versi Administrator, hanya saja
   section "Informasi Lembaga" bersifat read-only (tanpa logic upload
   logo maupun simpan perubahan), karena data tersebut hanya boleh
   dikelola oleh Administrator.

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
       3c. PROFIL: Tombol Intip Password (show/hide isi input password)
       ---------------------------------------------------------------- */
    const passwordToggleIcons = document.querySelectorAll('.password-toggle-icon');
    passwordToggleIcons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetInput = document.getElementById(btn.dataset.target);
            if (!targetInput) return;
            const isRevealed = targetInput.type === 'text';
            targetInput.type = isRevealed ? 'password' : 'text';
            btn.classList.toggle('revealed', !isRevealed);
            btn.setAttribute('aria-label', isRevealed ? 'Tampilkan password' : 'Sembunyikan password');
        });
    });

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
       5. INFORMASI LEMBAGA: Read-Only untuk Sensei
          Tidak ada logic upload logo maupun simpan perubahan di sini —
          Sensei hanya dapat melihat data yang dikelola oleh Administrator.
       ---------------------------------------------------------------- */
});