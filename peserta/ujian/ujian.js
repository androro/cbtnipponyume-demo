/* ==========================================================================
           DATA UJIAN
           Struktur mengikuti persis output dari Editor Ujian Admin (questionsData).
           Ganti/isi objek EXAM_DATA ini dengan data yang direnderkan oleh backend
           untuk sesi ujian peserta yang sedang berjalan (BUKAN data dummy produksi).
           ========================================================================== */
        const EXAM_DATA = {
            namaUjian: "Tryout JFT Basic A2 - Sesi Pagi",
            deskripsi: "Kerjakan soal dengan teliti. Dilarang menggunakan kamus.",
            durasiMenit: 30,
            passingGrade: 60,
            pengaturan: {
                acakUrutanSoal: true,         // Acak soal per section (bukan antar section)
                acakPilihanJawaban: true,
                tampilkanNilaiSetelahUjian: true,
                izinkanReviewJawaban: false,
                tampilkanPembahasan: false
            },
            /* ── DUMMY SECTIONS ────────────────────────────────────────────────
               Setiap section berisi array questionIds yang merujuk ke questionsData.
               Urutan array sections menentukan urutan pengerjaan.
               ────────────────────────────────────────────────────────────────── */
            sections: [
                {
                    id: 's1',
                    nama: 'Pemahaman Kosakata',
                    deskripsi: 'Soal pilihan ganda seputar kosakata dasar bahasa Jepang.',
                    questionIds: [1, 2, 3]
                },
                {
                    id: 's2',
                    nama: 'Tata Bahasa & Essay',
                    deskripsi: 'Soal tata bahasa dan uraian tertulis.',
                    questionIds: [4, 5]
                },
                {
                    id: 's3',
                    nama: 'Listening & Video',
                    deskripsi: 'Soal berbasis media audio dan video.',
                    questionIds: [6]
                }
            ],
            questionsData: {
                1: { id: 1, tipe: 'pg', audio: false, hasAudioFile: false, audioUrl: null, maxPutarAudio: '1',
                     hasImage: false, imgUrl: null, imgPosition: 'bawah',
                     pertanyaan: 'Pilih jawaban yang paling tepat untuk kalimat berikut: watashi wa {学生|がくせい} desu. Kalimat ini berarti...',
                     pilihan: ['Saya adalah guru', 'Saya adalah pelajar', 'Saya adalah dokter', 'Saya adalah pegawai'],
                     pilihanImg: [null, null, null, null], pembahasan: '「{学生|がくせい}」 berarti pelajar atau mahasiswa. Kalimat 「わたしは{学生|がくせい}です」 secara harfiah berarti "Saya adalah pelajar". Pilihan A ({先生|せんせい} = guru), C ({医者|いしゃ} = dokter), dan D ({会社員|かいしゃいん} = pegawai) tidak sesuai dengan kata yang tertulis dalam kalimat.', nilai: 10, kunciJawaban: 'B' },
                2: { id: 2, tipe: 'pg', audio: true, hasAudioFile: true, audioUrl: 'https://latihansoalsswpengolahanmakanan.vercel.app/latihan001/assets/audio001.mp3', audioName: 'listening_02.mp3', audioSize: 512000, audioDuration: 24, maxPutarAudio: '2',
                     hasImage: false, imgUrl: null, imgPosition: 'bawah',
                     pertanyaan: 'Dengarkan audio berikut, kemudian pilih jawaban yang sesuai dengan percakapan yang Anda dengar.',
                     pilihan: ['Di stasiun', 'Di restoran', 'Di sekolah', 'Di rumah sakit'],
                     pilihanImg: [null, null, null, null], pembahasan: 'Percakapan dalam audio berlangsung di stasiun. Kata kunci yang dapat didengar antara lain 「{駅|えき}」 (stasiun) dan 「{電車|でんしゃ}」 (kereta). Pilihan B, C, dan D tidak didukung oleh konteks percakapan yang terdengar dalam audio.', nilai: 10, kunciJawaban: 'A' },
                3: { id: 3, tipe: 'pg', audio: false, hasAudioFile: false, audioUrl: null, maxPutarAudio: '1',
                     hasImage: true, imgUrl: 'https://placehold.co/600x400?text=Question+Image', imgPosition: 'bawah',
                     pertanyaan: 'Perhatikan gambar di bawah ini. Kata yang tepat untuk menyebut benda tersebut dalam bahasa Jepang adalah...',
                     pilihan: ['{机|つくえ}', '{椅子|いす}', '{本|ほん}', '{窓|まど}'],
                     pilihanImg: [null, null, null, null], pembahasan: '「{机|つくえ}」 berarti meja. Benda yang tampak pada gambar adalah meja belajar, sehingga jawaban yang tepat adalah A. Pilihan B 「{椅子|いす}」 berarti kursi, C 「{本|ほん}」 berarti buku, dan D 「{窓|まど}」 berarti jendela — ketiganya tidak sesuai dengan benda yang ditampilkan pada gambar.', nilai: 10, kunciJawaban: 'A' },
                4: { id: 4, tipe: 'essay', audio: false, hasAudioFile: false, audioUrl: null, maxPutarAudio: '1',
                     hasImage: false, imgUrl: null, imgPosition: 'bawah',
                     pertanyaan: 'Jelaskan secara singkat perbedaan penggunaan partikel {は|wa} dan {が|ga} dalam kalimat bahasa Jepang. Berikan masing-masing satu contoh kalimat.',
                     pilihan: ['', '', '', ''], pilihanImg: [null, null, null, null], pembahasan: 'Jawaban peserta dapat bervariasi selama memuat penjelasan yang tepat. Secara umum, 「は」 digunakan untuk menandai topik kalimat secara umum, sedangkan 「が」 menekankan subjek atau digunakan saat memperkenalkan informasi baru. Contoh: 「わたしは{学生|がくせい}です」 (Saya adalah pelajar — topik umum) vs 「だれが{来|き}ましたか？　わたしが{来|き}ました」 (Siapa yang datang? Saya yang datang — penekanan). Perhatikan kesesuaian kosakata, tata bahasa, dan kelengkapan contoh kalimat.', nilai: 20 },
                5: { id: 5, tipe: 'pg', audio: false, hasAudioFile: false, audioUrl: null, maxPutarAudio: '1',
                     hasImage: false, imgUrl: null, imgPosition: 'bawah',
                     pertanyaan: 'Manakah bentuk lampau (past tense) yang tepat dari kata kerja {食べる|たべる} (makan)?',
                     pilihan: ['{食べます|たべます}', '{食べた|たべた}', '{食べない|たべない}', '{食べて|たべて}'],
                     pilihanImg: [null, null, null, null], pembahasan: 'Bentuk lampau (past tense) dari kata kerja 「{食べる|たべる}」 adalah 「{食べた|たべた}」. Pola perubahan untuk kata kerja golongan 2 (ichidan) adalah dengan mengganti akhiran 「る」 menjadi 「た」. Pilihan A 「{食べます|たべます}」 adalah bentuk sopan kini, C 「{食べない|たべない}」 adalah bentuk negatif, dan D 「{食べて|たべて}」 adalah bentuk te yang digunakan untuk menyambung kalimat.', nilai: 10, kunciJawaban: 'B' },
                6: { id: 6, tipe: 'pg', audio: false, video: true, hasAudioFile: false, audioUrl: null, audioName: null, audioSize: null, audioDuration: null,
                     hasVideoFile: true, videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', videoName: 'listening_video_01.mp4', videoSize: 2048000, videoDuration: null,
                     hasImage: false, imgUrl: null, imgPosition: 'bawah', maxPutarAudio: '1', maxPutarVideo: '2',
                     pertanyaan: 'Perhatikan video berikut dengan seksama, kemudian jawab pertanyaan di bawah ini. Apa yang dilakukan karakter utama dalam video tersebut?',
                     pilihan: ['Bermain musik', 'Memasak makanan', 'Berolahraga', 'Membaca buku'],
                     pilihanImg: [null, null, null, null], pembahasan: 'Karakter utama dalam video terlihat sedang berolahraga. Perhatikan gerakan tubuh dan konteks visual yang ditampilkan. Pilihan A (bermain musik), B (memasak), dan D (membaca buku) tidak sesuai dengan aktivitas yang divisualisasikan dalam video tersebut.', nilai: 10, kunciJawaban: 'C' }
            }
        };

        /* ==========================================================================
           SECTION STATE
           ========================================================================== */
        const SECTIONS = EXAM_DATA.sections || [];
        const TOTAL_SECTIONS = SECTIONS.length;
        let activeSectionIndex = 0;   // 0-based index seksi aktif

        // Dapatkan section object aktif
        function getActiveSection() { return SECTIONS[activeSectionIndex]; }

        // Map: sectionId → shuffled questionIds[] untuk section tersebut.
        // Diinisialisasi oleh initQuestionOrder() sebelum dipakai di mana pun.
        // Ini adalah satu-satunya sumber kebenaran urutan soal per section.
        window._shuffledSectionOrder = window._shuffledSectionOrder || {};

        // Dapatkan soal IDs untuk section tertentu — selalu urutan hasil shuffle.
        // Jika shuffle untuk section ini belum ada, fallback ke urutan asli.
        function getSectionQuestionIds(sectionIdx) {
            if (!SECTIONS.length) return [];
            const section = SECTIONS[sectionIdx];
            if (!section) return [];
            const shuffled = window._shuffledSectionOrder[section.id];
            return shuffled ? shuffled.slice() : section.questionIds.slice();
        }

        // Apakah semua soal di section aktif sudah dijawab?
        function isSectionComplete(sectionIdx) {
            return getSectionQuestionIds(sectionIdx).every(id => isQuestionAnswered(id));
        }

        // Apakah soal (id) ada di section yang sedang aktif?
        // Menggunakan urutan shuffled — bukan questionIds asli — agar konsisten.
        function isQuestionInActiveSection(id) {
            const section = getActiveSection();
            if (!section) return true;
            const shuffled = window._shuffledSectionOrder[section.id];
            const ids = shuffled || section.questionIds;
            return ids.includes(id);
        }

        // Update indikator section di sidebar
        function renderSectionIndicator() {
            const section = getActiveSection();
            if (!section || !TOTAL_SECTIONS) return;

            document.getElementById('sectionCurrent').textContent = activeSectionIndex + 1;
            document.getElementById('sectionTotal').textContent = TOTAL_SECTIONS;
            document.getElementById('sectionName').textContent = section.nama;

            const ids = getSectionQuestionIds(activeSectionIndex);
            const answeredInSection = ids.filter(id => isQuestionAnswered(id)).length;
            const pct = ids.length ? Math.round((answeredInSection / ids.length) * 100) : 0;
            document.getElementById('sectionBarFill').style.width = pct + '%';
        }

        /* ==========================================================================
           STATE PESERTA
           ========================================================================== */
        const questionsData = EXAM_DATA.questionsData;

        // ── Utility: Fisher-Yates shuffle (non-mutating, returns new array) ──
        function shuffleArray(arr) {
            const result = arr.slice();
            for (let i = result.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [result[i], result[j]] = [result[j], result[i]];
            }
            return result;
        }

        // Bila ada SECTIONS, gunakan urutan soal dari sections (urutan asli, tidak diacak antar section).
        // Bila tidak ada sections, fallback ke seluruh soal seperti sebelumnya.
        (function initQuestionOrder() {
            const storageKey = 'nipponyume_cbt_order_' + (EXAM_DATA.namaUjian || 'exam');
            // Key terpisah untuk menyimpan urutan shuffle per section
            const sectionOrderKey = 'nipponyume_cbt_section_order_' + (EXAM_DATA.namaUjian || 'exam');

            if (SECTIONS.length > 0) {
                // ── Shuffle per section ──
                // Coba muat urutan yang sudah tersimpan dari sessionStorage.
                // Format: { [sectionId]: [id1, id2, ...] }
                let savedSectionOrder = null;
                try {
                    const raw = sessionStorage.getItem(sectionOrderKey);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        // Validasi: setiap section ada, panjang sama, semua ID valid
                        const isValid = parsed && typeof parsed === 'object' &&
                            SECTIONS.every(s => {
                                const arr = parsed[s.id];
                                return Array.isArray(arr) &&
                                    arr.length === s.questionIds.length &&
                                    arr.every(id => questionsData[id] !== undefined) &&
                                    s.questionIds.every(id => arr.includes(id));
                            });
                        if (isValid) savedSectionOrder = parsed;
                    }
                } catch (_) {}

                if (savedSectionOrder) {
                    // Pakai urutan tersimpan — urutan tidak berubah walau refresh
                    window._shuffledSectionOrder = savedSectionOrder;
                } else {
                    // Buat urutan shuffle baru sekali — Fisher-Yates per section
                    const newSectionOrder = {};
                    SECTIONS.forEach(s => {
                        newSectionOrder[s.id] = shuffleArray(s.questionIds);
                    });
                    window._shuffledSectionOrder = newSectionOrder;
                    try { sessionStorage.setItem(sectionOrderKey, JSON.stringify(newSectionOrder)); } catch (_) {}
                }

                // questionIds global = concat urutan shuffled dari semua section (urutan section tetap)
                const allIds = SECTIONS.reduce((acc, s) => acc.concat(window._shuffledSectionOrder[s.id]), []);
                window._questionIdsOrdered = allIds;
                return;
            }

            const base = Object.keys(questionsData).map(Number).sort((a, b) => a - b);

            if (EXAM_DATA.pengaturan && EXAM_DATA.pengaturan.acakUrutanSoal) {
                const saved = sessionStorage.getItem(storageKey);
                if (saved) {
                    try {
                        const parsed = JSON.parse(saved);
                        if (Array.isArray(parsed) && parsed.length === base.length &&
                            parsed.every(id => questionsData[id] !== undefined)) {
                            window._questionIdsOrdered = parsed;
                            return;
                        }
                    } catch (_) {}
                }
                const shuffled = base.slice();
                for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
                }
                sessionStorage.setItem(storageKey, JSON.stringify(shuffled));
                window._questionIdsOrdered = shuffled;
            } else {
                window._questionIdsOrdered = base;
            }
        })();

        let questionIds = window._questionIdsOrdered; // let — agar dapat diperbarui saat restore session
        const totalQuestions = questionIds.length;

        // Acak pilihan jawaban per soal — jika diaktifkan, simpan urutan ke sessionStorage
        // agar pindah soal dan refresh tidak mengubah pilihan yang sudah tampil.
        // Hasilnya: Map  id → [0,1,2,3] (indeks asli dalam urutan tampil baru).
        const _pilihanOrderMap = (function buildPilihanOrder() {
            const map = {};
            const enabled = EXAM_DATA.pengaturan && EXAM_DATA.pengaturan.acakPilihanJawaban;
            const storageKey = 'nipponyume_cbt_pilihan_' + (EXAM_DATA.namaUjian || 'exam');

            if (!enabled) {
                // Urutan asli: 0,1,2,... sesuai panjang pilihan masing-masing soal
                Object.keys(questionsData).forEach(id => {
                    map[id] = questionsData[id].pilihan.map((_, i) => i);
                });
                return map;
            }

            // Coba muat dari sessionStorage
            let saved = null;
            try { saved = JSON.parse(sessionStorage.getItem(storageKey)); } catch (_) {}

            const isValid = saved && typeof saved === 'object' &&
                Object.keys(questionsData).every(id => {
                    const order = saved[id];
                    const len = questionsData[id].pilihan.length;
                    return Array.isArray(order) && order.length === len &&
                        order.slice().sort((a, b) => a - b).every((v, i) => v === i);
                });

            if (isValid) return saved;

            // Buat urutan acak baru lalu simpan
            Object.keys(questionsData).forEach(id => {
                const len = questionsData[id].pilihan.length;
                const order = Array.from({ length: len }, (_, i) => i);
                for (let i = order.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [order[i], order[j]] = [order[j], order[i]];
                }
                map[id] = order;
            });
            try { sessionStorage.setItem(storageKey, JSON.stringify(map)); } catch (_) {}
            return map;
        })();

        // Kembalikan { pilihan, pilihanImg } dalam urutan tampil untuk soal id
        function getPilihanOrdered(id) {
            const data = questionsData[id];
            const order = _pilihanOrderMap[id] || data.pilihan.map((_, i) => i);
            return {
                pilihan: order.map(i => data.pilihan[i]),
                pilihanImg: order.map(i => (data.pilihanImg ? data.pilihanImg[i] : null)),
            };
        }

        let activeQuestionId = questionIds[0];
        let answers = {};   // { [id]: 'A' | string essay }
        let doubts = {};    // { [id]: true }
        let audioPlaysUsed = {}; // { [id]: count }
        let videoPlaysUsed = {}; // { [id]: count }
        let mediaCurrentTime = {}; // { [id]: { audio?: number, video?: number } } — posisi playback terakhir
        let remainingSeconds = EXAM_DATA.durasiMenit * 60;
        let timerInterval = null;
        let autosaveTimeout = null;
        let examSubmitted = false;

        /* ==========================================================================
           LOCALSTORAGE SESSION PERSISTENCE
           Key unik per ujian agar tidak bentrok dengan data aplikasi lain.
           ========================================================================== */
        const _SESSION_KEY = 'nipponyume_cbt_session_' + (EXAM_DATA.namaUjian || 'exam').replace(/\s+/g, '_');

        function saveSessionState() {
            if (examSubmitted) return;
            try {
                // Snapshot posisi playback media soal aktif sebelum menyimpan state,
                // tanpa memengaruhi playback (tidak pause) — hanya baca currentTime.
                const audioEl = document.querySelector('#audioBlockWrap .cap-audio-real');
                if (audioEl) {
                    if (!mediaCurrentTime[activeQuestionId]) mediaCurrentTime[activeQuestionId] = {};
                    mediaCurrentTime[activeQuestionId].audio = audioEl.currentTime;
                }
                const videoEl = document.querySelector('#videoBlockWrap .cvp-exam-video');
                if (videoEl) {
                    if (!mediaCurrentTime[activeQuestionId]) mediaCurrentTime[activeQuestionId] = {};
                    mediaCurrentTime[activeQuestionId].video = videoEl.currentTime;
                }
                const state = {
                    activeQuestionId,
                    activeSectionIndex,
                    answers,
                    doubts,
                    audioPlaysUsed,
                    videoPlaysUsed,
                    mediaCurrentTime,
                    remainingSeconds,
                    // Simpan urutan shuffle per section agar restore setelah refresh tetap sama
                    shuffledSectionOrder: window._shuffledSectionOrder || {},
                    examStarted: true,
                    savedAt: Date.now()
                };
                localStorage.setItem(_SESSION_KEY, JSON.stringify(state));
            } catch (e) { /* storage penuh atau private mode — abaikan */ }
        }

        function loadSessionState() {
            try {
                const raw = localStorage.getItem(_SESSION_KEY);
                if (!raw) return null;
                const state = JSON.parse(raw);
                if (!state || !state.examStarted) return null;
                return state;
            } catch (e) { return null; }
        }

        function clearSessionState() {
            try { localStorage.removeItem(_SESSION_KEY); } catch (e) {}
        }

        /* ==========================================================================
           FURIGANA PARSER (identik dengan Editor Ujian Admin)
           ========================================================================== */
        function parseFurigana(text) {
            if (!text) return '';
            let parsed = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
            parsed = parsed.replace(/\n/g, '<br>');
            parsed = parsed.replace(/\{([^|]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
            return parsed;
        }

        function formatDuration(seconds) {
            if (!isFinite(seconds) || isNaN(seconds)) return '00:00';
            const m = Math.floor(seconds / 60);
            const s = Math.floor(seconds % 60);
            return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        }

        function formatBytes(bytes) {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
            return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        }

        function formatHMS(totalSec) {
            const h = Math.floor(totalSec / 3600);
            const m = Math.floor((totalSec % 3600) / 60);
            const s = Math.floor(totalSec % 60);
            return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
        }

        /* ==========================================================================
           CUSTOM AUDIO PLAYER (mode terkunci untuk peserta — identik pola dengan admin)
           ========================================================================== */
        function setCapSeekFill(seekEl, pct) {
            pct = Math.max(0, Math.min(100, pct || 0));
            seekEl.style.background = `linear-gradient(to right, var(--primary) ${pct}%, var(--border) ${pct}%)`;
        }

        function initCustomAudioPlayer(audioEl, options) {
            if (!audioEl) return;
            const wrap = audioEl.nextElementSibling;
            if (!wrap || !wrap.classList.contains('cap')) return;

            const onLimitReached = options && options.onLimitReached;
            const playBtn = wrap.querySelector('.cap-btn');
            const curEl = wrap.querySelector('.cap-current');
            const durEl = wrap.querySelector('.cap-duration');
            const seek = wrap.querySelector('.cap-seek');
            let isDisabled = false;

            playBtn.addEventListener('click', () => {
                if (isDisabled || !audioEl.src) return;
                if (audioEl.paused) audioEl.play(); else audioEl.pause();
            });

            audioEl.addEventListener('play', () => playBtn.classList.add('is-playing'));
            audioEl.addEventListener('pause', () => playBtn.classList.remove('is-playing'));
            audioEl.addEventListener('ended', () => {
                playBtn.classList.remove('is-playing');
                if (onLimitReached) onLimitReached();
            });
            audioEl.addEventListener('loadedmetadata', () => { durEl.textContent = formatDuration(audioEl.duration); });
            audioEl.addEventListener('timeupdate', () => {
                curEl.textContent = formatDuration(audioEl.currentTime);
                const pct = audioEl.duration ? (audioEl.currentTime / audioEl.duration) * 100 : 0;
                seek.value = pct; setCapSeekFill(seek, pct);
            });

            // Progress bar: indikator saja, tidak bisa diklik/drag
            seek.setAttribute('tabindex', '-1');
            seek.style.pointerEvents = 'none';
            audioEl.addEventListener('ratechange', () => { if (audioEl.playbackRate !== 1) audioEl.playbackRate = 1; });
            audioEl.defaultPlaybackRate = 1; audioEl.playbackRate = 1;

            wrap._setDisabled = (val) => {
                isDisabled = val;
                playBtn.classList.toggle('is-disabled', val);
            };
        }

        /* ==========================================================================
           CUSTOM VIDEO PLAYER — CVP (diambil langsung dari Editor Ujian Admin)
           lockSeek: seek bar hanya sebagai indikator, tidak bisa di-drag (mode peserta)
           onEnded : callback setelah video selesai diputar (untuk hitung batas tonton)
           ========================================================================== */
        function initCustomVideoPlayer(videoEl, options) {
            if (!videoEl) return;
            const wrap = videoEl.nextElementSibling;
            if (!wrap || !wrap.classList.contains('cvp')) return;

            const onLimitReached = options && options.onLimitReached;

            const canvas  = wrap.querySelector('.cvp-canvas');
            const overlay = wrap.querySelector('.cvp-overlay');
            const bigPlay = wrap.querySelector('.cvp-big-play');
            const playBtn = wrap.querySelector('.cvp-play-btn');
            const curEl   = wrap.querySelector('.cap-current');
            const durEl   = wrap.querySelector('.cap-duration');
            const seek    = wrap.querySelector('.cap-seek');
            const ctx     = canvas ? canvas.getContext('2d') : null;
            let rafId     = null;

            // ── Kunci internal — satu-satunya sumber kebenaran apakah video boleh diputar ──
            let isDisabled = false;

            function tryPlay() {
                // Guard utama: semua jalur play harus lewat sini
                if (isDisabled || !videoEl.src) return;
                if (videoEl.paused || videoEl.ended) videoEl.play();
                else videoEl.pause();
            }

            function drawFrame() {
                if (!ctx || videoEl.paused || videoEl.ended) return;
                canvas.width  = videoEl.videoWidth  || canvas.offsetWidth;
                canvas.height = videoEl.videoHeight || canvas.offsetHeight;
                ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
                rafId = requestAnimationFrame(drawFrame);
            }
            function stopDraw() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

            function syncOverlay() {
                const paused = videoEl.paused || videoEl.ended || videoEl.readyState < 2;
                overlay.classList.toggle('show-overlay', paused);
            }

            // Semua titik masuk play funneled ke tryPlay()
            overlay.addEventListener('click', (e) => {
                if (e.target === bigPlay || bigPlay.contains(e.target)) return;
                tryPlay();
            });
            bigPlay.addEventListener('click', tryPlay);
            playBtn.addEventListener('click', tryPlay);

            videoEl.addEventListener('play', () => {
                if (isDisabled) { videoEl.pause(); return; }
                playBtn.classList.add('is-playing');
                overlay.classList.remove('show-overlay');
                drawFrame();
            });
            videoEl.addEventListener('playing', () => {
                if (!isDisabled) overlay.classList.remove('show-overlay');
            });
            videoEl.addEventListener('pause', () => {
                playBtn.classList.remove('is-playing');
                if (!videoEl.ended) syncOverlay();
                stopDraw();
            });
            videoEl.addEventListener('ended', () => {
                playBtn.classList.remove('is-playing');
                syncOverlay();
                stopDraw();
                // Hitung pemutaran selesai dan panggil callback — hanya sekali per ended nyata
                if (!isDisabled && onLimitReached) onLimitReached();
            });

            videoEl.addEventListener('loadedmetadata', () => {
                if (durEl) durEl.textContent = formatDuration(videoEl.duration);
                syncOverlay();
            });
            videoEl.addEventListener('timeupdate', () => {
                if (curEl) curEl.textContent = formatDuration(videoEl.currentTime);
                const pct = videoEl.duration ? (videoEl.currentTime / videoEl.duration) * 100 : 0;
                if (seek) { seek.value = pct; setCapSeekFill(seek, pct); }
            });

            // Seek bar: indikator saja — tidak bisa di-drag (mode peserta)
            seek.setAttribute('tabindex', '-1');
            seek.setAttribute('aria-readonly', 'true');
            seek.style.pointerEvents = 'none';
            // Kunci playback speed di 1×
            videoEl.addEventListener('ratechange', () => {
                if (videoEl.playbackRate !== 1) videoEl.playbackRate = 1;
            });
            videoEl.defaultPlaybackRate = 1;
            videoEl.playbackRate = 1;

            // Cegah klik kanan (download) pada elemen video tersembunyi
            videoEl.addEventListener('contextmenu', e => e.preventDefault());

            // ── API publik — identik pola _setDisabled audio player ──
            // Dipanggil dari renderQuestion saat jatah tonton habis.
            // Melakukan: pause video, kunci semua interaksi play, tampilkan state visual terkunci.
            wrap._setDisabled = (val) => {
                isDisabled = val;
                if (val) {
                    // Paksa berhenti jika sedang diputar
                    if (!videoEl.paused) videoEl.pause();
                    // Kembalikan ke awal supaya seek bar menunjukkan 0 (video sudah "dikembalikan")
                    videoEl.currentTime = 0;
                }
                // CSS: overlay + big-play + play-btn + seluruh kontrol terkunci sekaligus
                wrap.classList.toggle('is-disabled', val);
                // Overlay tetap tampil di atas layar agar tidak ada cara klik area video
                if (val && overlay) overlay.classList.add('show-overlay');
            };

            // Reset state awal
            if (overlay) overlay.classList.add('show-overlay');
        }

        /* ==========================================================================
           RENDER: NAVIGASI NOMOR SOAL
           ========================================================================== */
        function renderQNav() {
            const grid = document.getElementById('qnavGrid');
            grid.innerHTML = '';

            // Jika ada sections: tampilkan semua soal di section aktif saja
            const displayIds = SECTIONS.length > 0
                ? getSectionQuestionIds(activeSectionIndex)
                : questionIds;

            displayIds.forEach((id, loopIdx) => {
                // Nomor tampil: offset global berdasarkan soal sebelum section ini
                const globalIdx = questionIds.indexOf(id);
                const isAnswered = isQuestionAnswered(id);
                const isDoubt = !!doubts[id];
                const isActive = id === activeQuestionId;
                const btn = document.createElement('button');
                btn.className = 'qnav-item' + (isAnswered ? ' is-answered' : '') + (isDoubt ? ' is-doubt' : '') + (isActive ? ' is-active' : '');
                btn.textContent = globalIdx + 1;
                btn.addEventListener('click', () => goToQuestion(id));
                grid.appendChild(btn);
            });

            const answeredCount = questionIds.filter(isQuestionAnswered).length;
            const doubtCount = questionIds.filter(id => doubts[id]).length;
            document.getElementById('sumAnswered').textContent = `${answeredCount} / ${totalQuestions}`;
            document.getElementById('sumDoubt').textContent = doubtCount;

            const pct = totalQuestions ? Math.round((answeredCount / totalQuestions) * 100) : 0;
            document.getElementById('examProgressLabel').textContent = `${answeredCount} dari ${totalQuestions} soal dijawab`;
            document.getElementById('examProgressFill').style.width = pct + '%';
            document.getElementById('examProgressText').textContent = `${answeredCount} / ${totalQuestions} terjawab`;
            const pctEl = document.getElementById('examProgressPct');
            if (pctEl) pctEl.textContent = pct + '%';

            // Update section indicator
            renderSectionIndicator();
        }

        function isQuestionAnswered(id) {
            const ans = answers[id];
            if (ans === undefined || ans === null) return false;
            if (typeof ans === 'string') return ans.trim() !== '';
            return true;
        }

        /* ==========================================================================
           SCORING — hanya dijalankan saat tampilkanNilaiSetelahUjian === true.
           Kunci jawaban (kunciJawaban) pada soal PG harus mengacu ke huruf
           jawaban SEBELUM acak pilihan, karena answers[] menyimpan huruf
           berdasarkan urutan tampil (setelah acak). Konversi dilakukan via
           _pilihanOrderMap agar scoring konsisten.
           Essay tidak dinilai otomatis — ditandai sebagai pending.
           ========================================================================== */
        function calculateScore() {
            let totalNilai     = 0; // total bobot semua soal (tanpa essay)
            let perolehanNilai = 0; // bobot yang berhasil dijawab benar
            let benar          = 0;
            let salah          = 0;
            let esayCount      = 0; // essay: pending penilaian manual
            let tidakDijawab   = 0;

            questionIds.forEach(id => {
                const data = questionsData[id];
                if (!data) return;

                if (data.tipe === 'essay') {
                    esayCount++;
                    return; // essay tidak dinilai otomatis
                }

                // PG: bandingkan jawaban peserta dengan kunciJawaban
                const nilaiSoal = typeof data.nilai === 'number' ? data.nilai : 0;
                totalNilai += nilaiSoal;

                if (!isQuestionAnswered(id)) {
                    tidakDijawab++;
                    salah++;
                    return;
                }

                // Kunci jawaban mengacu ke pilihan ASLI (sebelum diacak).
                // Jawaban peserta (answers[id]) = huruf berdasarkan urutan TAMPIL.
                // Konversi: cari indeks asli dari huruf tampil, lalu cek apakah
                // huruf asli tersebut cocok dengan kunciJawaban.
                const kunci = data.kunciJawaban; // 'A','B','C','D' — indeks pilihan asli
                if (!kunci) { salah++; return; }

                const jawabanTampil = answers[id]; // huruf sesuai urutan tampil (setelah acak)
                const orderArr = _pilihanOrderMap[id]; // [origIdx0, origIdx1, ...] dalam urutan tampil

                let jawabanAsli = jawabanTampil; // fallback jika tidak ada order map
                if (orderArr && orderArr.length) {
                    // Huruf tampil → indeks tampil (0-based)
                    const idxTampil = jawabanTampil.charCodeAt(0) - 65; // 'A'→0, 'B'→1, …
                    // Indeks tampil → indeks asli
                    const origIdx = orderArr[idxTampil];
                    // Indeks asli → huruf asli
                    jawabanAsli = String.fromCharCode(65 + origIdx);
                }

                if (jawabanAsli === kunci) {
                    benar++;
                    perolehanNilai += nilaiSoal;
                } else {
                    salah++;
                }
            });

            // Nilai akhir: persentase dari bobot soal PG yang dapat dinilai
            // Essay tidak masuk denominator (dinilai manual oleh Sensei)
            const nilaiAkhir = totalNilai > 0
                ? Math.round((perolehanNilai / totalNilai) * 100)
                : 0;

            return {
                nilaiAkhir,      // 0–100
                perolehanNilai,  // bobot diraih
                totalNilai,      // total bobot PG
                benar,
                salah,
                esayCount,
                tidakDijawab,
                lulus: nilaiAkhir >= (EXAM_DATA.passingGrade || 0),
                passingGrade: EXAM_DATA.passingGrade || 0,
            };
        }

        /* Inject hasil ke dalam successModal atau timeUpModal sebelum ditampilkan.
           Hanya dipanggil saat tampilkanNilaiSetelahUjian === true.           */
        function showExamResult(modalId) {
            const result = calculateScore();
            const modal  = document.getElementById(modalId);
            if (!modal) return;

            const card = modal.querySelector('.modal-card, .success-modal-card');
            if (!card) return;

            // Hapus blok hasil lama jika ada (idempotent)
            const existing = card.querySelector('.exam-result-block');
            if (existing) existing.remove();

            const statusClass  = result.lulus ? 'result-status--lulus'  : 'result-status--tidak-lulus';
            const statusLabel  = result.lulus ? 'LULUS'                  : 'TIDAK LULUS';
            const scoreColor   = result.lulus ? 'var(--success, #34a853)' : 'var(--danger, #d93025)';

            const esayNote = result.esayCount > 0
                ? `<p class="result-essay-note">* ${result.esayCount} soal essay dinilai terpisah oleh Sensei</p>`
                : '';

            const block = document.createElement('div');
            block.className = 'exam-result-block';
            block.innerHTML = `
                <div class="result-score-ring" style="--score-color:${scoreColor};">
                    <svg viewBox="0 0 80 80" class="result-ring-svg">
                        <circle class="result-ring-track" cx="40" cy="40" r="34"/>
                        <circle class="result-ring-fill" cx="40" cy="40" r="34"
                            style="stroke:${scoreColor}; stroke-dashoffset:${Math.round(213.6 - (result.nilaiAkhir / 100) * 213.6)};"/>
                    </svg>
                    <div class="result-score-inner">
                        <span class="result-score-num">${result.nilaiAkhir}</span>
                        <span class="result-score-label">/ 100</span>
                    </div>
                </div>
                <div class="result-status-badge ${statusClass}">${statusLabel}</div>
                <div class="result-stats-row">
                    <div class="result-stat">
                        <span class="result-stat-num result-stat--benar">${result.benar}</span>
                        <span class="result-stat-desc">Benar</span>
                    </div>
                    <div class="result-stat-sep"></div>
                    <div class="result-stat">
                        <span class="result-stat-num result-stat--salah">${result.salah}</span>
                        <span class="result-stat-desc">Salah</span>
                    </div>
                    <div class="result-stat-sep"></div>
                    <div class="result-stat">
                        <span class="result-stat-num">${result.tidakDijawab}</span>
                        <span class="result-stat-desc">Kosong</span>
                    </div>
                </div>
                <div class="result-passing-note">KKM: ${result.passingGrade}</div>
                ${esayNote}`;

            // Sisipkan setelah checkmark/icon, sebelum judul modal
            const title = card.querySelector('.modal-title, .success-modal-title');
            if (title) {
                card.insertBefore(block, title);
            } else {
                card.appendChild(block);
            }
        }

        /* ==========================================================================
           RENDER: SOAL AKTIF
           ========================================================================== */
        /* ==========================================================================
           RENDER — ARSITEKTUR GRANULAR
           renderQuestion()  : full mount saat ganti soal — media di-mount sekali,
                               diidentifikasi oleh data-question-id di wrapper-nya.
           renderAnswerArea(): hanya re-render pilihan / essay, tidak menyentuh media.
           renderDoubtButton(): hanya toggle class tombol ragu-ragu.

           Pemisahan ini memastikan memilih jawaban atau menekan ragu-ragu TIDAK
           pernah menyebabkan elemen <audio>/<video> dibuat ulang atau currentTime
           dikembalikan ke 0.
           ========================================================================== */

        /* ── 1. Hanya tombol ragu-ragu ── */
        function renderDoubtButton() {
            const btnRagu = document.getElementById('btnRaguRagu');
            if (btnRagu) btnRagu.classList.toggle('is-active', !!doubts[activeQuestionId]);
        }

        /* ── 2. Hanya area jawaban (pilihan PG atau textarea essay) ── */
        function renderAnswerArea() {
            const data = questionsData[activeQuestionId];
            if (!data) return;
            const answerWrap = document.getElementById('answerAreaWrap');

            if (data.tipe === 'pg') {
                const list = document.createElement('div');
                list.className = 'choices-list';
                const { pilihan: orderedPilihan, pilihanImg: orderedImg } = getPilihanOrdered(activeQuestionId);
                orderedPilihan.forEach((teks, i) => {
                    const hasText = (teks || '').trim() !== '';
                    const choiceImg = orderedImg ? orderedImg[i] : null;
                    const hasImg = choiceImg !== null && choiceImg !== undefined;
                    if (!hasText && !hasImg) return;

                    const letter = String.fromCharCode(65 + i);
                    const isSelected = answers[activeQuestionId] === letter;

                    const opt = document.createElement('label');
                    opt.className = 'choice-option' + (isSelected ? ' is-selected' : '');
                    let contentHtml = '<div class="choice-content">';
                    if (hasText) contentHtml += `<div class="choice-text">${parseFurigana(teks)}</div>`;
                    if (hasImg) {
                        const src = (typeof choiceImg === 'object' && choiceImg.url) ? choiceImg.url : '';
                        contentHtml += `<img class="choice-img" src="${src}" alt="Gambar pilihan ${letter}">`;
                    }
                    contentHtml += '</div>';

                    opt.innerHTML = `
                        <input type="radio" name="jawaban_pg" value="${letter}" ${isSelected ? 'checked' : ''}>
                        <div class="choice-letter">${letter}</div>
                        ${contentHtml}
                        <div class="choice-check"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline></svg></div>`;

                    opt.addEventListener('click', () => selectChoice(letter));
                    list.appendChild(opt);
                });
                answerWrap.innerHTML = '';
                answerWrap.appendChild(list);
            } else {
                // Essay — hanya buat ulang jika textarea belum ada untuk soal ini
                // (mencegah kehilangan focus saat mengetik)
                const existing = answerWrap.querySelector('#essayInput');
                if (existing) return; // textarea sudah ada, tidak perlu rebuild

                const wrap = document.createElement('div');
                const currentVal = answers[activeQuestionId] || '';
                wrap.innerHTML = `
                    <textarea class="form-control essay-answer-area" id="essayInput" placeholder="Ketik jawaban Anda di sini...">${currentVal}</textarea>
                    <div class="essay-meta"><span>Jawaban Essay akan dinilai oleh Sensei</span><span id="essayCharCount">${currentVal.length} karakter</span></div>`;
                answerWrap.innerHTML = '';
                answerWrap.appendChild(wrap);

                const textarea = document.getElementById('essayInput');
                textarea.addEventListener('input', () => {
                    answers[activeQuestionId] = textarea.value;
                    document.getElementById('essayCharCount').textContent = `${textarea.value.length} karakter`;
                    renderQNav();
                    updateBottomNavButtons(); // sync tombol section/submit segera
                    triggerAutosave();
                });
            }
        }

        /* ── 3a. Mount blok audio — dipanggil dari renderQuestion() ──
           Sentinel data-question-id memastikan elemen <audio> tidak dibuat ulang
           jika soal yang sama dirender ulang. */
        function mountAudioBlock(questionId, data) {
            const audioWrap = document.getElementById('audioBlockWrap');
            if (audioWrap.dataset.questionId === String(questionId)) return;

            // Soal berbeda — teardown lama, mount baru
            audioWrap.innerHTML = '';
            audioWrap.dataset.questionId = questionId;

            if (!data.audio || !data.hasAudioFile) return;

            const maxPutar = data.maxPutarAudio || '1';
            const used = audioPlaysUsed[questionId] || 0;
            const isUnlimited = maxPutar === 'unlimited';
            const remainingPlays = isUnlimited ? null : Math.max(0, parseInt(maxPutar, 10) - used);
            const labelSisa = isUnlimited ? 'Tanpa batas putar' : `Sisa ${remainingPlays}x putar`;

            const block = document.createElement('div');
            block.className = 'audio-block';
            block.innerHTML = `
                        <div class="audio-block-label">
                            <span>Audio Soal</span>
                            <span class="audio-plays-left" id="audioPlaysLeftLabel">${labelSisa}</span>
                        </div>
                        <audio class="cap-audio-real" preload="metadata" style="display:none;" src="${data.audioUrl}"></audio>
                        <div class="cap" id="capExam">
                            <button type="button" class="cap-btn" aria-label="Putar audio">
                                <svg class="icon cap-icon-play" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                <svg class="icon cap-icon-pause" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                            </button>
                            <span class="cap-time cap-current">0:00</span>
                            <div class="cap-seek-wrap"><input type="range" class="cap-seek" min="0" max="100" value="0" step="0.1"></div>
                            <span class="cap-time cap-duration">0:00</span>
                        </div>`;
            audioWrap.appendChild(block);

            const audioEl = block.querySelector('.cap-audio-real');
            initCustomAudioPlayer(audioEl, {
                onLimitReached: () => {
                    if (isUnlimited) return;
                    audioPlaysUsed[questionId] = (audioPlaysUsed[questionId] || 0) + 1;
                    const left = Math.max(0, parseInt(maxPutar, 10) - audioPlaysUsed[questionId]);
                    const lbl = document.getElementById('audioPlaysLeftLabel');
                    if (lbl) lbl.textContent = `Sisa ${left}x putar`;
                    if (left <= 0) {
                        const cap = block.querySelector('.cap');
                        if (cap && cap._setDisabled) cap._setDisabled(true);
                    }
                }
            });
            if (!isUnlimited && remainingPlays <= 0) {
                const cap = block.querySelector('.cap');
                if (cap && cap._setDisabled) cap._setDisabled(true);
            }
            // ── Restore posisi playback terakhir (jika ada) ──
            const savedAudioTime = mediaCurrentTime[questionId] && mediaCurrentTime[questionId].audio;
            if (savedAudioTime > 0) {
                // Restore setelah metadata tersedia; jika sudah siap langsung set.
                // Gunakan loadeddata sebagai fallback agar currentTime tidak diabaikan.
                // Tidak memanggil play() — hanya posisi, bukan autoplay.
                const restoreAudio = () => {
                    audioEl.currentTime = savedAudioTime;
                };
                if (audioEl.readyState >= 1) {
                    // HAVE_METADATA atau lebih — aman di-set langsung
                    restoreAudio();
                } else {
                    audioEl.addEventListener('loadedmetadata', restoreAudio, { once: true });
                    // Fallback: beberapa browser butuh loadeddata sebelum menerima assignment
                    audioEl.addEventListener('loadeddata', () => {
                        if (Math.abs(audioEl.currentTime - savedAudioTime) > 0.5) {
                            audioEl.currentTime = savedAudioTime;
                        }
                    }, { once: true });
                }
            }
        }

        /* ── 3b. Mount blok video — dipanggil dari renderQuestion() ──
           Sentinel data-question-id memastikan elemen <video> tidak dibuat ulang
           jika soal yang sama dirender ulang. */
        function mountVideoBlock(questionId, data) {
            const videoWrapEl = document.getElementById('videoBlockWrap');
            const mountedVideoId = videoWrapEl.dataset.questionId;
            if (mountedVideoId !== String(questionId)) {
                videoWrapEl.innerHTML = '';
                videoWrapEl.dataset.questionId = questionId;

                if (data.video && data.hasVideoFile && data.videoUrl) {
                    const maxTonton = data.maxPutarVideo || '1';
                    const isUnlimitedV = maxTonton === 'unlimited';
                    const usedV = videoPlaysUsed[questionId] || 0;
                    const remainingV = isUnlimitedV ? null : Math.max(0, parseInt(maxTonton, 10) - usedV);
                    const labelSisaV = isUnlimitedV ? 'Tanpa batas tonton' : `Sisa ${remainingV}x tonton`;

                    const vBlock = document.createElement('div');
                    vBlock.className = 'video-block';
                    vBlock.innerHTML = `
                        <div class="video-block-label">
                            <span>Video Soal</span>
                            <span class="video-block-meta" id="videoPlaysLeftLabel">${labelSisaV}</span>
                        </div>
                        <video class="cvp-exam-video" preload="metadata" style="display:none;" src="${data.videoUrl}"></video>
                        <div class="cvp" id="cvpExam">
                            <div class="cvp-screen-wrap">
                                <canvas class="cvp-canvas" id="cvpExamCanvas"></canvas>
                                <div class="cvp-overlay show-overlay" id="cvpExamOverlay">
                                    <button type="button" class="cvp-big-play" id="cvpExamBigPlay" aria-label="Putar video">
                                        <svg viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                    </button>
                                </div>
                            </div>
                            <div class="cvp-controls">
                                <button type="button" class="cap-btn cvp-play-btn" id="cvpExamPlayBtn" aria-label="Putar video">
                                    <svg class="icon cap-icon-play" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                    <svg class="icon cap-icon-pause" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                                </button>
                                <span class="cap-time cap-current" id="cvpExamCurrent">0:00</span>
                                <div class="cap-seek-wrap">
                                    <input type="range" class="cap-seek" id="cvpExamSeek" min="0" max="100" value="0" step="0.1">
                                </div>
                                <span class="cap-time cap-duration" id="cvpExamDuration">0:00</span>
                            </div>
                        </div>`;
                    videoWrapEl.appendChild(vBlock);

                    const videoEl = vBlock.querySelector('.cvp-exam-video');
                    initCustomVideoPlayer(videoEl, {
                        onLimitReached: () => {
                            if (isUnlimitedV) return;
                            videoPlaysUsed[questionId] = (videoPlaysUsed[questionId] || 0) + 1;
                            const left = Math.max(0, parseInt(maxTonton, 10) - videoPlaysUsed[questionId]);
                            const labelEl = document.getElementById('videoPlaysLeftLabel');
                            if (labelEl) {
                                labelEl.textContent = left > 0 ? `Sisa ${left}x tonton` : 'Batas tonton habis';
                                labelEl.classList.toggle('is-exhausted', left <= 0);
                            }
                            if (left <= 0) {
                                const cvp = vBlock.querySelector('.cvp');
                                if (cvp && cvp._setDisabled) cvp._setDisabled(true);
                            }
                        }
                    });
                    if (!isUnlimitedV && remainingV <= 0) {
                        const labelEl = vBlock.querySelector('#videoPlaysLeftLabel');
                        if (labelEl) { labelEl.textContent = 'Batas tonton habis'; labelEl.classList.add('is-exhausted'); }
                        const cvp = vBlock.querySelector('.cvp');
                        if (cvp && cvp._setDisabled) cvp._setDisabled(true);
                    }
                    // ── Restore posisi playback terakhir (jika ada) ──
                    const savedVideoTime = mediaCurrentTime[questionId] && mediaCurrentTime[questionId].video;
                    if (savedVideoTime > 0) {
                        // Restore setelah metadata tersedia; jika sudah siap langsung set.
                        // Gunakan loadeddata sebagai fallback agar currentTime tidak diabaikan.
                        // Tidak memanggil play() — hanya posisi, bukan autoplay.
                        const restoreVideo = () => {
                            videoEl.currentTime = savedVideoTime;
                        };
                        if (videoEl.readyState >= 1) {
                            // HAVE_METADATA atau lebih — aman di-set langsung
                            restoreVideo();
                        } else {
                            videoEl.addEventListener('loadedmetadata', restoreVideo, { once: true });
                            // Fallback: beberapa browser butuh loadeddata sebelum menerima assignment
                            videoEl.addEventListener('loadeddata', () => {
                                if (Math.abs(videoEl.currentTime - savedVideoTime) > 0.5) {
                                    videoEl.currentTime = savedVideoTime;
                                }
                            }, { once: true });
                        }
                    }
                }
            }
        }

        /* ── 3c. Mount teks soal + gambar — dipanggil dari renderQuestion() ──
           Selalu overwrite innerHTML; tidak ada sentinel karena body selalu diperbarui. */
        function mountQuestionBody(data) {
            const bodyWrap = document.getElementById('questionBodyWrap');
            const questionHtml = `<div class="question-text">${parseFurigana(data.pertanyaan)}</div>`;
            const imgHtml = (data.hasImage && data.imgUrl) ? `<img class="question-image" src="${data.imgUrl}" alt="Gambar soal">` : '';
            if (data.hasImage && data.imgUrl && data.imgPosition === 'atas') {
                bodyWrap.innerHTML = imgHtml + questionHtml;
            } else {
                bodyWrap.innerHTML = questionHtml + imgHtml;
            }
        }

        /* ── 3. Full render — dipanggil HANYA saat berpindah soal ──
           Sentinel data-question-id memastikan blok media tidak dibuat ulang
           jika renderQuestion() dipanggil dua kali berturut-turut untuk soal
           yang sama (defensive guard). */
        function renderQuestion() {
            const data = questionsData[activeQuestionId];
            if (!data) return;
            const idx = questionIds.indexOf(activeQuestionId);

            document.getElementById('questionNumberTag').textContent = `Soal No. ${idx + 1}`;
            document.getElementById('bottomNavProgress').textContent = `Soal ${idx + 1} dari ${totalQuestions}`;

            renderDoubtButton();

            /* ── Audio: mount sekali per soal ── */
            mountAudioBlock(activeQuestionId, data);

            /* ── Video: mount sekali per soal ── */
            mountVideoBlock(activeQuestionId, data);

            /* ── Teks soal + gambar ── */
            mountQuestionBody(data);

            /* ── Area jawaban ── */
            renderAnswerArea();

            updateBottomNavButtons();
        }

        function updateBottomNavButtons() {
            const btnNext = document.getElementById('btnNextSoal');
            const btnSubmit = document.getElementById('btnOpenSubmit');
            const btnNextSection = document.getElementById('btnNextSection');

            if (SECTIONS.length > 0) {
                // Mode section
                const sectionIds = getSectionQuestionIds(activeSectionIndex);
                const idxInSection = sectionIds.indexOf(activeQuestionId);
                const isLastInSection = idxInSection >= sectionIds.length - 1;
                const isLastSection = activeSectionIndex >= TOTAL_SECTIONS - 1;
                const sectionDone = isSectionComplete(activeSectionIndex);

                // Prev: disable di soal pertama section ini
                document.getElementById('btnPrevSoal').disabled = idxInSection <= 0;

                if (isLastInSection) {
                    // Soal terakhir di section
                    btnNext.style.display = 'none';
                    if (isLastSection) {
                        // Section terakhir → Kirim Ujian
                        btnNextSection.style.display = 'none';
                        btnSubmit.style.display = '';
                        // Submit hanya aktif jika section selesai
                        btnSubmit.disabled = !sectionDone;
                        btnSubmit.title = sectionDone ? '' : 'Jawab semua soal section ini terlebih dahulu';
                    } else {
                        // Bukan section terakhir → Lanjut ke Section Berikutnya
                        btnSubmit.style.display = 'none';
                        btnNextSection.style.display = '';
                        btnNextSection.disabled = !sectionDone;
                        btnNextSection.title = sectionDone ? '' : 'Jawab semua soal section ini terlebih dahulu';
                        // Update tampilan tombol jika belum/sudah selesai
                        btnNextSection.classList.toggle('is-ready', sectionDone);
                    }
                } else {
                    // Bukan soal terakhir dalam section
                    btnNextSection.style.display = 'none';
                    btnSubmit.style.display = 'none';
                    btnNext.style.display = '';
                    btnNext.disabled = false;
                }
            } else {
                // Mode tanpa section (fallback lama)
                const idx = questionIds.indexOf(activeQuestionId);
                const isLast = idx >= totalQuestions - 1;
                document.getElementById('btnPrevSoal').disabled = idx <= 0;

                if (isLast) {
                    btnNext.style.display = 'none';
                    btnNextSection.style.display = 'none';
                    btnSubmit.style.display = '';
                } else {
                    btnNext.style.display = '';
                    btnNext.disabled = false;
                    btnNextSection.style.display = 'none';
                    btnSubmit.style.display = 'none';
                }
            }
        }

        /* ── Simpan posisi playback media soal aktif sebelum meninggalkan soal ──
           Dipanggil HANYA dari goToQuestion() dan advanceToNextSection()
           agar perubahan jawaban / ragu-ragu tidak menyentuh posisi ini. */
        function saveMediaCurrentTime() {
            if (!mediaCurrentTime[activeQuestionId]) {
                mediaCurrentTime[activeQuestionId] = {};
            }
            // Audio
            const audioEl = document.querySelector('#audioBlockWrap .cap-audio-real');
            if (audioEl) {
                if (!audioEl.paused) audioEl.pause();           // pause dulu
                mediaCurrentTime[activeQuestionId].audio = audioEl.currentTime;
            }
            // Video
            const videoEl = document.querySelector('#videoBlockWrap .cvp-exam-video');
            if (videoEl) {
                if (!videoEl.paused && !videoEl.ended) videoEl.pause(); // pause dulu
                mediaCurrentTime[activeQuestionId].video = videoEl.currentTime;
            }
        }

        function goToQuestion(id) {
            if (id === activeQuestionId) return;
            // Cegah lompat ke soal di luar section aktif
            if (SECTIONS.length > 0 && !isQuestionInActiveSection(id)) return;
            saveMediaCurrentTime();   // ← simpan posisi sebelum pindah
            activeQuestionId = id;
            saveSessionState();       // ← persist soal aktif
            renderQuestion();
            renderQNav();
            document.querySelector('.question-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function prevSoal() {
            if (SECTIONS.length > 0) {
                const sIds = getSectionQuestionIds(activeSectionIndex);
                const idx = sIds.indexOf(activeQuestionId);
                if (idx > 0) goToQuestion(sIds[idx - 1]);
            } else {
                const idx = questionIds.indexOf(activeQuestionId);
                if (idx > 0) goToQuestion(questionIds[idx - 1]);
            }
        }

        function nextSoal() {
            if (SECTIONS.length > 0) {
                const sIds = getSectionQuestionIds(activeSectionIndex);
                const idx = sIds.indexOf(activeQuestionId);
                if (idx < sIds.length - 1) goToQuestion(sIds[idx + 1]);
            } else {
                const idx = questionIds.indexOf(activeQuestionId);
                if (idx < totalQuestions - 1) goToQuestion(questionIds[idx + 1]);
            }
        }

        /* ── SECTION NAVIGATION ── */
        function advanceToNextSection() {
            if (activeSectionIndex >= TOTAL_SECTIONS - 1) return;
            saveMediaCurrentTime();   // ← simpan posisi sebelum pindah section
            activeSectionIndex++;
            const newSectionIds = getSectionQuestionIds(activeSectionIndex);
            activeQuestionId = newSectionIds[0];
            saveSessionState();       // ← persist section & soal aktif
            renderQuestion();
            renderQNav();
            // Scroll ke atas panel soal
            const qPanel = document.querySelector('.question-panel');
            if (qPanel) qPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        // Tombol Lanjut ke Section Berikutnya (langsung, tanpa konfirmasi)
        document.getElementById('btnNextSection').addEventListener('click', () => {
            if (!isSectionComplete(activeSectionIndex)) return;
            showSectionCompleteOverlay();
        });

        // Overlay konfirmasi pindah section
        function showSectionCompleteOverlay() {
            const section = getActiveSection();
            const isLast = activeSectionIndex >= TOTAL_SECTIONS - 1;
            const overlay = document.getElementById('sectionCompleteOverlay');
            document.getElementById('sectionCompleteTitle').textContent =
                `${section.nama} — Selesai!`;
            const nextSection = SECTIONS[activeSectionIndex + 1];
            document.getElementById('sectionCompleteDesc').textContent =
                nextSection
                    ? `Semua soal di section ini sudah dijawab. Kamu bisa lanjut ke section berikutnya: "${nextSection.nama}".`
                    : 'Semua soal sudah dijawab. Kamu siap mengirim ujian.';
            overlay.classList.add('show');
        }

        document.getElementById('btnReviewSection').addEventListener('click', () => {
            document.getElementById('sectionCompleteOverlay').classList.remove('show');
        });

        document.getElementById('btnConfirmNextSection').addEventListener('click', () => {
            document.getElementById('sectionCompleteOverlay').classList.remove('show');
            advanceToNextSection();
        });

        document.getElementById('btnPrevSoal').addEventListener('click', prevSoal);
        document.getElementById('btnNextSoal').addEventListener('click', nextSoal);

        document.getElementById('btnRaguRagu').addEventListener('click', () => {
            doubts[activeQuestionId] = !doubts[activeQuestionId];
            renderDoubtButton(); // hanya toggle class — media tidak disentuh
            renderQNav();
            triggerAutosave();
        });

        /* ==========================================================================
           AUTOSAVE (pola indikator identik dengan Editor Ujian Admin)
           ========================================================================== */
        let _autosaveHideTimer = null;

        function triggerAutosave() {
            const el = document.getElementById('autosaveStatus');
            clearTimeout(autosaveTimeout);
            clearTimeout(_autosaveHideTimer);

            // Simpan state ke localStorage segera
            saveSessionState();

            // Phase 1: "Menyimpan..."
            el.className = 'autosave-indicator is-saving is-visible';
            el.innerHTML = `<svg class="icon icon-sm" style="animation:spin 0.8s linear infinite;flex-shrink:0;" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Menyimpan...`;

            // Phase 2: "✔ Tersimpan" after 500ms
            autosaveTimeout = setTimeout(() => {
                el.className = 'autosave-indicator is-saved is-visible';
                el.innerHTML = `<svg class="icon icon-sm" style="flex-shrink:0;" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Tersimpan`;

                // Phase 3: fade out after 2s
                _autosaveHideTimer = setTimeout(() => {
                    el.classList.remove('is-visible');
                    setTimeout(() => {
                        el.className = 'autosave-indicator';
                    }, 380);
                }, 2000);
            }, 500);
        }

        /* ==========================================================================
           TIMER COUNTDOWN
           ========================================================================== */
        function startTimer() {
            updateTimerDisplay();
            let _timerTickCount = 0;
            timerInterval = setInterval(() => {
                if (examSubmitted) return;
                remainingSeconds--;
                _timerTickCount++;
                if (remainingSeconds <= 0) {
                    remainingSeconds = 0;
                    updateTimerDisplay();
                    clearInterval(timerInterval);
                    handleTimeUp();
                    return;
                }
                updateTimerDisplay();
                // Simpan timer ke localStorage setiap 10 detik
                if (_timerTickCount % 10 === 0) saveSessionState();
            }, 1000);
        }

        /* ── CIRCULAR TIMER RING ── */
        const _timerCanvas = document.getElementById('timerCanvas');
        const _timerCtx = _timerCanvas ? _timerCanvas.getContext('2d') : null;
        let _totalSeconds = EXAM_DATA.durasiMenit * 60;

        function drawTimerRing(fraction, color, trackColor) {
            if (!_timerCtx) return;
            const dpr = window.devicePixelRatio || 1;
            const size = 32;
            _timerCanvas.width = size * dpr;
            _timerCanvas.height = size * dpr;
            _timerCanvas.style.width = size + 'px';
            _timerCanvas.style.height = size + 'px';
            _timerCtx.scale(dpr, dpr);

            const cx = size / 2, cy = size / 2, r = size / 2 - 5;
            const stroke = Math.max(4, size * 0.075);

            // Track
            _timerCtx.clearRect(0, 0, size, size);
            _timerCtx.beginPath();
            _timerCtx.arc(cx, cy, r, 0, Math.PI * 2);
            _timerCtx.strokeStyle = trackColor;
            _timerCtx.lineWidth = stroke;
            _timerCtx.stroke();

            // Ring — counter-clockwise: start from top (−π/2), go counter-clockwise
            if (fraction > 0) {
                const startAngle = -Math.PI / 2;
                const endAngle = startAngle - fraction * Math.PI * 2; // counter-clockwise
                _timerCtx.beginPath();
                _timerCtx.arc(cx, cy, r, startAngle, endAngle, true); // anticlockwise=true
                _timerCtx.strokeStyle = color;
                _timerCtx.lineWidth = stroke;
                _timerCtx.lineCap = 'round';
                _timerCtx.stroke();
            }

            // Reset transform for next call
            _timerCtx.setTransform(1, 0, 0, 1, 0, 0);
        }

        function updateTimerDisplay() {
            const el = document.getElementById('examTimer');
            document.getElementById('examTimerText').textContent = formatHMS(remainingSeconds);
            el.classList.remove('is-warning', 'is-danger');

            let ringColor, trackColor;
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

            if (remainingSeconds <= 300) { // ≤5 min → red
                el.classList.add('is-danger');
                ringColor = '#FF3B30';
                trackColor = isDark ? '#3a1a1a' : '#ffe5e3';
            } else if (remainingSeconds <= 900) { // ≤15 min → orange
                el.classList.add('is-warning');
                ringColor = '#FF9500';
                trackColor = isDark ? '#2e2400' : '#fff3da';
            } else {
                ringColor = '#1A73E8';
                trackColor = isDark ? '#1a2640' : '#e8f0fd';
            }

            const fraction = _totalSeconds > 0 ? remainingSeconds / _totalSeconds : 0;
            drawTimerRing(fraction, ringColor, trackColor);
        }

        /* ── JAM REALTIME ── */
        function updateRealtimeClock() {
            const el = document.getElementById('examTimerClock');
            if (!el) return;
            const now = new Date();
            const hh = String(now.getHours()).padStart(2, '0');
            const mm = String(now.getMinutes()).padStart(2, '0');
            el.textContent = hh + ':' + mm;
        }
        updateRealtimeClock();
        setInterval(updateRealtimeClock, 1000);

        function lockExamUI() {
            // Disable answer interactions
            document.querySelectorAll('.choice-option, .essay-answer-area').forEach(el => {
                el.style.pointerEvents = 'none';
                el.style.opacity = '0.6';
            });
            // Disable nav & action buttons
            ['btnPrevSoal', 'btnNextSoal', 'btnOpenSubmit', 'btnRaguRagu', 'btnExit'].forEach(id => {
                const btn = document.getElementById(id);
                if (btn) { btn.disabled = true; btn.style.pointerEvents = 'none'; }
            });
        }

        function handleTimeUp() {
            examSubmitted = true;
            clearInterval(timerInterval);
            clearSessionState(); // bersihkan session saat waktu habis
            exitFullscreenGuard();
            lockExamUI();
            if (EXAM_DATA.pengaturan && EXAM_DATA.pengaturan.tampilkanNilaiSetelahUjian) {
                showExamResult('timeUpModal');
            }
            document.getElementById('timeUpModal').classList.add('show');
        }

        /* ==========================================================================
           SUBMIT & EXIT
           ========================================================================== */
        const submitModal = document.getElementById('submitModal');
        document.getElementById('btnOpenSubmit').addEventListener('click', () => {
            const answeredCount = questionIds.filter(isQuestionAnswered).length;
            const doubtCount = questionIds.filter(id => !!doubts[id]).length;
            const unansweredCount = totalQuestions - answeredCount;
            document.getElementById('submitModalDesc').innerHTML =
                `<strong>${answeredCount}</strong> soal terjawab, ` +
                `<strong>${unansweredCount}</strong> belum dijawab, ` +
                `<strong>${doubtCount}</strong> ragu-ragu. ` +
                `Setelah disubmit, jawaban tidak dapat diubah kembali.`;
            submitModal.classList.add('show');
        });
        document.getElementById('btnCancelSubmit').addEventListener('click', () => submitModal.classList.remove('show'));
        document.getElementById('btnConfirmSubmit').addEventListener('click', () => {
            examSubmitted = true;
            clearInterval(timerInterval);
            clearSessionState(); // bersihkan session setelah submit
            submitModal.classList.remove('show');
            exitFullscreenGuard();
            lockExamUI();
            // Tampilkan nilai sebelum modal dibuka agar sudah siap saat animasi berjalan
            if (EXAM_DATA.pengaturan && EXAM_DATA.pengaturan.tampilkanNilaiSetelahUjian) {
                showExamResult('successModal');
            }
            document.getElementById('successModal').classList.add('show');
        });

        const exitModal = document.getElementById('exitModal');
        document.getElementById('btnExit').addEventListener('click', () => exitModal.classList.add('show'));
        document.getElementById('btnCancelExit').addEventListener('click', () => exitModal.classList.remove('show'));
        document.getElementById('btnConfirmExit').addEventListener('click', () => {
            exitModal.classList.remove('show');
            exitFullscreenGuard();
            window.location.href = '../beranda/';
        });

        /* ==========================================================================
           FULLSCREEN GUARD
           ========================================================================== */
        function enterFullscreenGuard() {
            const el = document.documentElement;
            const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
            if (req) { try { req.call(el); } catch (e) {} }
        }
        function exitFullscreenGuard() {
            const exit = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
            if (document.fullscreenElement && exit) { try { exit.call(document); } catch (e) {} }
        }
        function isInFullscreen() {
            return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
        }

        function handleFullscreenChange() {
            if (examSubmitted) return;
            const overlay = document.getElementById('fsWarningOverlay');
            if (!isInFullscreen()) overlay.classList.add('show');
            else overlay.classList.remove('show');
        }
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('msfullscreenchange', handleFullscreenChange);

        document.getElementById('btnBackToFullscreen').addEventListener('click', () => enterFullscreenGuard());

        /* ==========================================================================
           START SCREEN INIT
           ========================================================================== */
        document.getElementById('startExamName').textContent = EXAM_DATA.namaUjian;
        document.getElementById('startExamDesc').textContent = EXAM_DATA.deskripsi;
        document.getElementById('startInfoJumlah').textContent = totalQuestions + ' Soal';
        document.getElementById('startInfoDurasi').textContent = EXAM_DATA.durasiMenit + ' Menit';
        document.getElementById('examName').textContent = EXAM_DATA.namaUjian;

        // Tampilkan informasi sections di start screen jika ada
        if (SECTIONS.length > 0) {
            const startGrid = document.querySelector('.start-info-grid');
            if (startGrid) {
                const secItem = document.createElement('div');
                secItem.className = 'start-info-item';
                secItem.innerHTML = `<div class="start-info-label">Jumlah Section</div>
                    <div class="start-info-val">${TOTAL_SECTIONS} Section</div>`;
                startGrid.appendChild(secItem);
            }
        }

        // Tampilkan passing grade jika tersedia di konfigurasi
        const pgValue = EXAM_DATA.passingGrade != null
            ? EXAM_DATA.passingGrade
            : (EXAM_DATA.pengaturan && EXAM_DATA.pengaturan.passingGrade != null
                ? EXAM_DATA.pengaturan.passingGrade
                : null);
        if (pgValue !== null) {
            const startGrid = document.querySelector('.start-info-grid');
            if (startGrid) {
                const pgItem = document.createElement('div');
                pgItem.className = 'start-info-item';
                pgItem.innerHTML = `<div class="start-info-label">Passing Grade</div>
                    <div class="start-info-val">${pgValue}</div>`;
                startGrid.appendChild(pgItem);
            }
        }

        /* ── Auto-restore session saat halaman dimuat (F5 / reload) ──
           Jika ada state tersimpan di localStorage, langsung restore tanpa
           menampilkan tombol atau modal apapun. Peserta langsung kembali ke
           soal terakhir yang dikerjakan.                                     */
        (function checkSavedSession() {
            const saved = loadSessionState();
            if (!saved) return;

            // Restore semua state
            answers            = saved.answers          || {};
            doubts             = saved.doubts           || {};
            audioPlaysUsed     = saved.audioPlaysUsed   || {};
            videoPlaysUsed     = saved.videoPlaysUsed   || {};
            mediaCurrentTime   = saved.mediaCurrentTime || {};
            activeSectionIndex = (typeof saved.activeSectionIndex === 'number')
                ? saved.activeSectionIndex : 0;

            // Restore urutan shuffle per section dari localStorage.
            // Ini menimpa hasil initQuestionOrder() sehingga urutan soal tetap sama setelah refresh.
            if (saved.shuffledSectionOrder && typeof saved.shuffledSectionOrder === 'object' &&
                SECTIONS.length > 0) {
                const restoredOrder = saved.shuffledSectionOrder;
                const isValid = SECTIONS.every(s => {
                    const arr = restoredOrder[s.id];
                    return Array.isArray(arr) &&
                        arr.length === s.questionIds.length &&
                        arr.every(id => questionsData[id] !== undefined) &&
                        s.questionIds.every(id => arr.includes(id));
                });
                if (isValid) {
                    window._shuffledSectionOrder = restoredOrder;
                    // Rebuild questionIds global dari urutan yang dipulihkan
                    const restoredIds = SECTIONS.reduce((acc, s) => acc.concat(restoredOrder[s.id]), []);
                    window._questionIdsOrdered = restoredIds;
                    // Update let questionIds agar renderQuestion/renderQNav memakai urutan yang benar
                    questionIds = restoredIds;
                    // Sync sessionStorage agar initQuestionOrder() berikutnya konsisten
                    try {
                        const sectionOrderKey = 'nipponyume_cbt_section_order_' + (EXAM_DATA.namaUjian || 'exam');
                        sessionStorage.setItem(sectionOrderKey, JSON.stringify(restoredOrder));
                    } catch (_) {}
                }
            }

            // Validasi activeQuestionId ada di questionIds (setelah urutan dipulihkan)
            const savedQId = saved.activeQuestionId;
            activeQuestionId = window._questionIdsOrdered.includes(savedQId) ? savedQId : window._questionIdsOrdered[0];

            // Restore timer — minimal 1 detik agar tidak langsung time up
            const savedSecs = saved.remainingSeconds;
            remainingSeconds = (typeof savedSecs === 'number' && savedSecs > 0)
                ? savedSecs : EXAM_DATA.durasiMenit * 60;
            _totalSeconds = EXAM_DATA.durasiMenit * 60;

            // Langsung masuk ke halaman ujian — sembunyikan start screen
            document.getElementById('startScreen').style.display = 'none';
            document.getElementById('examWrapper').style.display = 'flex';

            // Coba masuk fullscreen. Browser mungkin menolak karena tidak ada gesture
            // pengguna saat halaman baru dimuat (refresh). Jika setelah sedikit jeda
            // halaman masih belum fullscreen, tampilkan popup khusus restore.
            enterFullscreenGuard();

            // Cek status fullscreen setelah browser selesai memproses permintaan.
            // Gunakan dua jeda: 400ms untuk browser cepat, 800ms sebagai fallback.
            let _fsRestoreCheckDone = false;
            function _checkFsRestoreNeeded() {
                if (_fsRestoreCheckDone) return;
                _fsRestoreCheckDone = true;
                if (!isInFullscreen()) {
                    document.getElementById('fsRestoreOverlay').classList.add('show');
                }
            }
            setTimeout(_checkFsRestoreNeeded, 400);
            setTimeout(_checkFsRestoreNeeded, 800);

            renderSectionIndicator();
            renderQuestion();
            renderQNav();
            startTimer();
        })();

        // Tombol "Masuk Fullscreen" di popup restore — panggil enterFullscreenGuard() existing
        document.getElementById('btnRestoreFullscreen').addEventListener('click', function() {
            enterFullscreenGuard();
        });

        // Tutup popup restore otomatis begitu fullscreen berhasil diaktifkan.
        // Menggunakan event fullscreenchange yang sama dengan mekanisme fsWarningOverlay.
        (function initFsRestoreAutoClose() {
            function onFsChange() {
                if (isInFullscreen()) {
                    document.getElementById('fsRestoreOverlay').classList.remove('show');
                }
            }
            document.addEventListener('fullscreenchange', onFsChange);
            document.addEventListener('webkitfullscreenchange', onFsChange);
            document.addEventListener('msfullscreenchange', onFsChange);
        })();

        document.getElementById('btnStartExam').addEventListener('click', () => {
            // Mulai ujian baru — bersihkan session lama dan urutan shuffle lama jika ada
            clearSessionState();
            try {
                const sectionOrderKey = 'nipponyume_cbt_section_order_' + (EXAM_DATA.namaUjian || 'exam');
                sessionStorage.removeItem(sectionOrderKey);
            } catch (_) {}
            // Reset shuffle dan rebuild urutan soal baru
            window._shuffledSectionOrder = {};
            if (SECTIONS.length > 0) {
                const newSectionOrder = {};
                SECTIONS.forEach(s => {
                    newSectionOrder[s.id] = shuffleArray(s.questionIds);
                });
                window._shuffledSectionOrder = newSectionOrder;
                window._questionIdsOrdered = SECTIONS.reduce((acc, s) => acc.concat(newSectionOrder[s.id]), []);
                questionIds = window._questionIdsOrdered;
                try {
                    const sectionOrderKey = 'nipponyume_cbt_section_order_' + (EXAM_DATA.namaUjian || 'exam');
                    sessionStorage.setItem(sectionOrderKey, JSON.stringify(newSectionOrder));
                } catch (_) {}
            }
            answers = {};
            doubts = {};
            audioPlaysUsed = {};
            videoPlaysUsed = {};

            document.getElementById('startScreen').style.display = 'none';
            document.getElementById('examWrapper').style.display = 'flex';
            enterFullscreenGuard();
            remainingSeconds = EXAM_DATA.durasiMenit * 60;
            _totalSeconds = remainingSeconds;
            // Pastikan soal pertama adalah soal pertama section pertama
            if (SECTIONS.length > 0) {
                activeSectionIndex = 0;
                activeQuestionId = getSectionQuestionIds(0)[0];
            }
            renderQuestion();
            renderQNav();
            startTimer();
        });

        /* ==========================================================================
           MOBILE MICRO-INTERACTIONS — hanya visual, tidak mengubah logic
           ========================================================================== */
        (function() {
            const isMobile = () => window.innerWidth <= 767;

            // Animasi transisi soal (dipicu setelah renderQuestion dipanggil)
            function triggerQuestionTransition() {
                if (!isMobile()) return;
                const panel = document.querySelector('.question-panel');
                if (!panel) return;
                panel.classList.remove('question-transition');
                // reflow trick agar animasi re-trigger
                void panel.offsetWidth;
                panel.classList.add('question-transition');
                panel.addEventListener('animationend', () => panel.classList.remove('question-transition'), { once: true });
            }

            // Patch tombol navigasi untuk trigger transisi
            ['btnPrevSoal', 'btnNextSoal'].forEach(id => {
                const btn = document.getElementById(id);
                if (btn) {
                    btn.addEventListener('click', () => {
                        setTimeout(triggerQuestionTransition, 10);
                    });
                }
            });

            // Animasi perpindahan soal untuk DESKTOP (slide direction)
            (function() {
                const panel = document.querySelector('.question-panel');
                if (!panel) return;
                function triggerDesktopSlide(dir) {
                    if (isMobile()) return; // mobile sudah handle sendiri
                    const cls = dir === 'next' ? 'anim-slide-left' : 'anim-slide-right';
                    panel.classList.remove('anim-slide-left', 'anim-slide-right');
                    void panel.offsetWidth;
                    panel.classList.add(cls);
                    panel.addEventListener('animationend', () => panel.classList.remove(cls), { once: true });
                }
                const prevBtn = document.getElementById('btnPrevSoal');
                const nextBtn = document.getElementById('btnNextSoal');
                if (prevBtn) prevBtn.addEventListener('click', () => setTimeout(() => triggerDesktopSlide('prev'), 10));
                if (nextBtn) nextBtn.addEventListener('click', () => setTimeout(() => triggerDesktopSlide('next'), 10));
                // juga trigger saat klik qnav item
                document.addEventListener('click', e => {
                    if (e.target.closest('.qnav-item')) {
                        setTimeout(() => triggerDesktopSlide('next'), 10);
                    }
                });
            })();

            // Patch qnav items untuk trigger transisi
            document.addEventListener('click', e => {
                if (e.target.closest('.qnav-item')) {
                    setTimeout(triggerQuestionTransition, 10);
                }
            });

            // Autosave indicator mobile: trigger via central triggerAutosave
            document.addEventListener('click', e => {
                if (e.target.closest('.choice-option')) {
                    setTimeout(triggerAutosave, 200);
                }
            });
            document.addEventListener('input', e => {
                if (e.target.closest('.essay-answer-area')) {
                    clearTimeout(e.target._autosaveTimer);
                    e.target._autosaveTimer = setTimeout(triggerAutosave, 700);
                }
            });

            // Scroll qnav ke item aktif otomatis
            function scrollQNavToActive() {
                if (!isMobile()) return;
                const activeItem = document.querySelector('.qnav-item.is-active');
                const grid = document.getElementById('qnavGrid');
                if (!activeItem || !grid) return;
                const itemLeft = activeItem.offsetLeft;
                const itemWidth = activeItem.offsetWidth;
                const gridWidth = grid.clientWidth;
                grid.scrollTo({ left: itemLeft - (gridWidth / 2) + (itemWidth / 2), behavior: 'smooth' });
            }

            // Observer: watch qnav-item changes untuk auto-scroll
            const qnavObs = new MutationObserver(scrollQNavToActive);
            const qnavGrid = document.getElementById('qnavGrid');
            if (qnavGrid) qnavObs.observe(qnavGrid, { subtree: true, attributes: true, attributeFilter: ['class'] });
        })();

        /* ==========================================================================
           MICRO-INTERACTION ENHANCEMENTS — JS layer
           Tidak mengubah logic, hanya visual feedback
           ========================================================================== */
        (function initMicroInteractions() {

            /* ── Progress percentage pop ── */
            const _origRenderQNav = renderQNav;
            let _lastPct = 0;
            window.renderQNav = function() {
                _origRenderQNav.apply(this, arguments);
                const pctEl = document.getElementById('examProgressPct');
                if (pctEl) {
                    const newPct = parseInt(pctEl.textContent, 10) || 0;
                    if (newPct !== _lastPct) {
                        pctEl.classList.remove('updated');
                        void pctEl.offsetWidth;
                        pctEl.classList.add('updated');
                        pctEl.addEventListener('animationend', () => pctEl.classList.remove('updated'), { once: true });
                        _lastPct = newPct;
                    }
                }

                /* Counter pop pada sumAnswered & sumDoubt */
                ['sumAnswered', 'sumDoubt'].forEach(id => {
                    const el = document.getElementById(id);
                    if (!el) return;
                    el.classList.remove('updated');
                    void el.offsetWidth;
                    el.classList.add('updated');
                    el.addEventListener('animationend', () => el.classList.remove('updated'), { once: true });
                });
            };

            /* ── qnav-item: animasi "just-selected" saat klik ── */
            document.addEventListener('click', e => {
                const item = e.target.closest('.qnav-item');
                if (!item) return;
                item.classList.remove('just-selected');
                void item.offsetWidth;
                item.classList.add('just-selected');
                item.addEventListener('animationend', () => item.classList.remove('just-selected'), { once: true });
            });

            /* ── Submit button: shake jika klik ketika tidak semua soal terjawab ── */
            const btnSubmit = document.getElementById('btnOpenSubmit');
            if (btnSubmit) {
                const origClick = btnSubmit.onclick;
                btnSubmit.addEventListener('click', function(e) {
                    const answeredCount = questionIds.filter(isQuestionAnswered).length;
                    if (answeredCount < totalQuestions) {
                        /* Gentle shake untuk perhatian */
                        btnSubmit.style.animation = 'none';
                        void btnSubmit.offsetWidth;
                        btnSubmit.style.animation = 'submitShake 0.35s ease';
                        btnSubmit.addEventListener('animationend', () => {
                            btnSubmit.style.animation = '';
                        }, { once: true });
                    }
                }, true);
            }

            /* ── Panel card: highlight saat klik untuk feedback ── */
            document.querySelectorAll('.panel-card').forEach(card => {
                card.addEventListener('mouseenter', () => {
                    card.style.transition = 'box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease';
                });
            });

            /* ── Bottom nav progress: animasi teks berubah ── */
            const _origRenderQuestion = renderQuestion;
            window.renderQuestion = function() {
                _origRenderQuestion.apply(this, arguments);
                /* Animasi pada label nomor soal */
                const tag = document.getElementById('questionNumberTag');
                if (tag) {
                    tag.style.opacity = '0';
                    tag.style.transform = 'translateX(-8px)';
                    tag.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            tag.style.opacity = '';
                            tag.style.transform = '';
                        });
                    });
                }
                /* Bottom nav progress fade */
                const navProg = document.getElementById('bottomNavProgress');
                if (navProg) {
                    navProg.style.opacity = '0';
                    navProg.style.transition = 'opacity 0.15s ease';
                    setTimeout(() => {
                        navProg.style.opacity = '';
                    }, 80);
                }
            };

        })();

        /* Keyframe for submit shake (inline) */
        (function() {
            const style = document.createElement('style');
            style.textContent = `
                @keyframes submitShake {
                    0%   { transform: translateX(0); }
                    18%  { transform: translateX(-5px) rotate(-0.5deg); }
                    36%  { transform: translateX(5px) rotate(0.5deg); }
                    54%  { transform: translateX(-3px); }
                    72%  { transform: translateX(3px); }
                    100% { transform: translateX(0); }
                }
            `;
            document.head.appendChild(style);
        })();

        /* QoL: peringatan saat menutup tab / reload selama ujian berlangsung.
           saveSessionState() sudah menyertakan snapshot currentTime sebelum serialize. */
        window.addEventListener('beforeunload', (e) => {
            if (!examSubmitted && document.getElementById('examWrapper').style.display !== 'none') {
                // saveSessionState() sudah menyertakan snapshot currentTime sebelum serialize
                saveSessionState();
                e.preventDefault();
                e.returnValue = '';
            }
        });

        /* ==========================================================================
           FOCUS MODE
           ========================================================================== */
        (function initFocusMode() {
            const btnFocus = document.getElementById('btnFocusMode');
            const examGrid = document.querySelector('.exam-grid');
            if (!btnFocus || !examGrid) return;

            let focusActive = false;

            function toggleFocusMode(force) {
                focusActive = (force !== undefined) ? force : !focusActive;
                examGrid.classList.toggle('focus-mode', focusActive);
                btnFocus.classList.toggle('is-active', focusActive);
                btnFocus.title = focusActive
                    ? 'Keluar dari Focus Mode (F)'
                    : 'Focus Mode: sembunyikan sidebar (F)';
                const labelEl = btnFocus.querySelector('span') || btnFocus.childNodes[btnFocus.childNodes.length - 1];
            }

            btnFocus.addEventListener('click', () => toggleFocusMode());

            // Expose untuk keyboard shortcut
            window._toggleFocusMode = toggleFocusMode;
            window._getFocusActive = () => focusActive;
        })();

        /* ==========================================================================
           KEYBOARD SHORTCUT MODAL
           ========================================================================== */
        (function initShortcutModal() {
            const btnOpen = document.getElementById('btnShortcutHint');
            const btnClose = document.getElementById('btnCloseShortcut');
            const overlay = document.getElementById('shortcutModal');
            if (!btnOpen || !overlay) return;

            function openModal() {
                overlay.classList.add('show');
            }
            function closeModal() {
                overlay.classList.remove('show');
            }

            btnOpen.addEventListener('click', openModal);
            if (btnClose) btnClose.addEventListener('click', closeModal);
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closeModal();
            });

            // Expose untuk keyboard shortcut
            window._openShortcutModal = openModal;
            window._closeShortcutModal = closeModal;
            window._isShortcutModalOpen = () => overlay.classList.contains('show');
        })();

        /* ==========================================================================
           SELECT CHOICE — single source of truth untuk mouse/touch dan keyboard
           ========================================================================== */
        function selectChoice(letter) {
            // Hanya berlaku untuk soal PG yang aktif
            const data = questionsData[activeQuestionId];
            if (!data || data.tipe !== 'pg') return;

            // Gunakan urutan tampil (sudah diacak jika pengaturan aktif)
            const { pilihan: orderedPilihan, pilihanImg: orderedImg } = getPilihanOrdered(activeQuestionId);

            const validChoices = orderedPilihan.map((p, i) => {
                const hasText = (p || '').trim() !== '';
                const hasImg = orderedImg && orderedImg[i];
                return (hasText || hasImg) ? String.fromCharCode(65 + i) : null;
            }).filter(Boolean);

            if (!validChoices.includes(letter)) return;

            answers[activeQuestionId] = letter;
            renderAnswerArea(); // hanya area jawaban — media tidak disentuh
            renderQNav();
            updateBottomNavButtons(); // sync tombol section/submit segera
            triggerAutosave();

            // Visual feedback: animasi pada pilihan yang dipilih
            const selectedOpt = document.querySelector('.choice-option.is-selected');
            if (selectedOpt) {
                selectedOpt.classList.remove('choice-pop');
                void selectedOpt.offsetWidth;
                selectedOpt.classList.add('choice-pop');
                selectedOpt.addEventListener('animationend', () => selectedOpt.classList.remove('choice-pop'), { once: true });
            }
        }

        /* ==========================================================================
           KEYBOARD SHORTCUTS
           ========================================================================== */
        (function initKeyboardShortcuts() {
            // Buffer untuk deteksi angka multi-digit (mis. tekan "1","5" → soal 15)
            let numBuffer = '';
            let numBufferTimeout = null;

            function isInputFocused() {
                const tag = document.activeElement && document.activeElement.tagName;
                return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
            }

            function isAnyModalOpen() {
                const modals = ['exitModal', 'submitModal', 'timeUpModal'];
                return modals.some(id => {
                    const el = document.getElementById(id);
                    return el && el.classList.contains('show');
                });
            }

            function jumpToQuestionByNumber(num) {
                if (SECTIONS.length > 0) {
                    // Angka merujuk ke nomor soal global; cek apakah ada di section aktif
                    const sectionIds = getSectionQuestionIds(activeSectionIndex);
                    // Cari soal yang nomor globalnya = num
                    const targetId = questionIds[num - 1];
                    if (targetId !== undefined && sectionIds.includes(targetId) && targetId !== activeQuestionId) {
                        goToQuestion(targetId);
                    }
                } else {
                    const idx = num - 1;
                    if (idx >= 0 && idx < questionIds.length) {
                        const targetId = questionIds[idx];
                        if (targetId !== activeQuestionId) {
                            goToQuestion(targetId);
                        }
                    }
                }
            }

            /* ── PROTEKSI COPY: Ctrl+C, Ctrl+X, klik kanan di area ujian ──
               Input/textarea/select dikecualikan agar copy-paste tetap bekerja
               di kolom jawaban essay dan field lain yang membutuhkannya.          */
            (function initCopyProtection() {
                const examWrapper = document.getElementById('examWrapper');

                function isEditableTarget(el) {
                    if (!el) return false;
                    const tag = el.tagName;
                    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
                        || el.isContentEditable;
                }

                // Blokir Ctrl+C dan Ctrl+X di area ujian
                examWrapper.addEventListener('keydown', function(e) {
                    if (isEditableTarget(e.target)) return; // biarkan input normal
                    if (e.ctrlKey || e.metaKey) {
                        const k = e.key.toLowerCase();
                        if (k === 'c' || k === 'x') {
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    }
                }, true);

                // Blokir menu konteks klik kanan di area ujian
                examWrapper.addEventListener('contextmenu', function(e) {
                    if (isEditableTarget(e.target)) return; // biarkan input normal
                    e.preventDefault();
                }, true);
            })();

            document.addEventListener('keydown', (e) => {
                // Jangan proses jika ujian belum dimulai atau sudah disubmit
                if (document.getElementById('examWrapper').style.display === 'none') return;
                if (examSubmitted) return;

                const key = e.key;

                // Esc: tutup shortcut modal jika terbuka
                if (key === 'Escape') {
                    if (window._isShortcutModalOpen && window._isShortcutModalOpen()) {
                        window._closeShortcutModal();
                        return;
                    }
                    return;
                }

                // Jangan proses shortcut jika modal selain shortcut terbuka
                if (isAnyModalOpen()) return;

                // Shortcut modal terbuka: hanya Esc berlaku (sudah ditangani di atas)
                if (window._isShortcutModalOpen && window._isShortcutModalOpen()) return;

                // Jangan proses shortcut jika focus di input/textarea (kecuali arrow & esc)
                if (isInputFocused()) return;

                // F → toggle Focus Mode
                if (key === 'f' || key === 'F') {
                    e.preventDefault();
                    if (window._toggleFocusMode) window._toggleFocusMode();
                    return;
                }

                // ← → navigasi soal (dibatasi dalam section aktif)
                if (key === 'ArrowLeft') {
                    e.preventDefault();
                    prevSoal();
                    return;
                }
                if (key === 'ArrowRight') {
                    e.preventDefault();
                    nextSoal();
                    return;
                }

                // Space → toggle ragu-ragu
                if (key === ' ' || key === 'Spacebar') {
                    e.preventDefault();
                    doubts[activeQuestionId] = !doubts[activeQuestionId];
                    renderDoubtButton(); // hanya toggle class — media tidak disentuh
                    renderQNav();
                    triggerAutosave();
                    return;
                }

                // A/B/C/D → pilih jawaban
                if (/^[a-dA-D]$/.test(key)) {
                    e.preventDefault();
                    selectChoice(key.toUpperCase());
                    return;
                }

                // Angka 0-9 → lompat ke nomor soal
                if (/^[0-9]$/.test(key)) {
                    e.preventDefault();
                    clearTimeout(numBufferTimeout);
                    numBuffer += key;

                    // Cek apakah buffer sudah valid dan tidak bisa lebih panjang
                    const num = parseInt(numBuffer, 10);
                    const maxQNum = questionIds.length;
                    const maxDigits = String(maxQNum).length;

                    if (numBuffer.length >= maxDigits || num * 10 > maxQNum) {
                        // Langsung lompat
                        jumpToQuestionByNumber(num);
                        numBuffer = '';
                    } else {
                        // Tunggu input berikutnya (400ms)
                        numBufferTimeout = setTimeout(() => {
                            jumpToQuestionByNumber(parseInt(numBuffer, 10));
                            numBuffer = '';
                        }, 400);
                    }
                    return;
                }
            });
        })();