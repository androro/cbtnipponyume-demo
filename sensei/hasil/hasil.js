        document.addEventListener('DOMContentLoaded', () => {
            // Sidebar Logic
            const sidebar = document.getElementById('sidebar');
            const mainWrapper = document.getElementById('mainWrapper');
            const sidebarToggle = document.getElementById('sidebarToggle');
            if(sidebarToggle && sidebar && mainWrapper) {
                sidebarToggle.addEventListener('click', () => {
                    sidebar.classList.toggle('collapsed');
                    mainWrapper.classList.toggle('expanded');
                });
            }

            // Clock Logic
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
                if(clockElement) {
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

            // Profile Dropdown
            const profileToggle = document.getElementById('profileToggle');
            const profileDropdown = document.getElementById('profileDropdown');
            if(profileToggle && profileDropdown) {
                profileToggle.addEventListener('click', (e) => {
                    e.stopPropagation();
                    profileDropdown.classList.toggle('show');
                });
                document.addEventListener('click', (e) => {
                    if (!profileDropdown.contains(e.target) && !profileToggle.contains(e.target)) {
                        profileDropdown.classList.remove('show');
                    }
                });
            }

            // Global Tooltip Logic
            let tooltipEl = document.createElement('div');
            tooltipEl.className = 'app-tooltip';
            document.body.appendChild(tooltipEl);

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
            
            const initTooltips = () => {
                document.querySelectorAll('[data-tooltip]').forEach(el => {
                    el.addEventListener('mouseenter', () => showTooltip(el));
                    el.addEventListener('mouseleave', hideTooltip);
                    el.addEventListener('click', hideTooltip);
                });
            };

            // Global Toast Logic
            let toastEl = document.createElement('div');
            toastEl.className = 'app-toast';
            toastEl.innerHTML = '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg><span id="appToastText"></span>';
            document.body.appendChild(toastEl);
            let toastTimer = null;
            function showToast(message) {
                document.getElementById('appToastText').textContent = message;
                toastEl.classList.add('show');
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
            }

            const generateDummyData = () => {
                const names = ["Andi Saputra", "Budi Santoso", "Citra Kirana", "Dewi Lestari", "Eka Pratama", "Fajar Nugroho", "Gita Gutawa", "Hadi Kusuma", "Indra Wijaya", "Joko Susilo", "Kartika Sari", "Lina Marlina"];
                // Ujian yang dibuat oleh Sensei ini
                const exams = [
                    { nama: "Tryout JFT Sensei #01", jenis: "jft", maxSkor: 100 },
                    { nama: "Latihan Soal SSW", jenis: "ssw", maxSkor: 100 },
                    { nama: "Simulasi JLPT N4", jenis: "jlpt", maxSkor: 180 }
                ];
                const statuses = ["lulus", "tidak_lulus", "belum_dinilai"];
                
                let data = [];
                let baseDate = new Date();
                
                for(let i=1; i<=25; i++) {
                    const exam = exams[Math.floor(Math.random() * exams.length)];
                    const status = statuses[Math.floor(Math.random() * statuses.length)];
                    let nilai = 0;
                    if(status === 'lulus') nilai = Math.floor(Math.random() * 20) + 80;
                    if(status === 'tidak_lulus') nilai = Math.floor(Math.random() * 40) + 30;
                    if(status === 'belum_dinilai') nilai = 0;
                    if(exam.jenis === 'jlpt' && nilai > 0) nilai = Math.floor(nilai * 1.8);

                    const skorStr = status === 'belum_dinilai' ? '-' : `${nilai}/${exam.maxSkor}`;
                    const durasiM = Math.floor(Math.random() * 60) + 30;
                    const durasiS = Math.floor(Math.random() * 60);
                    
                    const dateOffset = Math.floor(Math.random() * 14); // up to 14 days ago
                    const examDate = new Date(baseDate.getTime() - (dateOffset * 24 * 60 * 60 * 1000));
                    
                    data.push({
                        id: i,
                        namaPeserta: names[Math.floor(Math.random() * names.length)],
                        namaUjian: exam.nama,
                        jenisUjian: exam.jenis,
                        nilai: nilai,
                        skor: skorStr,
                        status: status,
                        tanggalUjian: examDate.toISOString().split('T')[0],
                        durasi: `${durasiM}m ${durasiS}s`,
                        createdAt: examDate.getTime()
                    });
                }
                return data;
            };

            let allData = [];
            let filteredData = [];
            let currentPage = 1;
            const itemsPerPage = 10;

            const tbody = document.getElementById('resultTableBody');
            const searchInput = document.getElementById('searchInput');
            const filterJenis = document.getElementById('filterJenis');
            const filterStatus = document.getElementById('filterStatus');
            const filterDate = document.getElementById('filterDate');
            const sortData = document.getElementById('sortData');
            
            const tableWrapper = document.getElementById('tableWrapper');
            const emptyState = document.getElementById('emptyState');
            const paginationWrapper = document.getElementById('paginationWrapper');
            
            const renderSkeleton = () => {
                let html = '';
                for(let i=0; i<5; i++) {
                    html += `
                        <tr>
                            <td><div class="skeleton skel-text"></div><div class="skeleton skel-text-short"></div></td>
                            <td><div class="skeleton skel-badge"></div></td>
                            <td><div class="skeleton skel-text"></div></td>
                            <td><div class="skeleton skel-badge" style="width:100px;"></div></td>
                            <td><div class="skeleton skel-text"></div><div class="skeleton skel-text-short"></div></td>
                            <!-- Sensei hanya memiliki 3 button akses -->
                            <td><div style="display:flex; gap:8px;"><div class="skeleton skel-btn"></div><div class="skeleton skel-btn"></div><div class="skeleton skel-btn"></div></div></td>
                        </tr>
                    `;
                }
                tbody.innerHTML = html;
                tableWrapper.style.display = '';
                emptyState.style.display = 'none';
                paginationWrapper.style.display = 'none';
            };

            const getBadgeStatus = (status) => {
                if(status === 'lulus') return '<span class="badge badge-success">Lulus</span>';
                if(status === 'tidak_lulus') return '<span class="badge badge-danger">Tidak Lulus</span>';
                return '<span class="badge badge-warning">Belum Dinilai</span>';
            };
            
            const getBadgeJenis = (jenis) => {
                if(jenis === 'ssw') return '<span class="jenis-badge jenis-ssw">SSW</span>';
                if(jenis === 'jft') return '<span class="jenis-badge jenis-jft">JFT</span>';
                if(jenis === 'jlpt') return '<span class="jenis-badge jenis-jlpt">JLPT</span>';
                return '';
            };

            const formatDate = (dateString) => {
                const options = { year: 'numeric', month: 'short', day: 'numeric' };
                return new Date(dateString).toLocaleDateString('id-ID', options);
            };

            const renderTable = () => {
                if(filteredData.length === 0) {
                    tableWrapper.style.display = 'none';
                    paginationWrapper.style.display = 'none';
                    emptyState.style.display = 'flex';
                    
                    const isFiltering = searchInput.value || filterJenis.value !== 'all' || filterStatus.value !== 'all' || filterDate.value;
                    if(isFiltering) {
                        document.getElementById('emptyTitle').textContent = 'Hasil pencarian tidak ditemukan.';
                        document.getElementById('emptyDesc').textContent = 'Coba gunakan kata kunci atau filter lain.';
                    } else {
                        document.getElementById('emptyTitle').textContent = 'Belum ada hasil ujian.';
                        document.getElementById('emptyDesc').textContent = 'Hasil ujian akan muncul setelah peserta menyelesaikan ujian Anda.';
                    }
                    return;
                }

                tableWrapper.style.display = '';
                emptyState.style.display = 'none';
                paginationWrapper.style.display = 'flex';

                const startIndex = (currentPage - 1) * itemsPerPage;
                const endIndex = startIndex + itemsPerPage;
                const pageData = filteredData.slice(startIndex, endIndex);

                let html = '';
                pageData.forEach(row => {
                    html += `
                        <tr data-id="${row.id}">
                            <td>
                                <span class="peserta-name">${row.namaPeserta}</span>
                                <span class="exam-name-meta">${row.namaUjian}</span>
                            </td>
                            <td>${getBadgeJenis(row.jenisUjian)}</td>
                            <td>
                                <div class="score-highlight">${row.status === 'belum_dinilai' ? '-' : row.nilai}</div>
                                <div class="exam-name-meta">Skor: ${row.skor}</div>
                            </td>
                            <td>${getBadgeStatus(row.status)}</td>
                            <td>
                                <div style="color: var(--text-main); font-weight: 500;">${formatDate(row.tanggalUjian)}</div>
                                <div class="time-meta">
                                    <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                                    ${row.durasi}
                                </div>
                            </td>
                            <td>
                                <div class="table-actions">
                                    <button class="action-btn view" data-tooltip="Lihat Detail" onclick="event.stopPropagation(); showToast('Membuka detail hasil ujian ${row.namaPeserta}')"><svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
                                    <button class="action-btn" data-tooltip="Lihat Jawaban" onclick="event.stopPropagation(); showToast('Membuka log jawaban ${row.namaPeserta}')"><svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg></button>
                                    <button class="action-btn pdf" data-tooltip="Export PDF" onclick="event.stopPropagation(); showToast('Mendownload PDF untuk ${row.namaPeserta}')"><svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg></button>
                                    <!-- Sensei Role: Tombol hapus disembunyikan berdasarkan hak akses -->
                                </div>
                            </td>
                        </tr>
                    `;
                });
                tbody.innerHTML = html;
                
                // Add Row Click Event
                tbody.querySelectorAll('tr').forEach(tr => {
                    tr.addEventListener('click', () => {
                        const name = tr.querySelector('.peserta-name').textContent;
                        showToast(`Membuka Detail Hasil Ujian: ${name}`);
                    });
                });

                initTooltips();
                updatePagination();
            };

            const updatePagination = () => {
                const totalPages = Math.ceil(filteredData.length / itemsPerPage);
                const startIndex = (currentPage - 1) * itemsPerPage;
                const endIndex = Math.min(startIndex + itemsPerPage, filteredData.length);
                
                document.getElementById('paginationInfo').textContent = `Menampilkan ${filteredData.length > 0 ? startIndex + 1 : 0}–${endIndex} dari ${filteredData.length} hasil ujian`;
                
                const btnPrev = document.getElementById('prevPage');
                const btnNext = document.getElementById('nextPage');
                const pageNumbers = document.getElementById('pageNumbers');
                
                btnPrev.disabled = currentPage === 1;
                btnNext.disabled = currentPage === totalPages || totalPages === 0;
                
                let pagesHtml = '';
                for(let i=1; i<=totalPages; i++) {
                    if(i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                        pagesHtml += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
                    } else if (i === currentPage - 2 || i === currentPage + 2) {
                        pagesHtml += `<span style="padding: 8px; color: var(--text-muted);">...</span>`;
                    }
                }
                pageNumbers.innerHTML = pagesHtml;
            };

            window.goToPage = (page) => {
                currentPage = page;
                renderTable();
            };

            document.getElementById('prevPage').addEventListener('click', () => {
                if(currentPage > 1) { currentPage--; renderTable(); }
            });
            document.getElementById('nextPage').addEventListener('click', () => {
                const totalPages = Math.ceil(filteredData.length / itemsPerPage);
                if(currentPage < totalPages) { currentPage++; renderTable(); }
            });

            const applyFiltersAndSort = () => {
                const keyword = searchInput.value.toLowerCase();
                const jenis = filterJenis.value;
                const status = filterStatus.value;
                const dateFilter = filterDate.value;
                const sortType = sortData.value;

                filteredData = allData.filter(item => {
                    const matchKey = item.namaPeserta.toLowerCase().includes(keyword) || item.namaUjian.toLowerCase().includes(keyword);
                    const matchJenis = jenis === 'all' || item.jenisUjian === jenis;
                    const matchStatus = status === 'all' || item.status === status;
                    const matchDate = !dateFilter || item.tanggalUjian === dateFilter;
                    
                    return matchKey && matchJenis && matchStatus && matchDate;
                });

                filteredData.sort((a, b) => {
                    if(sortType === 'terbaru') return b.createdAt - a.createdAt;
                    if(sortType === 'terlama') return a.createdAt - b.createdAt;
                    if(sortType === 'nilai_tertinggi') return b.nilai - a.nilai;
                    if(sortType === 'nilai_terendah') {
                        if(a.status === 'belum_dinilai' && b.status !== 'belum_dinilai') return 1;
                        if(b.status === 'belum_dinilai' && a.status !== 'belum_dinilai') return -1;
                        return a.nilai - b.nilai;
                    }
                    return 0;
                });

                currentPage = 1;
                renderTable();
            };

            searchInput.addEventListener('input', applyFiltersAndSort);
            filterJenis.addEventListener('change', applyFiltersAndSort);
            filterStatus.addEventListener('change', applyFiltersAndSort);
            filterDate.addEventListener('change', applyFiltersAndSort);
            sortData.addEventListener('change', applyFiltersAndSort);

            // Init Process
            renderSkeleton();
            setTimeout(() => {
                allData = generateDummyData();
                applyFiltersAndSort();
                
                // Update Summary Stats randomly based on generated data (Sensei specific logic)
                document.getElementById('summaryTotal').textContent = allData.length;
                
                const rated = allData.filter(d => d.status !== 'belum_dinilai');
                const avg = rated.length > 0 ? (rated.reduce((sum, d) => sum + d.nilai, 0) / rated.length).toFixed(1) : 0;
                document.getElementById('summaryAvg').textContent = avg;
                
                const passed = allData.filter(d => d.status === 'lulus').length;
                document.getElementById('summaryLulus').textContent = passed;
                
                const failed = allData.filter(d => d.status === 'tidak_lulus').length;
                document.getElementById('summaryBelumLulus').textContent = failed;

            }, 1200); // Simulate network delay
        });