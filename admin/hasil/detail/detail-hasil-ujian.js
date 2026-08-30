/* ==========================================================================
   DETAIL HASIL UJIAN PESERTA — ADMIN (MODE REVIEW / READ-ONLY)

   Halaman ini menampilkan ulang jawaban seorang peserta persis seperti yang
   ia lihat saat mengerjakan ujian (struktur & styling mengikuti halaman
   Ujian Siswa / ujian.js), namun read-only: tidak ada timer, tidak ada
   submit, tidak ada perubahan jawaban.

   DATA DUMMY — ganti EXAM_RESULT_DATA ini dengan hasil fetch dari backend
   (detail hasil ujian per peserta) saat API sudah tersedia. Struktur soal
   (questionsData) sengaja disusun senada dengan EXAM_DATA di ujian.js,
   ditambah field-field khusus hasil: jawabanPeserta, jawabanBenar, dsb.
   Urutan soal & urutan pilihan di sini adalah SNAPSHOT persis seperti yang
   tampil ke peserta saat ujian berlangsung (acak-jika-ada sudah "dibekukan"
   oleh backend), sehingga tidak perlu logika acak ulang di halaman ini.
   ========================================================================== */
const EXAM_RESULT_DATA = {
    namaUjian: "Tryout JFT Basic A2 - Sesi Pagi",
    namaPeserta: "Siti Rahmawati",
    tanggalUjian: "24 Agustus 2026",
    durasiMenit: 1,
    durasiPengerjaanDetik: 47,
    passingGrade: 60,
    nilaiAkhir: 70,
    status: "lulus", // 'lulus' | 'gagal'

    // Urutan soal persis seperti yang dilihat peserta saat ujian (snapshot)
    urutanSoalId: [3, 1, 4, 2, 5],

    questionsData: {
        1: {
            id: 1, tipe: 'pg', nilaiMaksimal: 10,
            audio: false, hasAudioFile: false, audioUrl: null,
            hasImage: false, imgUrl: null, imgPosition: 'bawah',
            hasVideo: false, videoUrl: null,
            pertanyaan: 'Pilih jawaban yang paling tepat untuk kalimat berikut: watashi wa {学生|がくせい} desu. Kalimat ini berarti...',
            pilihan: ['Saya adalah guru', 'Saya adalah pelajar', 'Saya adalah dokter', 'Saya adalah pegawai'],
            pilihanImg: [null, null, null, null],
            jawabanBenar: 'B',
            jawabanPeserta: 'B',
            raguRagu: false
        },
        2: {
            id: 2, tipe: 'pg', nilaiMaksimal: 10,
            audio: true, hasAudioFile: true,
            audioUrl: 'https://latihansoalsswpengolahanmakanan.vercel.app/latihan001/assets/audio001.mp3',
            hasImage: false, imgUrl: null, imgPosition: 'bawah',
            hasVideo: false, videoUrl: null,
            pertanyaan: 'Dengarkan audio berikut, kemudian pilih jawaban yang sesuai dengan percakapan yang Anda dengar.',
            pilihan: ['Di stasiun', 'Di restoran', 'Di sekolah', 'Di rumah sakit'],
            pilihanImg: [null, null, null, null],
            jawabanBenar: 'B',
            jawabanPeserta: 'A',
            raguRagu: true
        },
        3: {
            id: 3, tipe: 'pg', nilaiMaksimal: 10,
            audio: false, hasAudioFile: false, audioUrl: null,
            hasImage: true, imgUrl: 'https://placehold.co/600x400?text=Question+Image', imgPosition: 'bawah',
            hasVideo: false, videoUrl: null,
            pertanyaan: 'Perhatikan gambar di bawah ini. Kata yang tepat untuk menyebut benda tersebut dalam bahasa Jepang adalah...',
            pilihan: ['{机|つくえ}', '{椅子|いす}', '{本|ほん}', '{窓|まど}'],
            pilihanImg: [null, null, null, null],
            jawabanBenar: 'A',
            jawabanPeserta: 'A',
            raguRagu: false
        },
        4: {
            id: 4, tipe: 'essay', nilaiMaksimal: 20,
            audio: false, hasAudioFile: false, audioUrl: null,
            hasImage: false, imgUrl: null, imgPosition: 'bawah',
            hasVideo: true, videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
            pertanyaan: 'Jelaskan secara singkat perbedaan penggunaan partikel {は|wa} dan {が|ga} dalam kalimat bahasa Jepang. Berikan masing-masing satu contoh kalimat.',
            jawabanPeserta: 'Partikel wa dipakai untuk topik kalimat yang sudah diketahui, contoh: watashi wa gakusei desu. Partikel ga dipakai untuk menekankan subjek baru/informasi baru, contoh: dare ga kimasu ka.',
            nilaiDiperoleh: 15,
            catatanPenilai: 'Penjelasan sudah tepat, contoh kalimat kedua kurang lengkap.',
            raguRagu: false
        },
        5: {
            id: 5, tipe: 'pg', nilaiMaksimal: 10,
            audio: false, hasAudioFile: false, audioUrl: null,
            hasImage: false, imgUrl: null, imgPosition: 'bawah',
            hasVideo: false, videoUrl: null,
            pertanyaan: 'Manakah bentuk lampau (past tense) yang tepat dari kata kerja {食べる|たべる} (makan)?',
            pilihan: ['{食べます|たべます}', '{食べた|たべた}', '{食べない|たべない}', '{食べて|たべて}'],
            pilihanImg: [null, null, null, null],
            jawabanBenar: 'B',
            jawabanPeserta: null, // tidak dijawab
            raguRagu: false
        }
    }
};

/* ==========================================================================
   STATE HALAMAN
   ========================================================================== */
const questionsData = EXAM_RESULT_DATA.questionsData;
const questionIds = (EXAM_RESULT_DATA.urutanSoalId && EXAM_RESULT_DATA.urutanSoalId.length)
    ? EXAM_RESULT_DATA.urutanSoalId
    : Object.keys(questionsData).map(Number).sort((a, b) => a - b);
const totalQuestions = questionIds.length;

let activeQuestionId = questionIds[0];

/* ==========================================================================
   FURIGANA PARSER (identik dengan Ujian Siswa)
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

function formatDurasiPengerjaan(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = Math.floor(totalSec % 60);
    if (m <= 0) return `${s} detik`;
    return `${m} menit ${s} detik`;
}

/* ==========================================================================
   HASIL: helper penilaian per soal
   ========================================================================== */
function getQuestionStatus(id) {
    const data = questionsData[id];
    if (data.tipe === 'essay') {
        if (data.jawabanPeserta === undefined || data.jawabanPeserta === null || data.jawabanPeserta.trim() === '') {
            return 'empty';
        }
        return 'answered-essay'; // dinilai manual, tidak diberi label benar/salah otomatis
    }
    if (data.jawabanPeserta === undefined || data.jawabanPeserta === null || data.jawabanPeserta === '') {
        return 'empty';
    }
    return data.jawabanPeserta === data.jawabanBenar ? 'correct' : 'wrong';
}

/* ==========================================================================
   CUSTOM AUDIO PLAYER (mode review — kontrol bebas, tanpa batas putar)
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

    // Mode review: admin boleh menggeser audio bebas untuk memeriksa
    seek.addEventListener('input', () => {
        if (audioEl.duration) audioEl.currentTime = (seek.value / 100) * audioEl.duration;
    });
}

/* ==========================================================================
   RENDER: RINGKASAN HASIL UJIAN
   ========================================================================== */
function renderResultSummary() {
    const d = EXAM_RESULT_DATA;
    const jumlahBenar = questionIds.filter(id => getQuestionStatus(id) === 'correct').length;
    const jumlahSalah = questionIds.filter(id => getQuestionStatus(id) === 'wrong').length;
    const jumlahTidakDijawab = questionIds.filter(id => getQuestionStatus(id) === 'empty').length;
    const isLulus = d.status === 'lulus';

    document.getElementById('examName').textContent = d.namaUjian;
    document.getElementById('pesertaLabel').textContent = `Peserta: ${d.namaPeserta} · ${d.tanggalUjian}`;

    const statusBadge = document.getElementById('statusBadge');
    statusBadge.textContent = isLulus ? 'Lulus' : 'Tidak Lulus';
    statusBadge.className = 'status-badge ' + (isLulus ? 'is-lulus' : 'is-gagal');

    document.getElementById('statNamaPeserta').textContent = d.namaPeserta;
    document.getElementById('statNilai').textContent = d.nilaiAkhir;
    document.getElementById('statBenar').textContent = jumlahBenar;
    document.getElementById('statSalah').textContent = jumlahSalah;
    document.getElementById('statTidakDijawab').textContent = jumlahTidakDijawab;
    document.getElementById('statDurasi').textContent = formatDurasiPengerjaan(d.durasiPengerjaanDetik);
    document.getElementById('statStatus').textContent = isLulus ? 'Lulus' : 'Tidak Lulus';

    document.getElementById('sumBenar').textContent = jumlahBenar;
    document.getElementById('sumSalah').textContent = jumlahSalah;
    document.getElementById('sumTidakDijawab').textContent = jumlahTidakDijawab;
}

/* ==========================================================================
   RENDER: NAVIGASI NOMOR SOAL
   ========================================================================== */
function renderQNav() {
    const grid = document.getElementById('qnavGrid');
    grid.innerHTML = '';
    questionIds.forEach((id, idx) => {
        const status = getQuestionStatus(id);
        const isActive = id === activeQuestionId;
        const wasDoubt = !!questionsData[id].raguRagu;

        const btn = document.createElement('button');
        let cls = 'qnav-item';
        if (status === 'correct') cls += ' is-correct';
        else if (status === 'wrong') cls += ' is-wrong';
        if (isActive) cls += ' is-active';
        if (wasDoubt) cls += ' was-doubt';
        btn.className = cls;
        btn.textContent = idx + 1;
        btn.title = status === 'answered-essay' ? 'Dijawab (essay)' : '';
        btn.addEventListener('click', () => goToQuestion(id));
        grid.appendChild(btn);
    });
}

/* ==========================================================================
   RENDER: SOAL AKTIF (REVIEW)
   ========================================================================== */
function renderQuestion() {
    const data = questionsData[activeQuestionId];
    if (!data) return;
    const idx = questionIds.indexOf(activeQuestionId);

    document.getElementById('questionNumberTag').textContent = `Soal No. ${idx + 1}`;
    document.getElementById('bottomNavProgress').textContent = `Soal ${idx + 1} dari ${totalQuestions}`;

    // Badge ragu-ragu (informasi, bukan tombol)
    const flagsWrap = document.getElementById('questionFlags');
    flagsWrap.innerHTML = '';
    if (data.raguRagu) {
        const badge = document.createElement('span');
        badge.className = 'doubt-flag-badge';
        badge.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> Ditandai ragu-ragu oleh peserta`;
        flagsWrap.appendChild(badge);
    }

    // Video (jika ada)
    const videoWrap = document.getElementById('videoBlockWrap');
    videoWrap.innerHTML = '';
    if (data.hasVideo && data.videoUrl) {
        const block = document.createElement('div');
        block.className = 'video-block';
        block.innerHTML = `
            <div class="audio-block-label"><span>Video Soal</span></div>
            <video controls preload="metadata" src="${data.videoUrl}"></video>`;
        videoWrap.appendChild(block);
    }

    // Audio (jika ada) — mode review, tanpa batas putar
    const audioWrap = document.getElementById('audioBlockWrap');
    audioWrap.innerHTML = '';
    if (data.audio && data.hasAudioFile) {
        const block = document.createElement('div');
        block.className = 'audio-block';
        block.innerHTML = `
            <div class="audio-block-label">
                <span>Audio Soal</span>
                <span class="audio-plays-left">Putar bebas (mode review)</span>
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

    // Teks soal + gambar
    const bodyWrap = document.getElementById('questionBodyWrap');
    const questionHtml = `<div class="question-text">${parseFurigana(data.pertanyaan)}</div>`;
    const imgHtml = (data.hasImage && data.imgUrl) ? `<img class="question-image" src="${data.imgUrl}" alt="Gambar soal">` : '';
    if (data.hasImage && data.imgUrl && data.imgPosition === 'atas') {
        bodyWrap.innerHTML = imgHtml + questionHtml;
    } else {
        bodyWrap.innerHTML = questionHtml + imgHtml;
    }

    // Area jawaban
    const answerWrap = document.getElementById('answerAreaWrap');
    answerWrap.innerHTML = '';

    if (data.tipe === 'pg') {
        // Banner jika peserta tidak menjawab
        if (!data.jawabanPeserta) {
            const banner = document.createElement('div');
            banner.className = 'unanswered-banner';
            banner.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Peserta tidak menjawab soal ini.`;
            answerWrap.appendChild(banner);
        }

        const list = document.createElement('div');
        list.className = 'choices-list';

        data.pilihan.forEach((teks, i) => {
            const choiceImg = data.pilihanImg ? data.pilihanImg[i] : null;
            const hasText = (teks || '').trim() !== '';
            const hasImg = choiceImg !== null && choiceImg !== undefined;
            if (!hasText && !hasImg) return;

            const letter = String.fromCharCode(65 + i);
            const isCorrectAnswer = letter === data.jawabanBenar;
            const isPesertaAnswer = letter === data.jawabanPeserta;
            const isWrongSelected = isPesertaAnswer && !isCorrectAnswer;

            const opt = document.createElement('label');
            let optClass = 'choice-option is-review';
            if (isCorrectAnswer) optClass += ' is-correct-answer';
            if (isWrongSelected) optClass += ' is-wrong-selected';
            opt.className = optClass;

            let contentHtml = '<div class="choice-content">';
            if (hasText) contentHtml += `<div class="choice-text">${parseFurigana(teks)}</div>`;
            if (hasImg) {
                const src = (typeof choiceImg === 'object' && choiceImg.url) ? choiceImg.url : choiceImg;
                contentHtml += `<img class="choice-img" src="${src}" alt="Gambar pilihan ${letter}">`;
            }
            if (isCorrectAnswer) {
                contentHtml += `<div class="choice-result-tag tag-correct"><svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><polyline points="20 6 9 17 4 12"></polyline></svg> Jawaban Benar</div>`;
            } else if (isWrongSelected) {
                contentHtml += `<div class="choice-result-tag tag-wrong"><svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> Jawaban Peserta (Salah)</div>`;
            }
            contentHtml += '</div>';

            opt.innerHTML = `
                <input type="radio" name="jawaban_pg_review" value="${letter}" ${isPesertaAnswer ? 'checked' : ''} disabled>
                <div class="choice-letter">${letter}</div>
                ${contentHtml}
                <div class="choice-check">
                    <svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <svg class="icon-cross" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </div>`;

            list.appendChild(opt);
        });

        answerWrap.appendChild(list);

    } else {
        // Essay — tampilkan jawaban peserta sebagai teks read-only
        const isEmpty = !data.jawabanPeserta || data.jawabanPeserta.trim() === '';

        if (isEmpty) {
            const banner = document.createElement('div');
            banner.className = 'unanswered-banner';
            banner.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Peserta tidak menjawab soal ini.`;
            answerWrap.appendChild(banner);
        }

        const wrap = document.createElement('div');
        const boxClass = 'essay-review-box' + (isEmpty ? ' is-empty' : '');
        const boxText = isEmpty ? 'Tidak ada jawaban.' : data.jawabanPeserta;

        let scoreRowHtml = '';
        if (!isEmpty) {
            const nilaiText = (data.nilaiDiperoleh !== undefined && data.nilaiDiperoleh !== null)
                ? `${data.nilaiDiperoleh} / ${data.nilaiMaksimal}`
                : 'Belum dinilai';
            scoreRowHtml = `
                <div class="essay-score-row">
                    <span class="essay-score-badge">Skor: ${nilaiText}</span>
                    ${data.catatanPenilai ? `<span class="essay-note">Catatan Sensei: ${data.catatanPenilai}</span>` : ''}
                </div>`;
        }

        wrap.innerHTML = `<div class="${boxClass}">${boxText}</div>${scoreRowHtml}`;
        answerWrap.appendChild(wrap);
    }

    updateBottomNavButtons();
}

function updateBottomNavButtons() {
    const idx = questionIds.indexOf(activeQuestionId);
    document.getElementById('btnPrevSoal').disabled = idx <= 0;
    document.getElementById('btnNextSoal').disabled = idx >= totalQuestions - 1;
}

function goToQuestion(id) {
    if (id === activeQuestionId) return;
    activeQuestionId = id;
    renderQuestion();
    renderQNav();
    document.querySelector('.question-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function prevSoal() { const idx = questionIds.indexOf(activeQuestionId); if (idx > 0) goToQuestion(questionIds[idx - 1]); }
function nextSoal() { const idx = questionIds.indexOf(activeQuestionId); if (idx < totalQuestions - 1) goToQuestion(questionIds[idx + 1]); }

document.getElementById('btnPrevSoal').addEventListener('click', prevSoal);
document.getElementById('btnNextSoal').addEventListener('click', nextSoal);

// Tombol kembali — arahkan ke halaman daftar peserta/hasil ujian admin
document.getElementById('btnBack').addEventListener('click', () => {
    window.history.back();
});

/* ── Navigasi keyboard: hanya panah kiri/kanan (tanpa shortcut pilih jawaban) ── */
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevSoal(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextSoal(); }
});

/* ==========================================================================
   INIT
   ========================================================================== */
renderResultSummary();
renderQuestion();
renderQNav();
