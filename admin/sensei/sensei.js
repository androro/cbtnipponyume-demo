// Core Layout & Theme Logic
        document.addEventListener('DOMContentLoaded', () => {

            // Sidebar toggle
            const sidebar = document.getElementById('sidebar');
            const mainWrapper = document.getElementById('mainWrapper');
            const sidebarToggle = document.getElementById('sidebarToggle');
            if(sidebarToggle) {
                sidebarToggle.addEventListener('click', () => {
                    sidebar.classList.toggle('collapsed');
                    mainWrapper.classList.toggle('expanded');
                });
            }

            // Profile Dropdown
            const profileToggle = document.getElementById('profileToggle');
            const profileDropdown = document.getElementById('profileDropdown');
            if(profileToggle) {
                profileToggle.addEventListener('click', (e) => {
                    e.stopPropagation();
                    profileDropdown.classList.toggle('show');
                });
            }
            document.addEventListener('click', (e) => {
                if (profileDropdown && profileDropdown.classList.contains('show') && !profileDropdown.contains(e.target) && !profileToggle.contains(e.target)) {
                    profileDropdown.classList.remove('show');
                }
            });

            // Live Clock
            const clockElement = document.querySelector('#liveClock span');
            const hourProgress = document.getElementById('hourProgress');
            const circumference = 2 * Math.PI * 9;
            if(hourProgress) {
                hourProgress.style.strokeDasharray = circumference;
                hourProgress.style.strokeDashoffset = circumference;
            }
            setInterval(() => {
                const now = new Date();
                if(clockElement) clockElement.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
                if(hourProgress) {
                    const elapsed = ((now.getHours() % 12) * 3600) + (now.getMinutes() * 60) + now.getSeconds();
                    hourProgress.style.strokeDashoffset = circumference - ((elapsed / 43200) * circumference);
                }
            }, 1000);
        });

        // Tooltip System
        const tooltipEl = document.getElementById('tooltipRoot');
        const showTooltip = (el, text) => {
            tooltipEl.textContent = text;
            const rect = el.getBoundingClientRect();
            tooltipEl.style.left = `${rect.left + rect.width / 2}px`;
            tooltipEl.style.top = `${rect.top}px`;
            tooltipEl.classList.add('show');
        };
        const hideTooltip = () => tooltipEl.classList.remove('show');

        // Toast System
        const toastEl = document.getElementById('toastRoot');
        const toastMsg = document.getElementById('toastMsg');
        let toastTimeout;
        const showToast = (message, type = 'info') => {
            toastMsg.textContent = message;
            toastEl.className = `toast show ${type}`;
            if(type === 'error') toastEl.querySelector('svg').innerHTML = '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>';
            else if(type === 'success') toastEl.querySelector('svg').innerHTML = '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>';
            else toastEl.querySelector('svg').innerHTML = '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>';
            
            clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 3000);
        };

        // Data Dummy Sensei
        const generateDummyData = () => {
            const roles = ['Administrator', 'Sensei'];
            const statuses = ['Aktif', 'Nonaktif'];
            const data = [];
            const names = ['Sato Tanaka', 'Yuki Takahashi', 'Kenji Watanabe', 'Sakura Ito', 'Hiroshi Nakamura', 'Aiko Kobayashi', 'Takeshi Kato', 'Yumi Yoshida', 'Ryu Yamada', 'Emi Sasaki', 'Daiki Yamaguchi', 'Mai Matsumoto', 'Kenta Inoue', 'Naoko Kimura', 'Ren Hayashi', 'Hina Saito', 'Sota Shimizu'];
            
            for(let i=0; i<15; i++) {
                const name = names[i];
                const date = new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
                data.push({
                    id: `SENS-${1000 + i}`,
                    nama: name,
                    username: `@${name.toLowerCase().replace(/\s+/g, '')}`,
                    role: i === 0 || i === 4 ? roles[0] : roles[1], // First and 5th are Admins
                    status: i % 7 === 0 && i !== 0 ? statuses[1] : statuses[0], // Make some inactive
                    createdAt: date.toISOString(),
                    lastLogin: new Date(date.getTime() + Math.random() * 10000000000).toISOString()
                });
            }
            return data;
        };

        let rawData = generateDummyData();
        let filteredData = [];
        let state = {
            page: 1,
            limit: 10,
            search: '',
            role: 'all',
            status: 'all',
            sort: 'newest'
        };

        const tableBody = document.getElementById('tableBody');
        const emptyState = document.getElementById('emptyState');
        const paginationWrapper = document.getElementById('paginationWrapper');

        const formatDate = (isoString) => {
            const date = new Date(isoString);
            return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        };

        const renderSkeleton = () => {
            tableBody.innerHTML = '';
            for(let i=0; i<5; i++) {
                tableBody.innerHTML += `
                    <tr>
                        <td>
                            <div class="skeleton skeleton-text" style="width: 150px;"></div>
                        </td>
                        <td><div class="skeleton skeleton-badge"></div></td>
                        <td><div class="skeleton skeleton-text" style="width: 100px;"></div></td>
                        <td><div class="skeleton skeleton-badge"></div></td>
                        <td><div class="skeleton skeleton-text" style="width: 100px;"></div></td>
                        <td>
                            <div class="skeleton skeleton-action"></div>
                            <div class="skeleton skeleton-action"></div>
                            <div class="skeleton skeleton-action"></div>
                        </td>
                    </tr>
                `;
            }
        };

        const processData = () => {
            // Filter
            filteredData = rawData.filter(item => {
                const matchSearch = item.nama.toLowerCase().includes(state.search) || item.username.toLowerCase().includes(state.search);
                const matchRole = state.role === 'all' || item.role === state.role;
                const matchStatus = state.status === 'all' || item.status === state.status;
                return matchSearch && matchRole && matchStatus;
            });

            // Sort
            filteredData.sort((a, b) => {
                switch(state.sort) {
                    case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
                    case 'oldest': return new Date(a.createdAt) - new Date(b.createdAt);
                    case 'name_asc': return a.nama.localeCompare(b.nama);
                    case 'name_desc': return b.nama.localeCompare(a.nama);
                    default: return 0;
                }
            });
        };

        const renderTable = () => {
            const startIndex = (state.page - 1) * state.limit;
            const endIndex = startIndex + state.limit;
            const paginatedData = filteredData.slice(startIndex, endIndex);

            tableBody.innerHTML = '';

            if (filteredData.length === 0) {
                tableBody.parentElement.parentElement.style.display = 'none';
                emptyState.style.display = 'flex';
                paginationWrapper.style.display = 'none';
                return;
            }

            tableBody.parentElement.parentElement.style.display = 'block';
            emptyState.style.display = 'none';
            paginationWrapper.style.display = 'flex';

            paginatedData.forEach(item => {
                const initial = item.nama.charAt(0);
                const roleClass = item.role === 'Administrator' ? 'admin' : '';
                const roleBadge = item.role === 'Administrator' ? 'badge-admin' : 'badge-sensei';
                const statusBadge = item.status === 'Aktif' ? 'badge-aktif' : 'badge-nonaktif';

                const tr = document.createElement('tr');
                tr.style.cursor = 'pointer';
                tr.onclick = (e) => {
                    if (e.target.closest('[data-action]')) return;
                    openDetailModal(item);
                };

                tr.innerHTML = `
                    <td><span class="user-name">${item.nama}</span></td>
                    <td><span class="badge ${roleBadge}">${item.role}</span></td>
                    <td><span class="meta-text" style="font-family: monospace;">${item.username.replace(/^@/, '')}</span></td>
                    <td><span class="badge ${statusBadge}">${item.status}</span></td>
                    <td><span class="meta-text">${formatDate(item.createdAt)}</span></td>
                    <td>
                        <div class="action-group">
                            <button class="btn-icon" data-tooltip="Lihat Detail" data-action="detail" data-id="${item.id}">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                            <button class="btn-icon reset" data-tooltip="Reset Password" data-action="reset" data-id="${item.id}">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
                            </button>
                            <button class="btn-icon toggle-status ${item.status === 'Nonaktif' ? 'is-nonaktif' : ''}" data-tooltip="${item.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}" data-action="toggle" data-id="${item.id}">
                                ${item.status === 'Aktif'
                                    ? `<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="7" ry="7"></rect><circle cx="16" cy="12" r="3" fill="currentColor" stroke="none"></circle></svg>`
                                    : `<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="1" y="5" width="22" height="14" rx="7" ry="7"></rect><circle cx="8" cy="12" r="3" fill="currentColor" stroke="none"></circle></svg>`
                                }
                            </button>
                            <button class="btn-icon delete" data-tooltip="Hapus" data-action="hapus" data-id="${item.id}">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(tr);
            });

            // Attach Tooltips to new dynamic elements
            document.querySelectorAll('#tableBody [data-tooltip]').forEach(el => {
                el.addEventListener('mouseenter', () => showTooltip(el, el.getAttribute('data-tooltip')));
                el.addEventListener('mouseleave', hideTooltip);
                el.addEventListener('click', hideTooltip);
            });

            renderPagination();
        };

        const renderPagination = () => {
            const totalItems = filteredData.length;
            const totalPages = Math.ceil(totalItems / state.limit);
            const start = totalItems === 0 ? 0 : ((state.page - 1) * state.limit) + 1;
            const end = Math.min(state.page * state.limit, totalItems);
            
            document.getElementById('pageInfo').textContent = `Menampilkan ${start}–${end} dari ${totalItems} akun`;
            
            const controls = document.getElementById('pageControls');
            controls.innerHTML = '';

            // Prev Button
            const prevBtn = document.createElement('button');
            prevBtn.className = 'page-btn';
            prevBtn.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>';
            prevBtn.disabled = state.page === 1;
            prevBtn.onclick = () => { state.page--; executeUpdate(); };
            controls.appendChild(prevBtn);

            // Page Numbers (Simplified for demo)
            for(let i = 1; i <= totalPages; i++) {
                if(totalPages > 5 && i > 2 && i < totalPages - 1 && i !== state.page) {
                    if(i === 3 && state.page > 4) {
                        const dots = document.createElement('span'); dots.textContent = '...'; dots.style.color = 'var(--text-muted)'; controls.appendChild(dots);
                    }
                    continue; // Skip middle pages for brevity if many pages
                }

                const pageBtn = document.createElement('button');
                pageBtn.className = `page-btn ${i === state.page ? 'active' : ''}`;
                pageBtn.textContent = i;
                pageBtn.onclick = () => { state.page = i; executeUpdate(); };
                controls.appendChild(pageBtn);
            }

            // Next Button
            const nextBtn = document.createElement('button');
            nextBtn.className = 'page-btn';
            nextBtn.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>';
            nextBtn.disabled = state.page === totalPages || totalPages === 0;
            nextBtn.onclick = () => { state.page++; executeUpdate(); };
            controls.appendChild(nextBtn);
        };

        const executeUpdate = () => {
            hideTooltip();
            renderSkeleton();
            processData();
            // Simulate network delay for skeleton effect
            setTimeout(() => {
                renderTable();
            }, 400); // 400ms delay
        };

        // Event Listeners for Filters
        document.getElementById('searchInput').addEventListener('input', (e) => {
            state.search = e.target.value.toLowerCase();
            state.page = 1;
            executeUpdate();
        });

        document.getElementById('filterRole').addEventListener('change', (e) => {
            state.role = e.target.value;
            state.page = 1;
            executeUpdate();
        });

        document.getElementById('filterStatus').addEventListener('change', (e) => {
            state.status = e.target.value;
            state.page = 1;
            executeUpdate();
        });

        document.getElementById('sortData').addEventListener('change', (e) => {
            state.sort = e.target.value;
            state.page = 1;
            executeUpdate();
        });

        // Initial Load
        executeUpdate();

        // ── Modal Tambah Sensei ──────────────────────────────────────────
        const modalOverlay  = document.getElementById('modalTambahSensei');
        const btnTambah     = document.getElementById('btnTambahSensei');
        const btnBatal      = document.getElementById('btnBatal');
        const btnSimpan     = document.getElementById('btnSimpan');
        const modalCloseBtn = document.getElementById('modalClose');

        const openModal = () => {
            // Reset form
            ['inputNama','inputUsername','inputPassword','inputKonfirmasi'].forEach(id => {
                document.getElementById(id).value = '';
                document.getElementById(id).classList.remove('error');
            });
            document.getElementById('inputRole').value = '';
            document.getElementById('inputStatus').value = 'Aktif';
            ['errNama','errUsername','errRole','errPassword','errKonfirmasi'].forEach(id => {
                document.getElementById(id).textContent = '';
            });
            modalOverlay.classList.add('show');
        };

        const closeModal = () => modalOverlay.classList.remove('show');

        btnTambah.addEventListener('click', openModal);
        btnBatal.addEventListener('click', closeModal);
        modalCloseBtn.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

        // Toggle password visibility
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', () => {
                const input = document.getElementById(btn.dataset.target);
                input.type = input.type === 'password' ? 'text' : 'password';
            });
        });

        // Validate & Submit
        btnSimpan.addEventListener('click', () => {
            const nama       = document.getElementById('inputNama').value.trim();
            const username   = document.getElementById('inputUsername').value.trim();
            const role       = document.getElementById('inputRole').value;
            const status     = document.getElementById('inputStatus').value;
            const password   = document.getElementById('inputPassword').value;
            const konfirmasi = document.getElementById('inputKonfirmasi').value;

            let valid = true;

            const setError = (inputId, errId, msg) => {
                const el = document.getElementById(inputId);
                const err = document.getElementById(errId);
                if (msg) {
                    el.classList.add('error');
                    err.textContent = msg;
                    valid = false;
                } else {
                    el.classList.remove('error');
                    err.textContent = '';
                }
            };

            setError('inputNama', 'errNama', nama ? '' : 'Nama lengkap wajib diisi.');
            setError('inputUsername', 'errUsername', username ? '' : 'Username wajib diisi.');

            // Role: select element, handle separately
            const roleEl  = document.getElementById('inputRole');
            const errRole = document.getElementById('errRole');
            if (!role) {
                roleEl.classList.add('error');
                errRole.textContent = 'Role wajib dipilih.';
                valid = false;
            } else {
                roleEl.classList.remove('error');
                errRole.textContent = '';
            }

            if (!password) {
                setError('inputPassword', 'errPassword', 'Password wajib diisi.');
            } else if (password.length < 6) {
                setError('inputPassword', 'errPassword', 'Password minimal 6 karakter.');
            } else {
                setError('inputPassword', 'errPassword', '');
            }

            if (!konfirmasi) {
                setError('inputKonfirmasi', 'errKonfirmasi', 'Konfirmasi password wajib diisi.');
            } else if (konfirmasi !== password) {
                setError('inputKonfirmasi', 'errKonfirmasi', 'Password tidak cocok.');
            } else {
                setError('inputKonfirmasi', 'errKonfirmasi', '');
            }

            if (!valid) return;

            // Add to rawData
            const newId = `SENS-${1000 + rawData.length}`;
            rawData.unshift({
                id: newId,
                nama: nama,
                username: `@${username}`,
                role: role,
                status: status,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            });

            closeModal();
            state.page = 1;
            state.sort = 'newest';
            document.getElementById('sortData').value = 'newest';
            executeUpdate();
            showToast(`Sensei "${nama}" berhasil ditambahkan.`, 'success');
        });

        // ── Modal Detail Sensei ──────────────────────────────────────────
        const modalDetail       = document.getElementById('modalDetailSensei');
        const modalDetailClose  = document.getElementById('modalDetailClose');
        const btnDetailTutup    = document.getElementById('btnDetailTutup');

        const openDetailModal = (item) => {
            document.getElementById('detailNama').textContent      = item.nama;
            document.getElementById('detailUsername').textContent  = item.username.replace(/^@/, '');
            document.getElementById('detailRole').textContent      = item.role;
            document.getElementById('detailId').textContent        = item.id;
            document.getElementById('detailCreatedAt').textContent = formatDate(item.createdAt);

            // Badge status
            const statusEl = document.getElementById('detailStatus');
            const isAktif  = item.status === 'Aktif';
            statusEl.innerHTML = `<span class="detail-badge ${isAktif ? 'detail-badge-aktif' : 'detail-badge-nonaktif'}">${item.status}</span>`;

            modalDetail.classList.add('show');
        };

        const closeDetailModal = () => modalDetail.classList.remove('show');

        modalDetailClose.addEventListener('click', closeDetailModal);
        btnDetailTutup.addEventListener('click', closeDetailModal);
        modalDetail.addEventListener('click', (e) => { if (e.target === modalDetail) closeDetailModal(); });

        // ── Event Delegation: semua tombol aksi di tableBody ────────────
        tableBody.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            e.stopPropagation();
            const id   = btn.dataset.id;
            const item = rawData.find(d => d.id === id);
            if (!item) return;

            switch (btn.dataset.action) {
                case 'detail': openDetailModal(item);       break;
                case 'reset':  openResetModal(item);        break;
                case 'toggle': openToggleModal(item);       break;
                case 'hapus':  openHapusModal(item);        break;
            }
        });

        // ── Modal Reset Password ─────────────────────────────────────────
        const modalReset         = document.getElementById('modalResetPassword');
        const modalResetClose    = document.getElementById('modalResetClose');
        const btnResetBatal      = document.getElementById('btnResetBatal');
        const btnResetKonfirmasi = document.getElementById('btnResetKonfirmasi');
        const resetInputPassword   = document.getElementById('resetInputPassword');
        const resetInputKonfirmasi = document.getElementById('resetInputKonfirmasi');
        const resetErrPassword     = document.getElementById('resetErrPassword');
        const resetErrKonfirmasi   = document.getElementById('resetErrKonfirmasi');
        let resetTarget = null;

        const openResetModal = (item) => {
            resetTarget = item;
            document.getElementById('resetNamaSensei').textContent   = item.nama;
            document.getElementById('resetUsernameSensei').textContent = item.username.replace(/^@/, '');
            // Bersihkan field & error
            resetInputPassword.value   = '';
            resetInputKonfirmasi.value = '';
            resetInputPassword.type    = 'password';
            resetInputKonfirmasi.type  = 'password';
            resetInputPassword.classList.remove('error');
            resetInputKonfirmasi.classList.remove('error');
            resetErrPassword.textContent   = '';
            resetErrKonfirmasi.textContent = '';
            modalReset.classList.add('show');
            setTimeout(() => resetInputPassword.focus(), 50);
        };
        const closeResetModal = () => { modalReset.classList.remove('show'); resetTarget = null; };

        // Toggle show/hide password di modal reset
        modalReset.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', () => {
                const input = document.getElementById(btn.dataset.target);
                input.type = input.type === 'password' ? 'text' : 'password';
            });
        });

        modalResetClose.addEventListener('click', closeResetModal);
        btnResetBatal.addEventListener('click', closeResetModal);
        modalReset.addEventListener('click', (e) => { if (e.target === modalReset) closeResetModal(); });

        btnResetKonfirmasi.addEventListener('click', () => {
            const pw  = resetInputPassword.value;
            const cfm = resetInputKonfirmasi.value;
            let valid = true;

            // Validasi password baru
            if (!pw) {
                resetInputPassword.classList.add('error');
                resetErrPassword.textContent = 'Password baru wajib diisi.';
                valid = false;
            } else if (pw.length < 6) {
                resetInputPassword.classList.add('error');
                resetErrPassword.textContent = 'Password minimal 6 karakter.';
                valid = false;
            } else {
                resetInputPassword.classList.remove('error');
                resetErrPassword.textContent = '';
            }

            // Validasi konfirmasi
            if (!cfm) {
                resetInputKonfirmasi.classList.add('error');
                resetErrKonfirmasi.textContent = 'Konfirmasi password wajib diisi.';
                valid = false;
            } else if (cfm !== pw) {
                resetInputKonfirmasi.classList.add('error');
                resetErrKonfirmasi.textContent = 'Password tidak cocok.';
                valid = false;
            } else {
                resetInputKonfirmasi.classList.remove('error');
                resetErrKonfirmasi.textContent = '';
            }

            if (!valid) return;

            // Simpan ke data dummy
            if (resetTarget) {
                resetTarget.password = pw;
                showToast(`Password ${resetTarget.nama} berhasil direset.`, 'success');
            }
            closeResetModal();
        });

        // ── Modal Toggle Status ──────────────────────────────────────────
        const modalToggle      = document.getElementById('modalToggleStatus');
        const modalToggleClose = document.getElementById('modalToggleClose');
        const btnToggleBatal   = document.getElementById('btnToggleBatal');
        const btnToggleKonfirmasi = document.getElementById('btnToggleKonfirmasi');
        let toggleTarget = null;

        const openToggleModal = (item) => {
            toggleTarget = item;
            const isAktif     = item.status === 'Aktif';
            const iconWrapper = document.getElementById('toggleIconWrapper');
            const circle      = document.getElementById('toggleIconCircle');
            const confirmBtn  = document.getElementById('btnToggleKonfirmasi');

            if (isAktif) {
                // Mode nonaktifkan
                iconWrapper.classList.remove('is-aktifkan');
                confirmBtn.classList.remove('is-aktifkan');
                circle.setAttribute('cx', '8');
                document.getElementById('toggleStatusTitle').textContent = 'Nonaktifkan Sensei?';
                document.getElementById('toggleStatusDesc').innerHTML =
                    `Sensei <strong style="color:#fff;">${item.nama}</strong> tidak akan dapat login dan menggunakan sistem. Data sensei tetap tersimpan dan dapat diaktifkan kembali kapan saja.`;
                document.getElementById('btnToggleLabel').textContent = 'Nonaktifkan';
            } else {
                // Mode aktifkan
                iconWrapper.classList.add('is-aktifkan');
                confirmBtn.classList.add('is-aktifkan');
                circle.setAttribute('cx', '16');
                document.getElementById('toggleStatusTitle').textContent = 'Aktifkan Sensei?';
                document.getElementById('toggleStatusDesc').innerHTML =
                    `Sensei <strong style="color:#fff;">${item.nama}</strong> akan dapat login dan menggunakan sistem kembali.`;
                document.getElementById('btnToggleLabel').textContent = 'Aktifkan';
            }

            modalToggle.classList.add('show');
        };
        const closeToggleModal = () => { modalToggle.classList.remove('show'); toggleTarget = null; };

        modalToggleClose.addEventListener('click', closeToggleModal);
        btnToggleBatal.addEventListener('click', closeToggleModal);
        modalToggle.addEventListener('click', (e) => { if (e.target === modalToggle) closeToggleModal(); });
        btnToggleKonfirmasi.addEventListener('click', () => {
            if (toggleTarget) {
                const isAktif = toggleTarget.status === 'Aktif';
                toggleTarget.status = isAktif ? 'Nonaktif' : 'Aktif';
                showToast(`Status ${toggleTarget.nama} diubah menjadi ${toggleTarget.status}.`, 'warning');
                closeToggleModal();
                executeUpdate();
            }
        });

        // ── Modal Hapus Sensei ───────────────────────────────────────────
        const modalHapus      = document.getElementById('modalHapusSensei');
        const modalHapusClose = document.getElementById('modalHapusClose');
        const btnHapusBatal   = document.getElementById('btnHapusBatal');
        const btnHapusKonfirmasi = document.getElementById('btnHapusKonfirmasi');
        let hapusTarget = null;

        const openHapusModal = (item) => {
            hapusTarget = item;
            document.getElementById('toggleHapusDesc').innerHTML =
                `Sensei <strong style="color:#fff;">${item.nama}</strong> (${item.username.replace(/^@/, '')}) akan dihapus secara permanen dan tidak dapat dikembalikan.`;
            modalHapus.classList.add('show');
        };
        const closeHapusModal = () => { modalHapus.classList.remove('show'); hapusTarget = null; };

        modalHapusClose.addEventListener('click', closeHapusModal);
        btnHapusBatal.addEventListener('click', closeHapusModal);
        modalHapus.addEventListener('click', (e) => { if (e.target === modalHapus) closeHapusModal(); });
        btnHapusKonfirmasi.addEventListener('click', () => {
            if (hapusTarget) {
                const nama = hapusTarget.nama;
                rawData = rawData.filter(d => d.id !== hapusTarget.id);
                showToast(`Akun ${nama} berhasil dihapus.`, 'error');
                closeHapusModal();
                state.page = 1;
                executeUpdate();
            }
        });
        // ── Tutup modal aktif saat tekan Escape ──────────────────────────
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (modalHapus.classList.contains('show'))        { closeHapusModal();  return; }
            if (modalToggle.classList.contains('show'))       { closeToggleModal(); return; }
            if (modalReset.classList.contains('show'))        { closeResetModal();  return; }
            if (modalDetail.classList.contains('show'))       { closeDetailModal(); return; }
            if (modalOverlay.classList.contains('show'))      { closeModal();       return; }
        });