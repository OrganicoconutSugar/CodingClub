(function (window) {
  const SaMa = window.SaMa;

  function renderTabungan() {
    const { state, formatIDR, escapeHTML } = SaMa;
    const { remaining } = SaMa.getTodayMetrics();
    const totalSaved = state.goals.reduce((s, g) => s + Number(g.saved || 0), 0);
    const totalTarget = state.goals.reduce((s, g) => s + Number(g.target || 0), 0);
    const pct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

    document.getElementById('tab-month-gain').textContent = `+${formatIDR(state.monthGain)} bln ini`;
    document.getElementById('tab-total-saved').textContent = formatIDR(totalSaved);
    document.getElementById('tab-total-target').textContent = `/ ${formatIDR(totalTarget)}`;
    document.getElementById('tab-overall-pct').textContent = `${pct}%`;
    document.getElementById('tab-overall-bar').style.width = `${pct}%`;
    document.getElementById('tab-remaining-target').textContent = `Sisa ${formatIDR(Math.max(0, totalTarget - totalSaved))}`;

    const autoOn = Boolean(state.preferences.autoSaveRemainder);
    document.getElementById('tab-autosave-toggle').checked = autoOn;
    document.getElementById('tab-autosave-badge').textContent = autoOn ? 'Aktif' : 'Nonaktif';
    document.getElementById('btn-trigger-autosave-now').textContent = remaining > 0
      ? `+${formatIDR(remaining)} siap simpan`
      : '+Rp 7.500 / hari';

    // Goals Bento
    document.getElementById('tab-goals-subtitle').textContent = `${state.goals.length} tujuan aktif semester ini`;
    const container = document.getElementById('tab-goals-container');
    if (state.goals.length === 0) {
      container.innerHTML = `
        <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm text-center space-y-2">
          <p class="font-headline-sm text-headline-sm text-on-surface">Belum Ada Pos Impian</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant">Tekan tombol "+ Pos Impian" di atas untuk menambahkan tujuan tabungan pertamamu.</p>
        </div>
      `;
    } else {
      const first = state.goals[0];
      const firstPct = first.target > 0 ? Math.min(100, Math.round((first.saved / first.target) * 100)) : 0;
      const firstHTML = `
        <div class="goal-card cursor-pointer bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm relative overflow-hidden" data-id="${escapeHTML(first.id)}">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-space-sm">
              <div class="w-10 h-10 rounded-lg bg-primary-fixed flex items-center justify-center text-primary-container">
                <span class="material-symbols-outlined text-[22px]">${escapeHTML(first.icon || 'health_and_safety')}</span>
              </div>
              <div>
                <h4 class="font-headline-sm text-headline-sm text-on-surface">${escapeHTML(first.title)}</h4>
                <span class="font-body-sm text-body-sm text-on-surface-variant">${escapeHTML(first.subtitle || '')}</span>
              </div>
            </div>
            <span class="bg-primary-container/10 text-primary-container font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold">${first.monthsLeft} bln lagi</span>
          </div>
          <div class="mt-2 flex items-baseline justify-between">
            <div>
              <span class="font-headline-sm text-headline-sm text-on-surface">${formatIDR(first.saved)}</span>
              <span class="font-body-sm text-body-sm text-on-surface-variant">/ ${formatIDR(first.target)}</span>
            </div>
            <span class="font-mono-numeric text-mono-numeric text-primary-container font-bold">${firstPct}%</span>
          </div>
          <div class="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
            <div class="bg-primary-container h-full rounded-full" style="width: ${firstPct}%"></div>
          </div>
        </div>
      `;
      const rest = state.goals.slice(1);
      const restHTML = rest.length ? `<div class="grid grid-cols-2 gap-space-md">` + rest.map((g, idx) => {
        const p = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
        const isTert = idx % 2 === 1;
        return `
          <div class="goal-card cursor-pointer bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between" data-id="${escapeHTML(g.id)}">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <div class="w-8 h-8 rounded-lg ${isTert ? 'bg-tertiary-fixed/60 text-tertiary' : 'bg-secondary-fixed/50 text-secondary'} flex items-center justify-center">
                  <span class="material-symbols-outlined text-[18px]">${escapeHTML(g.icon || 'savings')}</span>
                </div>
                <span class="${isTert ? 'text-tertiary bg-tertiary-fixed/40' : 'text-secondary bg-secondary-container/30'} font-label-sm text-label-sm px-1.5 py-0.5 rounded">${g.monthsLeft} bln</span>
              </div>
              <span class="font-label-md text-label-md text-on-surface line-clamp-1">${escapeHTML(g.title)}</span>
              <div class="flex flex-col">
                <span class="font-mono-numeric text-mono-numeric text-on-surface font-bold">${formatIDR(g.saved)}</span>
                <span class="font-label-sm text-label-sm text-on-surface-variant">Target ${(g.target / 1000000).toFixed(1).replace('.0', '')} Jt</span>
              </div>
            </div>
            <div class="mt-3 flex flex-col gap-1">
              <div class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                <div class="${isTert ? 'bg-tertiary' : 'bg-secondary'} h-full rounded-full" style="width: ${p}%"></div>
              </div>
              <span class="font-label-sm text-label-sm text-right ${isTert ? 'text-tertiary' : 'text-secondary'} font-medium">${p}%</span>
            </div>
          </div>
        `;
      }).join('') + `</div>` : '';
      container.innerHTML = firstHTML + restHTML;
    }

    // Calculator
    const daily = Number(state.sliderDaily) || 18000;
    document.getElementById('savingSlider').value = daily;
    document.getElementById('dailyValueText').textContent = formatIDR(daily);
    document.getElementById('monthlyProjection').textContent = formatIDR(daily * 30);
    const laptop = state.goals[1] || state.goals[0];
    const remLaptop = laptop ? Math.max(0, laptop.target - laptop.saved) : 2000000;
    document.getElementById('laptopTimeProjection').textContent = remLaptop === 0
      ? 'Tercapai!'
      : '~' + (remLaptop / (daily * 30)).toFixed(1).replace('.', ',') + ' Bulan';

    // Recent Deposits
    document.getElementById('tab-recent-deposits').innerHTML = state.deposits.slice(0, 3).map(dep => `
      <div class="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
        <div class="flex items-center gap-space-sm">
          <div class="w-9 h-9 rounded-full ${escapeHTML(dep.badgeClass || 'bg-secondary-container/30 text-secondary')} flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[18px]">${escapeHTML(dep.icon || 'savings')}</span>
          </div>
          <div class="flex flex-col">
            <span class="font-body-md text-body-md font-semibold text-on-surface">${escapeHTML(dep.title)}</span>
            <span class="font-body-sm text-body-sm text-on-surface-variant">${escapeHTML(dep.meta)}</span>
          </div>
        </div>
        <div class="text-right">
          <span class="font-mono-numeric text-mono-numeric text-secondary font-bold">+${formatIDR(dep.amount)}</span>
          <span class="block font-label-sm text-label-sm text-on-surface-variant">${escapeHTML(dep.goalName)}</span>
        </div>
      </div>
    `).join('');
  }

  function openDeposit(goalId = null) {
    const { state, escapeHTML } = SaMa;
    if (state.goals.length === 0) {
      SaMa.showToast('Buat Pos Impian terlebih dahulu');
      SaMa.openModal('modal-new-goal');
      return;
    }
    const sel = document.getElementById('deposit-goal-select');
    sel.innerHTML = state.goals.map(g =>
      `<option value="${escapeHTML(g.id)}" ${g.id === goalId ? 'selected' : ''}>${escapeHTML(g.title)}</option>`
    ).join('');
    SaMa.openModal('modal-deposit');
  }

  function renderManageGoalsList() {
    const { state, formatIDR, escapeHTML } = SaMa;
    const q = (document.getElementById('search-goals-input').value || '').toLowerCase().trim();
    const filtered = state.goals.filter(g =>
      !q || g.title.toLowerCase().includes(q) || (g.subtitle || '').toLowerCase().includes(q)
    );
    const listEl = document.getElementById('manage-goals-list');
    if (!filtered.length) {
      listEl.innerHTML = `<p class="font-body-sm text-body-sm text-on-surface-variant text-center py-6">Tidak ada pos impian ditemukan.</p>`;
      return;
    }
    listEl.innerHTML = filtered.map(g => `
      <div class="p-3 rounded-xl bg-surface-container-low space-y-2">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-headline-sm text-headline-sm text-on-surface">${escapeHTML(g.title)}</p>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Terkumpul ${formatIDR(g.saved)} / ${formatIDR(g.target)}</p>
          </div>
          <button class="del-goal-btn text-outline-variant hover:text-error p-1" data-id="${escapeHTML(g.id)}" type="button">
            <span class="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>
        <div class="flex gap-2">
          <button class="setor-goal-btn flex-1 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm" data-id="${escapeHTML(g.id)}" type="button">+ Setor Dana</button>
          <button class="edit-goal-btn flex-1 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm" data-id="${escapeHTML(g.id)}" type="button">Ubah Target</button>
        </div>
      </div>
    `).join('');
  }

  function renderAllDepositsModal() {
    const { state, ui, formatIDR, escapeHTML } = SaMa;
    const q = (document.getElementById('search-deposits-input').value || '').toLowerCase().trim();
    const chipsEl = document.getElementById('deposit-goal-chips');
    const names = ['Semua', ...new Set(state.deposits.map(d => d.goalName))];

    chipsEl.innerHTML = names.map(name => `
      <button class="dep-chip px-2.5 py-1 rounded-full font-label-sm text-label-sm whitespace-nowrap ${
        ui.depositFilterGoal === name ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
      }" data-name="${escapeHTML(name)}" type="button">${escapeHTML(name)}</button>
    `).join('');

    const filtered = state.deposits.filter(d => {
      const matchChip = ui.depositFilterGoal === 'Semua' || d.goalName === ui.depositFilterGoal;
      const matchQ = !q || d.title.toLowerCase().includes(q) || d.goalName.toLowerCase().includes(q) || d.meta.toLowerCase().includes(q);
      return matchChip && matchQ;
    });

    document.getElementById('all-deposits-count').textContent = `${filtered.length} riwayat setoran`;
    const listEl = document.getElementById('all-deposits-list');
    if (!filtered.length) {
      listEl.innerHTML = `<p class="font-body-sm text-body-sm text-on-surface-variant text-center py-6">Tidak ada riwayat setoran ditemukan.</p>`;
      return;
    }
    listEl.innerHTML = filtered.map(dep => `
      <div class="flex items-center justify-between py-2.5">
        <div class="min-w-0">
          <p class="font-body-md text-body-md font-semibold text-on-surface truncate">${escapeHTML(dep.title)}</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant">${escapeHTML(dep.meta)} • ${escapeHTML(dep.goalName)}</p>
        </div>
        <span class="font-mono-numeric text-mono-numeric text-secondary font-bold shrink-0 ml-2">+${formatIDR(dep.amount)}</span>
      </div>
    `).join('');
  }

  function initTabungan() {
    document.getElementById('btn-open-new-goal').addEventListener('click', () => SaMa.openModal('modal-new-goal'));
    document.getElementById('form-new-goal').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('new-goal-title').value.trim();
      const subtitle = document.getElementById('new-goal-sub').value.trim() || 'Target tabungan mahasiswa';
      const target = parseInt(document.getElementById('new-goal-target').value, 10);
      const monthsLeft = parseInt(document.getElementById('new-goal-months').value, 10) || 3;
      if (!title || isNaN(target) || target < 1000) return;

      SaMa.state.goals.push({
        id: 'goal-' + Date.now(),
        title,
        shortName: title.slice(0, 16),
        subtitle,
        saved: 0,
        target,
        monthsLeft,
        icon: 'savings',
        theme: 'secondary'
      });
      SaMa.saveState();
      e.target.reset();
      SaMa.closeModal('modal-new-goal');
      SaMa.renderAll();
      SaMa.showToast(`Pos Impian "${title}" ditambahkan!`);
    });

    document.getElementById('btn-open-deposit').addEventListener('click', () => openDeposit());
    document.getElementById('tab-goals-container').addEventListener('click', (e) => {
      const card = e.target.closest('.goal-card');
      if (card) openDeposit(card.getAttribute('data-id'));
    });

    document.getElementById('form-deposit').addEventListener('submit', (e) => {
      e.preventDefault();
      const goalId = document.getElementById('deposit-goal-select').value;
      const amt = parseInt(document.getElementById('deposit-amount-input').value, 10);
      const note = document.getElementById('deposit-note-input').value.trim() || 'Setoran Tabungan Manual';
      const goal = SaMa.state.goals.find(g => g.id === goalId);
      if (!goal || isNaN(amt) || amt < 500) return;

      goal.saved += amt;
      SaMa.state.monthGain += amt;
      SaMa.state.deposits.unshift({
        id: 'dep-' + Date.now(),
        title: note,
        meta: 'Hari Ini • Baru saja',
        amount: amt,
        goalId: goal.id,
        goalName: goal.shortName || goal.title,
        icon: 'account_balance_wallet',
        badgeClass: 'bg-primary-fixed text-primary'
      });
      SaMa.saveState();
      e.target.reset();
      SaMa.closeModal('modal-deposit');
      SaMa.renderAll();
      SaMa.showToast(`Setoran ${SaMa.formatIDR(amt)} berhasil!`);
    });

    // Auto-Save Toggle & Instant Remainder Transfer
    function syncAutoSave(val) {
      SaMa.state.preferences.autoSaveRemainder = val;
      SaMa.saveState();
      SaMa.renderAll();
    }
    document.getElementById('tab-autosave-toggle').addEventListener('change', (e) => syncAutoSave(e.target.checked));
    document.getElementById('prof-toggle-autosave').addEventListener('change', (e) => syncAutoSave(e.target.checked));

    document.getElementById('btn-trigger-autosave-now').addEventListener('click', () => {
      const { remaining } = SaMa.getTodayMetrics();
      const amountToSave = remaining > 0 ? remaining : 7500;
      const firstGoal = SaMa.state.goals[0];
      if (!firstGoal) return;
      firstGoal.saved += amountToSave;
      SaMa.state.monthGain += amountToSave;
      SaMa.state.deposits.unshift({
        id: 'dep-' + Date.now(),
        title: 'Auto-debet Sisa Harian',
        meta: 'Hari Ini • 23:00 WIB',
        amount: amountToSave,
        goalId: firstGoal.id,
        goalName: firstGoal.shortName || firstGoal.title,
        icon: 'auto_mode',
        badgeClass: 'bg-secondary-container/30 text-secondary'
      });
      SaMa.saveState();
      SaMa.renderAll();
      SaMa.showToast(`${SaMa.formatIDR(amountToSave)} dipindahkan ke ${firstGoal.shortName}!`);
    });

    document.getElementById('savingSlider').addEventListener('input', (e) => {
      SaMa.state.sliderDaily = parseInt(e.target.value, 10);
      SaMa.saveState();
      renderTabungan();
    });

    // Manage Goals Modal
    document.getElementById('btn-manage-goals').addEventListener('click', () => {
      renderManageGoalsList();
      SaMa.openModal('modal-manage-goals');
    });
    document.getElementById('search-goals-input').addEventListener('input', renderManageGoalsList);
    document.getElementById('manage-goals-list').addEventListener('click', (e) => {
      const del = e.target.closest('.del-goal-btn');
      if (del) {
        SaMa.state.goals = SaMa.state.goals.filter(g => g.id !== del.getAttribute('data-id'));
        SaMa.saveState();
        SaMa.renderAll();
        renderManageGoalsList();
        SaMa.showToast('Pos impian dihapus');
        return;
      }
      const setor = e.target.closest('.setor-goal-btn');
      if (setor) {
        SaMa.closeModal('modal-manage-goals');
        openDeposit(setor.getAttribute('data-id'));
        return;
      }
      const edit = e.target.closest('.edit-goal-btn');
      if (edit) {
        const goal = SaMa.state.goals.find(g => g.id === edit.getAttribute('data-id'));
        if (!goal) return;
        const next = prompt(`Masukkan target dana baru untuk ${goal.title} (Rp):`, goal.target);
        if (next && !isNaN(next) && Number(next) >= 1000) {
          goal.target = Number(next);
          SaMa.saveState();
          SaMa.renderAll();
          renderManageGoalsList();
          SaMa.showToast('Target pos impian diperbarui!');
        }
      }
    });

    // All Deposits Modal
    document.getElementById('btn-all-deposits').addEventListener('click', () => {
      SaMa.ui.depositFilterGoal = 'Semua';
      renderAllDepositsModal();
      SaMa.openModal('modal-all-deposits');
    });
    document.getElementById('search-deposits-input').addEventListener('input', renderAllDepositsModal);
    document.getElementById('deposit-goal-chips').addEventListener('click', (e) => {
      const chip = e.target.closest('.dep-chip');
      if (chip) {
        SaMa.ui.depositFilterGoal = chip.getAttribute('data-name');
        renderAllDepositsModal();
      }
    });
  }

  SaMa.views.tabungan = {
    render: renderTabungan,
    init: initTabungan,
    openDeposit
  };
})(window);
