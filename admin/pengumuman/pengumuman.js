/* =============================================================================
   PENGUMUMAN.JS — Logika halaman Pengumuman (standalone)
   Struktur data siap dipetakan ke Firebase Firestore.
   ============================================================================= */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       0. THEME
       ========================================================================== */
    (function initTheme() {
        const saved = localStorage.getItem('theme');
        const preferred = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', preferred);
    })();

    /* ==========================================================================
       1. LAYOUT: Sidebar, Jam Digital, Dropdown Profil
       ========================================================================== */
    const sidebar     = document.getElementById('sidebar');
    const mainWrapper = document.getElementById('mainWrapper');
    const sidebarToggle = document.getElementById('sidebarToggle');

    sidebarToggle?.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        mainWrapper.classList.toggle('expanded');
    });

    // Jam digital
    const clockSpan   = document.querySelector('#liveClock span');
    const hourProgress = document.getElementById('hourProgress');
    const CIRCUMFERENCE = 2 * Math.PI * 9;

    if (hourProgress) {
        hourProgress.style.strokeDasharray  = CIRCUMFERENCE;
        hourProgress.style.strokeDashoffset = CIRCUMFERENCE;
    }

    function updateClock() {
        const now = new Date();
        if (clockSpan) {
            const hh = String(now.getHours()).padStart(2, '0');
            const mm = String(now.getMinutes()).padStart(2, '0');
            const ss = String(now.getSeconds()).padStart(2, '0');
            clockSpan.textContent = `${hh}:${mm}:${ss}`;
        }
        if (hourProgress) {
            const elapsed = ((now.getHours() % 12) * 3600) + (now.getMinutes() * 60) + now.getSeconds();
            hourProgress.style.strokeDashoffset = CIRCUMFERENCE - (elapsed / (12 * 3600)) * CIRCUMFERENCE;
        }
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Dropdown profil
    const profileToggle  = document.getElementById('profileToggle');
    const profileDropdown = document.getElementById('profileDropdown');

    profileToggle?.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle('show');
    });
    document.addEventListener('click', (e) => {
        if (profileDropdown?.classList.contains('show') &&
            !profileDropdown.contains(e.target) &&
            !profileToggle.contains(e.target)) {
            profileDropdown.classList.remove('show');
        }
    });
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = '../../login/';
    });

    /* ==========================================================================
       2. DATA DUMMY
       ========================================================================== */
    const TARGET_LABEL = { semua: 'Semua Peserta', kelas: 'Berdasarkan Kelas' };
    const STATUS_LABEL = { draft: 'Draft', dipublikasikan: 'Dipublikasikan', dijadwalkan: 'Dijadwalkan', arsip: 'Arsip' };
    const STATUS_BADGE  = { draft: 'badge-warning', dipublikasikan: 'badge-success', dijadwalkan: 'badge-info', arsip: 'badge-neutral' };

    function buildDummyData() {
        const titles = [
            'Jadwal Ujian JLPT N4 Diperbarui', 'Pemeliharaan Sistem CBT Malam Ini',
            'Pengumuman Kelulusan Batch Juli', 'Perubahan Ruang Ujian SSW Otomotif',
            'Libur Nasional: Ujian Diundur', 'Panduan Login Ujian untuk Peserta Baru',
            'Tryout JFT Basic A2 Dibuka Kembali', 'Update Kebijakan Kehadiran Ujian',
            'Pengingat: Lengkapi Data Diri Peserta', 'Sesi Konsultasi Sensei Minggu Ini',
            'Pengumuman Nilai Ujian Tahap 1', 'Perubahan Durasi Ujian JLPT N3',
            'Sosialisasi Aturan Ujian Terbaru', 'Reminder: Verifikasi Akun Sebelum Ujian',
            'Jadwal Ulang Ujian SSW Pengolahan Makanan', 'Pengumuman Penting untuk Seluruh Peserta',
            'Perpanjangan Waktu Pendaftaran Ujian', 'Info Teknis: Gangguan Jaringan Teratasi',
            'Persiapan Ujian JLPT Desember', 'Apresiasi untuk Peserta Terbaik Bulan Ini',
            'Panduan Etika Selama Ujian Berlangsung', 'Pengumuman Lokasi Ujian Luring',
            'Update Materi Latihan Soal', 'Selamat Datang Peserta Angkatan Baru'
        ];
        const statuses  = ['dipublikasikan', 'draft', 'dijadwalkan', 'arsip'];
        const creators  = ['Administrator', 'Sensei'];
        const targets   = ['semua', 'kelas'];
        const now = Date.now();

        return titles.map((judul, i) => {
            const status = statuses[i % statuses.length];
            let publishedAt = null;
            if (status === 'dipublikasikan') publishedAt = new Date(now - (i + 1) * 86400000).toISOString();
            else if (status === 'dijadwalkan') publishedAt = new Date(now + (i % 5 + 1) * 86400000).toISOString();

            return {
                id: 'PGM-' + String(i + 1).padStart(3, '0'),
                judul,
                isi: `Kepada seluruh peserta CBT, mohon perhatikan informasi berikut terkait "${judul}". Silakan periksa kembali jadwal dan ketentuan yang berlaku agar proses ujian berjalan lancar. Jika ada pertanyaan, hubungi admin melalui menu Pengaturan.`,
                target: targets[i % targets.length],
                status,
                publishedAt,
                updatedAt: new Date(now - (i + 1) * 3600000).toISOString(),
                createdBy: creators[i % creators.length]
            };
        });
    }

    let allData = buildDummyData();

    /* ==========================================================================
       3. STATE
       ========================================================================== */
    const state = { keyword: '', status: 'all', sort: 'terbaru', page: 1, perPage: 10 };

    /* ==========================================================================
       4. ELEMENTS
       ========================================================================== */
    const searchInput   = document.getElementById('pgmSearchInput');
    const filterStatus  = document.getElementById('pgmFilterStatus');
    const sortBy        = document.getElementById('pgmSortBy');

    const skeletonWrapper = document.getElementById('pgmSkeletonWrapper');
    const skeletonBody    = document.getElementById('pgmSkeletonBody');
    const tableWrapper    = document.getElementById('pgmTableWrapper');
    const tableBody       = document.getElementById('pgmTableBody');
    const emptyState      = document.getElementById('pgmEmptyState');
    const emptyTitle      = document.getElementById('pgmEmptyTitle');
    const emptyDesc       = document.getElementById('pgmEmptyDesc');
    const emptyAction     = document.getElementById('pgmEmptyAction');
    const emptyActionLabel = document.getElementById('pgmEmptyActionLabel');

    const paginationBar      = document.getElementById('pgmPaginationBar');
    const paginationInfo     = document.getElementById('pgmPaginationInfo');
    const paginationControls = document.getElementById('pgmPaginationControls');

    /* ==========================================================================
       5. SKELETON LOADING
       ========================================================================== */
    function renderSkeleton(rows = 6) {
        skeletonBody.innerHTML = Array.from({ length: rows }, () => `
            <tr class="skeleton-row">
                <td><div class="skeleton-block skeleton-title"></div><div class="skeleton-block skeleton-sub"></div></td>
                <td><div class="skeleton-block" style="width:90px"></div></td>
                <td><div class="skeleton-block skeleton-badge"></div></td>
                <td><div class="skeleton-block" style="width:110px"></div></td>
                <td><div class="skeleton-block" style="width:100px"></div></td>
                <td><div class="skeleton-block" style="width:90px"></div></td>
            </tr>`).join('');
    }

    function showLoading() {
        renderSkeleton();
        skeletonWrapper.style.display = '';
        tableWrapper.style.display    = 'none';
        emptyState.style.display      = 'none';
        paginationBar.style.display   = 'none';
    }

    function hideLoading() { skeletonWrapper.style.display = 'none'; }

    /* ==========================================================================
       6. HELPERS
       ========================================================================== */
    function formatTanggal(iso) {
        return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    function formatJam(iso) {
        return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    }
    function initials(name) {
        return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    }
    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
    function truncateText(str, max = 70) {
        if (!str) return '';
        const clean = str.trim();
        return clean.length <= max ? clean : clean.slice(0, max).trim() + '...';
    }
    function toDatetimeLocal(iso) {
        const d = new Date(iso);
        const p = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
    }

    /* ==========================================================================
       7. FILTER, SEARCH, SORT
       ========================================================================== */
    function getFilteredData() {
        let data = allData.filter(item =>
            (state.status === 'all' || item.status === state.status) &&
            (!state.keyword || item.judul.toLowerCase().includes(state.keyword))
        );

        data.sort((a, b) => {
            switch (state.sort) {
                case 'terlama': return new Date(a.updatedAt) - new Date(b.updatedAt);
                case 'az':      return a.judul.localeCompare(b.judul);
                case 'za':      return b.judul.localeCompare(a.judul);
                default:        return new Date(b.updatedAt) - new Date(a.updatedAt);
            }
        });

        return data;
    }

    /* ==========================================================================
       8. SVG ICONS (reusable strings)
       ========================================================================== */
    const ICON = {
        edit:      `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
        publish:   `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 2 11 13"></path><path d="M22 2 15 22 11 13 2 9 22 2z"></path></svg>`,
        unpublish: `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M17 2.1l4 4-4 4"></path><path d="M3 12.2v-2a4 4 0 0 1 4-4h12.8"></path><path d="M7 21.9l-4-4 4-4"></path><path d="M21 11.8v2a4 4 0 0 1-4 4H4.2"></path></svg>`,
        archive:   `<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>`,
        delete:    `<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
        view:      `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`
    };

    function buildActionButtons(item) {
        const isAdmin    = item.createdBy === 'Administrator';
        const isLive     = item.status === 'dipublikasikan' || item.status === 'dijadwalkan';

        if (!isAdmin) {
            return `<button class="action-btn" data-action="lihat" data-tooltip="Lihat">${ICON.view}</button>`;
        }

        let html = `<button class="action-btn" data-action="edit" data-tooltip="Edit">${ICON.edit}</button>`;
        if (isLive) {
            html += `<button class="action-btn unpublish" data-action="unpublish" data-tooltip="Unpublish">${ICON.unpublish}</button>`;
            html += `<button class="action-btn archive"   data-action="arsipkan"  data-tooltip="Arsipkan">${ICON.archive}</button>`;
        } else {
            html += `<button class="action-btn publish" data-action="publish" data-tooltip="Publish">${ICON.publish}</button>`;
            html += `<button class="action-btn delete"  data-action="hapus"   data-tooltip="Hapus">${ICON.delete}</button>`;
        }
        return html;
    }

    /* ==========================================================================
       9. RENDER TABEL
       ========================================================================== */
    function render() {
        const filtered   = getFilteredData();
        const totalItems = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / state.perPage));
        if (state.page > totalPages) state.page = totalPages;

        const pageItems = filtered.slice((state.page - 1) * state.perPage, state.page * state.perPage);

        if (totalItems === 0) {
            tableWrapper.style.display  = 'none';
            paginationBar.style.display = 'none';
            emptyState.style.display    = 'flex';

            const isFiltering = state.keyword !== '' || state.status !== 'all';
            if (allData.length === 0) {
                emptyTitle.textContent       = 'Belum ada pengumuman.';
                emptyDesc.textContent        = 'Buat pengumuman pertama untuk peserta CBT.';
                emptyActionLabel.textContent = 'Buat Pengumuman';
            } else if (isFiltering) {
                emptyTitle.textContent       = 'Pengumuman tidak ditemukan.';
                emptyDesc.textContent        = 'Tidak ada pengumuman yang cocok dengan kata kunci atau filter yang digunakan.';
                emptyActionLabel.textContent = 'Reset Filter';
            }
            return;
        }

        emptyState.style.display    = 'none';
        tableWrapper.style.display  = '';
        paginationBar.style.display = 'flex';

        tableBody.innerHTML = pageItems.map(item => `
            <tr data-id="${item.id}">
                <td>
                    <span class="item-title">${escapeHtml(item.judul)}</span>
                    <span class="item-excerpt" data-tooltip="${escapeHtml(item.isi)}">${escapeHtml(truncateText(item.isi))}</span>
                </td>
                <td><span class="target-badge">${TARGET_LABEL[item.target]}</span></td>
                <td><span class="badge ${STATUS_BADGE[item.status]}">${STATUS_LABEL[item.status]}</span></td>
                <td>${item.publishedAt
                    ? `<div class="date-meta"><span class="date-main">${formatTanggal(item.publishedAt)}</span><span class="date-sub">${formatJam(item.publishedAt)}</span></div>`
                    : `<span class="date-unpublished">Belum dipublikasi</span>`
                }</td>
                <td>
                    <div class="creator-meta">
                        <div class="creator-avatar">${initials(item.createdBy)}</div>
                        <span class="creator-name">${escapeHtml(item.createdBy)}</span>
                    </div>
                </td>
                <td><div class="table-actions">${buildActionButtons(item)}</div></td>
            </tr>
        `).join('');

        renderPagination(totalItems, totalPages);
        attachRowEvents();
    }

    /* ==========================================================================
       10. PAGINATION
       ========================================================================== */
    function renderPagination(totalItems, totalPages) {
        const start = totalItems === 0 ? 0 : (state.page - 1) * state.perPage + 1;
        const end   = Math.min(state.page * state.perPage, totalItems);
        paginationInfo.textContent = `Menampilkan ${start}–${end} dari ${totalItems} pengumuman`;

        const MAX_BTNS = 5;
        let startPage = Math.max(1, state.page - Math.floor(MAX_BTNS / 2));
        let endPage   = Math.min(totalPages, startPage + MAX_BTNS - 1);
        startPage     = Math.max(1, endPage - MAX_BTNS + 1);

        let html = `<button class="pg-btn" data-pg="prev" ${state.page === 1 ? 'disabled' : ''}>
            <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg> Previous
        </button>`;
        for (let p = startPage; p <= endPage; p++) {
            html += `<button class="pg-btn ${p === state.page ? 'active' : ''}" data-pg="${p}">${p}</button>`;
        }
        html += `<button class="pg-btn" data-pg="next" ${state.page === totalPages ? 'disabled' : ''}>
            Next <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>`;

        paginationControls.innerHTML = html;
        paginationControls.querySelectorAll('.pg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const pg = btn.getAttribute('data-pg');
                if (pg === 'prev')      state.page = Math.max(1, state.page - 1);
                else if (pg === 'next') state.page = Math.min(totalPages, state.page + 1);
                else                    state.page = parseInt(pg, 10);
                render();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
    }

    /* ==========================================================================
       11. TOOLTIP
       ========================================================================== */
    const tooltipEl = Object.assign(document.createElement('div'), { id: 'pgmTooltip', className: 'pgm-tooltip' });
    document.body.appendChild(tooltipEl);

    function showTooltip(el) {
        const text = el.getAttribute('data-tooltip');
        if (!text) return;
        tooltipEl.textContent = text;
        const rect = el.getBoundingClientRect();
        tooltipEl.style.left = `${rect.left + rect.width / 2}px`;
        tooltipEl.style.top  = `${rect.top}px`;
        requestAnimationFrame(() => tooltipEl.classList.add('show'));
    }
    function hideTooltip() { tooltipEl.classList.remove('show'); }

    /* ==========================================================================
       12. TOAST
       ========================================================================== */
    const toastEl = document.createElement('div');
    toastEl.id = 'pgmToast'; toastEl.className = 'pgm-toast';
    toastEl.innerHTML = `${ICON.view}<span id="pgmToastText"></span>`;
    document.body.appendChild(toastEl);
    const toastText = document.getElementById('pgmToastText');
    let toastTimer  = null;

    function showToast(message) {
        toastText.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    /* ==========================================================================
       13. ROW EVENTS
       ========================================================================== */
    function attachRowEvents() {
        tableBody.querySelectorAll('tr').forEach(row => {
            const item = allData.find(d => d.id === row.getAttribute('data-id'));

            row.addEventListener('click', () => {
                item.createdBy === 'Administrator' ? openEditor(item) : openViewer(item);
            });

            const excerptEl = row.querySelector('.item-excerpt');
            if (excerptEl) {
                excerptEl.addEventListener('mouseenter', (e) => { e.stopPropagation(); showTooltip(excerptEl); });
                excerptEl.addEventListener('mouseleave', hideTooltip);
            }

            row.querySelectorAll('.action-btn').forEach(btn => {
                btn.addEventListener('mouseenter', () => showTooltip(btn));
                btn.addEventListener('mouseleave', hideTooltip);
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    hideTooltip();
                    handleRowAction(btn.getAttribute('data-action'), item);
                });
            });
        });
    }

    function handleRowAction(action, item) {
        switch (action) {
            case 'lihat':    openViewer(item);          break;
            case 'edit':     openEditor(item);          break;
            case 'publish':  showPublishModal(item);    break;
            case 'unpublish': showUnpublishModal(item); break;
            case 'arsipkan': showArsipkanModal(item);   break;
            case 'hapus':    showDeleteModal(item);     break;
        }
    }

    /* ==========================================================================
       14. MODAL HELPERS (factory untuk modal konfirmasi)
       ========================================================================== */
    function makeConfirmModal(overlayId, nameElId, cancelId, confirmId) {
        const overlay   = document.getElementById(overlayId);
        const nameEl    = document.getElementById(nameElId);
        const cancelBtn = document.getElementById(cancelId);
        const confirmBtn = document.getElementById(confirmId);
        let target = null;

        function open(item) { target = item; nameEl.textContent = item.judul; overlay.classList.add('show'); }
        function close()    { overlay.classList.remove('show'); target = null; }

        cancelBtn.addEventListener('click', close);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

        return { open, close, getTarget: () => target, confirmBtn, overlay };
    }

    // Unpublish
    const unpublishModal = makeConfirmModal('pgmUnpublishOverlay', 'pgmUnpublishName', 'pgmUnpublishCancel', 'pgmUnpublishConfirm');
    function showUnpublishModal(item) { unpublishModal.open(item); }
    unpublishModal.confirmBtn.addEventListener('click', () => {
        const item = unpublishModal.getTarget();
        if (!item) return;
        item.status = 'draft';
        item.publishedAt = null;
        showToast(`Pengumuman "${item.judul}" di-unpublish, kembali ke Draft (simulasi).`);
        unpublishModal.close();
        render();
    });

    // Hapus
    const deleteModal = makeConfirmModal('pgmDeleteOverlay', 'pgmDeleteName', 'pgmDeleteCancel', 'pgmDeleteConfirm');
    function showDeleteModal(item) { deleteModal.open(item); }
    deleteModal.confirmBtn.addEventListener('click', () => {
        const item = deleteModal.getTarget();
        if (!item) return;
        const judul = item.judul;
        allData = allData.filter(d => d.id !== item.id);
        showToast(`Pengumuman "${judul}" dihapus permanen (simulasi).`);
        deleteModal.close();
        render();
    });

    // Arsipkan
    const arsipkanModal = makeConfirmModal('pgmArsipkanOverlay', 'pgmArsipkanName', 'pgmArsipkanCancel', 'pgmArsipkanConfirm');
    function showArsipkanModal(item) { arsipkanModal.open(item); }
    arsipkanModal.confirmBtn.addEventListener('click', () => {
        const item = arsipkanModal.getTarget();
        if (!item) return;
        item.status = 'arsip';
        item.publishedAt = null;
        showToast(`Pengumuman "${item.judul}" diarsipkan (simulasi).`);
        arsipkanModal.close();
        render();
    });

    /* ==========================================================================
       15. MODAL EDITOR (Tambah / Edit / Lihat)
       ========================================================================== */
    const modalOverlay  = document.getElementById('pgmModalOverlay');
    const modalTitle    = document.getElementById('pgmModalTitle');
    const modalClose    = document.getElementById('pgmModalClose');
    const btnCancel     = document.getElementById('pgmBtnCancel');
    const btnSaveDraft  = document.getElementById('pgmBtnSaveDraft');
    const btnPublish    = document.getElementById('pgmBtnPublish');

    const inputJudul    = document.getElementById('pgmInputJudul');
    const inputIsi      = document.getElementById('pgmInputIsi');
    const inputTarget   = document.getElementById('pgmInputTarget');
    const statusGroup   = document.getElementById('pgmStatusGroup');
    const scheduleField = document.getElementById('pgmScheduleField');
    const inputTanggal  = document.getElementById('pgmInputTanggal');

    const previewTitle  = document.getElementById('pgmPreviewTitle');
    const previewBody   = document.getElementById('pgmPreviewBody');
    const previewMeta   = document.getElementById('pgmPreviewMeta');

    let editingItem = null;

    function setModalReadonly(readonly) {
        [inputJudul, inputIsi, inputTarget, inputTanggal].forEach(el => { el.disabled = readonly; });
        statusGroup.querySelectorAll('input[name="pgmStatus"]').forEach(r => { r.disabled = readonly; });
        btnSaveDraft.style.display = readonly ? 'none' : '';
        btnPublish.style.display   = readonly ? 'none' : '';
        modalOverlay.querySelector('.modal-box').classList.toggle('modal-readonly', readonly);
    }

    function setStatusRadio(value) {
        // Arsip tidak tersedia di editor, default ke draft
        const safeValue = (value === 'arsip') ? 'draft' : value;
        statusGroup.querySelectorAll('input[name="pgmStatus"]').forEach(r => {
            r.checked = r.value === safeValue;
        });
        updateRadioStyles();
        toggleScheduleField();
    }

    function populateForm(item) {
        inputJudul.value  = item ? item.judul  : '';
        inputIsi.value    = item ? item.isi    : '';
        inputTarget.value = item ? item.target : 'semua';
        setStatusRadio(item ? item.status : 'draft');

        const isScheduled = item?.status === 'dijadwalkan' && item?.publishedAt;
        inputTanggal.value = isScheduled ? toDatetimeLocal(item.publishedAt) : toDatetimeLocal(new Date().toISOString());
    }

    function openEditor(item) {
        editingItem = item || null;
        setModalReadonly(false);
        modalTitle.textContent = item ? 'Edit Pengumuman' : 'Buat Pengumuman';
        populateForm(item);
        updatePreview();
        modalOverlay.classList.add('show');
    }

    function openViewer(item) {
        editingItem = null;
        setModalReadonly(true);
        modalTitle.textContent = 'Detail Pengumuman';
        populateForm(item);
        // Viewer: kosongkan tanggal jika bukan dijadwalkan
        if (!item || item.status !== 'dijadwalkan') inputTanggal.value = '';
        updatePreview();
        modalOverlay.classList.add('show');
    }

    function closeEditor() {
        modalOverlay.classList.remove('show');
        editingItem = null;
        setModalReadonly(false);
    }

    function updateRadioStyles() {
        statusGroup.querySelectorAll('.radio-option').forEach(opt => {
            opt.classList.toggle('selected', opt.querySelector('input').checked);
        });
    }

    function toggleScheduleField() {
        const checked = statusGroup.querySelector('input[name="pgmStatus"]:checked');
        scheduleField.classList.toggle('show', checked?.value === 'dijadwalkan');
    }

    function getCheckedStatus() {
        return statusGroup.querySelector('input[name="pgmStatus"]:checked')?.value || 'draft';
    }

    function updatePreview() {
        previewTitle.textContent = inputJudul.value.trim() || 'Judul pengumuman akan tampil di sini';
        previewBody.textContent  = inputIsi.value.trim()   || 'Isi pengumuman akan tampil di sini saat Anda mengetik pada form di sebelah kiri.';

        const statusVal = getCheckedStatus();
        if (statusVal === 'dijadwalkan' && inputTanggal.value) {
            const d = new Date(inputTanggal.value);
            previewMeta.textContent = 'Akan tampil otomatis pada ' +
                d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) + ' ' +
                d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        } else {
            previewMeta.textContent = 'Ditampilkan sebelum peserta memulai ujian';
        }
    }

    statusGroup.querySelectorAll('input[name="pgmStatus"]').forEach(r => {
        r.addEventListener('change', () => { updateRadioStyles(); toggleScheduleField(); updatePreview(); });
    });
    [inputJudul, inputIsi, inputTanggal].forEach(el => el.addEventListener('input', updatePreview));
    inputTarget.addEventListener('change', updatePreview);

    modalClose.addEventListener('click', closeEditor);
    btnCancel.addEventListener('click', closeEditor);
    modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeEditor(); });

    /* ==========================================================================
       16. SAVE LOGIC
       ========================================================================== */
    function saveAnnouncement(forcedStatus) {
        const judul = inputJudul.value.trim();
        if (!judul) { showToast('Judul pengumuman wajib diisi.'); inputJudul.focus(); return; }

        const status = forcedStatus || getCheckedStatus();
        const nowIso = new Date().toISOString();

        let publishedAt;
        if (status === 'dipublikasikan') {
            // Pertahankan tanggal publish asli jika sudah pernah dipublikasikan
            publishedAt = (editingItem?.publishedAt && editingItem?.status === 'dipublikasikan')
                ? editingItem.publishedAt : nowIso;
        } else if (status === 'dijadwalkan' && inputTanggal.value) {
            publishedAt = new Date(inputTanggal.value).toISOString();
        } else {
            publishedAt = null;
        }

        if (editingItem) {
            Object.assign(editingItem, { judul, isi: inputIsi.value.trim(), target: inputTarget.value, status, publishedAt, updatedAt: nowIso });
            showToast(`Perubahan pada "${judul}" disimpan (simulasi).`);
        } else {
            allData.unshift({
                id: 'PGM-' + String(allData.length + 1).padStart(3, '0'),
                judul, isi: inputIsi.value.trim(), target: inputTarget.value,
                status, publishedAt, updatedAt: nowIso, createdBy: 'Administrator'
            });
            showToast(`Pengumuman "${judul}" berhasil dibuat (simulasi).`);
        }

        closeEditor();
        state.page = 1;
        render();
    }

    btnSaveDraft.addEventListener('click', () => saveAnnouncement('draft'));

    /* ==========================================================================
       17. MODAL KONFIRMASI PUBLISH (dari tombol Publish editor & ikon tabel)
       ========================================================================== */
    const publishConfirmOverlay = document.getElementById('pgmPublishConfirmOverlay');
    const publishConfirmName    = document.getElementById('pgmPublishConfirmName');
    const publishConfirmCancel  = document.getElementById('pgmPublishConfirmCancel');
    const publishConfirmOk      = document.getElementById('pgmPublishConfirmOk');

    let pendingPublishStatus = 'dipublikasikan';
    let rowPublishTarget = null;

    function showPublishModal(item) {
        // Dipanggil dari ikon tabel (row action)
        rowPublishTarget = item;
        publishConfirmOverlay.setAttribute('data-mode', 'row');
        publishConfirmName.textContent = item.judul;
        publishConfirmOverlay.classList.add('show');
    }

    function showPublishConfirmFromEditor() {
        // Dipanggil dari tombol Publish di editor
        const judul  = inputJudul.value.trim() || 'Pengumuman ini';
        const chosen = getCheckedStatus();
        pendingPublishStatus = chosen === 'draft' ? 'dipublikasikan' : chosen;
        publishConfirmName.textContent = judul;
        publishConfirmOverlay.removeAttribute('data-mode');
        rowPublishTarget = null;
        publishConfirmOverlay.classList.add('show');
    }

    function closePublishConfirmModal() {
        publishConfirmOverlay.classList.remove('show');
        publishConfirmOverlay.removeAttribute('data-mode');
        rowPublishTarget = null;
    }

    publishConfirmCancel.addEventListener('click', closePublishConfirmModal);
    publishConfirmOverlay.addEventListener('click', (e) => { if (e.target === publishConfirmOverlay) closePublishConfirmModal(); });

    publishConfirmOk.addEventListener('click', () => {
        const mode          = publishConfirmOverlay.getAttribute('data-mode');
        const pendingTarget = rowPublishTarget;
        closePublishConfirmModal();

        if (mode === 'row' && pendingTarget) {
            pendingTarget.status      = 'dipublikasikan';
            pendingTarget.publishedAt = new Date().toISOString();
            showToast(`Pengumuman "${pendingTarget.judul}" dipublikasikan (simulasi).`);
            render();
        } else {
            saveAnnouncement(pendingPublishStatus);
        }
    });

    btnPublish.addEventListener('click', () => {
        if (!inputJudul.value.trim()) { showToast('Judul pengumuman wajib diisi.'); inputJudul.focus(); return; }
        showPublishConfirmFromEditor();
    });

    /* ==========================================================================
       18. BUAT PENGUMUMAN & EMPTY STATE ACTION
       ========================================================================== */
    document.getElementById('btnBuatPengumuman').addEventListener('click', () => openEditor(null));

    emptyAction.addEventListener('click', () => {
        const isFiltering = state.keyword !== '' || state.status !== 'all';
        if (isFiltering && allData.length > 0) {
            state.keyword = ''; state.status = 'all'; state.page = 1;
            searchInput.value = ''; filterStatus.value = 'all';
            render();
        } else {
            openEditor(null);
        }
    });

    /* ==========================================================================
       19. SEARCH, FILTER, SORT
       ========================================================================== */
    searchInput.addEventListener('input', () => {
        state.keyword = searchInput.value.trim().toLowerCase();
        state.page = 1; render();
    });
    filterStatus.addEventListener('change', () => {
        state.status = filterStatus.value;
        state.page = 1; render();
    });
    sortBy.addEventListener('change', () => {
        state.sort = sortBy.value;
        state.page = 1; render();
    });

    /* ==========================================================================
       20. INIT
       ========================================================================== */
    showLoading();
    setTimeout(() => { hideLoading(); render(); }, 700);

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (modalOverlay.classList.contains('show'))               { e.preventDefault(); closeEditor();              }
        else if (publishConfirmOverlay.classList.contains('show')) { e.preventDefault(); closePublishConfirmModal(); }
        else if (unpublishModal.overlay.classList.contains('show')){ e.preventDefault(); unpublishModal.close();     }
        else if (deleteModal.overlay.classList.contains('show'))   { e.preventDefault(); deleteModal.close();        }
        else if (arsipkanModal.overlay.classList.contains('show')) { e.preventDefault(); arsipkanModal.close();      }
    });

});