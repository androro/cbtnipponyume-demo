document.addEventListener('DOMContentLoaded', () => {

            // 1. LAYOUT & SIDEBAR TOGGLE
            const sidebar = document.getElementById('sidebar');
            const mainWrapper = document.getElementById('mainWrapper');
            const sidebarToggle = document.getElementById('sidebarToggle');
            if (sidebarToggle && sidebar && mainWrapper) {
                sidebarToggle.addEventListener('click', () => {
                    sidebar.classList.toggle('collapsed');
                    mainWrapper.classList.toggle('expanded');
                });
            }

            // 2. JAM DIGITAL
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

            // 3. DROPDOWN PROFIL HEADER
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

            // 4. SKELETON LOADING SETTINGS
            const skeletonEl = document.getElementById('settingsSkeleton');
            const contentArea = document.getElementById('settingsContentArea');
            if (skeletonEl && contentArea) {
                setTimeout(() => {
                    skeletonEl.style.display = 'none';
                    contentArea.style.display = 'flex';
                }, 550);
            }

            // 5. TOAST NOTIFICATION
            let toastTimer = null;
            const toastEl = document.getElementById('settingsToast');
            window.showToast = function(message) {
                document.getElementById('settingsToastText').textContent = message;
                toastEl.classList.add('show');
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
            };

            // 6. PROFIL LOGIC
            const gantiPasswordBtn = document.getElementById('gantiPasswordBtn');
            const passwordFields = document.getElementById('passwordFields');
            if (gantiPasswordBtn && passwordFields) {
                gantiPasswordBtn.addEventListener('click', () => {
                    passwordFields.classList.toggle('open');
                    const isOpen = passwordFields.classList.contains('open');
                    gantiPasswordBtn.innerHTML = isOpen ? 
                        '<svg class="icon icon-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> Batal' : 
                        '<svg class="icon icon-sm" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg> Ganti Password';
                });
            }

            const peekButtons = document.querySelectorAll('.password-peek-btn');
            peekButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const targetInput = document.getElementById(btn.dataset.target);
                    if (!targetInput) return;
                    const isPeeking = targetInput.type === 'password';
                    targetInput.type = isPeeking ? 'text' : 'password';
                    btn.setAttribute('aria-pressed', String(isPeeking));
                    btn.setAttribute('aria-label', isPeeking ? 'Sembunyikan password' : 'Intip password');
                });
            });

            const profileForm = document.getElementById('profileForm');
            if (profileForm) {
                profileForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    window.showToast('Perubahan profil berhasil disimpan.');
                });
            }

            // 7. THEME TOGGLE LOGIC
            const themeOptions = document.querySelectorAll('.theme-option');
            const htmlElement = document.documentElement;

            function markActiveThemeOption() {
                const stored = localStorage.getItem('theme');
                const activeValue = stored ? stored : 'system';
                themeOptions.forEach(opt => {
                    opt.classList.toggle('selected', opt.dataset.theme === activeValue);
                });
            }

            function applyThemeChoice(choice) {
                if (choice === 'system') {
                    localStorage.removeItem('theme');
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    htmlElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
                } else {
                    localStorage.setItem('theme', choice);
                    htmlElement.setAttribute('data-theme', choice);
                }
                markActiveThemeOption();
                window.showToast('Preferensi tampilan berhasil diperbarui.');
            }

            themeOptions.forEach(opt => {
                opt.addEventListener('click', () => applyThemeChoice(opt.dataset.theme));
            });
            markActiveThemeOption();

            // 8. LOGOUT LOGIC
            const handleLogout = (e) => {
                if(e) e.preventDefault();
                window.location.href = '../../login/';
            };
            const logoutBtnHeader = document.getElementById('logoutBtn');
            const logoutBtnProfile = document.getElementById('profileLogoutBtn');
            if (logoutBtnHeader) logoutBtnHeader.addEventListener('click', handleLogout);
            if (logoutBtnProfile) logoutBtnProfile.addEventListener('click', handleLogout);

        });