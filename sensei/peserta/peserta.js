// --- 1. Base Layout Scripts (Copied from Context) ---
        document.addEventListener('DOMContentLoaded', () => {

            // Sidebar Toggle
            const sidebar = document.getElementById('sidebar');
            const mainWrapper = document.getElementById('mainWrapper');
            const sidebarToggle = document.getElementById('sidebarToggle');
            if(sidebarToggle && sidebar && mainWrapper) {
                sidebarToggle.addEventListener('click', () => {
                    sidebar.classList.toggle('collapsed');
                    mainWrapper.classList.toggle('expanded');
                });
            }

            // Digital Clock
            const clockElement = document.querySelector('#liveClock span');
            const hourProgress = document.getElementById('hourProgress');
            const radius = 9; const circumference = 2 * Math.PI * radius;
            if (hourProgress) {
                hourProgress.style.strokeDasharray = circumference;
                hourProgress.style.strokeDashoffset = circumference;
            }
            const updateClock = () => {
                const now = new Date();
                if(clockElement) clockElement.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
                if (hourProgress) {
                    const elapsedSeconds = ((now.getHours() % 12) * 3600) + (now.getMinutes() * 60) + now.getSeconds();
                    hourProgress.style.strokeDashoffset = circumference - ((elapsedSeconds / 43200) * circumference);
                }
            };
            setInterval(updateClock, 1000); updateClock();

            // Profile Dropdown
            const profileToggle = document.getElementById('profileToggle');
            const profileDropdown = document.getElementById('profileDropdown');
            if(profileToggle && profileDropdown) {
                profileToggle.addEventListener('click', (e) => { e.stopPropagation(); profileDropdown.classList.toggle('show'); });
                document.addEventListener('click', (e) => { if (!profileDropdown.contains(e.target) && !profileToggle.contains(e.target)) profileDropdown.classList.remove('show'); });
            }
        });

        // --- 2. Peserta Logic ---
        
        // Dummy Data Generation
        const classes = ['N5', 'N4', 'SSW Jidousha Seibi', 'SSW Pengolahan Makanan'];
        const statuses = ['aktif', 'nonaktif'];
        const firstNames = ['Budi', 'Siti', 'Agus', 'Ayu', 'Rudi', 'Dewi', 'Joko', 'Nina', 'Hendra', 'Maya', 'Eko', 'Rina'];
        const lastNames = ['Santoso', 'Rahayu', 'Wijaya', 'Lestari', 'Setiawan', 'Sari', 'Nugroho', 'Wahyuni', 'Kusuma', 'Putri'];
        
        let allPeserta = [];
        const generateDummyData = () => {
            const data = [];
            for(let i = 1; i <= 45; i++) {
                const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
                const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
                const nama = `${fName} ${lName}`;
                // Random date within last 6 months
                const date = new Date();
                date.setDate(date.getDate() - Math.floor(Math.random() * 180));
                
                // Menghapus field nomorPeserta pada data
                data.push({
                    id: `USR-${1000+i}`,
                    nama: nama,
                    kelas: classes[Math.floor(Math.random() * classes.length)],
                    username: `${fName.toLowerCase()}${i}`,
                    status: Math.random() > 0.15 ? 'aktif' : 'nonaktif', // 85% active
                    createdAt: date.toISOString()
                });
            }
            return data;
        };

        // State
        let currentData = [];
        let filteredData = [];
        let currentPage = 1;
        const itemsPerPage = 10;
        let isLoading = true;

        // DOM Elements
        const tBody = document.getElementById('tableBody');
        const skeletonLoader = document.getElementById('skeletonLoader');
        const emptyState = document.getElementById('emptyState');
        const emptyTitle = document.getElementById('emptyTitle');
        const emptyDesc = document.getElementById('emptyDesc');
        const emptyBtn = document.getElementById('emptyBtn');
        const searchInput = document.getElementById('searchInput');
        const filterKelas = document.getElementById('filterKelas');
        const filterStatus = document.getElementById('filterStatus');
        const sortData = document.getElementById('sortData');
        const paginationInfo = document.getElementById('paginationInfo');
        const paginationControls = document.getElementById('paginationControls');

        // Setup Skeleton Structure
        const setupSkeleton = () => {
            const skelBody = skeletonLoader.querySelector('tbody');
            skelBody.innerHTML = '';
            for(let i=0; i<5; i++) {
                // Skeleton disesuaikan
                skelBody.innerHTML += `
                    <tr class="skeleton-row">
                        <td><div class="skeleton-box" style="width: 150px;"></div></td>
                        <td><div class="skeleton-box" style="width: 100px;"></div></td>
                        <td><div class="skeleton-box" style="width: 90px;"></div></td>
                        <td><div class="skeleton-box" style="width: 60px; border-radius: 20px;"></div></td>
                        <td><div class="skeleton-box" style="width: 110px;"></div></td>
                        <td><div class="skeleton-box" style="width: 80px; float: right;"></div></td>
                    </tr>
                `;
            }
        };

        // Format Date
        const formatDate = (isoString) => {
            const options = { year: 'numeric', month: 'short', day: 'numeric' };
            return new Date(isoString).toLocaleDateString('id-ID', options);
        };

        // Render Table Data
        const renderTable = () => {
            if(isLoading) {
                skeletonLoader.style.display = 'table';
                emptyState.style.display = 'none';
                tBody.style.display = 'none';
                return;
            }

            skeletonLoader.style.display = 'none';
            tBody.style.display = '';

            const start = (currentPage - 1) * itemsPerPage;
            const end = start + itemsPerPage;
            const paginatedData = filteredData.slice(start, end);

            tBody.innerHTML = '';

            if(filteredData.length === 0) {
                tBody.style.display = 'none';
                emptyState.style.display = 'flex';
                const hasSearchOrFilter = searchInput.value || filterKelas.value !== 'all' || filterStatus.value !== 'all';
                if(hasSearchOrFilter) {
                    emptyTitle.textContent = 'Peserta tidak ditemukan';
                    emptyDesc.textContent = 'Tidak ada data yang cocok dengan kriteria pencarian dan filter Anda.';
                    emptyBtn.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg> <span style="margin-left:8px;">Reset Filter</span>';
                    emptyBtn.onclick = () => {
                        searchInput.value = ''; filterKelas.value = 'all'; filterStatus.value = 'all'; applyFilters();
                    };
                } else {
                    emptyTitle.textContent = 'Belum ada peserta';
                    emptyDesc.textContent = 'Tambahkan peserta pertama atau impor data dari Excel.';
                    emptyBtn.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span style="margin-left:8px;">Tambah Peserta</span>';
                    emptyBtn.onclick = () => openTambahModal();
                }
                return;
            }

            emptyState.style.display = 'none';

            paginatedData.forEach(p => {
                const tr = document.createElement('tr');
                tr.style.cursor = 'pointer';
                tr.onclick = (e) => {
                    // Prevent row click if clicking on action buttons
                    if(!e.target.closest('.action-group')) {
                        openDetailModal(p.id);
                    }
                };

                const statusBadge = p.status === 'aktif' 
                    ? '<span class="badge badge-success">Aktif</span>' 
                    : '<span class="badge badge-warning">Nonaktif</span>';

                // Elemen nomorPeserta dihapus dari baris tabel ini
                tr.innerHTML = `
                    <td>
                        <div class="user-meta">
                            <span class="user-name">${p.nama}</span>
                        </div>
                    </td>
                    <td>${p.kelas}</td>
                    <td class="text-mono">${p.username}</td>
                    <td>${statusBadge}</td>
                    <td>${formatDate(p.createdAt)}</td>
                    <td>
                        <div class="action-group">
                            <button class="btn-icon" data-tooltip="Lihat Detail" onclick="openDetailModal('${p.id}')">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                            <button class="btn-icon reset" data-tooltip="Reset Password" onclick="openResetModal('${p.id}')">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
                            </button>
                            <button class="btn-icon toggle-status ${p.status === 'nonaktif' ? 'is-nonaktif' : ''}" data-tooltip="${p.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}" onclick="openToggleModal('${p.id}')">
                                ${p.status === 'aktif'
                                    ? `<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="7" ry="7"></rect><circle cx="16" cy="12" r="3" fill="currentColor" stroke="none"></circle></svg>`
                                    : `<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="7" ry="7"></rect><circle cx="8" cy="12" r="3" fill="currentColor" stroke="none"></circle></svg>`
                                }
                            </button>
                            <button class="btn-icon delete" data-tooltip="Hapus" onclick="openHapusModal('${p.id}')">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                    </td>
                `;
                tBody.appendChild(tr);
            });
            
            reinitTooltips();
        };

        // Render Pagination
        const renderPagination = () => {
            const totalItems = filteredData.length;
            const totalPages = Math.ceil(totalItems / itemsPerPage);
            
            if (totalItems === 0) {
                paginationInfo.textContent = 'Menampilkan 0 dari 0 peserta';
                paginationControls.innerHTML = '';
                return;
            }

            const start = ((currentPage - 1) * itemsPerPage) + 1;
            const end = Math.min(currentPage * itemsPerPage, totalItems);
            
            paginationInfo.textContent = `Menampilkan ${start}–${end} dari ${totalItems} peserta`;

            let controlsHtml = `
                <button class="btn-page" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
                    <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg> Prev
                </button>
            `;

            // Simple logic for max 5 page buttons
            let startPage = Math.max(1, currentPage - 2);
            let endPage = Math.min(totalPages, startPage + 4);
            if(endPage - startPage < 4) { startPage = Math.max(1, endPage - 4); }

            for (let i = startPage; i <= endPage; i++) {
                controlsHtml += `<button class="btn-page ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
            }

            controlsHtml += `
                <button class="btn-page" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
                    Next <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
            `;
            
            paginationControls.innerHTML = controlsHtml;
        };

        const changePage = (page) => {
            currentPage = page;
            renderTable();
            renderPagination();
        };

        const applyFilters = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const kelas = filterKelas.value;
            const status = filterStatus.value;
            const sortBy = sortData.value;

            // Filter (Pencarian nomor peserta dihapus, hanya nama)
            filteredData = allPeserta.filter(p => {
                const matchSearch = p.nama.toLowerCase().includes(searchTerm);
                const matchKelas = kelas === 'all' || p.kelas === kelas;
                const matchStatus = status === 'all' || p.status === status;
                return matchSearch && matchKelas && matchStatus;
            });

            // Sort
            filteredData.sort((a, b) => {
                if (sortBy === 'az') return a.nama.localeCompare(b.nama);
                if (sortBy === 'za') return b.nama.localeCompare(a.nama);
                
                const dateA = new Date(a.createdAt).getTime();
                const dateB = new Date(b.createdAt).getTime();
                if (sortBy === 'terbaru') return dateB - dateA;
                if (sortBy === 'terlama') return dateA - dateB;
                return 0;
            });

            currentPage = 1;
            renderTable();
            renderPagination();
        };

        // Event Listeners for Filters
        searchInput.addEventListener('input', applyFilters);
        filterKelas.addEventListener('change', applyFilters);
        filterStatus.addEventListener('change', applyFilters);
        sortData.addEventListener('change', applyFilters);

        // Tooltip System
        let tooltipEl = document.getElementById('appTooltip');
        if (!tooltipEl) {
            tooltipEl = document.createElement('div');
            tooltipEl.id = 'appTooltip';
            tooltipEl.className = 'app-tooltip';
            document.body.appendChild(tooltipEl);
        }
        const showTooltip = (el) => {
            const text = el.getAttribute('data-tooltip');
            if (!text) return;
            tooltipEl.textContent = text;
            const rect = el.getBoundingClientRect();
            tooltipEl.style.left = (rect.left + rect.width / 2) + 'px';
            tooltipEl.style.top = rect.top + 'px';
            requestAnimationFrame(() => tooltipEl.classList.add('show'));
        };
        const hideTooltip = () => tooltipEl.classList.remove('show');
        const reinitTooltips = () => {
            document.querySelectorAll('[data-tooltip]').forEach(el => {
                // Remove old listeners to prevent duplicates
                el.replaceWith(el.cloneNode(true));
            });
            document.querySelectorAll('[data-tooltip]').forEach(el => {
                el.addEventListener('mouseenter', () => showTooltip(el));
                el.addEventListener('mouseleave', hideTooltip);
                el.addEventListener('click', hideTooltip); // Hide on click
            });
        };

        // Custom Toast / Alert substitute
        const toastEl = document.getElementById('appToast');
        const toastText = document.getElementById('appToastText');
        let toastTimer;
        const simulateAction = (msg) => {
            console.log(`Action Triggered: ${msg}`);
            toastText.textContent = msg;
            toastEl.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toastEl.classList.remove('show');
            }, 3000);
        };

        // --- Detail Peserta Modal ---
        const modalDetail       = document.getElementById('modalDetailPeserta');
        const modalDetailClose  = document.getElementById('modalDetailClose');
        const modalDetailCancel = document.getElementById('modalDetailCancel');

        const openDetailModal = (id) => {
            const peserta = allPeserta.find(p => p.id === id);
            if (!peserta) return;

            document.getElementById('detailNama').textContent      = peserta.nama;
            document.getElementById('detailUsername').textContent  = peserta.username;
            document.getElementById('detailKelas').textContent     = peserta.kelas;
            document.getElementById('detailId').textContent        = peserta.id;
            document.getElementById('detailCreatedAt').textContent = formatDate(peserta.createdAt);

            const statusEl = document.getElementById('detailStatus');
            if (peserta.status === 'aktif') {
                statusEl.innerHTML = '<span class="badge badge-success">Aktif</span>';
            } else {
                statusEl.innerHTML = '<span class="badge badge-warning">Nonaktif</span>';
            }

            modalDetail.classList.add('show');
        };
        window.openDetailModal = openDetailModal;

        const closeDetailModal = () => {
            modalDetail.classList.remove('show');
        };

        modalDetailClose.addEventListener('click', closeDetailModal);
        modalDetailCancel.addEventListener('click', closeDetailModal);
        modalDetail.addEventListener('click', (e) => {
            if (e.target === modalDetail) closeDetailModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalDetail.classList.contains('show')) closeDetailModal();
        });

        // --- Toggle Status Modal ---
        const modalOverlay   = document.getElementById('modalToggleStatus');
        const modalIcon      = document.getElementById('modalToggleIcon');
        const modalTitle     = document.getElementById('modalToggleTitle');
        const modalDesc      = document.getElementById('modalToggleDesc');
        const modalNama      = document.getElementById('modalToggleNama');
        const modalCancel    = document.getElementById('modalToggleCancel');
        const modalConfirm   = document.getElementById('modalToggleConfirm');

        let pendingToggleId  = null;

        const openToggleModal = (id) => {
            const peserta = allPeserta.find(p => p.id === id);
            if (!peserta) return;

            pendingToggleId = id;
            const isAktif   = peserta.status === 'aktif';

            // Isi konten modal sesuai arah toggle
            modalNama.textContent = peserta.nama;

            if (isAktif) {
                modalIcon.className  = 'modal-icon icon-warning';
                modalIcon.innerHTML  = `<svg class="icon icon-lg" viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="7" ry="7"></rect><circle cx="8" cy="12" r="3" fill="currentColor" stroke="none"></circle></svg>`;
                modalTitle.textContent = 'Nonaktifkan Peserta?';
                modalDesc.innerHTML  = `Peserta <strong>${peserta.nama}</strong> tidak akan dapat login dan menggunakan sistem. Data peserta tetap tersimpan dan dapat diaktifkan kembali kapan saja.`;
                modalConfirm.textContent = 'Nonaktifkan';
                modalConfirm.className   = 'btn-modal-confirm confirm-nonaktif';
            } else {
                modalIcon.className  = 'modal-icon icon-success';
                modalIcon.innerHTML  = `<svg class="icon icon-lg" viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="7" ry="7"></rect><circle cx="16" cy="12" r="3" fill="currentColor" stroke="none"></circle></svg>`;
                modalTitle.textContent = 'Aktifkan Peserta?';
                modalDesc.innerHTML  = `Peserta <strong>${peserta.nama}</strong> akan dapat login dan menggunakan sistem kembali.`;
                modalConfirm.textContent = 'Aktifkan';
                modalConfirm.className   = 'btn-modal-confirm confirm-aktif';
            }

            modalOverlay.classList.add('show');
        };

        // Jadikan global agar bisa dipanggil dari onclick di innerHTML
        window.openToggleModal = openToggleModal;

        const closeToggleModal = () => {
            modalOverlay.classList.remove('show');
            pendingToggleId = null;
        };

        const confirmToggleStatus = () => {
            if (!pendingToggleId) return;

            const peserta = allPeserta.find(p => p.id === pendingToggleId);
            if (!peserta) return;

            const statusLama = peserta.status;
            peserta.status   = statusLama === 'aktif' ? 'nonaktif' : 'aktif';

            closeToggleModal();
            applyFilters(); // Re-render tabel dengan data terbaru

            const pesanToast = peserta.status === 'aktif'
                ? `${peserta.nama} berhasil diaktifkan.`
                : `${peserta.nama} berhasil dinonaktifkan.`;
            simulateAction(pesanToast);
        };

        // Event listener modal
        modalCancel.addEventListener('click', closeToggleModal);
        modalConfirm.addEventListener('click', confirmToggleStatus);
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closeToggleModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay.classList.contains('show')) closeToggleModal();
        });

        // --- Reset Password Modal ---
        const modalResetOverlay        = document.getElementById('modalResetPassword');
        const modalResetNama           = document.getElementById('modalResetNama');
        const modalResetUsername       = document.getElementById('modalResetUsername');
        const modalResetClose          = document.getElementById('modalResetClose');
        const modalResetCancel         = document.getElementById('modalResetCancel');
        const modalResetConfirm        = document.getElementById('modalResetConfirm');
        const inputResetPassword       = document.getElementById('inputResetPassword');
        const inputResetPasswordConfirm = document.getElementById('inputResetPasswordConfirm');
        const errorResetPassword       = document.getElementById('errorResetPassword');
        const errorResetPasswordConfirm = document.getElementById('errorResetPasswordConfirm');

        let pendingResetId = null;

        // Toggle show/hide untuk input Reset Password
        const btnToggleResetPassword = document.getElementById('btnToggleResetPassword');
        const iconShowResetPass      = document.getElementById('iconShowResetPass');
        const iconHideResetPass      = document.getElementById('iconHideResetPass');
        if (btnToggleResetPassword) {
            btnToggleResetPassword.addEventListener('click', () => {
                const isPassword = inputResetPassword.type === 'password';
                inputResetPassword.type = isPassword ? 'text' : 'password';
                iconShowResetPass.style.display = isPassword ? 'none' : '';
                iconHideResetPass.style.display = isPassword ? '' : 'none';
            });
        }

        const btnToggleResetConfirm = document.getElementById('btnToggleResetConfirm');
        const iconShowResetConfirm  = document.getElementById('iconShowResetConfirm');
        const iconHideResetConfirm  = document.getElementById('iconHideResetConfirm');
        if (btnToggleResetConfirm) {
            btnToggleResetConfirm.addEventListener('click', () => {
                const isPassword = inputResetPasswordConfirm.type === 'password';
                inputResetPasswordConfirm.type = isPassword ? 'text' : 'password';
                iconShowResetConfirm.style.display = isPassword ? 'none' : '';
                iconHideResetConfirm.style.display = isPassword ? '' : 'none';
            });
        }

        const openResetModal = (id) => {
            const peserta = allPeserta.find(p => p.id === id);
            if (!peserta) return;
            pendingResetId = id;
            modalResetNama.textContent     = peserta.nama;
            modalResetUsername.textContent = peserta.username;
            inputResetPassword.value        = '';
            inputResetPasswordConfirm.value = '';
            errorResetPassword.textContent       = '';
            errorResetPasswordConfirm.textContent = '';
            inputResetPassword.classList.remove('input-error');
            inputResetPasswordConfirm.classList.remove('input-error');
            // Reset visibility ke password (tersembunyi)
            inputResetPassword.type = 'password';
            iconShowResetPass.style.display = '';
            iconHideResetPass.style.display = 'none';
            inputResetPasswordConfirm.type = 'password';
            iconShowResetConfirm.style.display = '';
            iconHideResetConfirm.style.display = 'none';
            modalResetOverlay.classList.add('show');
            setTimeout(() => inputResetPassword.focus(), 100);
        };

        const closeResetModal = () => {
            modalResetOverlay.classList.remove('show');
            pendingResetId = null;
        };

        const confirmResetPassword = () => {
            if (!pendingResetId) return;

            const pw  = inputResetPassword.value.trim();
            const pw2 = inputResetPasswordConfirm.value.trim();
            let valid = true;

            errorResetPassword.textContent = '';
            errorResetPasswordConfirm.textContent = '';
            inputResetPassword.classList.remove('input-error');
            inputResetPasswordConfirm.classList.remove('input-error');

            if (!pw) {
                errorResetPassword.textContent = 'Password baru wajib diisi.';
                inputResetPassword.classList.add('input-error');
                valid = false;
            } else if (pw.length < 6) {
                errorResetPassword.textContent = 'Password minimal 6 karakter.';
                inputResetPassword.classList.add('input-error');
                valid = false;
            }

            if (!pw2) {
                errorResetPasswordConfirm.textContent = 'Konfirmasi password wajib diisi.';
                inputResetPasswordConfirm.classList.add('input-error');
                valid = false;
            } else if (pw && pw !== pw2) {
                errorResetPasswordConfirm.textContent = 'Password tidak cocok.';
                inputResetPasswordConfirm.classList.add('input-error');
                valid = false;
            }

            if (!valid) return;

            const peserta = allPeserta.find(p => p.id === pendingResetId);
            if (!peserta) return;

            peserta.password = pw;

            closeResetModal();
            simulateAction(`Password ${peserta.nama} berhasil direset.`);
        };

        modalResetClose.addEventListener('click', closeResetModal);
        modalResetCancel.addEventListener('click', closeResetModal);
        modalResetConfirm.addEventListener('click', confirmResetPassword);
        modalResetOverlay.addEventListener('click', (e) => {
            if (e.target === modalResetOverlay) closeResetModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalResetOverlay.classList.contains('show')) closeResetModal();
        });

        window.openResetModal = openResetModal;

        // --- Hapus Peserta Modal ---
        const modalHapus         = document.getElementById('modalHapusPeserta');
        const modalHapusNama     = document.getElementById('modalHapusNama');
        const modalHapusUsername = document.getElementById('modalHapusUsername');
        const modalHapusCancel   = document.getElementById('modalHapusCancel');
        const modalHapusConfirm  = document.getElementById('modalHapusConfirm');

        let pendingHapusId = null;

        const openHapusModal = (id) => {
            const peserta = allPeserta.find(p => p.id === id);
            if (!peserta) return;
            pendingHapusId = id;
            modalHapusNama.textContent     = peserta.nama;
            modalHapusUsername.textContent = peserta.username;
            modalHapus.classList.add('show');
        };
        window.openHapusModal = openHapusModal;

        const closeHapusModal = () => {
            modalHapus.classList.remove('show');
            pendingHapusId = null;
        };

        const confirmHapus = () => {
            if (!pendingHapusId) return;
            const peserta = allPeserta.find(p => p.id === pendingHapusId);
            if (!peserta) return;
            const nama = peserta.nama;
            allPeserta = allPeserta.filter(p => p.id !== pendingHapusId);
            closeHapusModal();
            applyFilters();
            simulateAction(`Peserta ${nama} berhasil dihapus.`);
        };

        modalHapusCancel.addEventListener('click', closeHapusModal);
        modalHapusConfirm.addEventListener('click', confirmHapus);
        modalHapus.addEventListener('click', (e) => { if (e.target === modalHapus) closeHapusModal(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalHapus.classList.contains('show')) closeHapusModal();
        });

        // --- Tambah Peserta Modal ---
        const modalTambah       = document.getElementById('modalTambahPeserta');
        const modalTambahClose  = document.getElementById('modalTambahClose');
        const modalTambahCancel = document.getElementById('modalTambahCancel');
        const modalTambahSubmit = document.getElementById('modalTambahSubmit');

        const fieldNama          = document.getElementById('inputNama');
        const fieldUsername      = document.getElementById('inputUsername');
        const fieldKelas         = document.getElementById('inputKelas');
        const groupKelasCustom   = document.getElementById('groupKelasCustom');
        const fieldKelasCustom   = document.getElementById('inputKelasCustom');
        const fieldStatus        = document.getElementById('inputStatus');
        const fieldPassword      = document.getElementById('inputPassword');
        const fieldKonfirm       = document.getElementById('inputKonfirmPassword');

        const errNama       = document.getElementById('errorNama');
        const errUsername   = document.getElementById('errorUsername');
        const errKelas      = document.getElementById('errorKelas');
        const errKelasCustom = document.getElementById('errorKelasCustom');
        const errStatus     = document.getElementById('errorStatus');
        const errPassword   = document.getElementById('errorPassword');
        const errKonfirm    = document.getElementById('errorKonfirmPassword');

        const setError = (field, errEl, msg) => {
            errEl.textContent = msg;
            if (msg) field.classList.add('input-error');
            else field.classList.remove('input-error');
        };

        const clearFormErrors = () => {
            [fieldNama, fieldUsername, fieldKelas, fieldKelasCustom, fieldStatus, fieldPassword, fieldKonfirm].forEach(f => f.classList.remove('input-error'));
            [errNama, errUsername, errKelas, errKelasCustom, errStatus, errPassword, errKonfirm].forEach(e => e.textContent = '');
        };

        // Tampilkan/sembunyikan input "Kelas Baru" saat opsi custom dipilih
        const toggleKelasCustom = () => {
            if (fieldKelas.value === '__custom__') {
                groupKelasCustom.style.display = '';
                setTimeout(() => fieldKelasCustom.focus(), 80);
            } else {
                groupKelasCustom.style.display = 'none';
                fieldKelasCustom.value = '';
                setError(fieldKelasCustom, errKelasCustom, '');
            }
        };
        fieldKelas.addEventListener('change', toggleKelasCustom);

        // Tambahkan kelas baru ke daftar opsi (modal tambah & filter) agar bisa dipakai lagi
        const addKelasOption = (namaKelas) => {
            const alreadyInSelect = Array.from(fieldKelas.options).some(o => o.value.toLowerCase() === namaKelas.toLowerCase());
            if (!alreadyInSelect) {
                const opt = document.createElement('option');
                opt.value = namaKelas;
                opt.textContent = namaKelas;
                fieldKelas.insertBefore(opt, fieldKelas.querySelector('option[value="__custom__"]'));
            }
            const alreadyInFilter = Array.from(filterKelas.options).some(o => o.value.toLowerCase() === namaKelas.toLowerCase());
            if (!alreadyInFilter) {
                const opt2 = document.createElement('option');
                opt2.value = namaKelas;
                opt2.textContent = namaKelas;
                filterKelas.appendChild(opt2);
            }
        };

        const resetForm = () => {
            fieldNama.value = '';
            fieldUsername.value = '';
            fieldKelas.value = '';
            fieldKelasCustom.value = '';
            groupKelasCustom.style.display = 'none';
            fieldStatus.value = 'aktif';
            fieldPassword.value = '';
            fieldKonfirm.value = '';
            clearFormErrors();
        };

        const openTambahModal = () => {
            resetForm();
            modalTambah.classList.add('show');
            setTimeout(() => fieldNama.focus(), 120);
        };
        window.openTambahModal = openTambahModal;

        const closeTambahModal = () => {
            modalTambah.classList.remove('show');
        };

        const validateTambahForm = () => {
            let valid = true;
            clearFormErrors();

            const nama     = fieldNama.value.trim();
            const username = fieldUsername.value.trim();
            const kelas    = fieldKelas.value;
            const status   = fieldStatus.value;
            const password = fieldPassword.value;
            const konfirm  = fieldKonfirm.value;

            if (!nama) { setError(fieldNama, errNama, 'Nama lengkap wajib diisi.'); valid = false; }
            else if (nama.length < 3) { setError(fieldNama, errNama, 'Nama minimal 3 karakter.'); valid = false; }

            if (!username) { setError(fieldUsername, errUsername, 'Username wajib diisi.'); valid = false; }
            else if (username.length < 3) { setError(fieldUsername, errUsername, 'Username minimal 3 karakter.'); valid = false; }
            else if (!/^[a-zA-Z0-9_]+$/.test(username)) { setError(fieldUsername, errUsername, 'Hanya huruf, angka, dan underscore.'); valid = false; }
            else if (allPeserta.some(p => p.username.toLowerCase() === username.toLowerCase())) {
                setError(fieldUsername, errUsername, 'Username sudah digunakan.'); valid = false;
            }

            if (!kelas) { setError(fieldKelas, errKelas, 'Pilih kelas terlebih dahulu.'); valid = false; }
            else if (kelas === '__custom__') {
                const kelasBaru = fieldKelasCustom.value.trim();
                if (!kelasBaru) { setError(fieldKelasCustom, errKelasCustom, 'Nama kelas baru wajib diisi.'); valid = false; }
                else if (kelasBaru.length < 2) { setError(fieldKelasCustom, errKelasCustom, 'Nama kelas minimal 2 karakter.'); valid = false; }
            }
            if (!status) { setError(fieldStatus, errStatus, 'Pilih status terlebih dahulu.'); valid = false; }

            if (!password) { setError(fieldPassword, errPassword, 'Password wajib diisi.'); valid = false; }
            else if (password.length < 6) { setError(fieldPassword, errPassword, 'Password minimal 6 karakter.'); valid = false; }

            if (!konfirm) { setError(fieldKonfirm, errKonfirm, 'Konfirmasi password wajib diisi.'); valid = false; }
            else if (konfirm !== password) { setError(fieldKonfirm, errKonfirm, 'Password tidak cocok.'); valid = false; }

            return valid;
        };

        const submitTambahPeserta = () => {
            if (!validateTambahForm()) return;

            const nama     = fieldNama.value.trim();
            const username = fieldUsername.value.trim();
            let kelas      = fieldKelas.value;
            const status   = fieldStatus.value;

            if (kelas === '__custom__') {
                kelas = fieldKelasCustom.value.trim();
                addKelasOption(kelas);
            }

            const newId = `USR-${Date.now()}`;
            const pesertaBaru = {
                id: newId,
                nama: nama,
                kelas: kelas,
                username: username,
                status: status,
                createdAt: new Date().toISOString()
            };

            allPeserta.unshift(pesertaBaru);
            closeTambahModal();
            applyFilters();
            simulateAction(`Peserta "${nama}" berhasil ditambahkan.`);
        };

        // Wiring modal Tambah Peserta
        modalTambahClose.addEventListener('click', closeTambahModal);
        modalTambahCancel.addEventListener('click', closeTambahModal);
        modalTambahSubmit.addEventListener('click', submitTambahPeserta);
        modalTambah.addEventListener('click', (e) => { if (e.target === modalTambah) closeTambahModal(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalTambah.classList.contains('show')) closeTambahModal();
        });

        // Toggle visibility password
        const setupPasswordToggle = (btnId, inputEl, iconShow, iconHide) => {
            const btn = document.getElementById(btnId);
            if (!btn) return;
            btn.addEventListener('click', () => {
                const isText = inputEl.type === 'text';
                inputEl.type = isText ? 'password' : 'text';
                document.getElementById(iconShow).style.display = isText ? '' : 'none';
                document.getElementById(iconHide).style.display = isText ? 'none' : '';
            });
        };
        setupPasswordToggle('btnTogglePassword', fieldPassword, 'iconShowPass', 'iconHidePass');
        setupPasswordToggle('btnToggleKonfirm', fieldKonfirm, 'iconShowKonfirm', 'iconHideKonfirm');

        // Initialize App
        const init = () => {
            setupSkeleton();
            renderTable(); // Show skeleton immediately
            
            // Simulate network fetch
            setTimeout(() => {
                allPeserta = generateDummyData();
                isLoading = false;
                applyFilters(); // Applies default sort 'terbaru' and renders data
            }, 1200); // 1.2s loading simulation
        };

        init();

        // ===== IMPORT EXCEL LOGIC =====

        const VALID_KELAS = ['N5', 'N4', 'SSW Jidousha Seibi', 'SSW Pengolahan Makanan'];

        // State import
        let importParsedData = [];

        // DOM Import
        const modalImport        = document.getElementById('modalImportExcel');
        const modalImportClose   = document.getElementById('modalImportClose');
        const modalImportCancel  = document.getElementById('modalImportCancel');
        const modalImportSubmit  = document.getElementById('modalImportSubmit');
        const importDropzone     = document.getElementById('importDropzone');
        const importFileInput    = document.getElementById('importFileInput');
        const importFileInfo     = document.getElementById('importFileInfo');
        const importFileName     = document.getElementById('importFileName');
        const importFileRemove   = document.getElementById('importFileRemove');
        const importErrorBox     = document.getElementById('importErrorBox');
        const importErrorText    = document.getElementById('importErrorText');
        const importPreviewWrap  = document.getElementById('importPreviewWrap');
        const importPreviewCount = document.getElementById('importPreviewCount');
        const importPreviewBody  = document.getElementById('importPreviewBody');

        const showImportError = (msg) => {
            importErrorBox.style.display = 'flex';
            importErrorText.innerHTML = msg;
            importPreviewWrap.style.display = 'none';
            modalImportSubmit.disabled = true;
            importParsedData = [];
        };

        const clearImportState = () => {
            importErrorBox.style.display  = 'none';
            importPreviewWrap.style.display = 'none';
            importFileInfo.style.display  = 'none';
            importDropzone.style.display  = 'block';
            importFileInput.value         = '';
            importParsedData              = [];
            modalImportSubmit.disabled    = true;
        };

        const openImportModal = () => {
            clearImportState();
            modalImport.classList.add('show');
        };
        window.openImportModal = openImportModal;

        const closeImportModal = () => {
            modalImport.classList.remove('show');
            clearImportState();
        };

        // Normalize header: lowercase, trim, remove spaces/underscores
        const normalizeHeader = (h) => String(h).toLowerCase().trim().replace(/[\s_]+/g, '');

        const processExcelFile = (file) => {
            // Validate file type
            const validTypes = [
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'application/vnd.ms-excel'
            ];
            const validExt = /\.(xlsx|xls)$/i.test(file.name);
            if (!validExt) {
                showImportError('File tidak valid. Harap pilih file <strong>.xlsx</strong> atau <strong>.xls</strong>.');
                return;
            }

            // Validate file size (5 MB)
            if (file.size > 5 * 1024 * 1024) {
                showImportError('Ukuran file terlalu besar. Maksimal <strong>5 MB</strong>.');
                return;
            }

            // Show file info
            importDropzone.style.display = 'none';
            importFileInfo.style.display = 'flex';
            importFileName.textContent   = file.name;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data  = new Uint8Array(e.target.result);
                    const wb    = XLSX.read(data, { type: 'array' });
                    const ws    = wb.Sheets[wb.SheetNames[0]];
                    const rows  = XLSX.utils.sheet_to_json(ws, { defval: '' });

                    if (rows.length === 0) {
                        showImportError('File Excel kosong atau tidak memiliki data.');
                        return;
                    }

                    // Normalize headers
                    const rawHeaders  = Object.keys(rows[0]);
                    const headerMap   = {}; // normalized -> original
                    rawHeaders.forEach(h => { headerMap[normalizeHeader(h)] = h; });

                    // Required columns
                    const reqCols = ['nama', 'username', 'kelas'];
                    const missing = reqCols.filter(c => !(c in headerMap));
                    if (missing.length > 0) {
                        showImportError(`Kolom wajib tidak ditemukan: <strong>${missing.join(', ')}</strong>.<br>
                            Pastikan file memiliki header: <strong>nama</strong>, <strong>username</strong>, <strong>kelas</strong>.`);
                        return;
                    }

                    // Parse & validate rows
                    const errors       = [];
                    const validRows    = [];
                    const usedUsernames = new Set(allPeserta.map(p => p.username.toLowerCase()));
                    const importUsernames = new Set();

                    rows.forEach((row, idx) => {
                        const rowNum  = idx + 2; // Excel row (1=header)
                        const nama     = String(row[headerMap['nama']] || '').trim();
                        const username = String(row[headerMap['username']] || '').trim();
                        const kelas    = String(row[headerMap['kelas']] || '').trim();
                        const statusRaw = headerMap['status'] ? String(row[headerMap['status']] || '').trim().toLowerCase() : '';
                        const status   = (statusRaw === 'nonaktif') ? 'nonaktif' : 'aktif';

                        const rowErrors = [];

                        if (!nama || nama.length < 2)
                            rowErrors.push('Nama tidak valid (min. 2 karakter)');

                        if (!username || username.length < 3)
                            rowErrors.push('Username tidak valid (min. 3 karakter)');
                        else if (!/^[a-zA-Z0-9_]+$/.test(username))
                            rowErrors.push('Username hanya boleh huruf, angka, underscore');
                        else if (usedUsernames.has(username.toLowerCase()))
                            rowErrors.push(`Username "${username}" sudah terdaftar`);
                        else if (importUsernames.has(username.toLowerCase()))
                            rowErrors.push(`Username "${username}" duplikat dalam file`);

                        if (!VALID_KELAS.includes(kelas))
                            rowErrors.push(`Kelas "${kelas}" tidak valid`);

                        if (rowErrors.length > 0) {
                            errors.push(`Baris ${rowNum}: ${rowErrors.join('; ')}`);
                        } else {
                            importUsernames.add(username.toLowerCase());
                            validRows.push({
                                id:        `USR-${Date.now()}-${idx}`,
                                nama,
                                username,
                                kelas,
                                status,
                                createdAt: new Date().toISOString()
                            });
                        }
                    });

                    if (validRows.length === 0) {
                        const errList = errors.slice(0, 5).map(e => `<li>${e}</li>`).join('');
                        const more    = errors.length > 5 ? `<li>...dan ${errors.length - 5} kesalahan lainnya.</li>` : '';
                        showImportError(`Tidak ada data valid yang dapat diimport.<br><ul style="margin:8px 0 0 16px;padding:0;">${errList}${more}</ul>`);
                        return;
                    }

                    // Show errors as warning (partial import allowed)
                    if (errors.length > 0) {
                        const errList = errors.slice(0, 3).map(e => `<li>${e}</li>`).join('');
                        const more    = errors.length > 3 ? `<li>...dan ${errors.length - 3} baris lainnya dilewati.</li>` : '';
                        importErrorBox.style.display = 'flex';
                        importErrorText.innerHTML    = `${errors.length} baris dilewati karena tidak valid:<ul style="margin:8px 0 0 16px;padding:0;">${errList}${more}</ul>`;
                    } else {
                        importErrorBox.style.display = 'none';
                    }

                    // Render preview
                    importParsedData = validRows;
                    importPreviewCount.textContent = `${validRows.length} data siap diimport`;
                    importPreviewBody.innerHTML = validRows.map((p, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${p.nama}</td>
                            <td class="text-mono">${p.username}</td>
                            <td>${p.kelas}</td>
                            <td><span class="import-row-badge ${p.status}">${p.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</span></td>
                        </tr>
                    `).join('');
                    importPreviewWrap.style.display = 'block';
                    modalImportSubmit.disabled       = false;

                } catch (err) {
                    showImportError('Gagal membaca file Excel. Pastikan file tidak rusak dan formatnya benar.');
                    console.error(err);
                }
            };
            reader.onerror = () => {
                showImportError('Terjadi kesalahan saat membaca file. Coba lagi.');
            };
            reader.readAsArrayBuffer(file);
        };

        // Dropzone click → open file picker
        importDropzone.addEventListener('click', () => importFileInput.click());

        // File picker change
        importFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) processExcelFile(file);
        });

        // Drag & drop
        importDropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            importDropzone.classList.add('dragover');
        });
        importDropzone.addEventListener('dragleave', () => {
            importDropzone.classList.remove('dragover');
        });
        importDropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            importDropzone.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file) processExcelFile(file);
        });

        // Remove selected file
        importFileRemove.addEventListener('click', () => {
            clearImportState();
        });

        // Submit import
        modalImportSubmit.addEventListener('click', () => {
            if (importParsedData.length === 0) return;

            const count = importParsedData.length;
            // Prepend to allPeserta (newest first)
            allPeserta = [...importParsedData, ...allPeserta];
            closeImportModal();
            applyFilters();
            simulateAction(`${count} peserta berhasil diimport dari Excel.`);
        });

        // Close triggers
        modalImportClose.addEventListener('click', closeImportModal);
        modalImportCancel.addEventListener('click', closeImportModal);
        modalImport.addEventListener('click', (e) => { if (e.target === modalImport) closeImportModal(); });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalImport.classList.contains('show')) closeImportModal();
        });