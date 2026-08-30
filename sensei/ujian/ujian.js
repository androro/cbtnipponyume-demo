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

    // Digital Clock Logic
    const clockElement = document.querySelector('#liveClock span');
    const hourProgress = document.getElementById('hourProgress');
    const circumference = 2 * Math.PI * 9;
    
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
});

// =====================================================================
// EXAM LIST LOGIC
// =====================================================================
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('examSearchInput');
    const filterStatus = document.getElementById('filterStatus');
    const filterJenis = document.getElementById('filterJenis');
    const tableBody = document.getElementById('examTableBody');
    const tableWrapper = document.getElementById('examTableWrapper');
    const emptyState = document.getElementById('examEmptyState');
    const emptyTitle = document.getElementById('examEmptyTitle');
    const emptyDesc = document.getElementById('examEmptyDesc');
    const emptyAction = document.getElementById('examEmptyAction');
    const paginationWrapper = document.getElementById('paginationWrapper');
    
    const skeletonWrapper = document.getElementById('skeletonWrapper');

    // Simulate Network Request with Skeleton
    setTimeout(() => {
        if(skeletonWrapper) skeletonWrapper.style.display = 'none';
        
        // Initialize Table visibility
        if(tableWrapper) {
            tableWrapper.style.display = 'block';
            // Trigger reflow for opacity transition
            void tableWrapper.offsetWidth; 
            tableWrapper.style.opacity = '1';
        }
        if(paginationWrapper) paginationWrapper.style.display = 'flex';
        
        // Check if totally empty (no rows at all)
        if (tableBody && tableBody.querySelectorAll('tr').length === 0) {
            showInitialEmptyState();
        } else {
            applyFilters(); // Apply any initial filters if present
        }
        
    }, 800); // Simulated delay

    if (!tableBody) return;
    const allRows = Array.from(tableBody.querySelectorAll('tr'));

    function showInitialEmptyState() {
        if(tableWrapper) tableWrapper.style.display = 'none';
        if(paginationWrapper) paginationWrapper.style.display = 'none';
        if(emptyState) {
            emptyState.style.display = 'flex';
            emptyTitle.textContent = "Belum ada ujian.";
            emptyDesc.textContent = "Buat ujian pertama Anda untuk mulai melaksanakan CBT.";
            emptyAction.textContent = "+ Buat Ujian Baru";
            // Reset listener
            emptyAction.onclick = () => {
                console.log('Buka modal/halaman tambah ujian baru');
            };
        }
    }

    function showFilterEmptyState() {
        if(tableWrapper) tableWrapper.style.display = 'none';
        if(paginationWrapper) paginationWrapper.style.display = 'none';
        if(emptyState) {
            emptyState.style.display = 'flex';
            emptyTitle.textContent = "Tidak ada ujian ditemukan.";
            emptyDesc.textContent = "Coba ubah kata pencarian atau gunakan filter lain.";
            emptyAction.textContent = "Reset Filter & Pencarian";
            // Change listener for reset
            emptyAction.onclick = () => {
                if(searchInput) searchInput.value = '';
                if(filterStatus) filterStatus.value = 'all';
                if(filterJenis) filterJenis.value = 'all';
                applyFilters();
            };
        }
    }

    function applyFilters() {
        // If totally empty, don't run filters
        if (allRows.length === 0) return;

        const keyword = (searchInput.value || '').trim().toLowerCase();
        const status = filterStatus.value;
        const jenis = filterJenis.value;
        let visibleCount = 0;

        allRows.forEach(row => {
            const matchStatus = status === 'all' || row.dataset.status === status;
            const matchJenis = jenis === 'all' || row.dataset.jenis === jenis;
            const matchSearch = !keyword || (row.dataset.search || '').includes(keyword);
            const show = matchStatus && matchJenis && matchSearch;
            
            row.style.display = show ? '' : 'none';
            if (show) visibleCount++;
        });

        if (visibleCount === 0) {
            showFilterEmptyState();
        } else {
            if(tableWrapper) tableWrapper.style.display = 'block';
            if(paginationWrapper) paginationWrapper.style.display = 'flex';
            if(emptyState) emptyState.style.display = 'none';
        }
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterStatus) filterStatus.addEventListener('change', applyFilters);
    if (filterJenis) filterJenis.addEventListener('change', applyFilters);

    // Button Buat Ujian Listner
    const btnBuatUjian = document.getElementById('btnBuatUjian');
    if(btnBuatUjian) {
        btnBuatUjian.addEventListener('click', () => {
            console.log('Redirecting to create exam page...');
        });
    }

    // --- Tooltip (posisi fixed, mengikuti tema, animasi halus) ---
    let tooltipEl = document.getElementById('appTooltip');
    if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'appTooltip';
        tooltipEl.className = 'app-tooltip';
        document.body.appendChild(tooltipEl);
    }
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

    document.querySelectorAll('[data-tooltip]').forEach(el => {
        el.addEventListener('mouseenter', () => showTooltip(el));
        el.addEventListener('mouseleave', hideTooltip);
        el.addEventListener('click', hideTooltip);
    });
});