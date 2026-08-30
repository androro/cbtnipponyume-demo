/* =============================================================================
   BERANDA.JS
   Logika khusus untuk halaman Beranda Peserta.
   File ini BERDIRI SENDIRI — tidak menyentuh logika Dashboard, Sidebar,
   Header, atau Dark Mode yang sudah ada. Pola inisialisasi (tema, toggle
   sidebar, jam digital, dropdown profil) direplikasi persis dari
   pengumuman.js milik Dashboard Administrator agar perilakunya identik.
   Struktur data dipersiapkan agar mudah diintegrasikan ke Firebase Firestore.
   ============================================================================= */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       0. DARK MODE (baca preferensi yang sama, tanpa mengubah logika aslinya)
       ========================================================================== */
    (function initTheme() {
        const htmlElement = document.documentElement;
        const getPreferredTheme = () => {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme) return savedTheme;
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        };
        htmlElement.setAttribute('data-theme', getPreferredTheme());
    })();

    /* ==========================================================================
       1. LAYOUT: Sidebar toggle, Jam Digital, Dropdown Profil
       (direplikasi persis dari pengumuman.js)
       ========================================================================== */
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

    const profileToggle = document.getElementById('profileToggle');
    const profileDropdown = document.getElementById('profileDropdown');
    const logoutBtn = document.getElementById('logoutBtn');
    if (profileToggle && profileDropdown) {
        profileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
        });
    }
    document.addEventListener('click', (e) => {
        if (profileDropdown && profileDropdown.classList.contains('show')) {
            if (!profileDropdown.contains(e.target) && profileToggle && !profileToggle.contains(e.target)) {
                profileDropdown.classList.remove('show');
            }
        }
    });
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Simulasi Logout... Bersiap koneksi Firebase auth.signOut()');
            window.location.href = '../../login/';
        });
    }

    /* ==========================================================================
       2. DATA DUMMY PENGUMUMAN
       Struktur field dipersiapkan 1:1 agar mudah dipetakan ke dokumen Firestore:
       { id, judul, ringkasan, tanggal }
       ========================================================================== */
    const DUMMY_PENGUMUMAN = [
        {
            id: 'pgm-001',
            judul: 'Jadwal Ujian JLPT N4 Diperbarui',
            ringkasan: 'Kepada seluruh peserta CBT, mohon perhatikan informasi berikut terkait "Jadwal Ujian JLPT N4 Diperbarui". Silakan periksa kembali jadwal dan ketentuan yang berlaku agar proses ujian berjalan lancar. Jika ada pertanyaan, hubungi admin melalui menu Pengaturan.',
            tanggal: '20 Jul 2026'
        },
        {
            id: 'pgm-002',
            judul: 'Libur Nasional 17 Agustus',
            ringkasan: 'Seluruh kegiatan ujian diliburkan pada tanggal 17 Agustus dalam rangka Hari Kemerdekaan Republik Indonesia.',
            tanggal: '18 Jul 2026'
        },
        {
            id: 'pgm-003',
            judul: 'Perubahan Jadwal Sensei Tanaka',
            ringkasan: 'Kelas Tata Bahasa N5 bersama Sensei Tanaka dipindahkan ke sesi sore. Mohon perhatikan pembaruan jadwal.',
            tanggal: '16 Jul 2026'
        },
        {
            id: 'pgm-004',
            judul: 'Pengingat: Lengkapi Profil Anda',
            ringkasan: 'Peserta diimbau untuk melengkapi data profil agar sertifikat ujian dapat diterbitkan dengan benar.',
            tanggal: '14 Jul 2026'
        }
    ];

    /* ==========================================================================
       3. DATA DUMMY DAFTAR UJIAN
       Struktur field dipersiapkan 1:1 agar mudah dipetakan ke dokumen Firestore:
       { id, nama, mataPelajaran, sensei, jadwal, durasiMenit, status }
       status: 'akan_datang' | 'berlangsung' | 'selesai'
       ========================================================================== */
    const STATUS_BADGE_CLASS = {
        berlangsung: 'badge-success',
        akan_datang: 'badge-warning',
        selesai: 'badge-neutral'
    };
    const STATUS_LABEL = {
        berlangsung: 'Sedang Berlangsung',
        akan_datang: 'Akan Datang',
        selesai: 'Selesai'
    };

    const DUMMY_UJIAN = [
        {
            id: 'ujn-001',
            nama: 'JLPT N5 Reading',
            sensei: 'Sensei Yuki',
            jadwal: 'Hari ini, 10:00',
            durasiMenit: 90,
            status: 'berlangsung'
        },
        {
            id: 'ujn-002',
            nama: 'JLPT N4 Listening',
            sensei: 'Sensei Haruto',
            jadwal: 'Besok, 08:00',
            durasiMenit: 60,
            status: 'akan_datang'
        },
        {
            id: 'ujn-003',
            nama: 'Kanji Dasar Bab 3',
            sensei: 'Sensei Aiko',
            jadwal: '20 Jul 2026, 09:00',
            durasiMenit: 45,
            status: 'selesai'
        },
        {
            id: 'ujn-004',
            nama: 'Tata Bahasa N5',
            sensei: 'Sensei Tanaka',
            jadwal: '25 Jul 2026, 13:00',
            durasiMenit: 60,
            status: 'akan_datang'
        },
        {
            id: 'ujn-005',
            nama: 'Simulasi JLPT N4',
            sensei: 'Sensei Sato',
            jadwal: '15 Jul 2026, 10:00',
            durasiMenit: 120,
            status: 'selesai'
        },
        {
            id: 'ujn-006',
            nama: 'Kosakata Harian',
            sensei: 'Sensei Yuki',
            jadwal: '28 Jul 2026, 15:00',
            durasiMenit: 30,
            status: 'akan_datang'
        }
    ];

    const MAX_PENGUMUMAN = 3;
    const MAX_UJIAN = 5;

    /* ==========================================================================
       4. SAPAAN: Tanggal hari ini
       (Kartu Sapaan sudah dihapus; teks sapaan kini berada di Header Halaman,
       cukup tanggal yang perlu diisi secara dinamis di sini.)
       ========================================================================== */
    (function renderGreeting() {
        const dateEl = document.getElementById('greetingDate');
        if (dateEl) {
            const today = new Date();
            dateEl.textContent = today.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        }
    })();

    /* ==========================================================================
       5. RENDER PENGUMUMAN — Carousel (dengan Skeleton Loading)
       Maks. 3 pengumuman, 1 card tampil per waktu, swipe (mobile) / tombol
       prev-next (desktop), dot indicator, dan loop infinite. Card pengumuman
       yang dipakai adalah preview-card yang sudah ada, tidak ada desain baru.
       ========================================================================== */
    function renderPengumuman() {
        const skeletonWrap = document.getElementById('pgmSkeletonWrapper');
        const carousel = document.getElementById('pgmCarousel');
        const track = document.getElementById('pgmTrack');
        const dotsWrap = document.getElementById('pgmDots');
        const prevBtn = document.getElementById('pgmPrev');
        const nextBtn = document.getElementById('pgmNext');
        const navWrap = document.getElementById('pgmNav');
        const emptyState = document.getElementById('pgmEmptyState');
        const seeAllWrap = document.getElementById('pgmSeeAllWrap');
        const seeAllBtn = document.getElementById('pgmSeeAllBtn');

        if (skeletonWrap) skeletonWrap.style.display = 'none';

        if (!DUMMY_PENGUMUMAN.length) {
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }

        const items = DUMMY_PENGUMUMAN.slice(0, MAX_PENGUMUMAN);
        let currentIndex = 0;

        if (track) {
            track.innerHTML = items.map(p => `
                <div class="carousel-slide">
                    <div class="preview-card">
                        <div class="preview-card-title">${escapeHtml(p.judul)}</div>
                        <div class="preview-card-body">${escapeHtml(p.ringkasan)}</div>
                        <div class="preview-card-footer">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                            <span>${escapeHtml(p.tanggal)}</span>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        if (dotsWrap) {
            dotsWrap.innerHTML = items.map((_, i) => `
                <button class="carousel-dot${i === 0 ? ' active' : ''}" type="button" data-index="${i}" aria-label="Ke pengumuman ${i + 1}"></button>
            `).join('');
        }

        // Jika hanya 1 pengumuman, navigasi tidak diperlukan.
        if (items.length <= 1) {
            if (navWrap) navWrap.style.display = 'none';
        }

        function goTo(index) {
            const total = items.length;
            currentIndex = ((index % total) + total) % total; // loop infinite ke dua arah
            if (track) track.style.transform = `translateX(-${currentIndex * 100}%)`;
            if (dotsWrap) {
                dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, i) => {
                    dot.classList.toggle('active', i === currentIndex);
                });
            }
        }

        if (prevBtn) prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => goTo(currentIndex + 1));
        if (dotsWrap) {
            dotsWrap.querySelectorAll('.carousel-dot').forEach(dot => {
                dot.addEventListener('click', () => goTo(parseInt(dot.dataset.index, 10)));
            });
        }

        // Swipe (mobile) via touch, sekaligus mendukung mouse drag di desktop.
        if (track) {
            let startX = 0;
            let isDragging = false;
            const SWIPE_THRESHOLD = 40;

            track.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
                isDragging = true;
            }, { passive: true });

            track.addEventListener('touchend', (e) => {
                if (!isDragging) return;
                isDragging = false;
                const deltaX = e.changedTouches[0].clientX - startX;
                if (deltaX > SWIPE_THRESHOLD) goTo(currentIndex - 1);
                else if (deltaX < -SWIPE_THRESHOLD) goTo(currentIndex + 1);
            });
        }

        if (carousel) carousel.style.display = 'flex';

        if (DUMMY_PENGUMUMAN.length > MAX_PENGUMUMAN) {
            if (seeAllWrap) seeAllWrap.style.display = 'block';
        }
        if (seeAllBtn) {
            seeAllBtn.addEventListener('click', () => {
                console.log('Halaman "Lihat Semua Pengumuman" belum dibuat pada tahap ini.');
            });
        }
    }

    /* ==========================================================================
       6. RENDER DAFTAR UJIAN (dengan Skeleton Loading)
       ========================================================================== */
    function renderUjian() {
        const skeletonWrap = document.getElementById('ujianSkeletonWrapper');
        const listWrap = document.getElementById('ujianList');
        const emptyState = document.getElementById('ujianEmptyState');

        if (skeletonWrap) skeletonWrap.style.display = 'none';

        if (!DUMMY_UJIAN.length) {
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }

        const items = DUMMY_UJIAN.slice(0, MAX_UJIAN);
        if (listWrap) {
            listWrap.innerHTML = items.map(u => `
                <div class="preview-card exam-card">
                    <div class="exam-card-top">
                        <div class="preview-card-title" style="margin-bottom: 0;">${escapeHtml(u.nama)}</div>
                        <span class="badge ${STATUS_BADGE_CLASS[u.status]}">${STATUS_LABEL[u.status]}</span>
                    </div>
                    <div class="exam-card-meta">
                        <div class="exam-card-row">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                            <span>${escapeHtml(u.sensei)}</span>
                        </div>
                        <div class="exam-card-row">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                            <span>${escapeHtml(u.jadwal)}</span>
                        </div>
                        <div class="exam-card-row">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            <span>${u.durasiMenit} menit</span>
                        </div>
                    </div>
                    ${examButton(u.status)}
                </div>
            `).join('');
            listWrap.style.display = 'grid';
        }
    }

    function examButton(status) {
        if (status === 'berlangsung') {
            return `<button class="btn-primary exam-card-action" type="button">Mulai Ujian</button>`;
        }
        if (status === 'akan_datang') {
            return `<button class="btn-secondary exam-card-action" type="button" disabled>Belum Dimulai</button>`;
        }
        return `<button class="btn-secondary exam-card-action" type="button">Lihat Hasil</button>`;
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /* ==========================================================================
       7. SIMULASI LOADING (Skeleton → Data)
       ========================================================================== */
    setTimeout(() => {
        renderPengumuman();
        renderUjian();
    }, 800);

    /* ==========================================================================
       8. BOTTOM NAVIGATION MOBILE — highlight menu aktif
       ========================================================================== */
    const bottomNavItems = document.querySelectorAll('.bottom-nav-item');
    bottomNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            if (item.dataset.nav === 'beranda') e.preventDefault();
            bottomNavItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });

});