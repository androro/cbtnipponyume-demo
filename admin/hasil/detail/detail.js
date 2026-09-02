/* ==========================================================================
   HASIL UJIAN SENSEI — diekstrak dari ujian.js (tampilan ujian peserta).
   Struktur render (qnav, question-panel, choices-list, media player,
   furigana parser, layout desktop/mobile) DIPAKAI ULANG APA ADANYA.
   Yang diubah/dihapus HANYA bagian yang memang khusus mode pengerjaan
   ujian dan tidak relevan untuk mode koreksi Sensei:
     - timer countdown & auto-submit waktu habis
     - fullscreen guard & anti keluar-fullscreen
     - proteksi salin/keyboard anti-cheat
     - kunci navigasi antar-section & batas putar audio/video
     - form jawaban interaktif (radio PG, textarea essay) → jadi read-only
   Sebagai gantinya ditambahkan: highlight benar/salah, form penilaian
   essay, dan ringkasan nilai akhir.
   ========================================================================== */

/* ==========================================================================
   DATA UJIAN (identik strukturnya dengan EXAM_DATA di ujian.js)
   Ganti/isi objek ini dengan data yang direnderkan backend untuk soal ujian
   yang bersangkutan (BUKAN data dummy produksi).
   ========================================================================== */
const EXAM_DATA = {
    namaUjian: "Tryout JFT Basic A2 - Sesi Pagi",
    deskripsi: "Kerjakan soal dengan teliti. Dilarang menggunakan kamus.",
    durasiMenit: 30,
    passingGrade: 60,
    sections: [
        { id: 's1', nama: 'Pemahaman Kosakata', deskripsi: 'Soal pilihan ganda seputar kosakata dasar bahasa Jepang.', questionIds: [1, 2, 3] },
        { id: 's2', nama: 'Tata Bahasa & Essay', deskripsi: 'Soal tata bahasa dan uraian tertulis.', questionIds: [4, 5] },
        { id: 's3', nama: 'Listening & Video', deskripsi: 'Soal berbasis media audio dan video.', questionIds: [6] }
    ],
    questionsData: {
        1: { id: 1, tipe: 'pg', audio: false, hasAudioFile: false, audioUrl: null,
             hasImage: false, imgUrl: null, imgPosition: 'bawah',
             pertanyaan: 'Pilih jawaban yang paling tepat untuk kalimat berikut: watashi wa {学生|がくせい} desu. Kalimat ini berarti...',
             pilihan: ['Saya adalah guru', 'Saya adalah pelajar', 'Saya adalah dokter', 'Saya adalah pegawai'],
             pilihanImg: [null, null, null, null],
             nilai: 10, kunciJawaban: 'B' },
        2: { id: 2, tipe: 'pg', audio: true, hasAudioFile: true, audioUrl: 'https://latihansoalsswpengolahanmakanan.vercel.app/latihan001/assets/audio001.mp3', audioName: 'listening_02.mp3',
             hasImage: false, imgUrl: null, imgPosition: 'bawah',
             pertanyaan: 'Dengarkan audio berikut, kemudian pilih jawaban yang sesuai dengan percakapan yang Anda dengar.',
             pilihan: ['Di stasiun', 'Di restoran', 'Di sekolah', 'Di rumah sakit'],
             pilihanImg: [null, null, null, null],
             nilai: 10, kunciJawaban: 'A' },
        3: { id: 3, tipe: 'pg', audio: false, hasAudioFile: false, audioUrl: null,
             hasImage: true, imgUrl: 'https://placehold.co/600x400?text=Question+Image', imgPosition: 'bawah',
             pertanyaan: 'Perhatikan gambar di bawah ini. Kata yang tepat untuk menyebut benda tersebut dalam bahasa Jepang adalah...',
             pilihan: ['{机|つくえ}', '{椅子|いす}', '{本|ほん}', '{窓|まど}'],
             pilihanImg: [null, null, null, null],
             nilai: 10, kunciJawaban: 'A' },
        4: { id: 4, tipe: 'essay', audio: false, hasAudioFile: false, audioUrl: null,
             hasImage: false, imgUrl: null, imgPosition: 'bawah',
             pertanyaan: 'Jelaskan secara singkat perbedaan penggunaan partikel {は|wa} dan {が|ga} dalam kalimat bahasa Jepang. Berikan masing-masing satu contoh kalimat.',
             pilihan: ['', '', '', ''], pilihanImg: [null, null, null, null],
             nilai: 20 },
        5: { id: 5, tipe: 'pg', audio: false, hasAudioFile: false, audioUrl: null,
             hasImage: false, imgUrl: null, imgPosition: 'bawah',
             pertanyaan: 'Manakah bentuk lampau (past tense) yang tepat dari kata kerja {食べる|たべる} (makan)?',
             pilihan: ['{食べます|たべます}', '{食べた|たべた}', '{食べない|たべない}', '{食べて|たべて}'],
             pilihanImg: [null, null, null, null],
             nilai: 10, kunciJawaban: 'B' },
        6: { id: 6, tipe: 'pg', audio: false, video: true, hasAudioFile: false, audioUrl: null,
             hasVideoFile: true, videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', videoName: 'listening_video_01.mp4',
             hasImage: false, imgUrl: null, imgPosition: 'bawah',
             pertanyaan: 'Perhatikan video berikut dengan seksama, kemudian jawab pertanyaan di bawah ini. Apa yang dilakukan karakter utama dalam video tersebut?',
             pilihan: ['Bermain musik', 'Memasak makanan', 'Berolahraga', 'Membaca buku'],
             pilihanImg: [null, null, null, null],
             nilai: 10, kunciJawaban: 'C' }
    }
};

/* ==========================================================================
   DATA HASIL PENGERJAAN PESERTA
   Ganti/isi objek ini dengan data submission peserta yang direnderkan backend.
   CATATAN: `answers` di sini mengacu ke huruf pilihan ASLI (urutan sebelum
   diacak) — backend yang menormalisasi ini saat submission disimpan, karena
   urutan acak pilihan bersifat per-sesi peserta dan tidak relevan lagi saat
   soal ditinjau oleh Sensei.
   ========================================================================== */
const SUBMISSION_DATA = {
    siswa: { nama: 'Andi Saputra', email: 'andi.saputra@example.com' },
    waktuMulai: '2025-01-10T08:00:00',
    waktuSelesai: '2025-01-10T08:24:12',
    durasiPengerjaanDetik: 1452, // 24 menit 12 detik
    answers: { 1: 'B', 2: 'B', 3: 'A', 4: 'Partikel は digunakan untuk menandai topik umum kalimat, sedangkan が menekankan subjek atau informasi baru. Contoh: わたしは学生です (topik umum) vs だれが来ましたか (penekanan subjek).', 5: 'D', 6: 'C' },
    doubts: { 2: true, 5: true },
    // Nilai essay yang sudah diberikan Sensei sebelumnya (null = belum dinilai)
    essayScores: { 4: null },
    essayCatatan: { 4: '' }
};

/* ==========================================================================
   SECTION STATE (identik dengan ujian.js)
   ========================================================================== */
const SECTIONS = EXAM_DATA.sections || [];
const TOTAL_SECTIONS = SECTIONS.length;
let activeSectionIndex = 0;

function getActiveSection() { return SECTIONS[activeSectionIndex]; }
function getSectionQuestionIds(sectionIdx) {
    const section = SECTIONS[sectionIdx];
    return section ? section.questionIds.slice() : [];
}
function findSectionIndexForQuestion(id) {
    const idx = SECTIONS.findIndex(s => s.questionIds.includes(id));
    return idx >= 0 ? idx : 0;
}
function renderSectionIndicator() {
    const section = getActiveSection();
    if (!section || !TOTAL_SECTIONS) return;
    document.getElementById('sectionCurrent').textContent = activeSectionIndex + 1;
    document.getElementById('sectionTotal').textContent = TOTAL_SECTIONS;
    document.getElementById('sectionName').textContent = section.nama;
    const ids = getSectionQuestionIds(activeSectionIndex);
    const correctInSection = ids.filter(isQuestionCorrectOrGraded).length;
    const pct = ids.length ? Math.round((correctInSection / ids.length) * 100) : 0;
    document.getElementById('sectionBarFill').style.width = pct + '%';
}

/* ==========================================================================
   STATE KOREKSI
   ========================================================================== */
const questionsData = EXAM_DATA.questionsData;
const questionIds = SECTIONS.length
    ? SECTIONS.reduce((acc, s) => acc.concat(s.questionIds), [])
    : Object.keys(questionsData).map(Number);
const totalQuestions = questionIds.length;

const answers = SUBMISSION_DATA.answers || {};       // jawaban peserta — read only
const doubts = SUBMISSION_DATA.doubts || {};         // flag ragu-ragu peserta — read only
const essayScores = Object.assign({}, SUBMISSION_DATA.essayScores || {}); // diisi Sensei
const essayCatatan = Object.assign({}, SUBMISSION_DATA.essayCatatan || {}); // diisi Sensei

let activeQuestionId = questionIds[0];
let audioPlaysUsed = {};
let videoPlaysUsed = {};
let hasUnsavedGrading = false;

/* ==========================================================================
   PERSISTENCE KOREKSI ESSAY (localStorage) — agar input Sensei tidak hilang
   saat halaman ter-refresh sebelum ditekan "Simpan Koreksi".
   ========================================================================== */
const _GRADING_KEY = 'nipponyume_cbt_sensei_grading_' + (EXAM_DATA.namaUjian || 'exam').replace(/\s+/g, '_') + '_' + (SUBMISSION_DATA.siswa && SUBMISSION_DATA.siswa.email || 'peserta');

/* ==========================================================================
   VALIDASI NILAI ESSAY — batasi sesuai nilai maksimal soal (data.nilai)
   ========================================================================== */
function clampEssayScoreValue(rawValue, maxScore) {
    if (rawValue === '' || rawValue === null || rawValue === undefined) {
        return { value: null, reason: null };
    }
    const num = Number(rawValue);
    if (isNaN(num)) return { value: null, reason: null };
    if (num > maxScore) return { value: maxScore, reason: 'max' };
    if (num < 0) return { value: 0, reason: 'min' };
    return { value: num, reason: null };
}
function applyEssayScoreFeedback(reason, maxScore, correctedValue) {
    const feedbackEl = document.getElementById('essayScoreFeedback');
    if (!feedbackEl) return;
    if (reason === 'max') {
        feedbackEl.textContent = `Nilai tidak boleh melebihi nilai maksimal soal ini (${maxScore}). Nilai disesuaikan menjadi ${correctedValue}.`;
        feedbackEl.style.display = 'block';
    } else if (reason === 'min') {
        feedbackEl.textContent = `Nilai tidak boleh kurang dari 0. Nilai disesuaikan menjadi ${correctedValue}.`;
        feedbackEl.style.display = 'block';
    } else {
        feedbackEl.textContent = '';
        feedbackEl.style.display = 'none';
    }
}

function saveGradingState() {
    try {
        // Validasi ulang seluruh nilai essay terhadap nilai maksimal soal (data.nilai)
        // sebelum benar-benar disimpan, sebagai lapisan pengaman terakhir.
        Object.keys(essayScores).forEach((qid) => {
            const q = questionsData[qid];
            if (!q || q.tipe !== 'essay') return;
            const result = clampEssayScoreValue(essayScores[qid], q.nilai);
            essayScores[qid] = result.value;
        });
        localStorage.setItem(_GRADING_KEY, JSON.stringify({ essayScores, essayCatatan }));
    } catch (e) { /* storage penuh / private mode — abaikan */ }
}
function loadGradingState() {
    try {
        const raw = localStorage.getItem(_GRADING_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved && saved.essayScores) Object.assign(essayScores, saved.essayScores);
        if (saved && saved.essayCatatan) Object.assign(essayCatatan, saved.essayCatatan);
    } catch (e) { /* abaikan */ }
}

/* ==========================================================================
   FURIGANA PARSER (identik dengan ujian.js)
   ========================================================================== */
function parseFurigana(text) {
    if (!text) return '';
    let parsed = text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    parsed = parsed.replace(/\n/g, '<br>');
    parsed = parsed.replace(/\{([^|]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
    return parsed;
}
function escapeHtml(text) {
    return (text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function formatDuration(seconds) {
    if (!isFinite(seconds) || isNaN(seconds)) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
function formatHMS(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = Math.floor(totalSec % 60);
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

/* ==========================================================================
   CUSTOM AUDIO / VIDEO PLAYER
   Diambil langsung dari ujian.js. Perbedaan dari versi peserta: TIDAK ada
   batas jumlah putar (Sensei perlu memutar bebas untuk mengoreksi), dan
   seek bar bisa di-drag agar Sensei bisa melompat ke bagian tertentu.
   ========================================================================== */
function setCapSeekFill(seekEl, pct) {
    pct = Math.max(0, Math.min(100, pct || 0));
    seekEl.style.background = `linear-gradient(to right, var(--primary) ${pct}%, var(--border) ${pct}%)`;
}

function initCustomAudioPlayer(audioEl) {
    if (!audioEl) return;
    const wrap = audioEl.nextElementSibling;
    if (!wrap || !wrap.classList.contains('cap')) return;

    const playBtn = wrap.querySelector('.cap-btn');
    const curEl = wrap.querySelector('.cap-current');
    const durEl = wrap.querySelector('.cap-duration');
    const seek = wrap.querySelector('.cap-seek');

    playBtn.addEventListener('click', () => {
        if (!audioEl.src) return;
        if (audioEl.paused) audioEl.play(); else audioEl.pause();
    });

    audioEl.addEventListener('play', () => playBtn.classList.add('is-playing'));
    audioEl.addEventListener('pause', () => playBtn.classList.remove('is-playing'));
    audioEl.addEventListener('ended', () => playBtn.classList.remove('is-playing'));
    audioEl.addEventListener('loadedmetadata', () => { durEl.textContent = formatDuration(audioEl.duration); });
    audioEl.addEventListener('timeupdate', () => {
        curEl.textContent = formatDuration(audioEl.currentTime);
        const pct = audioEl.duration ? (audioEl.currentTime / audioEl.duration) * 100 : 0;
        seek.value = pct; setCapSeekFill(seek, pct);
    });

    // Sensei boleh menggeser posisi audio bebas untuk keperluan koreksi
    seek.addEventListener('input', () => {
        if (audioEl.duration) audioEl.currentTime = (seek.value / 100) * audioEl.duration;
    });
}

function initCustomVideoPlayer(videoEl) {
    if (!videoEl) return;
    const wrap = videoEl.nextElementSibling;
    if (!wrap || !wrap.classList.contains('cvp')) return;

    const canvas  = wrap.querySelector('.cvp-canvas');
    const overlay = wrap.querySelector('.cvp-overlay');
    const bigPlay = wrap.querySelector('.cvp-big-play');
    const playBtn = wrap.querySelector('.cvp-play-btn');
    const curEl   = wrap.querySelector('.cap-current');
    const durEl   = wrap.querySelector('.cap-duration');
    const seek    = wrap.querySelector('.cap-seek');
    const ctx     = canvas ? canvas.getContext('2d') : null;
    let rafId     = null;

    function tryPlay() {
        if (!videoEl.src) return;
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

    overlay.addEventListener('click', (e) => {
        if (e.target === bigPlay || bigPlay.contains(e.target)) return;
        tryPlay();
    });
    bigPlay.addEventListener('click', tryPlay);
    playBtn.addEventListener('click', tryPlay);

    videoEl.addEventListener('play', () => {
        playBtn.classList.add('is-playing');
        overlay.classList.remove('show-overlay');
        drawFrame();
    });
    videoEl.addEventListener('playing', () => overlay.classList.remove('show-overlay'));
    videoEl.addEventListener('pause', () => {
        playBtn.classList.remove('is-playing');
        if (!videoEl.ended) syncOverlay();
        stopDraw();
    });
    videoEl.addEventListener('ended', () => {
        playBtn.classList.remove('is-playing');
        syncOverlay();
        stopDraw();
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

    // Sensei boleh menggeser posisi video bebas untuk keperluan koreksi
    seek.addEventListener('input', () => {
        if (videoEl.duration) videoEl.currentTime = (seek.value / 100) * videoEl.duration;
    });
    videoEl.addEventListener('contextmenu', e => e.preventDefault());

    if (overlay) overlay.classList.add('show-overlay');
}

/* ==========================================================================
   PENILAIAN — hitung nilai akhir berdasarkan jawaban peserta + nilai essay
   yang sudah diisi Sensei.
   ========================================================================== */
function isQuestionAnswered(id) {
    const ans = answers[id];
    if (ans === undefined || ans === null) return false;
    if (typeof ans === 'string') return ans.trim() !== '';
    return true;
}
function isPgCorrect(id) {
    const data = questionsData[id];
    if (!data || data.tipe !== 'pg') return false;
    return isQuestionAnswered(id) && answers[id] === data.kunciJawaban;
}
function isEssayGraded(id) {
    return essayScores[id] !== undefined && essayScores[id] !== null && essayScores[id] !== '';
}
// Dipakai untuk qnav "is-answered" (hijau): PG benar, atau essay sudah dinilai
function isQuestionCorrectOrGraded(id) {
    const data = questionsData[id];
    if (!data) return false;
    return data.tipe === 'essay' ? isEssayGraded(id) : isPgCorrect(id);
}

function calculateScore() {
    let totalNilai = 0, perolehanNilai = 0, benar = 0, salah = 0, esayPending = 0, tidakDijawab = 0;

    questionIds.forEach(id => {
        const data = questionsData[id];
        if (!data) return;
        const nilaiSoal = typeof data.nilai === 'number' ? data.nilai : 0;
        totalNilai += nilaiSoal;

        if (data.tipe === 'essay') {
            if (isEssayGraded(id)) {
                perolehanNilai += Math.max(0, Math.min(nilaiSoal, Number(essayScores[id]) || 0));
            } else {
                esayPending++;
            }
            return;
        }

        if (!isQuestionAnswered(id)) { tidakDijawab++; salah++; return; }
        if (isPgCorrect(id)) { benar++; perolehanNilai += nilaiSoal; } else { salah++; }
    });

    const nilaiAkhir = totalNilai > 0 ? Math.round((perolehanNilai / totalNilai) * 100) : 0;
    return {
        nilaiAkhir, perolehanNilai, totalNilai, benar, salah, esayPending, tidakDijawab,
        lulus: nilaiAkhir >= (EXAM_DATA.passingGrade || 0),
        passingGrade: EXAM_DATA.passingGrade || 0
    };
}

function showExamResult(modalId) {
    const result = calculateScore();
    const modal = document.getElementById(modalId);
    if (!modal) return;
    const card = modal.querySelector('.modal-card, .success-modal-card');
    if (!card) return;
    const existing = card.querySelector('.exam-result-block');
    if (existing) existing.remove();

    const statusClass = result.lulus ? 'result-status--lulus' : 'result-status--tidak-lulus';
    const statusLabel = result.lulus ? 'LULUS' : 'TIDAK LULUS';
    const scoreColor = result.lulus ? 'var(--success, #34a853)' : 'var(--danger, #d93025)';
    const esayNote = result.esayPending > 0
        ? `<p class="result-essay-note">* ${result.esayPending} soal essay masih belum dinilai — nilai ini masih sementara</p>`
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
            <div class="result-stat"><span class="result-stat-num result-stat--benar">${result.benar}</span><span class="result-stat-desc">Benar</span></div>
            <div class="result-stat-sep"></div>
            <div class="result-stat"><span class="result-stat-num result-stat--salah">${result.salah}</span><span class="result-stat-desc">Salah</span></div>
            <div class="result-stat-sep"></div>
            <div class="result-stat"><span class="result-stat-num">${result.tidakDijawab}</span><span class="result-stat-desc">Kosong</span></div>
        </div>
        <div class="result-passing-note">KKM: ${result.passingGrade}</div>
        ${esayNote}`;

    const title = card.querySelector('.modal-title, .success-modal-title');
    if (title) card.insertBefore(block, title); else card.appendChild(block);
}

/* ==========================================================================
   RENDER: NAVIGASI NOMOR SOAL (identik strukturnya dengan ujian.js,
   pewarnaan diganti dari "terjawab/kosong" menjadi "benar/salah/pending")
   ========================================================================== */
function renderQNav() {
    const grid = document.getElementById('qnavGrid');
    grid.innerHTML = '';

    const displayIds = SECTIONS.length > 0 ? getSectionQuestionIds(activeSectionIndex) : questionIds;

    displayIds.forEach(id => {
        const globalIdx = questionIds.indexOf(id);
        const data = questionsData[id];
        const isActive = id === activeQuestionId;
        const isDoubt = !!doubts[id];

        let stateClass = '';
        if (data.tipe === 'essay') {
            stateClass = isEssayGraded(id) ? 'is-answered' : 'is-pending';
        } else if (isQuestionAnswered(id)) {
            stateClass = isPgCorrect(id) ? 'is-answered' : 'is-wrong';
        }

        const btn = document.createElement('button');
        btn.className = 'qnav-item' + (stateClass ? ' ' + stateClass : '') + (isDoubt ? ' has-doubt-flag' : '') + (isActive ? ' is-active' : '');
        btn.textContent = globalIdx + 1;
        btn.title = isDoubt ? 'Ditandai ragu-ragu oleh peserta' : '';
        btn.addEventListener('click', () => goToQuestion(id));
        grid.appendChild(btn);
    });

    const benarCount = questionIds.filter(isQuestionCorrectOrGraded).length;
    const doubtCount = questionIds.filter(id => doubts[id]).length;
    document.getElementById('sumAnswered').textContent = `${benarCount} / ${totalQuestions}`;
    document.getElementById('sumDoubt').textContent = doubtCount;

    renderSectionIndicator();
}

/* ==========================================================================
   RENDER: SOAL AKTIF (arsitektur granular dipertahankan dari ujian.js)
   ========================================================================== */
function mountAudioBlock(questionId, data) {
    const audioWrap = document.getElementById('audioBlockWrap');
    if (audioWrap.dataset.questionId === String(questionId)) return;
    audioWrap.innerHTML = '';
    audioWrap.dataset.questionId = questionId;
    if (!data.audio || !data.hasAudioFile) return;

    const block = document.createElement('div');
    block.className = 'audio-block';
    block.innerHTML = `
                <div class="audio-block-label">
                    <span>Audio Soal</span>
                    <span class="audio-plays-left" id="audioPlaysLeftLabel">Putar bebas (mode Sensei)</span>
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
    initCustomAudioPlayer(block.querySelector('.cap-audio-real'));
}

function mountVideoBlock(questionId, data) {
    const videoWrapEl = document.getElementById('videoBlockWrap');
    if (videoWrapEl.dataset.questionId === String(questionId)) return;
    videoWrapEl.innerHTML = '';
    videoWrapEl.dataset.questionId = questionId;
    if (!(data.video && data.hasVideoFile && data.videoUrl)) return;

    const vBlock = document.createElement('div');
    vBlock.className = 'video-block';
    vBlock.innerHTML = `
                <div class="video-block-label">
                    <span>Video Soal</span>
                    <span class="video-block-meta" id="videoPlaysLeftLabel">Tonton bebas (mode Sensei)</span>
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
                        <div class="cap-seek-wrap"><input type="range" class="cap-seek" id="cvpExamSeek" min="0" max="100" value="0" step="0.1"></div>
                        <span class="cap-time cap-duration" id="cvpExamDuration">0:00</span>
                    </div>
                </div>`;
    videoWrapEl.appendChild(vBlock);
    initCustomVideoPlayer(vBlock.querySelector('.cvp-exam-video'));
}

function mountQuestionBody(data) {
    const bodyWrap = document.getElementById('questionBodyWrap');
    const questionHtml = `<div class="question-text">${parseFurigana(data.pertanyaan)}</div>`;
    const imgHtml = (data.hasImage && data.imgUrl) ? `<img class="question-image" src="${data.imgUrl}" alt="Gambar soal">` : '';
    bodyWrap.innerHTML = (data.hasImage && data.imgUrl && data.imgPosition === 'atas') ? (imgHtml + questionHtml) : (questionHtml + imgHtml);
}

/* Area jawaban — read-only + indikator koreksi (pengganti renderAnswerArea peserta) */
function renderAnswerArea() {
    const data = questionsData[activeQuestionId];
    if (!data) return;
    const answerWrap = document.getElementById('answerAreaWrap');
    const studentAnswer = answers[activeQuestionId];

    if (data.tipe === 'pg') {
        const list = document.createElement('div');
        list.className = 'choices-list';

        data.pilihan.forEach((teks, i) => {
            const hasText = (teks || '').trim() !== '';
            const img = data.pilihanImg ? data.pilihanImg[i] : null;
            const hasImg = img !== null && img !== undefined;
            if (!hasText && !hasImg) return;

            const letter = String.fromCharCode(65 + i);
            const isCorrectAnswer = data.kunciJawaban === letter;
            const isStudentPick = studentAnswer === letter;

            let cls = 'choice-option choice-readonly';
            if (isStudentPick) cls += ' is-selected';
            if (isCorrectAnswer) cls += ' is-correct-answer';
            if (isStudentPick && !isCorrectAnswer) cls += ' is-wrong-selected';

            let contentHtml = '<div class="choice-content">';
            if (hasText) contentHtml += `<div class="choice-text">${parseFurigana(teks)}</div>`;
            if (hasImg) {
                const src = (typeof img === 'object' && img.url) ? img.url : '';
                contentHtml += `<img class="choice-img" src="${src}" alt="Gambar pilihan ${letter}">`;
            }
            contentHtml += '</div>';

            let tagHtml = '';
            if (isCorrectAnswer) tagHtml = '<span class="badge badge-success choice-tag">Kunci Jawaban</span>';
            else if (isStudentPick) tagHtml = '<span class="badge badge-danger choice-tag">Jawaban Peserta</span>';

            const opt = document.createElement('div');
            opt.className = cls;
            opt.innerHTML = `
                <div class="choice-letter">${letter}</div>
                ${contentHtml}
                ${tagHtml}`;
            list.appendChild(opt);
        });

        answerWrap.innerHTML = '';
        answerWrap.appendChild(list);

        if (!isQuestionAnswered(activeQuestionId)) {
            const note = document.createElement('p');
            note.className = 'result-essay-note';
            note.style.marginTop = '12px';
            note.textContent = 'Peserta tidak menjawab soal ini.';
            answerWrap.appendChild(note);
        }
    } else {
        const wrap = document.createElement('div');
        const currentVal = studentAnswer || '';
        // Validasi ulang nilai tersimpan terhadap nilai maksimal soal saat ini
        // (mis. jika nilai maksimal soal berubah setelah nilai lama tersimpan)
        const initClamp = clampEssayScoreValue(essayScores[activeQuestionId], data.nilai);
        essayScores[activeQuestionId] = initClamp.value;
        const scoreVal = initClamp.value;
        wrap.innerHTML = `
            <div class="essay-readonly-label">Jawaban Peserta</div>
            <textarea class="form-control essay-answer-area" id="essayInput" readonly>${escapeHtml(currentVal)}</textarea>
            <div class="essay-meta"><span>${currentVal.length} karakter</span></div>
            <div class="sensei-grading-box">
                <label for="essayScoreInput">Nilai Essay (0–${data.nilai})</label>
                <div class="sensei-grading-row">
                    <input type="number" class="form-control" id="essayScoreInput" min="0" max="${data.nilai}"
                        value="${scoreVal === null || scoreVal === undefined ? '' : scoreVal}" placeholder="Belum dinilai">
                    <span style="color:var(--text-muted); font-size:0.85rem;">dari ${data.nilai}</span>
                </div>
                <div class="essay-score-feedback text-danger" id="essayScoreFeedback" style="display:none; font-size:0.8rem; margin-top:-6px;"></div>
                <label for="essayCatatanInput">Catatan untuk Peserta (opsional)</label>
                <textarea class="form-control" id="essayCatatanInput" placeholder="Tulis catatan koreksi...">${escapeHtml(essayCatatan[activeQuestionId] || '')}</textarea>
                <div class="essay-save-row" id="essaySaveRow" style="display:none;">
                    <button type="button" class="btn btn-primary essay-save-btn" id="btnSaveEssayScore">
                        <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                        Simpan Nilai
                    </button>
                    <span class="essay-save-status" id="essaySaveStatus"></span>
                </div>
            </div>`;
        answerWrap.innerHTML = '';
        answerWrap.appendChild(wrap);

        const essaySaveRow = document.getElementById('essaySaveRow');
        const btnSaveEssay = document.getElementById('btnSaveEssayScore');
        const essaySaveStatus = document.getElementById('essaySaveStatus');
        let _essaySaveHideTimer = null;

        function markEssayScoreDirty() {
            clearTimeout(_essaySaveHideTimer);
            if (essaySaveRow) essaySaveRow.style.display = 'flex';
            if (btnSaveEssay) btnSaveEssay.style.display = '';
            if (essaySaveStatus) essaySaveStatus.textContent = '';
        }

        document.getElementById('essayScoreInput').addEventListener('input', (e) => {
            const maxScore = data.nilai;
            const result = clampEssayScoreValue(e.target.value, maxScore);
            essayScores[activeQuestionId] = result.value;
            if (result.reason) e.target.value = result.value; // koreksi tampilan input jika melebihi/kurang dari batas
            applyEssayScoreFeedback(result.reason, maxScore, result.value);
            renderQNav();
            triggerGradingSave();
            markEssayScoreDirty();
        });
        document.getElementById('essayCatatanInput').addEventListener('input', (e) => {
            essayCatatan[activeQuestionId] = e.target.value;
            triggerGradingSave();
            markEssayScoreDirty();
        });

        if (btnSaveEssay) {
            btnSaveEssay.addEventListener('click', () => {
                const scoreInputEl = document.getElementById('essayScoreInput');
                const maxScore = data.nilai;
                if (scoreInputEl) {
                    const result = clampEssayScoreValue(scoreInputEl.value, maxScore);
                    essayScores[activeQuestionId] = result.value;
                    if (result.reason) scoreInputEl.value = result.value;
                    applyEssayScoreFeedback(result.reason, maxScore, result.value);
                }
                saveGradingState();
                clearTimeout(_essaySaveHideTimer);
                btnSaveEssay.style.display = 'none';
                if (essaySaveStatus) {
                    essaySaveStatus.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg> Nilai tersimpan`;
                }
                _essaySaveHideTimer = setTimeout(() => {
                    if (essaySaveRow) essaySaveRow.style.display = 'none';
                }, 2000);
            });
        }
    }
}

function renderQuestion() {
    const data = questionsData[activeQuestionId];
    if (!data) return;
    const idx = questionIds.indexOf(activeQuestionId);

    document.getElementById('questionNumberTag').textContent = `Soal No. ${idx + 1}`;
    document.getElementById('bottomNavProgress').textContent = `Soal ${idx + 1} dari ${totalQuestions}`;

    const doubtBadge = document.getElementById('doubtFlagBadge');
    if (doubtBadge) doubtBadge.style.display = doubts[activeQuestionId] ? '' : 'none';

    mountAudioBlock(activeQuestionId, data);
    mountVideoBlock(activeQuestionId, data);
    mountQuestionBody(data);
    renderAnswerArea();

    updateBottomNavButtons();
}

function updateBottomNavButtons() {
    const btnNext = document.getElementById('btnNextSoal');
    const btnSubmit = document.getElementById('btnOpenSubmit');
    const idx = questionIds.indexOf(activeQuestionId);
    const isLast = idx >= totalQuestions - 1;

    document.getElementById('btnPrevSoal').disabled = idx <= 0;
    if (isLast) {
        btnNext.style.display = 'none';
        btnSubmit.style.display = '';
    } else {
        btnNext.style.display = '';
        btnNext.disabled = false;
        btnSubmit.style.display = 'none';
    }
}

/* ==========================================================================
   NAVIGASI SOAL — bebas lintas section (tidak dikunci seperti mode peserta,
   karena Sensei perlu bisa meninjau seluruh soal kapan saja)
   ========================================================================== */
function goToQuestion(id) {
    if (id === activeQuestionId) return;
    activeQuestionId = id;
    activeSectionIndex = findSectionIndexForQuestion(id);
    renderQuestion();
    renderQNav();
    document.querySelector('.question-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function prevSoal() {
    const idx = questionIds.indexOf(activeQuestionId);
    if (idx > 0) goToQuestion(questionIds[idx - 1]);
}
function nextSoal() {
    const idx = questionIds.indexOf(activeQuestionId);
    if (idx < totalQuestions - 1) goToQuestion(questionIds[idx + 1]);
}
document.getElementById('btnPrevSoal').addEventListener('click', prevSoal);
document.getElementById('btnNextSoal').addEventListener('click', nextSoal);

/* ==========================================================================
   STATUS PENYIMPANAN KOREKSI (pengganti autosave-indicator versi peserta)
   ========================================================================== */
let _gradingSaveTimeout = null, _gradingHideTimer = null;
function triggerGradingSave() {
    hasUnsavedGrading = true;
    const el = document.getElementById('autosaveStatus');
    clearTimeout(_gradingSaveTimeout);
    clearTimeout(_gradingHideTimer);
    saveGradingState();

    if (!el) return;

    el.className = 'autosave-indicator is-saving is-visible grading-status-indicator';
    el.innerHTML = `<svg class="icon icon-sm" style="animation:spin 0.8s linear infinite;flex-shrink:0;" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Menyimpan koreksi...`;

    _gradingSaveTimeout = setTimeout(() => {
        el.className = 'autosave-indicator is-saved is-visible grading-status-indicator';
        el.innerHTML = `<svg class="icon icon-sm" style="flex-shrink:0;" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg> Koreksi tersimpan`;
        _gradingHideTimer = setTimeout(() => {
            el.classList.remove('is-visible');
            setTimeout(() => { el.className = 'autosave-indicator'; }, 380);
        }, 2000);
    }, 500);
}

/* ==========================================================================
   INFO DURASI & WAKTU KIRIM (dipindahkan ke Info Summary panel navigasi soal
   — statis, bukan countdown, hanya menampilkan durasi pengerjaan peserta
   yang sudah selesai)
   ========================================================================== */
function renderDurasiPill() {
    document.getElementById('qnavInfoDurasi').textContent = formatHMS(SUBMISSION_DATA.durasiPengerjaanDetik || 0);
    const selesai = SUBMISSION_DATA.waktuSelesai ? new Date(SUBMISSION_DATA.waktuSelesai) : null;
    document.getElementById('qnavInfoWaktuKirim').textContent = selesai
        ? selesai.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        : '--:--';
}

/* ==========================================================================
   SIMPAN KOREKSI & KELUAR
   ========================================================================== */
const submitModal = document.getElementById('submitModal');
document.getElementById('btnOpenSubmit').addEventListener('click', () => {
    const result = calculateScore();
    document.getElementById('submitModalDesc').innerHTML =
        `Nilai sementara saat ini: <strong>${result.nilaiAkhir}</strong>. ` +
        (result.esayPending > 0 ? `Masih ada <strong>${result.esayPending}</strong> soal essay belum dinilai. ` : '') +
        `Lanjutkan menyimpan koreksi?`;
    submitModal.classList.add('show');
});
document.getElementById('btnCancelSubmit').addEventListener('click', () => submitModal.classList.remove('show'));
document.getElementById('btnConfirmSubmit').addEventListener('click', () => {
    saveGradingState();
    hasUnsavedGrading = false;
    submitModal.classList.remove('show');
    showExamResult('successModal');
    document.getElementById('successModal').classList.add('show');
});

const exitModal = document.getElementById('exitModal');
const btnExitEl = document.getElementById('btnExit');

/* --------------------------------------------------------------------
   NAVIGATION GUARD — konfirmasi sebelum berpindah halaman
   Menggunakan kembali exitModal yang sudah ada untuk 3 sumber navigasi:
   1) Tombol "Kembali" (btnExit)
   2) Link/menu di sidebar
   3) Tombol Back/Forward browser (via popstate trick)
   allowUnload dipakai supaya native beforeunload TIDAK ikut muncul
   ketika navigasi sudah dikonfirmasi lewat modal custom (anti double warning).
   -------------------------------------------------------------------- */
let allowUnload = false;
let pendingNav = null; // { type: 'link', url } atau { type: 'popstate' }

function openExitModal(nav) {
    pendingNav = nav;
    exitModal.classList.add('show');
}

if (btnExitEl) btnExitEl.addEventListener('click', () => openExitModal({ type: 'link', url: '../' }));

document.querySelectorAll('#sidebar a.menu-item').forEach((link) => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        openExitModal({ type: 'link', url: link.href });
    });
});

document.getElementById('btnCancelExit').addEventListener('click', () => {
    exitModal.classList.remove('show');
    pendingNav = null;
    // Untuk percobaan back/forward yang dibatalkan, state sudah "dinetralkan"
    // oleh popstate handler di bawah — halaman tetap diam di tempat.
});

document.getElementById('btnConfirmExit').addEventListener('click', () => {
    saveGradingState();
    allowUnload = true;
    exitModal.classList.remove('show');
    const nav = pendingNav;
    pendingNav = null;
    if (nav && nav.type === 'popstate') {
        window.removeEventListener('popstate', handlePopState);
        history.go(-(extraGuardStates + 1));
    } else if (nav && nav.type === 'link') {
        window.location.href = nav.url;
    } else {
        window.location.href = '../';
    }
});

/* Back/Forward browser: cegah navigasi asli dengan trik pushState,
   lalu tampilkan modal konfirmasi yang sama. */
let extraGuardStates = 0;
history.pushState({ guardExit: true }, '', location.href);
extraGuardStates = 1;

function handlePopState() {
    if (allowUnload) return;
    // Netralkan percobaan back/forward: dorong lagi state agar user tetap di halaman ini
    history.pushState({ guardExit: true }, '', location.href);
    extraGuardStates++;
    if (!exitModal.classList.contains('show')) {
        openExitModal({ type: 'popstate' });
    }
}
window.addEventListener('popstate', handlePopState);

/* Refresh/reload: biarkan dialog bawaan browser (beforeunload) yang muncul.
   Tidak muncul jika unload berasal dari navigasi yang sudah dikonfirmasi
   lewat modal custom di atas (allowUnload = true) agar tidak double warning. */
window.addEventListener('beforeunload', (e) => {
    if (hasUnsavedGrading) saveGradingState();
    if (allowUnload) return;
    e.preventDefault();
    e.returnValue = '';
});

/* ==========================================================================
   INFO UJIAN (dipindahkan ke bagian atas .qnav-panel) & INISIALISASI HALAMAN
   ========================================================================== */
loadGradingState();

document.getElementById('qnavExamName').textContent = EXAM_DATA.namaUjian;
document.getElementById('qnavExamDesc').textContent = EXAM_DATA.deskripsi;
document.getElementById('qnavInfoPeserta').textContent = (SUBMISSION_DATA.siswa && SUBMISSION_DATA.siswa.nama) || '-';
document.getElementById('qnavInfoJumlah').textContent = totalQuestions + ' Soal';

(function renderExamInfoSummary() {
    const result = calculateScore();
    document.getElementById('qnavInfoNilai').textContent = result.nilaiAkhir + (result.esayPending > 0 ? ' (sementara)' : '');
    const statusEl = document.getElementById('qnavInfoStatus');
    statusEl.textContent = result.lulus ? 'LULUS' : 'TIDAK LULUS';
    statusEl.style.color = result.lulus ? 'var(--success)' : 'var(--danger)';
    if (result.esayPending > 0) {
        const note = document.getElementById('qnavNoteEssay');
        note.style.display = '';
        document.getElementById('qnavNoteEssayText').textContent =
            `Ada ${result.esayPending} soal essay yang belum dinilai. Nilai di atas masih sementara.`;
    }
})();

renderDurasiPill();
renderQuestion();
renderQNav();

/* ==========================================================================
   INDIKATOR SCROLL LEGEND NAVIGASI SOAL
   ========================================================================== */
(function initLegendScrollIndicator() {
    const legend = document.getElementById('qnavLegend');
    const fadeLeft = document.getElementById('qnavLegendFadeLeft');
    const fadeRight = document.getElementById('qnavLegendFadeRight');
    if (!legend || !fadeLeft || !fadeRight) return;

    function updateFades() {
        const hasOverflow = legend.scrollWidth > legend.clientWidth + 1;
        if (!hasOverflow) {
            fadeLeft.classList.remove('is-visible');
            fadeRight.classList.remove('is-visible');
            return;
        }
        const atStart = legend.scrollLeft <= 1;
        const atEnd = legend.scrollLeft + legend.clientWidth >= legend.scrollWidth - 1;
        fadeLeft.classList.toggle('is-visible', !atStart);
        fadeRight.classList.toggle('is-visible', !atEnd);
    }

    legend.addEventListener('scroll', updateFades, { passive: true });
    window.addEventListener('resize', updateFades);

    fadeLeft.addEventListener('click', () => {
        legend.scrollBy({ left: -Math.round(legend.clientWidth * 0.7), behavior: 'smooth' });
    });
    fadeRight.addEventListener('click', () => {
        legend.scrollBy({ left: Math.round(legend.clientWidth * 0.7), behavior: 'smooth' });
    });

    updateFades();
})();

/* ==========================================================================
   FOCUS MODE (identik dengan ujian.js)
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
        btnFocus.title = focusActive ? 'Keluar dari Focus Mode (F)' : 'Focus Mode: sembunyikan sidebar (F)';
    }
    btnFocus.addEventListener('click', () => toggleFocusMode());
    window._toggleFocusMode = toggleFocusMode;
})();

/* ==========================================================================
   MODAL SHORTCUT KEYBOARD (identik dengan ujian.js)
   ========================================================================== */
(function initShortcutModal() {
    const btnOpen = document.getElementById('btnShortcutHint');
    const btnClose = document.getElementById('btnCloseShortcut');
    const overlay = document.getElementById('shortcutModal');
    if (!btnOpen || !overlay) return;
    function openModal() { overlay.classList.add('show'); }
    function closeModal() { overlay.classList.remove('show'); }
    btnOpen.addEventListener('click', openModal);
    if (btnClose) btnClose.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    window._closeShortcutModal = closeModal;
    window._isShortcutModalOpen = () => overlay.classList.contains('show');
})();

/* ==========================================================================
   KEYBOARD SHORTCUTS — hanya navigasi (tanpa pilih jawaban A–D / ragu-ragu,
   karena mode ini read-only)
   ========================================================================== */
document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'input') return; // jangan ganggu input koreksi

    if (window._isShortcutModalOpen && window._isShortcutModalOpen()) {
        if (e.key === 'Escape') window._closeShortcutModal();
        return;
    }
    if (document.querySelector('.modal-overlay.show')) return;

    if (e.key === 'ArrowLeft') { e.preventDefault(); prevSoal(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); nextSoal(); }
    else if (e.key.toLowerCase() === 'f') { e.preventDefault(); if (window._toggleFocusMode) window._toggleFocusMode(); }
    else if (/^[1-9]$/.test(e.key) || (e.key === '0')) {
        const n = e.key === '0' ? 10 : parseInt(e.key, 10);
        if (questionIds[n - 1] !== undefined) goToQuestion(questionIds[n - 1]);
    }
});

/* ==========================================================================
   SIDEBAR & TOPBAR ADMIN (identik dengan Hasil Ujian Admin)
   ========================================================================== */
(function initAdminChrome() {
    // Sidebar toggle
    const sidebar = document.getElementById('sidebar');
    const mainWrapper = document.getElementById('mainWrapper');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const examBottomNav = document.getElementById('examBottomNav');
    if (sidebarToggle && sidebar && mainWrapper) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            mainWrapper.classList.toggle('expanded');
            if (examBottomNav) examBottomNav.classList.toggle('sidebar-open');
        });
    }

    // Jam digital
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
    if (clockElement || hourProgress) {
        setInterval(updateClock, 1000);
        updateClock();
    }

    // Dropdown profil
    const profileToggle = document.getElementById('profileToggle');
    const profileDropdown = document.getElementById('profileDropdown');
    if (profileToggle && profileDropdown) {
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
})();