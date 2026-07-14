document.addEventListener('DOMContentLoaded', () => {
            const htmlElement = document.documentElement;
            const getPreferredTheme = () => {
                const savedTheme = localStorage.getItem('theme');
                if (savedTheme) return savedTheme;
                return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            };
            htmlElement.setAttribute('data-theme', getPreferredTheme());
        });
