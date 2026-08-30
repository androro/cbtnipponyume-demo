        document.addEventListener('DOMContentLoaded', () => {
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

            /* ==========================================================================
               2. DATA DUMMY RIWAYAT UJIAN
               ========================================================================== */
            const STATUS_CONFIG = {
                lulus: { class: 'badge-success', label: 'Lulus' },
                belum_lulus: { class: 'badge-danger', label: 'Belum Lulus' },
                menunggu: { class: 'badge-warning', label: 'Menunggu Penilaian' }
            };

            const DUMMY_HISTORY = [
                {
                    id: 'rwt-001',
                    nama: 'Kanji Dasar Bab 3',
                    sensei: 'Sensei Aiko',
                    tanggal: '20 Jul 2026',
                    durasi: '45',
                    nilai: '88',
                    status: 'lulus'
                },
                {
                    id: 'rwt-002',
                    nama: 'Simulasi JLPT N4',
                    sensei: 'Sensei Sato',
                    tanggal: '15 Jul 2026',
                    durasi: '120',
                    nilai: '65',
                    status: 'belum_lulus'
                },
                {
                    id: 'rwt-003',
                    nama: 'Essay Percakapan N5',
                    sensei: 'Sensei Yuki',
                    tanggal: '10 Jul 2026',
                    durasi: '60',
                    nilai: '-',
                    status: 'menunggu'
                },
                {
                    id: 'rwt-004',
                    nama: 'Kuis Kosakata Harian',
                    sensei: 'Sensei Tanaka',
                    tanggal: '05 Jul 2026',
                    durasi: '30',
                    nilai: '98',
                    status: 'lulus'
                }
            ];

            function escapeHtml(str) {
                const div = document.createElement('div');
                div.textContent = str;
                return div.innerHTML;
            }

            /* ==========================================================================
               3. RENDER DAFTAR RIWAYAT (DENGAN PARAMETER DATA)
               ========================================================================== */
            function renderHistory(dataToRender = DUMMY_HISTORY) {
                const skeletonWrap = document.getElementById('historySkeletonWrapper');
                const listWrap = document.getElementById('historyList');
                const emptyState = document.getElementById('historyEmptyState');

                // Sembunyikan skeleton saat render dipanggil
                if (skeletonWrap) skeletonWrap.style.display = 'none';

                // Tampilkan Empty State jika tidak ada data yang cocok dengan filter
                if (!dataToRender || dataToRender.length === 0) {
                    if (emptyState) emptyState.style.display = 'flex';
                    if (listWrap) listWrap.style.display = 'none';
                    return;
                }

                // Sembunyikan Empty State jika ada data
                if (emptyState) emptyState.style.display = 'none';
                if (listWrap) listWrap.style.display = 'grid';

                // Render kartu riwayat berdasarkan data yang difilter
                listWrap.innerHTML = dataToRender.map(h => {
                    const config = STATUS_CONFIG[h.status];
                    
                    let colorNilai = 'var(--text-main)';
                    if(h.status === 'lulus') colorNilai = 'var(--success)';
                    if(h.status === 'belum_lulus') colorNilai = 'var(--danger)';
                    
                    return `
                    <div class="preview-card exam-card">
                        <div class="exam-card-top">
                            <div class="preview-card-title" style="margin-bottom: 0;">${escapeHtml(h.nama)}</div>
                            <span class="badge ${config.class}">${config.label}</span>
                        </div>
                        <div class="exam-card-meta">
                            <div class="exam-card-row">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                                <span>${escapeHtml(h.sensei)}</span>
                            </div>
                            <div class="exam-card-row">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                <span>Dikumpulkan: ${escapeHtml(h.tanggal)}</span>
                            </div>
                            <div class="exam-card-row">
                                <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                                <span>Durasi: ${h.durasi} menit</span>
                            </div>
                            <div class="exam-card-row" style="margin-top: 4px; padding-top: 8px; border-top: 1px dashed var(--border);">
                                <svg class="icon icon-sm" viewBox="0 0 24 24" style="color: ${colorNilai};"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                <span style="font-weight: 700; color: ${colorNilai}; font-size: 0.95rem;">Nilai Akhir: ${h.nilai}</span>
                            </div>
                        </div>
                        <button class="btn-outline exam-card-action" type="button">Lihat Detail</button>
                    </div>
                `}).join('');
            }

            /* ==========================================================================
               4. SIMULASI LOADING AWAL
               ========================================================================== */
            setTimeout(() => {
                renderHistory(DUMMY_HISTORY); // Render semua data saat pertama kali dimuat
            }, 800);

            /* ==========================================================================
               5. LOGIKA FILTER BUTTON YANG BERJALAN
               ========================================================================== */
            const filterButtons = document.querySelectorAll('.filter-row button');
            filterButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    // 1. Ubah styling tombol yang aktif
                    filterButtons.forEach(b => {
                        b.classList.remove('btn-primary');
                        b.classList.add('btn-outline');
                    });
                    const clickedBtn = e.currentTarget;
                    clickedBtn.classList.remove('btn-outline');
                    clickedBtn.classList.add('btn-primary');

                    // 2. Ambil nilai filter dari atribut data-filter
                    const filterValue = clickedBtn.getAttribute('data-filter');
                    
                    // 3. Lakukan proses filter pada array DUMMY_HISTORY
                    let filteredData = DUMMY_HISTORY;
                    if (filterValue !== 'semua') {
                        filteredData = DUMMY_HISTORY.filter(item => item.status === filterValue);
                    }
                    
                    // 4. Render ulang tampilan dengan data yang sudah difilter
                    renderHistory(filteredData);
                });
            });

        });