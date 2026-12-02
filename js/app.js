(function (window) {
  const SaMa = window.SaMa;

  const SCREEN_TITLES = {
    beranda: 'Beranda',
    analisis: 'Analisis',
    tabungan: 'Tabungan',
    profil: 'Profil'
  };

  function renderAll() {
    SaMa.views.beranda.render();
    SaMa.views.analisis.render();
    SaMa.views.tabungan.render();
    SaMa.views.profil.render();
  }

  function switchScreen(path) {
    SaMa.ui.activeScreen = path;
    document.getElementById('header-active-screen-badge').textContent = SCREEN_TITLES[path] || 'Beranda';
    document.querySelectorAll('.app-screen').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById(`screen-${path}`);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('.nav-tab').forEach(tab => {
      const isMatch = tab.getAttribute('data-path') === path;
      const icon = tab.querySelector('.material-symbols-outlined');
      if (isMatch) {
        tab.classList.add('text-primary', 'font-bold');
        tab.classList.remove('text-on-surface-variant');
        tab.setAttribute('aria-current', 'page');
        if (icon) icon.style.fontVariationSettings = "'FILL' 1";
      } else {
        tab.classList.remove('text-primary', 'font-bold');
        tab.classList.add('text-on-surface-variant');
        tab.removeAttribute('aria-current');
        if (icon) icon.style.fontVariationSettings = "'FILL' 0";
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function initNotifications() {
    document.getElementById('btn-notifications').addEventListener('click', () => {
      const { state, formatIDR, escapeHTML } = SaMa;
      const { usedPct, remaining } = SaMa.getTodayMetrics();
      const firstGoal = state.goals[0];

      document.getElementById('notif-modal-list').innerHTML = `
        <div class="p-3 rounded-xl ${usedPct >= 80 ? 'bg-error-container text-on-error-container' : 'bg-secondary-container/40 text-on-secondary-fixed'} space-y-1">
          <p class="font-label-md text-label-md font-bold">${usedPct >= 80 ? 'Perhatian! Batas Harian Kritis' : 'Pengeluaran Harian Terkendali'}</p>
          <p class="font-body-sm text-body-sm">Pemakaian hari ini ${usedPct}% dengan sisa saldo ${formatIDR(Math.max(0, remaining))}.</p>
        </div>
        ${firstGoal ? `
        <div class="p-3 rounded-xl bg-surface-container-low space-y-1">
          <p class="font-label-md text-label-md text-on-surface font-bold">Progress ${escapeHTML(firstGoal.title)}</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant">Terkumpul ${formatIDR(firstGoal.saved)} dari target ${formatIDR(firstGoal.target)}.</p>
        </div>` : ''}
        <div class="p-3 rounded-xl bg-surface-container-low space-y-1">
          <p class="font-label-md text-label-md text-on-surface font-bold">Rekor Streak ${state.reputation.streakDays} Hari!</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant">Pertahankan pencatatan harian untuk menjaga level Sultan Bijak.</p>
        </div>
      `;
      document.getElementById('notif-dot').classList.add('hidden');
      SaMa.openModal('modal-notif');
    });
  }

  function initModals() {
    document.querySelectorAll('.close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        SaMa.closeModal(btn.getAttribute('data-target'));
      });
    });

    // Close modal when clicking outside the dialog card
    document.querySelectorAll('[id^="modal-"]').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          SaMa.closeModal(modal.id);
        }
      });
    });
  }

  function initNavigation() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        switchScreen(tab.getAttribute('data-path'));
      });
    });
    document.getElementById('btn-header-profile').addEventListener('click', () => switchScreen('profil'));
    document.getElementById('btn-beranda-major-pill').addEventListener('click', () => switchScreen('profil'));
  }

  SaMa.renderAll = renderAll;
  SaMa.switchScreen = switchScreen;

  function boot() {
    initNavigation();
    initModals();
    initNotifications();
    SaMa.views.beranda.init();
    SaMa.views.analisis.init();
    SaMa.views.tabungan.init();
    SaMa.views.profil.init();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
