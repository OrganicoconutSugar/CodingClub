(function (window) {
  const SaMa = window.SaMa;

  function renderBeranda() {
    const { state, ui, formatIDR, escapeHTML } = SaMa;
    const { todayTxs, spent, limit, remaining, usedPct, remPct } = SaMa.getTodayMetrics();

    const dLabel = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    document.getElementById('beranda-date-pill').textContent = `Hari Ini, ${dLabel}`;
    document.getElementById('beranda-major-pill').textContent = state.profile.major;

    document.getElementById('beranda-daily-limit').textContent = formatIDR(limit);
    document.getElementById('beranda-today-spent').textContent = formatIDR(spent);

    const remEl = document.getElementById('beranda-today-rem');
    const pctEl = document.getElementById('beranda-rem-pct');
    const statusEl = document.getElementById('beranda-rem-status');

    if (remaining >= 0) {
      remEl.textContent = formatIDR(remaining);
      pctEl.textContent = `${remPct}%`;
      if (usedPct >= 80) {
        remEl.className = 'font-headline-lg text-headline-lg text-tertiary-container tracking-tight';
        pctEl.className = 'px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm';
        statusEl.className = 'font-body-sm text-body-sm text-tertiary-container';
        statusEl.textContent = 'Hati-hati menipis';
      } else {
        remEl.className = 'font-headline-lg text-headline-lg text-secondary tracking-tight';
        pctEl.className = 'px-1.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm';
        statusEl.className = 'font-body-sm text-body-sm text-secondary';
        statusEl.textContent = 'Saldo masih aman';
      }
    } else {
      remEl.textContent = '-' + formatIDR(remaining);
      remEl.className = 'font-headline-lg text-headline-lg text-error tracking-tight';
      pctEl.textContent = '0%';
      statusEl.textContent = 'Melebihi batas!';
    }

    document.getElementById('beranda-used-pct').textContent = `${usedPct}% Terpakai`;
    document.getElementById('beranda-progress-bar').style.width = `${Math.min(usedPct, 100)}%`;

    const alertBox = document.getElementById('beranda-alert-box');
    const alertIcon = document.getElementById('beranda-alert-icon');
    const alertTitle = document.getElementById('beranda-alert-title');
    const alertDesc = document.getElementById('beranda-alert-desc');

    if (usedPct >= 80 && state.preferences.alertUnder15) {
      alertBox.className = 'bg-error-container text-on-error-container rounded-xl p-3 flex items-start gap-2.5';
      alertIcon.className = 'material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5';
      alertIcon.textContent = 'warning';
      alertTitle.className = 'font-label-md text-label-md font-bold text-error';
      alertTitle.textContent = usedPct >= 100 ? 'Batas Harian Terlampaui!' : 'Perhatian! Batas Harian Kritis';
      alertDesc.textContent = `Kamu sudah memakai ${usedPct}% dari jatah kos & kampus hari ini. Sisakan setidaknya ${formatIDR(Math.max(0, remaining))} untuk ongkos atau makan malam ya!`;
    } else {
      alertBox.className = 'bg-secondary-container/70 text-on-secondary-container rounded-xl p-3 flex items-start gap-2.5';
      alertIcon.className = 'material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5';
      alertIcon.textContent = 'check_circle';
      alertTitle.className = 'font-label-md text-label-md font-bold text-secondary';
      alertTitle.textContent = 'Pengeluaran Terkendali!';
      alertDesc.textContent = `Pemakaian baru ${usedPct}% dari batas harian. Sisa ${formatIDR(Math.max(0, remaining))} masih aman untuk aktivitas kampus.`;
    }

    // Filter & Sort Today's List
    const q = (document.getElementById('beranda-search-input').value || '').toLowerCase().trim();
    let filtered = todayTxs.filter(t => {
      const matchChip = ui.berandaFilterChip === 'Semua' || t.category === ui.berandaFilterChip;
      const matchQ = !q || t.note.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
      return matchChip && matchQ;
    });

    filtered = [...filtered].sort((a, b) => {
      if (ui.berandaSort === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      if (ui.berandaSort === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (ui.berandaSort === 'highest') return b.amount - a.amount;
      return a.amount - b.amount;
    });

    document.getElementById('tx-count').textContent = `${filtered.length} Transaksi`;
    const listEl = document.getElementById('tx-list');
    if (!filtered.length) {
      listEl.innerHTML = `<p class="font-body-sm text-body-sm text-on-surface-variant text-center py-5 bg-surface-container-low rounded-xl">Tidak ada transaksi ditemukan.</p>`;
      return;
    }

    listEl.innerHTML = filtered.map(tx => {
      let bgClass = 'bg-secondary-container text-on-secondary-container';
      let catClass = 'text-secondary';
      if (tx.category === 'Print') {
        bgClass = 'bg-surface-container-highest text-primary';
        catClass = 'text-primary';
      } else if (tx.category === 'Kuota') {
        bgClass = 'bg-tertiary-fixed text-on-tertiary-fixed';
        catClass = 'text-tertiary-container';
      }
      return `
        <div class="tx-item flex items-center justify-between p-2.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container-low transition-colors">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-full ${bgClass} flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-[20px]">${escapeHTML(tx.icon || 'receipt')}</span>
            </div>
            <div class="min-w-0 flex flex-col">
              <p class="font-headline-sm text-headline-sm text-on-surface truncate">${escapeHTML(tx.note)}</p>
              <div class="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                <span>${escapeHTML(tx.timeStr)}</span>
                <span>•</span>
                <span class="${catClass} font-medium">${escapeHTML(tx.category)}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2 ml-2 shrink-0">
            <span class="font-headline-sm text-headline-sm text-on-surface font-bold">-${formatIDR(tx.amount)}</span>
            <button aria-label="Hapus Transaksi" class="del-tx-btn w-8 h-8 flex items-center justify-center rounded-lg text-outline-variant hover:text-error hover:bg-error-container transition-colors" data-id="${escapeHTML(tx.id)}" type="button">
              <span class="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderHistoryModal() {
    const { state, formatIDR, escapeHTML } = SaMa;
    const q = (document.getElementById('modal-history-search').value || '').toLowerCase().trim();
    const filtered = state.transactions.filter(t =>
      !q || t.note.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    );
    document.getElementById('modal-history-list').innerHTML = filtered.map(t => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
        <div class="min-w-0">
          <p class="font-label-md text-label-md text-on-surface truncate">${escapeHTML(t.note)}</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant">${escapeHTML(t.dateKey)} • ${escapeHTML(t.category)}</p>
        </div>
        <span class="font-mono-numeric text-mono-numeric font-bold text-on-surface ml-2">-${formatIDR(t.amount)}</span>
      </div>
    `).join('');
  }

  function triggerEditBudget() {
    document.getElementById('modal-budget-input').value = SaMa.state.preferences.dailyLimit;
    SaMa.openModal('modal-budget');
  }

  function initBeranda() {
    // Beranda Category Pills
    document.querySelectorAll('.cat-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.cat-pill').forEach(p => {
          p.classList.remove('bg-primary', 'text-on-primary', 'shadow-sm');
          p.classList.add('bg-surface-container', 'text-on-surface-variant');
        });
        pill.classList.remove('bg-surface-container', 'text-on-surface-variant');
        pill.classList.add('bg-primary', 'text-on-primary', 'shadow-sm');
        SaMa.ui.berandaCategory = pill.getAttribute('data-cat');
        SaMa.ui.berandaIcon = pill.getAttribute('data-icon');
      });
    });

    // Add Expense Submit
    document.getElementById('expense-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const amtInput = document.getElementById('amount-input');
      const noteInput = document.getElementById('note-input');
      const amt = parseInt(amtInput.value, 10);
      if (isNaN(amt) || amt <= 0) return;

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

      SaMa.state.transactions.unshift({
        id: 'tx-' + Date.now(),
        note: noteInput.value.trim() || `${SaMa.ui.berandaCategory} Kampus`,
        amount: amt,
        category: SaMa.ui.berandaCategory,
        icon: SaMa.ui.berandaIcon,
        day: dayNames[now.getDay()],
        timeStr,
        dateKey: SaMa.getTodayKey(),
        inWeek: true,
        inMonth: true,
        inSemester: true,
        createdAt: Date.now()
      });
      SaMa.saveState();
      amtInput.value = '';
      noteInput.value = '';
      SaMa.renderAll();
      SaMa.showToast(`Pengeluaran ${SaMa.formatIDR(amt)} dicatat!`);
    });

    // Delete Transaction
    document.getElementById('tx-list').addEventListener('click', (e) => {
      const btn = e.target.closest('.del-tx-btn');
      if (!btn) return;
      SaMa.state.transactions = SaMa.state.transactions.filter(t => t.id !== btn.getAttribute('data-id'));
      SaMa.saveState();
      SaMa.renderAll();
      SaMa.showToast('Transaksi dihapus');
    });

    // Search, Filter & Sort on Beranda
    const bSearch = document.getElementById('beranda-search-input');
    const bClear = document.getElementById('btn-clear-beranda-search');
    bSearch.addEventListener('input', () => {
      bClear.classList.toggle('hidden', bSearch.value.trim().length === 0);
      renderBeranda();
    });
    bClear.addEventListener('click', () => {
      bSearch.value = '';
      bClear.classList.add('hidden');
      renderBeranda();
    });

    document.querySelectorAll('.beranda-filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        SaMa.ui.berandaFilterChip = chip.getAttribute('data-filter');
        document.querySelectorAll('.beranda-filter-chip').forEach(c => {
          c.className = c === chip
            ? 'beranda-filter-chip px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-primary text-on-primary transition-colors'
            : 'beranda-filter-chip px-2.5 py-1 rounded-full font-label-sm text-label-sm bg-surface-container text-on-surface-variant hover:bg-surface-container-high transition-colors';
        });
        renderBeranda();
      });
    });

    document.getElementById('btn-sort-tx').addEventListener('click', () => {
      const order = ['newest', 'oldest', 'highest', 'lowest'];
      const labels = { newest: 'Terbaru', oldest: 'Terlama', highest: 'Terbesar', lowest: 'Terkecil' };
      SaMa.ui.berandaSort = order[(order.indexOf(SaMa.ui.berandaSort) + 1) % order.length];
      document.getElementById('beranda-sort-label').textContent = labels[SaMa.ui.berandaSort];
      renderBeranda();
    });

    // Edit Daily Limit Modal (from Beranda & Profil)
    document.getElementById('btn-edit-budget').addEventListener('click', triggerEditBudget);
    document.getElementById('btn-prof-edit-limit').addEventListener('click', triggerEditBudget);
    document.querySelectorAll('.preset-budget').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('modal-budget-input').value = btn.getAttribute('data-val');
      });
    });
    document.getElementById('save-modal-budget').addEventListener('click', () => {
      const val = parseInt(document.getElementById('modal-budget-input').value, 10);
      if (isNaN(val) || val < 5000) return;
      SaMa.state.preferences.dailyLimit = val;
      SaMa.saveState();
      SaMa.closeModal('modal-budget');
      SaMa.renderAll();
      SaMa.showToast(`Batas harian diubah ke ${SaMa.formatIDR(val)}`);
    });

    // History Modal
    document.getElementById('btn-beranda-history').addEventListener('click', () => {
      renderHistoryModal();
      SaMa.openModal('modal-history');
    });
    document.getElementById('btn-analisis-tune').addEventListener('click', () => {
      renderHistoryModal();
      SaMa.openModal('modal-history');
    });
    document.getElementById('modal-history-search').addEventListener('input', renderHistoryModal);
  }

  SaMa.views.beranda = {
    render: renderBeranda,
    init: initBeranda,
    renderHistoryModal
  };
})(window);
