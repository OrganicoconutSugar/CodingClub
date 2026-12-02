(function (window) {
  const SaMa = window.SaMa;

  function renderProfil() {
    const { state, formatIDR, escapeHTML } = SaMa;
    const p = state.profile;
    document.getElementById('prof-name').textContent = p.name;
    document.getElementById('prof-campus-major').textContent = `${p.campus} • ${p.major} (Sem ${p.semester})`;
    document.getElementById('prof-nim').textContent = `NIM ${p.nim}`;
    document.getElementById('prof-scholarship').textContent = p.scholarship;

    const score = state.reputation.disciplineScore;
    const streak = state.reputation.streakDays;
    document.getElementById('prof-score').textContent = score;
    document.getElementById('prof-score-bar').style.width = `${score}%`;
    document.getElementById('prof-streak').textContent = streak;
    document.getElementById('prof-streak-bar').style.width = `${Math.min(100, Math.round((streak / 30) * 100))}%`;

    document.getElementById('prof-wallets-count').textContent = `${state.wallets.filter(w => w.active).length} Akun Aktif`;
    document.getElementById('prof-wallets-list').innerHTML = state.wallets.map(w => `
      <div class="wallet-row cursor-pointer flex items-center justify-between p-space-sm bg-surface-container-low rounded-lg" data-id="${escapeHTML(w.id)}">
        <div class="flex items-center gap-space-sm min-w-0">
          <div class="w-9 h-9 rounded-lg ${escapeHTML(w.style || 'bg-primary/10 text-primary')} flex items-center justify-center font-bold text-label-md shrink-0">${escapeHTML(w.code)}</div>
          <div class="flex flex-col min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="font-headline-sm text-body-md text-on-surface truncate">${escapeHTML(w.name)}</span>
              ${w.tag ? `<span class="px-1.5 py-0.2 rounded ${escapeHTML(w.tagStyle || 'bg-secondary-container text-on-secondary-container')} font-label-sm text-[10px]">${escapeHTML(w.tag)}</span>` : ''}
            </div>
            <span class="font-body-sm text-body-sm text-on-surface-variant truncate">${escapeHTML(w.desc)}</span>
          </div>
        </div>
        <span class="material-symbols-outlined ${w.active ? 'text-secondary' : 'text-outline-variant'} text-[20px]">${w.active ? 'check_circle' : 'radio_button_unchecked'}</span>
      </div>
    `).join('');

    document.getElementById('prof-daily-limit').textContent = formatIDR(state.preferences.dailyLimit);
    document.getElementById('btn-prof-reset-day').textContent = `Tiap Tgl ${state.preferences.resetDay}`;
    document.getElementById('prof-toggle-alert').checked = Boolean(state.preferences.alertUnder15);
    document.getElementById('prof-toggle-autosave').checked = Boolean(state.preferences.autoSaveRemainder);

    const secStatusEl = document.getElementById('prof-security-status');
    if (secStatusEl && state.security) {
      secStatusEl.textContent = state.security.biometricEnabled
        ? 'Aktif untuk login & transaksi'
        : 'PIN aktif • Biometrik dimatikan';
    }
  }

  function renderHelpTopics() {
    const { state, escapeHTML } = SaMa;
    const q = (document.getElementById('search-help-input').value || '').toLowerCase().trim();
    const topics = state.helpTopics || [];
    const filtered = topics.filter(h =>
      !q || h.title.toLowerCase().includes(q) || h.desc.toLowerCase().includes(q)
    );
    const listEl = document.getElementById('help-articles-list');
    if (!filtered.length) {
      listEl.innerHTML = `<p class="font-body-sm text-body-sm text-on-surface-variant text-center py-6">Tidak ada artikel bantuan cocok dengan pencarian.</p>`;
      return;
    }
    listEl.innerHTML = filtered.map(h => `
      <div class="p-3 rounded-xl bg-surface-container-low space-y-1">
        <p class="font-headline-sm text-label-md text-on-surface">${escapeHTML(h.title)}</p>
        <p class="font-body-sm text-body-sm text-on-surface-variant leading-snug">${escapeHTML(h.desc)}</p>
      </div>
    `).join('');
  }

  function initProfil() {
    // Edit Profile Modal
    document.getElementById('btn-edit-profile').addEventListener('click', () => {
      const p = SaMa.state.profile;
      document.getElementById('prof-input-name').value = p.name;
      document.getElementById('prof-input-campus').value = p.campus;
      document.getElementById('prof-input-nim').value = p.nim;
      document.getElementById('prof-input-major').value = p.major;
      document.getElementById('prof-input-sem').value = p.semester;
      SaMa.openModal('modal-edit-profile');
    });

    document.getElementById('form-edit-profile').addEventListener('submit', (e) => {
      e.preventDefault();
      SaMa.state.profile.name = document.getElementById('prof-input-name').value.trim();
      SaMa.state.profile.campus = document.getElementById('prof-input-campus').value.trim();
      SaMa.state.profile.nim = document.getElementById('prof-input-nim').value.trim();
      SaMa.state.profile.major = document.getElementById('prof-input-major').value.trim();
      SaMa.state.profile.semester = parseInt(document.getElementById('prof-input-sem').value, 10) || 5;
      SaMa.saveState();
      SaMa.closeModal('modal-edit-profile');
      SaMa.renderAll();
      SaMa.showToast('Profil diperbarui!');
    });

    // Daily Check-in Streak
    document.getElementById('btn-checkin-streak').addEventListener('click', () => {
      if (SaMa.state.reputation.checkedInToday) {
        SaMa.showToast('Kamu sudah check-in streak hari ini!');
        return;
      }
      SaMa.state.reputation.streakDays += 1;
      SaMa.state.reputation.disciplineScore = Math.min(100, SaMa.state.reputation.disciplineScore + 2);
      SaMa.state.reputation.checkedInToday = true;
      SaMa.saveState();
      SaMa.renderAll();
      SaMa.showToast(`Streak bertambah jadi ${SaMa.state.reputation.streakDays} Hari!`);
    });

    // Connected Wallets Toggle & Add
    document.getElementById('prof-wallets-list').addEventListener('click', (e) => {
      const row = e.target.closest('.wallet-row');
      if (!row) return;
      const w = SaMa.state.wallets.find(item => item.id === row.getAttribute('data-id'));
      if (w) {
        w.active = !w.active;
        SaMa.saveState();
        renderProfil();
      }
    });

    document.getElementById('btn-open-add-wallet').addEventListener('click', () => SaMa.openModal('modal-add-wallet'));
    document.getElementById('form-add-wallet').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('wallet-code').value.trim().toUpperCase();
      const name = document.getElementById('wallet-name').value.trim();
      const desc = document.getElementById('wallet-desc').value.trim();
      SaMa.state.wallets.push({
        id: 'w-' + Date.now(),
        code,
        style: 'bg-primary/10 text-primary',
        name,
        tag: 'Baru',
        tagStyle: 'bg-secondary-container text-on-secondary-container',
        desc,
        active: true
      });
      SaMa.saveState();
      e.target.reset();
      SaMa.closeModal('modal-add-wallet');
      renderProfil();
      SaMa.showToast(`${name} terhubung!`);
    });

    // Cycle Reset Day & Alert Toggle
    document.getElementById('btn-prof-reset-day').addEventListener('click', () => {
      const days = [1, 10, 25, 28];
      SaMa.state.preferences.resetDay = days[(days.indexOf(SaMa.state.preferences.resetDay) + 1) % days.length];
      SaMa.saveState();
      renderProfil();
      SaMa.showToast(`Reset bulanan: Tiap Tgl ${SaMa.state.preferences.resetDay}`);
    });

    document.getElementById('prof-toggle-alert').addEventListener('change', (e) => {
      SaMa.state.preferences.alertUnder15 = e.target.checked;
      SaMa.saveState();
      SaMa.views.beranda.render();
    });

    // Security PIN & Biometrics Modal
    document.getElementById('link-security').addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('check-biometric').checked = Boolean(SaMa.state.security.biometricEnabled);
      document.getElementById('input-security-pin').value = SaMa.state.security.pin || '123456';
      SaMa.openModal('modal-security');
    });

    document.getElementById('form-security-pin').addEventListener('submit', (e) => {
      e.preventDefault();
      const pinVal = document.getElementById('input-security-pin').value.trim();
      if (!/^\d{6}$/.test(pinVal)) return;
      SaMa.state.security.biometricEnabled = document.getElementById('check-biometric').checked;
      SaMa.state.security.pin = pinVal;
      SaMa.saveState();
      SaMa.closeModal('modal-security');
      renderProfil();
      SaMa.showToast('PIN & Biometrik berhasil disimpan!');
    });

    // Help Center & Forum Modal
    document.getElementById('link-help').addEventListener('click', (e) => {
      e.preventDefault();
      renderHelpTopics();
      SaMa.openModal('modal-help');
    });
    document.getElementById('search-help-input').addEventListener('input', renderHelpTopics);

    // Reset LocalStorage
    document.getElementById('btn-logout-reset').addEventListener('click', () => {
      if (confirm('Reset seluruh data aplikasi SaMa ke pengaturan awal?')) {
        SaMa.resetState();
        SaMa.renderAll();
        SaMa.switchScreen('beranda');
        SaMa.showToast('Data lokal dikembalikan ke awal');
      }
    });
  }

  SaMa.views.profil = {
    render: renderProfil,
    init: initProfil
  };
})(window);
