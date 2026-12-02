(function (window) {
  const STORAGE_KEY = 'sama_sakumahasiswa_full_app_v1';

  function formatIDR(val) {
    const abs = Math.abs(Math.round(Number(val) || 0));
    return 'Rp ' + new Intl.NumberFormat('id-ID').format(abs);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // Unified State across Beranda, Analisis, Tabungan & Profil
  function getDefaultState() {
    const today = getTodayKey();
    return {
      profile: {
        name: 'Nadia Sarah',
        campus: 'ITB',
        major: 'Teknik Informatika',
        semester: 5,
        nim: '13521045',
        scholarship: 'KIP-K Aktif'
      },
      preferences: {
        dailyLimit: 50000,
        monthlyCap: 1500000,
        semesterCap: 6000000,
        resetDay: 25,
        alertUnder15: true,
        autoSaveRemainder: true
      },
      reputation: {
        disciplineScore: 92,
        streakDays: 18,
        checkedInToday: false
      },
      // Transactions shared between Beranda (today) and Analisis (month/week/semester)
      transactions: [
        // Today's 3 items (Total = Rp 42.500 -> Remaining from Rp 50.000 = Rp 7.500)
        { id: 'tx-1', note: 'Makan Siang Kantin Teknik', amount: 22000, category: 'Makan', icon: 'restaurant', day: 'Jum', timeStr: '12:45 WIB', dateKey: today, inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 3600000 },
        { id: 'tx-2', note: 'Fotokopi Makalah & Jilid', amount: 8500, category: 'Print', icon: 'print', day: 'Jum', timeStr: '10:15 WIB', dateKey: today, inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 7200000 },
        { id: 'tx-3', note: 'Paket Data Harian 2GB', amount: 12000, category: 'Kuota', icon: 'wifi', day: 'Jum', timeStr: '08:30 WIB', dateKey: today, inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 10800000 },

        // Earlier this week & month to match Analisis totals
        { id: 'tx-4', note: 'Makan & Kopi Kantin', amount: 24000, category: 'Makan', icon: 'restaurant', day: 'Sen', timeStr: '13:00 WIB', dateKey: '2026-10-20', inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 4 },
        { id: 'tx-5', note: 'Kuota Belajar Mingguan', amount: 20000, category: 'Kuota', icon: 'wifi', day: 'Sel', timeStr: '09:00 WIB', dateKey: '2026-10-21', inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 3 },
        { id: 'tx-6', note: 'Makan Malam Kos', amount: 28000, category: 'Makan', icon: 'restaurant', day: 'Rab', timeStr: '19:15 WIB', dateKey: '2026-10-22', inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 2 },
        { id: 'tx-7', note: 'Print Modul Praktikum Lab', amount: 68000, category: 'Print', icon: 'print', day: 'Kam', timeStr: '14:20 WIB', dateKey: '2026-10-23', inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 1 },
        { id: 'tx-8', note: 'Nugas Akhir Pekan Kafe', amount: 58000, category: 'Makan', icon: 'restaurant', day: 'Sab', timeStr: '16:00 WIB', dateKey: '2026-10-18', inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 6 },
        { id: 'tx-9', note: 'Makan Minggu & Galon', amount: 42000, category: 'Makan', icon: 'restaurant', day: 'Min', timeStr: '12:00 WIB', dateKey: '2026-10-19', inWeek: true, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 5 },

        // Earlier Oktober items
        { id: 'tx-10', note: 'Katering Makan Minggu 1-2', amount: 266000, category: 'Makan', icon: 'restaurant', day: 'Rab', timeStr: '12:00 WIB', dateKey: '2026-10-10', inWeek: false, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 14 },
        { id: 'tx-11', note: 'Patungan Wi-Fi Kos Bulanan', amount: 153000, category: 'Kuota', icon: 'wifi', day: 'Sen', timeStr: '10:00 WIB', dateKey: '2026-10-05', inWeek: false, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 19 },
        { id: 'tx-12', note: 'Cetak Diktat Kuliah', amount: 43500, category: 'Print', icon: 'print', day: 'Kam', timeStr: '11:00 WIB', dateKey: '2026-10-08', inWeek: false, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 16 },
        { id: 'tx-13', note: 'Bensin Motor & Ojol Kampus', amount: 100000, category: 'Transport', icon: 'two_wheeler', day: 'Jum', timeStr: '08:00 WIB', dateKey: '2026-10-12', inWeek: false, inMonth: true, inSemester: true, createdAt: Date.now() - 86400000 * 12 }
      ],
      // Savings Goals & Deposits
      sliderDaily: 18000,
      monthGain: 12500,
      goals: [
        { id: 'goal-1', title: 'Dana Darurat Semester', shortName: 'Dana Darurat', subtitle: 'Kebutuhan mendesak & fotokopi', saved: 1050000, target: 1500000, monthsLeft: 2, icon: 'health_and_safety', theme: 'primary' },
        { id: 'goal-2', title: 'Laptop Skripsi', shortName: 'Laptop Skripsi', subtitle: 'Upgrade perangkat kuliah', saved: 500000, target: 2500000, monthsLeft: 5, icon: 'laptop_mac', theme: 'secondary' },
        { id: 'goal-3', title: 'Wisuda & Jas', shortName: 'Wisuda & Jas', subtitle: 'Persiapan kelulusan', saved: 300000, target: 1000000, monthsLeft: 4, icon: 'school', theme: 'tertiary' }
      ],
      deposits: [
        { id: 'dep-1', title: 'Auto-debet Sisa Harian', meta: 'Kemarin • 23:00 WIB', amount: 7500, goalId: 'goal-1', goalName: 'Dana Darurat', icon: 'auto_mode', badgeClass: 'bg-secondary-container/30 text-secondary' },
        { id: 'dep-2', title: 'Hadiah Juara Esai Kampus', meta: '12 Mei • Transfer Bank', amount: 200000, goalId: 'goal-2', goalName: 'Laptop Skripsi', icon: 'trophy', badgeClass: 'bg-primary-fixed text-primary' },
        { id: 'dep-3', title: 'Sisa Kiriman Bulanan', meta: '1 Mei • Tabungan Manual', amount: 100000, goalId: 'goal-3', goalName: 'Wisuda & Jas', icon: 'account_balance_wallet', badgeClass: 'bg-surface-container text-on-surface-variant' }
      ],
      // Connected Wallets
      wallets: [
        { id: 'w-1', code: 'BCA', style: 'bg-primary/10 text-primary', name: 'Bank BCA (Utama)', tag: 'Auto-Sync', tagStyle: 'bg-secondary-container text-on-secondary-container', desc: 'Uang saku bulanan ortu • •••• 4912', active: true },
        { id: 'w-2', code: 'MDR', style: 'bg-tertiary-fixed-dim text-on-tertiary-fixed-variant', name: 'Mandiri KIP-Kuliah', tag: 'Beasiswa', tagStyle: 'bg-primary-fixed text-primary', desc: 'Rekening dana bantuan • •••• 8820', active: true },
        { id: 'w-3', code: 'GPY', style: 'bg-secondary-container text-on-secondary-container', name: 'GoPay / QRIS Kampus', tag: '', tagStyle: '', desc: 'Pos jajan kantin & fotokopi', active: true }
      ],
      // Security & Help defaults
      security: {
        biometricEnabled: true,
        pin: '123456'
      },
      helpTopics: [
        { id: 'h-1', title: 'Cara mengaktifkan Auto-Tabung Sisa Harian', desc: 'Aktifkan toggle Auto-Tabung di Preferensi Keuangan agar sisa plafon harian otomatis masuk ke pos Dana Darurat pukul 23:00 WIB.' },
        { id: 'h-2', title: 'Tips hemat makan anak kos di bawah Rp 35.000/hari', desc: 'Kombinasikan sarapan roti/oat di kos, bawa tumbler air minum ke kampus, dan manfaatkan paket hemat kantin jurusan.' },
        { id: 'h-3', title: 'Format LPJ Keuangan untuk Beasiswa & Orang Tua', desc: 'Gunakan tombol Unduh PDF Bulan Ini pada kartu Fitur Akademik untuk menghasilkan laporan resmi lengkap dengan identitas NIM.' },
        { id: 'h-4', title: 'Bagaimana Skor Disiplin SaMa dihitung?', desc: 'Skor dihitung dari konsistensi pencatatan harian (streak), kepatuhan terhadap batas harian, dan rasio tabungan bulanan.' }
      ]
    };
  }

  function saveState(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.error('LocalStorage error:', e);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const def = getDefaultState();
        saveState(def);
        return def;
      }
      const parsed = JSON.parse(raw);
      const def = getDefaultState();
      if (!parsed.security) parsed.security = def.security;
      if (!parsed.helpTopics) parsed.helpTopics = def.helpTopics;
      return parsed;
    } catch (e) {
      return getDefaultState();
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('toast-banner');
    document.getElementById('toast-text').textContent = msg;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, 2300);
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (m) {
      m.classList.remove('hidden');
      m.classList.add('flex');
    }
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
    }
  }

  const SaMa = {
    STORAGE_KEY,
    state: loadState(),
    ui: {
      activeScreen: 'beranda',
      berandaCategory: 'Makan',
      berandaIcon: 'restaurant',
      berandaFilterChip: 'Semua',
      berandaSort: 'newest',
      analisisTimeframe: 'bulan',
      depositFilterGoal: 'Semua'
    },
    formatIDR,
    escapeHTML,
    getTodayKey,
    getDefaultState,
    loadState,
    saveState(next) {
      this.state = next || this.state;
      saveState(this.state);
    },
    resetState() {
      localStorage.removeItem(STORAGE_KEY);
      this.state = loadState();
    },
    getTodayTxs() {
      const today = getTodayKey();
      return this.state.transactions.filter(t => t.dateKey === today);
    },
    getTodayMetrics() {
      const todayTxs = this.getTodayTxs();
      const spent = todayTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
      const limit = Number(this.state.preferences.dailyLimit) || 50000;
      const remaining = limit - spent;
      const usedPct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      const remPct = limit > 0 ? Math.max(0, Math.round((remaining / limit) * 100)) : 0;
      return { todayTxs, spent, limit, remaining, usedPct, remPct };
    },
    showToast,
    openModal,
    closeModal,
    views: {},
    renderAll() {}
  };

  window.SaMa = SaMa;
})(window);
