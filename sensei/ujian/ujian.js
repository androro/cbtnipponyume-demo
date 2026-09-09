document.addEventListener('DOMContentLoaded', () => {

    // --- Sidebar Toggle Logic ---
    const sidebar = document.getElementById('sidebar');
    const mainWrapper = document.getElementById('mainWrapper');
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle && sidebar && mainWrapper) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            mainWrapper.classList.toggle('expanded');
        });
    }

    // --- Digital Clock Logic ---
    const clockElement = document.querySelector('#liveClock span');
    const hourProgress = document.getElementById('hourProgress');
    const circumference = 2 * Math.PI * 9;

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

    // --- Profile Dropdown Logic ---
    const profileToggle = document.getElementById('profileToggle');
    const profileDropdown = document.getElementById('profileDropdown');
    if (profileToggle && profileDropdown) {
        profileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
        });
        document.addEventListener('click', (e) => {
            if (profileDropdown.classList.contains('show') && !profileDropdown.contains(e.target) && !profileToggle.contains(e.target)) {
                profileDropdown.classList.remove('show');
            }
        });
    }

    // --- Table Search & Filter Logic ---
    const searchInput    = document.getElementById('examSearchInput');
    const filterStatus   = document.getElementById('filterStatus');
    const filterJenis    = document.getElementById('filterJenis');
    const tableBody      = document.getElementById('examTableBody');
    const tableWrapper   = document.getElementById('examTableWrapper');
    const emptyState     = document.getElementById('examEmptyState');
    const emptyAction    = document.getElementById('examEmptyAction');
    const paginationWrapper = document.getElementById('paginationWrapper');

    if (tableBody) {
        const allRows = Array.from(tableBody.querySelectorAll('tr'));

        function applyFilters() {
            const keyword = (searchInput.value || '').trim().toLowerCase();
            const status  = filterStatus.value;
            const jenis   = filterJenis.value;
            let visibleCount = 0;

            allRows.forEach(row => {
                const matchStatus = status === 'all' || row.dataset.status === status;
                const matchJenis  = jenis  === 'all' || row.dataset.jenis  === jenis;
                const matchSearch = !keyword || (row.dataset.search || '').includes(keyword);
                const show = matchStatus && matchJenis && matchSearch;
                row.style.display = show ? '' : 'none';
                if (show) visibleCount++;
            });

            if (visibleCount === 0) {
                tableWrapper.style.display = 'none';
                if (paginationWrapper) paginationWrapper.style.display = 'none';
                emptyState.style.display = 'flex';
            } else {
                tableWrapper.style.display = '';
                if (paginationWrapper) paginationWrapper.style.display = 'flex';
                emptyState.style.display = 'none';
            }
        }

        if (searchInput)  searchInput.addEventListener('input', applyFilters);
        if (filterStatus) filterStatus.addEventListener('change', applyFilters);
        if (filterJenis)  filterJenis.addEventListener('change', applyFilters);

        if (emptyAction) {
            emptyAction.addEventListener('click', () => {
                searchInput.value  = '';
                filterStatus.value = 'all';
                filterJenis.value  = 'all';
                applyFilters();
            });
        }

        // --- Action Buttons: navigate vs modal ---
        allRows.forEach(row => {
            const namaEl = row.querySelector('.paket-name');
            const rowId  = row.dataset.id || '';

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
                    const action    = btn.dataset.action;
                    const namaUjian = namaEl ? namaEl.textContent.trim() : 'Ujian ini';
                    window.ujianModal.open(action, namaUjian, () => {
                        console.log('[stub]', action, '→ id:', rowId);
                        window.ujianToast.show(action, namaUjian);
                    });
                });
            });
        });
    }

    // --- Tombol Buat Ujian Baru ---
    const btnBuatUjian = document.getElementById('btnBuatUjian');
    if (btnBuatUjian) {
        btnBuatUjian.addEventListener('click', () => {
            window.location.href = '../ujian/editor/';
        });
    }

    // --- Tooltip Logic ---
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
        tooltipEl.style.top  = rect.top + 'px';
        requestAnimationFrame(() => tooltipEl.classList.add('show'));
    }

    function hideTooltip() { tooltipEl.classList.remove('show'); }

    document.querySelectorAll('[data-tooltip]').forEach(el => {
        el.addEventListener('mouseenter', () => showTooltip(el));
        el.addEventListener('mouseleave', hideTooltip);
        el.addEventListener('click', hideTooltip);
    });
});

/* ==========================================================================
   MODULE: confirm-modal — Modal Konfirmasi Aksi & Toast Sukses
   ========================================================================== */
(function () {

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

    // Buat elemen modal sekali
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
            <div class="modal-title"   id="modalTitle"></div>
            <div class="modal-desc"    id="modalDesc"></div>
            <div class="modal-subject" id="modalSubject"></div>
            <div class="modal-actions">
                <button class="modal-btn modal-btn-cancel"  id="modalCancel">Batal</button>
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
        modalIconWrap.className      = 'modal-icon-wrap ' + cfg.iconType;
        modalIconSvg.innerHTML       = cfg.iconSvg;
        modalTitle.textContent       = cfg.title;
        modalDesc.innerHTML          = cfg.desc;
        modalSubject.textContent     = namaUjian;
        modalConfirm.textContent     = cfg.confirmText;
        modalConfirm.className       = 'modal-btn modal-btn-confirm ' + cfg.confirmCls;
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

    // Buat elemen toast sekali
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
        toastEl.className     = 'app-toast ' + cfg.toastType;
        toastIcon.innerHTML   = cfg.toastIcon;
        toastText.textContent = cfg.toastMsg(namaUjian);
        clearTimeout(toastTimer);
        requestAnimationFrame(() => {
            toastEl.classList.add('show');
            toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
        });
    }

    // Ekspor ke window agar modul utama bisa pakai
    window.ujianModal = { open: openModal };
    window.ujianToast = { show: showToast };
})();