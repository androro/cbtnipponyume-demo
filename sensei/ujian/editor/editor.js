/* ==========================================================================
   GLOBAL & STATE MANAGEMENT
   ========================================================================== */
const sidebar = document.getElementById('sidebar');
const mainWrapper = document.getElementById('mainWrapper');
const sidebarToggle = document.getElementById('sidebarToggle');

sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    mainWrapper.classList.toggle('expanded');
});

// DOM Elements
const selectTipeSoal = document.getElementById('selectTipeSoal');
const pgContainer = document.getElementById('pgContainer');
const essayContainer = document.getElementById('essayContainer');
const switchAudio = document.getElementById('switchAudio');
const audioSection = document.getElementById('audioSection');
const switchVideo = document.getElementById('switchVideo');
const videoSection = document.getElementById('videoSection');
const editorSkeleton = document.getElementById('editorSkeleton');
const editorForm = document.getElementById('editorForm');
const editorTitle = document.getElementById('editorTitle');
const btnSimpan = document.getElementById('btnSimpan');
const questionList = document.getElementById('questionList');

const inputPertanyaan = document.getElementById('inputPertanyaan');
const inputPembahasan = document.getElementById('inputPembahasan');

// Helpers untuk WYSIWYG contenteditable
function getPertanyaanValue() {
    // Kembalikan innerHTML untuk menjaga format bold/italic/underline
    return inputPertanyaan.innerHTML || '';
}
function setPertanyaanValue(html) {
    inputPertanyaan.innerHTML = html || '';
}
const inputEssay = document.getElementById('inputEssay');
const inputNilai = document.getElementById('inputNilai');
inputNilai.addEventListener('input', function() {
    // Hanya izinkan angka dan satu koma (untuk desimal, misal 3,75)
    let val = this.value.replace(/[^0-9,]/g, '');
    const parts = val.split(',');
    if (parts.length > 2) val = parts[0] + ',' + parts.slice(1).join('');
    this.value = val;

    // Update Total Poin di ringkasan seketika, tidak perlu menunggu autosave selesai
    if (activeQuestionId && questionsData[activeQuestionId]) {
        questionsData[activeQuestionId].nilai = parseNilaiInput(val);
        updateSummaryData();
    }
});

let questionsData = {};
let activeQuestionId = 1; 
let loadingTimeout = null; 
let autosaveTimeout = null;

/* ==========================================================================
   SECTION STATE
   sectionsData: array of { id, nama, order }
   Setiap soal memiliki sectionId yang merujuk ke salah satu section.
   ========================================================================== */
let sectionsData = [];
let sectionIdCounter = 1;
let activeSectionModalId = null; // null = tambah baru, angka = edit
let sectionToDeleteId = null;

function generateSectionId() {
    return sectionIdCounter++;
}

function getSectionById(id) {
    return sectionsData.find(s => s.id === id) || null;
}

function getSectionsSorted() {
    return [...sectionsData].sort((a, b) => a.order - b.order);
}

function getQuestionsInSection(sectionId) {
    return Object.values(questionsData)
        .filter(q => q.sectionId === sectionId)
        .sort((a, b) => a.id - b.id);
}

/* ---------- MODAL: Tambah / Edit Section ---------- */
function openSectionModal(editId) {
    activeSectionModalId = editId || null;
    const modal = document.getElementById('sectionModal');
    const titleEl = document.getElementById('sectionModalTitle');
    const inputEl = document.getElementById('inputSectionNama');
    const errEl = document.getElementById('errSectionNama');

    errEl.style.display = 'none';
    inputEl.classList.remove('is-invalid');

    if (activeSectionModalId !== null) {
        const sec = getSectionById(activeSectionModalId);
        titleEl.textContent = 'Edit Section';
        inputEl.value = sec ? sec.nama : '';
    } else {
        titleEl.textContent = 'Tambah Section';
        inputEl.value = '';
    }

    modal.classList.add('show');
    setTimeout(() => inputEl.focus(), 150);
}

function closeSectionModal() {
    document.getElementById('sectionModal').classList.remove('show');
    activeSectionModalId = null;
}

function saveSectionModal() {
    const inputEl = document.getElementById('inputSectionNama');
    const errEl = document.getElementById('errSectionNama');
    const nama = inputEl.value.trim();

    if (!nama) {
        errEl.style.display = 'flex';
        inputEl.classList.add('is-invalid');
        inputEl.focus();
        return;
    }
    errEl.style.display = 'none';
    inputEl.classList.remove('is-invalid');

    if (activeSectionModalId !== null) {
        // Edit existing
        const sec = getSectionById(activeSectionModalId);
        if (sec) sec.nama = nama;
    } else {
        // Tambah baru
        const newOrder = sectionsData.length > 0 ? Math.max(...sectionsData.map(s => s.order)) + 1 : 1;
        sectionsData.push({ id: generateSectionId(), nama, order: newOrder, collapsed: false });
    }

    closeSectionModal();
    renderQuestionList();
    markUnsaved();
}

/* ---------- MODAL: Hapus Section ---------- */
function openDeleteSectionModal(sectionId) {
    sectionToDeleteId = sectionId;
    const sec = getSectionById(sectionId);
    const soalCount = getQuestionsInSection(sectionId).length;
    const desc = document.getElementById('deleteSectionDesc');
    if (sec) {
        desc.textContent = soalCount > 0
            ? `Section "${sec.nama}" dan ${soalCount} soal di dalamnya akan dihapus secara permanen.`
            : `Section "${sec.nama}" akan dihapus.`;
    }
    document.getElementById('deleteSectionModal').classList.add('show');
}

function closeDeleteSectionModal() {
    document.getElementById('deleteSectionModal').classList.remove('show');
    sectionToDeleteId = null;
}

function executeHapusSection() {
    if (sectionToDeleteId === null) return;

    // Hapus semua soal dalam section ini
    Object.keys(questionsData).forEach(key => {
        if (questionsData[key].sectionId === sectionToDeleteId) {
            delete questionsData[key];
        }
    });

    // Hapus section dari array
    sectionsData = sectionsData.filter(s => s.id !== sectionToDeleteId);

    // Jika soal aktif terhapus, reset
    if (!questionsData[activeQuestionId]) {
        activeQuestionId = null;
    }

    // Reindex soal yang tersisa
    const remaining = Object.values(questionsData).sort((a, b) => a.id - b.id);
    questionsData = {};
    remaining.forEach((q, idx) => {
        q.id = idx + 1;
        questionsData[q.id] = q;
    });

    closeDeleteSectionModal();
    renderQuestionList();

    // Muat soal pertama yang ada, atau tampilkan empty state
    const firstId = Object.keys(questionsData).length > 0 ? 1 : null;
    if (firstId) {
        selectQuestion(firstId, null);
    } else {
        activeQuestionId = null;
        document.getElementById('editorForm').style.display = 'none';
        document.getElementById('editorEmpty').style.display = 'flex';
    }

    updateSummaryData();
    markUnsaved();
    showToast('Section berhasil dihapus.', 'success');
}

function toggleSectionCollapse(sectionId) {
    const sec = getSectionById(sectionId);
    if (sec) sec.collapsed = !sec.collapsed;
    renderQuestionList();
}

function moveSectionOrder(sectionId, direction) {
    const sorted = getSectionsSorted();
    const idx = sorted.findIndex(s => s.id === sectionId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    const tempOrder = sorted[idx].order;
    sorted[idx].order = sorted[swapIdx].order;
    sorted[swapIdx].order = tempOrder;

    renderQuestionList();
    markUnsaved();
}

/* ---------- Context menu ⋮ untuk urutan section ---------- */
(function initSectionOrderMenu() {
    const menu = document.createElement('div');
    menu.id = 'sectionOrderMenu';
    menu.className = 'q-context-menu';
    menu.style.display = 'none';
    document.body.appendChild(menu);

    function closeMenu() {
        menu.style.display = 'none';
        menu._sectionId = null;
    }

    window.toggleSectionOrderMenu = function(e, sectionId, isFirst, isLast) {
        e.stopPropagation();

        // Tutup jika sedang menampilkan menu untuk section yang sama
        if (menu.style.display !== 'none' && menu._sectionId === sectionId) {
            closeMenu();
            return;
        }

        menu._sectionId = sectionId;
        const _sa = `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
        menu.innerHTML = `
            <button class="q-context-menu-item" data-action="edit">
                <svg viewBox="0 0 24 24" width="13" height="13" ${_sa} class="svg-shrink-0"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                Edit Section
            </button>
            <button class="q-context-menu-item${isFirst ? ' disabled' : ''}" data-action="up" ${isFirst ? 'disabled' : ''}>
                <svg viewBox="0 0 24 24" width="13" height="13" ${_sa} class="svg-shrink-0"><polyline points="18 15 12 9 6 15"></polyline></svg>
                Pindahkan ke Atas
            </button>
            <button class="q-context-menu-item${isLast ? ' disabled' : ''}" data-action="down" ${isLast ? 'disabled' : ''}>
                <svg viewBox="0 0 24 24" width="13" height="13" ${_sa} class="svg-shrink-0"><polyline points="6 9 12 15 18 9"></polyline></svg>
                Pindahkan ke Bawah
            </button>
            <div class="q-context-menu-separator"></div>
            <button class="q-context-menu-item danger" data-action="delete">
                <svg viewBox="0 0 24 24" width="13" height="13" ${_sa} class="svg-shrink-0"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                Hapus Section
            </button>
        `;

        // Posisikan menu di bawah tombol ⋮
        const btn = e.currentTarget;
        const rect = btn.getBoundingClientRect();
        menu.style.display = 'block';
        const menuW = menu.offsetWidth;
        const menuH = menu.offsetHeight;

        let left = rect.right - menuW + window.scrollX;
        let top  = rect.bottom + 4 + window.scrollY;
        if (rect.right - menuW < 0) left = rect.left + window.scrollX;
        if (rect.bottom + 4 + menuH > window.innerHeight) top = rect.top - menuH - 4 + window.scrollY;

        menu.style.left = left + 'px';
        menu.style.top  = top  + 'px';
    };

    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('.q-context-menu-item');
        if (!btn || btn.disabled) return;
        const action = btn.getAttribute('data-action');
        const sid = menu._sectionId;
        closeMenu();
        if (sid === null) return;
        if (action === 'edit') openSectionModal(sid);
        else if (action === 'up' || action === 'down') moveSectionOrder(sid, action);
        else if (action === 'delete') openDeleteSectionModal(sid);
    });

    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('scroll', closeMenu, true);
})();

/* ==========================================================================
   REAL FILE UPLOAD HELPERS
   Semua file (audio soal, gambar soal, gambar opsi) di-upload sungguhan
   lewat <input type="file">, divalidasi tipe & ukurannya, lalu disimpan
   sebagai object URL (blob) di dalam state soal masing-masing supaya
   tetap muncul saat berpindah antar soal atau dibuka di Preview.
   ========================================================================== */
const AUDIO_MAX_BYTES = 5 * 1024 * 1024; // 5MB
const IMG_MAX_BYTES = 2 * 1024 * 1024; // 2MB
const VIDEO_MAX_BYTES = 50 * 1024 * 1024; // 50MB
const AUDIO_EXT = ['mp3', 'wav'];
const IMG_EXT = ['jpg', 'jpeg', 'png', 'webp'];
const VIDEO_EXT = ['mp4', 'webm', 'ogg'];

function getExt(filename) {
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDuration(seconds) {
    if (!isFinite(seconds) || isNaN(seconds)) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// Revoke object URL lama supaya tidak bocor memori saat file diganti/dihapus
function revokeIfBlob(url) {
    if (url && url.startsWith('blob:')) {
        try { URL.revokeObjectURL(url); } catch (e) {}
    }
}

/* ==========================================================================
   CUSTOM AUDIO PLAYER ENGINE
   Menggantikan UI/UX audio bawaan browser (<audio controls>) dengan kontrol
   kustom (tombol play/pause, seek bar, waktu, volume) yang mengikuti
   design system halaman ini. Elemen <audio> asli disembunyikan (display:none)
   dan hanya dipakai sebagai mesin pemutar; semua tampilan dikendalikan lewat
   wrapper ".cap" yang langsung mengikuti elemen <audio> di markup.
   ========================================================================== */
function setCapSeekFill(seekEl, pct) {
    pct = Math.max(0, Math.min(100, pct || 0));
    seekEl.style.background = `linear-gradient(to right, var(--primary) ${pct}%, var(--border) ${pct}%)`;
}

function initCustomAudioPlayer(audioEl, options) {
    if (!audioEl) return;
    const wrap = audioEl.nextElementSibling;
    if (!wrap || !wrap.classList.contains('cap')) return;

    const lockSeek = !!(options && options.lockSeek);

    const playBtn = wrap.querySelector('.cap-btn');
    const curEl = wrap.querySelector('.cap-current');
    const durEl = wrap.querySelector('.cap-duration');
    const seek = wrap.querySelector('.cap-seek');
    const muteBtn = wrap.querySelector('.cap-vol-btn');
    const volume = wrap.querySelector('.cap-volume');
    let isSeeking = false;

    function resetUI() {
        if (curEl) curEl.textContent = '0:00';
        if (durEl) durEl.textContent = '0:00';
        if (seek) { seek.value = 0; setCapSeekFill(seek, 0); }
        if (playBtn) playBtn.classList.remove('is-playing');
    }

    playBtn.addEventListener('click', () => {
        if (!audioEl.src) return;
        if (audioEl.paused) audioEl.play(); else audioEl.pause();
    });

    audioEl.addEventListener('play', () => playBtn.classList.add('is-playing'));
    audioEl.addEventListener('pause', () => playBtn.classList.remove('is-playing'));
    audioEl.addEventListener('ended', () => playBtn.classList.remove('is-playing'));

    audioEl.addEventListener('loadedmetadata', () => {
        durEl.textContent = formatDuration(audioEl.duration);
    });

    audioEl.addEventListener('timeupdate', () => {
        if (isSeeking) return;
        curEl.textContent = formatDuration(audioEl.currentTime);
        const pct = audioEl.duration ? (audioEl.currentTime / audioEl.duration) * 100 : 0;
        seek.value = pct;
        setCapSeekFill(seek, pct);
    });

    if (lockSeek) {
        // Mode Peserta Ujian: progress bar murni indikator, tidak bisa diklik/drag.
        // Tampilan tidak diubah — hanya interaksi yang dikunci.
        seek.setAttribute('tabindex', '-1');
        seek.setAttribute('aria-readonly', 'true');
        seek.style.pointerEvents = 'none';

        // Jaga-jaga kalau ada input non-mouse (keyboard/scripting) yang mencoba mengubah value:
        // paksa kembali sinkron dengan waktu audio sesungguhnya, jangan pernah melakukan seek nyata.
        seek.addEventListener('input', (e) => {
            const pct = audioEl.duration ? (audioEl.currentTime / audioEl.duration) * 100 : 0;
            seek.value = pct;
            setCapSeekFill(seek, pct);
        });

        // Kunci playback speed di 1x — cegah perubahan lewat cara apa pun.
        audioEl.addEventListener('ratechange', () => {
            if (audioEl.playbackRate !== 1) audioEl.playbackRate = 1;
        });
        audioEl.defaultPlaybackRate = 1;
        audioEl.playbackRate = 1;
    } else {
        seek.addEventListener('input', () => {
            isSeeking = true;
            curEl.textContent = formatDuration((seek.value / 100) * (audioEl.duration || 0));
            setCapSeekFill(seek, seek.value);
        });
        seek.addEventListener('change', () => {
            if (audioEl.duration) audioEl.currentTime = (seek.value / 100) * audioEl.duration;
            isSeeking = false;
        });
    }

    volume.addEventListener('input', () => {
        audioEl.volume = volume.value;
        audioEl.muted = false;
        muteBtn.classList.toggle('is-muted', Number(volume.value) === 0);
    });

    muteBtn.addEventListener('click', () => {
        audioEl.muted = !audioEl.muted;
        muteBtn.classList.toggle('is-muted', audioEl.muted);
        if (!audioEl.muted && audioEl.volume === 0) { audioEl.volume = 1; volume.value = 1; }
    });

    resetUI();
    // Simpan referensi reset supaya bisa dipanggil dari luar (mis. saat file audio dihapus)
    audioEl._capReset = resetUI;
}

function initCustomVideoPlayer(videoEl, options) {
    if (!videoEl) return;
    const wrap = videoEl.nextElementSibling;
    if (!wrap || !wrap.classList.contains('cvp')) return;

    const lockSeek = !!(options && options.lockSeek);

    const canvas   = wrap.querySelector('.cvp-canvas');
    const overlay  = wrap.querySelector('.cvp-overlay');
    const bigPlay  = wrap.querySelector('.cvp-big-play');
    const playBtn  = wrap.querySelector('.cvp-play-btn');
    const curEl    = wrap.querySelector('.cap-current');
    const durEl    = wrap.querySelector('.cap-duration');
    const seek     = wrap.querySelector('.cap-seek');
    const muteBtn  = wrap.querySelector('.cap-vol-btn');
    const volume   = wrap.querySelector('.cap-volume');
    const fullBtn  = wrap.querySelector('.cvp-fullscreen-btn');
    const ctx      = canvas ? canvas.getContext('2d') : null;
    let rafId      = null;
    let isSeeking  = false;

    function drawFrame() {
        if (!ctx || videoEl.paused || videoEl.ended) return;
        canvas.width  = videoEl.videoWidth  || canvas.offsetWidth;
        canvas.height = videoEl.videoHeight || canvas.offsetHeight;
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        rafId = requestAnimationFrame(drawFrame);
    }

    function stopDraw() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }

    function resetUI() {
        stopDraw();
        if (ctx && canvas) { ctx.clearRect(0, 0, canvas.width, canvas.height); }
        if (curEl)   curEl.textContent = '0:00';
        if (durEl)   durEl.textContent = '0:00';
        if (seek)    { seek.value = 0; setCapSeekFill(seek, 0); }
        if (playBtn) playBtn.classList.remove('is-playing');
        if (overlay) overlay.classList.add('show-overlay');
    }

    function syncOverlay() {
        const paused = videoEl.paused || videoEl.ended || videoEl.readyState < 2;
        overlay.classList.toggle('show-overlay', paused);
    }

    overlay.addEventListener('click', (e) => {
        if (e.target === bigPlay || bigPlay.contains(e.target)) return;
        if (!videoEl.src) return;
        if (videoEl.paused) videoEl.play(); else videoEl.pause();
    });
    bigPlay.addEventListener('click', () => {
        if (!videoEl.src) return;
        if (videoEl.paused) videoEl.play(); else videoEl.pause();
    });
    playBtn.addEventListener('click', () => {
        if (!videoEl.src) return;
        if (videoEl.paused) videoEl.play(); else videoEl.pause();
    });

    videoEl.addEventListener('play',  () => { playBtn.classList.add('is-playing');    syncOverlay(); drawFrame(); });
    videoEl.addEventListener('pause', () => { playBtn.classList.remove('is-playing'); syncOverlay(); stopDraw(); });
    videoEl.addEventListener('ended', () => { playBtn.classList.remove('is-playing'); syncOverlay(); stopDraw(); });

    videoEl.addEventListener('loadedmetadata', () => {
        if (durEl) durEl.textContent = formatDuration(videoEl.duration);
        syncOverlay();
    });

    videoEl.addEventListener('timeupdate', () => {
        if (isSeeking) return;
        if (curEl) curEl.textContent = formatDuration(videoEl.currentTime);
        const pct = videoEl.duration ? (videoEl.currentTime / videoEl.duration) * 100 : 0;
        if (seek) { seek.value = pct; setCapSeekFill(seek, pct); }
    });

    if (lockSeek) {
        seek.setAttribute('tabindex', '-1');
        seek.setAttribute('aria-readonly', 'true');
        seek.style.pointerEvents = 'none';
        seek.addEventListener('input', () => {
            const pct = videoEl.duration ? (videoEl.currentTime / videoEl.duration) * 100 : 0;
            seek.value = pct;
            setCapSeekFill(seek, pct);
        });
        videoEl.addEventListener('ratechange', () => {
            if (videoEl.playbackRate !== 1) videoEl.playbackRate = 1;
        });
        videoEl.defaultPlaybackRate = 1;
        videoEl.playbackRate = 1;
    } else {
        seek.addEventListener('input', () => {
            isSeeking = true;
            curEl.textContent = formatDuration((seek.value / 100) * (videoEl.duration || 0));
            setCapSeekFill(seek, seek.value);
        });
        seek.addEventListener('change', () => {
            if (videoEl.duration) videoEl.currentTime = (seek.value / 100) * videoEl.duration;
            isSeeking = false;
        });
    }

    volume.addEventListener('input', () => {
        videoEl.volume = volume.value;
        videoEl.muted  = false;
        muteBtn.classList.toggle('is-muted', Number(volume.value) === 0);
    });
    muteBtn.addEventListener('click', () => {
        videoEl.muted = !videoEl.muted;
        muteBtn.classList.toggle('is-muted', videoEl.muted);
        if (!videoEl.muted && videoEl.volume === 0) { videoEl.volume = 1; volume.value = 1; }
    });

    fullBtn.addEventListener('click', () => {
        const screenWrap = wrap.querySelector('.cvp-screen-wrap');
        if (!document.fullscreenElement) {
            screenWrap.requestFullscreen && screenWrap.requestFullscreen();
        } else {
            document.exitFullscreen && document.exitFullscreen();
        }
    });
    document.addEventListener('fullscreenchange', () => {
        wrap.classList.toggle('is-fullscreen', !!document.fullscreenElement);
    });

    resetUI();
    videoEl._capReset = resetUI;
}

// Inisialisasi Section dummy
sectionsData = [
    { id: sectionIdCounter++, nama: '文字・語彙', order: 1, collapsed: false },
    { id: sectionIdCounter++, nama: '聴解', order: 2, collapsed: false },
];

// Inisialisasi Dummy Data awal (tanpa file sungguhan — user harus upload sendiri)
const _dummySections = [sectionsData[0].id, sectionsData[0].id, sectionsData[0].id, sectionsData[1].id, sectionsData[1].id];
for (let i = 1; i <= 5; i++) {
    questionsData[i] = {
        id: i,
        sectionId: _dummySections[i - 1],
        tipe: i === 3 ? 'essay' : 'pg',
        audio: i === 4 ? true : false,
        video: false,
        hasAudioFile: false,
        audioUrl: null,
        audioName: null,
        audioSize: null,
        audioDuration: null,
        hasVideoFile: false,
        videoUrl: null,
        videoName: null,
        videoSize: null,
        videoDuration: null,
        hasImage: false,
        imgUrl: null,
        imgName: null,
        imgSize: null,
        imgPosition: 'bawah',
        maxPutarAudio: '1',
        maxPutarVideo: '1',
        pertanyaan: 'Watashi no namae ____ Andi desu.',
        pilihan: ['ga', 'wa', 'ni', 'wo'],
        pilihanImg: [null, null, null, null],
        jawabanBenar: 'B',
        essayAnswer: '',
        pembahasan: 'Penjelasan opsi B karena subjek.',
        nilai: 10,
        isLengkap: (i === 3 || i === 4) ? false : true
    };
}

/* ==========================================================================
   QoL: RENDER LIST SOAL DENGAN IKON STATUS
   ========================================================================== */
// Ikon SVG untuk status
const iconComplete = `<svg class="icon icon-sm text-success" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const iconWarning = `<svg class="icon icon-sm text-warning" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;

// Ikon SVG untuk jenis
const iconPg = `<svg class="icon" class="icon-type-14" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><polyline points="9 11 12 14 22 4"></polyline></svg>`;
const iconEssay = `<svg class="icon" class="icon-type-14" viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
const iconAudio = `<svg class="icon" class="icon-type-14" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`;
const iconVideo = `<svg class="icon" class="icon-type-14" viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`;
const iconImg = `<svg class="icon" class="icon-type-14" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;

function renderQuestionList() {
    questionList.innerHTML = '';

    if (sectionsData.length === 0) {
        // Tampilkan prompt untuk membuat section pertama
        const emptyEl = document.createElement('div');
        emptyEl.innerHTML = `
            <div class="js-section-placeholder">
                <svg class="icon icon-lg js-section-placeholder-icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
                <div class="js-section-placeholder-title">Belum ada Section</div>
                <div class="js-section-placeholder-hint">Klik tombol "+ Section" di atas untuk membuat section pertama.</div>
            </div>
        `;
        questionList.appendChild(emptyEl);
        updateSummaryData();
        return;
    }

    const sortedSections = getSectionsSorted();
    let globalQNum = 0; // nomor urut soal lintas section untuk tampilan

    // Hitung nomor tampilan per soal (urutan global)
    const allQuestionsOrdered = [];
    sortedSections.forEach(sec => {
        getQuestionsInSection(sec.id).forEach(q => allQuestionsOrdered.push(q.id));
    });
    const displayNumMap = {}; // questionId -> nomor tampilan
    allQuestionsOrdered.forEach((id, idx) => { displayNumMap[id] = idx + 1; });

    sortedSections.forEach((sec, secIdx) => {
        const soalDiSection = getQuestionsInSection(sec.id);
        const soalCount = soalDiSection.length;

        const block = document.createElement('div');
        block.className = 'section-block' + (sec.collapsed ? ' collapsed' : '');
        block.setAttribute('data-section-id', sec.id);

        // Header section
        const header = document.createElement('div');
        header.className = 'section-header';
        header.setAttribute('data-section-id', sec.id);
        const _svgAttrs = `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
        const isFirst = secIdx === 0;
        const isLast  = secIdx === sortedSections.length - 1;
        header.innerHTML = `
            <span class="section-number">S${secIdx + 1}</span>
            <span class="section-nama" title="${sec.nama}">${sec.nama}</span>
            <span class="section-count">${soalCount} soal</span>
            <div class="section-actions" onclick="event.stopPropagation()">
                <button class="section-action-btn" title="Opsi Section" onclick="toggleSectionOrderMenu(event, ${sec.id}, ${isFirst}, ${isLast})">
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" stroke="none"><circle cx="12" cy="5" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="12" cy="19" r="1.5"></circle></svg>
                </button>
            </div>
            <div class="section-chevron">
                <svg viewBox="0 0 24 24" ${_svgAttrs}><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
        `;
        header.addEventListener('click', (e) => {
            if (e.target.closest('.section-actions')) return;
            toggleSectionCollapse(sec.id);
        });
        block.appendChild(header);

        // Body: daftar soal dalam section
        const body = document.createElement('div');
        body.className = 'section-body';
        body.setAttribute('data-section-body', sec.id);

        if (soalDiSection.length === 0) {
            const emptyEl = document.createElement('div');
            emptyEl.className = 'section-empty';
            emptyEl.innerHTML = `
                <span>Belum ada soal di section ini.</span>
                <button class="btn btn-outline btn-sm section-add-soal-btn" onclick="tambahSoalKeSection(${sec.id})">
                    <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Tambah Soal
                </button>
            `;
            body.appendChild(emptyEl);
        } else {
            soalDiSection.forEach(data => {
                const displayNum = displayNumMap[data.id];
                const isActive = data.id === activeQuestionId ? 'active' : '';
                let typeIcons = data.tipe === 'pg' ? iconPg : iconEssay;
                if (data.audio) typeIcons += iconAudio;
                if (data.video) typeIcons += iconVideo;
                if (data.hasImage) typeIcons += iconImg;
                const statusIcon = data.isLengkap ? iconComplete : iconWarning;
                const statusTitle = data.isLengkap ? 'Tersimpan & Lengkap' : 'Belum Lengkap';

                const item = document.createElement('div');
                item.className = `q-item ${isActive}`;
                item.setAttribute('data-id', data.id);
                item.setAttribute('data-section-id', sec.id);
                item.setAttribute('draggable', 'true');
                item.setAttribute('onclick', `selectQuestion(${data.id}, this)`);
                item.innerHTML = `
                    <div class="q-item-inner">
                        <div class="drag-handle" title="Tarik untuk mengubah urutan soal dalam section ini"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="9" cy="5" r="1.5"></circle><circle cx="9" cy="12" r="1.5"></circle><circle cx="9" cy="19" r="1.5"></circle><circle cx="15" cy="5" r="1.5"></circle><circle cx="15" cy="12" r="1.5"></circle><circle cx="15" cy="19" r="1.5"></circle></svg></div>
                        <div class="q-status-icon" title="${statusTitle}">${statusIcon}</div>
                        <span class="q-item-name">Soal ${displayNum}</span>
                        <div class="q-type-icons">${typeIcons}</div>
                    </div>
                `;
                body.appendChild(item);
            });

            // Tombol Tambah Soal di bawah daftar soal
            const addBtnEl = document.createElement('div');
            addBtnEl.className = 'section-add-soal-footer';
            addBtnEl.innerHTML = `
                <button class="btn btn-outline btn-sm section-add-soal-btn" onclick="tambahSoalKeSection(${sec.id})">
                    <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Tambah Soal
                </button>
            `;
            body.appendChild(addBtnEl);
        }

        block.appendChild(body);
        questionList.appendChild(block);
    });

    // Pasang event drag & drop pada setiap section-body
    questionList.querySelectorAll('.section-body').forEach(body => {
        attachSectionBodyDragEvents(body);
    });

    updateSummaryData();
    updateEditorSectionBadge();
}

/* Perbarui badge section di editor header */
function updateEditorSectionBadge() {
    let badge = document.getElementById('editorSectionBadge');
    if (!badge) return;
    if (!activeQuestionId || !questionsData[activeQuestionId]) {
        badge.style.display = 'none';
        return;
    }
    const q = questionsData[activeQuestionId];
    const sec = getSectionById(q.sectionId);
    if (sec) {
        badge.style.display = 'inline-flex';
        badge.textContent = sec.nama;
    } else {
        badge.style.display = 'none';
    }
}

/* ==========================================================================
   QoL: VALIDASI & AUTOSAVE LOGIC
   ========================================================================== */
function validateCurrentQuestion() {
    let isValid = true;
    const data = questionsData[activeQuestionId];
    if(!data) return false;

    // Reset UI Errors
    document.querySelectorAll('.error-msg').forEach(e => e.style.display = 'none');
    document.querySelectorAll('.is-invalid').forEach(e => e.classList.remove('is-invalid'));
    document.getElementById('audioUploadArea').classList.remove('is-invalid');
    document.querySelectorAll('.choice-row').forEach(e => e.classList.remove('is-invalid'));

    // Validasi Pertanyaan
    if (!data.pertanyaan || !data.pertanyaan.replace(/<[^>]*>/g, '').trim()) {
        document.getElementById('errPertanyaan').style.display = 'flex';
        inputPertanyaan.classList.add('is-invalid');
        isValid = false;
    }

    // Validasi Audio
    if (data.audio && !data.hasAudioFile) {
        document.getElementById('errAudio').style.display = 'flex';
        document.getElementById('audioUploadArea').classList.add('is-invalid');
        isValid = false;
    }

    // Validasi Video
    if (data.video && !data.hasVideoFile) {
        document.getElementById('errVideo').style.display = 'flex';
        document.getElementById('videoUploadArea').classList.add('is-invalid');
        isValid = false;
    }

    // Validasi Tipe Soal
    if (data.tipe === 'pg') {
        let filledCount = 0;
        let hasEmptyOptions = false;
        
        data.pilihan.forEach((val, idx) => {
            const hasText = val.trim() !== '';
            const hasImg = data.pilihanImg && data.pilihanImg[idx] !== null;
            
            if (hasText || hasImg) {
                filledCount++;
                document.querySelectorAll('.choice-row')[idx].classList.remove('is-invalid');
                document.getElementById(`errChoice_${idx}`).style.display = 'none';
            } else {
                hasEmptyOptions = true;
                document.querySelectorAll('.choice-row')[idx].classList.add('is-invalid');
                document.getElementById(`errChoice_${idx}`).style.display = 'flex';
            }
        });
        
        // Aturan: Semua 4 opsi wajib terisi (minimal ada teks atau gambar di setiap baris)
        // Jika ingin longgar "Minimal 2 terisi", ganti hasEmptyOptions menjadi filledCount < 2. Sesuai prompt:
        // "Setiap opsi jawaban wajib memiliki minimal satu konten... Jika teks dan gambar sama-sama kosong... Tampilkan error"
        if (hasEmptyOptions || !data.jawabanBenar) {
            if(!data.jawabanBenar) document.getElementById('errPg').style.display = 'flex';
            isValid = false;
        }
    }

    // Validasi Nilai/Bobot Soal (dukung koma untuk desimal, misal 3,75)
    const nilaiRaw = inputNilai.value.trim();
    const errNilai = document.getElementById('errNilai');
    if (!nilaiRaw || !/^\d+([.,]\d+)?$/.test(nilaiRaw) || parseNilaiInput(nilaiRaw) <= 0) {
        errNilai.style.display = 'flex';
        inputNilai.classList.add('is-invalid');
        isValid = false;
    } else {
        errNilai.style.display = 'none';
        inputNilai.classList.remove('is-invalid');
    }

    return isValid;
}

// Ubah input nilai (boleh pakai koma, misal "3,75") menjadi angka desimal biasa
function parseNilaiInput(str) {
    if (str === null || str === undefined) return 0;
    const normalized = String(str).trim().replace(',', '.');
    const val = parseFloat(normalized);
    return isNaN(val) ? 0 : val;
}

// Format angka nilai untuk ditampilkan di input, pakai koma sebagai desimal
function formatNilaiForInput(num) {
    if (num === null || num === undefined || isNaN(num)) return '';
    return String(num).replace('.', ',');
}

function extractFormDataToState() {
    if (!activeQuestionId) return;
    const data = questionsData[activeQuestionId];
    
    data.tipe = selectTipeSoal.value;
    data.audio = switchAudio.checked;
    data.video = switchVideo.checked;
    data.pertanyaan = getPertanyaanValue();
    data.pembahasan = inputPembahasan.value;
    data.nilai = parseNilaiInput(inputNilai.value);
    data.imgPosition = document.getElementById('selectImgPosition').value;
    data.maxPutarAudio = document.getElementById('selectMaxPutarAudio').value;
    data.maxPutarVideo = document.getElementById('selectMaxPutarVideo').value;
    
    if (data.tipe === 'pg') {
        const inputs = document.querySelectorAll('#choicesContainer .choice-input');
        data.pilihan = Array.from(inputs).map(inp => inp.value);
        const checkedRadio = document.querySelector('input[name="correct_answer"]:checked');
        data.jawabanBenar = checkedRadio ? checkedRadio.value : '';
    } else {
        data.essayAnswer = inputEssay.value;
    }
}

const autosaveStatusEl = document.getElementById('autosaveStatus');

function markUnsaved() {
    if(!activeQuestionId) return;
    
    autosaveStatusEl.innerHTML = `<span class="text-warning"><svg class="icon icon-sm autosave-icon-inline" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="currentColor"></circle></svg>Perubahan belum disimpan</span>`;
    
    clearTimeout(autosaveTimeout);
    autosaveTimeout = setTimeout(() => {
        // Simulasikan Saving
        autosaveStatusEl.innerHTML = `<span class="text-muted"><svg class="icon icon-sm icon-spin autosave-icon-inline" viewBox="0 0 24 24"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>Menyimpan...</span>`;
        
        setTimeout(() => {
            extractFormDataToState();
            const isValid = validateCurrentQuestion();
            questionsData[activeQuestionId].isLengkap = isValid;
            
            autosaveStatusEl.innerHTML = `<span class="text-success"><svg class="icon icon-sm autosave-icon-inline" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>Tersimpan</span>`;
            
            // Update Ikon di Sidebar tanpa re-render full jika bisa, tapi untuk simplicity kita panggil renderList
            renderQuestionList();
            updateSummaryData(); // Update jam
        }, 500); // jeda fake network
    }, 800); // jeda ngetik 800ms
}

// QoL: Attach Event Listeners to all inputs for Autosave & Validasi
const attachAutosave = () => {
    document.querySelectorAll('#editorForm input, #editorForm textarea, #editorForm select').forEach(el => {
        el.addEventListener('input', markUnsaved);
        el.addEventListener('change', markUnsaved);
    });
    // WYSIWYG contenteditable: pakai 'input' event
    inputPertanyaan.addEventListener('input', () => {
        updateCharCount(inputPertanyaan, 'countPertanyaan', 5000);
        markUnsaved();
    });
}

/* ==========================================================================
   QoL: CHAR COUNTER
   ========================================================================== */
function updateCharCount(inputEl, counterId, max) {
    const counter = document.getElementById(counterId);
    if(!counter) return;
    // Untuk contenteditable div, pakai textContent; untuk textarea pakai value
    const count = (inputEl.tagName === 'TEXTAREA' || inputEl.tagName === 'INPUT')
        ? inputEl.value.length
        : (inputEl.innerText || inputEl.textContent || '').length;
    counter.textContent = `${count} / ${max} karakter`;
    if (count > max) {
        counter.style.color = 'var(--danger)';
        inputEl.classList.add('is-invalid');
    } else {
        counter.style.color = 'var(--text-muted)';
        inputEl.classList.remove('is-invalid');
    }
}

// Char counter untuk WYSIWYG editor pertanyaan (event di-attach di bawah)
// inputPertanyaan adalah contenteditable div; listener di-attach via attachAutosave dan blok init
inputPembahasan.addEventListener('input', function() { updateCharCount(this, 'countPembahasan', 5000); });
inputEssay.addEventListener('input', function() { updateCharCount(this, 'countEssay', 5000); });

/* ==========================================================================
   LOGIKA PERPINDAHAN SOAL
   ========================================================================== */
function loadQuestionToEditor(id) {
    const data = questionsData[id];
    if (!data) return;

    // Stop existing autosave timeout
    clearTimeout(autosaveTimeout);
    autosaveStatusEl.innerHTML = `<span class="text-success"><svg class="icon icon-sm autosave-icon-inline" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>Tersimpan</span>`;

    selectTipeSoal.value = data.tipe;
    switchAudio.checked = data.audio || false;
    switchVideo.checked = data.video || false;
    
    setPertanyaanValue(data.pertanyaan || '');
    inputPembahasan.value = data.pembahasan || '';
    inputNilai.value = formatNilaiForInput(data.nilai !== undefined && data.nilai !== null ? data.nilai : 10);
    document.getElementById('selectImgPosition').value = data.imgPosition || 'bawah';
    document.getElementById('selectMaxPutarAudio').value = data.maxPutarAudio || '1';
    document.getElementById('selectMaxPutarVideo').value = data.maxPutarVideo || '1';
    
    updateCharCount(inputPertanyaan, 'countPertanyaan', 5000);
    updateCharCount(inputPembahasan, 'countPembahasan', 5000);

    if (data.tipe === 'pg') {
        renderChoices();
    } else {
        inputEssay.value = data.essayAnswer || '';
        updateCharCount(inputEssay, 'countEssay', 5000);
    }

    toggleTipeSoal();
    toggleAudio();
    toggleVideo();
    
    // Tampilkan file audio/gambar sungguhan milik soal ini (jika ada), atau kosongkan dropzone
    renderAudioPreviewFromState(data);
    renderVideoPreviewFromState(data);
    renderImagePreviewFromState(data);

    updateNavButtons();
    validateCurrentQuestion(); // validasi ulang on load supaya tau salahnya dimana
}

function renderAudioPreviewFromState(data) {
    const uploadArea = document.getElementById('audioUploadArea');
    const previewArea = document.getElementById('audioPreviewArea');
    const player = document.getElementById('audioPlayerReal');
    if (data.hasAudioFile && data.audioUrl) {
        uploadArea.style.display = 'none';
        previewArea.style.display = 'flex';
        document.getElementById('audioFileName').textContent = data.audioName || 'audio.mp3';
        const durText = data.audioDuration ? formatDuration(data.audioDuration) + ' • ' : '';
        document.getElementById('audioFileMeta').textContent = durText + formatBytes(data.audioSize || 0);
        player.src = data.audioUrl;
        player.load();
    } else {
        uploadArea.style.display = 'flex';
        previewArea.style.display = 'none';
        player.removeAttribute('src');
        player.load();
        if (player._capReset) player._capReset();
    }
}

function renderImagePreviewFromState(data) {
    const uploadArea = document.getElementById('imgUploadArea');
    const previewArea = document.getElementById('imgPreviewArea');
    if (data.hasImage && data.imgUrl) {
        uploadArea.style.display = 'none';
        previewArea.style.display = 'flex';
        document.getElementById('imgPreviewImg').src = data.imgUrl;
        document.getElementById('imgFileName').textContent = data.imgName || 'gambar.jpg';
        document.getElementById('imgFileMeta').textContent = formatBytes(data.imgSize || 0);
    } else {
        uploadArea.style.display = 'flex';
        previewArea.style.display = 'none';
        document.getElementById('imgPreviewImg').src = '';
    }
}

function selectQuestion(num, element) {
    if (num === activeQuestionId && !loadingTimeout) return;
    
    // Force save current before moving
    extractFormDataToState();
    if (activeQuestionId && questionsData[activeQuestionId]) {
        questionsData[activeQuestionId].isLengkap = validateCurrentQuestion();
    }
    
    if (loadingTimeout) clearTimeout(loadingTimeout);

    document.querySelectorAll('.q-item').forEach(item => item.classList.remove('active'));
    if(element) element.classList.add('active');

    editorForm.style.opacity = '0';
    editorSkeleton.style.display = 'flex';
    
    loadingTimeout = setTimeout(() => {
        editorSkeleton.style.display = 'none';

        // Hitung nomor tampilan (urutan global antar section)
        const sortedSecs = getSectionsSorted();
        let displayNum = num;
        let idx = 1;
        let found = false;
        for (const sec of sortedSecs) {
            for (const q of getQuestionsInSection(sec.id)) {
                if (q.id === num) { displayNum = idx; found = true; break; }
                idx++;
            }
            if (found) break;
        }
        editorTitle.textContent = 'Edit Soal ' + displayNum;
        editorForm.style.opacity = '1';
        
        activeQuestionId = num; 
        loadQuestionToEditor(num);
        updateEditorSectionBadge();
        renderQuestionList(); // Update Sidebar if status changed
        loadingTimeout = null;
    }, 250); 
}

function updateNavButtons() {
    const btnPrev = document.getElementById('btnPrevSoal');
    const btnNext = document.getElementById('btnNextSoal');
    const ids = getGlobalOrderedIds();
    const idx = ids.indexOf(activeQuestionId);
    const isFirst = idx <= 0;
    const isLast = idx >= ids.length - 1 || ids.length === 0;

    if (btnPrev) {
        btnPrev.style.opacity = isFirst ? '0.5' : '1';
        btnPrev.style.pointerEvents = isFirst ? 'none' : 'auto';
    }
    if (btnNext) {
        btnNext.style.opacity = isLast ? '0.5' : '1';
        btnNext.style.pointerEvents = isLast ? 'none' : 'auto';
    }
}

function getGlobalOrderedIds() {
    const ids = [];
    getSectionsSorted().forEach(sec => {
        getQuestionsInSection(sec.id).forEach(q => ids.push(q.id));
    });
    return ids;
}

function prevSoal() {
    const ids = getGlobalOrderedIds();
    const idx = ids.indexOf(activeQuestionId);
    if (idx > 0) selectQuestion(ids[idx - 1], null);
}
function nextSoal() {
    const ids = getGlobalOrderedIds();
    const idx = ids.indexOf(activeQuestionId);
    if (idx < ids.length - 1) selectQuestion(ids[idx + 1], null);
}

function _createNewSoal(sectionId) {
    // Jika belum ada section, buat otomatis
    if (sectionsData.length === 0) {
        sectionsData.push({ id: generateSectionId(), nama: 'Section 1', order: 1, collapsed: false });
        sectionId = sectionsData[0].id;
    }
    if (!sectionId) {
        // Tambah ke section terakhir dalam urutan
        const sorted = getSectionsSorted();
        sectionId = sorted[sorted.length - 1].id;
    }

    const newNum = Object.keys(questionsData).length + 1;
    questionsData[newNum] = {
        id: newNum, sectionId: sectionId,
        tipe: 'pg', audio: false, video: false, hasAudioFile: false, audioUrl: null, audioName: null, audioSize: null, audioDuration: null,
        hasVideoFile: false, videoUrl: null, videoName: null, videoSize: null, videoDuration: null,
        hasImage: false, imgUrl: null, imgName: null, imgSize: null, imgPosition: 'bawah', maxPutarAudio: '1', maxPutarVideo: '1',
        pertanyaan: '', pilihan: ['', '', '', ''], pilihanImg: [null, null, null, null], jawabanBenar: '', essayAnswer: '', pembahasan: '', nilai: 10, isLengkap: false
    };
    return newNum;
}

function tambahSoal(sectionId) {
    document.getElementById('editorEmpty').style.display = 'none';
    document.getElementById('editorForm').style.display = 'block';

    if (activeQuestionId !== null) {
        extractFormDataToState();
        if (questionsData[activeQuestionId]) questionsData[activeQuestionId].isLengkap = validateCurrentQuestion();
    }

    // Tentukan section: gunakan section soal aktif jika sectionId tidak disuplai
    if (!sectionId && activeQuestionId && questionsData[activeQuestionId]) {
        sectionId = questionsData[activeQuestionId].sectionId;
    }

    const newNum = _createNewSoal(sectionId);

    // Pastikan section tidak collapsed
    const sec = getSectionById(questionsData[newNum].sectionId);
    if (sec) sec.collapsed = false;

    renderQuestionList();
    
    setTimeout(() => {
        const newEl = document.querySelector(`.q-item[data-id="${newNum}"]`);
        if (newEl) newEl.scrollIntoView({ block: 'nearest' });
        selectQuestion(newNum, newEl);
    }, 50);
}

function tambahSoalKeSection(sectionId) {
    document.getElementById('editorEmpty').style.display = 'none';
    document.getElementById('editorForm').style.display = 'block';

    if (activeQuestionId !== null) {
        extractFormDataToState();
        if (questionsData[activeQuestionId]) questionsData[activeQuestionId].isLengkap = validateCurrentQuestion();
    }

    const newNum = _createNewSoal(sectionId);
    const sec = getSectionById(sectionId);
    if (sec) sec.collapsed = false;

    renderQuestionList();
    setTimeout(() => {
        const newEl = document.querySelector(`.q-item[data-id="${newNum}"]`);
        if (newEl) newEl.scrollIntoView({ block: 'nearest' });
        selectQuestion(newNum, newEl);
    }, 50);
}

/* ==========================================================================
   QoL: DUPLIKAT SOAL
   ========================================================================== */
function duplikatSoal() {
    if (!activeQuestionId || !questionsData[activeQuestionId]) return;

    // Simpan dulu perubahan pada soal yang sedang aktif sebelum disalin
    extractFormDataToState();
    questionsData[activeQuestionId].isLengkap = validateCurrentQuestion();

    const originalId = activeQuestionId;

    // Susun ulang seluruh soal sesuai urutan ID saat ini, sisipkan salinan
    // tepat setelah soal aslinya
    const orderedIds = Object.keys(questionsData).map(Number).sort((a, b) => a - b);
    const newOrder = [];
    orderedIds.forEach(id => {
        newOrder.push(questionsData[id]);
        if (id === originalId) {
            const duplicate = JSON.parse(JSON.stringify(questionsData[id]));
            // Object URL blob tidak bisa "diduplikasi" secara aman via JSON stringify,
            // tapi karena string blob URL yang sama tetap valid & bisa dipakai bersama,
            // referensi URL-nya dipertahankan apa adanya (bukan file baru).
            newOrder.push(duplicate);
        }
    });

    // Nomori ulang 1..N mengikuti urutan baru
    const newQuestionsData = {};
    newOrder.forEach((q, idx) => {
        const newId = idx + 1;
        q.id = newId;
        // sectionId dipertahankan dari objek asli
        newQuestionsData[newId] = q;
    });

    questionsData = newQuestionsData;
    const duplicateId = originalId + 1; // soal asli tidak bergeser, jadi salinannya pasti persis setelahnya

    renderQuestionList();

    // activeQuestionId SENGAJA belum diubah di sini — biarkan selectQuestion()
    // yang memuat form untuk soal hasil duplikat, sama seperti pola di tambahSoal().
    setTimeout(() => {
        const newEl = document.querySelector(`.q-item[data-id="${duplicateId}"]`);
        if (newEl) newEl.scrollIntoView({ block: 'nearest' });
        selectQuestion(duplicateId, newEl);
    }, 50);
}


const deleteConfirmModal = document.getElementById('deleteConfirmModal');

function hapusSoalConfirm() {
    deleteConfirmModal.classList.add('show');
}

function closeDeleteConfirmModal() {
    deleteConfirmModal.classList.remove('show');
}

function executeHapusSoal() {
    closeDeleteConfirmModal();
    const totalQuestions = Object.keys(questionsData).length;
    if (!questionsData[activeQuestionId]) return;

    const deletedSectionId = questionsData[activeQuestionId].sectionId;
    delete questionsData[activeQuestionId];
    activeQuestionId = null;

    if (totalQuestions <= 1) {
        document.getElementById('editorForm').style.display = 'none';
        document.getElementById('editorEmpty').style.display = 'flex';
        questionsData = {};
        renderQuestionList();
    } else {
        // Reindex manually preserving sectionId
        const remaining = Object.values(questionsData).sort((a, b) => a.id - b.id);
        questionsData = {};
        remaining.forEach((q, idx) => {
            q.id = idx + 1;
            questionsData[q.id] = q;
        });
        renderQuestionList();
        // Pilih soal pertama dalam section yang sama, atau soal pertama global
        const sameSection = getQuestionsInSection(deletedSectionId);
        const targetId = sameSection.length > 0 ? sameSection[0].id : (Object.values(questionsData)[0] ? Object.values(questionsData)[0].id : null);
        if (targetId) selectQuestion(targetId, null);
    }
}

/* ==========================================================================
   QoL: PREVIEW MODAL (PARSE FURIGANA)
   ========================================================================== */
const previewModal = document.getElementById('previewModal');
const previewBody = document.getElementById('previewBody');
let currentPreviewId = 1;

// Fungsi Parser (Regex: {Kanji|Furigana})
function parseFurigana(text) {
    if (!text) return '';
    // Data pertanyaan kini disimpan sebagai HTML (dari WYSIWYG editor).
    // Hanya perlu mem-proses furigana {Kanji|furigana} pada teks di luar tag HTML.
    // Ganti {Kanji|furigana} → <ruby>Kanji<rt>furigana</rt></ruby>
    return text.replace(/\{([^|{}<>]+)\|([^}<>]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
}


function openPreviewModal() {
    extractFormDataToState();
    const ids = getGlobalOrderedIds();
    currentPreviewId = ids.length > 0 ? ids[0] : 1;
    renderPreview();
    previewModal.classList.add('show');
}

function renderPreview() {
    const titleInput = document.getElementById('inputNamaUjian');
    document.getElementById('previewTitle').textContent = titleInput.value ? "Preview: " + titleInput.value : "Preview Ujian";
    
    const data = questionsData[currentPreviewId];
    if(!data) return;

    let html = '';
    
    // Nomor Soal Indicator — hitung nomor tampilan global
    const _previewIds = getGlobalOrderedIds();
    const _previewDispNum = _previewIds.indexOf(currentPreviewId) + 1 || currentPreviewId;
    const _previewSec = getSectionById(data.sectionId);
    const _previewSecLabel = _previewSec ? ` · ${_previewSec.nama}` : '';
    html += `<div class="preview-soal-label">Soal No. ${_previewDispNum}${_previewSecLabel}</div>`;

    // Audio Player Read-only Menggunakan File Audio Sungguhan
    if (data.audio && data.hasAudioFile && data.audioUrl) {
        const labelMaxPutar = data.maxPutarAudio === 'unlimited' ? 'Tanpa Batas' : `Maks. ${data.maxPutarAudio || '1'}x Putar`;
        html += `
        <div class="preview-media-block">
            <div class="preview-media-title">Audio Soal <span class="preview-media-limit">• ${labelMaxPutar}</span></div>
            <audio class="cap-preview-audio" preload="metadata" style="display:none;" src="${data.audioUrl}"></audio>
            <div class="cap" id="capPreview">
                <button type="button" class="cap-btn" id="capPreviewPlayBtn" aria-label="Putar audio">
                    <svg class="icon cap-icon-play" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    <svg class="icon cap-icon-pause" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                </button>
                <span class="cap-time cap-current" id="capPreviewCurrent">0:00</span>
                <div class="cap-seek-wrap">
                    <input type="range" class="cap-seek" id="capPreviewSeek" min="0" max="100" value="0" step="0.1">
                </div>
                <span class="cap-time cap-duration" id="capPreviewDuration">0:00</span>
                <div class="cap-vol-wrap">
                    <button type="button" class="cap-vol-btn" id="capPreviewMuteBtn" aria-label="Bisukan">
                        <svg class="icon cap-icon-vol" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                        <svg class="icon cap-icon-mute" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
                    </button>
                    <input type="range" class="cap-volume" id="capPreviewVolume" min="0" max="1" step="0.01" value="1">
                </div>
            </div>
        </div>`;
    } else if (data.audio && !data.hasAudioFile) {
        html += `
        <div class="preview-replay-warning">
            Belum ada file audio yang diupload untuk soal ini.
        </div>`;
    }

    // Video Player Read-only (custom cvp, mengikuti pola audio preview)
    if (data.video && data.hasVideoFile && data.videoUrl) {
        const labelMaxPutar = data.maxPutarVideo === 'unlimited' ? 'Tanpa Batas' : `Maks. ${data.maxPutarVideo || '1'}x Tonton`;
        html += `
        <div class="preview-media-block">
            <div class="preview-media-title">Video Soal <span class="preview-media-limit">• ${labelMaxPutar}</span></div>
            <video class="cvp-preview-video" preload="metadata" style="display:none;" src="${data.videoUrl}"></video>
            <div class="cvp" id="cvpPreview">
                <div class="cvp-screen-wrap" id="cvpPreviewScreenWrap">
                    <canvas class="cvp-canvas" id="cvpPreviewCanvas"></canvas>
                    <div class="cvp-overlay show-overlay" id="cvpPreviewOverlay">
                        <button type="button" class="cvp-big-play" id="cvpPreviewBigPlay" aria-label="Putar video">
                            <svg viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        </button>
                    </div>
                </div>
                <div class="cvp-controls">
                    <button type="button" class="cap-btn cvp-play-btn" id="cvpPreviewPlayBtn" aria-label="Putar video">
                        <svg class="icon cap-icon-play" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        <svg class="icon cap-icon-pause" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                    </button>
                    <span class="cap-time cap-current" id="cvpPreviewCurrent">0:00</span>
                    <div class="cap-seek-wrap">
                        <input type="range" class="cap-seek" id="cvpPreviewSeek" min="0" max="100" value="0" step="0.1">
                    </div>
                    <span class="cap-time cap-duration" id="cvpPreviewDuration">0:00</span>
                    <div class="cap-vol-wrap">
                        <button type="button" class="cap-vol-btn" id="cvpPreviewMuteBtn" aria-label="Bisukan">
                            <svg class="icon cap-icon-vol" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                            <svg class="icon cap-icon-mute" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
                        </button>
                        <input type="range" class="cap-volume" id="cvpPreviewVolume" min="0" max="1" step="0.01" value="1">
                    </div>
                    <button type="button" class="cvp-fullscreen-btn" id="cvpPreviewFullscreenBtn" aria-label="Layar penuh">
                        <svg class="icon cvp-icon-expand" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
                        <svg class="icon cvp-icon-compress" viewBox="0 0 24 24"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="10" y1="14" x2="3" y2="21"></line><line x1="21" y1="3" x2="14" y2="10"></line></svg>
                    </button>
                </div>
            </div>
        </div>`;
    } else if (data.video && !data.hasVideoFile) {
        html += `
        <div class="preview-replay-warning">
            Belum ada file video yang diupload untuk soal ini.
        </div>`;
    }
    
    let imgHtml = '';
    if (data.hasImage && data.imgUrl) {
        imgHtml = `<img src="${data.imgUrl}" class="preview-soal-img">`;
    }
    
    let questionHtml = `<div class="preview-question-text">${parseFurigana(data.pertanyaan)}</div>`;
    
    if (data.hasImage && data.imgUrl) {
        if (data.imgPosition === 'atas') {
            html += imgHtml + questionHtml;
        } else {
            html += questionHtml + imgHtml;
        }
    } else {
        html += questionHtml;
    }

    if (data.tipe === 'pg') {
        data.pilihan.forEach((inp, idx) => {
            const hasText = inp.trim() !== '';
            const choiceImg = data.pilihanImg ? data.pilihanImg[idx] : null;
            const hasImg = choiceImg !== null && choiceImg !== undefined;

            if(hasText || hasImg) {
                const isCorrect = String.fromCharCode(65 + idx) === data.jawabanBenar;
                
                let optionContentHtml = `<div class="preview-option-content">`;
                if (hasText) {
                    optionContentHtml += `<div class="preview-option-text">${parseFurigana(inp)}</div>`;
                }
                if (hasImg) {
                    const imgSrc = (typeof choiceImg === 'object' && choiceImg.url) ? choiceImg.url : '';
                    optionContentHtml += `<img src="${imgSrc}" class="preview-option-img">`;
                }
                optionContentHtml += `</div>`;

                html += `
                <label class="preview-choice ${isCorrect ? 'correct' : ''}">
                    <input type="radio" disabled name="preview_pg" class="preview-radio" ${isCorrect ? 'checked' : ''}>
                    <div class="preview-option-letter ${isCorrect ? 'preview-option-letter-correct' : 'preview-option-letter-normal'}">${String.fromCharCode(65 + idx)}</div>
                    ${optionContentHtml}
                    ${isCorrect ? '<svg class="icon icon-md text-success preview-check-icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
                </label>`;
            }
        });
    } else {
        html += `<textarea class="form-control preview-essay-textarea" disabled placeholder="Area ini digunakan peserta untuk mengetik jawaban essay mereka..."></textarea>`;
    }
    
    if(data.pembahasan.trim()) {
        html += `
        <div class="preview-pembahasan">
            <div class="preview-pembahasan-title">Pembahasan / Kunci Jawaban</div>
            <div class="preview-pembahasan-text">${parseFurigana(data.pembahasan)}</div>
        </div>`;
    }

    previewBody.innerHTML = html;
    initCustomAudioPlayer(previewBody.querySelector('.cap-preview-audio'), { lockSeek: true });
    initCustomVideoPlayer(previewBody.querySelector('.cvp-preview-video'), { lockSeek: true });

    // Update Navigasi Preview (gunakan urutan global)
    const _orderedIds = getGlobalOrderedIds();
    const _curIdx = _orderedIds.indexOf(currentPreviewId);
    const totalQuestions = _orderedIds.length;
    document.getElementById('previewProgress').textContent = `Soal ${_curIdx + 1} dari ${totalQuestions}`;
    
    const btnPrev = document.getElementById('btnPrevPreview');
    const btnNext = document.getElementById('btnNextPreview');
    
    btnPrev.disabled = _curIdx <= 0;
    btnPrev.style.opacity = _curIdx <= 0 ? '0.5' : '1';
    btnPrev.style.cursor = _curIdx <= 0 ? 'not-allowed' : 'pointer';
    
    btnNext.disabled = _curIdx >= totalQuestions - 1;
    btnNext.style.opacity = _curIdx >= totalQuestions - 1 ? '0.5' : '1';
    btnNext.style.cursor = _curIdx >= totalQuestions - 1 ? 'not-allowed' : 'pointer';
}

function prevPreviewSoal() {
    const ids = getGlobalOrderedIds();
    const idx = ids.indexOf(currentPreviewId);
    if (idx > 0) {
        currentPreviewId = ids[idx - 1];
        renderPreview();
        previewBody.scrollTop = 0;
    }
}

function nextPreviewSoal() {
    const ids = getGlobalOrderedIds();
    const idx = ids.indexOf(currentPreviewId);
    if (idx < ids.length - 1) {
        currentPreviewId = ids[idx + 1];
        renderPreview();
        previewBody.scrollTop = 0;
    }
}

function closePreviewModal() {
    // Hentikan dan reset semua media (audio/video) yang sedang diputar di dalam modal
    previewBody.querySelectorAll('audio, video').forEach(function(media) {
        media.pause();
        media.currentTime = 0;
    });
    previewModal.classList.remove('show');
}

/* ==========================================================================
   QoL: SHORTCUT KEYBOARD (Ctrl+S, Ctrl+D, Ctrl+Z)
   ========================================================================== */

// --- Undo History Stack ---
// Menyimpan snapshot questionsData dan activeQuestionId sebelum aksi yang bisa dibatalkan.
const undoStack = [];
const UNDO_MAX = 20; // Batasi tumpukan agar tidak terlalu besar

function pushUndoSnapshot() {
    const snapshot = {
        questionsData: JSON.parse(JSON.stringify(questionsData)),
        activeQuestionId: activeQuestionId
    };
    undoStack.push(snapshot);
    if (undoStack.length > UNDO_MAX) undoStack.shift();
}

function performUndo() {
    if (undoStack.length === 0) {
        showToast('Tidak ada perubahan yang bisa dibatalkan.', 'info');
        return;
    }
    const snapshot = undoStack.pop();
    questionsData = snapshot.questionsData;

    // Tentukan ID soal yang akan dimuat setelah undo
    const targetId = questionsData[snapshot.activeQuestionId]
        ? snapshot.activeQuestionId
        : (Object.keys(questionsData).length > 0 ? Number(Object.keys(questionsData).sort((a,b)=>a-b)[0]) : null);

    renderQuestionList();
    updateSummaryData();

    if (targetId && questionsData[targetId]) {
        document.getElementById('editorForm').style.display = 'block';
        document.getElementById('editorEmpty').style.display = 'none';
        const el = document.querySelector(`.q-item[data-id="${targetId}"]`);
        selectQuestion(targetId, el);
    } else {
        activeQuestionId = null;
        document.getElementById('editorForm').style.display = 'none';
        document.getElementById('editorEmpty').style.display = 'flex';
    }

    markUnsaved();
    showToast('Perubahan terakhir berhasil dibatalkan.', 'success');
}

// --- Toast Notification (ringkas, tidak mengganggu) ---
function showToast(message, type) {
    const existing = document.getElementById('shortcutToast');
    if (existing) existing.remove();

    const colorMap = {
        success: 'var(--success)',
        info: 'var(--primary)',
        warning: 'var(--warning)'
    };
    const toast = document.createElement('div');
    toast.id = 'shortcutToast';
    toast.style.cssText = `
        position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%) translateY(16px);
        background: var(--surface); color: var(--text-main); border: 1px solid var(--border);
        padding: 10px 18px; border-radius: 40px; font-size: 0.88rem; font-weight: 600;
        box-shadow: var(--shadow-md); z-index: 2000; display: flex; align-items: center; gap: 8px;
        opacity: 0; transition: opacity 0.2s ease, transform 0.2s ease;
        border-left: 3px solid ${colorMap[type] || colorMap.info};
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(8px)';
        setTimeout(() => toast.remove(), 200);
    }, 2500);
}

// --- Shortcut Modal ---
function openShortcutModal() {
    document.getElementById('shortcutModal').classList.add('show');
}
function closeShortcutModal() {
    document.getElementById('shortcutModal').classList.remove('show');
}
function handleShortcutOverlayClick(e) {
    if (e.target === document.getElementById('shortcutModal')) closeShortcutModal();
}

// Section modal: Enter to save
document.getElementById('inputSectionNama').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveSectionModal(); }
    if (e.key === 'Escape') { closeSectionModal(); }
});

// --- Global Keyboard Listener ---
document.addEventListener('keydown', (e) => {
    const tag = document.activeElement ? document.activeElement.tagName : '';
    const isContentEditable = document.activeElement && document.activeElement.isContentEditable;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || isContentEditable;

    // Ctrl/Cmd + S → Simpan
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        btnSimpan.click();
        return;
    }

    // Ctrl/Cmd + D → Duplikat soal aktif (hanya di luar area teks)
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        if (activeQuestionId && questionsData[activeQuestionId]) {
            pushUndoSnapshot();
            duplikatSoal();
            showToast('Soal berhasil diduplikasi.', 'success');
        }
        return;
    }

    // Ctrl/Cmd + Z → Undo (hanya jika tidak sedang mengetik di field)
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !isTyping) {
        e.preventDefault();
        performUndo();
        return;
    }
});

// Pasang snapshot otomatis sebelum aksi yang bisa di-undo:
// 1. Tambah soal baru
const _origTambahSoal = tambahSoal;
window.tambahSoal = function() { pushUndoSnapshot(); _origTambahSoal(); };

// 2. Hapus soal
const _origExecuteHapusSoal = executeHapusSoal;
window.executeHapusSoal = function() { pushUndoSnapshot(); _origExecuteHapusSoal(); };

// 3. Duplikat soal (via tombol UI)
const _origDuplikatSoal = duplikatSoal;
window.duplikatSoal = function() { pushUndoSnapshot(); _origDuplikatSoal(); };

// QoL: Simulasi status ujian (Draft/Aktif/Selesai) — badge di Ringkasan
// ikut berubah warna & label sesuai pilihan Status saat tombol Simpan ditekan.
const selectStatusUjian = document.getElementById('selectStatusUjian');
const badgeStatusUjian = document.getElementById('badgeStatusUjian');
function updateStatusBadge() {
    const statusMap = {
        draft:   { label: 'Draft',   className: 'badge-warning' },
        aktif:   { label: 'Aktif',   className: 'badge-success' },
        selesai: { label: 'Selesai', className: 'badge-neutral' }
    };
    const info = statusMap[selectStatusUjian.value] || statusMap.draft;
    badgeStatusUjian.textContent = info.label;
    badgeStatusUjian.classList.remove('badge-warning', 'badge-success', 'badge-neutral');
    badgeStatusUjian.classList.add(info.className);
}

btnSimpan.addEventListener('click', () => {
    extractFormDataToState(); 
    const isValid = validateCurrentQuestion();
    questionsData[activeQuestionId].isLengkap = isValid;
    renderQuestionList();

    // QoL: Checklist Kesiapan Publish — hanya dijalankan saat status dipilih "Aktif"
    if (selectStatusUjian.value === 'aktif') {
        const issues = getPublishChecklistIssues();
        showPublishChecklistResult(issues);

        if (issues.length > 0) {
            return; // Batalkan proses publish/simpan sampai semua item lolos
        }

        // Semua item lolos → tampilkan pesan sukses sejenak lalu lanjutkan penyimpanan
        setTimeout(() => {
            closePublishChecklistModal();
            executeSimpanUjian();
        }, 1200);
        return;
    }

    executeSimpanUjian();
});

function executeSimpanUjian() {
    updateStatusBadge();

    const originalHTML = btnSimpan.innerHTML;
    btnSimpan.innerHTML = `<svg class="icon icon-sm icon-spin" viewBox="0 0 24 24"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg> Menyimpan...`;
    
    setTimeout(() => {
        btnSimpan.innerHTML = `<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg> Tersimpan`;
        btnSimpan.classList.add('btn-success');
        btnSimpan.classList.remove('btn-primary');
        
        setTimeout(() => {
            btnSimpan.innerHTML = originalHTML;
            btnSimpan.classList.remove('btn-success');
            btnSimpan.classList.add('btn-primary');
        }, 2000);
    }, 800);
}

/* ==========================================================================
   QoL: CHECKLIST KESIAPAN PUBLISH
   Dijalankan saat Status = "Aktif" dan tombol Simpan ditekan. Memeriksa
   kelengkapan data ujian & seluruh soal sebelum benar-benar dipublikasikan.
   ========================================================================== */
function getPublishChecklistIssues() {
    const issues = [];

    // 1. Nama Ujian wajib diisi
    const namaUjian = (document.getElementById('inputNamaUjian').value || '').trim();
    if (!namaUjian) issues.push('Nama ujian belum diisi.');

    // 2. Kategori wajib dipilih
    const kategoriEl = document.getElementById('selectKategori');
    if (!kategoriEl || !kategoriEl.value) issues.push('Kategori ujian belum dipilih.');

    // 3. Durasi wajib valid (minimal 1 menit)
    const durasiVal = parseInt(document.getElementById('inputDurasiUtama').value);
    if (!durasiVal || durasiVal < 1) issues.push('Durasi ujian belum diisi dengan benar.');

    // 4. Minimal 1 soal
    const semuaSoal = Object.values(questionsData).sort((a, b) => a.id - b.id);
    if (semuaSoal.length === 0) {
        issues.push('Ujian belum memiliki soal sama sekali (minimal 1 soal).');
        return issues; // Tidak perlu cek per-soal jika belum ada soal
    }

    // 5-9. Pemeriksaan per soal
    const globalIds = getGlobalOrderedIds();
    semuaSoal.forEach((q) => {
        const dispIdx = globalIds.indexOf(q.id);
        const dispNum = dispIdx >= 0 ? dispIdx + 1 : q.id;
        const label = `Soal No. ${dispNum}`;

        // Semua soal memiliki pertanyaan (data.pertanyaan sekarang HTML)
        if (!q.pertanyaan || !q.pertanyaan.replace(/<[^>]*>/g, '').trim()) {
            issues.push(`${label}: Pertanyaan belum diisi.`);
        }

        if (q.tipe === 'pg') {
            const opsiTerisi = (q.pilihan || []).filter(p => p && p.trim() !== '');

            // Semua PG memiliki minimal 2 opsi (terisi)
            if (opsiTerisi.length < 2) {
                issues.push(`${label}: Pilihan ganda minimal harus memiliki 2 opsi jawaban yang terisi.`);
            }

            // Semua PG memiliki jawaban benar
            if (!q.jawabanBenar) {
                issues.push(`${label}: Belum ada jawaban benar yang dipilih.`);
            }
        }

        // Audio valid (jika digunakan)
        if (q.audio && (!q.hasAudioFile || !q.audioUrl)) {
            issues.push(`${label}: Fitur Soal Audio aktif tetapi file audio belum diupload.`);
        }

        // Gambar valid (jika digunakan)
        if (q.hasImage && !q.imgUrl) {
            issues.push(`${label}: Gambar soal ditandai aktif tetapi file gambar belum tersedia.`);
        }
    });

    return issues;
}

function showPublishChecklistResult(issues) {
    const modal = document.getElementById('publishChecklistModal');
    const icon = document.getElementById('publishChecklistIcon');
    const title = document.getElementById('publishChecklistTitle');
    const desc = document.getElementById('publishChecklistDesc');
    const list = document.getElementById('publishChecklistList');
    const actions = document.getElementById('publishChecklistActions');

    if (issues.length > 0) {
        icon.style.backgroundColor = 'var(--bg-danger)';
        icon.style.color = 'var(--danger)';
        icon.innerHTML = `<svg class="icon modal-icon-lg-svg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
        title.textContent = 'Ujian Belum Siap Dipublikasikan';
        desc.style.display = 'block';
        desc.textContent = `Ditemukan ${issues.length} hal yang perlu diperbaiki sebelum ujian dapat dipublikasikan:`;
        list.style.display = 'flex';
        list.innerHTML = issues.map(issue => `
            <li>
                <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                <span>${issue}</span>
            </li>
        `).join('');
        actions.style.display = 'flex';
    } else {
        const hasEssay = Object.values(questionsData).some(q => q.tipe === 'essay');
        icon.style.backgroundColor = 'var(--bg-success)';
        icon.style.color = 'var(--success)';
        icon.innerHTML = `<svg class="icon modal-icon-lg-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        title.textContent = 'Ujian Siap Dipublikasikan';
        desc.style.display = 'block';
        desc.textContent = 'Ujian siap dipublikasikan. Melanjutkan proses penyimpanan...';
        list.style.display = 'none';
        list.innerHTML = '';
        actions.style.display = 'none';

        // Peringatan tambahan jika ujian mengandung soal Essay
        let essayNotice = modal.querySelector('#publishEssayNotice');
        if (hasEssay) {
            if (!essayNotice) {
                essayNotice = document.createElement('div');
                essayNotice.id = 'publishEssayNotice';
                essayNotice.style.cssText = 'margin-top: 14px; padding: 12px 14px; background-color: var(--bg-warning); border: 1px solid var(--warning); border-radius: var(--radius-sm); font-size: 0.82rem; color: var(--text-main); line-height: 1.5; display: flex; align-items: flex-start; gap: 10px; text-align: left; width: 100%;';
                essayNotice.innerHTML = `<svg class="essay-warn-svg" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span><strong>Perhatian: Ujian Mengandung Soal Essay</strong><br>Ujian ini akan menghasilkan <strong>Nilai Sementara</strong> bagi peserta hingga seluruh jawaban Essay selesai dikoreksi oleh Sensei. Nilai akhir baru akan terkunci setelah proses koreksi selesai.</span>`;
                desc.insertAdjacentElement('afterend', essayNotice);
            }
            essayNotice.style.display = 'flex';
        } else if (essayNotice) {
            essayNotice.style.display = 'none';
        }
    }

    modal.classList.add('show');
}

function closePublishChecklistModal() {
    document.getElementById('publishChecklistModal').classList.remove('show');
}

/* ==========================================================================
   FORM TOGGLES & HELPERS
   ========================================================================== */
function toggleTipeSoal() {
    if (selectTipeSoal.value === 'pg') {
        pgContainer.style.display = 'block';
        essayContainer.style.display = 'none';
    } else {
        pgContainer.style.display = 'none';
        essayContainer.style.display = 'block';
    }
}

selectTipeSoal.addEventListener('change', () => { 
    toggleTipeSoal(); 
    if (selectTipeSoal.value === 'pg') {
        // Perbaikan: Paksa render opsi baru ketika berpindah dari Essay ke PG
        const data = questionsData[activeQuestionId];
        if (!data.pilihan || data.pilihan.length === 0) {
            data.pilihan = ['', '', '', ''];
            data.pilihanImg = [null, null, null, null];
        }
        renderChoices();
    }
    markUnsaved(); 
});

function toggleAudio() {
    if (switchAudio.checked) {
        audioSection.classList.add('show');
        // Matikan Video jika Audio dinyalakan
        if (switchVideo.checked) {
            switchVideo.checked = false;
            toggleVideo();
        }
    } else {
        audioSection.classList.remove('show');
    }
}
function toggleVideo() {
    const gambarSoalSection = document.getElementById('gambarSoalSection');
    if (switchVideo.checked) {
        videoSection.classList.add('show');
        // Matikan Audio jika Video dinyalakan
        if (switchAudio.checked) {
            switchAudio.checked = false;
            toggleAudio();
        }
        // Sembunyikan opsi Gambar Soal saat Video aktif
        if (gambarSoalSection) gambarSoalSection.style.display = 'none';
    } else {
        videoSection.classList.remove('show');
        // Kembalikan opsi Gambar Soal saat Video dimatikan
        if (gambarSoalSection) gambarSoalSection.style.display = '';
    }
}
switchAudio.addEventListener('change', () => { toggleAudio(); markUnsaved(); });
switchVideo.addEventListener('change', () => { toggleVideo(); markUnsaved(); });

/* ==========================================================================
   SIMULASI CDN UPLOAD — ENGINE
   Menyimulasikan progress upload ke CDN tanpa koneksi nyata.
   Setiap media type punya token upload tersendiri; mengganti file sebelum
   selesai akan membatalkan simulasi lama dengan aman.
   ========================================================================== */
const _uploadTokens = { audio: 0, video: 0, image: 0 };
// Kunci choice_<idx> ditambahkan secara dinamis saat pertama kali dibutuhkan

function simulateUpload(mediaType, dropzoneEl, onComplete) {
    // Naikkan token supaya simulasi lama (jika ada) diabaikan
    const token = ++_uploadTokens[mediaType];

    // Kunci dropzone agar tidak bisa diklik/drag selama upload
    dropzoneEl.style.pointerEvents = 'none';
    dropzoneEl.style.cursor = 'default';

    // Simpan konten asli dropzone dan ganti dengan UI progress
    const originalInner = dropzoneEl.innerHTML;
    dropzoneEl.innerHTML = `
        <div class="upload-progress-wrap" id="uploadProgressWrap_${mediaType}">
            <div class="upload-progress-label" id="uploadProgressLabel_${mediaType}">Mengupload... 0%</div>
            <div class="upload-progress-track">
                <div class="upload-progress-bar" id="uploadProgressBar_${mediaType}"></div>
            </div>
        </div>`;

    let pct = 0;
    // Simulasi progress non-linear: cepat di awal, melambat di akhir
    const steps = [8, 14, 11, 13, 9, 10, 12, 8, 7, 3, 2, 2, 1]; // jumlah = 100
    let stepIdx = 0;

    function tick() {
        // Batalkan jika token sudah diganti (file baru dipilih)
        if (_uploadTokens[mediaType] !== token) return;

        if (stepIdx < steps.length) {
            pct = Math.min(100, pct + steps[stepIdx++]);
        } else {
            pct = 100;
        }

        const barEl = document.getElementById(`uploadProgressBar_${mediaType}`);
        const labelEl = document.getElementById(`uploadProgressLabel_${mediaType}`);
        if (!barEl || !labelEl) return; // elemen sudah dibuang (soal berganti, dll)

        barEl.style.width = pct + '%';

        if (pct < 100) {
            labelEl.textContent = `Mengupload... ${pct}%`;
            // Jeda antar-tick bervariasi: 80–160ms untuk terasa alami
            const delay = 80 + Math.floor(Math.random() * 80);
            setTimeout(tick, delay);
        } else {
            // Selesai — tampilkan status sukses sebentar lalu lanjutkan
            barEl.classList.add('is-done');
            labelEl.classList.add('is-done');
            labelEl.innerHTML = `<svg class="icon icon-sm" style="vertical-align:-3px;stroke:var(--success)" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg> Upload berhasil`;
            setTimeout(() => {
                if (_uploadTokens[mediaType] !== token) return;
                // Kembalikan dropzone ke kondisi normal sebelum onComplete() menyembunyikannya
                dropzoneEl.innerHTML = originalInner;
                dropzoneEl.style.pointerEvents = '';
                dropzoneEl.style.cursor = '';
                onComplete();
            }, 600);
        }
    }

    // Mulai tick pertama dengan jeda kecil supaya UI sempat render
    setTimeout(tick, 60);
}

/* ==========================================================================
   REAL UPLOAD: AUDIO SOAL
   ========================================================================== */
const audioFileInput = document.getElementById('audioFileInput');
const audioUploadArea = document.getElementById('audioUploadArea');
const errAudioEl = document.getElementById('errAudio');

function showAudioError(msg) {
    errAudioEl.querySelector('svg') ? null : null;
    errAudioEl.lastChild.textContent = ' ' + msg;
    errAudioEl.style.display = 'flex';
    audioUploadArea.classList.add('is-invalid');
}
function clearAudioError() {
    errAudioEl.style.display = 'none';
    audioUploadArea.classList.remove('is-invalid');
}

function processAudioFile(file) {
    if (!file || !activeQuestionId) return;
    const ext = getExt(file.name);
    if (!AUDIO_EXT.includes(ext)) {
        showAudioError('File audio wajib diupload jika Listening aktif. Format harus .mp3 atau .wav.');
        return;
    }
    if (file.size > AUDIO_MAX_BYTES) {
        showAudioError(`Ukuran file audio (${formatBytes(file.size)}) melebihi batas maksimal 5MB.`);
        return;
    }
    clearAudioError();

    simulateUpload('audio', audioUploadArea, () => {
        const data = questionsData[activeQuestionId];
        if (!data) return; // soal sudah berganti
        revokeIfBlob(data.audioUrl);
        const url = URL.createObjectURL(file);

        data.hasAudioFile = true;
        data.audioUrl = url;
        data.audioName = file.name;
        data.audioSize = file.size;
        data.audioDuration = null;

        renderAudioPreviewFromState(data);

        // Baca durasi asli audio setelah metadata termuat
        const player = document.getElementById('audioPlayerReal');
        player.addEventListener('loadedmetadata', function onMeta() {
            data.audioDuration = player.duration;
            const durText = formatDuration(player.duration) + ' • ';
            document.getElementById('audioFileMeta').textContent = durText + formatBytes(data.audioSize);
            player.removeEventListener('loadedmetadata', onMeta);
        });

        markUnsaved();
    });
}

audioFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        processAudioFile(e.target.files[0]);
    }
    e.target.value = ''; // supaya file yang sama bisa dipilih ulang
});

function removeAudio() {
    if (!activeQuestionId) return;
    const data = questionsData[activeQuestionId];
    revokeIfBlob(data.audioUrl);
    data.hasAudioFile = false;
    data.audioUrl = null;
    data.audioName = null;
    data.audioSize = null;
    data.audioDuration = null;
    clearAudioError();
    renderAudioPreviewFromState(data);
    markUnsaved();
}

/* ==========================================================================
   REAL UPLOAD: VIDEO SOAL
   ========================================================================== */
const videoFileInput = document.getElementById('videoFileInput');
const videoUploadAreaEl = document.getElementById('videoUploadArea');
const errVideoEl = document.getElementById('errVideo');

function showVideoError(msg) {
    errVideoEl.lastChild.textContent = ' ' + msg;
    errVideoEl.style.display = 'flex';
    videoUploadAreaEl.classList.add('is-invalid');
}
function clearVideoError() {
    errVideoEl.style.display = 'none';
    videoUploadAreaEl.classList.remove('is-invalid');
}

function renderVideoPreviewFromState(data) {
    const uploadArea = document.getElementById('videoUploadArea');
    const previewArea = document.getElementById('videoPreviewArea');
    const player = document.getElementById('videoPlayerReal');
    if (data.hasVideoFile && data.videoUrl) {
        uploadArea.style.display = 'none';
        previewArea.style.display = 'flex';
        document.getElementById('videoFileName').textContent = data.videoName || 'video.mp4';
        const durText = data.videoDuration ? formatDuration(data.videoDuration) + ' • ' : '';
        document.getElementById('videoFileMeta').textContent = durText + formatBytes(data.videoSize || 0);
        player.src = data.videoUrl;
        player.load();
    } else {
        uploadArea.style.display = '';
        previewArea.style.display = 'none';
        player.src = '';
        if (player._capReset) player._capReset();
    }
}

function processVideoFile(file) {
    if (!file || !activeQuestionId) return;
    const ext = getExt(file.name);
    if (!VIDEO_EXT.includes(ext)) {
        showVideoError('Format file tidak didukung. Gunakan .mp4, .webm, atau .ogg.');
        return;
    }
    if (file.size > VIDEO_MAX_BYTES) {
        showVideoError(`Ukuran file video (${formatBytes(file.size)}) melebihi batas maksimal 50MB.`);
        return;
    }
    clearVideoError();

    simulateUpload('video', videoUploadAreaEl, () => {
        const data = questionsData[activeQuestionId];
        if (!data) return;
        revokeIfBlob(data.videoUrl);
        const url = URL.createObjectURL(file);

        data.hasVideoFile = true;
        data.videoUrl = url;
        data.videoName = file.name;
        data.videoSize = file.size;
        data.videoDuration = null;

        renderVideoPreviewFromState(data);

        const player = document.getElementById('videoPlayerReal');
        player.addEventListener('loadedmetadata', function onMeta() {
            data.videoDuration = player.duration;
            const durText = formatDuration(player.duration) + ' • ';
            document.getElementById('videoFileMeta').textContent = durText + formatBytes(data.videoSize);
            player.removeEventListener('loadedmetadata', onMeta);
        });

        markUnsaved();
    });
}

videoFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        processVideoFile(e.target.files[0]);
    }
    e.target.value = '';
});

function removeVideo() {
    if (!activeQuestionId) return;
    const data = questionsData[activeQuestionId];
    revokeIfBlob(data.videoUrl);
    data.hasVideoFile = false;
    data.videoUrl = null;
    data.videoName = null;
    data.videoSize = null;
    data.videoDuration = null;
    clearVideoError();
    renderVideoPreviewFromState(data);
    markUnsaved();
}

// Drag & Drop Video
videoUploadAreaEl.addEventListener('dragover', (e) => { e.preventDefault(); videoUploadAreaEl.classList.add('is-dragover'); });
videoUploadAreaEl.addEventListener('dragleave', () => videoUploadAreaEl.classList.remove('is-dragover'));
videoUploadAreaEl.addEventListener('drop', (e) => {
    e.preventDefault();
    videoUploadAreaEl.classList.remove('is-dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processVideoFile(e.dataTransfer.files[0]);
});

/* ==========================================================================
   REAL UPLOAD: GAMBAR SOAL
   ========================================================================== */
const imgFileInput = document.getElementById('imgFileInput');
const imgUploadArea = document.getElementById('imgUploadArea');
const errImgEl = document.getElementById('errImg');

function showImgError(msg) {
    errImgEl.lastChild.textContent = ' ' + msg;
    errImgEl.style.display = 'flex';
    imgUploadArea.classList.add('is-invalid');
}
function clearImgError() {
    errImgEl.style.display = 'none';
    imgUploadArea.classList.remove('is-invalid');
}

function processImageFile(file) {
    if (!file || !activeQuestionId) return;
    const ext = getExt(file.name);
    if (!IMG_EXT.includes(ext)) {
        showImgError('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
        return;
    }
    if (file.size > IMG_MAX_BYTES) {
        showImgError(`Ukuran gambar (${formatBytes(file.size)}) melebihi batas maksimal 2MB.`);
        return;
    }
    clearImgError();

    simulateUpload('image', imgUploadArea, () => {
        const data = questionsData[activeQuestionId];
        if (!data) return;
        revokeIfBlob(data.imgUrl);
        const url = URL.createObjectURL(file);

        data.hasImage = true;
        data.imgUrl = url;
        data.imgName = file.name;
        data.imgSize = file.size;

        renderImagePreviewFromState(data);
        markUnsaved();
    });
}

imgFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        processImageFile(e.target.files[0]);
    }
    e.target.value = '';
});

function removeImage() {
    if (!activeQuestionId) return;
    const data = questionsData[activeQuestionId];
    revokeIfBlob(data.imgUrl);
    data.hasImage = false;
    data.imgUrl = null;
    data.imgName = null;
    data.imgSize = null;
    clearImgError();
    renderImagePreviewFromState(data);
    markUnsaved();
}

/* ==========================================================================
   QoL: SISTEM OPSI DINAMIS UNTUK PILIHAN GANDA (dengan gambar sungguhan)
   ========================================================================== */
function renderChoices() {
    const container = document.getElementById('choicesContainer');
    container.innerHTML = '';
    
    if (!activeQuestionId) return;
    const data = questionsData[activeQuestionId];
    
    // Perbaikan: Otomatis pastikan ada 4 opsi (A, B, C, D) jika state pilihan masih kosong
    if (!data.pilihan || data.pilihan.length === 0) {
        data.pilihan = ['', '', '', ''];
    }
    if (!data.pilihanImg || data.pilihanImg.length === 0) {
        data.pilihanImg = [null, null, null, null];
    }

    const canDelete = data.pilihan.length > 2;

    data.pilihan.forEach((text, idx) => {
        const letter = String.fromCharCode(65 + idx);
        const isCorrect = data.jawabanBenar === letter;
        const choiceImg = data.pilihanImg ? data.pilihanImg[idx] : null;
        const hasImg = choiceImg !== null && choiceImg !== undefined;
        const safeText = text.replace(/"/g, '&quot;');

        const rowHtml = `
        <div class="choice-row choice-row-top" id="choiceRow_${idx}">
            <div class="choice-letter">${letter}</div>
            <label class="choice-radio-wrap choice-radio-top" title="Tandai sebagai Benar">
                <input type="radio" name="correct_answer" value="${letter}" ${isCorrect ? 'checked' : ''} onchange="markUnsaved()">
                <div class="radio-mark"></div>
            </label>
            <div class="choice-content-col">
                
                <div class="choice-input-row">
                    <input type="text" class="choice-input" value="${safeText}" placeholder="Ketik teks jawaban atau kosongkan jika hanya gambar..." oninput="markUnsaved()">
                    ${canDelete ? `<button type="button" class="btn btn-danger-ghost btn-choice-delete" onclick="hapusOpsi(${idx})" title="Hapus Opsi ini"><svg class="icon icon-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>` : ''}
                </div>
                
                <input type="file" class="choice-file-input" id="choiceFileInput_${idx}" data-idx="${idx}" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" style="display:none">

                <button type="button" class="btn btn-ghost btn-toggle-choice-img" id="btnToggleChoiceImg_${idx}" style="${hasImg ? 'display: none;' : 'display: inline-flex;'}" onclick="toggleChoiceDropzone(${idx})">
                    <svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    Tambah Gambar Opsi ${letter}
                </button>

                <div class="dropzone-area choice-dropzone choice-dropzone-compact" id="choiceImgDropzone_${idx}" data-idx="${idx}" style="display: none;" onclick="document.getElementById('choiceFileInput_${idx}').click()">
                    <div class="choice-dropzone-title">Drag & Drop atau Klik Gambar</div>
                    <button type="button" class="btn btn-outline btn-choice-dropzone-pick" onclick="event.stopPropagation(); document.getElementById('choiceFileInput_${idx}').click()">Pilih Gambar</button>
                </div>
                <div class="error-msg choice-img-error" id="errChoiceImg_${idx}" style="display: none;"><svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Format tidak didukung / ukuran melebihi 2MB.</div>

                <div class="audio-preview choice-img-preview" id="choiceImgPreview_${idx}" style="${hasImg ? 'display: flex;' : 'display: none;'}">
                    <img id="choiceImgTag_${idx}" src="${hasImg && choiceImg.url ? choiceImg.url : ''}" class="choice-img-tag">
                    <div class="choice-img-meta-row">
                        <span class="choice-img-name" id="choiceImgName_${idx}">${hasImg && choiceImg.name ? choiceImg.name : ''}</span>
                        <div class="choice-img-actions">
                            <button type="button" class="btn btn-ghost btn-choice-img-sm" onclick="document.getElementById('choiceFileInput_${idx}').click()">Ganti</button>
                            <button type="button" class="btn btn-danger-ghost btn-choice-img-sm" onclick="removeChoiceImg(${idx})">Hapus</button>
                        </div>
                    </div>
                </div>
                
                <div class="error-msg choice-error-msg" id="errChoice_${idx}" style="display: none;"><svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg> Pilihan jawaban tidak boleh kosong.</div>
            </div>
        </div>`;
        container.insertAdjacentHTML('beforeend', rowHtml);
    });

    // Re-bind real file input change events untuk opsi dinamis
    document.querySelectorAll('.choice-file-input').forEach(inp => {
        const idx = inp.getAttribute('data-idx');
        inp.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                processChoiceImageFile(idx, e.target.files[0]);
            }
            e.target.value = '';
        });
    });

    // Re-bind dropzone drag events untuk opsi dinamis
    document.querySelectorAll('.choice-dropzone').forEach(dz => {
        const idx = dz.getAttribute('data-idx');
        dropzoneHandler(dz, (file) => processChoiceImageFile(idx, file));
    });
}

function tambahOpsi() {
    if (!activeQuestionId) return;
    extractFormDataToState(); // Simpan input saat ini sebelum render ulang
    const data = questionsData[activeQuestionId];
    
    data.pilihan.push('');
    data.pilihanImg.push(null);
    
    renderChoices();
    markUnsaved();
}

function hapusOpsi(idxToDelete) {
    if (!activeQuestionId) return;
    extractFormDataToState();
    const data = questionsData[activeQuestionId];
    
    if (data.pilihan.length <= 2) return; // Minimal 2 opsi

    // Pengecekan geser Jawaban Benar
    const deletedLetter = String.fromCharCode(65 + idxToDelete);
    if (data.jawabanBenar === deletedLetter) {
        data.jawabanBenar = ''; // Reset jawaban jika terhapus
    } else if (data.jawabanBenar > deletedLetter) {
        // Geser ke atas jika jawaban benar berada setelah opsi yang dihapus
        data.jawabanBenar = String.fromCharCode(data.jawabanBenar.charCodeAt(0) - 1);
    }

    // Revoke object URL gambar opsi yang dihapus (kalau ada)
    const removedImg = data.pilihanImg[idxToDelete];
    if (removedImg && removedImg.url) revokeIfBlob(removedImg.url);

    data.pilihan.splice(idxToDelete, 1);
    data.pilihanImg.splice(idxToDelete, 1);

    renderChoices();
    markUnsaved();
}

// QoL: Choice Image Toggles and Handlers (Real Upload)
function toggleChoiceDropzone(idx) {
    document.getElementById(`btnToggleChoiceImg_${idx}`).style.display = 'none';
    document.getElementById(`choiceImgDropzone_${idx}`).style.display = 'flex';
}

function processChoiceImageFile(idx, file) {
    if (!file || !activeQuestionId) return;
    const ext = getExt(file.name);
    const errEl = document.getElementById(`errChoiceImg_${idx}`);
    if (!IMG_EXT.includes(ext)) {
        errEl.lastChild.textContent = ' Format tidak didukung. Gunakan JPG, PNG, atau WEBP.';
        errEl.style.display = 'flex';
        return;
    }
    if (file.size > IMG_MAX_BYTES) {
        errEl.lastChild.textContent = ` Ukuran gambar (${formatBytes(file.size)}) melebihi batas maksimal 2MB.`;
        errEl.style.display = 'flex';
        return;
    }
    errEl.style.display = 'none';

    const choiceKey = `choice_${idx}`;
    if (_uploadTokens[choiceKey] === undefined) _uploadTokens[choiceKey] = 0;

    const dropzoneEl = document.getElementById(`choiceImgDropzone_${idx}`);

    simulateUpload(choiceKey, dropzoneEl, () => {
        const data = questionsData[activeQuestionId];
        if (!data) return; // soal sudah berganti
        if (!data.pilihanImg) data.pilihanImg = [null, null, null, null];

        const oldImg = data.pilihanImg[idx];
        if (oldImg && oldImg.url) revokeIfBlob(oldImg.url);

        const url = URL.createObjectURL(file);
        data.pilihanImg[idx] = { url: url, name: file.name, size: file.size };

        document.getElementById(`choiceImgDropzone_${idx}`).style.display = 'none';
        document.getElementById(`btnToggleChoiceImg_${idx}`).style.display = 'none';
        document.getElementById(`choiceImgPreview_${idx}`).style.display = 'flex';
        document.getElementById(`choiceImgTag_${idx}`).src = url;
        document.getElementById(`choiceImgName_${idx}`).textContent = file.name;

        markUnsaved();
    });
}

function removeChoiceImg(idx) {
    if (!activeQuestionId) return;
    const data = questionsData[activeQuestionId];
    if (data.pilihanImg && data.pilihanImg[idx] && data.pilihanImg[idx].url) {
        revokeIfBlob(data.pilihanImg[idx].url);
    }
    if (data.pilihanImg) data.pilihanImg[idx] = null;

    document.getElementById(`choiceImgPreview_${idx}`).style.display = 'none';
    document.getElementById(`btnToggleChoiceImg_${idx}`).style.display = 'inline-flex';
    const imgTag = document.getElementById(`choiceImgTag_${idx}`);
    if (imgTag) imgTag.src = '';

    markUnsaved();
}

function updateSummaryData() {
    const count = Object.keys(questionsData).length;
    const summaryCount = document.getElementById('summaryCount');
    // Juga tampilkan jumlah section jika ada
    if (summaryCount) summaryCount.textContent = count;

    const summaryTotalPoin = document.getElementById('summaryTotalPoin');
    let totalPoinForPG = 0;
    if (summaryTotalPoin) {
        const totalPoin = Object.values(questionsData).reduce((sum, q) => sum + parseNilaiInput(q.nilai), 0);
        // Bulatkan ke 2 desimal untuk hindari sisa pembulatan floating-point, lalu buang trailing zero
        const rounded = Math.round(totalPoin * 100) / 100;
        totalPoinForPG = rounded;
        summaryTotalPoin.textContent = formatNilaiForInput(rounded);
    }

    const summaryPassingGrade = document.getElementById('summaryPassingGrade');
    const summaryPassingGradePoin = document.getElementById('summaryPassingGradePoin');
    if (summaryPassingGrade && summaryPassingGradePoin) {
        const inputPG = document.getElementById('inputPassingGrade');
        let pgPercent = inputPG ? parseInt(inputPG.value) : 60;
        if (isNaN(pgPercent)) pgPercent = 0;
        pgPercent = Math.min(100, Math.max(0, pgPercent));
        summaryPassingGrade.textContent = pgPercent;
        const minPoin = Math.round((pgPercent / 100) * totalPoinForPG * 100) / 100;
        summaryPassingGradePoin.textContent = formatNilaiForInput(minPoin);
    }

    const summaryJenisSoal = document.getElementById('summaryJenisSoal');
    if (summaryJenisSoal) {
        const semuaSoal = Object.values(questionsData);
        const jumlahPG = semuaSoal.filter(q => q.tipe === 'pg').length;
        const jumlahEssay = semuaSoal.filter(q => q.tipe === 'essay').length;
        const jumlahAudio = semuaSoal.filter(q => q.audio).length;
        summaryJenisSoal.innerHTML = `
            <span title="Pilihan Ganda" class="summary-type-count">${iconPg}<span class="summary-type-count-val">${jumlahPG}</span></span>
            <span title="Essay" class="summary-type-count">${iconEssay}<span class="summary-type-count-val">${jumlahEssay}</span></span>
            <span title="Soal Audio" class="summary-type-count">${iconAudio}<span class="summary-type-count-val">${jumlahAudio}</span></span>
        `;
    }
    
    const summaryTime = document.getElementById('summaryTime');
    if (summaryTime) {
        const now = new Date();
        const options = { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
        summaryTime.textContent = now.toLocaleDateString('id-ID', options).replace(/\./g, ':');
    }

    // Tampilkan peringatan nilai sementara jika ada soal Essay
    const essayWarningEl = document.getElementById('summaryEssayWarning');
    if (essayWarningEl) {
        const hasEssay = Object.values(questionsData).some(q => q.tipe === 'essay');
        essayWarningEl.style.display = hasEssay ? 'flex' : 'none';
    }
}

function formatSummaryDate(dtString) {
    if (!dtString) return '-';
    const date = new Date(dtString);
    const options = { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('id-ID', options).replace(/\./g, ':');
}

const inputWaktuMulai = document.getElementById('inputWaktuMulai');
const inputWaktuSelesai = document.getElementById('inputWaktuSelesai');
const summaryWaktuMulai = document.getElementById('summaryWaktuMulai');
const summaryWaktuSelesai = document.getElementById('summaryWaktuSelesai');

if (inputWaktuMulai && summaryWaktuMulai) {
    inputWaktuMulai.addEventListener('input', (e) => { summaryWaktuMulai.textContent = formatSummaryDate(e.target.value); updateSummaryData(); });
    summaryWaktuMulai.textContent = formatSummaryDate(inputWaktuMulai.value);
}
if (inputWaktuSelesai && summaryWaktuSelesai) {
    inputWaktuSelesai.addEventListener('input', (e) => { summaryWaktuSelesai.textContent = formatSummaryDate(e.target.value); updateSummaryData(); });
    summaryWaktuSelesai.textContent = formatSummaryDate(inputWaktuSelesai.value);
}

const inputDurasiUtama = document.getElementById('inputDurasiUtama');
const summaryDurasi = document.getElementById('summaryDurasi');
if (inputDurasiUtama && summaryDurasi) {
    inputDurasiUtama.addEventListener('input', (e) => {
        if (e.target.value === '') { summaryDurasi.textContent = '1 Menit'; return; }
        let val = parseInt(e.target.value) || 0;
        if (val > 1440) { val = 1440; e.target.value = 1440; } 
        else if (val < 1) { val = 1; e.target.value = 1; }
        
        summaryDurasi.textContent = val + ' Menit';
        updateSummaryData();
    });
}

// QoL: Pengaturan Passing Grade — validasi rentang 0-100% & sinkronisasi ke Ringkasan
const inputPassingGrade = document.getElementById('inputPassingGrade');
if (inputPassingGrade) {
    inputPassingGrade.addEventListener('input', (e) => {
        if (e.target.value === '') { updateSummaryData(); markUnsaved(); return; }
        let val = parseInt(e.target.value) || 0;
        if (val > 100) { val = 100; e.target.value = 100; }
        else if (val < 0) { val = 0; e.target.value = 0; }
        updateSummaryData();
        markUnsaved();
    });
}

// Helper fungsi Dropzone untuk mengatasi event Drag & Drop dengan file sungguhan
function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

function dropzoneHandler(element, callback) {
    if (!element) return;
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evName => {
        element.addEventListener(evName, preventDefaults, false);
    });
    ['dragenter', 'dragover'].forEach(evName => {
        element.addEventListener(evName, () => element.classList.add('dragover'), false);
    });
    ['dragleave', 'drop'].forEach(evName => {
        element.addEventListener(evName, () => element.classList.remove('dragover'), false);
    });
    element.addEventListener('drop', (e) => {
        if (e.dataTransfer.files && e.dataTransfer.files[0]) callback(e.dataTransfer.files[0]);
    }, false);
}

// Inisialisasi Event Drag & Drop Audio & Gambar Utama (klik dropzone sudah pakai onclick di HTML)
dropzoneHandler(audioUploadArea, processAudioFile);
dropzoneHandler(imgUploadArea, processImageFile);

/* ==========================================================================
   DRAG AND DROP RE-ORDERING (SOAL LIST — DALAM SECTION YANG SAMA)
   Drag & drop hanya mengubah urutan soal di dalam section yang sama.
   Perpindahan antar-section dilakukan melalui context menu (klik kanan).
   ========================================================================== */
let draggedItem = null;
let draggedFromSectionId = null;
let draggedOriginalId = null;

function attachSectionBodyDragEvents(body) {
    body.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (!draggedItem) return;

        // Hanya izinkan drag dalam section yang sama
        const targetSectionId = parseInt(body.getAttribute('data-section-body'));
        if (targetSectionId !== draggedFromSectionId) return;

        body.classList.add('drag-over-section');

        const afterElement = getDragAfterElement(body, e.clientY);
        const addFooter = body.querySelector('.section-add-soal-footer');

        if (afterElement == null) {
            if (addFooter) body.insertBefore(draggedItem, addFooter);
            else body.appendChild(draggedItem);
        } else {
            body.insertBefore(draggedItem, afterElement);
        }
    });

    body.addEventListener('dragleave', (e) => {
        if (!body.contains(e.relatedTarget)) {
            body.classList.remove('drag-over-section');
        }
    });

    body.addEventListener('drop', (e) => {
        e.preventDefault();
        body.classList.remove('drag-over-section');

        // Abaikan drop dari section lain
        const targetSectionId = parseInt(body.getAttribute('data-section-body'));
        if (targetSectionId !== draggedFromSectionId) return;

        const addFooter = body.querySelector('.section-add-soal-footer');
        if (addFooter) body.appendChild(addFooter);
    });
}

questionList.addEventListener('dragstart', (e) => {
    const item = e.target.closest('.q-item');
    if (item) {
        extractFormDataToState();
        draggedItem = item;
        draggedFromSectionId = parseInt(item.getAttribute('data-section-id'));
        draggedOriginalId = parseInt(item.getAttribute('data-id'));
        setTimeout(() => item.classList.add('dragging'), 0);
    }
});

questionList.addEventListener('dragend', (e) => {
    if (!draggedItem) return;

    draggedItem.classList.remove('dragging');
    document.querySelectorAll('.section-body').forEach(b => b.classList.remove('drag-over-section'));

    const originalId = draggedOriginalId;

    draggedItem = null;
    draggedFromSectionId = null;
    draggedOriginalId = null;

    reindexQuestions(originalId);
});

/* ==========================================================================
   CONTEXT MENU — PINDAHKAN SOAL KE SECTION
   Klik kanan pada .q-item memunculkan menu dengan opsi section tujuan.
   ========================================================================== */
(function initContextMenu() {
    // Buat elemen context menu sekali, tambahkan ke body
    const menu = document.createElement('div');
    menu.id = 'qItemContextMenu';
    menu.className = 'q-context-menu';
    menu.style.display = 'none';
    document.body.appendChild(menu);

    let contextQuestionId = null;
    let contextFromSectionId = null;

    function closeMenu() {
        menu.style.display = 'none';
        contextQuestionId = null;
        contextFromSectionId = null;
    }

    // Klik kanan pada .q-item
    questionList.addEventListener('contextmenu', (e) => {
        const item = e.target.closest('.q-item');
        if (!item) return;
        e.preventDefault();

        contextQuestionId = parseInt(item.getAttribute('data-id'));
        contextFromSectionId = parseInt(item.getAttribute('data-section-id'));

        const otherSections = getSectionsSorted().filter(s => s.id !== contextFromSectionId);

        if (otherSections.length === 0) {
            // Tidak ada section lain — tampilkan info saja
            menu.innerHTML = `
                <div class="q-context-menu-header">Pindahkan ke Section</div>
                <div class="q-context-menu-empty">Tidak ada section lain tersedia.</div>
            `;
        } else {
            const sortedAll = getSectionsSorted();
            const sectionItems = otherSections.map(s => {
                const idx = sortedAll.findIndex(x => x.id === s.id);
                const label = `S${idx + 1} — ${s.nama}`;
                return `<button class="q-context-menu-item" data-target-section="${s.id}">${label}</button>`;
            }).join('');

            menu.innerHTML = `
                <div class="q-context-menu-header">
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"></polyline><polyline points="9 5 12 2 15 5"></polyline><polyline points="15 19 12 22 9 19"></polyline><polyline points="19 9 22 12 19 15"></polyline><line x1="2" y1="12" x2="22" y2="12"></line><line x1="12" y1="2" x2="12" y2="22"></line></svg>
                    Pindahkan ke Section
                </div>
                ${sectionItems}
            `;
        }

        // Posisikan menu
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        menu.style.display = 'block';
        const menuW = menu.offsetWidth;
        const menuH = menu.offsetHeight;

        let left = e.clientX + window.scrollX;
        let top = e.clientY + window.scrollY;
        if (e.clientX + menuW > vw) left = e.clientX + window.scrollX - menuW;
        if (e.clientY + menuH > vh) top = e.clientY + window.scrollY - menuH;

        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
    });

    // Klik pada item menu
    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('.q-context-menu-item');
        if (!btn) return;
        const targetSectionId = parseInt(btn.getAttribute('data-target-section'));
        if (!isNaN(targetSectionId) && contextQuestionId !== null) {
            moveQuestionToSection(contextQuestionId, targetSectionId);
        }
        closeMenu();
    });

    // Tutup menu saat klik di luar
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target)) closeMenu();
    });

    // Tutup menu saat scroll atau Escape
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('scroll', closeMenu, true);
})();

/* Pindahkan soal berdasarkan ID ke section tujuan */
function moveQuestionToSection(questionId, targetSectionId) {
    const q = questionsData[questionId];
    if (!q) return;

    const fromSectionId = q.sectionId;
    if (fromSectionId === targetSectionId) return;

    // Update sectionId langsung di state (tidak membuat soal baru)
    q.sectionId = targetSectionId;

    // Pastikan section tujuan tidak collapsed agar soal tampil
    const targetSec = getSectionById(targetSectionId);
    if (targetSec) targetSec.collapsed = false;

    reindexQuestions(questionId);
    showToast('Soal berhasil dipindahkan.', 'success');
}

function getDragAfterElement(container, y) {
    // Hanya pertimbangkan .q-item (bukan tombol tambah/empty state) saat mencari posisi insert
    const draggableElements = [...container.querySelectorAll('.q-item:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
        else return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function reindexQuestions(movedOriginalId) {
    // Bangun urutan soal per section dari DOM (untuk menangkap urutan drag dalam section),
    // lalu gabungkan dengan sectionId terkini dari questionsData (untuk menangkap
    // perpindahan antar-section via context menu yang tidak mengubah DOM).
    const newQuestionsData = {};
    let newId = 1;
    const oldIdToNewId = {};

    // Iterasi section sesuai urutan sortedSections (bukan urutan DOM questionList)
    // supaya soal yang baru dipindah (sectionId diubah di state) ikut masuk ke section tujuan.
    getSectionsSorted().forEach(sec => {
        // Ambil soal yang berada di section ini menurut state
        const stateQIds = Object.values(questionsData)
            .filter(q => q.sectionId === sec.id)
            .map(q => q.id);

        // Coba ambil urutan dari DOM (untuk kasus drag dalam section)
        const body = questionList.querySelector(`.section-body[data-section-body="${sec.id}"]`);
        let orderedIds;
        if (body) {
            const domIds = [...body.querySelectorAll('.q-item')]
                .map(el => parseInt(el.getAttribute('data-id')))
                .filter(id => stateQIds.includes(id));
            // Tambahkan soal yang ada di state tapi belum di DOM (baru dipindah via context menu)
            const missing = stateQIds.filter(id => !domIds.includes(id));
            orderedIds = [...domIds, ...missing];
        } else {
            orderedIds = stateQIds.sort((a, b) => a - b);
        }

        orderedIds.forEach(oldId => {
            if (questionsData[oldId]) {
                newQuestionsData[newId] = { ...questionsData[oldId], id: newId, sectionId: sec.id };
                oldIdToNewId[oldId] = newId;
                newId++;
            }
        });
    });

    questionsData = newQuestionsData;

    // Perbarui activeQuestionId mengikuti new id soal yang sedang aktif
    if (activeQuestionId !== null && oldIdToNewId[activeQuestionId] !== undefined) {
        activeQuestionId = oldIdToNewId[activeQuestionId];
    } else if (activeQuestionId !== null) {
        const firstQ = Object.values(questionsData)[0];
        if (firstQ) activeQuestionId = firstQ.id;
    }

    renderQuestionList();
    updateSummaryData();
    markUnsaved();
}

/* ==========================================================================
   JAM DIGITAL & MODAL KELUAR
   ========================================================================== */
const clockElement = document.querySelector('#liveClock span');
const hourProgress = document.getElementById('hourProgress');
const radius = 9;
const circumference = 2 * Math.PI * radius;
if (hourProgress) { hourProgress.style.strokeDasharray = circumference; hourProgress.style.strokeDashoffset = circumference; }

const updateClock = () => {
    const now = new Date();
    if(clockElement) clockElement.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    if (hourProgress) {
        const elapsedSeconds = ((now.getHours() % 12) * 3600) + (now.getMinutes() * 60) + now.getSeconds();
        const progressPercentage = elapsedSeconds / (12 * 60 * 60);
        hourProgress.style.strokeDashoffset = circumference - (progressPercentage * circumference);
    }
};
setInterval(updateClock, 1000);
updateClock();

const confirmNavModal = document.getElementById('confirmNavModal');
const btnCancelNav = document.getElementById('btnCancelNav');
const btnConfirmNav = document.getElementById('btnConfirmNav');
let pendingUrl = '';

document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault(); 
        pendingUrl = item.getAttribute('href');
        confirmNavModal.classList.add('show');
    });
});
btnCancelNav.addEventListener('click', () => { confirmNavModal.classList.remove('show'); pendingUrl = ''; });
btnConfirmNav.addEventListener('click', () => {
    if (pendingUrl === '__BROWSER_BACK__') {
        confirmNavModal.classList.remove('show');
        browserBackBlocked = false; // izinkan back sungguhan pada percobaan berikutnya
        unloadGuardActive = false; // sudah dikonfirmasi lewat modal sendiri, jangan tampilkan dialog bawaan browser lagi
        history.go(-2); // lewati 1 entry "penjaga" yang kita pasang, baru ke halaman sebelumnya yang asli
    } else if (pendingUrl && pendingUrl !== '#' && pendingUrl !== '') {
        unloadGuardActive = false; // sudah dikonfirmasi, jangan tampilkan dialog bawaan browser lagi
        window.location.href = pendingUrl;
    } else {
        confirmNavModal.classList.remove('show'); console.log("Navigasi dibatalkan atau URL dummy (#).");
    }
});

/* QoL: Peringatan saat refresh / tutup tab / Ctrl+R.
   Browser modern tidak mengizinkan modal kustom untuk kasus ini — hanya
   dialog bawaan browser ("Reload site?" / "Leave site?") yang bisa dipicu,
   lewat event 'beforeunload'. unloadGuardActive dimatikan sementara saat kita
   sendiri yang memicu navigasi keluar (setelah user konfirmasi di modal kustom),
   supaya tidak muncul dialog dobel. */
let unloadGuardActive = true;
window.addEventListener('beforeunload', (e) => {
    if (unloadGuardActive) {
        e.preventDefault();
        e.returnValue = '';
    }
});

/* QoL: Peringatan saat tombol Back Browser ditekan.
   Kita pasang satu state "penjaga" di history. Saat user menekan tombol
   back, browser langsung memakan state penjaga itu (memicu 'popstate'),
   lalu kita tampilkan modal konfirmasi yang sama. Kalau user membatalkan,
   kita pasang lagi state penjaganya supaya back berikutnya tetap tertahan.
   Kalau user menekan "Ya, Keluar", baru kita benar-benar panggil history.back(). */
let browserBackBlocked = true;
history.pushState({ guard: true }, document.title, location.href);

window.addEventListener('popstate', () => {
    if (browserBackBlocked) {
        history.pushState({ guard: true }, document.title, location.href);
        pendingUrl = '__BROWSER_BACK__';
        confirmNavModal.classList.add('show');
    }
});

/* ==========================================================================
   WYSIWYG FORMATTING — execCommand langsung pada contenteditable
   Bold (Ctrl+B), Italic (Ctrl+I), Underline (Ctrl+U)
   ========================================================================== */
function applyFormatWysiwyg(command) {
    // Pastikan fokus ada di editor sebelum execCommand
    inputPertanyaan.focus();
    document.execCommand(command, false, null);
    updateFormatButtonStates();
    inputPertanyaan.dispatchEvent(new Event('input', { bubbles: true }));
}

// Update state aktif tombol toolbar sesuai format di posisi kursor
function updateFormatButtonStates() {
    document.getElementById('fmtBtnBold').classList.toggle('active', document.queryCommandState('bold'));
    document.getElementById('fmtBtnItalic').classList.toggle('active', document.queryCommandState('italic'));
    document.getElementById('fmtBtnUnderline').classList.toggle('active', document.queryCommandState('underline'));
}

// Update state toolbar saat seleksi berubah
document.addEventListener('selectionchange', function() {
    if (document.activeElement === inputPertanyaan) {
        updateFormatButtonStates();
    }
});

// Keyboard shortcut Ctrl+B / Ctrl+I / Ctrl+U saat fokus di WYSIWYG editor
document.getElementById('inputPertanyaan').addEventListener('keydown', function(e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    const map = { b: 'bold', i: 'italic', u: 'underline' };
    const type = map[e.key.toLowerCase()];
    if (type) {
        e.preventDefault();
        applyFormatWysiwyg(type);
    }
});

/* INIT TERAKHIR */
initCustomAudioPlayer(document.getElementById('audioPlayerReal'));
initCustomVideoPlayer(document.getElementById('videoPlayerReal'));
attachAutosave();
renderQuestionList();
if (activeQuestionId) loadQuestionToEditor(activeQuestionId);

/* Sinkronkan max-height panel kiri (Daftar Soal) mengikuti tinggi panel kanan (Editor).
   Panel kiri tidak boleh lebih tinggi dari panel kanan — jika soal bertambah banyak,
   list soal menjadi scrollable di dalam panel yang tingginya terkunci. */
const leftPanel = document.querySelector('.workspace-grid .panel-card:first-child');
const rightPanel = document.querySelector('.workspace-grid .panel-card:last-child');
const qListContainer = document.getElementById('questionList');

function syncPanelHeight() {
    if (!leftPanel || !rightPanel || !qListContainer) return;
    const rightH = rightPanel.offsetHeight;
    leftPanel.style.maxHeight = rightH + 'px';
    // Tinggi scrollable area = tinggi panel kanan dikurangi header "Daftar Soal"
    const headerH = leftPanel.querySelector('div:first-child').offsetHeight;
    const padding = 20 + 16; // padding atas + bawah panel (20px 16px)
    qListContainer.style.maxHeight = (rightH - headerH - padding) + 'px';
}

// Jalankan setiap kali konten editor mungkin berubah ukuran
const resizeObserver = new ResizeObserver(syncPanelHeight);
if (rightPanel) resizeObserver.observe(rightPanel);
window.addEventListener('resize', syncPanelHeight); 
syncPanelHeight();

// Profile Dropdown Logic
const profileToggle = document.getElementById('profileToggle');
const profileDropdown = document.getElementById('profileDropdown');
if(profileToggle && profileDropdown) {
    profileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle('show');
    });
    document.addEventListener('click', (e) => {
        if (profileDropdown.classList.contains('show') && !profileDropdown.contains(e.target) && !profileToggle.contains(e.target)) {
            profileDropdown.classList.remove('show');
        }
    });
}