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
        const total = items.length;
        let currentIndex = 0; // index logis 0..total-1, dipakai untuk dot indicator

        function slideTemplate(p) {
            return `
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
            `;
        }

        // Supaya dari slide terakhir bisa "kembali ke awal" namun animasinya tetap
        // geser ke kiri (bukan lompat mundur), track ditambah 1 kloningan slide
        // pertama di ujung akhir. Urutan DOM: [item0, item1, ..., itemN-1, kloneItem0]
        if (track) {
            const slidesHtml = items.map(p => slideTemplate(p)).join('');
            const cloneFirst = total > 1 ? slideTemplate(items[0]) : '';
            track.innerHTML = slidesHtml + cloneFirst;
        }

        if (dotsWrap) {
            dotsWrap.innerHTML = items.map((_, i) => `
                <button class="carousel-dot${i === 0 ? ' active' : ''}" type="button" data-index="${i}" aria-label="Ke pengumuman ${i + 1}"></button>
            `).join('');
        }

        // Jika hanya 1 pengumuman, navigasi tidak diperlukan.
        if (total <= 1) {
            if (navWrap) navWrap.style.display = 'none';
        }

        // visualPos = posisi slide yang sedang tampil di DOM (0..total, di mana
        // posisi "total" adalah kloningan slide pertama di ujung akhir track).
        let visualPos = 0;
        let isAnimating = false;

        function setTrackPosition(pos, withTransition) {
            if (!track) return;
            track.style.transition = withTransition ? '' : 'none';
            track.style.transform = `translateX(-${pos * 100}%)`;
            if (!withTransition) {
                void track.offsetHeight; // paksa reflow supaya perubahan tanpa transisi langsung berlaku
                track.style.transition = '';
            }
        }

        function updateDots() {
            if (!dotsWrap) return;
            dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }

        // Maju satu slide (dipakai oleh auto-slide & tombol next). Selalu geser ke
        // kiri; saat berada di slide terakhir, akan lanjut geser ke kloningan slide
        // pertama, lalu diam-diam "dilompat" balik ke slide pertama yang asli tanpa
        // transisi begitu animasi selesai — sehingga secara visual tetap mulus ke kiri.
        function goNext() {
            if (isAnimating || total <= 1) return;
            isAnimating = true;
            visualPos += 1;
            currentIndex = (currentIndex + 1) % total;
            setTrackPosition(visualPos, true);
            updateDots();
        }

        // Mundur satu slide (dipakai tombol prev & swipe ke kanan). Karena tidak
        // ada kloningan di awal, saat sudah di slide pertama langsung dipindah ke
        // posisi slide terakhir tanpa transisi, baru digeser normal ke kiri/kanan.
        function goPrev() {
            if (isAnimating || total <= 1) return;
            isAnimating = true;
            if (visualPos === 0) {
                setTrackPosition(total, false); // lompat diam-diam ke posisi kloningan (== slide pertama)
                visualPos = total;
            }
            visualPos -= 1;
            currentIndex = (currentIndex - 1 + total) % total;
            setTrackPosition(visualPos, true);
            updateDots();
        }

        // Lompat langsung ke index tertentu (dipakai oleh dot indicator).
        function goToIndex(index) {
            if (isAnimating || total <= 1 || index === currentIndex) return;
            isAnimating = true;
            visualPos += (index - currentIndex);
            currentIndex = index;
            setTrackPosition(visualPos, true);
            updateDots();
        }

        if (track) {
            track.addEventListener('transitionend', () => {
                isAnimating = false;
                // Begitu selesai berhenti di kloningan slide pertama (ujung akhir),
                // diam-diam lompat balik ke slide pertama asli (posisi 0) tanpa transisi.
                if (visualPos >= total) {
                    visualPos = 0;
                    setTrackPosition(visualPos, false);
                }
            });
        }

        // ----- Auto-slide (geser otomatis ke kiri) -----
        const AUTO_SLIDE_DELAY = 5000; // jeda antar geser otomatis (ms)
        let autoSlideTimer = null;

        function startAutoSlide() {
            if (total <= 1) return; // tidak perlu auto-slide jika cuma 1 slide
            stopAutoSlide();
            autoSlideTimer = setInterval(goNext, AUTO_SLIDE_DELAY);
        }

        function stopAutoSlide() {
            if (autoSlideTimer) {
                clearInterval(autoSlideTimer);
                autoSlideTimer = null;
            }
        }

        // Setiap interaksi manual: mulai ulang timer supaya slide berikutnya tidak
        // langsung geser tiba-tiba setelah user berinteraksi.
        if (prevBtn) prevBtn.addEventListener('click', () => { goPrev(); startAutoSlide(); });
        if (nextBtn) nextBtn.addEventListener('click', () => { goNext(); startAutoSlide(); });
        if (dotsWrap) {
            dotsWrap.querySelectorAll('.carousel-dot').forEach(dot => {
                dot.addEventListener('click', () => {
                    goToIndex(parseInt(dot.dataset.index, 10));
                    startAutoSlide();
                });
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
                stopAutoSlide();
            }, { passive: true });

            track.addEventListener('touchend', (e) => {
                if (!isDragging) return;
                isDragging = false;
                const deltaX = e.changedTouches[0].clientX - startX;
                if (deltaX > SWIPE_THRESHOLD) goPrev();
                else if (deltaX < -SWIPE_THRESHOLD) goNext();
                startAutoSlide();
            });
        }

        // Jeda auto-slide saat pointer berada di atas carousel (desktop), lanjut lagi saat pointer keluar.
        if (carousel) {
            carousel.addEventListener('mouseenter', stopAutoSlide);
            carousel.addEventListener('mouseleave', startAutoSlide);
        }

        // Jeda auto-slide saat tab/halaman tidak aktif, lanjut lagi saat aktif kembali.
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAutoSlide();
            else startAutoSlide();
        });

        if (carousel) carousel.style.display = 'flex';

        startAutoSlide();

        if (DUMMY_PENGUMUMAN.length > MAX_PENGUMUMAN) {
            if (seeAllWrap) seeAllWrap.style.display = 'block';
        }

        // ----- Modal "Lihat Semua Pengumuman" -----
        const modalOverlay = document.getElementById('pgmModalOverlay');
        const modalBox = document.getElementById('pgmModalBox');
        const modalBody = document.getElementById('pgmModalBody');
        const modalCloseBtn = document.getElementById('pgmModalCloseBtn');

        function announcementCardHtml(p) {
            return `
                <div class="preview-card">
                    <div class="preview-card-title">${escapeHtml(p.judul)}</div>
                    <div class="preview-card-body">${escapeHtml(p.ringkasan)}</div>
                    <div class="preview-card-footer">
                        <svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        <span>${escapeHtml(p.tanggal)}</span>
                    </div>
                </div>
            `;
        }

        function openModal() {
            if (!modalOverlay) return;
            if (modalBody) {
                modalBody.innerHTML = DUMMY_PENGUMUMAN.length
                    ? DUMMY_PENGUMUMAN.map(announcementCardHtml).join('')
                    : `
                        <div class="table-empty-state">
                            <div class="table-empty-icon">
                                <svg class="icon icon-xl" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="12" y1="16" x2="12" y2="12"></line>
                                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                </svg>
                            </div>
                            <div class="table-empty-title">Belum ada pengumuman.</div>
                        </div>
                    `;
            }
            stopAutoSlide(); // jeda carousel di belakang modal selama modal terbuka
            modalOverlay.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            requestAnimationFrame(() => modalOverlay.classList.add('open'));
        }

        function closeModal() {
            if (!modalOverlay) return;
            modalOverlay.classList.remove('open');
            document.body.style.overflow = '';
            setTimeout(() => {
                if (!modalOverlay.classList.contains('open')) {
                    modalOverlay.style.display = 'none';
                }
            }, 250); // selaras dengan durasi transisi CSS (var(--transition))
            startAutoSlide();
        }

        if (seeAllBtn) seeAllBtn.addEventListener('click', openModal);
        if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) closeModal(); // klik di luar kotak modal
            });
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) closeModal();
        });
    }

    /* ==========================================================================
       6. RENDER DAFTAR UJIAN (dengan Skeleton Loading)
       ========================================================================== */
    function renderUjian() {
        const skeletonWrap = document.getElementById('ujianSkeletonWrapper');
        const listWrap = document.getElementById('ujianList');
        const emptyState = document.getElementById('ujianEmptyState');

        if (skeletonWrap) skeletonWrap.style.display = 'none';

        // "Ujian Tersedia" hanya menampilkan ujian yang sedang berlangsung atau
        // akan datang — ujian berstatus "selesai" tidak relevan untuk seksi ini.
        const ujianTersedia = DUMMY_UJIAN.filter(u => u.status !== 'selesai');

        if (!ujianTersedia.length) {
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }

        const items = ujianTersedia.slice(0, MAX_UJIAN);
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
                    ${examButton(u.status, u.id)}
                </div>
            `).join('');
            listWrap.style.display = 'grid';
        }
    }

    function examButton(status, ujianId) {
        if (status === 'berlangsung') {
            // Arahkan ke halaman Ujian. Sesuaikan path/parameter ini nanti
            // sesuai kebutuhan (mis. menyertakan ID ujian ke query string atau route).
            return `<a href="../ujian/?id=${encodeURIComponent(ujianId)}" class="btn-primary exam-card-action">Mulai Ujian</a>`;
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