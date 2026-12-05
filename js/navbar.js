(function () {
  const root = document.body;

  function setModeLabel() {
    const btn = document.getElementById("mode-toggle");
    if (!btn) return;
    const isDark = root.classList.contains("dark-mode");
    btn.textContent = isDark ? "Light Mode ☀️" : "Dark Mode 🌙";
    btn.setAttribute("aria-pressed", String(isDark));
  }

  let saved = 'light';
  try {
    saved = localStorage.getItem('theme_mode') || localStorage.getItem('mode') || 'light';
  } catch { /* Use the default theme if browser storage is unavailable. */ }
  root.classList.toggle('dark-mode', saved === 'dark');
  root.classList.toggle('light-mode', saved !== 'dark');
  document.addEventListener('navbar:loaded', () => {
    setModeLabel();
    const bar = document.querySelector('.navbar-outer');
    if (!bar) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty('--navbar-height', `${bar.getBoundingClientRect().height}px`);
    };
    updateHeight();
    new ResizeObserver(updateHeight).observe(bar);
  });
  setModeLabel();

  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const menu = document.getElementById("navbarMenu");
    const toggleBtn = e.target.closest(".nav-toggle");
    const modeBtn = e.target.closest("#mode-toggle");

    if (modeBtn) {
      const dark = root.classList.toggle('dark-mode');
      root.classList.toggle('light-mode', !dark);
      try {
        localStorage.setItem('theme_mode', dark ? 'dark' : 'light');
        localStorage.removeItem('mode');
      } catch { /* Theme switching still works without persistent storage. */ }
      setModeLabel();
      return;
    }

    if (!menu) return;

    if (toggleBtn) {
      const open = menu.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }

    // 메뉴가 열려있고, 메뉴 안도 아니고, 토글 버튼도 아니면 닫기
    if (menu.classList.contains("is-open")) {
      const clickedInsideMenu = e.target.closest("#navbarMenu");
      if (!clickedInsideMenu || e.target.closest("#navbarMenu a")) {
        menu.classList.remove("is-open");
        const btn = document.querySelector(".nav-toggle");
        if (btn) btn.setAttribute("aria-expanded", "false");
      }
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    document.getElementById('navbarMenu')?.classList.remove('is-open');
    document.querySelector('.nav-toggle')?.setAttribute('aria-expanded', 'false');
  });
})();
