document.addEventListener('DOMContentLoaded', () => {
            // Theme Logic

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

            // ==== Modal Detail Hasil Ujian & Penilaian Essay ====
            const detailModal = document.getElementById('detailModal');
            const modalBody = document.getElementById('modalBody');
            const modalCloseBtn = document.getElementById('modalCloseBtn');
            const saveEssayBtn = document.getElementById('saveEssayBtn');
            let activeRowId = null;

            const closeDetailModal = () => {
                detailModal.classList.remove('show');
                activeRowId = null;
            };
            modalCloseBtn.addEventListener('click', closeDetailModal);
            detailModal.addEventListener('click', (e) => { if(e.target === detailModal) closeDetailModal(); });

            window.openDetailModal = (id) => {
                const row = allData.find(d => d.id === id);
                if(!row) return;
                activeRowId = id;

                document.getElementById('modalPesertaName').textContent = row.namaPeserta;
                document.getElementById('modalExamMeta').textContent = `${row.namaUjian} • ${formatDate(row.tanggalUjian)}`;

                let bodyHtml = `
                    <div class="modal-summary-grid">
                        <div class="modal-summary-item">
                            <div class="label">Nilai Pilihan Ganda</div>
                            <div class="val">${row.nilaiPG}/${row.maxSkorPG}</div>
                        </div>
                        <div class="modal-summary-item">
                            <div class="label">Status</div>
                            <div class="val" style="font-size:0.95rem;">${getBadgeStatus(row.status)}</div>
                        </div>
                        <div class="modal-summary-item">
                            <div class="label">Nilai Akhir</div>
                            <div class="val" id="modalNilaiAkhir">${(row.status === 'menunggu_penilaian' || row.status === 'belum_dinilai') ? '-' : row.nilai + '/' + row.maxSkorTotal}</div>
                        </div>
                        <div class="modal-summary-item" id="modalSenseiItem">
                            <div class="label">Sensei</div>
                            <div class="val val-text" id="modalNamaSensei">${row.namaSensei || '-'}</div>
                        </div>
                    </div>
                `;

                // Tampilkan riwayat percobaan sebelumnya jika ada
                if (row.previousAttempts && row.previousAttempts.length > 0) {
                    bodyHtml += `<div class="attempt-history-section">
                        <div class="attempt-history-title">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg>
                            Riwayat Percobaan Sebelumnya
                        </div>
                        <div class="attempt-history-list">`;
                    row.previousAttempts.forEach(prev => {
                        bodyHtml += `
                            <div class="attempt-history-item">
                                <div class="attempt-history-num">Percobaan ${prev.percobaan}</div>
                                <div class="attempt-history-meta">
                                    <span>${formatDate(prev.tanggalUjian)}</span>
                                    <span>·</span>
                                    <span>${prev.durasi}</span>
                                </div>
                                <div class="attempt-history-score">
                                    ${prev.status === 'belum_dinilai' || prev.status === 'menunggu_penilaian'
                                        ? '<span style="color:var(--text-muted)">-</span>'
                                        : `<strong>${prev.nilai}</strong><span style="color:var(--text-muted)">/${prev.maxSkorTotal}</span>`
                                    }
                                </div>
                                <div>${getBadgeStatus(prev.status)}</div>
                            </div>
                        `;
                    });
                    bodyHtml += `</div></div>`;
                }

                if(row.hasEssay && row.essayQuestions.length > 0) {
                    bodyHtml += `<div class="pg-summary-note">
                        <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                        Ujian ini memiliki soal Essay. Berikan nilai untuk setiap soal di bawah ini.
                    </div>`;

                    row.essayQuestions.forEach((q, idx) => {
                        const isGraded = q.nilaiEssay !== null && q.nilaiEssay !== undefined;
                        bodyHtml += `
                            <div class="essay-question-card">
                                <div class="essay-question-title">
                                    <span>Soal Essay ${idx + 1}</span>
                                    <span class="essay-max-score">Skor Maks: ${q.maxSkor}</span>
                                </div>
                                <div class="essay-question-text">${q.pertanyaan}</div>
                                <div>
                                    <div class="essay-answer-label">Jawaban Peserta</div>
                                    <div class="essay-answer-box">${q.jawabanPeserta}</div>
                                </div>
                                <div class="essay-score-row">
                                    <label for="essayScore_${q.id}">Nilai:</label>
                                    <input type="number" min="0" max="${q.maxSkor}" class="essay-score-input ${isGraded ? 'graded' : ''}" 
                                        id="essayScore_${q.id}" data-qid="${q.id}" data-maxskor="${q.maxSkor}"
                                        value="${isGraded ? q.nilaiEssay : ''}" placeholder="0-${q.maxSkor}">
                                    <span class="essay-max-score">/ ${q.maxSkor}</span>
                                </div>
                            </div>
                        `;
                    });

                    if(row.status === 'lulus' || row.status === 'tidak_lulus') {
                        bodyHtml += `<div class="final-score-note">
                            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                            Semua soal Essay sudah dinilai. Nilai Akhir: ${row.nilai}/${row.maxSkorTotal}
                        </div>`;
                    }
                }

                modalBody.innerHTML = bodyHtml;

                const footerInfo = document.getElementById('modalFooterInfo');
                if(row.hasEssay) {
                    saveEssayBtn.style.display = '';
                    footerInfo.textContent = row.status === 'menunggu_penilaian' 
                        ? 'Lengkapi nilai seluruh soal Essay untuk menyimpan.' 
                        : 'Anda dapat memperbarui nilai Essay kapan saja.';
                } else {
                    saveEssayBtn.style.display = 'none';
                    footerInfo.textContent = 'Ujian ini tidak memiliki soal Essay.';
                }

                detailModal.classList.add('show');
            };

            saveEssayBtn.addEventListener('click', () => {
                const row = allData.find(d => d.id === activeRowId);
                if(!row) return;

                const scoreInputs = modalBody.querySelectorAll('.essay-score-input');
                let allFilled = true;
                let tempScores = [];

                scoreInputs.forEach(input => {
                    const qid = input.getAttribute('data-qid');
                    const maxSkor = parseFloat(input.getAttribute('data-maxskor'));
                    const val = input.value.trim();

                    if(val === '' || isNaN(val)) {
                        allFilled = false;
                        input.style.borderColor = 'var(--danger)';
                        return;
                    }
                    let numVal = Math.max(0, Math.min(maxSkor, parseFloat(val)));
                    input.value = numVal;
                    input.style.borderColor = '';
                    tempScores.push({ qid, nilaiEssay: numVal });
                });

                if(!allFilled) {
                    showToast('Mohon lengkapi nilai untuk semua soal Essay.');
                    return;
                }

                // Simpan nilai essay ke data
                tempScores.forEach(ts => {
                    const q = row.essayQuestions.find(eq => eq.id === ts.qid);
                    if(q) q.nilaiEssay = ts.nilaiEssay;
                });

                // Hitung Nilai Akhir gabungan (Pilihan Ganda otomatis + Essay)
                const totalEssay = row.essayQuestions.reduce((sum, q) => sum + q.nilaiEssay, 0);
                row.nilai = row.nilaiPG + totalEssay;
                row.skor = `${row.nilai}/${row.maxSkorTotal}`;
                row.status = row.nilai >= Math.floor(row.maxSkorTotal * 0.6) ? 'lulus' : 'tidak_lulus';

                showToast(`Penilaian Essay untuk ${row.namaPeserta} berhasil disimpan.`);

                // Refresh tampilan tabel, summary, dan modal
                applyFiltersAndSort();
                const rated = allData.filter(d => d.status !== 'menunggu_penilaian');
                const avg = rated.length > 0 ? (rated.reduce((sum, d) => sum + d.nilai, 0) / rated.length).toFixed(1) : 0;
                document.getElementById('summaryAvg').textContent = avg;
                const passed = allData.filter(d => d.status === 'lulus').length;
                const passRate = rated.length > 0 ? Math.round((passed / rated.length) * 100) : 0;
                document.getElementById('summaryPassRate').textContent = `${passRate}%`;
                document.getElementById('summaryCompleted').textContent = rated.length;

                openDetailModal(row.id);
            });

            // Generate Dummy Data
            const essayBank = [
                { pertanyaan: "Jelaskan perbedaan penggunaan partikel 「は」 dan 「が」 dalam kalimat bahasa Jepang, sertakan contoh kalimatnya.", jawaban: "Partikel は digunakan untuk menandai topik kalimat yang sudah diketahui atau dibicarakan sebelumnya, sedangkan が digunakan untuk menandai subjek baru atau menekankan informasi. Contoh: 私は学生です (Saya adalah pelajar) menggunakan は karena membahas topik 'saya'. Sedangkan 誰が来ましたか (Siapa yang datang?) menggunakan が karena menanyakan subjek baru.", maxSkor: 20 },
                { pertanyaan: "Sebutkan dan jelaskan 3 hal penting yang harus diperhatikan saat bekerja di area produksi pabrik makanan (SSW).", jawaban: "1) Kebersihan tangan dan penggunaan sarung tangan sebelum menyentuh bahan makanan. 2) Penggunaan APD seperti masker dan penutup kepala untuk mencegah kontaminasi. 3) Mengikuti prosedur HACCP dan melaporkan segera jika menemukan bahan yang tidak layak agar keamanan pangan tetap terjaga.", maxSkor: 20 },
                { pertanyaan: "Ceritakan pengalaman Anda dalam bekerja tim, dan bagaimana Anda menangani konflik dengan rekan kerja.", jawaban: "Saya pernah bekerja dalam tim produksi dengan 5 orang anggota. Ketika terjadi perbedaan pendapat soal pembagian tugas, saya mengajak diskusi langsung untuk mencari solusi bersama tanpa menyalahkan satu sama lain, sehingga pekerjaan tetap selesai tepat waktu.", maxSkor: 15 }
            ];

            const generateDummyData = () => {
                const names = ["Andi Saputra", "Budi Santoso", "Citra Kirana", "Dewi Lestari", "Eka Pratama", "Fajar Nugroho", "Gita Gutawa", "Hadi Kusuma", "Indra Wijaya", "Joko Susilo", "Kartika Sari", "Lina Marlina"];
                const usernames = ["andi.s", "budi.san", "citra.k", "dewi.l", "eka.p", "fajar.n", "gita.g", "hadi.k", "indra.w", "joko.s", "kartika.s", "lina.m"];
                const kelas = ["JFT-A", "JFT-B", "JLPT-N3", "SSW-Makanan", "SSW-Otomotif"];
                const exams = [
                    { nama: "Tryout JFT #01", jenis: "jft", maxSkorPG: 80, hasEssay: true, sensei: "Sensei Hiroshi Tanaka" },
                    { nama: "UAS Makanan Ganjil", jenis: "ssw", maxSkorPG: 80, hasEssay: true, sensei: "Sensei Yuki Sato" },
                    { nama: "Simulasi JLPT 2024", jenis: "jlpt", maxSkorPG: 180, hasEssay: false, sensei: "Sensei Kenji Yamamoto" },
                    { nama: "Kuis Otomotif Dasar", jenis: "ssw", maxSkorPG: 100, hasEssay: false, sensei: "Sensei Ayu Nakamura" },
                    { nama: "JFT Basic A2 Pagi", jenis: "jft", maxSkorPG: 80, hasEssay: true, sensei: "Sensei Hiroshi Tanaka" }
                ];
                const statusNonEssay = ["lulus", "tidak_lulus", "menunggu_penilaian"];
                
                let data = [];
                let baseDate = new Date();
                
                for(let i=1; i<=32; i++) {
                    const exam = exams[Math.floor(Math.random() * exams.length)];
                    const maxSkorTotal = exam.hasEssay ? exam.maxSkorPG + 20 : exam.maxSkorPG;

                    let status, nilaiPG, essayQuestions = [], nilai = 0;

                    // Nilai Pilihan Ganda (otomatis, selalu tersedia begitu peserta submit)
                    nilaiPG = Math.floor(Math.random() * exam.maxSkorPG * 0.7) + Math.floor(exam.maxSkorPG * 0.2);
                    if(exam.jenis === 'jlpt') nilaiPG = Math.floor(nilaiPG * 1.0);

                    if(exam.hasEssay) {
                        // Ambil 2 soal essay acak untuk ujian ini
                        const shuffled = [...essayBank].sort(() => 0.5 - Math.random());
                        const soalTerpilih = shuffled.slice(0, 2);

                        // Tentukan apakah sudah dinilai sensei atau masih menunggu (acak)
                        const sudahDinilai = Math.random() > 0.55;

                        essayQuestions = soalTerpilih.map((s, idx) => ({
                            id: `q${i}_${idx+1}`,
                            pertanyaan: s.pertanyaan,
                            jawabanPeserta: s.jawaban,
                            maxSkor: s.maxSkor,
                            nilaiEssay: sudahDinilai ? Math.floor(Math.random() * (s.maxSkor * 0.4)) + Math.floor(s.maxSkor * 0.55) : null
                        }));

                        if(sudahDinilai) {
                            const totalEssay = essayQuestions.reduce((sum, q) => sum + q.nilaiEssay, 0);
                            nilai = nilaiPG + totalEssay;
                            status = nilai >= Math.floor(maxSkorTotal * 0.6) ? 'lulus' : 'tidak_lulus';
                        } else {
                            nilai = 0;
                            status = 'menunggu_penilaian';
                        }
                    } else {
                        status = statusNonEssay[Math.floor(Math.random() * statusNonEssay.length)];
                        if(status === 'lulus') nilaiPG = Math.floor(Math.random() * (maxSkorTotal * 0.2)) + Math.floor(maxSkorTotal * 0.65);
                        if(status === 'tidak_lulus') nilaiPG = Math.floor(Math.random() * (maxSkorTotal * 0.3)) + Math.floor(maxSkorTotal * 0.2);
                        if(status === 'menunggu_penilaian') nilaiPG = 0;
                        nilai = nilaiPG;
                    }

                    const skorStr = status === 'menunggu_penilaian' ? '-' : `${nilai}/${maxSkorTotal}`;
                    const durasiM = Math.floor(Math.random() * 60) + 30;
                    const durasiS = Math.floor(Math.random() * 60);
                    
                    const dateOffset = Math.floor(Math.random() * 14); // up to 14 days ago
                    const examDate = new Date(baseDate.getTime() - (dateOffset * 24 * 60 * 60 * 1000));
                    
                    const nameIdx = Math.floor(Math.random() * names.length);
                    data.push({
                        id: i,
                        namaPeserta: names[nameIdx],
                        username: usernames[nameIdx],
                        kelas: kelas[Math.floor(Math.random() * kelas.length)],
                        namaUjian: exam.nama,
                        jenisUjian: exam.jenis,
                        namaSensei: exam.sensei,
                        hasEssay: exam.hasEssay,
                        nilaiPG: nilaiPG,
                        maxSkorPG: exam.maxSkorPG,
                        maxSkorTotal: maxSkorTotal,
                        essayQuestions: essayQuestions,
                        nilai: nilai,
                        skor: skorStr,
                        status: status,
                        tanggalUjian: examDate.toISOString().split('T')[0],
                        durasi: `${durasiM}m ${durasiS}s`,
                        createdAt: examDate.getTime()
                    });
                }
                // Hitung percobaan ke- per kombinasi peserta + ujian, simpan riwayat percobaan sebelumnya
                const attemptCounter = {};
                const attemptHistory = {}; // menyimpan data percobaan sebelumnya per key
                data.sort((a, b) => a.createdAt - b.createdAt);
                data.forEach(row => {
                    const key = `${row.namaPeserta}||${row.namaUjian}`;
                    attemptCounter[key] = (attemptCounter[key] || 0) + 1;
                    row.percobaan = attemptCounter[key];
                    // Simpan snapshot percobaan sebelumnya (sebelum push ke history)
                    row.previousAttempts = attemptHistory[key] ? [...attemptHistory[key]] : [];
                    // Tambahkan percobaan ini ke history untuk baris berikutnya
                    if (!attemptHistory[key]) attemptHistory[key] = [];
                    attemptHistory[key].push({
                        percobaan: row.percobaan,
                        tanggalUjian: row.tanggalUjian,
                        durasi: row.durasi,
                        nilai: row.nilai,
                        nilaiPG: row.nilaiPG,
                        maxSkorTotal: row.maxSkorTotal,
                        skor: row.skor,
                        status: row.status
                    });
                });

                // Tandai baris yang merupakan percobaan terbaru per kombinasi peserta+ujian
                const latestAttempt = {};
                data.forEach(row => {
                    const key = `${row.namaPeserta}||${row.namaUjian}`;
                    if (!latestAttempt[key] || row.percobaan > latestAttempt[key]) {
                        latestAttempt[key] = row.percobaan;
                    }
                });
                data.forEach(row => {
                    const key = `${row.namaPeserta}||${row.namaUjian}`;
                    row.isLatestAttempt = row.percobaan === latestAttempt[key];
                });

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
                            <td><div class="skeleton skel-badge" style="width:60px;"></div></td>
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
                return '<span class="badge badge-info">Menunggu Penilaian</span>';
            };
            
            const getBadgeJenis = (jenis) => {
                if(jenis === 'ssw') return '<span class="jenis-badge jenis-ssw">SSW</span>';
                if(jenis === 'jft') return '<span class="jenis-badge jenis-jft">JFT</span>';
                if(jenis === 'jlpt') return '<span class="jenis-badge jenis-jlpt">JLPT</span>';
                return '';
            };

            const formatDate = (dateString) => {
                const options = { year: 'numeric', month: 'short', day: 'numeric' };
                const [y, m, d] = dateString.split('-').map(Number);
                return new Date(y, m - 1, d).toLocaleDateString('id-ID', options);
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
                        document.getElementById('emptyDesc').textContent = 'Hasil akan muncul setelah peserta menyelesaikan ujian.';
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
                                <span class="exam-name-meta sensei-meta">${row.namaSensei || '-'}</span>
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
                                <span class="attempt-badge ${row.percobaan > 1 ? 'attempt-badge-multi' : ''}">
                                    Percobaan ${row.percobaan}
                                    ${row.percobaan > 1 ? `<span class="attempt-dot"></span>` : ''}
                                </span>
                            </td>
                            <td>
                                <div class="table-actions">
                                    <button class="action-btn view" data-tooltip="Lihat Detail" onclick="event.stopPropagation(); window.location.href='detail/?id=${row.id}'"><svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>
                                    ${row.isLatestAttempt ? `<button class="action-btn reset" data-tooltip="Reset Ujian" onclick="event.stopPropagation(); openResetModal(${row.id})"><svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg></button>` : ''}
                                    <button class="action-btn delete" data-tooltip="Hapus Hasil" onclick="event.stopPropagation(); openDeleteModal(${row.id})"><svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                                </div>
                            </td>
                        </tr>
                    `;
                });
                tbody.innerHTML = html;
                
                // Add Row Click Event
                tbody.querySelectorAll('tr').forEach(tr => {
                    tr.addEventListener('click', () => {
                        const id = parseInt(tr.getAttribute('data-id'));
                        window.location.href = `detail/?id=${id}`;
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
                // Simple pagination display logic (max 5 pages shown for demo)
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
                        // Handle unrated carefully
                        const aUnrated = a.status === 'belum_dinilai' || a.status === 'menunggu_penilaian';
                        const bUnrated = b.status === 'belum_dinilai' || b.status === 'menunggu_penilaian';
                        if(aUnrated && !bUnrated) return 1;
                        if(bUnrated && !aUnrated) return -1;
                        return a.nilai - b.nilai;
                    }
                    return 0;
                });

                currentPage = 1;
                renderTable();
            };

            // Event Listeners for Filters
            searchInput.addEventListener('input', applyFiltersAndSort);
            filterJenis.addEventListener('change', applyFiltersAndSort);
            filterStatus.addEventListener('change', applyFiltersAndSort);
            filterDate.addEventListener('change', applyFiltersAndSort);
            sortData.addEventListener('change', applyFiltersAndSort);

            // ==== Export Excel ====
            const formatStatusLabel = (status) => {
                if (status === 'lulus') return 'Lulus';
                if (status === 'tidak_lulus') return 'Tidak Lulus';
                return 'Menunggu Penilaian';
            };

            document.getElementById('exportExcelBtn').addEventListener('click', () => {
                if (!filteredData || filteredData.length === 0) {
                    showToast('Tidak ada data untuk diekspor.');
                    return;
                }

                const rows = filteredData.map(row => ({
                    'Nama Peserta':  row.namaPeserta,
                    'Username':      row.username || '-',
                    'Nama Ujian':    row.namaUjian,
                    'Kelas':         row.kelas || '-',
                    'Percobaan Ke-': row.percobaan,
                    'Nilai':         row.status === 'menunggu_penilaian' ? '-' : row.nilai,
                    'Status':        formatStatusLabel(row.status),
                    'Tanggal':       row.tanggalUjian,
                }));

                const ws = XLSX.utils.json_to_sheet(rows);

                // Lebar kolom otomatis
                ws['!cols'] = [
                    { wch: 20 }, // Nama Peserta
                    { wch: 16 }, // Username
                    { wch: 24 }, // Nama Ujian
                    { wch: 16 }, // Kelas
                    { wch: 14 }, // Percobaan Ke-
                    { wch: 10 }, // Nilai
                    { wch: 22 }, // Status
                    { wch: 14 }, // Tanggal
                ];

                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Hasil Ujian');
                XLSX.writeFile(wb, 'hasil-ujian.xlsx');
            });

            // ==== Modal Reset Ujian ====
            const resetModal = document.getElementById('resetModal');
            const confirmResetBtn = document.getElementById('confirmResetBtn');
            const cancelResetBtn = document.getElementById('cancelResetBtn');
            let resetTargetId = null;

            const closeResetModal = () => {
                resetModal.classList.remove('show');
                resetTargetId = null;
            };

            cancelResetBtn.addEventListener('click', closeResetModal);
            resetModal.addEventListener('click', (e) => { if (e.target === resetModal) closeResetModal(); });

            window.openResetModal = (id) => {
                const row = allData.find(d => d.id === id);
                if (!row) return;
                resetTargetId = id;
                document.getElementById('resetModalPeserta').textContent = row.namaPeserta;
                document.getElementById('resetModalUjian').textContent = row.namaUjian;
                document.getElementById('resetModalPercobaan').textContent = row.percobaan;
                resetModal.classList.add('show');
            };

            confirmResetBtn.addEventListener('click', () => {
                const row = allData.find(d => d.id === resetTargetId);
                if (!row) return;

                // Tandai peserta boleh mengerjakan ulang di sisi peserta.
                // Nilai, status, dan riwayat percobaan ini TIDAK diubah.
                // Baris percobaan baru hanya akan muncul setelah peserta benar-benar submit.
                row.resetGranted = true;
                row.isLatestAttempt = false; // sembunyikan tombol Reset sampai percobaan baru tercatat

                closeResetModal();
                // Render ulang tabel agar tombol Reset menampilkan indikator sudah di-reset
                applyFiltersAndSort();
                showToast('Ujian berhasil di-reset. Peserta dapat mengerjakan ulang.');
            });

            // ==== Modal Hapus Hasil Ujian ====
            const deleteModal = document.getElementById('deleteModal');
            const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
            const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
            let deleteTargetId = null;

            const closeDeleteModal = () => {
                deleteModal.classList.remove('show');
                deleteTargetId = null;
            };

            cancelDeleteBtn.addEventListener('click', closeDeleteModal);
            deleteModal.addEventListener('click', (e) => { if (e.target === deleteModal) closeDeleteModal(); });

            window.openDeleteModal = (id) => {
                const row = allData.find(d => d.id === id);
                if (!row) return;
                deleteTargetId = id;
                document.getElementById('deleteModalPeserta').textContent = row.namaPeserta;
                document.getElementById('deleteModalUjian').textContent = row.namaUjian;
                document.getElementById('deleteModalPercobaan').textContent = row.percobaan;
                deleteModal.classList.add('show');
            };

            confirmDeleteBtn.addEventListener('click', () => {
                const row = allData.find(d => d.id === deleteTargetId);
                if (!row) return;

                // Hapus hanya baris ini dari allData; attempt lain tidak terpengaruh
                allData = allData.filter(d => d.id !== deleteTargetId);

                // Jika baris yang dihapus adalah percobaan terbaru,
                // tandai percobaan sebelumnya (jika ada) sebagai terbaru
                const siblings = allData
                    .filter(d => d.namaPeserta === row.namaPeserta && d.namaUjian === row.namaUjian)
                    .sort((a, b) => b.percobaan - a.percobaan);
                if (siblings.length > 0 && row.isLatestAttempt) {
                    siblings[0].isLatestAttempt = true;
                }

                // Perbarui summary
                const rated = allData.filter(d => d.status !== 'menunggu_penilaian');
                const avg = rated.length > 0 ? (rated.reduce((sum, d) => sum + d.nilai, 0) / rated.length).toFixed(1) : 0;
                document.getElementById('summaryTotal').textContent = allData.length;
                document.getElementById('summaryAvg').textContent = avg;
                const passed = allData.filter(d => d.status === 'lulus').length;
                const passRate = rated.length > 0 ? Math.round((passed / rated.length) * 100) : 0;
                document.getElementById('summaryPassRate').textContent = passRate + '%';
                document.getElementById('summaryCompleted').textContent = rated.length;

                closeDeleteModal();
                applyFiltersAndSort();
                showToast(`Hasil percobaan ke-${row.percobaan} milik ${row.namaPeserta} berhasil dihapus.`);
            });

                        // Init Process
            renderSkeleton();
            setTimeout(() => {
                allData = generateDummyData();
                applyFiltersAndSort();
                
                // Update Summary Stats randomly based on generated data
                document.getElementById('summaryTotal').textContent = allData.length;
                const rated = allData.filter(d => d.status !== 'menunggu_penilaian');
                const avg = rated.length > 0 ? (rated.reduce((sum, d) => sum + d.nilai, 0) / rated.length).toFixed(1) : 0;
                document.getElementById('summaryAvg').textContent = avg;
                
                const passed = allData.filter(d => d.status === 'lulus').length;
                const passRate = rated.length > 0 ? Math.round((passed / rated.length) * 100) : 0;
                document.getElementById('summaryPassRate').textContent = `${passRate}%`;
                
                document.getElementById('summaryCompleted').textContent = rated.length;

            }, 1200); // Simulate network delay
        });