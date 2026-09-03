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
   MODULE: confirm-modal.js — Modal Konfirmasi Aksi & Toast Sukses
   ========================================================================== */
(function () {
    // ── Konfigurasi per aksi ──────────────────────────────────────────────────
    const ACTION_CONFIG = {
        publish: {
            iconType:    'icon-success',
            iconSvg:     '<path d="M22 2 11 13"></path><path d="M22 2 15 22 11 13 2 9 22 2z"></path>',
            title:       'Publikasikan Ujian?',
            desc:        'Ujian berikut akan dipublikasikan dan dapat diakses oleh peserta:',
            confirmText: 'Ya, Publikasikan',
            confirmCls:  'btn-success',
            toastType:   'toast-success',
            toastIcon:   '<polyline points="20 6 9 17 4 12"></polyline>',
            toastMsg:    (name) => `Ujian "${name}" berhasil dipublikasikan.`,
        },
        unpublish: {
            iconType:    'icon-warning',
            iconSvg:     '<path d="M17 2.1l4 4-4 4"></path><path d="M3 12.2v-2a4 4 0 0 1 4-4h12.8"></path><path d="M7 21.9l-4-4 4-4"></path><path d="M21 11.8v2a4 4 0 0 1-4 4H4.2"></path>',
            title:       'Tarik Publikasi Ujian?',
            desc:        'Ujian berikut akan ditarik dari publik. Peserta tidak dapat mengakses ujian ini sampai dipublikasikan kembali:',
            confirmText: 'Ya, Tarik Publikasi',
            confirmCls:  'btn-warning',
            toastType:   'toast-warning',
            toastIcon:   '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
            toastMsg:    (name) => `Publikasi ujian "${name}" berhasil ditarik.`,
        },
        archive: {
            iconType:    'icon-info',
            iconSvg:     '<polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line>',
            title:       'Arsipkan Ujian?',
            desc:        'Ujian berikut akan diarsipkan dan tidak akan muncul di daftar aktif:',
            confirmText: 'Ya, Arsipkan',
            confirmCls:  'btn-info',
            toastType:   'toast-info',
            toastIcon:   '<polyline points="20 6 9 17 4 12"></polyline>',
            toastMsg:    (name) => `Ujian "${name}" berhasil diarsipkan.`,
        },
        delete: {
            iconType:    'icon-danger',
            iconSvg:     '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>',
            title:       'Hapus Ujian?',
            desc:        'Tindakan ini <strong>permanen dan tidak dapat dibatalkan</strong>. Seluruh data ujian, soal, dan hasil peserta akan dihapus selamanya:',
            confirmText: 'Ya, Hapus Permanen',
            confirmCls:  'btn-danger',
            toastType:   'toast-danger',
            toastIcon:   '<polyline points="20 6 9 17 4 12"></polyline>',
            toastMsg:    (name) => `Ujian "${name}" berhasil dihapus.`,
        },
    };

    // ── Buat elemen modal sekali ──────────────────────────────────────────────
    const overlay = document.createElement('div');
    overlay.id        = 'confirmModal';
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
        <div class="modal-box" id="confirmModalBox">
            <div class="modal-icon-wrap" id="modalIconWrap">
                <svg class="icon icon-lg" id="modalIconSvg" viewBox="0 0 24 24"></svg>
            </div>
            <div class="modal-title"  id="modalTitle"></div>
            <div class="modal-desc"   id="modalDesc"></div>
            <div class="modal-subject" id="modalSubject"></div>
            <div class="modal-actions">
                <button class="modal-btn modal-btn-cancel" id="modalCancel">Batal</button>
                <button class="modal-btn modal-btn-confirm" id="modalConfirm"></button>
            </div>
        </div>`;
    document.body.appendChild(overlay);

    const modalIconWrap = document.getElementById('modalIconWrap');
    const modalIconSvg  = document.getElementById('modalIconSvg');
    const modalTitle    = document.getElementById('modalTitle');
    const modalDesc     = document.getElementById('modalDesc');
    const modalSubject  = document.getElementById('modalSubject');
    const modalCancel   = document.getElementById('modalCancel');
    const modalConfirm  = document.getElementById('modalConfirm');

    let pendingCallback = null;

    function openModal(action, namaUjian, onConfirm) {
        const cfg = ACTION_CONFIG[action];
        if (!cfg) return;

        modalIconWrap.className = 'modal-icon-wrap ' + cfg.iconType;
        modalIconSvg.innerHTML  = cfg.iconSvg;
        modalTitle.textContent  = cfg.title;
        modalDesc.innerHTML     = cfg.desc;
        modalSubject.textContent = namaUjian;
        modalConfirm.textContent = cfg.confirmText;
        modalConfirm.className  = 'modal-btn modal-btn-confirm ' + cfg.confirmCls;

        pendingCallback = onConfirm;
        overlay.classList.add('show');
        modalConfirm.focus();
    }

    function closeModal() {
        overlay.classList.remove('show');
        pendingCallback = null;
    }

    modalCancel.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('show')) closeModal(); });

    modalConfirm.addEventListener('click', () => {
        if (typeof pendingCallback === 'function') pendingCallback();
        closeModal();
    });

    // ── Buat elemen toast sekali ──────────────────────────────────────────────
    const toastEl = document.createElement('div');
    toastEl.id        = 'appToast';
    toastEl.className = 'app-toast';
    toastEl.innerHTML = `<svg class="icon icon-sm" id="toastIcon" viewBox="0 0 24 24"></svg>
                         <span id="toastText"></span>`;
    document.body.appendChild(toastEl);

    const toastIcon = document.getElementById('toastIcon');
    const toastText = document.getElementById('toastText');
    let toastTimer  = null;

    function showToast(action, namaUjian) {
        const cfg = ACTION_CONFIG[action];
        if (!cfg) return;
        toastEl.className = 'app-toast ' + cfg.toastType;
        toastIcon.innerHTML = cfg.toastIcon;
        toastText.textContent = cfg.toastMsg(namaUjian);
        clearTimeout(toastTimer);
        requestAnimationFrame(() => {
            toastEl.classList.add('show');
            toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
        });
    }

    // ── Ekspor ke window agar modul exam-table bisa pakai ────────────────────
    window.dashboardModal = { open: openModal };
    window.dashboardToast = { show: showToast };
})();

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
                window.location.href = '../ujian/buat/';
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

    // --- Interaksi Baris: klik baris → detail ujian, aksi ikon independen ---
    allRows.forEach(row => {
        const namaEl = row.querySelector('.paket-name');
        const rowId   = row.dataset.id || '';

        // Klik baris → detail (kecuali klik pada tombol aksi atau link nama)
        row.addEventListener('click', (e) => {
            if (e.target.closest('.action-btn') || e.target.closest('.paket-name')) return;
            if (rowId) window.location.href = '../ujian/editor/?id=' + rowId;
        });

        // Tombol dengan data-href → navigasi langsung
        row.querySelectorAll('.action-btn[data-href]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.location.href = btn.dataset.href;
            });
        });

        // Tombol dengan data-action → buka modal konfirmasi
        row.querySelectorAll('.action-btn[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action     = btn.dataset.action;
                const namaEl     = row.querySelector('.paket-name');
                const namaUjian  = namaEl ? namaEl.textContent.trim() : 'Ujian';
                window.dashboardModal.open(action, namaUjian, () => {
                    // Callback setelah konfirmasi — stub Firebase, tampilkan toast
                    console.log('[Firebase stub]', action, '→', rowId);
                    window.dashboardToast.show(action, namaUjian);
                });
            });
        });
    });

    // Jalankan sekali di awal untuk menyamakan state (mis. jika data dummy dikosongkan)
    applyFilters();
});