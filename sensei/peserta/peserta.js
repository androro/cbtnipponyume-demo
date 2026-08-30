// --- 1. Base Layout Scripts ---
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

        // --- 2. Peserta Logic (Sensei Scope) ---
        
        // Dummy Data Generation - Only Sensei's students
        const classes = ['N4 Reguler', 'N4 Intensif', 'SSW Caregiver', 'SSW Makanan'];
        const firstNames = ['Budi', 'Siti', 'Agus', 'Ayu', 'Rudi', 'Dewi', 'Joko', 'Nina', 'Hendra', 'Maya', 'Eko', 'Rina'];
        const lastNames = ['Santoso', 'Rahayu', 'Wijaya', 'Lestari', 'Setiawan', 'Sari', 'Nugroho', 'Wahyuni', 'Kusuma', 'Putri'];
        
        let allPeserta = [];
        const generateDummyData = () => {
            const data = [];
            // Generate fewer students for a Sensei compared to an Admin to reflect scope
            for(let i = 1; i <= 28; i++) {
                const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
                const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
                const nama = `${fName} ${lName}`;
                
                const date = new Date();
                date.setDate(date.getDate() - Math.floor(Math.random() * 60));
                
                data.push({
                    id: `USR-${1000+i}`,
                    nama: nama,
                    kelas: classes[Math.floor(Math.random() * classes.length)],
                    username: `${fName.toLowerCase()}${i}`,
                    status: Math.random() > 0.15 ? 'aktif' : 'nonaktif', // 85% aktif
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
        const resetFilterBtn = document.getElementById('resetFilterBtn');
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
                skelBody.innerHTML += `
                    <tr class="skeleton-row">
                        <td><div class="skeleton-box" style="width: 120px; margin-bottom: 4px;"></div></td>
                        <td><div class="skeleton-box" style="width: 100px;"></div></td>
                        <td><div class="skeleton-box" style="width: 90px;"></div></td>
                        <td><div class="skeleton-box" style="width: 80px; border-radius: 20px;"></div></td>
                        <td><div class="skeleton-box" style="width: 110px;"></div></td>
                        <td><div class="skeleton-box" style="width: 32px; float: right;"></div></td>
                    </tr>
                `;
            }
        };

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
                    resetFilterBtn.style.display = 'inline-flex';
                    resetFilterBtn.onclick = () => {
                        searchInput.value = ''; filterKelas.value = 'all'; filterStatus.value = 'all'; applyFilters();
                    };
                } else {
                    emptyTitle.textContent = 'Belum ada peserta';
                    emptyDesc.textContent = 'Peserta akan muncul setelah mengikuti ujian yang Anda buat.';
                    resetFilterBtn.style.display = 'none';
                }
                return;
            }

            emptyState.style.display = 'none';

            paginatedData.forEach(p => {
                const tr = document.createElement('tr');
                tr.onclick = (e) => {
                    if(!e.target.closest('.action-group')) {
                        simulateAction(`Membuka Detail Peserta: ${p.nama}`);
                    }
                };

                const statusBadge = p.status === 'aktif' 
                    ? '<span class="badge badge-success">Aktif</span>' 
                    : '<span class="badge badge-neutral">Nonaktif</span>';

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
                            <button class="btn-icon" data-tooltip="Lihat Detail" onclick="simulateAction('Lihat Detail: ${p.nama}')">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                            <!-- Note: Sensei role lacks Edit, Reset Password, and Delete buttons -->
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
            const status = filterStatus.value; // Here we simulate status filter on dummy status
            const sortBy = sortData.value;

            filteredData = allPeserta.filter(p => {
                const matchSearch = p.nama.toLowerCase().includes(searchTerm);
                const matchKelas = kelas === 'all' || p.kelas === kelas;
                const matchStatus = status === 'all' || p.status === status;
                return matchSearch && matchKelas && matchStatus;
            });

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
                el.replaceWith(el.cloneNode(true));
            });
            document.querySelectorAll('[data-tooltip]').forEach(el => {
                el.addEventListener('mouseenter', () => showTooltip(el));
                el.addEventListener('mouseleave', hideTooltip);
                el.addEventListener('click', hideTooltip);
            });
        };

        // Custom Toast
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

        // Initialize App
        const init = () => {
            setupSkeleton();
            renderTable();
            
            setTimeout(() => {
                allPeserta = generateDummyData();
                isLoading = false;
                applyFilters();
            }, 1200);
        };

        init();