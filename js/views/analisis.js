(function (window) {
  const SaMa = window.SaMa;

  function renderAnalisis() {
    const { state, ui, formatIDR } = SaMa;
    const txs = ui.analisisTimeframe === 'minggu'
      ? state.transactions.filter(t => t.inWeek)
      : ui.analisisTimeframe === 'semester'
        ? state.transactions.filter(t => t.inSemester)
        : state.transactions.filter(t => t.inMonth);

    const totalSpent = txs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const dailyLimit = Number(state.preferences.dailyLimit) || 50000;
    let cap = Number(state.preferences.monthlyCap) || 1500000;
    let days = 24;
    let label = 'Total Pengeluaran Bulan Ini';

    if (ui.analisisTimeframe === 'minggu') {
      cap = dailyLimit * 7;
      days = 7;
      label = 'Total Pengeluaran 7 Hari Terakhir';
    } else if (ui.analisisTimeframe === 'semester') {
      cap = Number(state.preferences.semesterCap) || 6000000;
      days = 90;
      label = 'Total Pengeluaran Semester Ganjil';
    }

    const avgDaily = Math.round((totalSpent / days) / 100) * 100;
    document.getElementById('analisis-period-label').textContent = label;
    document.getElementById('analisis-total-spent').textContent = formatIDR(totalSpent);
    document.getElementById('analisis-cap-text').textContent = `/ ${formatIDR(cap)}`;
    document.getElementById('analisis-daily-avg').innerHTML = `${formatIDR(avgDaily)}<span class="font-normal text-on-surface-variant text-[11px]">/hari</span>`;
    document.getElementById('analisis-daily-target').innerHTML = `${formatIDR(dailyLimit)}<span class="font-normal text-on-surface-variant text-[11px]">/hari</span>`;

    const cats = ['Makan', 'Kuota', 'Print', 'Transport'];
    const sums = { Makan: 0, Kuota: 0, Print: 0, Transport: 0 };
    txs.forEach(t => { if (sums[t.category] !== undefined) sums[t.category] += Number(t.amount || 0); });
    cats.forEach(c => {
      const pct = totalSpent > 0 ? Math.round((sums[c] / totalSpent) * 100) : 0;
      document.getElementById(`an-cat-amt-${c}`).textContent = formatIDR(sums[c]);
      document.getElementById(`an-cat-pct-${c}`).textContent = `(${pct}%)`;
      document.getElementById(`an-cat-bar-${c}`).style.width = `${pct}%`;
    });

    // SVG Weekly Bars
    const daysOrder = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const daySums = { Sen: 0, Sel: 0, Rab: 0, Kam: 0, Jum: 0, Sab: 0, Min: 0 };
    state.transactions.filter(t => t.inWeek).forEach(t => {
      if (daySums[t.day] !== undefined) daySums[t.day] += Number(t.amount || 0);
    });
    const maxVal = Math.max(...Object.values(daySums), 1);
    const sorted = [...daysOrder].sort((a, b) => daySums[b] - daySums[a]);
    const xPos = [14, 58, 102, 146, 190, 234, 278];
    document.getElementById('an-svg-bars').innerHTML = daysOrder.map((d, idx) => {
      const h = Math.max(8, Math.round((daySums[d] / maxVal) * 64));
      const y = 72 - h;
      const fill = d === sorted[0] ? 'fill-primary' : d === sorted[1] ? 'fill-tertiary-container' : 'fill-surface-tint opacity-55';
      return `
        <rect class="${fill}" height="${h}" rx="4" width="20" x="${xPos[idx]}" y="${y}"></rect>
        <text class="fill-on-surface-variant font-label-sm" font-size="10" text-anchor="middle" x="${xPos[idx] + 10}" y="84">${d}</text>
      `;
    }).join('');

    // Forecast
    const monthSpent = state.transactions.filter(t => t.inMonth).reduce((s, t) => s + Number(t.amount || 0), 0);
    const monthlyCap = Number(state.preferences.monthlyCap) || 1500000;
    const proj = Math.round((monthSpent / 24) * 31);
    const rem = monthlyCap - proj;
    const safeDaily = Math.max(0, Math.floor((Math.max(0, monthlyCap - monthSpent) / 7) / 1000) * 1000);
    document.getElementById('an-forecast-total').textContent = formatIDR(proj);
    document.getElementById('an-forecast-cap').textContent = formatIDR(monthlyCap);
    document.getElementById('an-forecast-rem').textContent = rem >= 0 ? `Tersisa ${formatIDR(rem)}` : `Defisit ${formatIDR(Math.abs(rem))}`;
    document.getElementById('an-forecast-safe').textContent = `Maks. ${formatIDR(safeDaily)} / hari`;
  }

  function exportLpjPdf() {
    const { state, formatIDR, escapeHTML } = SaMa;
    const monthTxs = state.transactions.filter(t => t.inMonth);
    const total = monthTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) { window.print(); return; }
    const rows = monthTxs.map((t, i) => `
      <tr>
        <td style="padding:6px;border:1px solid #cbd5e1;">${i + 1}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHTML(t.dateKey)}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHTML(t.category)}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;">${escapeHTML(t.note)}</td>
        <td style="padding:6px;border:1px solid #cbd5e1;text-align:right;">${formatIDR(t.amount)}</td>
      </tr>
    `).join('');
    win.document.write(`
      <!DOCTYPE html>
      <html lang="id"><head><title>Laporan LPJ SaMa - ${escapeHTML(state.profile.name)}</title>
      <style>body{font-family:Arial,sans-serif;padding:28px;color:#0b1c30}h1{color:#3525cd;font-size:20px}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px}th{background:#eff4ff;padding:6px;border:1px solid #cbd5e1;text-align:left}</style>
      </head><body>
      <h1>Laporan Pertanggungjawaban (LPJ) Keuangan Mahasiswa</h1>
      <p><strong>${escapeHTML(state.profile.name)}</strong> • NIM ${escapeHTML(state.profile.nim)} (${escapeHTML(state.profile.campus)} - ${escapeHTML(state.profile.major)})</p>
      <table><thead><tr><th>No</th><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th style="text-align:right">Nominal</th></tr></thead><tbody>${rows}</tbody></table>
      <p style="margin-top:14px"><strong>Total Pengeluaran:</strong> ${formatIDR(total)} | <strong>Total Tabungan:</strong> ${formatIDR(state.goals.reduce((s, g) => s + g.saved, 0))}</p>
      <script>window.onload=function(){window.print()}<\/script></body></html>
    `);
    win.document.close();
  }

  function initAnalisis() {
    // Analisis Timeframe Tabs
    document.querySelectorAll('.analisis-tf-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        SaMa.ui.analisisTimeframe = tab.getAttribute('data-tf');
        document.querySelectorAll('.analisis-tf-tab').forEach(t => {
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
          t.className = t === tab
            ? 'analisis-tf-tab h-8 px-3.5 rounded-full font-label-md text-label-md bg-primary text-on-primary shadow-sm flex items-center justify-center whitespace-nowrap active:scale-95 transition-transform'
            : 'analisis-tf-tab h-8 px-3.5 rounded-full font-label-md text-label-md bg-surface-container-lowest text-on-surface-variant shadow-sm flex items-center justify-center whitespace-nowrap active:scale-95 transition-transform hover:text-on-surface';
        });
        renderAnalisis();
      });
    });

    // Export LPJ PDF (shared across Analisis & Profil)
    document.querySelectorAll('.btn-export-lpj').forEach(btn => {
      btn.addEventListener('click', exportLpjPdf);
    });
  }

  SaMa.views.analisis = {
    render: renderAnalisis,
    init: initAnalisis,
    exportLpjPdf
  };
})(window);
