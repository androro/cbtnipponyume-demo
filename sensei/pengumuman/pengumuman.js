/* =============================================================================
   PENGUMUMAN.JS (Sensei)
   Logika khusus untuk halaman Pengumuman milik Sensei.
   File ini merupakan ADAPTASI dari pengumuman.js Administrator:
   - Layout, skeleton loading, pagination, tooltip, toast, dan modal editor
     TIDAK diubah strukturnya (identik dengan versi Administrator).
   - Perbedaan hanya pada: sumber data (difilter per akun Sensei yang login),
     opsi target pengumuman, dan aksi baris tabel (tanpa Arsipkan, tanpa
     kolom Pembuat karena seluruh data sudah pasti milik Sensei ybs).
   File ini BERDIRI SENDIRI — tidak menyentuh logika Dashboard, Sidebar,
   Header, Dark Mode, atau Firebase configuration yang sudah ada.
   Struktur data dipersiapkan agar mudah diintegrasikan ke Firebase Firestore.
   ============================================================================= */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       0. AKUN SENSEI YANG SEDANG LOGIN (simulasi — nanti diganti Firebase Auth)
       Seluruh data pengumuman pada halaman ini WAJIB difilter berdasarkan
       currentSensei. Sensei tidak boleh melihat pengumuman Administrator
       maupun pengumuman milik Sensei lain.
       ========================================================================== */
    const currentSensei = 'Yamada Sensei';

    /* ==========================================================================
       1. LAYOUT: Sidebar toggle, Jam Digital, Dropdown Profil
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
       { id, judul, isi, target, status, publishedAt, updatedAt, createdBy }
       Seluruh dummy data di bawah ini dianggap berasal dari currentSensei saja.
       Tidak ada contoh data Administrator maupun Sensei lain.
       ========================================================================== */
    const TARGET_LABEL = {
        semua_ujian_saya: 'Semua Peserta pada Ujian Saya',
        peserta_tertentu: 'Peserta Ujian Tertentu'
    };
    const STATUS_LABEL = {
        draft: 'Draft',
        dipublikasikan: 'Dipublikasikan',
        dijadwalkan: 'Dijadwalkan',
        arsip: 'Arsip'
    };
    const STATUS_BADGE_CLASS = {
        draft: 'badge-warning',
        dipublikasikan: 'badge-success',
        dijadwalkan: 'badge-info',
        arsip: 'badge-neutral'
    };

    function buildDummyData() {
        const targets = ['semua_ujian_saya', 'peserta_tertentu'];
        const statuses = ['dipublikasikan', 'draft', 'dijadwalkan', 'arsip'];
        const titles = [
            'Jadwal Ujian JLPT N4 Diperbarui',
            'Pengingat: Lengkapi Data Diri Sebelum Ujian',
            'Perubahan Ruang Ujian Kelas Saya',
            'Libur Nasional: Ujian Diundur',
            'Panduan Login Ujian untuk Peserta Baru',
            'Tryout JFT Basic A2 Dibuka Kembali',
            'Sesi Konsultasi Minggu Ini',
            'Pengumuman Nilai Ujian Tahap 1',
            'Perubahan Durasi Ujian JLPT N3',
            'Reminder: Verifikasi Akun Sebelum Ujian',
            'Persiapan Ujian JLPT Desember',
            'Apresiasi untuk Peserta Terbaik Bulan Ini'
        ];

        const now = Date.now();
        return titles.map((judul, i) => {
            const status = statuses[i % statuses.length];
            const daysAgoUpdated = i + 1;
            const daysOffsetPublish = status === 'dijadwalkan' ? -(i % 5 + 1) : (i + 1);
            return {
                id: 'PGM-S-' + String(i + 1).padStart(3, '0'),
                judul,
                isi: 'Kepada peserta pada ujian saya, mohon perhatikan informasi berikut terkait "' + judul + '". Silakan periksa kembali jadwal dan ketentuan yang berlaku agar proses ujian berjalan lancar. Jika ada pertanyaan, silakan hubungi saya melalui menu Pengaturan.',
                target: targets[i % targets.length],
                status,
                publishedAt: new Date(now - daysOffsetPublish * 86400000).toISOString(),
                updatedAt: new Date(now - daysAgoUpdated * 3600000).toISOString(),
                createdBy: currentSensei
            };
        });
    }

    // Seluruh data di sini sudah pasti milik currentSensei. Baris filter ini
    // sengaja dipertahankan sebagai pengaman ganda: jika suatu saat sumber data
    // diganti dengan data gabungan dari Firestore, halaman ini tetap hanya
    // menampilkan pengumuman milik Sensei yang sedang login dan tidak akan
    // pernah menampilkan pengumuman Administrator atau Sensei lain.
    let allData = buildDummyData().filter(item => item.createdBy === currentSensei);

    /* ==========================================================================
       3. STATE
       ========================================================================== */
    const state = {
        keyword: '',
        status: 'all',
        sort: 'terbaru',
        page: 1,
        perPage: 10
    };

    /* ==========================================================================
       4. ELEMENTS
       ========================================================================== */
    const searchInput = document.getElementById('pgmSearchInput');
    const filterStatus = document.getElementById('pgmFilterStatus');
    const sortBy = document.getElementById('pgmSortBy');

    const skeletonWrapper = document.getElementById('pgmSkeletonWrapper');
    const skeletonBody = document.getElementById('pgmSkeletonBody');
    const tableWrapper = document.getElementById('pgmTableWrapper');
    const tableBody = document.getElementById('pgmTableBody');
    const emptyState = document.getElementById('pgmEmptyState');
    const emptyTitle = document.getElementById('pgmEmptyTitle');
    const emptyDesc = document.getElementById('pgmEmptyDesc');
    const emptyAction = document.getElementById('pgmEmptyAction');
    const emptyActionLabel = document.getElementById('pgmEmptyActionLabel');

    const paginationBar = document.getElementById('pgmPaginationBar');
    const paginationInfo = document.getElementById('pgmPaginationInfo');
    const paginationControls = document.getElementById('pgmPaginationControls');

    const btnBuatPengumuman = document.getElementById('btnBuatPengumuman');

    /* ==========================================================================
       5. SKELETON LOADING (bukan spinner)
       ========================================================================== */
    function renderSkeleton(rows = 6) {
        let html = '';
        for (let i = 0; i < rows; i++) {
            html += `
                <tr class="skeleton-row">
                    <td><div class="skeleton-block skeleton-title"></div><div class="skeleton-block skeleton-sub"></div></td>
                    <td><div class="skeleton-block" style="width:150px;"></div></td>
                    <td><div class="skeleton-block skeleton-badge"></div></td>
                    <td><div class="skeleton-block" style="width:110px;"></div></td>
                    <td><div class="skeleton-block" style="width:110px;"></div></td>
                    <td><div class="skeleton-block" style="width:90px;"></div></td>
                </tr>`;
        }
        skeletonBody.innerHTML = html;
    }

    function showLoading() {
        renderSkeleton();
        skeletonWrapper.style.display = '';
        tableWrapper.style.display = 'none';
        emptyState.style.display = 'none';
        paginationBar.style.display = 'none';
    }

    function hideLoading() {
        skeletonWrapper.style.display = 'none';
    }

    /* ==========================================================================
       6. FORMAT HELPERS
       ========================================================================== */
    function formatTanggal(iso) {
        const d = new Date(iso);
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    function formatJam(iso) {
        const d = new Date(iso);
        return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    }

    /* ==========================================================================
       7. FILTER, SEARCH, SORT
       ========================================================================== */
    function getFilteredData() {
        let data = allData.filter(item => {
            const matchStatus = state.status === 'all' || item.status === state.status;
            const matchSearch = !state.keyword || item.judul.toLowerCase().includes(state.keyword);
            return matchStatus && matchSearch;
        });

        data = data.slice().sort((a, b) => {
            switch (state.sort) {
                case 'terlama':
                    return new Date(a.updatedAt) - new Date(b.updatedAt);
                case 'az':
                    return a.judul.localeCompare(b.judul);
                case 'za':
                    return b.judul.localeCompare(a.judul);
                case 'terbaru':
                default:
                    return new Date(b.updatedAt) - new Date(a.updatedAt);
            }
        });

        return data;
    }

    /* ==========================================================================
       8. RENDER TABEL + PAGINATION + EMPTY STATE
       ========================================================================== */
    function render() {
        const filtered = getFilteredData();
        const totalItems = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / state.perPage));
        if (state.page > totalPages) state.page = totalPages;

        const startIdx = (state.page - 1) * state.perPage;
        const pageItems = filtered.slice(startIdx, startIdx + state.perPage);

        if (totalItems === 0) {
            tableWrapper.style.display = 'none';
            paginationBar.style.display = 'none';
            emptyState.style.display = 'flex';

            const isFiltering = state.keyword !== '' || state.status !== 'all';
            if (allData.length === 0) {
                emptyTitle.textContent = 'Belum ada pengumuman.';
                emptyDesc.textContent = 'Buat pengumuman pertama untuk peserta pada ujian Anda.';
                emptyActionLabel.textContent = 'Buat Pengumuman';
            } else if (isFiltering) {
                emptyTitle.textContent = 'Pengumuman tidak ditemukan.';
                emptyDesc.textContent = 'Tidak ada pengumuman yang cocok dengan kata kunci atau filter yang digunakan.';
                emptyActionLabel.textContent = 'Reset Filter';
            }
            return;
        }

        emptyState.style.display = 'none';
        tableWrapper.style.display = '';
        paginationBar.style.display = 'flex';

        tableBody.innerHTML = pageItems.map(item => {
            const isPublished = item.status === 'dipublikasikan';
            return `
            <tr data-id="${item.id}">
                <td>
                    <span class="item-title">${escapeHtml(item.judul)}</span>
                    <span class="item-excerpt" data-tooltip="${escapeHtml(item.isi)}">${escapeHtml(truncateText(item.isi, 70))}</span>
                </td>
                <td><span class="target-badge">${TARGET_LABEL[item.target]}</span></td>
                <td><span class="badge ${STATUS_BADGE_CLASS[item.status]}">${STATUS_LABEL[item.status]}</span></td>
                <td>
                    <div class="date-meta">
                        <span class="date-main">${formatTanggal(item.publishedAt)}</span>
                        <span class="date-sub">${formatJam(item.publishedAt)}</span>
                    </div>
                </td>
                <td>
                    <div class="date-meta">
                        <span class="date-main">${formatTanggal(item.updatedAt)}</span>
                        <span class="date-sub">${formatJam(item.updatedAt)}</span>
                    </div>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn" data-action="lihat" data-tooltip="Lihat">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        <button class="action-btn" data-action="edit" data-tooltip="Edit">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="action-btn ${isPublished ? 'archive' : 'publish'}" data-action="${isPublished ? 'unpublish' : 'publish'}" data-tooltip="${isPublished ? 'Unpublish' : 'Publish'}">
                            ${isPublished
                                ? '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M17 2.1l4 4-4 4"></path><path d="M3 12.2v-2a4 4 0 0 1 4-4h12.8"></path><path d="M7 21.9l-4-4 4-4"></path><path d="M21 11.8v2a4 4 0 0 1-4 4H4.2"></path></svg>'
                                : '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 2 11 13"></path><path d="M22 2 15 22 11 13 2 9 22 2z"></path></svg>'}
                        </button>
                        <button class="action-btn delete" data-action="hapus" data-tooltip="Hapus">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');

        renderPagination(totalItems, totalPages);
        attachRowEvents();
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Batasi teks deskripsi/isi pengumuman agar tidak terlalu panjang di tabel.
    // Selalu diakhiri "..." jika teks aslinya melebihi batas karakter.
    function truncateText(str, maxLength = 70) {
        if (!str) return '';
        const clean = str.trim();
        if (clean.length <= maxLength) return clean;
        return clean.slice(0, maxLength).trim() + '...';
    }

    /* ==========================================================================
       9. PAGINATION CONTROLS
       ========================================================================== */
    function renderPagination(totalItems, totalPages) {
        const startShown = totalItems === 0 ? 0 : (state.page - 1) * state.perPage + 1;
        const endShown = Math.min(state.page * state.perPage, totalItems);
        paginationInfo.textContent = `Menampilkan ${startShown}–${endShown} dari ${totalItems} pengumuman`;

        let html = '';
        html += `<button class="pg-btn" data-pg="prev" ${state.page === 1 ? 'disabled' : ''}>
            <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>
            Previous
        </button>`;

        const maxButtons = 5;
        let startPage = Math.max(1, state.page - Math.floor(maxButtons / 2));
        let endPage = Math.min(totalPages, startPage + maxButtons - 1);
        startPage = Math.max(1, endPage - maxButtons + 1);

        for (let p = startPage; p <= endPage; p++) {
            html += `<button class="pg-btn ${p === state.page ? 'active' : ''}" data-pg="${p}">${p}</button>`;
        }

        html += `<button class="pg-btn" data-pg="next" ${state.page === totalPages ? 'disabled' : ''}>
            Next
            <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>`;

        paginationControls.innerHTML = html;

        paginationControls.querySelectorAll('.pg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-pg');
                if (target === 'prev') state.page = Math.max(1, state.page - 1);
                else if (target === 'next') state.page = Math.min(totalPages, state.page + 1);
                else state.page = parseInt(target, 10);
                render();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
    }

    /* ==========================================================================
       10. TOOLTIP (dibuat via JS, posisi fixed agar tidak terpotong scroll tabel)
       ========================================================================== */
    let tooltipEl = document.getElementById('pgmTooltip');
    if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'pgmTooltip';
        tooltipEl.className = 'pgm-tooltip';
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

    /* ==========================================================================
       11. TOAST NOTIFIKASI (dummy)
       ========================================================================== */
    let toastEl = document.getElementById('pgmToast');
    if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'pgmToast';
        toastEl.className = 'pgm-toast';
        toastEl.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg><span id="pgmToastText"></span>';
        document.body.appendChild(toastEl);
    }
    let toastTimer = null;
    function showToast(message) {
        document.getElementById('pgmToastText').textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    /* ==========================================================================
       12. INTERAKSI BARIS TABEL (klik baris => buka Edit, ikon aksi independen)
       Seluruh aksi (Lihat, Edit, Publish/Unpublish, Hapus) hanya berlaku untuk
       pengumuman milik currentSensei — karena allData sudah difilter per Sensei,
       tidak ada jalur bagi aksi ini untuk menyentuh data di luar akun ini.
       ========================================================================== */
    function attachRowEvents() {
        tableBody.querySelectorAll('tr').forEach(row => {
            const id = row.getAttribute('data-id');
            const item = allData.find(d => d.id === id);

            row.addEventListener('click', () => openEditor(item));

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
                    const action = btn.getAttribute('data-action');
                    handleRowAction(action, item);
                });
            });
        });
    }

    function handleRowAction(action, item) {
        switch (action) {
            case 'lihat':
                showToast('Membuka pratinjau: ' + item.judul + ' (simulasi)');
                break;
            case 'edit':
                openEditor(item);
                break;
            case 'publish':
                item.status = 'dipublikasikan';
                item.updatedAt = new Date().toISOString();
                showToast('Pengumuman "' + item.judul + '" dipublikasikan (simulasi). Siap disinkronkan ke Firestore.');
                render();
                break;
            case 'unpublish':
                item.status = 'draft';
                item.updatedAt = new Date().toISOString();
                showToast('Pengumuman "' + item.judul + '" dikembalikan ke Draft (simulasi).');
                render();
                break;
            case 'hapus':
                allData = allData.filter(d => d.id !== item.id);
                showToast('Pengumuman "' + item.judul + '" dihapus (simulasi).');
                render();
                break;
        }
    }

    /* ==========================================================================
       13. MODAL EDITOR PENGUMUMAN (Tambah / Edit) + Preview Live
       ========================================================================== */
    const modalOverlay = document.getElementById('pgmModalOverlay');
    const modalTitle = document.getElementById('pgmModalTitle');
    const modalClose = document.getElementById('pgmModalClose');
    const btnCancel = document.getElementById('pgmBtnCancel');
    const btnSaveDraft = document.getElementById('pgmBtnSaveDraft');
    const btnPublish = document.getElementById('pgmBtnPublish');

    const inputJudul = document.getElementById('pgmInputJudul');
    const inputIsi = document.getElementById('pgmInputIsi');
    const inputTarget = document.getElementById('pgmInputTarget');
    const statusGroup = document.getElementById('pgmStatusGroup');
    const scheduleField = document.getElementById('pgmScheduleField');
    const inputTanggal = document.getElementById('pgmInputTanggal');

    const previewTitle = document.getElementById('pgmPreviewTitle');
    const previewBody = document.getElementById('pgmPreviewBody');
    const previewMeta = document.getElementById('pgmPreviewMeta');

    let editingItem = null;

    function openEditor(item) {
        editingItem = item || null;
        modalTitle.textContent = item ? 'Edit Pengumuman' : 'Buat Pengumuman';

        inputJudul.value = item ? item.judul : '';
        inputIsi.value = item ? item.isi : '';
        inputTarget.value = item ? item.target : 'semua_ujian_saya';

        const statusValue = item ? item.status : 'draft';
        const radios = statusGroup.querySelectorAll('input[name="pgmStatus"]');
        radios.forEach(r => { r.checked = (r.value === statusValue) || (statusValue === 'dipublikasikan' && r.value === 'dipublikasikan') || (statusValue === 'arsip' && r.value === 'draft' && !item); });
        // Default aman: jika status item arsip, editor tampil sebagai draft (arsip bukan opsi input langsung)
        if (item && item.status === 'arsip') {
            radios.forEach(r => { r.checked = r.value === 'draft'; });
        }
        if (!item) {
            radios.forEach(r => { r.checked = r.value === 'draft'; });
        }
        updateRadioStyles();
        toggleScheduleField();

        if (item && item.status === 'dijadwalkan') {
            inputTanggal.value = toDatetimeLocal(item.publishedAt);
        } else {
            inputTanggal.value = toDatetimeLocal(new Date().toISOString());
        }

        updatePreview();
        modalOverlay.classList.add('show');
    }

    function closeEditor() {
        modalOverlay.classList.remove('show');
        editingItem = null;
    }

    function toDatetimeLocal(iso) {
        const d = new Date(iso);
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function updateRadioStyles() {
        statusGroup.querySelectorAll('.radio-option').forEach(opt => {
            const input = opt.querySelector('input');
            opt.classList.toggle('selected', input.checked);
        });
    }

    function toggleScheduleField() {
        const checked = statusGroup.querySelector('input[name="pgmStatus"]:checked');
        const isJadwal = checked && checked.value === 'dijadwalkan';
        scheduleField.classList.toggle('show', !!isJadwal);
    }

    statusGroup.querySelectorAll('input[name="pgmStatus"]').forEach(radio => {
        radio.addEventListener('change', () => {
            updateRadioStyles();
            toggleScheduleField();
        });
    });

    function updatePreview() {
        previewTitle.textContent = inputJudul.value.trim() || 'Judul pengumuman akan tampil di sini';
        previewBody.textContent = inputIsi.value.trim() || 'Isi pengumuman akan tampil di sini saat Anda mengetik pada form di sebelah kiri.';

        const checked = statusGroup.querySelector('input[name="pgmStatus"]:checked');
        const statusVal = checked ? checked.value : 'draft';
        if (statusVal === 'dijadwalkan' && inputTanggal.value) {
            const d = new Date(inputTanggal.value);
            previewMeta.textContent = 'Akan tampil otomatis pada ' + d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) + ' ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        } else {
            previewMeta.textContent = 'Ditampilkan sebelum peserta memulai ujian';
        }
    }

    [inputJudul, inputIsi, inputTanggal].forEach(el => el.addEventListener('input', updatePreview));
    inputTarget.addEventListener('change', updatePreview);

    modalClose.addEventListener('click', closeEditor);
    btnCancel.addEventListener('click', closeEditor);
    modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeEditor(); });

    function saveAnnouncement(forcedStatus) {
        const judul = inputJudul.value.trim();
        if (!judul) {
            showToast('Judul pengumuman wajib diisi.');
            inputJudul.focus();
            return;
        }

        const checked = statusGroup.querySelector('input[name="pgmStatus"]:checked');
        let status = forcedStatus || (checked ? checked.value : 'draft');
        const nowIso = new Date().toISOString();
        const publishedAt = (status === 'dijadwalkan' && inputTanggal.value)
            ? new Date(inputTanggal.value).toISOString()
            : nowIso;

        if (editingItem) {
            editingItem.judul = judul;
            editingItem.isi = inputIsi.value.trim();
            editingItem.target = inputTarget.value;
            editingItem.status = status;
            editingItem.publishedAt = publishedAt;
            editingItem.updatedAt = nowIso;
            showToast('Perubahan pada "' + judul + '" disimpan (simulasi). Siap disinkronkan ke Firestore.');
        } else {
            const newItem = {
                id: 'PGM-S-' + String(allData.length + 1).padStart(3, '0'),
                judul,
                isi: inputIsi.value.trim(),
                target: inputTarget.value,
                status,
                publishedAt,
                updatedAt: nowIso,
                createdBy: currentSensei
            };
            allData.unshift(newItem);
            showToast('Pengumuman "' + judul + '" berhasil dibuat (simulasi).');
        }

        closeEditor();
        state.page = 1;
        render();
    }

    btnSaveDraft.addEventListener('click', () => saveAnnouncement('draft'));
    btnPublish.addEventListener('click', () => {
        const checked = statusGroup.querySelector('input[name="pgmStatus"]:checked');
        const chosen = checked ? checked.value : 'dipublikasikan';
        saveAnnouncement(chosen === 'draft' ? 'dipublikasikan' : chosen);
    });

    btnBuatPengumuman.addEventListener('click', () => openEditor(null));

    /* ==========================================================================
       14. EMPTY STATE ACTION
       ========================================================================== */
    emptyAction.addEventListener('click', () => {
        const isFiltering = state.keyword !== '' || state.status !== 'all';
        if (isFiltering && allData.length > 0) {
            state.keyword = '';
            state.status = 'all';
            searchInput.value = '';
            filterStatus.value = 'all';
            state.page = 1;
            render();
        } else {
            openEditor(null);
        }
    });

    /* ==========================================================================
       15. EVENT: Search, Filter, Sort
       ========================================================================== */
    searchInput.addEventListener('input', () => {
        state.keyword = searchInput.value.trim().toLowerCase();
        state.page = 1;
        render();
    });
    filterStatus.addEventListener('change', () => {
        state.status = filterStatus.value;
        state.page = 1;
        render();
    });
    sortBy.addEventListener('change', () => {
        state.sort = sortBy.value;
        state.page = 1;
        render();
    });

    /* ==========================================================================
       16. INIT: Skeleton Loading -> Render Data
       ========================================================================== */
    showLoading();
    setTimeout(() => {
        hideLoading();
        render();
    }, 700);

});