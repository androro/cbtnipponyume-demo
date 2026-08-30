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
   MODULE: exam-table.js — Daftar Ujian Terbaru: Search, Filter, Tooltip, Empty State
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('examSearchInput');
    const filterStatus = document.getElementById('filterStatus');
    const filterJenis = document.getElementById('filterJenis');
    const tableBody = document.getElementById('examTableBody');
    const tableWrapper = document.getElementById('examTableWrapper');
    const emptyState = document.getElementById('examEmptyState');
    const emptyTitle = document.getElementById('examEmptyTitle');
    const emptyDesc = document.getElementById('examEmptyDesc');
    const emptyAction = document.getElementById('examEmptyAction');
    const emptyActionLabel = document.getElementById('examEmptyActionLabel');

    if (!tableBody) return;

    const allRows = Array.from(tableBody.querySelectorAll('tr'));

    // --- Filter & Search Logic ---
    function applyFilters() {
        const keyword = (searchInput.value || '').trim().toLowerCase();
        const status = filterStatus.value;
        const jenis = filterJenis.value;
        let visibleCount = 0;

        allRows.forEach(row => {
            const matchStatus = status === 'all' || row.dataset.status === status;
            const matchJenis = jenis === 'all' || row.dataset.jenis === jenis;
            const matchSearch = !keyword || (row.dataset.search || '').includes(keyword);
            const show = matchStatus && matchJenis && matchSearch;
            row.style.display = show ? '' : 'none';
            if (show) visibleCount++;
        });

        const hasAnyData = allRows.length > 0;
        const isFiltering = keyword !== '' || status !== 'all' || jenis !== 'all';

        if (visibleCount === 0) {
            tableWrapper.style.display = 'none';
            emptyState.style.display = 'flex';
            if (!hasAnyData) {
                emptyTitle.textContent = 'Belum ada ujian yang dibuat.';
                emptyDesc.textContent = 'Mulai kelola ujian CBT dengan membuat paket ujian pertama Anda.';
                emptyActionLabel.textContent = 'Buat Ujian Pertama';
            } else if (isFiltering) {
                emptyTitle.textContent = 'Ujian tidak ditemukan.';
                emptyDesc.textContent = 'Tidak ada ujian yang cocok dengan kata kunci atau filter yang digunakan.';
                emptyActionLabel.textContent = 'Reset Filter';
            }
        } else {
            tableWrapper.style.display = '';
            emptyState.style.display = 'none';
        }
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterStatus) filterStatus.addEventListener('change', applyFilters);
    if (filterJenis) filterJenis.addEventListener('change', applyFilters);

    if (emptyAction) {
        emptyAction.addEventListener('click', () => {
            const keyword = (searchInput.value || '').trim();
            const isFiltering = keyword !== '' || filterStatus.value !== 'all' || filterJenis.value !== 'all';
            if (isFiltering && allRows.length > 0) {
                searchInput.value = '';
                filterStatus.value = 'all';
                filterJenis.value = 'all';
                applyFilters();
            } else {
                console.log('Simulasi: membuka form Buat Ujian Baru... siap diintegrasikan ke Firebase.');
            }
        });
    }

    // --- Tooltip (posisi fixed, mengikuti tema, animasi halus) ---
    let tooltipEl = document.getElementById('appTooltip');
    if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'appTooltip';
        tooltipEl.className = 'app-tooltip';
        document.body.appendChild(tooltipEl);
    }
    function showTooltip(el) {
        const text = el.getAttribute('data-tooltip');
        if (!text) return;
        tooltipEl.textContent = text;
        const rect = el.getBoundingClientRect();
        tooltipEl.style.left = (rect.left + rect.width / 2) + 'px';
        tooltipEl.style.top = rect.top + 'px';
        requestAnimationFrame(() => tooltipEl.classList.add('show'));
    }
    function hideTooltip() { tooltipEl.classList.remove('show'); }

    document.querySelectorAll('[data-tooltip]').forEach(el => {
        el.addEventListener('mouseenter', () => showTooltip(el));
        el.addEventListener('mouseleave', hideTooltip);
        el.addEventListener('click', hideTooltip);
    });

    // --- Toast (dummy: buka Detail Ujian) ---
    let toastEl = document.getElementById('appToast');
    if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'appToast';
        toastEl.className = 'app-toast';
        toastEl.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg><span id="appToastText"></span>';
        document.body.appendChild(toastEl);
    }
    let toastTimer = null;
    function openDetail(namaUjian) {
        document.getElementById('appToastText').textContent = 'Membuka Detail Ujian: ' + namaUjian + ' (simulasi)';
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    // --- Interaksi Baris: klik baris membuka detail, aksi ikon tetap independen ---
    allRows.forEach(row => {
        const namaEl = row.querySelector('.paket-name');
        const namaUjian = namaEl ? namaEl.textContent.trim() : 'Ujian';

        row.addEventListener('click', () => openDetail(namaUjian));

        if (namaEl) {
            namaEl.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openDetail(namaUjian);
            });
        }

        row.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });
    });

    // Jalankan sekali di awal untuk menyamakan state (mis. jika data dummy dikosongkan)
    applyFilters();
});