    let charts = { trend: null, pay: null };

    const rp = (n) => 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
    function applyAccountingRp(root) {
      if (!root) return;
      const re = /^(-?)\s*Rp\s+([\d.,]+)$/;
      root.querySelectorAll('td').forEach(td => {
        if (td.querySelector('.rp-acct')) return;
        if (td.querySelector('input, button, select, textarea, svg, img')) return;
        const text = (td.textContent || '').replace(/\u00a0/g, ' ').trim();
        const m = text.match(re);
        if (!m) return;
        // Skip centered single-value headers/notes if colspan spans multiple text cols
        if (td.children.length === 1 && td.children[0].tagName === 'SPAN') {
          const sp = td.children[0];
          sp.innerHTML = `<span class="rp-acct"><span class="rp-sym">${m[1]}Rp</span><span class="rp-val">${m[2]}</span></span>`;
          sp.style.display = 'block';
          sp.style.width = '100%';
        } else if (td.children.length === 0) {
          td.innerHTML = `<div class="rp-acct"><span class="rp-sym">${m[1]}Rp</span><span class="rp-val">${m[2]}</span></div>`;
        }
      });
    }
    const qf = (n) => {
      const v = Number(n) || 0;
      return Number.isInteger(v) ? v.toLocaleString('id-ID') : v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    };
    const uid = (p) => p + '_' + Math.random().toString(36).slice(2, 7) + Date.now().toString(36).slice(-3);
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const todayISO = () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const fmtDate = (iso) => {
      const s = String(iso || '').trim();
      const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
      return m ? `${m[3]}-${m[2]}-${m[1].slice(-2)}` : s;
    };
    function formatNoNota(seq, tanggalISO) {
      const parts = String(tanggalISO || todayISO()).split('-');
      const yy = (parts[0] || '26').slice(-2);
      const mm = parts[1] || '01';
      const dd = parts[2] || '01';
      return `${String(seq).padStart(3, '0')}-${dd}${mm}${yy}`;
    }
    function getNextNotaSeqForMonth(tanggalISO) {
      const ym = String(tanggalISO || todayISO()).slice(0, 7);
      let maxSeq = 0;
      (state.sales || []).forEach(s => {
        if (String(s.tanggal || '').slice(0, 7) === ym) {
          const m = String(s.noNota || '').match(/^(\d+)[-./]/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (!isNaN(n) && n > maxSeq) maxSeq = n;
          } else {
            maxSeq += 1;
          }
        }
      });
      return maxSeq + 1;
    }
    function migrateLegacyNoNota(st) {
      if (!st || !Array.isArray(st.sales)) return;
      const reEs = /^ES-(\d{4})(\d{2})(\d{2})-(\d{3})$/;
      const reSlash = /^(\d{3})\.(\d{2})\/(\d{2})\/(\d{2})$/;
      st.sales.forEach(s => {
        let newNo = null;
        const m1 = String(s.noNota || '').match(reEs);
        const m2 = String(s.noNota || '').match(reSlash);
        if (m1) newNo = `${m1[4]}-${m1[3]}${m1[2]}${m1[1].slice(-2)}`;
        else if (m2) newNo = `${m2[1]}-${m2[2]}${m2[3]}${m2[4]}`;
        if (newNo) {
          if (Array.isArray(st.cashbook)) {
            st.cashbook.forEach(k => {
              if (k.keterangan && k.keterangan.includes(`(${s.noNota})`)) {
                k.keterangan = k.keterangan.replace(`(${s.noNota})`, `(${newNo})`);
              }
            });
          }
          s.noNota = newNo;
        }
      });
    }

    function getSeedState() {
      const d = JSON.parse(JSON.stringify(REAL_DEC_DATA));
      const customers = [
        { id: 'C1', nama: 'BUNDA', kategori: 'Agen', defaultPrice: 15000 },
        { id: 'C2', nama: 'MARINDO', kategori: 'Internal', defaultPrice: 15000 },
        { id: 'C3', nama: 'MARINDO I', kategori: 'Internal', defaultPrice: 15000 },
        { id: 'C4', nama: 'BOLA BALE', kategori: 'Langganan', defaultPrice: 15000 },
        { id: 'C5', nama: 'GARASI AMIS', kategori: 'Langganan', defaultPrice: 15000 },
        { id: 'C6', nama: 'HAERUDDIN MAJENE', kategori: 'Potong Nota', defaultPrice: 15000 },
        { id: 'C7', nama: 'SULY MAJENE', kategori: 'Potong Nota', defaultPrice: 15000 },
        { id: 'C8', nama: 'KAYYUM MAJENE', kategori: 'Potong Nota', defaultPrice: 17000 },
        { id: 'C9', nama: 'RUDI MAJENE', kategori: 'Potong Nota', defaultPrice: 17000 },
        { id: 'C10', nama: 'PAK AJI', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C11', nama: 'OJK', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C12', nama: 'OM', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C13', nama: 'DKK', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C14', nama: 'JBN', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C15', nama: 'NZR', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C16', nama: 'ILHAM', kategori: 'Umum', defaultPrice: 15000 },
        { id: 'C17', nama: 'ANEKA', kategori: 'Umum', defaultPrice: 17000 },
        { id: 'C18', nama: 'AZIS', kategori: 'Umum', defaultPrice: 17000 }
      ];
      return {
        settings: {
          namaPabrik: 'Pabrik Es Balok Marindo Citra Bahari',
          alamat: 'Kawasan Dermaga & Perikanan, Maros, Sulawesi Selatan',
          telepon: '0811-4400-8899',
          tirToBalok: TIR_TO_BALOK
        },
        role: 'owner',
        activeView: 'dashboard',
        subTabs: { penjualan: 'baru', kas: 'cash', karyawan: 'gaji', master: 'barang' },
        filters: { salesSearch: '', salesKet: 'ALL', salesDate: '', salesMonth: '', salesFrom: '', salesTo: '', salesView: 'rekap', stokMonth: '', stokFilter: 'ALL', dashMonth: '', kasMonth: '', kasbonMonth: '', piutangSearch: '' },
        products: [
          { id: 'P1', nama: 'ES BALOK GILING (15.000)', harga: 15000, tipe: 'GILING' },
          { id: 'P2', nama: 'ES BALOK GILING (17.000)', harga: 17000, tipe: 'GILING' },
          { id: 'P3', nama: 'ES BALOK GILING (20.000)', harga: 20000, tipe: 'GILING' },
          { id: 'P4', nama: 'ES BALOK ANTAR (22.000)', harga: 22000, tipe: 'ANTAR' },
          { id: 'P5', nama: 'ES BALOK ANTAR (23.000)', harga: 23000, tipe: 'ANTAR' },
          { id: 'P6', nama: 'ES BALOK ANTAR (25.000)', harga: 25000, tipe: 'ANTAR' },
          { id: 'P7', nama: 'ES BALOK GILING (8.000)', harga: 8000, tipe: 'GILING' },
          { id: 'P8', nama: 'ES BALOK GILING (5.000)', harga: 5000, tipe: 'GILING' }
        ],
        customers,
        banks: [
          { id: 'B1', nama: 'BANK NEGARA INDONESIA (BNI)', noRek: '8886118187', atasNama: 'KOPERASI PRODUSEN MARINDO CITRA BAHARI', saldoAwal: 116867169 }
        ],
        bniDecSaldoMigrated: true,
        categories: [
          'Gaji & Upah Harian',
          'Maintenance & Suku Cadang',
          'Kasbon Karyawan',
          'Listrik / PLN & Daya',
          'Bahan Baku & Garam Brine',
          'Operasional & Distribusi',
          'Pelunasan Piutang',
          'Penjualan Es (Cash)',
          'Penjualan Es (TF)',
          'Lain-lain'
        ],
        stokAwal: d.stokAwal,
        saldoAwalCash: d.saldoAwalCash,
        productions: d.productions,
        sales: d.sales,
        cashbook: d.cashbook,
        kasbon: d.kasbon,
        closings: [],
        auditLogs: [
          { id: 'AU1', waktu: '2026-12-23 19:57 WITA', user: 'Owner', aksi: 'Import Excel', modul: 'Sistem', detail: '112 transaksi penjualan, 22 hari pembongkaran (377 TIR), 34 mutasi kas & 3 kasbon Desember 2026 berhasil dimuat.' }
        ]
      };
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && p.sales && p.productions && p.cashbook) {
            if (Array.isArray(p.banks) && p.banks[0] && p.banks[0].id === 'B1' && !p.bniDecSaldoMigrated) {
              if (Number(p.banks[0].saldoAwal || 0) === 0) {
                p.banks[0].saldoAwal = 116867169;
              }
              p.bniDecSaldoMigrated = true;
            }
            if (!p.bniDecMutasiMigrated) {
              const BNI_DEC_OFFICIAL = [{"id":"BNI2612_01","tanggal":"2026-12-01","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Pelunasan Piutang","nominal":425000,"keterangan":"TF masuk BRI 208501000636562 (Ref 932018)"},{"id":"BNI2612_02","tanggal":"2026-12-04","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":2460000,"keterangan":"TF masuk BRI 496701040807537 (Ref 935808)"},{"id":"BNI2612_03","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1500000,"keterangan":"TF masuk BRI 496701040807537 (Ref 915155)"},{"id":"BNI2612_04","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":2500000,"keterangan":"GAJI - ABDUL MADJID (2019602321)"},{"id":"BNI2612_05","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":3049813,"keterangan":"GAJI - HAMZAH (2014454637)"},{"id":"BNI2612_06","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":2949813,"keterangan":"GAJI - ABD HAMID (2014258349)"},{"id":"BNI2612_07","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":1749813,"keterangan":"GAJI - MUH IHSAN (1229502517)"},{"id":"BNI2612_08","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":1000000,"keterangan":"GAJI - MULIADI (2013690370)"},{"id":"BNI2612_09","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":1000000,"keterangan":"GAJI - YUSNAN RIADI (2013269667)"},{"id":"BNI2612_10","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":1000000,"keterangan":"GAJI - BADNI (2013671506)"},{"id":"BNI2612_11","tanggal":"2026-12-05","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":2449813,"keterangan":"GAJI - MUH. FAIZAL HAMID (2014252982)"},{"id":"BNI2612_12","tanggal":"2026-12-08","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1845000,"keterangan":"TF masuk BRI 496701040807537 (Ref 969293)"},{"id":"BNI2612_13","tanggal":"2026-12-09","akun":"bank","bankId":"B1","tipe":"pindah_masuk","kategori":"Pindah Buku / Setor Bank","nominal":5000000,"keterangan":"SETOR KE BNI dari H HERMAN R (Ref 928110)"},{"id":"BNI2612_14","tanggal":"2026-12-10","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1845000,"keterangan":"TF masuk BRI 496701040807537 (Ref 923461)"},{"id":"BNI2612_15","tanggal":"2026-12-12","akun":"bank","bankId":"B1","tipe":"keluar","kategori":"Operasional \u0026 Distribusi","nominal":16470000,"keterangan":"ONGKOS MELAUT MCB 01 (913464138)"},{"id":"BNI2612_16","tanggal":"2026-12-14","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1845000,"keterangan":"TF masuk BRI 496701040807537 (Ref 964300)"},{"id":"BNI2612_17","tanggal":"2026-12-15","akun":"bank","bankId":"B1","tipe":"pindah_masuk","kategori":"Pindah Buku / Setor Bank","nominal":500000,"keterangan":"SETOR KE BNI dari RAIHAN FATURAHMAN SAMPARA (Ref 980721)"},{"id":"BNI2612_18","tanggal":"2026-12-16","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1845000,"keterangan":"TF masuk BRI 496701040807537 (Ref 926283)"},{"id":"BNI2612_19","tanggal":"2026-12-17","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":2460000,"keterangan":"TF masuk BRI 496701040807537 (Ref 908273)"},{"id":"BNI2612_20","tanggal":"2026-12-19","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1950000,"keterangan":"TF masuk BRI 496701040807537 (Ref 948049)"},{"id":"BNI2612_21","tanggal":"2026-12-20","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1345000,"keterangan":"TF masuk BRI 496701040807537 (Ref 970941)"},{"id":"BNI2612_22","tanggal":"2026-12-26","akun":"bank","bankId":"B1","tipe":"pindah_masuk","kategori":"Pindah Buku / Setor Bank","nominal":22552000,"keterangan":"SETOR KE BNI GAJI HARIAN (MUHAMMAD SYACHRUL RAMADHAN)"},{"id":"BNI2612_23","tanggal":"2026-12-29","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":2460000,"keterangan":"TF masuk BRI 496701040807537 (Ref 905528)"},{"id":"BNI2612_24","tanggal":"2026-12-30","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":2460000,"keterangan":"TF masuk BRI 496701040807537 (Ref 916165)"},{"id":"BNI2612_25","tanggal":"2026-12-31","akun":"bank","bankId":"B1","tipe":"masuk","kategori":"Penjualan Es (TF)","nominal":1845000,"keterangan":"TF masuk BRI 6013013295095512 (Ref 961337)"}];
              const nonDecBank = Array.isArray(p.cashbook) ? p.cashbook.filter(k => !(k.akun === 'bank' && String(k.tanggal || '').startsWith('2026-12'))) : [];
              p.cashbook = [...nonDecBank, ...BNI_DEC_OFFICIAL];
              p.bniDecMutasiMigrated = true;
            }
            if (!p.cashDecMutasiMigrated) {
              const CASH_DEC_OFFICIAL = [{"id":"CASH2612_01","tanggal":"2026-12-01","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_02","tanggal":"2026-12-03","akun":"cash","bankId":"","tipe":"masuk","kategori":"Pelunasan Piutang","nominal":2460000,"keterangan":"PIUTANG BUNDA BULAN LALU 164 BALOK"},{"id":"CASH2612_03","tanggal":"2026-12-03","akun":"cash","bankId":"","tipe":"masuk","kategori":"Pelunasan Piutang","nominal":1845000,"keterangan":"PIUTANG BUNDA KEMARIN 123 BALOK"},{"id":"CASH2612_04","tanggal":"2026-12-03","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":1991000,"keterangan":"CASH MASUK"},{"id":"CASH2612_05","tanggal":"2026-12-03","akun":"cash","bankId":"","tipe":"keluar","kategori":"Kasbon Karyawan","nominal":100000,"keterangan":"KASBON ANCHA"},{"id":"CASH2612_06","tanggal":"2026-12-04","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":17000,"keterangan":"CASH MASUK"},{"id":"CASH2612_07","tanggal":"2026-12-05","akun":"cash","bankId":"","tipe":"keluar","kategori":"Gaji \u0026 Upah Harian","nominal":26000000,"keterangan":"GAJI HARIAN MARINDO"},{"id":"CASH2612_08","tanggal":"2026-12-05","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":238000,"keterangan":"CASH MASUK"},{"id":"CASH2612_09","tanggal":"2026-12-06","akun":"cash","bankId":"","tipe":"keluar","kategori":"Maintenance \u0026 Suku Cadang","nominal":1800000,"keterangan":"NOTA PERBAIKAN MESIN GILING ES BALOK"},{"id":"CASH2612_10","tanggal":"2026-12-06","akun":"cash","bankId":"","tipe":"masuk","kategori":"Pelunasan Piutang","nominal":345000,"keterangan":"PIUTANG BUNDA TANGGAL 5/12/2026 23 BALOK"},{"id":"CASH2612_11","tanggal":"2026-12-06","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_12","tanggal":"2026-12-07","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_13","tanggal":"2026-12-07","akun":"cash","bankId":"","tipe":"keluar","kategori":"Maintenance \u0026 Suku Cadang","nominal":10000,"keterangan":"BAUT DUDUKAN MESIN GILING ES BALOK"},{"id":"CASH2612_14","tanggal":"2026-12-08","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":68000,"keterangan":"CASH MASUK"},{"id":"CASH2612_15","tanggal":"2026-12-09","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2195000,"keterangan":"CASH MASUK"},{"id":"CASH2612_16","tanggal":"2026-12-09","akun":"cash","bankId":"","tipe":"pindah_keluar","kategori":"Pindah Buku / Setor Bank","nominal":5000000,"keterangan":"SETOR KE BNI"},{"id":"CASH2612_17","tanggal":"2026-12-10","akun":"cash","bankId":"","tipe":"masuk","kategori":"Pelunasan Piutang","nominal":260000,"keterangan":"PIUTANG BUNDA TANGGAL 9/12/2026 17,5 BALOK"},{"id":"CASH2612_18","tanggal":"2026-12-10","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":272000,"keterangan":"CASH MASUK"},{"id":"CASH2612_19","tanggal":"2026-12-11","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":1896000,"keterangan":"CASH MASUK"},{"id":"CASH2612_20","tanggal":"2026-12-11","akun":"cash","bankId":"","tipe":"keluar","kategori":"Kasbon Karyawan","nominal":1000000,"keterangan":"KASBON PAK MAJID"},{"id":"CASH2612_21","tanggal":"2026-12-12","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":1845000,"keterangan":"CASH MASUK"},{"id":"CASH2612_22","tanggal":"2026-12-13","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2528000,"keterangan":"CASH MASUK"},{"id":"CASH2612_23","tanggal":"2026-12-15","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_24","tanggal":"2026-12-15","akun":"cash","bankId":"","tipe":"pindah_keluar","kategori":"Pindah Buku / Setor Bank","nominal":500000,"keterangan":"SETOR KE BNI"},{"id":"CASH2612_25","tanggal":"2026-12-17","akun":"cash","bankId":"","tipe":"keluar","kategori":"Maintenance \u0026 Suku Cadang","nominal":140000,"keterangan":"KAPASITOR MESIN GILING"},{"id":"CASH2612_26","tanggal":"2026-12-17","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":34000,"keterangan":"CASH MASUK"},{"id":"CASH2612_27","tanggal":"2026-12-18","akun":"cash","bankId":"","tipe":"keluar","kategori":"Maintenance \u0026 Suku Cadang","nominal":120000,"keterangan":"KAPASITOR MESIN GILING"},{"id":"CASH2612_28","tanggal":"2026-12-18","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":1298000,"keterangan":"CASH MASUK"},{"id":"CASH2612_29","tanggal":"2026-12-19","akun":"cash","bankId":"","tipe":"keluar","kategori":"Kasbon Karyawan","nominal":500000,"keterangan":"KASBON ANCHA"},{"id":"CASH2612_30","tanggal":"2026-12-20","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":500000,"keterangan":"CASH MASUK"},{"id":"CASH2612_31","tanggal":"2026-12-21","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":289000,"keterangan":"CASH MASUK"},{"id":"CASH2612_32","tanggal":"2026-12-22","akun":"cash","bankId":"","tipe":"masuk","kategori":"Pelunasan Piutang","nominal":2460000,"keterangan":"PIUTANG BUNDA TANGGAL 21/12/2026 164 BALOK"},{"id":"CASH2612_33","tanggal":"2026-12-22","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2511000,"keterangan":"CASH MASUK"},{"id":"CASH2612_34","tanggal":"2026-12-23","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_35","tanggal":"2026-12-24","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_36","tanggal":"2026-12-25","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2470000,"keterangan":"CASH MASUK"},{"id":"CASH2612_37","tanggal":"2026-12-26","akun":"cash","bankId":"","tipe":"pindah_keluar","kategori":"Pindah Buku / Setor Bank","nominal":22552000,"keterangan":"SETOR KE BNI GAJI HARIAN"},{"id":"CASH2612_38","tanggal":"2026-12-26","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2494000,"keterangan":"CASH MASUK"},{"id":"CASH2612_39","tanggal":"2026-12-27","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2511000,"keterangan":"CASH MASUK"},{"id":"CASH2612_40","tanggal":"2026-12-28","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":2460000,"keterangan":"CASH MASUK"},{"id":"CASH2612_41","tanggal":"2026-12-29","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":204000,"keterangan":"CASH MASUK"},{"id":"CASH2612_42","tanggal":"2026-12-30","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":136000,"keterangan":"CASH MASUK"},{"id":"CASH2612_43","tanggal":"2026-12-31","akun":"cash","bankId":"","tipe":"keluar","kategori":"Kasbon Karyawan","nominal":500000,"keterangan":"KASBON ICAL"},{"id":"CASH2612_44","tanggal":"2026-12-31","akun":"cash","bankId":"","tipe":"keluar","kategori":"Operasional \u0026 Distribusi","nominal":175000,"keterangan":"NOTA SN CARGO"},{"id":"CASH2612_45","tanggal":"2026-12-31","akun":"cash","bankId":"","tipe":"keluar","kategori":"Operasional \u0026 Distribusi","nominal":300000,"keterangan":"UNTUK PAK DARWIS"},{"id":"CASH2612_46","tanggal":"2026-12-31","akun":"cash","bankId":"","tipe":"masuk","kategori":"Penjualan Es (Cash)","nominal":110500,"keterangan":"CASH MASUK"}];
              const nonDecCash = Array.isArray(p.cashbook) ? p.cashbook.filter(k => !(k.akun === 'cash' && String(k.tanggal || '').startsWith('2026-12'))) : [];
              p.saldoAwalCash = 17440000;
              p.cashbook = [...CASH_DEC_OFFICIAL, ...nonDecCash];
              p.cashDecMutasiMigrated = true;
            }
            if (!p.salesProdDec31FullSync) {
              const nonDecSales = Array.isArray(p.sales) ? p.sales.filter(s => !String(s.tanggal || '').startsWith('2026-12')) : [];
              const nonDecProd = Array.isArray(p.productions) ? p.productions.filter(pr => !String(pr.tanggal || '').startsWith('2026-12')) : [];
              p.sales = [...nonDecSales, ...REAL_DEC_DATA.sales.map(x => ({ ...x }))];
              p.productions = [...nonDecProd, ...REAL_DEC_DATA.productions.map(x => ({ ...x }))];
              p.salesProdDec31FullSync = true;
            }
            if (!p.stokQtyBalokDec31Fixed) {
              if (Array.isArray(p.productions)) {
                p.productions = p.productions.map(pr => ({
                  ...pr,
                  qtyBalok: (pr.qtyBalok !== undefined && pr.qtyBalok !== null && pr.qtyBalok !== '' && Number(pr.qtyBalok) > 0) ? Number(pr.qtyBalok) : (Number(pr.tir || 0) * 13)
                }));
              }
              p.stokQtyBalokDec31Fixed = true;
            }
            if (!p.kasbonDec31Synced) {
              const KASBON_DEC_OFFICIAL = [
                { id: 'KB1', tanggal: '2026-12-03', nama: 'ANCHA', nominal: 100000, status: 'Belum Lunas', ket: 'Kasbon Ancha (dari Arus Kas)' },
                { id: 'KB2', tanggal: '2026-12-11', nama: 'ABD MADJID', nominal: 1000000, status: 'Belum Lunas', ket: 'Kasbon Pak Majid (dari Arus Kas)' },
                { id: 'KB3', tanggal: '2026-12-19', nama: 'ANCHA', nominal: 500000, status: 'Belum Lunas', ket: 'Kasbon Ancha (dari Arus Kas)' },
                { id: 'KB4', tanggal: '2026-12-31', nama: 'FAIZAL', nominal: 500000, status: 'Belum Lunas', ket: 'Kasbon Ical (dari Arus Kas)' }
              ];
              const nonDecKasbon = Array.isArray(p.kasbon)
                ? p.kasbon.filter(k => !String(k.tanggal || '').startsWith('2026-12'))
                : [];
              p.kasbon = [...nonDecKasbon, ...KASBON_DEC_OFFICIAL];
              ensurePayrollState(p);
              p.employees.forEach(emp => {
                const target = normalizeKasbonEmpName(emp.nama);
                const sum = p.kasbon
                  .filter(k => k.status !== 'Lunas' && normalizeKasbonEmpName(k.nama) === target)
                  .reduce((a, k) => a + Number(k.nominal || 0), 0);
                if (target === 'ABD MADJID' || target === 'ANCHA' || target === 'FAIZAL') {
                  emp.kasbon = sum;
                }
              });
              p.kasbonDec31Synced = true;
            }
            if (!p.kasbonAllEmpZeroSynced) {
              ensurePayrollState(p);
              p.employees.forEach(emp => {
                const target = normalizeKasbonEmpName(emp.nama);
                emp.kasbon = (Array.isArray(p.kasbon) ? p.kasbon : [])
                  .filter(k => k.status !== 'Lunas' && normalizeKasbonEmpName(k.nama) === target)
                  .reduce((a, k) => a + Number(k.nominal || 0), 0);
              });
              p.kasbonAllEmpZeroSynced = true;
            }
            return p;
          }
        }
      } catch (e) {
        console.warn('Gagal memuat data dari penyimpanan browser:', e);
      }
      return getSeedState();
    }
    function normalizeKasbonEmpName(raw) {
      const u = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
      if (u === 'PAK MAJID' || u === 'PAK MADJID' || u === 'ABD MAJID' || u === 'ABDUL MADJID' || u === 'ABDUL MAJID' || u === 'ABD MADJID') return 'ABD MADJID';
      if (u === 'ICAL' || u === 'ICHAL' || u === 'FAIZAL' || u.includes('FAIZAL')) return 'FAIZAL';
      if (u === 'ANCHA' || u === 'HAMZAH') return 'ANCHA';
      return u;
    }
    const DEFAULT_EMPLOYEES = [
      { id: 'MCBM001', nama: 'ABD MADJID', jabatan: 'MANAGER', noRek: '2019602321', gajiPokok: 2500000, hariKerja: 30, premiPct: 0, kasbon: 1000000 },
      { id: 'MCBK001', nama: 'ANCHA', jabatan: 'KASHIER/ADMIN', noRek: '2014454637', gajiPokok: 2700000, hariKerja: 30, premiPct: 25, kasbon: 600000 },
      { id: 'MCBK002', nama: 'MIDUNG', jabatan: 'OPERATOR', noRek: '2014258349', gajiPokok: 2700000, hariKerja: 30, premiPct: 25, kasbon: 0 },
      { id: 'MCBK003', nama: 'FAIZAL', jabatan: 'WORKER', noRek: '2014252982', gajiPokok: 1700000, hariKerja: 30, premiPct: 25, kasbon: 500000 },
      { id: 'MCBK004', nama: 'MUL', jabatan: 'TEKNISI', noRek: '2013690370', gajiPokok: 1000000, hariKerja: 30, premiPct: 0, kasbon: 0 },
      { id: 'MCBK005', nama: 'NANANG', jabatan: 'TEKNISI', noRek: '2013269667', gajiPokok: 1000000, hariKerja: 30, premiPct: 0, kasbon: 0 },
      { id: 'MCBK006', nama: 'BATNI', jabatan: 'TEKNISI', noRek: '2013671506', gajiPokok: 1000000, hariKerja: 30, premiPct: 0, kasbon: 0 },
      { id: 'MCBK007', nama: 'ICCA', jabatan: 'ADMIN', noRek: '1229502517', gajiPokok: 1000000, hariKerja: 30, premiPct: 25, kasbon: 0 }
    ];
    const DEFAULT_PAYROLL_META = {
      periodeBulan: '2026-11',
      periodeLabel: '01-30 NOV 2026',
      tanggalBayar: '2026-12-05',
      penjualanBalok: 5998.5,
      useAutoSales: false,
      premiRate: 500,
      premiThreshold: 5000
    };
    function ensurePayrollState(s) {
      if (!Array.isArray(s.employees) || s.employees.length === 0) {
        s.employees = JSON.parse(JSON.stringify(DEFAULT_EMPLOYEES));
      }
      if (!s.payrollMeta || typeof s.payrollMeta !== 'object') {
        s.payrollMeta = { ...DEFAULT_PAYROLL_META };
      } else {
        s.payrollMeta = { ...DEFAULT_PAYROLL_META, ...s.payrollMeta };
      }
    }
    let state = loadState();
    migrateLegacyNoNota(state);
    ensurePayrollState(state);
    let _saveErrorShown = false;
    function saveState() {
      state.role = 'owner';
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        _saveErrorShown = false;
        if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
        return true;
      } catch (e) {
        console.error('Gagal menyimpan data ke localStorage:', e);
        if (!_saveErrorShown && typeof toast === 'function') {
          _saveErrorShown = true;
          toast('Gagal menyimpan data ke browser (kuota penuh atau penyimpanan diblokir). Segera backup JSON!', 'error');
        }
        return false;
      }
    }

    function nowWITA() {
      return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' ') + ' WITA';
    }
    function addAudit(aksi, modul, detail) {
      state.auditLogs.unshift({ id: uid('AU'), waktu: nowWITA(), user: state.role.toUpperCase(), aksi, modul, detail });
      if (state.auditLogs.length > 150) state.auditLogs.pop();
    }
    function canEdit(area) {
      if (state.role === 'viewer') return false;
      if (state.role === 'owner') return true;
      if (state.role === 'admin') return ['stok','penjualan','kas','kasbon','piutang','gaji'].includes(area);
      if (state.role === 'mandor') return ['stok'].includes(area);
      return false;
    }

    // =========================================================================
    // REAL EXCEL-MATCHING CALCULATIONS
    // =========================================================================
    function computeDailyStockRows() {
      const salesByDate = {};
      state.sales.filter(s => s.status !== 'void').forEach(s => {
        salesByDate[s.tanggal] = (salesByDate[s.tanggal] || 0) + Number(s.qty || 0);
      });
      const prodByDate = {};
      state.productions.forEach(p => { prodByDate[p.tanggal] = p; });

      const allDates = Array.from(new Set([...Object.keys(salesByDate), ...Object.keys(prodByDate)])).sort();
      let running = Number(state.stokAwal || 0);
      return allDates.map(tgl => {
        const pr = prodByDate[tgl] || { tir: 0, qtyBalok: 0, rusak: 0, bonus: 0, realStok: null };
        const masuk = (pr.qtyBalok !== undefined && pr.qtyBalok !== null && pr.qtyBalok !== '') ? Number(pr.qtyBalok) : (Number(pr.tir || 0) * 13);
        const keluar = Number(salesByDate[tgl] || 0);
        const rusak = Number(pr.rusak || 0);
        const bonus = Number(pr.bonus || 0);
        const stokKemarin = Math.round(running * 10) / 10;
        const totalTersedia = Math.round((stokKemarin + masuk) * 10) / 10;
        const hitungan = Math.round((totalTersedia - keluar - rusak - bonus) * 10) / 10;
        const hasReal = pr.realStok !== null && pr.realStok !== undefined && pr.realStok !== '';
        const real = hasReal ? Number(pr.realStok) : hitungan;
        const selisih = Math.round((real - hitungan) * 10) / 10;
        // Jika terjadi selisih/minus, catat untuk hari itu saja; hari berikutnya mulai dari Real Stok Ice Storage
        running = real;
        return { tanggal: tgl, stokKemarin, tir: pr.tir || 0, masuk, totalTersedia, keluar, rusak, bonus, hitungan, real, selisih, hasReal };
      });
    }

    function computeCashBalances() {
      let cash = Number(state.saldoAwalCash || 0);
      const banks = {};
      state.banks.forEach(b => { banks[b.id] = Number(b.saldoAwal || 0); });
      state.cashbook.forEach(k => {
        const amt = Number(k.nominal || 0);
        const isIn = k.tipe === 'masuk' || k.tipe === 'pindah_masuk';
        if (k.akun === 'cash') cash += isIn ? amt : -amt;
        else if (k.akun === 'bank' && k.bankId && banks[k.bankId] !== undefined) banks[k.bankId] += isIn ? amt : -amt;
      });
      const totalBank = Object.values(banks).reduce((a, b) => a + b, 0);
      return { cash, banks, totalBank, total: cash + totalBank };
    }

    function computeSalesTotals() {
      const act = state.sales.filter(s => s.status !== 'void');
      return {
        qty: act.reduce((a, s) => a + Number(s.qty || 0), 0),
        total: act.reduce((a, s) => a + Number(s.totalTagihan || 0), 0),
        cash: act.reduce((a, s) => a + Number(s.bayarCash || 0), 0),
        tf: act.reduce((a, s) => a + Number(s.bayarTf || 0), 0),
        potong: act.reduce((a, s) => a + Number(s.potongNota || 0), 0),
        piutang: act.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0),
        count: act.length
      };
    }

    function computePiutangByBuyer(monthKey) {
      const map = {};
      state.sales.filter(s => s.status !== 'void' && s.sisaPiutang > 0 && (!monthKey || String(s.tanggal || '').startsWith(monthKey))).forEach(s => {
        if (!map[s.customerNama]) map[s.customerNama] = { nama: s.customerNama, qty: 0, nominal: 0, count: 0 };
        const ratio = s.totalTagihan > 0 ? (s.sisaPiutang / s.totalTagihan) : 0;
        map[s.customerNama].qty += s.qty * ratio;
        map[s.customerNama].nominal += Number(s.sisaPiutang || 0);
        map[s.customerNama].count += 1;
      });
      return Object.values(map).sort((a, b) => b.nominal - a.nominal);
    }

    function toast(msg, type = 'success') {
      const c = document.getElementById('toast-container');
      const el = document.createElement('div');
      el.className = `pointer-events-auto px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium text-white ${type==='error'?'bg-red-700':type==='info'?'bg-[#055178]':'bg-emerald-700'}`;
      el.textContent = msg;
      c.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    }

    function openModal(title, html) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = html;
      const ov = document.getElementById('modal-overlay');
      applyAccountingRp(document.getElementById('modal-body'));
      ov.classList.remove('hidden'); ov.classList.add('flex');
      lucide.createIcons();
    }
    function closeModal() {
      const ov = document.getElementById('modal-overlay');
      ov.classList.add('hidden'); ov.classList.remove('flex');
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => toast('Ringkasan disalin!')).catch(() => fallbackCopy(text));
      } else fallbackCopy(text);
    }
    function fallbackCopy(text) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Ringkasan disalin!'); } catch (e) { toast('Gagal menyalin.', 'error'); }
      ta.remove();
    }

    function exportCSV(filename, rows) {
      const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(`File ${filename} berhasil diekspor.`);
    }

    const MCB_KOP_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEcAAABXCAYAAABWZliEAAAaqElEQVR4nO2ceZQd1X3nP/dW1dt675bU2oVAKzsCJJnVDhiIHJjYMcnEnoyJx4nBxhnbeBLH45BxhozHxGESg8czE5sl2CecSWwWLzABIWQBQggJCS0ISUhqqffX6+u31nLv/FHv1au3tLpbtOwkJ79zul8tt6pufe/3t9zfvbeE1lrzr1JX5C+7Av+UxfxFPqxvwmE45/LM26MorXlnqMDLJzOgvNrC0uCaJQlWz40hpeC2NW10xE0WNFm/sPqKs61WBwZzbH43xa6eNPsH8ozkPYQVAQQoD+3ak1fOjIBpItBop0BbzODCzjiXL2rghuVNXDAvcTarfnbAmbAVW94d59nDY2zpymFrAVqjPQem+zgBCIEobQNIiTAthBBEpOL6JQk2rWzh/ec00xSZfQsxq+CM512efnuUR3YP0ZWRoBTas6cPSFArgRCUQUEUwcI/DiAkwoogrAgLLIffubCVD69pY05i9izFrN3phwdG+OtX++nOCrTywCvM/CZFmlQAU0QjfEwYFhgGKJflccGiJovWuMlg1v2nBc5Q1uVPnu9m84ksrqfQyj2zG00GTIk0UoIZAQGrmgXXLG3klvNaWNkRpSlivNfXqCvvCZyfHR7jT1/sZbgg0I4DnIGGhoAIVKa4X1IjYUWJGXBlp8Wtq1u5+bwWGqyzH4WcEThZR/H9PUn+escIOVef1uOcVuoZ3ZAaCdMEIblpWYw/WN/JmjmxM3vOGcqMwbE9zX96totnjxd8UM7Unk8GjAAhBDIaZ0Wj5q4r57JpRSvmLyFcnRE4eVdxz3OnePaEjXbyZ/7UIgClbULb0rSImAa3r4rz+Y2dtMVn1n4TtsLTIAXsGrI5nnaRAmJS8JHlDczE40/7yQVP88VnT/Hc8Tzazs2owoGcji2AiMRY1Wpwz8a53LC8eVq3HLcVI7bmxd4sXWmPbf15UrZCCk0WE8+IIISkxVRsWpogIsXUNy3KtMBRWvPl507y3InCewKmgi1QCYxlcUmH5KFNS1nQOHUX4WjK4fEjaXYkbY6lXaQZwRMGjq0xhUAKAdoF2wFpoEyN1i2hh08t0wLnx4dGeeZwCu3V6QNNJaeJXUqACdPizktbuXv9PGKnMS4FT7OlL89jR9IcyWgmPAM8DVpTKOQ5vzXC+iVxnu/N0Zf1MKaPQ12ZEpytx1P80Qv9KKVmfveSGtVz0QBSIMwId69r5fMbOie9jac1L/Tk+d+HJng7I1EatOuC9r2kq2F1i8XD13XQGTc5t8nk3t2jGKEHC8MoM3eaclpwRnMu39oxjK3EzLxSmC3BsTBb/P3pAHM05fLAvnE2Jz0EoOo4AglkXU3RmtEZlxXKI0yLK9oFzdYsgvP43hH2JB20M4OuwJRqVDxvRrjr0smBsRU8eSLDX+xPM6EE2rEnDTGlgN6sxye3DdFkCY6kXN/mlB4vJYsaZh7STXrFzu4MD742iHJnYGem6AIE56MxrpgX4e718+reJucqvrZnnKcGBMrxYBoqLQUcGPUB9A1y+ZzWmvgkPYycq4mb9Rk1qfX7P28k8ZBMq0sQ9JgFQhLYmnAXoLQvTIs1bQZ/eeNConUs5r4Rm4++mOTJbgeVTU8LmJJYUhCRlcAACKfArUtrcz+ehsePjOGq+u9YF5wdp9JsPjo2vW5BwBZRy5aQGpWDPY97NsxlUZ2M3oFRmztfHeFoBrRzhl2SmvpJWixorGNvDAFbezPsGKwfntQF53tvjoAVncaDqc29lPpG4X/FczIS467L5/KBZU01t9o3UuDO7eMMORLtOlM/e5oiTIt18xLMr6NXB0cL7BlzeOJ4uu61NeC8NZDj5ycmTs+aAJQQMEL4rllQVK2yWiFAWhEu6LC4a92cmtu9NWLzmR0pBu330ImdtK6CDXPqB5UDeYUwTLYN5Ng9VOt0asB58dgENubkrnsmbCnZIikxheKuy9pIVKUaknmPu18bYzCvZ0+VgroKYtplw5xI3dM/6UqBEHhmhNeGpwDHU5p/PDIO3iQJq5LRLW7XGt1SodCPEAgrym2r27j53Mr+kqs039w/wYAtZp8xgLCi3LIoxtrWWuYk8x6vJ3Noz0F7Lpv7MlSb/gpwdvVmeDuZ9RPhFU+hqDJhRhTZUuWNwp7LVzVJXHrccVFrTQW/fyzL0/1iZnHUjETz/gX1befOoTyjygA0eA7vjOXZPVQZYFaA88K7EwijioLVbIHTs6UETOlwJMKvrmhmbUdlomr/qM1f7RtHFTJn8NJTizAjrG0U3LCgNkHmKs0Pjmf8Bi/V04qyZSBbUa4iCDw+ZhPENVVAlJ9aFdSFgaByH/zbXb2wMsbIub465TBBzb46AQjD4BMrEkTqxFIv9efYO2qDZ4fMA5zIVipWwJzBtMO+vjTacytiF1EBkgipEQQIVKgWZRaZJhd1mNy0vNJ1P9tbYPuIOit2BkAYFuuaNbcsqlUpT8NTJ9OIUqRYfEHtOewdytKfK9vbgDkTjiaZU4CqDOhKNwizpcroVrAlANZvvY0L4hVpiJyreOxoBtwzHKWYSoQgJjV/cmkL8Trpjxd6M2wdLPijJGEbqTUTSpALkSe4uj9VQGldJ9Ktsi/1jG6ILSVgEKBdm03ntVRU7v/1FjiUUv7Y1lkQGY2zaVG0roeylebho+N+RyzM8GIrK6hgTgDOC8dSyEisJnYJ96Srk1Sl7fCxEjDCjHDZgibWzilTu6A0jxzJnHlSfgqR0ThXdUjuvayl7vmf9WQ5OKEDb+w7mjJQMhpja6grEahV2U1XG1jqgxKc8zdqgkIp6EzIioTT8905DqU5OzGNNGiWHp9b3VhXnbozLt98exy0V8GW8nsUbWyo4ULeSgcg1Ljo0madHLAIPyBUXkjJv1lZ2YJPn8ydHdYIQcIUPLi+hcs6ao1wzlV8ZXeScRfQqoItwXuU3iHU9iFwqmzLlMBQH5jSZVpV5HAPp1x2JAtob7bB8ce4PnaOwYZ59QO+x4+leDOtocRYUb62RkNCTC+DUzyuJ/NG02FL6RrDYnFCsHFhQ3D7fSM2BQzQs9fjBj9x9rHFknsurG9nHjk6zrePpsHzJmcL+AGhDL0nNZlAUQHEjNkSKm9KiBhl3d8+aON312dJilNQPr7E4N7LWusW2TOS58EjaZTn4ZuNcp0r2QKiCI6YjDmEsZgkdqmhpKi9HgHIMhBjBcUbQzm0OzsqJawobZbmjy9M8KEl8bplujIOX907gqs1YWAq6yuC9IqQwvfd9ZgjZHHoQkIFSpN5o9JPBTcJ7JMhipXCD6yGC4A+g+GdKhFWhAURj/uvbGP93Po25kjK5ou7RzhZEOWIv54aFd/XVyeBMIQ/eaEowdaqdguUS1hVpmZLJYglLyBMk+sXJwI3Pph1cc9kQDAMimGCYXLTXPjv6+fQMMng3+PHUjx0OEVOCz+eqbaRpf2wjSkxRysWhPrdAThXLmxE6L6iQQ4BE+wW2SIFJUbUA8b/k8wLzbDaOlBARxsgP/MeuJASEYlzbtTh91Yn2LQ4XjcxD/DYu+P85TsToBVaK2oat1qNSiAVjwvP4ZqOsmEP3sAQfva+oKqNbggYIWiwJHltoLTfBQg6nKHyGs3R8VCgV9L7mYBimAjTolG4fGiR4HPndzAnVn98JZn3+PLuJLtTXrFbok+vRsUgVYjK44ZBxXhXAM6ylggblzSxrTfvT3KsAKW4a5qc12axsi3Ca31Z+mzLbyXXqdBroVx2JTWeZmbj1cIf7BMCFlke182X3LGqg2WN9YfXCp5mc1+W7xwZ56RjoIqd2erpLTVsKW4HuW4JMhplXYNkaagBKp7aFhN12EJgf7Ry2TesSeY97rignYyjeKUnw+6k40+BtSJ+oCWNCm9VD4Tg/oaJkCbaKRATHld2CD60JM4tSxLET4Ps8bTD/zg4wksjnj+fWdm1bAl5oQq2VHknHyhJW1V+uwKcD61s55muvrLvDx4UAk179GfhG7tGuHSOxecum8uiRot3RvNs78vy+oBHd8ahQUYo2SZhWshYNKhw1LMxlYuH4KJWwaoWyQ2L2lnSYLK4wWAySLSGdydsHn13nOcHbXJa+kn5ybyRLDmQajUi5KWK4JiSmzsbKp5XAc6qNos5Uc2QMvwOWhiUsNFFoZViz6jBXVv7uKYzxodXNPPV9fPwtJ8aUBB4q6s7JBFtYwoLT8MVcxs4r8nE1dBgSiYxJYHkPM2ekQLPnEqxJemSE4Y/TK2dilRnCfzwS9c3wpQDPgHCMmkXHquilc1SM0n708/38FJvvtwiEFCxBFJQiVKLFQcA1zQJrlmY4Kaljaxti2LOYBZVtUw4iiMpmxf7s2xP5jic0UjTQjsF3xPVY0uNGoVYUwKoKrZBgBGPc3WD4IHljacHZ3tvlt997hQK38OIAB1q4x/K+wiQpgnSQKJY3mDwe+e3ctvyZg6MFohIwTlNETyta9RGAG8M5RgqeIwWPP6xN8e443EyD9qQCKVCwVwIiKBOZfUp25JqBlX9loAzJFIKvnVuMxuqhqhr3MBl82IsaYlwMu3541dhECpUK1Sp4nntuaA8PAHHnBhPdmW4bXkzW5Ie3z2QpN3SUHF9+SVHPYFrRCipLFr7q2lUMQiYrGFKahNWk7A6yUmAK3kpy2JxRHBpnSkqNS4lZkp+e3VLcQ4wgY4GNywdC1orvF8+r+0cR8cLDOU9rmoTOJ5iwBYM2vh/Dgw6Iti2XQ9VyKLsvJ8MK6VRq+4fPE+KwOgKKYsv7ncBAmMcnK887u8X7U7E4iPtEaJ1TEBdf/sbK1tYnChGRUW2VHQZwsCUjlWzSytGXMHu4TzntESJmhKUi1YuWvnBms80tzjXsNQ5pCpOIXhWWI1EiSFGqPFkJUPCAAV2J7xvmSw0Nbe21e+j1QWnJWrw71Y1Vlj0ispSBUzwApU5WaRkc1+eFlNwToPh949CqhgY+goQau0bVYytYIUos4HgjyJTCAESBqbIGtPg9haD5kniqUkjtX9/fjvXLmzwPVGJxqUWq6NGouolEQJcm82nUvTnPS7oiENRVSe7PgBWho6FypfVg7KahH5F+FcKhCHL21KGykpkPMaVCYOPtk8+1WZScKSAT53fglD+PN7J2FJhpMOtW2z0ghnlb4+M84GFDaD1e2ALlTajyq7UVaNio5ZZFALNdfjdjghWqC81bXAANsxP8B8vnYMRi9cCQx01ohIYBCjX5sc9WSJCsyAuwTArgKgLbEiTa1SixOLi8VpgAKMauEq7YzQ18sl5cdZNsTZryrzlJ9a0cu0c4febQoNhgRqF5gDWTGYSArQijcnPkwVuXBBHWlYQY1QCIyqBrWBI2BvJGtYEx4xy2Wq1KpWVsSjvMxw+3lZ/zs6MwIkZggeums+FbX7HUlS3NtSwpdroKrvAD0+mMSREtIsQcnK21FGjCpUIsyVwz7VlA2NslK+RsSirLLhvfpz4adRp2uAAJCzJly5pp9HEX7E7WWuXaCOoZBAaW2leTuZZ1WQijGJnqso+hRkzmUpQB6yKbkON3fErI6MRGg34bEeU2NS4+NWbyQLYV/qz3LNzmAnbX65Y8VIlUCqAKp8XCKQhaTAFE46qLBuUk8VYhbJ3DAEQqGOwHzpWPB9k9oJ7gIxEaLIM/muHyfoZrAGd8ergV/uzfOH1ITKqOFUtBMJpg8KASf7c5kpgQi1f6ihWq1fp5avLihBbRKhscduIRmkQivvmRmcEzBmBA/DWSJ5v7hvhzQnhr0XQoQ5qiAm1LppKNYL6eZe6Pejy72mvCcpKjEScC4TD3R0xLpoqLzJb4ABkXMWXdw6ydchFKT8bV+3mA2CKoNSonSjbjgpDPB12VFxTVdYykabBtVG4d16chJymkZktcMDvLT/TNcGf7x8lJy20na8DCvXZErIh9ZLd1cAF+Zd614TKyFicqHK5pyPCrzZZ7+lLJrPyRYLDKZtvHxrlpSEHjSjPRj0NW8IvPBVbAqCq7U5IrWQkgpRwTRQ+2R5lVfS9rzWf1c81PN+b4cF3xjjhmH785xT8vEw9laliSv3fydSoBJxExmIIQ7BEFfhUR5wbp7EEcroy6x/6SLuKLQNZtvRn2Tbq4UjDT14pZwZGt3ws7HlKZYxoFGGaWNrjqihc22hyXaNFwxnalsnkrH4i5sB4ge1DBbYM5Tg44UAkgjAMf7Ki9qrUZ3L7I0wTGfGzhMJ1WJswua4xwvoGk7Vn4IWmK2f9+zkAjtIcy7o8P5hjyPY4mHY5WXAxpMC1IuhIFIQuB3CGQHoOlueghGBpzGBtwqTDlNzYEuWciGSGKxLPSH4h4FRL2tNkPX+J854Jm6M51x8ZLTJJAefFTS5pMFFAQopZV5npyC8FnH8uMotTrX554inNJCsR35PUBeeVrgkOJXMUXMXDuwbpm5jNeXxlybuaJ94aJuv4k5rStseju5I8sivJTw6NTvs+33y5j5+fmJj1+tUF58WuPG8POzx5cJQ3erLMLY7pHBzMcWTYX3ZzfLRAxlbs688GL9ebctjbn8XxNANph1PjNt3jNgNph109GbpTdrGczZ6+LBnbYyjjYhXtyUhe8bPjed63pJGHdyf52eExcq5iMOMwkHbIOopdvRkGM35jpQoe744UGMopCp5mPO/fL+soelI2ntLs689xfNRfstQ97j/X9hSDaYeelMO+Ab++9aRuN9XUDnt7Chwcdvib25ZgSsH923o5MJijL+Vw/y1Lee1Umv2DWfonHK5c1MC/vbiDzz5zAkfB7Re2M5JzePrtMe7e2Mm8Bovv7x0imXH4q03L+OKzp1jcbHH3xk52dKf5/eISaq0UpirQFDPI2gpTCO7b0sN43uP65U3s7ctyfMwmY3t857blfGNbHwVXETEEpoDH3kxiSsHGJY383VvDbFzSyEOvDXLHug6EaObrW3vpSTnctqaNjONRcBUvd01w+4XtfOKyudNjjgaaogZRQ/D9vaOcGi/w6N4U/+2DS7n6nGYe2jFIS8xgRUeC+25czD8cHOd/7R7nV1a2s6ojyr7+LKm84qYVLfz2xR20xQ0+s34e7XGLnAvzGk1WzYliCP+zM2ERwMsnJvidy+Zy08oW+tIed26Yz+KWGEfHFT+4/TwuXtjCgztHeL07w9dvWkJjxEBr7Q9gF4dHlYb2hElno8mqjhg/PZLmgvlNrOqIMppzcT3N2rlxPnX5PE6O11+kUhccD4Nl7Qnuu2EhTx4aZ6KgWNFmcngoz3BOcf7cGFKA7bgcH3NY3Gxx3ZIoR4Zy3H5RO398/QIM0+TShY24SvNn24boTjn0ZjRxS/BH1y5g/5DD42+NEY2Uc7lCCJSM8FsXd/DxSzqKNTSQAhY2mRQcl109GQ4MZLh+aZymqMnrpyZ4e9jGNA3iEYuBrGIs7+FicNWSRj52SQffeHWETN5mZ/cEH76gndsvbMfWhp+ulaV86jTBuW5pgjUdEZa1Rvj0ujZSeZf/+WtLeWLfEOe2Gty9sRNPwWDG5bWTKe6/aRE3r2jmA+c08N2dSQbSLjcub2B1hz/T4vbVjbzcNcHdV7bRHjd48uAonXHJ5zfO4bZVTcEi+eao5CNrKmc63LqykfaYwbLWKHdeMYcHXunjU+vauXlFM1++tpOn3h7jN89v4dzWCLec18hE3iZhCW5d2UTXmM0P94/w2Sta+cNrF/Drq1v4m51JhnMO7z8nweo5UdZ0RLmuzoJ8eA9xzg/2DDGYcfnC1fPP5PJ/FnLG4ORchdbULIX+lyTBm3WNFTg05K81sj3Nzp4M6cLkc4ejhuTgYI5kZvIVd0eH8wznTr8iL+9qtp9M83p3hsND+RnHVJ6CN/syvNyV5sRY/aVKR4bz5NypJ4i7SrOrt7wINgDnu7uG+PQzpyi4ioG0w5eeO8U7xYXojqexQ7GA0pB1PH50YIQTY4ViJTVOMUwtlfz6tn5eOpYCwPZUxT0ADg/l+fRTx/jbPUn+4cAwO7rTbH53nJe7JvjeG8mgnC5eD1DwVMWk3bG8y+d+eoof7Ely51PHeKs/G5Rzi8/7s5f6ODFqE1aSgqdqPvBxcszm7/YOBftBnGNKwamUw/Exh20nJrhiUSOvdKW4fGGC+7b20DPucN8HF3MomeOnh0ZZ2hpjZUcMpRSP7k7Sk7LZ15/lgU3LODFm8+SBEZSnMKRgNOfyn5/vJu8o7trQyZWL/YmJ3945xOrORr5yrf8NnW0nUsxtsHju6AQ9Ew5bj6dY0GTx9/tHSBU8vnTNQu7dfIqLOxP8/vpODOF/lWlOTPKnv7KI+17q5eBgjhUdMf7gJydoiZncf8tSIkKzfyDL117s5hs3L0Fp+NqL3SxujvCZDZ28eCyFqzSXLmhgXWglc8AcU2i+8L65/N99w3gI1s6NcmTUp/imla28b1kLj+weYntvgeZElDvWzeFbb4zTl9FsOVngwxd0sLgtwdauLH/x8gD3XLsQywDHVXzmxye57txWfu38Dv7L1oGgRd/sz9MaGpV9pafA/qTNkmaTqNBcv7yZkymP3QMuX33/IiKG4NfXtvPonjFeO+V/nEPgm4EnD47Sk7KZ32QhBPyHy+fhaIOnDo4ipeDizjhL2xO8eirH0pYIX7x6AX05yeERh+/tHSdhGVwyP8Ejb5W7IQFzth6f4PHbz+PPt/YynLH56IUdHBzI8aODI/xo/wgfXNmKUhqhHS7pTJCISJSdQ6IwlE1rVBI3NKfGciSzLgkTtPSnnGRciJsQtSR5VwWfRfjg8gTHx8t2TbsOWkkSlhEMfXmex7ktgqaowb0vdLOgKYKBR0/KbziloSEiuWtDJ9FohKePZNl6fALbU8xvMHA8hdaamCWJCg/Hc3nsTV91IlKhlMf8mOaWVS1+EBn6OkLAHKU1cxtMDgzmWTU3QXMxQd0WMzk2avPSsRRRQ3A65+Z4issXJrhqcYLffOIoeB5dozZ/ePU8Htrez3e29/GVa+YFC+E/u2EeEeFxw8Nv81tPHGEo66IUXH9uMzu609z19PGK+8ctyd8fGCZmiuLaBl8sKXh0d5Jvv9LDb6xuoLPR4vXuNDtPpbGqJyZpzeHhAs8cGiMqFCfH7fJgZJX8az7nNPIvN0iZBfn/HAFlVnYj2akAAAAASUVORK5CYII=';

    function terbilangID(angka) {
      const n = Math.floor(Math.abs(Number(angka) || 0));
      if (n === 0) return 'Nol';
      const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
      function rec(x) {
        if (x < 12) return satuan[x];
        if (x < 20) return rec(x - 10) + ' Belas';
        if (x < 100) return rec(Math.floor(x / 10)) + ' Puluh' + (x % 10 ? ' ' + rec(x % 10) : '');
        if (x < 200) return 'Seratus' + (x - 100 ? ' ' + rec(x - 100) : '');
        if (x < 1000) return rec(Math.floor(x / 100)) + ' Ratus' + (x % 100 ? ' ' + rec(x % 100) : '');
        if (x < 2000) return 'Seribu' + (x - 1000 ? ' ' + rec(x - 1000) : '');
        if (x < 1000000) return rec(Math.floor(x / 1000)) + ' Ribu' + (x % 1000 ? ' ' + rec(x % 1000) : '');
        if (x < 1000000000) return rec(Math.floor(x / 1000000)) + ' Juta' + (x % 1000000 ? ' ' + rec(x % 1000000) : '');
        return rec(Math.floor(x / 1000000000)) + ' Miliar' + (x % 1000000000 ? ' ' + rec(x % 1000000000) : '');
      }
      return (Number(angka) < 0 ? 'Minus ' : '') + rec(n).replace(/\s+/g, ' ').trim();
    }

    function letterhead(title, subtitle) {
      const fixDates = (str) => String(str || '').replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (_, y, m, d) => `${d}-${m}-${y.slice(-2)}`);
      const _ut = String(title || '').trim().toUpperCase();
      const _keepOfficialKop = false;
      if (!_keepOfficialKop) {
        const _now = new Date();
        const _bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
        const _hh = String(_now.getHours()).padStart(2, '0');
        const _mm = String(_now.getMinutes()).padStart(2, '0');
        const _printedAt = `${_now.getDate()} ${_bln[_now.getMonth()]} ${_now.getFullYear()}, ${_hh}.${_mm}`;
        const _cleanSub = fixDates(subtitle).replace(/\s*•\s*/g, ' • ').trim();
        return `
          <div class="mcb-kop-wrap mcb-kop-simple" style="position:relative; margin:-14mm -14mm 14px; padding:10mm 14mm 0; background:#ffffff;">
            <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:14px; padding-bottom:9px; border-bottom:2.5px solid #055178;">
              <div style="min-width:0; flex:1;">
                <div style="font-size:8.4px; font-weight:800; color:#0284c7; letter-spacing:0.9px; text-transform:uppercase; line-height:1.2;">MARINDO ICEFLOW • PABRIK ES BALOK MARINDO CITRA BAHARI</div>
                <div style="font-size:18px; font-weight:900; color:#055178; letter-spacing:-0.2px; text-transform:uppercase; line-height:1.15; margin:2px 0 3px;">${esc(title)}</div>
                ${_cleanSub ? `<div style="font-size:9.3px; font-weight:600; color:#475569; line-height:1.3;">${esc(_cleanSub)}</div>` : ''}
              </div>
              <div style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:6px; padding:5.5px 11px; text-align:right; flex-shrink:0;">
                <div style="font-size:7px; font-weight:800; color:#0369a1; letter-spacing:0.7px; text-transform:uppercase; line-height:1.2;">DICETAK</div>
                <div style="font-size:8.9px; font-weight:700; color:#055178; line-height:1.3; margin-top:1px; white-space:nowrap; font-variant-numeric:tabular-nums;">${esc(_printedAt)}</div>
              </div>
            </div>
          </div>`;
      }
      const parts = fixDates(subtitle).split('•').map(s => s.trim()).filter(Boolean);
      const kvRows = [];
      const extraTokens = [];
      parts.forEach(p => {
        const idx = p.indexOf(':');
        if (idx > 0) {
          kvRows.push({ lbl: p.slice(0, idx).trim(), val: p.slice(idx + 1).trim() });
        } else {
          extraTokens.push(p);
        }
      });

      const metaRowsHtml = kvRows.map(r => `
        <div style="display:flex; justify-content:center; align-items:baseline; gap:4px; line-height:1.32; white-space:nowrap;">
          <span style="font-size:7.6px; font-weight:700; color:#0369a1; text-transform:uppercase; letter-spacing:0.3px;">${esc(r.lbl)}:</span>
          <span style="font-size:8.6px; font-weight:800; color:#055178; font-variant-numeric:tabular-nums;">${esc(r.val)}</span>
        </div>`).join('');

      const extraHtml = extraTokens.length
        ? `<div style="font-size:8px; font-weight:700; color:#055178; letter-spacing:0.2px; line-height:1.25; white-space:nowrap; text-align:center;">${esc(extraTokens.join('  •  '))}</div>`
        : '';

      const flakeSvg = (x, y, s, color, op) => `
        <g transform="translate(${x},${y}) scale(${s})" stroke="${color}" stroke-width="1.05" stroke-linecap="round" opacity="${op}">
          <line x1="0" y1="-10" x2="0" y2="10"/><line x1="-8.66" y1="-5" x2="8.66" y2="5"/><line x1="-8.66" y1="5" x2="8.66" y2="-5"/>
          <path d="M-2.8,-6.8 L0,-4.4 L2.8,-6.8 M-2.8,6.8 L0,4.4 L2.8,6.8" fill="none"/>
          <path d="M-7.1,-1 L-3.8,-2.2 L-4.5,-5.7 M7.1,1 L3.8,2.2 L4.5,5.7" fill="none"/>
          <path d="M-4.5,5.7 L-3.8,2.2 L-7.1,1 M4.5,-5.7 L3.8,-2.2 L7.1,-1" fill="none"/>
        </g>`;

      const topGeoSvg = `
        <svg width="318" height="76" viewBox="0 0 318 76" xmlns="http://www.w3.org/2000/svg" style="display:block; flex-shrink:0;">
          <defs>
            <linearGradient id="tIceDeep" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#033d5c"/><stop offset="55%" stop-color="#055178"/><stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
            <linearGradient id="tIceMid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#0369a1"/>
            </linearGradient>
            <linearGradient id="tIceLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f0f9ff"/><stop offset="60%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#38bdf8"/>
            </linearGradient>
            <linearGradient id="tIceFrost" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
              <stop offset="50%" stop-color="#e0f2fe" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.9"/>
            </linearGradient>
          </defs>
          <!-- Soft frost haze backdrop -->
          <polygon points="40,0 318,0 318,76 238,54 148,38" fill="url(#tIceFrost)"/>
          <!-- Layered crystal prism cluster -->
          <polygon points="236,0 318,0 318,62 276,34" fill="url(#tIceDeep)" stroke="#ffffff" stroke-width="0.75"/>
          <polygon points="276,34 318,62 318,76 262,56" fill="#033d5c" stroke="#7dd3fc" stroke-width="0.6"/>
          <polygon points="186,0 236,0 276,34 216,30" fill="url(#tIceMid)" stroke="#e0f2fe" stroke-width="0.75"/>
          <polygon points="216,30 276,34 262,56 198,50" fill="url(#tIceLight)" stroke="#ffffff" stroke-width="0.8"/>
          <polygon points="142,0 186,0 216,30 168,38" fill="#e0f2fe" stroke="#ffffff" stroke-width="0.75"/>
          <polygon points="168,38 216,30 198,50 156,64" fill="#0284c7" opacity="0.85" stroke="#e0f2fe" stroke-width="0.6"/>
          <polygon points="198,50 262,56 228,74" fill="#7dd3fc" opacity="0.88" stroke="#ffffff" stroke-width="0.65"/>
          <polygon points="236,0 258,18 216,30" fill="#ffffff" opacity="0.22"/>
          <polygon points="276,34 300,16 318,62" fill="#38bdf8" opacity="0.18"/>
          <!-- Floating crystal prisms -->
          <polygon points="104,6 134,0 152,26 124,42" fill="url(#tIceLight)" opacity="0.9" stroke="#ffffff" stroke-width="0.7"/>
          <polygon points="134,0 152,26 124,42" fill="#7dd3fc" opacity="0.55" stroke="#ffffff" stroke-width="0.5"/>
          <polygon points="72,18 96,10 104,34 80,40" fill="#e0f2fe" opacity="0.88" stroke="#bae6fd" stroke-width="0.6"/>
          <polygon points="124,46 146,40 152,60 132,66" fill="#38bdf8" opacity="0.62" stroke="#ffffff" stroke-width="0.6"/>
          <polygon points="162,48 180,44 172,66" fill="#bae6fd" opacity="0.8" stroke="#ffffff" stroke-width="0.5"/>
          <!-- Branched snowflakes & glints -->
          ${flakeSvg(242, 19, 0.95, '#ffffff', 0.95)}
          ${flakeSvg(92, 54, 0.85, '#0284c7', 0.55)}
          ${flakeSvg(194, 38, 0.62, '#ffffff', 0.9)}
          <polygon points="292,20 294.5,24 298.5,26.5 294.5,29 292,33 289.5,29 285.5,26.5 289.5,24" fill="#ffffff" opacity="0.92"/>
          <polygon points="146,18 148,21 151,23 148,25 146,28 144,25 141,23 144,21" fill="#0ea5e9" opacity="0.7"/>
        </svg>`;

      return `
        <div class="mcb-kop-wrap" style="font-family:Inter, Arial, sans-serif; background:#ffffff; position:relative;">
          <div style="display:flex; justify-content:flex-end;">
            ${topGeoSvg}
          </div>
          <div class="mcb-kop-row" style="display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-top:-10px; padding:0 14mm 11px 14mm;">
            <div style="display:flex; align-items:flex-end; gap:13px; min-width:0;">
              <img src="${MCB_KOP_LOGO}" alt="Logo Koperasi Produsen Marindo Citra Bahari" style="height:66px; width:auto; display:block; flex-shrink:0;" />
              <div style="min-width:0; line-height:1.16;">
                <div style="font-size:12.5px; font-weight:700; color:#055178; letter-spacing:0.8px; text-transform:uppercase; line-height:1.2;">KOPERASI PRODUSEN MARINDO CITRA BAHARI</div>
                <div style="font-size:21px; font-weight:900; color:#0f172a; letter-spacing:0.2px; line-height:1.1; margin:1.5px 0 3px; white-space:nowrap;">UNIT INDUSTRI USAHA PABRIK ES</div>
                <div style="font-size:10.2px; color:#64748b; line-height:1.22; white-space:nowrap;">JL. Pallantikang, Kel. Pattuadae, Kec. Turikale, Kab. Maros, Sulsel 90514</div>
              </div>
            </div>
            <div style="display:inline-flex; flex-direction:column; align-items:stretch; gap:5px; min-width:168px; flex-shrink:0;">
              <div style="background:#055178; color:#ffffff; font-size:12px; font-weight:800; text-transform:uppercase; letter-spacing:0.6px; line-height:1.15; text-align:center; padding:6px 16px; border-radius:7px; white-space:nowrap;">${esc(title)}</div>
              ${(metaRowsHtml || extraHtml) ? `<div style="background:#f0f9ff; border:1px solid #7dd3fc; border-radius:7px; padding:4.5px 12px; text-align:center;">${metaRowsHtml}${extraHtml}</div>` : ''}
            </div>
          </div>
          <div class="mcb-kop-bar" style="height:2.5px; margin:0 14mm; background:linear-gradient(90deg, #055178 0%, #0284c7 48%, #7dd3fc 82%, #e0f2fe 100%); border-radius:2px;"></div>
        </div>`;
    }

    function printFooter() {
      const flakeSvg = (x, y, s, color, op) => `
        <g transform="translate(${x},${y}) scale(${s})" stroke="${color}" stroke-width="1.05" stroke-linecap="round" opacity="${op}">
          <line x1="0" y1="-10" x2="0" y2="10"/><line x1="-8.66" y1="-5" x2="8.66" y2="5"/><line x1="-8.66" y1="5" x2="8.66" y2="-5"/>
          <path d="M-2.8,-6.8 L0,-4.4 L2.8,-6.8 M-2.8,6.8 L0,4.4 L2.8,6.8" fill="none"/>
          <path d="M-7.1,-1 L-3.8,-2.2 L-4.5,-5.7 M7.1,1 L3.8,2.2 L4.5,5.7" fill="none"/>
          <path d="M-4.5,5.7 L-3.8,2.2 L-7.1,1 M4.5,-5.7 L3.8,-2.2 L7.1,-1" fill="none"/>
        </g>`;

      const botGeoSvg = `
        <svg width="296" height="70" viewBox="0 0 296 70" xmlns="http://www.w3.org/2000/svg" style="display:block; flex-shrink:0;">
          <defs>
            <linearGradient id="bIceDeep" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#033d5c"/><stop offset="55%" stop-color="#055178"/><stop offset="100%" stop-color="#0ea5e9"/>
            </linearGradient>
            <linearGradient id="bIceMid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
            <linearGradient id="bIceLight" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#7dd3fc"/>
            </linearGradient>
            <linearGradient id="bIceFrost" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.85"/>
              <stop offset="55%" stop-color="#e0f2fe" stop-opacity="0.65"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <polygon points="0,70 0,10 82,22 162,44 238,70" fill="url(#bIceFrost)"/>
          <polygon points="0,10 52,36 0,70" fill="#033d5c" stroke="#7dd3fc" stroke-width="0.65"/>
          <polygon points="0,70 52,36 102,70" fill="url(#bIceDeep)" stroke="#ffffff" stroke-width="0.75"/>
          <polygon points="52,36 102,16 128,46 102,70" fill="url(#bIceMid)" stroke="#ffffff" stroke-width="0.75"/>
          <polygon points="102,16 158,34 128,46" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="0.6"/>
          <polygon points="128,46 158,34 170,70 102,70" fill="#0284c7" opacity="0.86" stroke="#e0f2fe" stroke-width="0.65"/>
          <polygon points="158,34 202,52 170,70" fill="url(#bIceLight)" stroke="#ffffff" stroke-width="0.7"/>
          <polygon points="184,26 214,22 226,44 198,48" fill="#bae6fd" opacity="0.84" stroke="#ffffff" stroke-width="0.6"/>
          <polygon points="214,48 238,42 246,60 220,66" fill="#38bdf8" opacity="0.6" stroke="#ffffff" stroke-width="0.6"/>
          <polygon points="134,14 158,6 168,26 144,30" fill="#e0f2fe" opacity="0.9" stroke="#7dd3fc" stroke-width="0.5"/>
          ${flakeSvg(74, 48, 0.9, '#ffffff', 0.95)}
          ${flakeSvg(192, 22, 0.78, '#0284c7', 0.52)}
          <polygon points="34,42 36.5,46 40.5,48.5 36.5,51 34,55 31.5,51 27.5,48.5 31.5,46" fill="#ffffff" opacity="0.9"/>
        </svg>`;

      const icoTel = `<div style="width:16px; height:16px; border-radius:4.5px; background:linear-gradient(135deg, #033d5c 0%, #055178 100%); box-shadow:0 1px 2px rgba(5,81,120,0.22); display:flex; align-items:center; justify-content:center; flex-shrink:0;"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div>`;
      const icoMail = `<div style="width:16px; height:16px; border-radius:4.5px; background:linear-gradient(135deg, #0284c7 0%, #38bdf8 100%); box-shadow:0 1px 2px rgba(2,132,199,0.22); display:flex; align-items:center; justify-content:center; flex-shrink:0;"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg></div>`;
      const icoPin = `<div style="width:16px; height:16px; border-radius:4.5px; background:linear-gradient(135deg, #055178 0%, #0284c7 100%); box-shadow:0 1px 2px rgba(5,81,120,0.22); display:flex; align-items:center; justify-content:center; flex-shrink:0;"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div>`;

      return `
        <div class="mcb-foot-wrap mcb-foot-official" style="font-family:Inter, Arial, sans-serif; page-break-inside:avoid;">
          <div class="mcb-foot-line" style="height:2px; margin:0 14mm 7px 14mm; background:linear-gradient(270deg, #055178 0%, #0284c7 48%, #7dd3fc 82%, #e0f2fe 100%); border-radius:2px;"></div>
          <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:10px;">
            ${botGeoSvg}
            <div class="mcb-foot-info" style="text-align:right; padding:0 14mm 8px 0; font-size:7.4px; color:#334155; display:flex; flex-direction:column; gap:2.5px;">
              <div style="display:flex; align-items:center; justify-content:flex-end; gap:5.5px; line-height:1.2;">
                <span style="font-weight:700; color:#0f172a;">0853-4259-7234</span>${icoTel}
              </div>
              <div style="display:flex; align-items:center; justify-content:flex-end; gap:5.5px; line-height:1.2;">
                <span style="color:#0284c7; font-weight:600;">marindocitrbahari@gmail.com</span>${icoMail}
              </div>
              <div style="display:flex; align-items:center; justify-content:flex-end; gap:5.5px; line-height:1.2;">
                <div>JL. Pallantikang, Kel. Pattuadae, Kec. Turikale<br/>Kab. Maros, Sulawesi Selatan 90514</div>${icoPin}
              </div>
              <div style="font-size:6.6px; color:#94a3b8; margin-top:1px;">Dicetak: ${fmtDate(todayISO())} • Dokumen Resmi Koperasi Produsen Marindo Citra Bahari</div>
            </div>
          </div>
        </div>`;
    }

    function printFooterSimple(hideDate) {
      return `
        <div class="mcb-foot-wrap mcb-foot-simple" style="font-family:Inter, Arial, sans-serif; page-break-inside:avoid;">
          <div class="mcb-foot-simple-bar" style="${hideDate ? 'justify-content:center;' : ''}">
            <span>Dokumen Resmi Koperasi Produsen Marindo Citra Bahari</span>
            ${hideDate ? '' : `<span style="font-weight:600; color:#334155;">Dicetak: ${fmtDate(todayISO())}</span>`}
          </div>
        </div>`;
    }

    function sigRow(leftRole, leftName, rightRole, rightName) {
      return `
        <div class="sig-block" style="display:flex; justify-content:space-between; gap:24px; margin-top:26px; font-size:10px; page-break-inside:avoid;">
          <div style="width:44%; text-align:center;">
            <div style="color:#475569;">${esc(leftRole)}</div>
            <div class="sig-space"></div>
            <div style="font-weight:700; color:#0f172a;">${esc(leftName)}</div>
          </div>
          <div style="width:44%; text-align:center;">
            <div style="color:#475569;">${esc(rightRole)}</div>
            <div class="sig-space"></div>
            <div style="font-weight:700; color:#0f172a;">${esc(rightName)}</div>
          </div>
        </div>`;
    }

    let printZoomFull = false;
    function fitPrintSheetToViewport() {
      const modal = document.getElementById('print-modal');
      const wrap = document.getElementById('print-scroll-wrap');
      const stage = document.getElementById('print-zoom-stage');
      const sheet = document.getElementById('print-sheet');
      if (!modal || !wrap || !stage || !sheet || modal.classList.contains('hidden')) return;
      const sheetW = 813; // 215mm @ 96dpi
      const availW = Math.max(240, wrap.clientWidth - (window.innerWidth < 640 ? 20 : 48));
      const shouldScale = !printZoomFull && availW < sheetW;
      const scale = shouldScale ? Math.max(0.35, availW / sheetW) : 1;
      sheet.style.transform = scale < 1 ? `scale(${scale})` : 'none';
      const naturalH = sheet.scrollHeight || 1134;
      stage.style.width = Math.round(sheetW * scale) + 'px';
      stage.style.height = Math.round(naturalH * scale) + 'px';
      const zBtn = document.getElementById('btn-zoom-print');
      if (zBtn) {
        const curIco = zBtn.querySelector('svg, i');
        if (curIco) {
          const fresh = document.createElement('i');
          fresh.id = 'ico-zoom-print';
          fresh.setAttribute('data-lucide', printZoomFull ? 'minimize-2' : 'zoom-in');
          fresh.className = 'w-4 h-4';
          curIco.replaceWith(fresh);
          if (window.lucide) lucide.createIcons();
        }
        zBtn.title = printZoomFull ? 'Sesuaikan dengan layar' : 'Perbesar 100%';
      }
    }
    window.addEventListener('resize', () => fitPrintSheetToViewport());
    window.addEventListener('orientationchange', () => setTimeout(fitPrintSheetToViewport, 120));
    window.addEventListener('beforeprint', () => {
      const sheet = document.getElementById('print-sheet');
      const stage = document.getElementById('print-zoom-stage');
      if (sheet) sheet.style.transform = 'none';
      if (stage) { stage.style.width = 'auto'; stage.style.height = 'auto'; }
    });
    window.addEventListener('afterprint', () => setTimeout(fitPrintSheetToViewport, 80));

    function openPrint(html) {
      printZoomFull = false;
      const ps = document.getElementById('print-sheet');
      ps.classList.remove('mcb-single-page');
      ps.innerHTML = `<div class="mcb-print-body">${html}</div>`;
      applyAccountingRp(ps);
      const m = document.getElementById('print-modal'); m.classList.remove('hidden'); m.classList.add('flex');
      requestAnimationFrame(() => {
        fitPrintSheetToViewport();
        setTimeout(fitPrintSheetToViewport, 120);
      });
    }

    // =========================================================================
    // RENDERERS
    // =========================================================================
    function render() {
      const titles = {
        dashboard: 'Dashboard',
        stok: 'Pembongkaran & Stok Es Balok',
        penjualan: 'Penjualan Harian',
        piutang: 'Sisa Piutang & Potong Nota',
        kas: 'Arus Kas (Cash & BNI)',
        karyawan: 'Karyawan (Gaji & Kasbon)',
        kasbon: 'Buku Kasbon',
        gaji: 'Laporan Gaji Karyawan',
        master: 'Master Barang & Pembeli',
        audit: 'Tutup Buku & Audit Log'
      };
      if (state.activeView === 'karyawan') {
        state.activeView = (state.subTabs && state.subTabs.karyawan === 'kasbon') ? 'kasbon' : 'gaji';
      }
      document.getElementById('page-title').textContent = titles[state.activeView] || 'Dashboard';
      const curMonthLabel = formatMonthLabel(todayISO().slice(0, 7));
      const hSub = document.getElementById('header-active-sub');
      if (hSub) hSub.textContent = `Marindo Citra Bahari • Data Aktif: ${curMonthLabel} (1 TIR = 13 Balok)`;
      const hWrap = document.getElementById('header-month-wrap');
      if (hWrap) hWrap.title = `Periode Aktif: ${curMonthLabel}`;
      const hTxt = document.getElementById('header-month-text');
      if (hTxt) hTxt.textContent = curMonthLabel;
      document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === state.activeView));
      const isKaryawanChild = state.activeView === 'gaji' || state.activeView === 'kasbon';
      document.querySelectorAll('[data-sb-toggle="karyawan"]').forEach(b => b.classList.toggle('child-active', isKaryawanChild));
      if (isKaryawanChild && typeof setKaryawanMenuOpen === 'function') setKaryawanMenuOpen(true);
      if (typeof setActiveReportTab === 'function') {
        const repMap = { lap_harian: 'btn-daily-report', lap_bulanan: 'btn-monthly-report', lap_tahunan: 'btn-annual-report' };
        setActiveReportTab(repMap[state.activeView] || '');
      }
      state.role = 'owner';
      const _rDesk = document.getElementById('role-select-desktop');
      if (_rDesk) _rDesk.value = 'owner';
      const _rMob = document.getElementById('role-select-mobile');
      if (_rMob) _rMob.value = 'owner';

      if (charts.trend) { charts.trend.destroy(); charts.trend = null; }
      if (charts.pay) { charts.pay.destroy(); charts.pay = null; }

      const el = document.getElementById('app-content');
      if (state.activeView === 'dashboard') el.innerHTML = renderDashboard();
      else if (state.activeView === 'stok') el.innerHTML = renderStok();
      else if (state.activeView === 'penjualan') el.innerHTML = renderPenjualan();
      else if (state.activeView === 'piutang') el.innerHTML = renderPiutang();
      else if (state.activeView === 'kas') el.innerHTML = renderKas();
      else if (state.activeView === 'kasbon') el.innerHTML = renderKasbon();
      else if (state.activeView === 'gaji') el.innerHTML = renderGaji();
      else if (state.activeView === 'master') el.innerHTML = renderMaster();
      else if (state.activeView === 'audit') el.innerHTML = renderAudit();
      else if (state.activeView === 'lap_harian') { openDailyReportModal(); return; }
      else if (state.activeView === 'lap_bulanan') { openMonthlyReportModal(); return; }
      else if (state.activeView === 'lap_tahunan') { openAnnualReportModal(); return; }

      const fsumm = document.getElementById('footer-summary');
      const sbLbl = document.getElementById('sb-kpi-label');
      const sbVal = document.getElementById('sb-kpi-value');
      const sbSub = document.getElementById('sb-kpi-sub');
      const cb = computeCashBalances();
      const st = computeSalesTotals();
      const stokRowsAll = computeDailyStockRows();
      const lastStokReal = stokRowsAll.length ? stokRowsAll[stokRowsAll.length - 1].real : Number(state.stokAwal || 0);
      if (sbLbl && sbVal && sbSub) {
        if (state.role === 'mandor') {
          sbLbl.textContent = 'Stok Aktif Ice Storage';
          sbVal.textContent = `${qf(lastStokReal)} balok`;
          sbSub.textContent = `${st.count} nota tercatat`;
        } else {
          sbLbl.textContent = 'Total Kas Gabungan';
          sbVal.textContent = rp(cb.total);
          sbSub.textContent = `Stok: ${qf(lastStokReal)} balok • Piutang: ${rp(st.piutang)}`;
        }
      }
      if (fsumm) {
        fsumm.innerHTML = state.role === 'mandor'
          ? `<span class="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-600">1 TIR = 13 Balok • Data tersimpan lokal di browser</span>`
          : `
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600">Cash <strong class="text-slate-900">${rp(cb.cash)}</strong></span>
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-[#055178]">BNI <strong class="font-bold">${rp(cb.totalBank)}</strong></span>
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-red-50/70 border border-red-200/80 text-[#991b1b]">Piutang <strong class="font-bold">${rp(st.piutang)}</strong></span>
          `;
      }
      lucide.createIcons();
      applyAccountingRp(document.getElementById('app-content'));
      if (state.activeView === 'dashboard') initCharts();
      bindEvents();
    }

    function getActiveDashMonth() {
      if (state.filters && state.filters.dashMonth) return state.filters.dashMonth;
      return todayISO().slice(0, 7);
    }

    function getDashMonthData(monthKey) {
      const m = monthKey || getActiveDashMonth();
      const sales = state.sales.filter(s => s.status !== 'void' && !s.void && (s.tanggal || '').slice(0, 7) === m);
      const st = sales.reduce((a, s) => {
        a.qty += Number(s.qty || 0);
        a.total += Number(s.totalTagihan ?? s.total ?? 0);
        a.cash += Number(s.bayarCash ?? s.cash ?? 0);
        a.tf += Number(s.bayarTf ?? s.tf ?? 0);
        a.potong += Number(s.potongNota || 0);
        a.piutang += Number(s.sisaPiutang || 0);
        a.count += 1;
        return a;
      }, { qty: 0, total: 0, cash: 0, tf: 0, potong: 0, piutang: 0, count: 0 });
      const prods = state.productions.filter(p => (p.tanggal || '').slice(0, 7) === m);
      const allStockRows = computeDailyStockRows();
      const stockRows = allStockRows.filter(r => (r.tanggal || '').slice(0, 7) === m);
      return { month: m, label: formatMonthLabel(m), sales, st, prods, allStockRows, stockRows };
    }

    function renderDashboard() {
      const dm = getDashMonthData(getActiveDashMonth());
      const { month: activeMonth, label: monthLabel, st, prods, allStockRows, stockRows } = dm;
      const bal = computeCashBalances();
      const lastStock = allStockRows[allStockRows.length - 1] || { hitungan: state.stokAwal, real: state.stokAwal, selisih: 0 };
      const totalTir = prods.reduce((a, p) => a + Number(p.tir || 0), 0);
      const totalMasuk = prods.reduce((a, p) => a + Number(p.qtyBalok || 0), 0);
      const totalBonus = prods.reduce((a, p) => a + Number(p.bonus || 0), 0);
      const totalKeluar = stockRows.reduce((a, r) => a + Number(r.keluar || 0), 0);
      const avgOut = stockRows.length ? Math.round((totalKeluar / stockRows.length) * 10) / 10 : 0;
      const selisihRows = stockRows.filter(r => r.hasReal && Math.abs(Number(r.selisih || 0)) > 0.001);
      const totalSelisih = Math.round(selisihRows.reduce((a, r) => a + Number(r.selisih || 0), 0) * 10) / 10;

      // Cumulative Piutang Top 5 (all active unpaid invoices)
      const piutangMap = {};
      state.sales.filter(s => s.status !== 'void' && !s.void && Number(s.sisaPiutang || 0) > 0).forEach(s => {
        const key = (s.customerNama || s.pembeli || 'UMUM').trim().toUpperCase();
        if (!piutangMap[key]) piutangMap[key] = { pembeli: key, nominal: 0, nota: 0, qty: 0 };
        piutangMap[key].nominal += Number(s.sisaPiutang || 0);
        piutangMap[key].nota += 1;
        piutangMap[key].qty += Number(s.qty || 0);
      });
      const topPiutang = Object.values(piutangMap).sort((a, b) => b.nominal - a.nominal).slice(0, 5);
      const totalPiutangAll = Object.values(piutangMap).reduce((a, x) => a + x.nominal, 0);
      const totalNotaPiutangAll = Object.values(piutangMap).reduce((a, x) => a + x.nota, 0);

      const unpaidKasbon = state.kasbon.filter(k => k.status !== 'Lunas');
      const totalKasbon = unpaidKasbon.reduce((a, k) => a + Number(k.nominal || 0), 0);
      const isMandor = state.role === 'mandor';

      const pct = (v) => st.total > 0 ? Math.round((Number(v || 0) / st.total) * 1000) / 10 : 0;
      const channels = [
        { key: 'cash', label: 'Cash', val: st.cash, pct: pct(st.cash), color: '#10b981', text: 'text-emerald-700', bg: 'bg-emerald-50' },
        { key: 'tf', label: 'Transfer (BNI)', val: st.tf, pct: pct(st.tf), color: '#055178', text: 'text-[#055178]', bg: 'bg-sky-50' },
        { key: 'potong', label: 'Potong Nota', val: st.potong, pct: pct(st.potong), color: '#f59e0b', text: 'text-amber-700', bg: 'bg-amber-50' },
        { key: 'piutang', label: 'Sisa Piutang', val: st.piutang, pct: pct(st.piutang), color: '#991b1b', text: 'text-[#991b1b]', bg: 'bg-red-50' }
      ];

      return `
        <!-- Top Control Bar: Filter Bulan + Aksi Cepat -->
        <div class="bg-white rounded-2xl border border-slate-200/90 p-3 lg:px-4 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-2 px-2.5 h-9 rounded-xl bg-sky-50 border border-sky-100">
              <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#055178] shrink-0"></i>
              <span class="text-[11px] font-bold text-[#055178] whitespace-nowrap">Bulan</span>
              <input id="dash-month" type="month" value="${activeMonth}" class="bg-transparent text-xs font-extrabold text-slate-900 focus:outline-none cursor-pointer" />
            </div>
            <button id="btn-dash-reset-month" type="button" class="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition" title="Kembali ke bulan berjalan">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i><span>Reset</span>
            </button>
            <span class="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 pl-1">
              <span class="w-1.5 h-1.5 rounded-full ${st.count || prods.length ? 'bg-emerald-500' : 'bg-slate-300'}"></span>
              ${st.count} nota • ${prods.length} hari produksi
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button data-goto="penjualan:baru" type="button" class="h-9 px-3.5 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition"><i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Input Penjualan</span></button>
            <button data-goto="stok" type="button" class="h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition"><i data-lucide="boxes" class="w-3.5 h-3.5"></i><span>Input TIR</span></button>
            <button id="btn-dash-daily-report" type="button" class="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-[#055178] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm transition"><i data-lucide="file-text" class="w-3.5 h-3.5"></i><span>Rekapan Harian</span></button>
          </div>
        </div>

        <!-- KPI Utama -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Stok Real Terkini</span>
              <span class="w-8 h-8 rounded-xl bg-sky-50 text-[#055178] border border-sky-100 flex items-center justify-center shrink-0"><i data-lucide="snowflake" class="w-4 h-4"></i></span>
            </div>
            <div>
              <div class="text-xl lg:text-2xl font-extrabold text-slate-900 num tracking-tight">${qf(lastStock.real)} <span class="text-xs font-semibold text-slate-500">balok</span></div>
              <div class="text-[11px] text-slate-500 mt-1">Hitungan: ${qf(lastStock.hitungan)} • Selisih: <strong class="${lastStock.selisih < 0 ? 'text-[#991b1b]' : 'text-emerald-700'}">${qf(lastStock.selisih)}</strong></div>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Pembongkaran</span>
              <span class="w-8 h-8 rounded-xl bg-cyan-50 text-sky-700 border border-cyan-100 flex items-center justify-center shrink-0"><i data-lucide="factory" class="w-4 h-4"></i></span>
            </div>
            <div>
              <div class="text-xl lg:text-2xl font-extrabold text-slate-900 num tracking-tight">${qf(totalMasuk)} <span class="text-xs font-semibold text-slate-500">balok</span></div>
              <div class="text-[11px] text-slate-500 mt-1">${qf(totalTir)} TIR × 13 • Bonus: ${qf(totalBonus)}</div>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Penjualan Bulan Ini</span>
              <span class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0"><i data-lucide="trending-up" class="w-4 h-4"></i></span>
            </div>
            <div>
              <div class="text-lg lg:text-2xl font-extrabold text-slate-900 num tracking-tight">${isMandor ? qf(st.qty) + ' balok' : rp(st.total)}</div>
              <div class="text-[11px] text-slate-500 mt-1">${qf(st.qty)} balok • ${st.count} nota (${monthLabel})</div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-[#055178] to-[#033d5c] text-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold text-sky-100 uppercase tracking-wide">${isMandor ? 'Status Gudang' : 'Saldo Cash Pabrik'}</span>
              <span class="w-8 h-8 rounded-xl bg-white/15 text-white flex items-center justify-center shrink-0"><i data-lucide="wallet" class="w-4 h-4"></i></span>
            </div>
            <div>
              <div class="text-lg lg:text-2xl font-extrabold num tracking-tight">${isMandor ? 'Aktif' : rp(bal.cash)}</div>
              <div class="text-[11px] text-sky-100/90 mt-1">${isMandor ? 'Data kas khusus Admin/Owner' : `Bank BNI (TF): ${rp(bal.totalBank)}`}</div>
            </div>
          </div>
        </div>

        <!-- Grafik Arus Stok & Komposisi Pembayaran -->
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div class="xl:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-4 lg:p-5 shadow-sm flex flex-col">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pb-3 mb-3 border-b border-slate-100">
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-sky-50 text-[#055178] border border-sky-100 flex items-center justify-center shrink-0"><i data-lucide="bar-chart-3" class="w-4 h-4"></i></span>
                <div>
                  <h2 class="text-sm font-extrabold text-slate-900 tracking-tight leading-tight">Arus Stok Harian (Masuk vs Keluar)</h2>
                  <p class="text-[11px] text-slate-500 mt-0.5">${monthLabel} • Pembongkaran TIR×13 vs penjualan (balok)</p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold num shrink-0">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 text-[#055178] border border-sky-100"><span class="w-2 h-2 rounded-full bg-[#055178]"></span>Masuk ${qf(totalMasuk)}</span>
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-50 text-sky-700 border border-cyan-100"><span class="w-2 h-2 rounded-full bg-[#0ea5e9]"></span>Jual ${qf(totalKeluar)}</span>
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">Avg ${qf(avgOut)}/hr</span>
              </div>
            </div>
            ${stockRows.length ? `
              <div class="relative h-64 sm:h-72 flex-1"><canvas id="chart-trend"></canvas></div>
            ` : `
              <div class="h-64 sm:h-72 flex-1 flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 px-6">
                <div class="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-2"><i data-lucide="calendar-x" class="w-5 h-5"></i></div>
                <div class="text-xs font-bold text-slate-700">Belum ada data arus stok untuk ${monthLabel}</div>
                <p class="text-[11px] text-slate-500 mt-1">Pilih bulan lain pada filter di atas atau mulai input pembongkaran & penjualan.</p>
              </div>
            `}
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-4 lg:p-5 shadow-sm flex flex-col justify-between gap-3">
            <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div class="flex items-center gap-2.5">
                <span class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0"><i data-lucide="pie-chart" class="w-4 h-4"></i></span>
                <div>
                  <h2 class="text-sm font-extrabold text-slate-900 tracking-tight leading-tight">Komposisi Pembayaran</h2>
                  <p class="text-[11px] text-slate-500 mt-0.5">${st.count} nota aktif • ${monthLabel}</p>
                </div>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row xl:flex-col items-center gap-4 sm:gap-5 xl:gap-3 flex-1">
              ${st.total > 0 ? `
                <div class="relative h-48 w-48 sm:w-52 sm:h-52 xl:w-full xl:h-52 shrink-0">
                  <canvas id="chart-pay"></canvas>
                  <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none px-4 text-center">
                    <span class="text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none">Total Omzet</span>
                    <span class="text-xs font-extrabold text-[#055178] num mt-1.5 whitespace-nowrap leading-none">${isMandor ? qf(st.qty) + ' Blk' : rp(st.total)}</span>
                  </div>
                </div>
              ` : `
                <div class="h-36 w-full sm:w-52 sm:h-40 xl:w-full xl:h-44 shrink-0 flex flex-col items-center justify-center text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 px-4">
                  <i data-lucide="pie-chart" class="w-5 h-5 text-slate-300 mb-1.5"></i>
                  <span class="text-[11px] font-semibold text-slate-500">Belum ada penjualan di ${monthLabel}</span>
                </div>
              `}

              <div class="w-full flex-1 space-y-2 xl:space-y-1.5 pt-2 sm:pt-0 xl:pt-2 border-t sm:border-t-0 xl:border-t border-slate-100">
                ${channels.map(c => `
                  <div class="flex items-center justify-between gap-2 px-3 py-2 xl:px-2.5 xl:py-1.5 rounded-xl bg-slate-50/80 border border-slate-100 text-[11px]">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${c.color};"></span>
                      <span class="font-semibold text-slate-700 truncate">${c.label}</span>
                    </div>
                    <div class="flex items-center gap-2 shrink-0 num">
                      <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-md ${c.bg} ${c.text}">${c.pct}%</span>
                      <span class="font-bold text-slate-900">${isMandor ? '-' : rp(c.val)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Baris Aksi: Top 5 Piutang Pembeli & Kontrol/Peringatan -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200/90 p-4 lg:p-5 shadow-sm flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-xl bg-red-50 text-[#991b1b] border border-red-100 flex items-center justify-center shrink-0"><i data-lucide="clock" class="w-4 h-4"></i></span>
                <div>
                  <h3 class="text-sm font-extrabold text-slate-900 leading-tight">Top 5 Piutang Pembeli</h3>
                  <p class="text-[11px] text-slate-500 mt-0.5">${isMandor ? 'Total akumulasi nota belum lunas' : `${totalNotaPiutangAll} nota aktif • Total ${rp(totalPiutangAll)}`}</p>
                </div>
              </div>
              <button data-goto="piutang" type="button" class="text-[11px] font-bold text-[#055178] hover:underline shrink-0">Lihat Semua →</button>
            </div>
            ${isMandor ? `
              <div class="text-xs text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">Ringkasan nominal piutang khusus Admin/Owner.</div>
            ` : topPiutang.length ? `
              <div class="space-y-2">
                ${topPiutang.map((p, idx) => {
                  const share = totalPiutangAll > 0 ? Math.round((p.nominal / totalPiutangAll) * 100) : 0;
                  return `
                    <div class="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                      <span class="w-6 h-6 rounded-lg bg-white border border-slate-200 text-[11px] font-extrabold text-slate-600 flex items-center justify-center shrink-0">${idx + 1}</span>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-xs font-extrabold text-slate-900 truncate">${esc(p.pembeli)}</span>
                          <span class="text-xs font-extrabold text-[#991b1b] num shrink-0">${rp(p.nominal)}</span>
                        </div>
                        <div class="flex items-center gap-2 mt-1">
                          <div class="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden"><div class="h-full rounded-full bg-[#991b1b]" style="width:${Math.max(4, share)}%;"></div></div>
                          <span class="text-[10px] text-slate-500 num shrink-0">${p.nota} nota • ${qf(p.qty)} bl</span>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `
              <div class="text-xs text-emerald-700 font-semibold py-6 text-center bg-emerald-50/70 rounded-xl border border-emerald-100">Tidak ada piutang aktif.</div>
            `}
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/90 p-4 lg:p-5 shadow-sm flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center shrink-0"><i data-lucide="shield-alert" class="w-4 h-4"></i></span>
                <div>
                  <h3 class="text-sm font-extrabold text-slate-900 leading-tight">Kontrol & Peringatan</h3>
                  <p class="text-[11px] text-slate-500 mt-0.5">Selisih stok (${monthLabel}) & kasbon aktif</p>
                </div>
              </div>
            </div>

            <div class="space-y-2.5">
              <div class="p-3 rounded-xl border ${selisihRows.length ? 'bg-red-50/60 border-red-100' : 'bg-emerald-50/60 border-emerald-100'} flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-[11px] font-bold uppercase tracking-wide ${selisihRows.length ? 'text-[#991b1b]' : 'text-emerald-700'}">Selisih Stok (${monthLabel})</div>
                  ${selisihRows.length ? `
                    <div class="text-xs font-extrabold text-slate-900 mt-1 num">${selisihRows.length} hari tercatat selisih (${totalSelisih > 0 ? '+' : ''}${qf(totalSelisih)} balok)</div>
                    <div class="text-[11px] text-slate-600 mt-1 flex flex-wrap gap-1.5">
                      ${selisihRows.slice(0, 4).map(r => `<span class="px-1.5 py-0.5 rounded bg-white border border-red-200 text-[10.5px] font-semibold num">${fmtDate(r.tanggal).slice(0, 5)}: <strong class="${r.selisih < 0 ? 'text-[#991b1b]' : 'text-emerald-700'}">${r.selisih > 0 ? '+' : ''}${qf(r.selisih)}</strong></span>`).join('')}
                    </div>
                  ` : `
                    <div class="text-xs font-semibold text-emerald-800 mt-1">${stockRows.length ? 'Semua hari sesuai (selisih 0).' : 'Belum ada catatan stok pada bulan ini.'}</div>
                  `}
                </div>
                <button data-goto="stok" type="button" class="text-[11px] font-bold text-[#055178] hover:underline shrink-0">Cek →</button>
              </div>

              <div class="p-3 rounded-xl border ${unpaidKasbon.length ? 'bg-amber-50/70 border-amber-100' : 'bg-slate-50 border-slate-200'} flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-[11px] font-bold uppercase tracking-wide ${unpaidKasbon.length ? 'text-amber-800' : 'text-slate-500'}">Kasbon Belum Lunas</div>
                  <div class="text-xs font-extrabold text-slate-900 mt-1 num">${isMandor ? `${unpaidKasbon.length} transaksi aktif` : `${rp(totalKasbon)} (${unpaidKasbon.length} transaksi)`}</div>
                  ${!isMandor && unpaidKasbon.length ? `
                    <div class="text-[11px] text-slate-600 mt-1 truncate">${unpaidKasbon.slice(0, 4).map(k => `${esc(k.nama)}`).join(', ')}${unpaidKasbon.length > 4 ? ` +${unpaidKasbon.length - 4}` : ''}</div>
                  ` : ''}
                </div>
                ${!isMandor ? `<button data-goto="kasbon" type="button" class="text-[11px] font-bold text-[#055178] hover:underline shrink-0">Kelola →</button>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function initCharts() {
      const dm = getDashMonthData(getActiveDashMonth());
      const rows = dm.stockRows;
      const st = dm.st;
      const ctxT = document.getElementById('chart-trend');
      if (ctxT && rows.length) {
        const c2d = ctxT.getContext('2d');
        const gradIn = c2d.createLinearGradient(0, 0, 0, 280);
        gradIn.addColorStop(0, '#055178');
        gradIn.addColorStop(1, '#0e7490');
        const gradOut = c2d.createLinearGradient(0, 0, 0, 280);
        gradOut.addColorStop(0, '#0ea5e9');
        gradOut.addColorStop(1, '#7dd3fc');

        charts.trend = new Chart(ctxT, {
          type: 'bar',
          data: {
            labels: rows.map(r => r.tanggal.slice(8)),
            datasets: [
              {
                label: 'Stok Masuk (TIR×13)',
                data: rows.map(r => r.masuk),
                backgroundColor: gradIn,
                hoverBackgroundColor: '#033d5c',
                borderRadius: { topLeft: 6, topRight: 6 },
                borderSkipped: 'bottom',
                barPercentage: 0.78,
                categoryPercentage: 0.72
              },
              {
                label: 'Penjualan (Balok)',
                data: rows.map(r => r.keluar),
                backgroundColor: gradOut,
                hoverBackgroundColor: '#0284c7',
                borderRadius: { topLeft: 6, topRight: 6 },
                borderSkipped: 'bottom',
                barPercentage: 0.78,
                categoryPercentage: 0.72
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '#0f172a',
                titleColor: '#f8fafc',
                bodyColor: '#e2e8f0',
                padding: 10,
                cornerRadius: 10,
                displayColors: true,
                boxPadding: 5,
                callbacks: {
                  title: (items) => {
                    const row = rows[items[0].dataIndex];
                    return row ? `Tanggal ${fmtDate(row.tanggal)}` : '';
                  },
                  label: (item) => ` ${item.dataset.label}: ${qf(item.parsed.y)} balok`,
                  afterBody: (items) => {
                    const row = rows[items[0].dataIndex];
                    if (!row) return '';
                    const diff = Math.round((Number(row.masuk || 0) - Number(row.keluar || 0)) * 10) / 10;
                    const sign = diff > 0 ? '+' : '';
                    return `\n Selisih Harian: ${sign}${qf(diff)} balok`;
                  }
                }
              }
            },
            scales: {
              x: {
                grid: { display: false },
                border: { color: '#e2e8f0' },
                ticks: { color: '#64748b', font: { size: 10.5, weight: '600' } }
              },
              y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: '#e2e8f0', borderDash: [4, 4] },
                ticks: { color: '#64748b', font: { size: 10.5 }, padding: 6 }
              }
            }
          }
        });
      }
      const ctxP = document.getElementById('chart-pay');
      if (ctxP && st.total > 0) {
        const payVals = [st.cash, st.tf, st.potong, st.piutang];
        const totalPay = payVals.reduce((a, b) => a + Number(b || 0), 0);
        charts.pay = new Chart(ctxP, {
          type: 'doughnut',
          data: {
            labels: ['Cash', 'Transfer (BNI)', 'Potong Nota', 'Sisa Piutang'],
            datasets: [{
              data: payVals,
              backgroundColor: ['#10b981', '#055178', '#f59e0b', '#991b1b'],
              hoverOffset: 8,
              borderColor: '#ffffff',
              borderWidth: 3,
              borderRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '76%',
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '#0f172a',
                titleColor: '#f8fafc',
                bodyColor: '#e2e8f0',
                padding: 10,
                cornerRadius: 10,
                displayColors: true,
                boxPadding: 5,
                callbacks: {
                  label: (item) => {
                    const v = Number(item.parsed || 0);
                    const pctVal = totalPay > 0 ? Math.round((v / totalPay) * 1000) / 10 : 0;
                    return ` ${item.label}: ${rp(v)} (${pctVal}%)`;
                  }
                }
              }
            }
          }
        });
      }
    }

    // --- PEMBONGKARAN & STOK (TIR x 13 + BONUS + RUSAK + REAL STOK) ---
    function getActiveStokMonth() {
      if (state.filters && state.filters.stokMonth === 'ALL') return '';
      if (state.filters && state.filters.stokMonth) return state.filters.stokMonth;
      return todayISO().slice(0, 7);
    }

    function getFilteredStokRows() {
      const f = state.filters || {};
      const activeYm = getActiveStokMonth();
      const allRows = computeDailyStockRows();
      let prevBal = Number(state.stokAwal || 0);
      const before = activeYm ? allRows.filter(r => String(r.tanggal || '').slice(0, 7) < activeYm) : [];
      if (before.length) prevBal = before[before.length - 1].real;
      const rows = allRows.filter(r => {
        if (activeYm && !String(r.tanggal || '').startsWith(activeYm)) return false;
        if (f.stokFilter === 'DIFF' && Number(r.selisih || 0) === 0) return false;
        if (f.stokFilter === 'OK' && Number(r.selisih || 0) !== 0) return false;
        return true;
      });
      return { rows, prevBal, activeYm };
    }

    function formatMonthUpper(ym) {
      if (!ym) return 'SEMUA BULAN';
      if (!ym.includes('-')) return ym;
      const [yy, mm] = ym.split('-');
      const mNames = ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
      return `${mNames[Number(mm) - 1] || mm} ${yy}`;
    }

    function renderStok() {
      const f = state.filters || {};
      const { rows, prevBal, activeYm } = getFilteredStokRows();
      const can = canEdit('stok');
      const totTir = rows.reduce((a, r) => a + r.tir, 0);
      const totIn = rows.reduce((a, r) => a + r.masuk, 0);
      const totOut = rows.reduce((a, r) => a + r.keluar, 0);
      const totBonus = rows.reduce((a, r) => a + r.bonus, 0);
      const totRusak = rows.reduce((a, r) => a + r.rusak, 0);
      const totSelisih = Math.round(rows.reduce((a, r) => a + r.selisih, 0) * 10) / 10;
      const last = rows[rows.length - 1] || { hitungan: prevBal, real: prevBal, selisih: 0 };
      const monthLabel = formatMonthUpper(activeYm);

      return `
        <div class="space-y-4">
          <!-- Input Form (Compact Full-Width Row) -->
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Input Pembongkaran Harian (TIR)</h2>
                <p class="text-[11px] text-slate-500">1 TIR = 13 Balok • Jika tanggal sudah ada, data otomatis diperbarui.</p>
              </div>
            </div>
            ${!can ? `<div class="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg">Mode <strong>${esc(state.role)}</strong> hanya baca.</div>` : `
            <form id="form-tir" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5 items-end text-xs">
              <div class="min-w-0">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Tanggal</label>
                <input type="date" name="tanggal" value="${todayISO()}" required class="w-full min-w-0 h-9 border border-slate-300 bg-white rounded-lg px-2.5 text-xs font-semibold text-[#055178]" />
              </div>
              <div class="min-w-0">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Jumlah TIR</label>
                <input id="inp-tir" type="number" step="0.5" min="0" name="tir" value="16" required class="w-full h-9 border border-slate-300 rounded-lg px-2.5 num" />
              </div>
              <div class="min-w-0">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Balok (×13)</label>
                <input id="inp-balok" type="number" readonly value="208" class="w-full h-9 border border-slate-200 bg-slate-50 rounded-lg px-2.5 font-bold text-[#055178] num" />
              </div>
              <div class="min-w-0">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Rusak</label>
                <input type="number" step="0.5" min="0" name="rusak" value="0" class="w-full h-9 border border-slate-300 rounded-lg px-2.5 num" />
              </div>
              <div class="min-w-0">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Bonus (Balok)</label>
                <input type="number" step="0.5" min="0" name="bonus" value="0" class="w-full h-9 border border-slate-300 rounded-lg px-2.5 num" />
              </div>
              <div class="min-w-0">
                <label class="block text-[11px] font-semibold text-slate-600 mb-1">Real Stok (Opsional)</label>
                <input type="number" step="0.5" name="realStok" placeholder="= Hitungan" class="w-full h-9 border border-slate-300 rounded-lg px-2.5 num" />
              </div>
              <button type="submit" class="col-span-2 sm:col-span-3 lg:col-span-1 h-9 px-4 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white font-bold shadow-sm whitespace-nowrap">Simpan</button>
            </form>`}
          </div>

          <!-- Filter Bar (Same style as Penjualan Harian) -->
          <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1 text-[11px] text-slate-600">
                <span class="font-semibold mr-0.5">Bulan:</span>
                <button id="btn-stok-prev-month" type="button" class="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-sky-50 hover:border-[#055178] text-[#055178] inline-flex items-center justify-center transition" title="Bulan sebelumnya" aria-label="Bulan sebelumnya"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
                <input id="f-stok-month" type="month" value="${esc(activeYm)}" class="h-8 border border-slate-300 bg-white rounded-lg px-2.5 text-xs font-semibold text-[#055178]" />
                <button id="btn-stok-next-month" type="button" class="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-sky-50 hover:border-[#055178] text-[#055178] inline-flex items-center justify-center transition" title="Bulan berikutnya" aria-label="Bulan berikutnya"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
              </div>
              <button id="btn-stok-all-month" type="button" class="h-8 px-2.5 rounded-lg border text-xs font-semibold transition ${!activeYm ? 'bg-[#055178] border-[#055178] text-white shadow-sm' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}">Semua Bulan</button>
              <select id="f-stok-filter" class="h-8 border border-slate-300 bg-white rounded-lg px-2.5 text-xs">
                <option value="ALL" ${(f.stokFilter || 'ALL') === 'ALL' ? 'selected' : ''}>Semua Hari</option>
                <option value="DIFF" ${f.stokFilter === 'DIFF' ? 'selected' : ''}>Ada Selisih</option>
                <option value="OK" ${f.stokFilter === 'OK' ? 'selected' : ''}>Sesuai (0)</option>
              </select>
              <button id="btn-reset-stok-filter" type="button" class="h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">Reset</button>
              <span class="text-[11px] text-slate-500 font-medium hidden sm:inline">${esc(monthLabel)} • <strong class="text-slate-800">${rows.length}</strong> hari</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button id="btn-prt-stok" type="button" class="px-3 py-1.5 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"><i data-lucide="printer" class="w-3.5 h-3.5"></i>Cetak F4</button>
              <button id="btn-exp-stok" type="button" class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 flex items-center gap-1.5"><i data-lucide="download" class="w-3.5 h-3.5"></i>Ekspor CSV</button>
            </div>
          </div>

          <!-- KPI Strip -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center num">
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Total TIR</div><div class="text-sm font-extrabold text-slate-900 mt-0.5">${qf(totTir)}</div></div>
            <div class="bg-sky-50/80 rounded-xl p-2.5 border border-sky-200/80 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#055178]">Total Masuk</div><div class="text-sm font-extrabold text-[#055178] mt-0.5">${qf(totIn)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-slate-600">Total Jual</div><div class="text-sm font-bold text-slate-900 mt-0.5">${qf(totOut)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#991b1b]">Rusak</div><div class="text-sm font-bold text-[#991b1b] mt-0.5">${qf(totRusak)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-amber-700">Bonus</div><div class="text-sm font-bold text-amber-700 mt-0.5">${qf(totBonus)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold ${totSelisih < 0 ? 'text-[#991b1b]' : 'text-emerald-700'}">Selisih</div><div class="text-sm font-extrabold ${totSelisih < 0 ? 'text-[#991b1b]' : 'text-emerald-700'} mt-0.5">${qf(totSelisih)}</div></div>
          </div>

          <!-- Full-Width Table -->
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Rekap Stok Es Balok Harian — ${esc(monthLabel)}</h2>
                <p class="text-[11px] text-slate-500">Sisa Awal Bulan: <strong>${qf(prevBal)} balok</strong> • Rumus: Awal + (TIR×13) − Jual − Rusak − Bonus</p>
              </div>
            </div>
            <div class="overflow-x-auto max-h-[580px] overflow-y-auto rounded-xl border border-slate-200">
              <table class="w-full text-[11.5px] border-collapse">
                <thead class="sticky top-0 z-10 bg-[#055178] text-white shadow-sm">
                  <tr>
                    <th class="py-2 px-2.5 text-center border-r border-[#043e5d]">Tanggal</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">TIR</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">Masuk</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">Jual</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">Rusak</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">Bonus</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">Hitungan</th>
                    <th class="py-2 px-2 text-center border-r border-[#043e5d]">Real</th>
                    <th class="py-2 px-2 text-center ${can ? 'border-r border-[#043e5d]' : ''}">Selisih</th>
                    ${can ? `<th class="py-2 px-2.5 text-center">Aksi</th>` : ''}
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${rows.length === 0 ? `<tr><td colspan="${can ? 10 : 9}" class="py-8 text-center text-slate-400">Belum ada data pembongkaran sesuai filter.</td></tr>` : rows.map((r, i) => `<tr class="${r.selisih < 0 ? 'bg-red-50/60' : (i % 2 === 1 ? 'bg-slate-50/60' : 'bg-white')}">
                    <td class="py-2 px-2.5 whitespace-nowrap text-center font-medium">${esc(fmtDate(r.tanggal))}</td>
                    <td class="py-2 px-2 text-center">${qf(r.tir)}</td>
                    <td class="py-2 px-2 text-center font-semibold text-[#055178]">${qf(r.masuk)}</td>
                    <td class="py-2 px-2 text-center">${qf(r.keluar)}</td>
                    <td class="py-2 px-2 text-center">${r.rusak ? qf(r.rusak) : '-'}</td>
                    <td class="py-2 px-2 text-center text-amber-700">${r.bonus ? qf(r.bonus) : '-'}</td>
                    <td class="py-2 px-2 text-center font-semibold">${qf(r.hitungan)}</td>
                    <td class="py-2 px-2 text-center font-semibold">${qf(r.real)}</td>
                    <td class="py-2 px-2 text-center font-bold ${r.selisih < 0 ? 'text-[#991b1b]' : 'text-emerald-700'}">${qf(r.selisih)}</td>
                    ${can ? `<td class="py-2 px-2.5 text-center whitespace-nowrap"><button data-edit-stok="${r.tanggal}" type="button" class="w-7 h-7 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center justify-center transition" title="Edit Pembongkaran" aria-label="Edit Pembongkaran"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button></td>` : ''}
                  </tr>`).join('')}
                </tbody>
                <tfoot class="bg-slate-100 font-bold text-slate-900 border-t-2 border-[#055178] num">
                  <tr>
                    <td class="py-2 px-2.5 text-center text-[#055178]">TOTAL</td>
                    <td class="py-2 px-2 text-center">${qf(totTir)}</td>
                    <td class="py-2 px-2 text-center text-[#055178]">${qf(totIn)}</td>
                    <td class="py-2 px-2 text-center">${qf(totOut)}</td>
                    <td class="py-2 px-2 text-center">${qf(totRusak)}</td>
                    <td class="py-2 px-2 text-center text-amber-700">${qf(totBonus)}</td>
                    <td class="py-2 px-2 text-center">${qf(last.hitungan)}</td>
                    <td class="py-2 px-2 text-center">${qf(last.real)}</td>
                    <td class="py-2 px-2 text-center ${totSelisih < 0 ? 'text-[#991b1b]' : 'text-emerald-700'}">${qf(totSelisih)}</td>
                    ${can ? `<td class="py-2 px-2.5 text-center">-</td>` : ''}
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    // --- PENJUALAN HARIAN (SUPPORT 0.5 QTY & POTONG NOTA) ---
    function getActiveSalesMonth() {
      if (state.filters && state.filters.salesMonth) return state.filters.salesMonth;
      return todayISO().slice(0, 7);
    }

    function getFilteredSales() {
      const f = state.filters || {};
      const activeYm = getActiveSalesMonth();
      return state.sales.filter(s => {
        if (f.salesKet && f.salesKet !== 'ALL' && s.status !== 'void') {
          if (f.salesKet === 'CASH' && s.bayarCash <= 0) return false;
          if (f.salesKet === 'TF' && s.bayarTf <= 0) return false;
          if (f.salesKet === 'POTONG' && s.potongNota <= 0) return false;
          if (f.salesKet === 'PIUTANG' && s.sisaPiutang <= 0) return false;
        }
        if (activeYm && !String(s.tanggal || '').startsWith(activeYm)) return false;
        if (f.salesSearch) {
          const q = f.salesSearch.toLowerCase();
          if (!String(s.customerNama || '').toLowerCase().includes(q) && !String(s.noNota || '').toLowerCase().includes(q)) return false;
        }
        return true;
      });
    }

    function buildSalesRekapGrouped(salesArr) {
      const active = salesArr.filter(s => s.status !== 'void').slice().sort((a, b) => {
        if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
        return String(a.noNota || '').localeCompare(String(b.noNota || ''));
      });
      const groupsMap = new Map();
      active.forEach(s => {
        if (!groupsMap.has(s.tanggal)) groupsMap.set(s.tanggal, []);
        groupsMap.get(s.tanggal).push(s);
      });
      const groups = [];
      let gQty = 0, gTotal = 0, gCash = 0, gTf = 0, gPotong = 0, gPiutang = 0, gCount = 0;
      groupsMap.forEach((rows, tgl) => {
        const sub = { qty: 0, total: 0, cash: 0, tf: 0, potong: 0, piutang: 0 };
        rows.forEach(r => {
          sub.qty += Number(r.qty || 0);
          sub.total += Number(r.totalTagihan || 0);
          sub.cash += Number(r.bayarCash || 0);
          sub.tf += Number(r.bayarTf || 0);
          sub.potong += Number(r.potongNota || 0);
          sub.piutang += Number(r.sisaPiutang || 0);
        });
        gQty += sub.qty; gTotal += sub.total; gCash += sub.cash; gTf += sub.tf; gPotong += sub.potong; gPiutang += sub.piutang; gCount += rows.length;
        groups.push({ tanggal: tgl, rows, sub });
      });
      return { groups, grand: { count: gCount, qty: gQty, total: gTotal, cash: gCash, tf: gTf, potong: gPotong, piutang: gPiutang } };
    }

    function getSalesFilterLabel() {
      const f = state.filters || {};
      const activeYm = getActiveSalesMonth();
      const parts = [];
      if (activeYm) {
        const [yy, mm] = activeYm.split('-');
        const mNames = ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
        parts.push(`BULAN: ${mNames[Number(mm) - 1] || mm} ${yy}`);
      }
      if (f.salesKet && f.salesKet !== 'ALL') parts.push(`SALURAN: ${f.salesKet === 'POTONG' ? 'POTONG NOTA' : f.salesKet}`);
      if (f.salesSearch) parts.push(`PEMBELI: ${String(f.salesSearch).toUpperCase()}`);
      return parts.length ? parts.join(' • ') : 'SEMUA DATA PENJUALAN';
    }

    function renderPenjualan() {
      const tab = state.subTabs.penjualan;
      const can = canEdit('penjualan');
      const f = state.filters;
      const filtered = getFilteredSales();
      const list = filtered.slice().reverse();
      const salesView = f.salesView || 'rekap';
      const rekap = buildSalesRekapGrouped(filtered);

      return `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="inline-flex bg-white p-1 rounded-xl border border-slate-200 gap-1">
            <button data-subtab="penjualan:baru" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${tab==='baru'?'bg-[#055178] text-white':'text-slate-600'}">Input Nota</button>
            <button data-subtab="penjualan:riwayat" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${tab==='riwayat'?'bg-[#055178] text-white':'text-slate-600'}">Riwayat (${state.sales.length})</button>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${tab === 'riwayat' ? `<button id="btn-print-sales-rekap" type="button" class="px-3 py-1.5 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"><i data-lucide="printer" class="w-3.5 h-3.5"></i>Cetak Rekap F4</button>` : ''}
            <button id="btn-exp-sales" class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700 flex items-center gap-1.5"><i data-lucide="download" class="w-3.5 h-3.5"></i>Ekspor CSV</button>
          </div>
        </div>

        ${tab === 'baru' ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 lg:p-5 shadow-sm space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Input Nota Penjualan Multi-Baris</h2>
                <p class="text-[11px] text-slate-500">Catat banyak pembeli sekaligus dalam satu tanggal (seperti baris Excel). Mendukung QTY pecahan <strong>0,5</strong>.</p>
              </div>
              <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                <label for="multi-sale-date" class="text-[11px] font-bold text-slate-600">Tanggal:</label>
                <input id="multi-sale-date" type="date" value="${todayISO()}" class="bg-transparent text-xs font-bold text-[#055178] focus:outline-none" />
              </div>
            </div>

            ${!can ? `<div class="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg">Mode <strong>${esc(state.role)}</strong> hanya baca.</div>` : `
            <datalist id="cust-datalist">${state.customers.map(c => `<option value="${esc(c.nama)}"></option>`).join('')}</datalist>
            <div class="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div class="hidden md:grid md:grid-cols-[minmax(0,1.75fr)_minmax(0,2.35fr)_minmax(0,0.68fr)_minmax(0,0.92fr)_minmax(0,1fr)_minmax(0,1.65fr)_2.25rem] gap-2.5 items-center bg-slate-50 border-b border-slate-200 px-3 py-2.5 text-[11px] uppercase tracking-wider font-semibold text-slate-500 text-center">
                <div>Pembeli / Kapal</div>
                <div>Barang</div>
                <div>QTY</div>
                <div>Harga (Rp)</div>
                <div>Subtotal</div>
                <div>Pembayaran</div>
                <div>Aksi</div>
              </div>
              <div id="multi-sale-rows" class="divide-y divide-slate-100"></div>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button type="button" id="btn-add-sale-row" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1">+ Tambah Baris</button>
              <button type="button" id="btn-add-5-rows" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold">+ 5 Baris</button>
              <button type="button" id="btn-clear-rows" class="px-3 py-1.5 rounded-lg text-slate-500 hover:bg-slate-100 text-xs font-medium">Kosongkan</button>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                <div class="bg-white rounded-xl p-2.5 border border-slate-200"><div class="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Total QTY</div><div id="ms-tot-qty" class="text-sm font-extrabold text-slate-900 num mt-0.5">0</div></div>
                <div class="bg-emerald-50/80 rounded-xl p-2.5 border border-emerald-200/70"><div class="text-[10px] uppercase tracking-wider font-semibold text-emerald-700">Cash</div><div id="ms-tot-cash" class="text-sm font-bold text-emerald-800 num mt-0.5">Rp 0</div></div>
                <div class="bg-sky-50/80 rounded-xl p-2.5 border border-sky-200/70"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#055178]">TF BNI</div><div id="ms-tot-tf" class="text-sm font-bold text-[#055178] num mt-0.5">Rp 0</div></div>
                <div class="bg-amber-50/80 rounded-xl p-2.5 border border-amber-200/70"><div class="text-[10px] uppercase tracking-wider font-semibold text-amber-700">Potong Nota</div><div id="ms-tot-potong" class="text-sm font-bold text-amber-800 num mt-0.5">Rp 0</div></div>
                <div class="bg-red-50/80 rounded-xl p-2.5 border border-red-200/70 col-span-2 sm:col-span-1"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#991b1b]">Piutang</div><div id="ms-tot-piutang" class="text-sm font-bold text-[#991b1b] num mt-0.5">Rp 0</div></div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div class="text-sm font-bold text-slate-800">Grand Total: <span id="ms-grand-total" class="text-lg font-extrabold text-[#055178] num">Rp 0</span></div>
                <button type="button" id="btn-save-multi-sales" class="px-5 py-2.5 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-bold shadow-sm">Simpan Semua Nota (0)</button>
              </div>
            </div>`}
          </div>
        ` : `
          <div class="bg-white rounded-2xl border border-slate-200 p-3 space-y-2.5 shadow-sm">
            <div class="flex flex-wrap gap-2 items-center">
              <input id="f-sales-search" value="${esc(f.salesSearch || '')}" placeholder="Cari pembeli / no. nota..." class="border border-slate-300 rounded-lg px-3 py-1.5 text-xs flex-1 min-w-[160px]" />
              <div class="flex items-center gap-1.5 text-[11px] text-slate-600">
                <span class="font-semibold">Bulan:</span>
                <input id="f-sales-month" type="month" value="${esc(getActiveSalesMonth())}" class="border border-slate-300 bg-white rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#055178]" />
              </div>
              <select id="f-sales-ket" class="border border-slate-300 rounded-lg px-2 py-1.5 text-xs">
                <option value="ALL" ${f.salesKet==='ALL'?'selected':''}>Semua Saluran</option>
                <option value="CASH" ${f.salesKet==='CASH'?'selected':''}>Cash</option>
                <option value="TF" ${f.salesKet==='TF'?'selected':''}>TF</option>
                <option value="POTONG" ${f.salesKet==='POTONG'?'selected':''}>Potong Nota</option>
                <option value="PIUTANG" ${f.salesKet==='PIUTANG'?'selected':''}>Piutang</option>
              </select>
              <button id="btn-reset-sales-filter" type="button" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">Reset</button>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
              <div class="inline-flex bg-slate-100 p-0.5 rounded-lg gap-0.5 text-[11px]">
                <button data-sales-view="rekap" type="button" class="px-2.5 py-1 rounded-md font-semibold transition ${salesView==='rekap'?'bg-[#055178] text-white shadow-sm':'text-slate-600 hover:text-slate-900'}">Rekap Per Hari</button>
                <button data-sales-view="list" type="button" class="px-2.5 py-1 rounded-md font-semibold transition ${salesView==='list'?'bg-[#055178] text-white shadow-sm':'text-slate-600 hover:text-slate-900'}">Daftar Nota</button>
              </div>
              <div class="text-[11px] text-slate-500 font-medium">${esc(getSalesFilterLabel())} • <strong class="text-slate-800">${rekap.groups.length}</strong> hari • <strong class="text-slate-800">${rekap.grand.count}</strong> nota aktif</div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center num">
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Total QTY</div><div class="text-sm font-extrabold text-slate-900 mt-0.5">${qf(rekap.grand.qty)}</div></div>
            <div class="bg-sky-50/80 rounded-xl p-2.5 border border-sky-200/80 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#055178]">Total Penjualan</div><div class="text-sm font-extrabold text-[#055178] mt-0.5">${rp(rekap.grand.total)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-emerald-700">Cash</div><div class="text-sm font-bold text-slate-900 mt-0.5">${rp(rekap.grand.cash)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#055178]">TF BNI</div><div class="text-sm font-bold text-[#055178] mt-0.5">${rp(rekap.grand.tf)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-amber-700">Potong Nota</div><div class="text-sm font-bold text-slate-900 mt-0.5">${rp(rekap.grand.potong)}</div></div>
            <div class="bg-white rounded-xl p-2.5 border border-slate-200 shadow-sm"><div class="text-[10px] uppercase tracking-wider font-semibold text-[#991b1b]">Piutang</div><div class="text-sm font-bold text-[#991b1b] mt-0.5">${rp(rekap.grand.piutang)}</div></div>
          </div>

          ${salesView === 'rekap' ? `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table class="w-full text-[11px] num border-collapse">
              <thead class="sticky top-0 z-10 bg-[#055178] text-white shadow-sm">
                <tr>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Tanggal</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Nama Pembeli</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Nama Barang</th>
                  <th class="py-2 px-1.5 text-center border-r border-[#043e5d]">QTY</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Harga</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Total</th>
                  <th class="py-2 px-1.5 text-center border-r border-[#043e5d]">Ket</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Cash</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">TF</th>
                  <th class="py-2 px-2 text-center border-r border-[#043e5d]">Potong Nota</th>
                  <th class="py-2 px-2 text-center">Piutang</th>
                </tr>
              </thead>
              <tbody>
                ${rekap.groups.length === 0 ? `<tr><td colspan="11" class="py-8 text-center text-slate-400">Belum ada data penjualan sesuai filter.</td></tr>` : rekap.groups.map(g => `
                  ${g.rows.map((s, idx) => `
                    <tr class="${idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'} border-b border-slate-200">
                      ${idx === 0 ? `<td rowspan="${g.rows.length + 1}" class="py-1.5 px-2 text-center align-middle font-bold text-slate-800 bg-slate-50 border-r border-slate-300 border-b border-slate-300 whitespace-nowrap">${esc(fmtDate(g.tanggal))}</td>` : ''}
                      <td class="py-1.5 px-2 font-semibold text-slate-900 border-r border-slate-200 whitespace-nowrap">${esc(s.customerNama)}</td>
                      <td class="py-1.5 px-2 text-slate-700 border-r border-slate-200 whitespace-nowrap">${esc(getSaleItemLabel(s))}</td>
                      <td class="py-1.5 px-1.5 text-center font-medium border-r border-slate-200">${qf(s.qty)}</td>
                      <td class="py-1.5 px-2 text-right border-r border-slate-200 whitespace-nowrap">${rp(s.hargaSatuan)}</td>
                      <td class="py-1.5 px-2 text-right font-semibold text-slate-900 border-r border-slate-200 whitespace-nowrap">${rp(s.totalTagihan)}</td>
                      <td class="py-1.5 px-1.5 text-center font-bold text-[10px] border-r border-slate-200 whitespace-nowrap">${getSaleKet(s)}</td>
                      <td class="py-1.5 px-2 text-right border-r border-slate-200 whitespace-nowrap">${s.bayarCash ? rp(s.bayarCash) : '-'}</td>
                      <td class="py-1.5 px-2 text-right border-r border-slate-200 whitespace-nowrap text-[#055178]">${s.bayarTf ? rp(s.bayarTf) : '-'}</td>
                      <td class="py-1.5 px-2 text-right border-r border-slate-200 whitespace-nowrap">${s.potongNota ? rp(s.potongNota) : '-'}</td>
                      <td class="py-1.5 px-2 text-right whitespace-nowrap ${s.sisaPiutang ? 'text-[#991b1b] font-semibold' : 'text-slate-400'}">${s.sisaPiutang ? rp(s.sisaPiutang) : '-'}</td>
                    </tr>`).join('')}
                  <tr class="bg-sky-100/90 text-[#055178] font-extrabold border-b-2 border-[#055178]/40">
                    <td colspan="2" class="py-1.5 px-2 text-center tracking-wide border-r border-sky-200">JUMLAH</td>
                    <td class="py-1.5 px-1.5 text-center border-r border-sky-200">${qf(g.sub.qty)}</td>
                    <td class="py-1.5 px-2 text-center border-r border-sky-200">-</td>
                    <td class="py-1.5 px-2 text-right border-r border-sky-200 whitespace-nowrap">${rp(g.sub.total)}</td>
                    <td class="py-1.5 px-1.5 text-center border-r border-sky-200">-</td>
                    <td class="py-1.5 px-2 text-right border-r border-sky-200 whitespace-nowrap">${g.sub.cash ? rp(g.sub.cash) : '-'}</td>
                    <td class="py-1.5 px-2 text-right border-r border-sky-200 whitespace-nowrap">${g.sub.tf ? rp(g.sub.tf) : '-'}</td>
                    <td class="py-1.5 px-2 text-right border-r border-sky-200 whitespace-nowrap">${g.sub.potong ? rp(g.sub.potong) : '-'}</td>
                    <td class="py-1.5 px-2 text-right whitespace-nowrap ${g.sub.piutang ? 'text-[#991b1b]' : ''}">${g.sub.piutang ? rp(g.sub.piutang) : '-'}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot class="bg-[#055178] text-white font-extrabold">
                <tr>
                  <td colspan="3" class="py-2 px-2 text-center border-r border-[#043e5d]">TOTAL KESELURUHAN (${rekap.grand.count} NOTA / ${rekap.groups.length} HARI)</td>
                  <td class="py-2 px-1.5 text-center border-r border-[#043e5d]">${qf(rekap.grand.qty)}</td>
                  <td class="py-2 px-2 text-center border-r border-[#043e5d]">-</td>
                  <td class="py-2 px-2 text-right border-r border-[#043e5d] whitespace-nowrap">${rp(rekap.grand.total)}</td>
                  <td class="py-2 px-1.5 text-center border-r border-[#043e5d]">-</td>
                  <td class="py-2 px-2 text-right border-r border-[#043e5d] whitespace-nowrap">${rp(rekap.grand.cash)}</td>
                  <td class="py-2 px-2 text-right border-r border-[#043e5d] whitespace-nowrap">${rp(rekap.grand.tf)}</td>
                  <td class="py-2 px-2 text-right border-r border-[#043e5d] whitespace-nowrap">${rp(rekap.grand.potong)}</td>
                  <td class="py-2 px-2 text-right whitespace-nowrap">${rp(rekap.grand.piutang)}</td>
                </tr>
              </tfoot>
            </table>
            </div>
          </div>
          ` : `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="overflow-x-auto max-h-[560px] overflow-y-auto">
            <table class="w-full text-[11.5px]">
              <thead class="sticky top-0 z-10 bg-slate-50 text-slate-600 border-b border-slate-200 shadow-sm">
                <tr>
                  <th class="py-2 px-2 text-center">Tanggal</th><th class="py-2 px-2 text-center">Pembeli</th><th class="py-2 px-2 text-center">QTY</th>
                  <th class="py-2 px-2 text-center">Total</th><th class="py-2 px-2 text-center">Cash</th><th class="py-2 px-2 text-center">TF</th>
                  <th class="py-2 px-2 text-center">Potong</th><th class="py-2 px-2 text-center">Piutang</th><th class="py-2 px-2 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 num">
                ${list.length === 0 ? `<tr><td colspan="9" class="py-8 text-center text-slate-400">Belum ada transaksi penjualan sesuai filter.</td></tr>` : list.slice(0, 200).map(s => `<tr class="${s.status==='void'?'opacity-50 line-through':''}">
                  <td class="py-2 px-2 whitespace-nowrap">${esc(fmtDate(s.tanggal))}</td>
                  <td class="py-2 px-2 font-semibold text-slate-900">${esc(s.customerNama)}</td>
                  <td class="py-2 px-2 text-center">${qf(s.qty)}</td>
                  <td class="py-2 px-2 text-right font-semibold whitespace-nowrap">${rp(s.totalTagihan)}</td>
                  <td class="py-2 px-2 text-right text-emerald-700 whitespace-nowrap">${s.bayarCash?rp(s.bayarCash):'-'}</td>
                  <td class="py-2 px-2 text-right text-[#055178] whitespace-nowrap">${s.bayarTf?rp(s.bayarTf):'-'}</td>
                  <td class="py-2 px-2 text-right text-amber-700 whitespace-nowrap">${s.potongNota?rp(s.potongNota):'-'}</td>
                  <td class="py-2 px-2 text-right text-[#991b1b] font-semibold whitespace-nowrap">${s.sisaPiutang?rp(s.sisaPiutang):'-'}</td>
                  <td class="py-2 px-2 text-center whitespace-nowrap">
                    <div class="inline-flex items-center justify-center gap-1">
                      <button data-print-nota="${s.id}" type="button" class="w-7 h-7 rounded-md bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 inline-flex items-center justify-center transition" title="Cetak F4" aria-label="Cetak F4"><i data-lucide="printer" class="w-3.5 h-3.5"></i></button>
                      <button data-copy-nota="${s.id}" type="button" class="w-7 h-7 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 inline-flex items-center justify-center transition" title="Salin WA" aria-label="Salin WA"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i></button>
                      ${s.status!=='void'&&can?`<button data-edit-sale="${s.id}" type="button" class="w-7 h-7 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center justify-center transition" title="Edit Nota" aria-label="Edit Nota"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>`:`<span class="w-7 h-7 inline-flex items-center justify-center text-[10px] text-slate-300 select-none">-</span>`}
                      ${s.status!=='void'&&s.sisaPiutang>0&&can?`<button data-pay-sale="${s.id}" type="button" class="w-7 h-7 rounded-md bg-emerald-600 hover:bg-[#055178] text-white inline-flex items-center justify-center shadow-sm transition" title="Lunasi Piutang" aria-label="Lunasi Piutang"><i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i></button>`:`<span class="w-7 h-7 inline-flex items-center justify-center text-[10px] text-slate-300 select-none">-</span>`}
                      ${s.status==='void'&&can?`<button data-restore-sale="${s.id}" type="button" class="w-7 h-7 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center justify-center transition" title="Pulihkan Nota" aria-label="Pulihkan Nota"><i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i></button>`:(s.status!=='void'&&can?`<button data-void-sale="${s.id}" type="button" class="w-7 h-7 rounded-md bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 inline-flex items-center justify-center transition" title="Void Nota" aria-label="Void Nota"><i data-lucide="ban" class="w-3.5 h-3.5"></i></button>`:`<span class="w-7 h-7 inline-flex items-center justify-center text-[10px] text-slate-300 select-none">-</span>`)}
                    </div>
                  </td>
                </tr>`).join('')}
              </tbody>
            </table>
            </div>
          </div>
          `}
        `}
      `;
    }

    // --- SISA PIUTANG & POTONG NOTA ---
    function getActivePiutangMonth() {
      const m = state.filters && state.filters.piutangMonth;
      if (!m || m === 'ALL') return '';
      return m;
    }

    function renderPiutang() {
      const activeYm = getActivePiutangMonth();
      const monthLabel = formatMonthUpper(activeYm);
      const matchMonth = (tgl) => !activeYm || String(tgl || '').startsWith(activeYm);

      const grouped = computePiutangByBuyer(activeYm);
      const totQty = grouped.reduce((a, b) => a + b.qty, 0);
      const totNom = grouped.reduce((a, b) => a + b.nominal, 0);
      const totNotaPiutang = grouped.reduce((a, b) => a + b.count, 0);

      const potongList = state.sales.filter(s => s.status !== 'void' && s.potongNota > 0 && matchMonth(s.tanggal)).slice().reverse();
      const totPotong = potongList.reduce((a, s) => a + s.potongNota, 0);
      const totPotongQty = potongList.reduce((a, s) => a + Number(s.qty || 0), 0);

      // Group Potong Nota by buyer so both top cards have symmetric heights
      const potongMap = {};
      potongList.forEach(s => {
        if (!potongMap[s.customerNama]) potongMap[s.customerNama] = { nama: s.customerNama, count: 0, qty: 0, nominal: 0 };
        potongMap[s.customerNama].count += 1;
        potongMap[s.customerNama].qty += Number(s.qty || 0);
        potongMap[s.customerNama].nominal += Number(s.potongNota || 0);
      });
      const potongGrouped = Object.values(potongMap).sort((a, b) => b.nominal - a.nominal);

      const detailTab = (state.subTabs && state.subTabs.piutang) || 'unpaid';
      const pq = String((state.filters && state.filters.piutangSearch) || '').trim().toLowerCase();
      const matchP = (nama, nota) => !pq || String(nama || '').toLowerCase().includes(pq) || String(nota || '').toLowerCase().includes(pq);
      const unpaidList = state.sales.filter(s => s.status !== 'void' && s.sisaPiutang > 0 && matchMonth(s.tanggal) && matchP(s.customerNama, s.noNota)).slice().reverse();
      const payHistory = [];
      state.cashbook.forEach(k => {
        if (k.kategori === 'Pelunasan Piutang' && matchMonth(k.tanggal)) {
          const matchedSale = state.sales.find(s => s.id === k.saleId || (k.keterangan && k.keterangan.includes(`(${s.noNota})`)));
          const cNama = matchedSale ? matchedSale.customerNama : k.keterangan;
          const nNota = matchedSale ? matchedSale.noNota : '-';
          if (matchP(cNama, nNota)) {
            payHistory.push({ cashId: k.id, saleId: matchedSale ? matchedSale.id : '', noNota: nNota, customerNama: cNama, tanggal: k.tanggal, akun: k.akun, nominal: Number(k.nominal || 0) });
          }
        }
      });
      payHistory.reverse();
      const potongListFiltered = potongList.filter(s => matchP(s.customerNama, s.noNota));
      const canPay = canEdit('penjualan');

      return `
        <!-- Filter Bar Bulan (Sisa Piutang & Potong Nota) -->
        <div class="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-1 text-[11px] text-slate-600">
              <span class="font-semibold mr-0.5">Bulan:</span>
              <button id="btn-piutang-prev-month" type="button" class="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-sky-50 hover:border-[#055178] text-[#055178] inline-flex items-center justify-center transition" title="Bulan sebelumnya" aria-label="Bulan sebelumnya"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
              <input id="f-piutang-month" type="month" value="${esc(activeYm)}" class="h-8 border border-slate-300 bg-white rounded-lg px-2.5 text-xs font-semibold text-[#055178]" />
              <button id="btn-piutang-next-month" type="button" class="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-sky-50 hover:border-[#055178] text-[#055178] inline-flex items-center justify-center transition" title="Bulan berikutnya" aria-label="Bulan berikutnya"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
            </div>
            <button id="btn-piutang-all-month" type="button" class="h-8 px-2.5 rounded-lg border text-xs font-semibold transition ${!activeYm ? 'bg-[#055178] border-[#055178] text-white shadow-sm' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}">Semua Bulan</button>
            <button id="btn-piutang-reset-month" type="button" class="h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">Reset</button>
            <span class="text-[11px] text-slate-500 font-medium hidden sm:inline">${esc(monthLabel)} • <strong class="text-slate-800">${totNotaPiutang}</strong> piutang • <strong class="text-amber-700">${potongList.length}</strong> potong nota</span>
          </div>
        </div>

        <!-- KPI Summary Strip -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
            <div class="text-[11px] font-medium text-slate-500">Total Sisa Piutang</div>
            <div class="text-lg lg:text-xl font-extrabold text-[#991b1b] num mt-0.5">${rp(totNom)}</div>
            <div class="text-[10.5px] text-slate-500 mt-0.5">${grouped.length} pembeli • ${totNotaPiutang} nota</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
            <div class="text-[11px] font-medium text-slate-500">Est. Balok Piutang</div>
            <div class="text-lg lg:text-xl font-extrabold text-slate-900 num mt-0.5">${qf(Math.round(totQty * 10) / 10)} <span class="text-xs font-medium text-slate-500">balok</span></div>
            <div class="text-[10.5px] text-slate-500 mt-0.5">Belum terbayar</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
            <div class="text-[11px] font-medium text-slate-500">Total Potong Nota</div>
            <div class="text-lg lg:text-xl font-extrabold text-amber-700 num mt-0.5">${rp(totPotong)}</div>
            <div class="text-[10.5px] text-slate-500 mt-0.5">${potongGrouped.length} pembeli • ${potongList.length} transaksi</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
            <div class="text-[11px] font-medium text-slate-500">Volume Potong Nota</div>
            <div class="text-lg lg:text-xl font-extrabold text-slate-900 num mt-0.5">${qf(Math.round(totPotongQty * 10) / 10)} <span class="text-xs font-medium text-slate-500">balok</span></div>
            <div class="text-[10.5px] text-slate-500 mt-0.5">Dipotong dari nota ikan</div>
          </div>
        </div>

        <!-- 2 Symmetric Side-by-Side Summary Cards (Equal Height + Aligned TOTAL Footers) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <!-- Left Card: Rekap Sisa Piutang per Pembeli -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div class="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Rekap Sisa Piutang per Pembeli</h2>
                <p class="text-[11px] text-slate-500">Klik F4 atau WA untuk membuat tagihan per orang</p>
              </div>
              <span class="text-xs font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-[#991b1b] num whitespace-nowrap">${rp(totNom)}</span>
            </div>
            <div class="overflow-x-auto max-h-[380px] overflow-y-auto">
              <table class="w-full text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <th class="py-2 px-3 text-center font-semibold">Nama Pembeli</th>
                    <th class="py-1.5 px-2 text-center font-semibold">Nota</th>
                    <th class="py-1.5 px-2 text-center font-semibold whitespace-nowrap">Est. Balok</th>
                    <th class="py-1.5 px-2 text-center font-semibold">Nominal</th>
                    <th class="py-1.5 px-3 text-center font-semibold">Tagihan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${grouped.length === 0 ? `<tr><td colspan="5" class="py-10 text-center text-slate-400">Tidak ada piutang berjalan. Semua tagihan lunas!</td></tr>` : grouped.map((g, i) => `
                    <tr class="${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'} hover:bg-slate-50 transition-colors">
                      <td class="py-1.5 px-3 text-left font-bold text-slate-900 whitespace-nowrap">${esc(g.nama)}</td>
                      <td class="py-1.5 px-2 text-center text-slate-700">${g.count}</td>
                      <td class="py-1.5 px-2 text-center text-slate-700 font-medium">${qf(Math.round(g.qty * 10) / 10)}</td>
                      <td class="py-1.5 px-2 text-right font-bold text-[#991b1b] whitespace-nowrap">${rp(g.nominal)}</td>
                      <td class="py-1.5 px-3 text-center whitespace-nowrap">
                        <div class="inline-flex items-center justify-center gap-1.5">
                          <button data-bill-f4="${esc(g.nama)}" type="button" class="w-7 h-7 rounded-md bg-[#055178] hover:bg-[#033d5c] text-white inline-flex items-center justify-center shadow-sm transition" title="Cetak Tagihan F4" aria-label="Cetak Tagihan F4"><i data-lucide="printer" class="w-3.5 h-3.5"></i></button>
                          <button data-bill-wa="${esc(g.nama)}" type="button" class="w-7 h-7 rounded-md bg-emerald-600 hover:bg-[#055178] text-white inline-flex items-center justify-center shadow-sm transition" title="Salin Tagihan WA" aria-label="Salin Tagihan WA"><i data-lucide="message-circle" class="w-3.5 h-3.5"></i></button>
                        </div>
                      </td>
                    </tr>`).join('')}
                </tbody>
                ${grouped.length > 0 ? `
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-slate-900 num">
                    <td class="py-1.5 px-3 text-left">TOTAL</td>
                    <td class="py-1.5 px-2 text-center">${totNotaPiutang}</td>
                    <td class="py-1.5 px-2 text-center">${qf(Math.round(totQty * 10) / 10)}</td>
                    <td class="py-1.5 px-2 text-right text-[#991b1b] whitespace-nowrap">${rp(totNom)}</td>
                    <td class="py-1.5 px-3 text-center text-[10.5px] font-medium text-slate-400">—</td>
                  </tr>
                </tfoot>` : ''}
              </table>
            </div>
          </div>

          <!-- Right Card: Rekap Potong Nota per Pembeli (Matched Symmetric Height) -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div class="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Rekap Potong Nota per Pembeli</h2>
                <p class="text-[11px] text-slate-500">Ringkasan es balok yang dipotong dari nota ikan</p>
              </div>
              <span class="text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 num whitespace-nowrap">${rp(totPotong)}</span>
            </div>
            <div class="overflow-x-auto max-h-[380px] overflow-y-auto">
              <table class="w-full text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <th class="py-2 px-3 text-center font-semibold">Nama Pembeli</th>
                    <th class="py-2 px-2 text-center font-semibold">Nota</th>
                    <th class="py-2 px-2 text-center font-semibold">QTY</th>
                    <th class="py-1.5 px-3 text-center font-semibold">Nominal</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${potongGrouped.length === 0 ? `<tr><td colspan="4" class="py-10 text-center text-slate-400">Belum ada transaksi potong nota.</td></tr>` : potongGrouped.map((g, i) => `
                    <tr class="${i % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'} hover:bg-slate-100/70 transition-colors">
                      <td class="py-1.5 px-3 text-left font-bold text-slate-900 whitespace-nowrap">${esc(g.nama)}</td>
                      <td class="py-1.5 px-2 text-center text-slate-700">${g.count}</td>
                      <td class="py-1.5 px-2 text-center text-slate-700 font-medium">${qf(Math.round(g.qty * 10) / 10)}</td>
                      <td class="py-1.5 px-3 text-right font-bold text-amber-800 whitespace-nowrap">${rp(g.nominal)}</td>
                    </tr>`).join('')}
                </tbody>
                ${potongGrouped.length > 0 ? `
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-slate-900 num">
                    <td class="py-1.5 px-3 text-left">TOTAL</td>
                    <td class="py-1.5 px-2 text-center">${potongList.length}</td>
                    <td class="py-1.5 px-2 text-center">${qf(Math.round(totPotongQty * 10) / 10)}</td>
                    <td class="py-1.5 px-3 text-right text-amber-800 whitespace-nowrap">${rp(totPotong)}</td>
                  </tr>
                </tfoot>` : ''}
              </table>
            </div>
          </div>
        </div>

        <!-- Full-Width Tabbed Detail Card -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
            <div class="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
              <button data-subtab="piutang:unpaid" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${detailTab==='unpaid'?'bg-[#055178] text-white shadow-sm':'text-slate-600 hover:text-slate-900'}">Belum Lunas (${unpaidList.length})</button>
              <button data-subtab="piutang:paid" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${detailTab==='paid'?'bg-emerald-600 text-white shadow-sm':'text-slate-600 hover:text-slate-900'}">Riwayat Pelunasan (${payHistory.length})</button>
              <button data-subtab="piutang:potong" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${detailTab==='potong'?'bg-amber-600 text-white shadow-sm':'text-slate-600 hover:text-slate-900'}">Rincian Potong Nota (${potongListFiltered.length})</button>
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <div class="relative flex-1 sm:w-64">
                <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
                <input id="piutang-search" type="text" value="${esc((state.filters && state.filters.piutangSearch) || '')}" placeholder="Cari pembeli atau no. nota..." class="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-300 bg-slate-50/60 focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#055178]" />
              </div>
              ${pq ? `<button id="btn-piutang-clear-search" type="button" class="h-8 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold shrink-0">Reset</button>` : ''}
            </div>
          </div>

          <div class="overflow-x-auto max-h-[420px] overflow-y-auto">
            ${detailTab === 'unpaid' ? `
              <table class="w-full text-xs border-collapse">
                <thead class="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-sm">
                  <tr class="text-slate-600 text-[11px] uppercase tracking-wider">
                    <th class="py-2.5 px-3 text-center font-semibold">Tanggal</th>
                    <th class="py-2.5 px-3 text-center font-semibold">No. Nota</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Pembeli</th>
                    <th class="py-2.5 px-2 text-center font-semibold">QTY</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Total Nota</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Sisa Piutang</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${unpaidList.length === 0 ? `<tr><td colspan="7" class="py-10 text-center text-slate-400">Semua nota piutang sudah lunas.</td></tr>` : unpaidList.map((s, i) => `
                    <tr class="${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'} hover:bg-slate-50 transition-colors">
                      <td class="py-2.5 px-3 text-center whitespace-nowrap text-slate-600">${esc(fmtDate(s.tanggal))}</td>
                      <td class="py-2.5 px-3 text-center whitespace-nowrap font-medium text-[#055178]">${esc(s.noNota)}</td>
                      <td class="py-2.5 px-3 text-left font-bold text-slate-900 whitespace-nowrap">${esc(s.customerNama)}</td>
                      <td class="py-2.5 px-2 text-center text-slate-700 font-medium">${qf(s.qty)}</td>
                      <td class="py-2.5 px-3 text-right text-slate-700 whitespace-nowrap">${rp(s.totalTagihan)}</td>
                      <td class="py-2.5 px-3 text-right font-bold text-[#991b1b] whitespace-nowrap">${rp(s.sisaPiutang)}</td>
                      <td class="py-2.5 px-3 text-center whitespace-nowrap">
                        ${canPay ? `<button data-pay-sale="${s.id}" class="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-[#055178] text-white text-[10.5px] font-semibold transition">Lunasi</button>` : '-'}
                      </td>
                    </tr>`).join('')}
                </tbody>
                ${unpaidList.length > 0 ? `
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-slate-900 num">
                    <td colspan="3" class="py-2.5 px-3 text-left">TOTAL (${unpaidList.length} nota belum lunas)</td>
                    <td class="py-2.5 px-2 text-center">${qf(Math.round(unpaidList.reduce((a, s) => a + Number(s.qty || 0), 0) * 10) / 10)}</td>
                    <td class="py-2.5 px-3 text-right whitespace-nowrap">${rp(unpaidList.reduce((a, s) => a + Number(s.totalTagihan || 0), 0))}</td>
                    <td class="py-2.5 px-3 text-right text-[#991b1b] whitespace-nowrap">${rp(unpaidList.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0))}</td>
                    <td class="py-2.5 px-3 text-center text-slate-400">—</td>
                  </tr>
                </tfoot>` : ''}
              </table>
            ` : detailTab === 'paid' ? `
              <table class="w-full text-xs border-collapse">
                <thead class="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-sm">
                  <tr class="text-slate-600 text-[11px] uppercase tracking-wider">
                    <th class="py-2.5 px-3 text-center font-semibold">Tanggal</th>
                    <th class="py-2.5 px-3 text-center font-semibold">No. Nota</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Pembeli</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Metode</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Nominal</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${payHistory.length === 0 ? `<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada riwayat pelunasan piutang yang dicatat.</td></tr>` : payHistory.map((p, i) => `
                    <tr class="${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'} hover:bg-slate-50 transition-colors">
                      <td class="py-2.5 px-3 text-center whitespace-nowrap text-slate-600">${esc(fmtDate(p.tanggal))}</td>
                      <td class="py-2.5 px-3 text-center whitespace-nowrap font-medium text-[#055178]">${esc(p.noNota)}</td>
                      <td class="py-2.5 px-3 text-left font-bold text-slate-900 whitespace-nowrap">${esc(p.customerNama)}</td>
                      <td class="py-2.5 px-3 text-center whitespace-nowrap"><span class="px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${p.akun==='bank'?'bg-sky-50 text-[#055178] border border-sky-200':'bg-emerald-50 text-emerald-700 border border-emerald-200'}">${p.akun==='bank'?'TF BNI':'Cash'}</span></td>
                      <td class="py-2.5 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">${rp(p.nominal)}</td>
                      <td class="py-2.5 px-3 text-center whitespace-nowrap">
                        ${canPay ? (p.saleId
                          ? `<button data-undo-pay="${esc(p.cashId)}" type="button" class="px-2.5 py-1 rounded-md bg-white hover:bg-red-50 text-[#991b1b] border border-red-200 text-[10.5px] font-semibold transition">Batalkan</button>`
                          : `<button data-del-pay="${esc(p.cashId)}" type="button" class="px-2.5 py-1 rounded-md bg-white hover:bg-red-50 text-[#991b1b] border border-red-200 text-[10.5px] font-semibold transition" title="Hapus catatan pelunasan ini dari Arus Kas">Hapus</button>`) : '-'}
                      </td>
                    </tr>`).join('')}
                </tbody>
                ${payHistory.length > 0 ? `
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-slate-900 num">
                    <td colspan="4" class="py-2.5 px-3 text-left">TOTAL (${payHistory.length} pelunasan)</td>
                    <td class="py-2.5 px-3 text-right text-emerald-700 whitespace-nowrap">${rp(payHistory.reduce((a, p) => a + p.nominal, 0))}</td>
                    <td class="py-2.5 px-3 text-center text-slate-400">—</td>
                  </tr>
                </tfoot>` : ''}
              </table>
            ` : `
              <table class="w-full text-xs border-collapse">
                <thead class="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-sm">
                  <tr class="text-slate-600 text-[11px] uppercase tracking-wider">
                    <th class="py-2.5 px-3 text-center font-semibold">Tanggal</th>
                    <th class="py-2.5 px-3 text-center font-semibold">No. Nota</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Pembeli</th>
                    <th class="py-2.5 px-2 text-center font-semibold">QTY</th>
                    <th class="py-2.5 px-3 text-center font-semibold">Nominal Potong Nota</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${potongListFiltered.length === 0 ? `<tr><td colspan="5" class="py-10 text-center text-slate-400">Belum ada transaksi potong nota yang cocok.</td></tr>` : potongListFiltered.map((s, i) => `
                    <tr class="${i % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'} hover:bg-slate-100/70 transition-colors">
                      <td class="py-2.5 px-3 text-center whitespace-nowrap text-slate-600">${esc(fmtDate(s.tanggal))}</td>
                      <td class="py-2.5 px-3 text-center whitespace-nowrap font-medium text-[#055178]">${esc(s.noNota)}</td>
                      <td class="py-2.5 px-3 text-left font-bold text-slate-900 whitespace-nowrap">${esc(s.customerNama)}</td>
                      <td class="py-2.5 px-2 text-center text-slate-700 font-medium">${qf(s.qty)}</td>
                      <td class="py-2.5 px-3 text-right font-bold text-amber-800 whitespace-nowrap">${rp(s.potongNota)}</td>
                    </tr>`).join('')}
                </tbody>
                ${potongListFiltered.length > 0 ? `
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-slate-900 num">
                    <td colspan="3" class="py-2.5 px-3 text-left">TOTAL (${potongListFiltered.length} transaksi)</td>
                    <td class="py-2.5 px-2 text-center">${qf(Math.round(potongListFiltered.reduce((a, s) => a + Number(s.qty || 0), 0) * 10) / 10)}</td>
                    <td class="py-2.5 px-3 text-right text-amber-800 whitespace-nowrap">${rp(potongListFiltered.reduce((a, s) => a + Number(s.potongNota || 0), 0))}</td>
                  </tr>
                </tfoot>` : ''}
              </table>
            `}
          </div>
        </div>
      `;
    }

    // --- ARUS KAS (CASH & BNI) ---
    function getActiveKasMonth() {
      const m = state.filters && state.filters.kasMonth;
      if (m === 'ALL') return 'ALL';
      if (m) return m;
      return todayISO().slice(0, 7);
    }

    function getActiveKasbonMonth() {
      const m = state.filters && state.filters.kasbonMonth;
      if (m === 'ALL') return 'ALL';
      if (m) return m;
      return todayISO().slice(0, 7);
    }

    function collapseCashSalesByDate(rawRows) {
      const out = [];
      const dayGroups = {};
      rawRows.forEach(k => {
        const isCashSaleIn = k.akun === 'cash' && k.tipe === 'masuk' && k.kategori === 'Penjualan Es (Cash)';
        if (!isCashSaleIn) {
          out.push(k);
          return;
        }
        const tgl = String(k.tanggal || '');
        if (!dayGroups[tgl]) {
          const grp = {
            ...k,
            id: `CASH_MASUK_${tgl}`,
            keterangan: 'CASH MASUK',
            nominal: 0,
            _isGroupedCashSale: true,
            _groupCount: 0
          };
          dayGroups[tgl] = grp;
          out.push(grp);
        }
        dayGroups[tgl].nominal += Number(k.nominal || 0);
        dayGroups[tgl]._groupCount += 1;
      });
      return out;
    }

    function renderKas() {
      if (state.role === 'mandor') return `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">Akses Arus Kas khusus <strong>Admin & Owner</strong>.</div>`;
      const tab = state.subTabs.kas;
      const bal = computeCashBalances();
      const can = canEdit('kas');
      const activeMonth = getActiveKasMonth();
      const rows = collapseCashSalesByDate(state.cashbook
        .map((k, idx) => ({ k, idx }))
        .filter(x => tab === 'gabungan' ? true : x.k.akun === tab)
        .sort((a, b) => String(a.k.tanggal || '').localeCompare(String(b.k.tanggal || '')) || (a.idx - b.idx))
        .map(x => x.k));
      let run = tab === 'cash' ? state.saldoAwalCash : (tab === 'bank' ? (state.banks[0]?.saldoAwal || 0) : state.saldoAwalCash + (state.banks[0]?.saldoAwal || 0));
      const allLedger = rows.map(k => {
        const isIn = k.tipe === 'masuk' || k.tipe === 'pindah_masuk';
        const saldoSebelum = run;
        run += isIn ? Number(k.nominal) : -Number(k.nominal);
        return { ...k, isIn, saldoSebelum, saldo: run };
      });
      const monthRowsChrono = activeMonth === 'ALL'
        ? allLedger
        : allLedger.filter(k => String(k.tanggal || '').slice(0, 7) === activeMonth);
      const ledger = monthRowsChrono.slice().reverse();
      const priorBeforeMonth = activeMonth === 'ALL'
        ? null
        : allLedger.filter(k => String(k.tanggal || '').slice(0, 7) < activeMonth);
      const saldoAwalBulan = activeMonth === 'ALL'
        ? (tab === 'cash' ? state.saldoAwalCash : (tab === 'bank' ? (state.banks[0]?.saldoAwal || 0) : state.saldoAwalCash + (state.banks[0]?.saldoAwal || 0)))
        : (monthRowsChrono.length > 0 ? monthRowsChrono[0].saldoSebelum : (priorBeforeMonth.length > 0 ? priorBeforeMonth[priorBeforeMonth.length - 1].saldo : (tab === 'cash' ? state.saldoAwalCash : (tab === 'bank' ? (state.banks[0]?.saldoAwal || 0) : state.saldoAwalCash + (state.banks[0]?.saldoAwal || 0)))));
      const saldoAkhirBulan = monthRowsChrono.length > 0 ? monthRowsChrono[monthRowsChrono.length - 1].saldo : saldoAwalBulan;
      const monthLabel = activeMonth === 'ALL' ? 'Semua Bulan' : formatMonthLabel(activeMonth);

      return `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"><div class="text-xs text-slate-500">Saldo Kas Cash Pabrik Es</div><div class="text-xl font-extrabold text-slate-900 num mt-1">${rp(bal.cash)}</div><div class="text-[11px] text-slate-500">Awal Nov: ${rp(state.saldoAwalCash)}</div></div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"><div class="text-xs text-slate-500">Saldo Bank BNI (TF)</div><div class="text-xl font-extrabold text-[#055178] num mt-1">${rp(bal.totalBank)}</div></div>
          <div class="bg-[#055178] text-white rounded-2xl p-4 shadow-sm"><div class="text-xs text-sky-100">Total Kas Gabungan</div><div class="text-xl font-extrabold num mt-1">${rp(bal.total)}</div></div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex bg-white p-1 rounded-xl border border-slate-200 gap-1">
              ${[['cash','Uang Cash'],['bank','Bank BNI (TF)'],['gabungan','Gabungan']].map(([k,l])=>`<button data-subtab="kas:${k}" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${tab===k?'bg-[#055178] text-white':'text-slate-600'}">${l}</button>`).join('')}
            </div>
            <div class="flex items-center gap-1.5 px-2.5 h-9 rounded-xl bg-sky-50 border border-sky-100">
              <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#055178] shrink-0"></i>
              <input id="kas-month" type="month" value="${activeMonth === 'ALL' ? '' : activeMonth}" class="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer" title="Filter Bulan Arus Kas" />
            </div>
            <button id="btn-kas-all-month" type="button" class="h-9 px-2.5 rounded-xl text-xs font-semibold border transition ${activeMonth==='ALL'?'bg-[#055178] text-white border-[#055178]':'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">Semua</button>
            <button id="btn-kas-reset-month" type="button" class="h-9 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition" title="Kembali ke bulan berjalan"><i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i><span>Reset</span></button>
          </div>
          <div class="flex flex-wrap gap-2">
            ${can?`<button id="btn-add-kas" class="px-3 py-1.5 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold shadow-sm transition">+ Catat Kas</button>
            <button id="btn-setor-bni" class="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 text-xs font-semibold shadow-sm transition">Setor ke BNI</button>
            <button id="btn-edit-opening" class="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold shadow-sm transition">Saldo Awal</button>`:''}
            <button id="btn-prt-kas" class="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold shadow-sm transition">Cetak F4</button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-4 py-2 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] num">
            <span class="font-semibold text-slate-600">Periode: <strong class="text-slate-900">${esc(monthLabel)}</strong> • ${ledger.length} transaksi</span>
            <span class="text-slate-600">Saldo Awal ${esc(monthLabel)}: <strong class="text-slate-900">${rp(saldoAwalBulan)}</strong></span>
          </div>
          <div class="overflow-x-auto max-h-[560px] overflow-y-auto">
            <table class="w-full text-xs border-collapse">
              <thead class="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-sm">
                <tr class="text-slate-600 text-[11px] uppercase tracking-wider">
                  <th class="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Tanggal</th>
                  <th class="py-2.5 px-3 text-center font-semibold">Deskripsi</th>
                  <th class="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Kategori</th>
                  <th class="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Debet (Masuk)</th>
                  <th class="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Kredit (Keluar)</th>
                  <th class="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Saldo</th>
                  ${can ? `<th class="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Aksi</th>` : ''}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 num">
                ${ledger.length === 0 ? `<tr><td colspan="${can ? 7 : 6}" class="py-10 text-center text-slate-400">Belum ada transaksi arus kas pada periode ${esc(monthLabel)}.</td></tr>` : ledger.map((k, i) => `
                  <tr class="${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'} hover:bg-slate-50 transition-colors">
                    <td class="py-2.5 px-3 text-center whitespace-nowrap text-slate-600">${esc(fmtDate(k.tanggal))}</td>
                    <td class="py-2.5 px-3 text-left font-medium text-slate-900 uppercase">${esc(k.keterangan)}</td>
                    <td class="py-2.5 px-3 text-center text-slate-500 whitespace-nowrap uppercase">${esc(k.kategori)}</td>
                    <td class="py-2.5 px-3 text-right text-emerald-700 font-semibold whitespace-nowrap">${k.isIn ? rp(k.nominal) : '-'}</td>
                    <td class="py-2.5 px-3 text-right text-[#991b1b] font-semibold whitespace-nowrap">${!k.isIn ? rp(k.nominal) : '-'}</td>
                    <td class="py-2.5 px-3 text-right font-bold whitespace-nowrap ${k.saldo < 0 ? 'text-[#991b1b]' : 'text-slate-900'}">${rp(k.saldo)}</td>
                    ${can ? `<td class="py-2 px-2.5 text-center whitespace-nowrap">${k._isGroupedCashSale ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-semibold" title="Total otomatis dari ${k._groupCount} nota penjualan cash. Edit/hapus lewat menu Penjualan.">${k._groupCount} nota</span>` : `<div class="inline-flex items-center justify-center gap-1"><button data-edit-kas="${k.id}" type="button" class="w-7 h-7 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center justify-center transition" title="Edit Transaksi" aria-label="Edit Transaksi"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button><button data-del-kas="${k.id}" type="button" class="w-7 h-7 rounded-md bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 inline-flex items-center justify-center transition" title="Hapus Transaksi" aria-label="Hapus Transaksi"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button></div>`}</td>` : ''}
                  </tr>`).join('')}
              </tbody>
              <tfoot>
                <tr class="bg-slate-50 border-t-2 border-slate-200 text-xs font-extrabold text-slate-900 num">
                  <td colspan="3" class="py-2.5 px-3 text-left">TOTAL &amp; SALDO AKHIR ${esc(monthLabel.toUpperCase())} (${ledger.length} transaksi)</td>
                  <td class="py-2.5 px-3 text-right text-emerald-700 whitespace-nowrap">${rp(ledger.reduce((s, k) => s + (k.isIn ? Number(k.nominal) : 0), 0))}</td>
                  <td class="py-2.5 px-3 text-right text-[#991b1b] whitespace-nowrap">${rp(ledger.reduce((s, k) => s + (!k.isIn ? Number(k.nominal) : 0), 0))}</td>
                  <td class="py-2.5 px-3 text-right whitespace-nowrap ${saldoAkhirBulan < 0 ? 'text-[#991b1b]' : 'text-[#055178]'}">${rp(saldoAkhirBulan)}</td>
                  ${can ? `<td class="py-2.5 px-3 text-center">-</td>` : ''}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      `;
    }

    // --- KASBON ---
    function renderKasbon() {
      const can = canEdit('kasbon');
      const filterStatus = (state.filters && state.filters.kasbonStatus) || 'ALL';
      const activeMonth = getActiveKasbonMonth();
      const monthLabel = activeMonth === 'ALL' ? 'Semua Bulan' : formatMonthLabel(activeMonth);
      const inMonth = activeMonth === 'ALL' ? state.kasbon : state.kasbon.filter(k => String(k.tanggal || '').slice(0, 7) === activeMonth);
      const totalBelum = inMonth.filter(k => k.status !== 'Lunas').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const totalLunas = inMonth.filter(k => k.status === 'Lunas').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const totalBelumAll = state.kasbon.filter(k => k.status !== 'Lunas').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const list = inMonth.filter(k => {
        if (filterStatus === 'BELUM') return k.status !== 'Lunas';
        if (filterStatus === 'LUNAS') return k.status === 'Lunas';
        return true;
      }).slice().reverse();

      return `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <h2 class="text-sm font-bold text-slate-900 mb-3">Catat Kasbon Baru</h2>
            ${!can ? `<div class="text-xs text-amber-700 bg-amber-50 p-3 rounded-lg">Mode baca saja.</div>` : `
            <form id="form-kasbon" class="space-y-3 text-xs">
              <div><label class="font-semibold text-slate-600">Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2" /></div>
              <div><label class="font-semibold text-slate-600">Nama</label><input type="text" name="nama" required placeholder="Mis. ANCHA / PAK MAJID" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase" /></div>
              <div class="grid grid-cols-2 gap-2.5">
                <div><label class="font-semibold text-slate-600">Nominal (Rp)</label><input type="number" name="nominal" min="1" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2" /></div>
                <div><label class="font-semibold text-slate-600">Status</label>
                  <select name="status" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 bg-white">
                    <option value="Belum Lunas">Belum Lunas</option>
                    <option value="Lunas">Lunas</option>
                  </select>
                </div>
              </div>
              <div><label class="font-semibold text-slate-600">Keterangan</label><input type="text" name="ket" placeholder="Keperluan kasbon" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2" /></div>
              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Kasbon</button>
            </form>`}
          </div>
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Daftar Kasbon</h2>
                <p class="text-[11px] text-slate-500">Periode ${esc(monthLabel)} • Total aktif semua bulan: <strong class="text-[#991b1b]">${rp(totalBelumAll)}</strong></p>
              </div>
              <div class="flex items-center gap-3 text-xs num">
                <span class="font-bold text-[#991b1b]">Belum Lunas: ${rp(totalBelum)}</span>
                <span class="font-bold text-emerald-700">Lunas: ${rp(totalLunas)}</span>
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="inline-flex bg-slate-100 p-1 rounded-xl gap-1">
                ${[['ALL','Semua'],['BELUM','Belum Lunas'],['LUNAS','Lunas']].map(([k,l])=>`
                  <button data-kb-filter="${k}" class="px-3 py-1 rounded-lg text-xs font-semibold ${filterStatus===k?'bg-white text-[#055178] shadow-sm':'text-slate-600 hover:text-slate-900'}">${l}</button>`).join('')}
              </div>
              <div class="flex items-center gap-1.5">
                <div class="flex items-center gap-1.5 px-2.5 h-8 rounded-xl bg-sky-50 border border-sky-100">
                  <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#055178] shrink-0"></i>
                  <input id="kb-month" type="month" value="${activeMonth === 'ALL' ? '' : activeMonth}" class="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer" title="Filter Bulan Kasbon" />
                </div>
                <button id="btn-kb-reset-month" type="button" class="h-8 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition" title="Kembali ke bulan berjalan"><i data-lucide="rotate-ccw" class="w-3 h-3"></i><span>Reset</span></button>
              </div>
            </div>
            <div class="space-y-2">
              ${list.length === 0 ? `<div class="py-8 text-center text-xs text-slate-400">Tidak ada catatan kasbon pada periode ${esc(monthLabel)}.</div>` : list.map(k => {
                const isLunas = k.status === 'Lunas';
                return `<div class="p-3 rounded-xl border ${isLunas ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'} flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div class="font-bold text-slate-900">${esc(k.nama)} <span class="font-normal text-slate-400">• ${esc(fmtDate(k.tanggal))}</span></div>
                    <div class="text-slate-600">${esc(k.ket)}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="font-extrabold num ${isLunas?'text-emerald-700 line-through':'text-[#991b1b]'}">${rp(k.nominal)}</span>
                    ${can ? `
                      <select data-kb-status="${k.id}" class="border ${isLunas?'border-emerald-300 bg-emerald-50 text-emerald-800':'border-red-200 bg-red-50 text-[#991b1b]'} rounded-lg px-2 py-1 text-[11px] font-bold">
                        <option value="Belum Lunas" ${!isLunas?'selected':''}>Belum Lunas</option>
                        <option value="Lunas" ${isLunas?'selected':''}>Lunas</option>
                      </select>
                      <button data-edit-kb="${k.id}" type="button" class="w-7 h-7 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center justify-center transition" title="Edit Kasbon" aria-label="Edit Kasbon"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                      <button data-del-kb="${k.id}" type="button" class="w-7 h-7 rounded-md bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 inline-flex items-center justify-center transition" title="Hapus Kasbon" aria-label="Hapus Kasbon"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>` : `
                      <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${isLunas?'bg-emerald-50 text-emerald-700':'bg-red-50 text-[#991b1b]'}">${isLunas?'Lunas':'Belum Lunas'}</span>`}
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // --- GAJI KARYAWAN ---
    function computePayroll() {
      ensurePayrollState(state);
      const pm = state.payrollMeta;
      const autoQty = state.sales
        .filter(s => s.status !== 'void' && String(s.tanggal || '').startsWith(pm.periodeBulan || ''))
        .reduce((a, s) => a + Number(s.qty || 0), 0);
      const salesBalok = pm.useAutoSales ? Math.round(autoQty * 10) / 10 : Number(pm.penjualanBalok || 0);
      const rate = Number(pm.premiRate || 500);
      const threshold = Number(pm.premiThreshold || 5000);
      const eligible = salesBalok >= threshold;
      const totalPremiRaw = eligible ? Math.round(salesBalok * rate) : 0;

      const rows = state.employees.map((e, idx) => {
        const gajiPokok = Number(e.gajiPokok || 0);
        const hariKerja = Number(e.hariKerja || 30);
        const premiPct = Number(e.premiPct || 0);
        const premiNom = eligible ? Math.round(totalPremiRaw * premiPct / 100) : 0;
        const totalPenerimaan = gajiPokok + premiNom;
        const kasbon = Number(e.kasbon || 0);
        const totalPotongan = kasbon;
        const jumlah = totalPenerimaan - totalPotongan;
        return { no: idx + 1, ...e, gajiPokok, hariKerja, premiPct, premiNom, totalPenerimaan, kasbon, totalPotongan, jumlah };
      });

      const totGajiPokok = rows.reduce((a, r) => a + r.gajiPokok, 0);
      const totPremiPct = rows.reduce((a, r) => a + r.premiPct, 0);
      const totPremi = eligible ? (Math.abs(totPremiPct - 100) < 0.001 ? totalPremiRaw : rows.reduce((a, r) => a + r.premiNom, 0)) : 0;
      const totPenerimaan = totGajiPokok + totPremi;
      const totKasbon = rows.reduce((a, r) => a + r.kasbon, 0);
      const totPotongan = rows.reduce((a, r) => a + r.totalPotongan, 0);
      const totJumlah = totPenerimaan - totPotongan;

      return { pm, autoQty, salesBalok, rate, threshold, eligible, totalPremiRaw, rows, totGajiPokok, totPremiPct, totPremi, totPenerimaan, totKasbon, totPotongan, totJumlah };
    }

    function renderGaji() {
      if (state.role === 'mandor') return `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">Akses Laporan Gaji khusus <strong>Admin & Owner</strong>.</div>`;
      const p = computePayroll();
      const can = canEdit('gaji');
      const monthName = formatMonthLabel(p.pm.periodeBulan).toUpperCase();
      const progressPct = p.threshold > 0 ? Math.min(100, Math.round((p.salesBalok / p.threshold) * 100)) : 100;
      const pctOk = Math.abs(p.totPremiPct - 100) < 0.001;
      const jabBadge = (j) => {
        const u = String(j || '').toUpperCase();
        if (u.includes('MANAGER')) return 'bg-[#055178] text-white';
        if (u.includes('KASHIER') || u.includes('ADMIN')) return 'bg-sky-50 text-[#055178] border border-sky-200';
        if (u.includes('OPERATOR')) return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
        if (u.includes('TEKNISI')) return 'bg-teal-50 text-teal-700 border border-teal-200';
        return 'bg-slate-100 text-slate-700 border border-slate-200';
      };

      return `
        <div class="space-y-4">
          <!-- KPI Summary Row -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Gaji Pokok</span>
                <span class="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0"><i data-lucide="wallet" class="w-4 h-4"></i></span>
              </div>
              <div>
                <div class="text-xl font-extrabold text-slate-900 num tracking-tight">${rp(p.totGajiPokok)}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">${p.rows.length} karyawan aktif • ${esc(p.pm.periodeLabel)}</div>
              </div>
            </div>

            <div class="rounded-2xl border p-4 shadow-sm flex flex-col justify-between gap-2 ${p.eligible ? 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-200' : 'bg-gradient-to-br from-red-50/90 to-white border-red-200'}">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold uppercase tracking-wide ${p.eligible ? 'text-emerald-800' : 'text-[#991b1b]'}">Premi Penjualan</span>
                <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${p.eligible ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-[#991b1b]'}"><i data-lucide="${p.eligible ? 'award' : 'alert-circle'}" class="w-4 h-4"></i></span>
              </div>
              <div>
                <div class="text-xl font-extrabold num tracking-tight ${p.eligible ? 'text-emerald-800' : 'text-[#991b1b]'}">${rp(p.totPremi)}</div>
                <div class="mt-2 h-1.5 w-full rounded-full bg-white/80 border border-slate-200/70 overflow-hidden">
                  <div class="h-full rounded-full transition-all ${p.eligible ? 'bg-emerald-500' : 'bg-red-400'}" style="width:${progressPct}%"></div>
                </div>
                <div class="flex items-center justify-between text-[10.5px] font-semibold mt-1 ${p.eligible ? 'text-emerald-700' : 'text-[#991b1b]'}">
                  <span class="num">${qf(p.salesBalok)} / ${qf(p.threshold)} balok</span>
                  <span>${p.eligible ? 'Aktif' : 'Nonaktif'}</span>
                </div>
              </div>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Potongan Kasbon</span>
                <span class="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center shrink-0"><i data-lucide="minus-circle" class="w-4 h-4"></i></span>
              </div>
              <div>
                <div class="text-xl font-extrabold text-amber-700 num tracking-tight">${rp(p.totPotongan)}</div>
                <div class="text-[11px] text-slate-500 mt-0.5">${p.rows.filter(r => r.kasbon > 0).length} karyawan ada potongan</div>
              </div>
            </div>

            <div class="bg-gradient-to-br from-[#055178] to-[#033d5c] text-white rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold text-sky-100 uppercase tracking-wide">Total Dibayarkan</span>
                <span class="w-8 h-8 rounded-xl bg-white/15 text-white flex items-center justify-center shrink-0"><i data-lucide="badge-check" class="w-4 h-4"></i></span>
              </div>
              <div>
                <div class="text-xl font-extrabold num tracking-tight">${rp(p.totJumlah)}</div>
                <div class="text-[11px] text-sky-100/90 mt-0.5">Take Home Pay • ${fmtDate(p.pm.tanggalBayar)}</div>
              </div>
            </div>
          </div>

          <!-- Controls & Action Bar -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3.5">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-sm font-extrabold text-slate-900 tracking-tight">Parameter Penggajian &amp; Premi</h3>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${p.eligible ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-[#991b1b] border border-red-200'}">${p.eligible ? 'Premi Aktif' : 'Di Bawah Target'}</span>
              </div>
              <p class="text-[11px] text-slate-500 mt-0.5">Biaya Tenaga Kerja • Jika penjualan ≥ <strong class="text-slate-700">${qf(p.threshold)} balok</strong>, premi = balok × <strong class="text-slate-700">${rp(p.rate)}</strong> dibagi sesuai persentase.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-3 border-t border-slate-100">
              <div class="min-w-0">
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Bulan Data</label>
                <input id="gaji-bulan" type="month" value="${esc(p.pm.periodeBulan)}" ${can?'':'disabled'} class="w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2.5 bg-white font-semibold text-[#055178]" />
              </div>
              <div class="min-w-0">
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Label Periode</label>
                <input id="gaji-periode-label" type="text" value="${esc(p.pm.periodeLabel)}" ${can?'':'disabled'} class="w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2.5 bg-white uppercase font-semibold text-slate-800" />
              </div>
              <div class="min-w-0">
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Tanggal Bayar</label>
                <input id="gaji-tanggal-bayar" type="date" value="${esc(p.pm.tanggalBayar)}" ${can?'':'disabled'} class="w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2.5 bg-white font-semibold text-[#055178]" />
              </div>
              <div class="min-w-0">
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Penjualan (Balok)</label>
                <input id="gaji-sales-balok" type="number" step="0.5" min="0" value="${p.salesBalok}" ${(!can || p.pm.useAutoSales)?'disabled':''} class="w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2.5 ${p.pm.useAutoSales?'bg-slate-100 text-slate-600':'bg-white text-slate-900'} font-bold text-center num" />
              </div>
              <div class="min-w-0">
                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Tarif Premi (Rp)</label>
                <input id="gaji-rate" type="number" step="50" min="0" value="${p.rate}" ${can?'':'disabled'} class="w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2.5 bg-white font-bold text-center num" />
              </div>
              <div class="min-w-0 flex flex-col justify-end">
                <label class="inline-flex items-center gap-2 h-9 w-full min-w-0 px-3 rounded-lg border ${p.pm.useAutoSales ? 'border-sky-300 bg-sky-50 text-[#055178]' : 'border-slate-200 bg-slate-50 text-slate-700'} cursor-pointer select-none transition">
                  <input id="gaji-use-auto" type="checkbox" ${p.pm.useAutoSales?'checked':''} ${can?'':'disabled'} class="w-3.5 h-3.5 rounded accent-[#055178] shrink-0" />
                  <span class="text-[11px] font-semibold truncate">Auto ${monthName} (${qf(p.autoQty)} bl)</span>
                </label>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5">
                ${can ? `
                <button id="btn-add-emp" type="button" class="h-9 px-3 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition whitespace-nowrap"><i data-lucide="user-plus" class="w-3.5 h-3.5 shrink-0"></i><span>Tambah</span></button>
                <button id="btn-sync-kasbon-gaji" type="button" class="h-9 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap" title="Tarik kasbon belum lunas dari menu Kasbon"><i data-lucide="refresh-cw" class="w-3.5 h-3.5 shrink-0"></i><span>Tarik Kasbon</span></button>
                <button id="btn-post-gaji-kas" type="button" class="h-9 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap" title="Catat total pembayaran gaji ke Arus Kas"><i data-lucide="wallet" class="w-3.5 h-3.5 shrink-0"></i><span>Catat ke Kas</span></button>` : ''}
              </div>
              <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:justify-end">
                <button id="btn-exp-gaji" type="button" class="h-9 px-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"><i data-lucide="download" class="w-3.5 h-3.5 shrink-0"></i><span>CSV</span></button>
                <button id="btn-prt-gaji" type="button" class="h-9 px-3.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap"><i data-lucide="printer" class="w-3.5 h-3.5 shrink-0"></i><span>Cetak F4</span></button>
              </div>
            </div>
          </div>

          <!-- Payroll Table -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-xs font-extrabold text-slate-900 uppercase tracking-wide">Daftar Penerimaan Gaji (${p.rows.length} Karyawan)</span>
                <span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full ${pctOk ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-[#991b1b] border border-red-200'}">Premi: ${qf(p.totPremiPct)}%</span>
              </div>
              <span class="text-[10.5px] text-slate-500">Geser tabel ke kanan pada layar kecil • Edit langsung kolom Hari, Premi %, &amp; Kasbon</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-[11px] border-collapse">
                <thead class="sticky top-0 z-10 bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th class="py-2.5 px-2 text-center">No</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">ID</th>
                    <th class="py-2.5 px-3 text-center whitespace-nowrap sticky left-0 z-20 bg-slate-50">Nama</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">Jabatan</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">No. Rek</th>
                    <th class="py-2.5 px-2.5 text-center whitespace-nowrap">Gaji Pokok</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">H. Kerja</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">Premi %</th>
                    <th class="py-2.5 px-2.5 text-center whitespace-nowrap">Premi</th>
                    <th class="py-2.5 px-2.5 text-center whitespace-nowrap">Total Penerimaan</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">Kasbon</th>
                    <th class="py-2.5 px-3 text-center whitespace-nowrap">Jumlah</th>
                    <th class="py-2.5 px-2 text-center whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${p.rows.map((r, i) => `
                    <tr class="${i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'} hover:bg-sky-50/40 transition-colors">
                      <td class="py-2.5 px-2 text-center text-slate-400 font-semibold">${r.no}</td>
                      <td class="py-2.5 px-2 text-center font-bold text-[#055178] whitespace-nowrap">${esc(r.id)}</td>
                      <td class="py-2.5 px-3 text-left font-extrabold text-slate-900 whitespace-nowrap uppercase sticky left-0 z-10 ${i % 2 === 1 ? 'bg-slate-50' : 'bg-white'}">${esc(r.nama)}</td>
                      <td class="py-2 px-2 text-center whitespace-nowrap"><span class="inline-block px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase tracking-wide ${jabBadge(r.jabatan)}">${esc(r.jabatan)}</span></td>
                      <td class="py-2.5 px-2 text-center text-slate-600 whitespace-nowrap">${esc(r.noRek || '-')}</td>
                      <td class="py-2.5 px-2.5 text-right whitespace-nowrap text-slate-800">${rp(r.gajiPokok)}</td>
                      <td class="py-1.5 px-1.5 text-center">${can ? `<input data-emp-field="hariKerja" data-emp-id="${esc(r.id)}" type="number" min="0" max="31" value="${r.hariKerja}" class="w-12 h-7 border border-slate-200 focus:border-[#055178] focus:ring-1 focus:ring-[#055178]/20 rounded-md px-1 text-center bg-white font-semibold outline-none" />` : r.hariKerja}</td>
                      <td class="py-1.5 px-1.5 text-center">${can ? `<div class="inline-flex items-center gap-0.5"><input data-emp-field="premiPct" data-emp-id="${esc(r.id)}" type="number" min="0" max="100" step="1" value="${r.premiPct}" class="w-12 h-7 border rounded-md px-1 text-center font-bold outline-none ${r.premiPct > 0 ? 'border-emerald-300 bg-emerald-50/60 text-emerald-800' : 'border-slate-200 bg-white text-slate-600'}" /><span class="text-[10px] font-bold text-slate-500">%</span></div>` : `${r.premiPct}%`}</td>
                      <td class="py-2.5 px-2.5 text-right whitespace-nowrap ${r.premiNom > 0 ? 'text-emerald-700 font-semibold' : 'text-slate-300'}">${r.premiNom > 0 ? rp(r.premiNom) : '-'}</td>
                      <td class="py-2.5 px-2.5 text-right whitespace-nowrap font-bold text-slate-900">${rp(r.totalPenerimaan)}</td>
                      <td class="py-1.5 px-1.5 text-center">${can ? `<input data-emp-field="kasbon" data-emp-id="${esc(r.id)}" type="number" min="0" step="10000" value="${r.kasbon}" class="w-24 h-7 border rounded-md px-2 text-right font-semibold outline-none ${r.kasbon > 0 ? 'border-amber-300 bg-amber-50/60 text-amber-800' : 'border-slate-200 bg-white text-slate-500'}" />` : (r.kasbon > 0 ? rp(r.kasbon) : '-')}</td>
                      <td class="py-2.5 px-3 text-right whitespace-nowrap font-extrabold text-[#055178] bg-sky-50/40">${rp(r.jumlah)}</td>
                      <td class="py-1.5 px-2 text-center whitespace-nowrap">
                        <div class="inline-flex items-center gap-1">
                          <button data-slip-emp="${esc(r.id)}" type="button" class="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 inline-flex items-center justify-center transition" title="Cetak Slip Gaji" aria-label="Cetak Slip Gaji"><i data-lucide="printer" class="w-3.5 h-3.5"></i></button>
                          ${can ? `
                          <button data-edit-emp="${esc(r.id)}" type="button" class="w-7 h-7 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 inline-flex items-center justify-center transition" title="Edit Karyawan" aria-label="Edit Karyawan"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                          <button data-del-emp="${esc(r.id)}" type="button" class="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 inline-flex items-center justify-center transition" title="Hapus Karyawan" aria-label="Hapus Karyawan"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>` : ''}
                        </div>
                      </td>
                    </tr>`).join('')}
                </tbody>
                <tfoot class="bg-slate-100 border-t-2 border-[#055178] font-extrabold text-slate-900 num">
                  <tr>
                    <td colspan="5" class="py-3 px-3 text-center text-[#055178] tracking-wider uppercase">JUMLAH TOTAL</td>
                    <td class="py-3 px-2.5 text-right whitespace-nowrap text-slate-900">${rp(p.totGajiPokok)}</td>
                    <td class="py-3 px-2 text-center text-slate-400">-</td>
                    <td class="py-3 px-2 text-center ${pctOk ? 'text-[#055178]' : 'text-[#991b1b]'}">${qf(p.totPremiPct)}%</td>
                    <td class="py-3 px-2.5 text-right whitespace-nowrap text-[#065f46]">${rp(p.totPremi)}</td>
                    <td class="py-3 px-2.5 text-right whitespace-nowrap text-slate-900">${rp(p.totPenerimaan)}</td>
                    <td class="py-3 px-2.5 text-right whitespace-nowrap text-[#991b1b]">${rp(p.totKasbon)}</td>
                    <td class="py-3 px-3 text-right whitespace-nowrap text-[#055178] bg-sky-100/80">${rp(p.totJumlah)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <i data-lucide="info" class="w-3.5 h-3.5 text-[#055178] shrink-0"></i>
                <span><strong>CATATAN:</strong> PENJUALAN DI BAWAH ${qf(p.threshold)} BALOK PREMI TIDAK DIBERLAKUKAN (DI ATAS ${qf(p.threshold)} BALOK × ${rp(p.rate)} DIBAGI SESUAI PERSENTASE).</span>
              </div>
              ${!pctOk ? `<span class="text-[#991b1b] font-bold">Total premi saat ini ${qf(p.totPremiPct)}% (idealnya 100%)</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    // --- MASTER ---
    function renderMaster() {
      const tab = state.subTabs.master;
      const can = state.role === 'owner' || state.role === 'admin';
      return `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="inline-flex bg-white p-1 rounded-xl border border-slate-200 gap-1">
            <button data-subtab="master:barang" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${tab==='barang'?'bg-[#055178] text-white':'text-slate-600'}">Master Barang (${state.products.length})</button>
            <button data-subtab="master:pembeli" class="px-3 py-1.5 rounded-lg text-xs font-semibold ${tab==='pembeli'?'bg-[#055178] text-white':'text-slate-600'}">Pembeli (${state.customers.length})</button>
          </div>
          ${can ? (tab === 'barang'
            ? `<button id="btn-add-barang" class="px-3 py-1.5 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold">+ Tambah Barang</button>`
            : `<button id="btn-add-pembeli" class="px-3 py-1.5 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold">+ Tambah Pembeli</button>`) : ''}
        </div>
        ${tab === 'barang' ? `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-xs border-collapse">
                <colgroup>
                  <col style="width:54%;" />
                  <col style="width:16%;" />
                  <col style="width:18%;" />
                  ${can ? `<col style="width:12%;" />` : ''}
                </colgroup>
                <thead>
                  <tr class="bg-slate-50 text-slate-600 text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <th class="py-3 pl-5 pr-3 text-center font-semibold">Nama Barang</th>
                    <th class="py-3 px-3 text-center font-semibold">Tipe</th>
                    <th class="py-3 px-5 text-center font-semibold">Harga</th>
                    ${can ? `<th class="py-3 px-3 text-center font-semibold">Aksi</th>` : ''}
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">${state.products.map((p, i) => `<tr class="${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'} hover:bg-sky-50/40 transition-colors">
                  <td class="py-3 pl-5 pr-3 text-left font-semibold text-slate-900 whitespace-nowrap">${esc(p.nama)}</td>
                  <td class="py-3 px-3 text-center whitespace-nowrap"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold border ${p.tipe==='ANTAR'?'bg-amber-50 text-amber-800 border-amber-200':'bg-sky-50 text-[#055178] border-sky-200'}">${esc(p.tipe)}</span></td>
                  <td class="py-3 px-5 text-right font-bold text-slate-900 whitespace-nowrap">${rp(p.harga)}</td>
                  ${can ? `<td class="py-3 px-3 text-center whitespace-nowrap">
                    <div class="inline-flex items-center justify-center gap-1.5">
                      <button type="button" data-edit-barang="${p.id}" title="Edit Barang" aria-label="Edit Barang" class="w-7 h-7 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 inline-flex items-center justify-center transition"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                      <button type="button" data-del-barang="${p.id}" title="Hapus Barang" aria-label="Hapus Barang" class="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 inline-flex items-center justify-center transition"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                    </div>
                  </td>` : ''}
                </tr>`).join('')}</tbody>
              </table>
            </div>
          </div>` : `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${state.customers.map(c => `<div class="p-3 rounded-xl border border-slate-200 hover:border-[#055178]/40 transition text-xs flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="font-bold text-slate-900 truncate">${esc(c.nama)}</div>
                <div class="flex flex-wrap items-center gap-1.5 mt-1">
                  <span class="text-slate-500">Default ${rp(c.defaultPrice)}</span>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${c.kategori==='Potong Nota'?'bg-amber-50 text-amber-700':c.kategori==='Internal'?'bg-sky-50 text-[#055178]':'bg-slate-100 text-slate-700'}">${esc(c.kategori)}</span>
                </div>
              </div>
              ${can ? `<div class="inline-flex items-center gap-1 shrink-0">
                <button type="button" data-edit-pembeli="${c.id}" title="Edit Pembeli" aria-label="Edit Pembeli" class="w-7 h-7 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 inline-flex items-center justify-center transition"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
                <button type="button" data-del-pembeli="${c.id}" title="Hapus Pembeli" aria-label="Hapus Pembeli" class="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 inline-flex items-center justify-center transition"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </div>` : ''}
            </div>`).join('')}
          </div>`}
      `;
    }

    // --- AUDIT ---
    function renderAudit() {
      return `
        ${state.role === 'owner' ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-sm font-bold text-slate-900">Pengaturan Data, Backup &amp; Saldo Awal</h2>
            <p class="text-[11px] text-slate-500">Simpan cadangan file JSON sebelum pindah perangkat, pulihkan data, atau atur saldo awal pembukuan.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button id="btn-export-json" type="button" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"><i data-lucide="download" class="w-3.5 h-3.5"></i><span>Backup JSON</span></button>
            <button id="btn-import-json" type="button" class="px-3 py-1.5 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"><i data-lucide="upload" class="w-3.5 h-3.5"></i><span>Restore JSON</span></button>
            <input id="inp-import-json" type="file" accept=".json,application/json" class="hidden" />
            <button id="btn-audit-edit-opening" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold">Atur Saldo Awal</button>
            <button id="btn-audit-reset" class="px-3 py-1.5 rounded-lg bg-[#991b1b] hover:bg-red-900 text-white text-xs font-semibold">Reset / Mulai Baru</button>
          </div>
        </div>` : ''}
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <h2 class="text-sm font-bold text-slate-900">Ringkasan Periode Aktif (Siap Tutup Buku)</h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div class="bg-slate-50 rounded-xl p-3 border border-slate-100"><div class="text-[10px] text-slate-500">Total Omzet</div><div class="font-extrabold text-slate-900 num mt-0.5">${rp(computeSalesTotals().total)}</div></div>
            <div class="bg-slate-50 rounded-xl p-3 border border-slate-200"><div class="text-[10px] text-slate-600">Saldo Cash Akhir</div><div class="font-extrabold text-emerald-800 num mt-0.5">${rp(computeCashBalances().cash)}</div></div>
            <div class="bg-sky-50 rounded-xl p-3"><div class="text-[10px] text-[#055178]">Saldo Bank BNI</div><div class="font-extrabold text-[#055178] num mt-0.5">${rp(computeCashBalances().totalBank)}</div></div>
            <div class="bg-slate-50 rounded-xl p-3 border border-slate-200"><div class="text-[10px] text-[#991b1b]">Total Piutang</div><div class="font-extrabold text-[#991b1b] num mt-0.5">${rp(computeSalesTotals().piutang)}</div></div>
          </div>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
          <h2 class="text-sm font-bold text-slate-900 mb-2">Audit Log Aktivitas</h2>
          ${state.auditLogs.map(a => `<div class="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
            <div class="flex justify-between"><span class="font-bold text-[#055178]">${esc(a.aksi)} • ${esc(a.modul)}</span><span class="text-[10px] text-slate-400">${esc(a.waktu)}</span></div>
            <div class="text-slate-700 mt-0.5">${esc(a.detail)}</div>
          </div>`).join('')}
        </div>`;
    }

    // =========================================================================
    // EVENTS
    // =========================================================================
    function bindEvents() {
      document.querySelectorAll('[data-subtab]').forEach(b => b.addEventListener('click', () => {
        const [v, t] = b.dataset.subtab.split(':'); state.subTabs[v] = t; saveState(); render();
      }));
      document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
        const [v, t] = b.dataset.goto.split(':'); state.activeView = v; if (t) state.subTabs[v] = t; saveState(); render();
      }));

      const bddr = document.getElementById('btn-dash-daily-report');
      if (bddr) bddr.addEventListener('click', () => openDailyReportModal());

      const dm = document.getElementById('dash-month');
      if (dm) dm.addEventListener('change', () => { state.filters.dashMonth = dm.value || ''; saveState(); render(); });
      const dmRst = document.getElementById('btn-dash-reset-month');
      if (dmRst) dmRst.addEventListener('click', () => { state.filters.dashMonth = ''; saveState(); render(); });

      // TIR calculator
      const itir = document.getElementById('inp-tir');
      const ibal = document.getElementById('inp-balok');
      if (itir && ibal) itir.addEventListener('input', () => { ibal.value = Math.round((Number(itir.value)||0) * TIR_TO_BALOK * 10) / 10; });

      const ftir = document.getElementById('form-tir');
      if (ftir) ftir.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(ftir);
        const tir = Number(fd.get('tir')) || 0;
        const tgl = fd.get('tanggal');
        const qtyBalok = tir * TIR_TO_BALOK;
        const realVal = fd.get('realStok');
        const existing = state.productions.find(p => p.tanggal === tgl);
        const rec = { id: uid('PR'), tanggal: tgl, tir, qtyBalok, rusak: Number(fd.get('rusak'))||0, bonus: Number(fd.get('bonus'))||0, realStok: realVal === '' ? null : Number(realVal), petugas: state.role, catatan: `${tir} TIR × 13 balok` };
        if (existing) Object.assign(existing, rec); else state.productions.push(rec);
        addAudit('Pembongkaran TIR', 'Stok', `${tgl}: ${tir} TIR (${qtyBalok} balok)`);
        saveState(); toast('Data pembongkaran berhasil disimpan!'); render();
      });

      document.querySelectorAll('[data-edit-stok]').forEach(btn => btn.addEventListener('click', () => {
        const oldTgl = btn.dataset.editStok;
        const existing = state.productions.find(p => p.tanggal === oldTgl);
        const curTir = existing ? Number(existing.tir || 0) : 0;
        const curBalok = Math.round(curTir * TIR_TO_BALOK * 10) / 10;
        const curRusak = existing ? Number(existing.rusak || 0) : 0;
        const curBonus = existing ? Number(existing.bonus || 0) : 0;
        const curReal = (existing && existing.realStok !== null && existing.realStok !== undefined) ? existing.realStok : '';
        openModal(`Edit Pembongkaran — ${fmtDate(oldTgl)}`, `
          <form id="form-edit-stok" class="space-y-3 text-xs">
            <div class="min-w-0">
              <label class="block text-[11px] font-semibold text-slate-600 mb-1">Tanggal</label>
              <input name="tanggal" type="date" value="${esc(oldTgl)}" required class="w-full min-w-0 h-9 border border-slate-300 bg-white rounded-lg px-3 text-xs font-semibold text-[#055178]" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Jumlah TIR</label>
                <input id="edit-stok-tir" name="tir" type="number" step="0.5" min="0" value="${curTir}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num" />
              </div>
              <div>
                <label class="font-semibold text-slate-600">Hasil Balok (×13)</label>
                <input id="edit-stok-balok" type="number" readonly value="${curBalok}" class="w-full mt-1 border border-slate-200 bg-slate-50 rounded-lg px-2.5 py-2 font-bold text-[#055178] num" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Rusak / Tidak Beku</label>
                <input id="edit-stok-rusak" name="rusak" type="number" step="0.5" min="0" value="${curRusak}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num" />
              </div>
              <div>
                <label class="font-semibold text-slate-600">Bonus (Balok)</label>
                <input id="edit-stok-bonus" name="bonus" type="number" step="0.5" min="0" value="${curBonus}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num" />
              </div>
            </div>
            <div>
              <label class="font-semibold text-slate-600">Real Stok Ice Storage (Opsional)</label>
              <input id="edit-stok-real" name="realStok" type="number" step="0.5" value="${esc(curReal)}" placeholder="Kosongkan jika sama dengan hitungan" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num" />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              ${existing ? `<button type="button" id="btn-del-stok" class="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 font-semibold">Hapus Data</button>` : `<span></span>`}
              <div class="flex gap-2">
                <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
                <button type="submit" class="px-5 py-2 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Perubahan</button>
              </div>
            </div>
          </form>`);
        const parseStokNum = (el) => {
          if (!el) return 0;
          const raw = String(el.value || '').trim();
          if (!raw) return 0;
          const v = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
          const n = Number(v);
          return isFinite(n) ? n : 0;
        };
        const eTir = document.getElementById('edit-stok-tir');
        const eBal = document.getElementById('edit-stok-balok');
        if (eTir && eBal) eTir.addEventListener('input', () => {
          eBal.value = Math.round(parseStokNum(eTir) * TIR_TO_BALOK * 10) / 10;
        });
        const bDel = document.getElementById('btn-del-stok');
        if (bDel) bDel.addEventListener('click', () => {
          const idx = state.productions.findIndex(p => p.tanggal === oldTgl);
          if (idx !== -1) {
            state.productions.splice(idx, 1);
            addAudit('Hapus Pembongkaran TIR', 'Stok', `${oldTgl} dihapus`);
            saveState();
            closeModal();
            render();
            toast(`Data pembongkaran ${fmtDate(oldTgl)} dihapus.`, 'info');
          }
        });
        document.getElementById('form-edit-stok').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const newTgl = String(fd.get('tanggal') || oldTgl);
          const tir = parseStokNum(eTir);
          const qtyBalok = Math.round(tir * TIR_TO_BALOK * 10) / 10;
          const rusak = parseStokNum(document.getElementById('edit-stok-rusak'));
          const bonus = parseStokNum(document.getElementById('edit-stok-bonus'));
          const realRaw = String(document.getElementById('edit-stok-real').value || '').trim();
          const realStok = realRaw === '' ? null : parseStokNum(document.getElementById('edit-stok-real'));
          const rec = {
            id: existing ? existing.id : uid('PR'),
            tanggal: newTgl,
            tir,
            qtyBalok,
            rusak,
            bonus,
            realStok,
            petugas: state.role,
            catatan: `${tir} TIR × 13 balok`
          };
          if (newTgl !== oldTgl) {
            const oldIdx = state.productions.findIndex(p => p.tanggal === oldTgl);
            if (oldIdx !== -1) state.productions.splice(oldIdx, 1);
          }
          const targetIdx = state.productions.findIndex(p => p.tanggal === newTgl);
          if (targetIdx !== -1) Object.assign(state.productions[targetIdx], rec);
          else state.productions.push(rec);
          addAudit('Edit Pembongkaran TIR', 'Stok', `${oldTgl}${newTgl !== oldTgl ? ` → ${newTgl}` : ''}: ${tir} TIR (${qtyBalok} balok), Rusak ${rusak}, Bonus ${bonus}`);
          saveState();
          closeModal();
          render();
          toast(`Data pembongkaran ${fmtDate(newTgl)} berhasil diperbarui!`);
        });
      }));

      const shiftStokMonth = (delta) => {
        const cur = getActiveStokMonth() || todayISO().slice(0, 7);
        const [yy, mm] = cur.split('-').map(Number);
        const d = new Date(yy, (mm - 1) + delta, 1);
        const nextYm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        state.filters.stokMonth = nextYm;
        render();
      };
      const fsmk = document.getElementById('f-stok-month');
      if (fsmk) fsmk.addEventListener('change', (e) => { state.filters.stokMonth = e.target.value || 'ALL'; render(); });
      const bsprev = document.getElementById('btn-stok-prev-month');
      if (bsprev) bsprev.addEventListener('click', () => shiftStokMonth(-1));
      const bsnext = document.getElementById('btn-stok-next-month');
      if (bsnext) bsnext.addEventListener('click', () => shiftStokMonth(1));
      const bsall = document.getElementById('btn-stok-all-month');
      if (bsall) bsall.addEventListener('click', () => {
        state.filters.stokMonth = state.filters.stokMonth === 'ALL' ? todayISO().slice(0, 7) : 'ALL';
        render();
      });
      const fsfk = document.getElementById('f-stok-filter');
      if (fsfk) fsfk.addEventListener('change', (e) => { state.filters.stokFilter = e.target.value; render(); });
      const brsfk = document.getElementById('btn-reset-stok-filter');
      if (brsfk) brsfk.addEventListener('click', () => {
        state.filters.stokMonth = '';
        state.filters.stokFilter = 'ALL';
        render();
      });

      const bprts = document.getElementById('btn-prt-stok');
      if (bprts) bprts.addEventListener('click', () => {
        const { rows, prevBal, activeYm } = getFilteredStokRows();
        const totTir = rows.reduce((s, r) => s + r.tir, 0);
        const totMasuk = rows.reduce((s, r) => s + r.masuk, 0);
        const totKeluar = rows.reduce((s, r) => s + r.keluar, 0);
        const totRusak = rows.reduce((s, r) => s + r.rusak, 0);
        const totBonus = rows.reduce((s, r) => s + r.bonus, 0);
        const totSelisih = Math.round(rows.reduce((s, r) => s + r.selisih, 0) * 10) / 10;
        const lastHitung = rows.length ? rows[rows.length - 1].hitungan : prevBal;
        const lastReal = rows.length ? rows[rows.length - 1].real : prevBal;
        openPrint(`${letterhead('REKAP STOK', `PERIODE: ${formatMonthUpper(activeYm)} • 1 TIR = 13 Balok`)}
          <table style="width:100%; border-collapse:collapse; table-layout:fixed; font-size:9.5px; font-variant-numeric:tabular-nums;">
            <colgroup>
              <col style="width:16%;">
              <col style="width:9%;">
              <col style="width:11%;">
              <col style="width:11%;">
              <col style="width:9%;">
              <col style="width:10%;">
              <col style="width:12%;">
              <col style="width:11%;">
              <col style="width:11%;">
            </colgroup>
            <thead>
              <tr style="background:#055178; color:#fff;">
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Tgl</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">TIR</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Masuk</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Jual</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Rusak</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Bonus</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Hitungan</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Real</th>
                <th style="padding:6px 4px; text-align:center; border:1px solid #043e5d;">Selisih</th>
              </tr>
            </thead>
            <tbody>${rows.map((r, i) => `<tr style="background:${r.selisih < 0 ? '#fef2f2' : (i % 2 === 1 ? '#f8fafc' : '#ffffff')};">
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0; white-space:nowrap;">${fmtDate(r.tanggal)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0;">${qf(r.tir)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0; font-weight:600; color:#055178;">${qf(r.masuk)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0;">${qf(r.keluar)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0;">${qf(r.rusak)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0; color:#b45309;">${qf(r.bonus)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0; font-weight:600;">${qf(r.hitungan)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0; font-weight:600;">${qf(r.real)}</td>
              <td style="padding:5px 4px; text-align:center; border:1px solid #e2e8f0; font-weight:700; color:${r.selisih < 0 ? '#991b1b' : '#065f46'};">${qf(r.selisih)}</td>
            </tr>`).join('')}</tbody>
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:700; color:#0f172a;">
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1;">TOTAL</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1;">${qf(totTir)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1; color:#055178;">${qf(totMasuk)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1;">${qf(totKeluar)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1;">${qf(totRusak)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1; color:#b45309;">${qf(totBonus)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1;">${qf(lastHitung)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1;">${qf(lastReal)}</td>
                <td style="padding:6px 4px; text-align:center; border:1px solid #cbd5e1; color:${totSelisih < 0 ? '#991b1b' : '#065f46'};">${qf(totSelisih)}</td>
              </tr>
            </tfoot>
          </table>${sigRow('Mandor Produksi', 'Penanggung Jawab', 'Mengetahui', 'Marindo Citra Bahari')}`);
      });
      const bexps = document.getElementById('btn-exp-stok');
      if (bexps) bexps.addEventListener('click', () => {
        const { rows, activeYm } = getFilteredStokRows();
        exportCSV(`stok_es_balok_${activeYm || 'all'}.csv`, [['Tanggal','TIR','Masuk','Jual','Rusak','Bonus','Hitungan','Real','Selisih'], ...rows.map(r=>[fmtDate(r.tanggal),r.tir,r.masuk,r.keluar,r.rusak,r.bonus,r.hitungan,r.real,r.selisih])]);
      });

      // Multi-Input Sales Form
      const msContainer = document.getElementById('multi-sale-rows');
      if (msContainer) {
        const updateMultiTotals = (sourceEl) => {
          let totQty = 0, totCash = 0, totTf = 0, totPotong = 0, totPiutang = 0, validCount = 0;
          msContainer.querySelectorAll('.ms-row').forEach(row => {
            const cust = row.querySelector('.ms-cust').value.trim();
            const q = Number(row.querySelector('.ms-qty').value) || 0;
            const pr = Number(row.querySelector('.ms-price').value) || 0;
            const met = row.querySelector('.ms-method').value;
            const subInp = row.querySelector('.ms-sub');
            const subM = row.querySelector('.ms-sub-m');

            if (sourceEl && (sourceEl === subInp || sourceEl === subM) && row.contains(sourceEl)) {
              row.dataset.manualSub = '1';
              const mv = sourceEl.value;
              if (sourceEl === subInp && subM) subM.value = mv;
              if (sourceEl === subM && subInp) subInp.value = mv;
            } else if (sourceEl && row.contains(sourceEl) && (sourceEl.classList.contains('ms-qty') || sourceEl.classList.contains('ms-price') || sourceEl.classList.contains('ms-prod'))) {
              delete row.dataset.manualSub;
            }

            let sub = Math.round(q * pr);
            if (row.dataset.manualSub === '1') {
              const rawManual = (subInp && subInp.value !== '') ? subInp.value : (subM ? subM.value : '');
              sub = rawManual !== '' ? (Number(rawManual) || 0) : 0;
            } else {
              if (subInp) subInp.value = sub > 0 ? sub : '';
              if (subM) subM.value = sub > 0 ? sub : '';
            }

            if (cust && q > 0) {
              validCount++;
              totQty += q;
              if (met === 'CASH') totCash += sub;
              else if (met === 'TF') totTf += sub;
              else if (met === 'POTONG') totPotong += sub;
              else totPiutang += sub;
            }
          });
          document.getElementById('ms-tot-qty').textContent = qf(totQty);
          document.getElementById('ms-tot-cash').textContent = rp(totCash);
          document.getElementById('ms-tot-tf').textContent = rp(totTf);
          document.getElementById('ms-tot-potong').textContent = rp(totPotong);
          document.getElementById('ms-tot-piutang').textContent = rp(totPiutang);
          document.getElementById('ms-grand-total').textContent = rp(totCash + totTf + totPotong + totPiutang);
          document.getElementById('btn-save-multi-sales').textContent = `Simpan Semua Nota (${validCount})`;
        };

        const addSaleRow = () => {
          const row = document.createElement('div');
          row.className = 'ms-row grid grid-cols-12 md:grid-cols-[minmax(0,1.75fr)_minmax(0,2.35fr)_minmax(0,0.68fr)_minmax(0,0.92fr)_minmax(0,1fr)_minmax(0,1.65fr)_2.25rem] gap-2.5 items-center px-3 py-2.5 hover:bg-slate-50/70 transition-colors';
          row.innerHTML = `
            <div class="col-span-12 md:col-auto min-w-0">
              <input list="cust-datalist" type="text" placeholder="Nama pembeli (BUNDA)" class="ms-cust w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2.5 text-xs uppercase bg-white placeholder:text-slate-400" />
            </div>
            <div class="col-span-8 md:col-auto min-w-0">
              <select class="ms-prod w-full min-w-0 h-9 border border-slate-300 rounded-lg px-2 text-xs bg-white truncate">
                ${state.products.map(p => `<option value="${p.id}" data-price="${p.harga}">${esc(p.nama)}</option>`).join('')}
              </select>
            </div>
            <div class="col-span-4 md:col-auto min-w-0">
              <input type="number" step="0.5" min="0" placeholder="0" class="ms-qty w-full h-9 border border-slate-300 rounded-lg px-2.5 text-xs text-center num bg-white placeholder:text-slate-400" />
            </div>
            <div class="col-span-6 md:col-auto min-w-0">
              <input type="number" min="0" value="${state.products[0]?.harga || 15000}" class="ms-price w-full h-9 border border-slate-300 rounded-lg px-2.5 text-xs text-center num bg-white" />
            </div>
            <div class="col-span-6 md:col-auto hidden md:block min-w-0">
              <input type="number" min="0" placeholder="0" class="ms-sub w-full h-9 border border-slate-300 rounded-lg px-2 text-xs text-center font-bold text-[#055178] num bg-white placeholder:text-slate-400" title="Otomatis dari QTY × Harga, atau ketik manual untuk pembulatan" />
            </div>
            <div class="col-span-6 md:col-auto min-w-0">
              <input type="hidden" class="ms-method" value="CASH" />
              <button type="button" class="ms-method-btn relative w-full min-w-0 h-9 pl-2 pr-6 rounded-lg border text-[11px] font-semibold flex items-center justify-center transition cursor-pointer whitespace-nowrap bg-emerald-50/70 border-emerald-200 text-emerald-800 hover:border-emerald-400">
                <span class="ms-method-content inline-flex items-center justify-center gap-1.5 min-w-0 truncate">
                  <i data-lucide="banknote" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">CASH</span>
                </span>
                <i data-lucide="chevron-down" class="w-3.5 h-3.5 shrink-0 opacity-60 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"></i>
              </button>
            </div>
            <div class="col-span-12 md:col-auto flex items-center justify-between md:justify-center">
              <label class="md:hidden flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">Subtotal:<input type="number" min="0" placeholder="0" class="ms-sub-m w-28 h-8 border border-slate-300 rounded-lg px-2 text-xs text-center font-bold text-[#055178] num bg-white" /></label>
              <button type="button" class="ms-del w-8 h-8 rounded-lg border border-slate-200 text-slate-400 hover:text-[#991b1b] hover:border-red-200 hover:bg-red-50 flex items-center justify-center text-sm font-bold transition" title="Hapus baris">×</button>
            </div>
          `;
          const prodSel = row.querySelector('.ms-prod');
          const priceInp = row.querySelector('.ms-price');
          prodSel.addEventListener('change', () => {
            priceInp.value = prodSel.options[prodSel.selectedIndex].dataset.price;
            delete row.dataset.manualSub;
            updateMultiTotals(prodSel);
          });
          const methodBtn = row.querySelector('.ms-method-btn');
          const methodHidden = row.querySelector('.ms-method');
          const applyMethodUI = (val) => {
            const meta = MS_METHODS.find(m => m.value === val) || MS_METHODS[0];
            methodHidden.value = meta.value;
            methodBtn.className = `ms-method-btn relative w-full min-w-0 h-9 pl-2 pr-6 rounded-lg border text-[11px] font-semibold flex items-center justify-center transition cursor-pointer whitespace-nowrap ${meta.btnCls}`;
            methodBtn.querySelector('.ms-method-content').innerHTML = `<i data-lucide="${meta.icon}" class="w-3.5 h-3.5 shrink-0"></i><span>${meta.label}</span>`;
            if (window.lucide) lucide.createIcons();
          };
          methodBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            openMsMethodMenu(methodBtn, methodHidden.value, (val) => {
              applyMethodUI(val);
              updateMultiTotals();
            });
          });
          row.querySelector('.ms-cust').addEventListener('change', (e) => {
            const match = state.customers.find(c => c.nama.toUpperCase() === e.target.value.trim().toUpperCase());
            if (match) {
              if (match.kategori === 'Potong Nota') applyMethodUI('POTONG');
              else if (match.kategori === 'Internal') applyMethodUI('PIUTANG');
              if (match.defaultPrice === 17000) {
                const p2 = state.products.find(p => p.harga === 17000);
                if (p2) { prodSel.value = p2.id; priceInp.value = p2.harga; }
              }
            }
            updateMultiTotals();
          });
          row.querySelectorAll('input, select').forEach(el => el.addEventListener('input', (e) => updateMultiTotals(e.target)));
          row.querySelector('.ms-del').addEventListener('click', () => {
            if (msContainer.querySelectorAll('.ms-row').length > 1) row.remove();
            else { row.querySelector('.ms-cust').value = ''; row.querySelector('.ms-qty').value = ''; delete row.dataset.manualSub; row.querySelector('.ms-sub').value = ''; const sm = row.querySelector('.ms-sub-m'); if (sm) sm.value = ''; }
            updateMultiTotals();
          });
          msContainer.appendChild(row);
          if (window.lucide) lucide.createIcons();
        };

        // Start with 3 ready rows
        addSaleRow(); addSaleRow(); addSaleRow();
        updateMultiTotals();

        document.getElementById('btn-add-sale-row').addEventListener('click', () => { addSaleRow(); updateMultiTotals(); });
        document.getElementById('btn-add-5-rows').addEventListener('click', () => { for (let i = 0; i < 5; i++) addSaleRow(); updateMultiTotals(); });
        document.getElementById('btn-clear-rows').addEventListener('click', () => { msContainer.innerHTML = ''; addSaleRow(); addSaleRow(); addSaleRow(); updateMultiTotals(); });

        document.getElementById('btn-save-multi-sales').addEventListener('click', () => {
          const tgl = document.getElementById('multi-sale-date').value || todayISO();
          const saved = [];
          msContainer.querySelectorAll('.ms-row').forEach(row => {
            const cust = row.querySelector('.ms-cust').value.trim().toUpperCase();
            const qty = Number(row.querySelector('.ms-qty').value) || 0;
            const harga = Number(row.querySelector('.ms-price').value) || 0;
            const prodId = row.querySelector('.ms-prod').value;
            const met = row.querySelector('.ms-method').value;
            if (!cust || qty <= 0) return;

            const subInp = row.querySelector('.ms-sub');
            const subM = row.querySelector('.ms-sub-m');
            const manualVal = row.dataset.manualSub === '1'
              ? Number((subInp && subInp.value !== '') ? subInp.value : (subM ? subM.value : 0))
              : NaN;
            const total = !isNaN(manualVal) && manualVal >= 0 ? Math.round(manualVal) : Math.round(qty * harga);
            const bc = met === 'CASH' ? total : 0;
            const bt = met === 'TF' ? total : 0;
            const bp = met === 'POTONG' ? total : 0;
            const piutang = met === 'PIUTANG' ? total : 0;
            const noNota = formatNoNota(getNextNotaSeqForMonth(tgl), tgl);
            const rec = {
              id: uid('S'), noNota, tanggal: tgl, customerNama: cust, productId: prodId,
              qty, hargaSatuan: harga, diskon: 0, totalTagihan: total,
              bayarCash: bc, bayarTf: bt, potongNota: bp, bankId: bt > 0 ? 'B1' : '',
              sisaPiutang: piutang, statusBayar: piutang === 0 ? 'Lunas' : 'Piutang',
              status: 'aktif', catatan: met
            };
            state.sales.push(rec);
            if (bc > 0) state.cashbook.push({ id: uid('K'), tanggal: tgl, akun: 'cash', bankId: '', tipe: 'masuk', kategori: 'Penjualan Es (Cash)', nominal: bc, keterangan: `Cash ${cust} (${noNota})` });
            if (bt > 0) state.cashbook.push({ id: uid('K'), tanggal: tgl, akun: 'bank', bankId: 'B1', tipe: 'masuk', kategori: 'Penjualan Es (TF)', nominal: bt, keterangan: `TF ${cust} (${noNota})` });
            saved.push(rec);
          });

          if (saved.length === 0) {
            toast('Isi minimal 1 baris pembeli & QTY terlebih dahulu.', 'error');
            return;
          }
          const sumQ = saved.reduce((a, r) => a + r.qty, 0);
          const sumRp = saved.reduce((a, r) => a + r.totalTagihan, 0);
          addAudit('Multi Nota Penjualan', 'Penjualan', `${saved.length} nota tgl ${tgl} • ${qf(sumQ)} balok (${rp(sumRp)})`);
          state.subTabs.penjualan = 'riwayat';
          saveState();
          toast(`${saved.length} nota (${qf(sumQ)} balok) berhasil disimpan!`);
          render();
        });
      }

      // Sales filters
      const fss = document.getElementById('f-sales-search');
      if (fss) fss.addEventListener('change', (e) => { state.filters.salesSearch = e.target.value; render(); });
      const fsm = document.getElementById('f-sales-month');
      if (fsm) fsm.addEventListener('change', (e) => { state.filters.salesMonth = e.target.value; state.filters.salesDate = ''; render(); });
      const fsk = document.getElementById('f-sales-ket');
      if (fsk) fsk.addEventListener('change', (e) => { state.filters.salesKet = e.target.value; render(); });
      const brsf = document.getElementById('btn-reset-sales-filter');
      if (brsf) brsf.addEventListener('click', () => {
        state.filters.salesSearch = '';
        state.filters.salesMonth = '';
        state.filters.salesDate = '';
        state.filters.salesKet = 'ALL';
        render();
      });
      document.querySelectorAll('[data-sales-view]').forEach(btn => btn.addEventListener('click', () => {
        state.filters.salesView = btn.dataset.salesView;
        render();
      }));
      const bpsr = document.getElementById('btn-print-sales-rekap');
      if (bpsr) bpsr.addEventListener('click', () => {
        const filtered = getFilteredSales();
        const rekap = buildSalesRekapGrouped(filtered);
        const filterLabel = getSalesFilterLabel();
        const bodyRows = rekap.groups.length
          ? rekap.groups.map(g => {
              const rowsHtml = g.rows.map((s, idx) => `
                <tr style="background:${idx % 2 === 1 ? '#f8fafc' : '#ffffff'}; page-break-inside:avoid;">
                  ${idx === 0 ? `<td rowspan="${g.rows.length + 1}" style="padding:3px 2px; text-align:center; vertical-align:middle; border:1px solid #94a3b8; font-weight:700; background:#f8fafc; white-space:nowrap;">${esc(fmtDate(g.tanggal))}</td>` : ''}
                  <td style="padding:2.8px 3px; text-align:left; border:1px solid #cbd5e1; font-weight:600;">${esc(s.customerNama)}</td>
                  <td style="padding:2.8px 3px; text-align:left; border:1px solid #cbd5e1;">${esc(getSaleItemLabel(s))}</td>
                  <td style="padding:2.8px 2px; text-align:center; border:1px solid #cbd5e1;">${qf(s.qty)}</td>
                  <td style="padding:2.8px 2.5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${rp(s.hargaSatuan)}</td>
                  <td style="padding:2.8px 2.5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:600;">${rp(s.totalTagihan)}</td>
                  <td style="padding:2.8px 2px; text-align:center; border:1px solid #cbd5e1; font-weight:700; font-size:6.2px;">${getSaleKet(s)}</td>
                  <td style="padding:2.8px 2.5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${s.bayarCash ? rp(s.bayarCash) : '-'}</td>
                  <td style="padding:2.8px 2.5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#055178;">${s.bayarTf ? rp(s.bayarTf) : '-'}</td>
                  <td style="padding:2.8px 2.5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${s.potongNota ? rp(s.potongNota) : '-'}</td>
                  <td style="padding:2.8px 2.5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:${s.sisaPiutang ? '#991b1b' : '#64748b'}; font-weight:${s.sisaPiutang ? '600' : '400'};">${s.sisaPiutang ? rp(s.sisaPiutang) : '-'}</td>
                </tr>`).join('');
              const sumRow = `
                <tr style="background:#e0f2fe; color:#055178; font-weight:800; page-break-inside:avoid;">
                  <td colspan="2" style="padding:3px 3px; text-align:center; border:1px solid #055178; letter-spacing:0.3px;">JUMLAH</td>
                  <td style="padding:3px 2px; text-align:center; border:1px solid #055178;">${qf(g.sub.qty)}</td>
                  <td style="padding:3px 2px; text-align:center; border:1px solid #055178;">-</td>
                  <td style="padding:3px 2.5px; text-align:right; border:1px solid #055178; white-space:nowrap;">${rp(g.sub.total)}</td>
                  <td style="padding:3px 2px; text-align:center; border:1px solid #055178;">-</td>
                  <td style="padding:3px 2.5px; text-align:right; border:1px solid #055178; white-space:nowrap;">${g.sub.cash ? rp(g.sub.cash) : '-'}</td>
                  <td style="padding:3px 2.5px; text-align:right; border:1px solid #055178; white-space:nowrap;">${g.sub.tf ? rp(g.sub.tf) : '-'}</td>
                  <td style="padding:3px 2.5px; text-align:right; border:1px solid #055178; white-space:nowrap;">${g.sub.potong ? rp(g.sub.potong) : '-'}</td>
                  <td style="padding:3px 2.5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:${g.sub.piutang ? '#991b1b' : '#055178'};">${g.sub.piutang ? rp(g.sub.piutang) : '-'}</td>
                </tr>`;
              return rowsHtml + sumRow;
            }).join('')
          : `<tr><td colspan="11" style="padding:10px; text-align:center; border:1px solid #cbd5e1; color:#64748b;">Tidak ada data penjualan sesuai filter.</td></tr>`;

        openPrint(`
          ${letterhead('REKAP PENJUALAN PER HARI', filterLabel)}
          <div style="border:1px solid #055178; border-radius:6px; overflow:hidden; margin-bottom:8px; font-variant-numeric:tabular-nums; page-break-inside:avoid; width:100%; max-width:100%; box-sizing:border-box;">
            <div style="display:flex; align-items:stretch; width:100%; min-width:0;">
              <div style="background:#055178; color:#ffffff; padding:5px 8px; display:flex; flex-direction:column; justify-content:center; flex:0 0 116px; border-right:1px solid #043e5d;">
                <div style="font-size:6.3px; font-weight:600; color:#bae6fd; text-transform:uppercase; letter-spacing:0.4px;">Ringkasan</div>
                <div style="font-size:8.2px; font-weight:800; color:#ffffff; line-height:1.25;">${rekap.groups.length} HARI • ${rekap.grand.count} NOTA</div>
              </div>
              <div style="flex:1; min-width:0; display:grid; grid-template-columns:0.55fr 1.15fr 1.1fr 1.1fr 1.05fr 1.1fr; background:#f8fafc; text-align:center;">
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1;"><div style="font-size:6px; font-weight:700; color:#64748b; text-transform:uppercase;">QTY</div><div style="font-size:7.8px; font-weight:800; color:#0f172a; margin-top:1px; white-space:nowrap;">${qf(rekap.grand.qty)}</div></div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1; background:#f1f5f9;"><div style="font-size:6px; font-weight:700; color:#055178; text-transform:uppercase;">Total</div><div style="font-size:7.8px; font-weight:800; color:#055178; margin-top:1px; white-space:nowrap;">${rp(rekap.grand.total)}</div></div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1;"><div style="font-size:6px; font-weight:700; color:#055178; text-transform:uppercase;">Cash</div><div style="font-size:7.8px; font-weight:700; color:#0f172a; margin-top:1px; white-space:nowrap;">${rp(rekap.grand.cash)}</div></div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1;"><div style="font-size:6px; font-weight:700; color:#475569; text-transform:uppercase;">TF BNI</div><div style="font-size:7.8px; font-weight:700; color:#055178; margin-top:1px; white-space:nowrap;">${rp(rekap.grand.tf)}</div></div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1;"><div style="font-size:6px; font-weight:700; color:#0f172a; text-transform:uppercase;">Potong Nota</div><div style="font-size:7.8px; font-weight:700; color:#0f172a; margin-top:1px; white-space:nowrap;">${rp(rekap.grand.potong)}</div></div>
                <div style="padding:4px 3px; min-width:0;"><div style="font-size:6px; font-weight:700; color:#991b1b; text-transform:uppercase;">Piutang</div><div style="font-size:7.8px; font-weight:700; color:#991b1b; margin-top:1px; white-space:nowrap;">${rp(rekap.grand.piutang)}</div></div>
              </div>
            </div>
          </div>
          <table class="daily-sales-print-tbl" style="width:100%; border-collapse:collapse; font-size:6.9px; font-variant-numeric:tabular-nums; margin-bottom:12px;">
            <colgroup>
              <col style="width:7%;">
              <col style="width:11%;">
              <col style="width:16%;">
              <col style="width:4%;">
              <col style="width:8.5%;">
              <col style="width:9.5%;">
              <col style="width:7.5%;">
              <col style="width:9%;">
              <col style="width:9%;">
              <col style="width:9.5%;">
              <col style="width:9%;">
            </colgroup>
            <thead><tr style="background:#055178; color:#fff;">
              <th style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">Tanggal</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Nama Pembeli</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Nama Barang</th>
              <th style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">QTY</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Harga</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Total</th>
              <th style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">Ket</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Cash</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">TF</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Potong Nota</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Piutang</th>
            </tr></thead>
            <tbody>${bodyRows}</tbody>
            <tfoot><tr style="background:#055178; color:#ffffff; font-weight:800;">
              <td colspan="3" style="padding:4px 3px; text-align:center; border:1px solid #043e5d;">TOTAL (${rekap.grand.count} NOTA)</td>
              <td style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">${qf(rekap.grand.qty)}</td>
              <td style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">-</td>
              <td style="padding:4px 2.5px; text-align:right; border:1px solid #043e5d; white-space:nowrap;">${rp(rekap.grand.total)}</td>
              <td style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">-</td>
              <td style="padding:4px 2.5px; text-align:right; border:1px solid #043e5d; white-space:nowrap;">${rp(rekap.grand.cash)}</td>
              <td style="padding:4px 2.5px; text-align:right; border:1px solid #043e5d; white-space:nowrap;">${rp(rekap.grand.tf)}</td>
              <td style="padding:4px 2.5px; text-align:right; border:1px solid #043e5d; white-space:nowrap;">${rp(rekap.grand.potong)}</td>
              <td style="padding:4px 2.5px; text-align:right; border:1px solid #043e5d; white-space:nowrap;">${rp(rekap.grand.piutang)}</td>
            </tr></tfoot>
          </table>
          ${sigRow('Disiapkan Oleh', 'Admin / Kasir', 'Mengetahui / Menyetujui', 'Pimpinan Marindo Citra Bahari')}
        `);
      });
      const bes = document.getElementById('btn-exp-sales');
      if (bes) bes.addEventListener('click', () => {
        const rows = state.subTabs.penjualan === 'riwayat' ? getFilteredSales() : state.sales;
        exportCSV('rekap_penjualan_es_balok.csv', [['Tanggal','No Nota','Pembeli','QTY','Harga','Total','Cash','TF','Potong Nota','Piutang','Status'], ...rows.map(s=>[fmtDate(s.tanggal),s.noNota,s.customerNama,s.qty,s.hargaSatuan,s.totalTagihan,s.bayarCash,s.bayarTf,s.potongNota,s.sisaPiutang,s.status==='void'?'VOID':s.statusBayar])]);
      });

      // Sale row actions
      document.querySelectorAll('[data-print-nota]').forEach(b => b.addEventListener('click', () => {
        const s = state.sales.find(x => x.id === b.dataset.printNota);
        if (!s) return;
        const p = state.products.find(x => x.id === s.productId);
        openPrint(`${letterhead('NOTA PENJUALAN', `NO. NOTA: ${s.noNota} • TANGGAL: ${fmtDate(s.tanggal)}`)}
          <div style="font-size:12px; margin-bottom:10px;">Pembeli: <strong>${esc(s.customerNama)}</strong></div>
          <table style="width:100%; border-collapse:collapse; font-size:11.5px; margin-bottom:12px;">
            <tr style="background:#f1f5f9; border-top:1px solid #94a3b8; border-bottom:1px solid #94a3b8;"><th style="padding:6px; text-align:left;">Barang</th><th style="padding:6px; text-align:right;">QTY</th><th style="padding:6px; text-align:right;">Harga</th><th style="padding:6px; text-align:right;">Total</th></tr>
            <tr><td style="padding:7px 6px;">${esc(p?p.nama:'Es Balok')}</td><td style="padding:7px 6px; text-align:center;">${qf(s.qty)}</td><td style="padding:7px 6px; text-align:right;">${rp(s.hargaSatuan)}</td><td style="padding:7px 6px; text-align:right; font-weight:700;">${rp(s.totalTagihan)}</td></tr>
          </table>
          <div style="font-size:11px; color:#475569;">Cash: <strong>${rp(s.bayarCash)}</strong> • TF BNI: <strong>${rp(s.bayarTf)}</strong> • Potong Nota: <strong>${rp(s.potongNota)}</strong> • Piutang: <strong style="color:#991b1b;">${rp(s.sisaPiutang)}</strong></div>
          <div style="border:1px solid #cbd5e1; background:#f8fafc; padding:10px 14px; border-radius:6px; font-size:10.5px; color:#334155; margin-top:12px;">
            <div style="font-weight:800; color:#055178; margin-bottom:4px; font-size:10.5px;">Payment Please T/T to</div>
            <div style="display:grid; grid-template-columns:108px 10px 1fr; row-gap:2px; font-size:10px; line-height:1.45;">
              <span style="color:#475569; font-weight:600;">Bank</span><span>:</span><strong style="color:#0f172a;">BANK NEGARA INDONESIA (BNI)</strong>
              <span style="color:#475569; font-weight:600;">Account Number</span><span>:</span><strong style="color:#055178; font-size:11px; letter-spacing:0.3px;">8886118187</strong>
              <span style="color:#475569; font-weight:600;">Account Name</span><span>:</span><strong style="color:#0f172a;">KOPERASI PRODUSEN MARINDO CITRA BAHARI</strong>
            </div>
            <div style="font-size:9px; color:#64748b; margin-top:5px;">Pembayaran juga dapat dilakukan secara tunai (Cash) di kantor pabrik. Mohon kirimkan bukti transfer setelah pembayaran.</div>
          </div>
          ${sigRow('Penerima', s.customerNama, 'Admin Pabrik', 'Marindo Citra Bahari')}`);
      }));
      document.querySelectorAll('[data-copy-nota]').forEach(b => b.addEventListener('click', () => {
        const s = state.sales.find(x => x.id === b.dataset.copyNota);
        if (!s) return;
        copyText(`*NOTA ES BALOK — MARINDO CITRA BAHARI*\nNo: ${s.noNota}\nTgl: ${fmtDate(s.tanggal)}\nPembeli: ${s.customerNama}\nQTY: ${qf(s.qty)} balok\nTotal: ${rp(s.totalTagihan)}\nCash: ${rp(s.bayarCash)} | TF: ${rp(s.bayarTf)} | Potong: ${rp(s.potongNota)}\nSisa Piutang: ${rp(s.sisaPiutang)}\n\n*Payment Please T/T to:*\nBank: BANK NEGARA INDONESIA (BNI)\nAccount Number: 8886118187\nAccount Name: KOPERASI PRODUSEN MARINDO CITRA BAHARI`);
      }));
      document.querySelectorAll('[data-pay-sale]').forEach(b => b.addEventListener('click', () => {
        const s = state.sales.find(x => x.id === b.dataset.paySale);
        if (!s) return;
        openModal(`Pelunasan Piutang — ${s.customerNama}`, `
          <form id="form-pay" class="space-y-3 text-xs">
            <div class="p-3 bg-slate-50 rounded-xl font-bold text-[#991b1b]">Sisa Piutang: ${rp(s.sisaPiutang)}</div>
            <div><label>Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2"/></div>
            <div><label>Nominal (Rp)</label><input type="number" name="nominal" value="${s.sisaPiutang}" max="${s.sisaPiutang}" min="1" required class="w-full mt-1 border rounded-lg px-2.5 py-2"/></div>
            <div><label>Metode</label><select name="akun" class="w-full mt-1 border rounded-lg px-2.5 py-2"><option value="cash">Cash</option><option value="bank">TF BNI</option></select></div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold">Simpan Pelunasan</button>
          </form>`);
        document.getElementById('form-pay').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target); const nom = Number(fd.get('nominal')); const akun = fd.get('akun'); const tgl = fd.get('tanggal');
          const cashId = uid('K');
          if (akun === 'cash') s.bayarCash += nom; else s.bayarTf += nom;
          s.sisaPiutang = Math.max(0, s.sisaPiutang - nom);
          s.statusBayar = s.sisaPiutang === 0 ? 'Lunas' : 'Sebagian';
          if (!Array.isArray(s.payments)) s.payments = [];
          s.payments.push({ id: uid('PAY'), cashId, tanggal: tgl, akun, nominal: nom });
          state.cashbook.push({ id: cashId, saleId: s.id, tanggal: tgl, akun, bankId: akun==='bank'?'B1':'', tipe: 'masuk', kategori: 'Pelunasan Piutang', nominal: nom, keterangan: `Piutang ${s.customerNama} (${s.noNota})` });
          addAudit('Pelunasan', 'Piutang', `${s.customerNama} bayar ${rp(nom)} (${akun.toUpperCase()})`);
          closeModal(); saveState(); toast('Pelunasan berhasil dicatat!'); render();
        });
      }));
      document.querySelectorAll('[data-undo-pay]').forEach(b => b.addEventListener('click', () => {
        const cashId = b.dataset.undoPay;
        const cIdx = state.cashbook.findIndex(k => k.id === cashId);
        if (cIdx === -1) return;
        const entry = state.cashbook[cIdx];
        const sale = state.sales.find(s => s.id === entry.saleId || (entry.keterangan && entry.keterangan.includes(`(${s.noNota})`)));
        if (!sale) { toast('Nota penjualan tidak ditemukan.', 'error'); return; }
        const nom = Number(entry.nominal || 0);
        if (entry.akun === 'cash') sale.bayarCash = Math.max(0, Number(sale.bayarCash || 0) - nom);
        else sale.bayarTf = Math.max(0, Number(sale.bayarTf || 0) - nom);
        sale.sisaPiutang = Number(sale.sisaPiutang || 0) + nom;
        sale.statusBayar = (sale.bayarCash + sale.bayarTf + sale.potongNota) <= 0 ? 'Piutang' : (sale.sisaPiutang > 0 ? 'Sebagian' : 'Lunas');
        if (Array.isArray(sale.payments)) sale.payments = sale.payments.filter(p => p.cashId !== cashId);
        state.cashbook.splice(cIdx, 1);
        addAudit('Batal Pelunasan', 'Piutang', `Batalkan pelunasan ${sale.customerNama} (${sale.noNota}) ${rp(nom)} (${entry.akun.toUpperCase()})`);
        saveState(); toast(`Pelunasan ${sale.customerNama} (${rp(nom)}) berhasil dibatalkan!`); render();
      }));
      document.querySelectorAll('[data-del-pay]').forEach(b => b.addEventListener('click', () => {
        const cashId = b.dataset.delPay;
        const cIdx = state.cashbook.findIndex(k => k.id === cashId);
        if (cIdx === -1) return;
        const entry = state.cashbook[cIdx];
        openModal('Hapus Riwayat Pelunasan', `
          <div class="space-y-3 text-xs">
            <p class="text-slate-700 leading-relaxed">Hapus catatan pelunasan <strong>${esc(entry.keterangan)}</strong> sebesar <strong class="text-[#991b1b]">${rp(entry.nominal)}</strong> (${esc(fmtDate(entry.tanggal))}) dari Arus Kas?</p>
            <p class="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">Catatan ini tidak terhubung ke nomor nota tertentu (data impor awal), jadi menghapusnya hanya menghapus baris di Arus Kas.</p>
            <div class="flex gap-2 justify-end pt-1">
              <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
              <button id="btn-confirm-del-pay" type="button" class="px-3.5 py-2 rounded-lg bg-[#991b1b] hover:bg-red-900 text-white font-semibold">Hapus</button>
            </div>
          </div>`);
        document.getElementById('btn-confirm-del-pay').addEventListener('click', () => {
          const i = state.cashbook.findIndex(k => k.id === cashId);
          if (i !== -1) {
            const removed = state.cashbook.splice(i, 1)[0];
            addAudit('Hapus Pelunasan', 'Arus Kas', `${removed.keterangan} ${rp(removed.nominal)} (${removed.akun.toUpperCase()})`);
            saveState();
          }
          closeModal(); render();
          toast('Catatan pelunasan berhasil dihapus dari Arus Kas.');
        });
      }));
      document.querySelectorAll('[data-edit-sale]').forEach(b => b.addEventListener('click', () => {
        const s = state.sales.find(x => x.id === b.dataset.editSale);
        if (!s) return;
        const cashEntry = state.cashbook.find(k => k.kategori === 'Penjualan Es (Cash)' && k.keterangan && k.keterangan.includes(`(${s.noNota})`));
        const tfEntry = state.cashbook.find(k => k.kategori === 'Penjualan Es (TF)' && k.keterangan && k.keterangan.includes(`(${s.noNota})`));
        const hasLinkedCash = !!(cashEntry || tfEntry);
        openModal(`Edit Nota Penjualan — ${s.noNota}`, `
          <form id="form-edit-sale" class="space-y-3 text-xs">
            <datalist id="edit-sale-cust-list">${state.customers.map(c => `<option value="${esc(c.nama)}"></option>`).join('')}</datalist>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Tanggal</label>
                <input name="tanggal" type="date" value="${esc(s.tanggal)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2" />
              </div>
              <div>
                <label class="font-semibold text-slate-600">Pembeli / Kapal</label>
                <input name="customerNama" list="edit-sale-cust-list" value="${esc(s.customerNama)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase" />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div class="sm:col-span-2">
                <label class="font-semibold text-slate-600">Barang</label>
                <select name="productId" id="es-prod" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2">
                  ${state.products.map(p => `<option value="${esc(p.id)}" data-harga="${Number(p.harga)}" ${p.id===s.productId?'selected':''}>${esc(p.nama)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="font-semibold text-slate-600">QTY (Balok)</label>
                <input name="qty" id="es-qty" type="number" step="0.5" min="0.5" value="${Number(s.qty)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Harga Satuan (Rp)</label>
                <input name="hargaSatuan" id="es-harga" type="number" min="0" value="${Number(s.hargaSatuan)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num" />
              </div>
              <div>
                <label class="font-semibold text-slate-600">Total Tagihan (Rp)</label>
                <input name="totalTagihan" id="es-total" type="number" min="0" value="${Number(s.totalTagihan)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 num font-bold text-[#055178]" />
              </div>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-bold text-slate-700 text-[11px] uppercase tracking-wide">Rincian Pembayaran</span>
                <div class="flex flex-wrap gap-1">
                  <button type="button" data-es-quick="CASH" class="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">Semua Cash</button>
                  <button type="button" data-es-quick="TF" class="px-2 py-0.5 rounded bg-sky-50 hover:bg-sky-100 text-[#055178] border border-sky-200 text-[10px] font-semibold">Semua TF</button>
                  <button type="button" data-es-quick="POTONG" class="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-semibold">Potong Nota</button>
                  <button type="button" data-es-quick="PIUTANG" class="px-2 py-0.5 rounded bg-red-50 hover:bg-red-100 text-[#991b1b] border border-red-200 text-[10px] font-semibold">Semua Piutang</button>
                </div>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label class="text-[10.5px] font-semibold text-emerald-700">Cash (Rp)</label>
                  <input name="bayarCash" id="es-cash" type="number" min="0" value="${Number(s.bayarCash||0)}" class="w-full mt-0.5 border border-slate-300 bg-white rounded-lg px-2 py-1.5 num" />
                </div>
                <div>
                  <label class="text-[10.5px] font-semibold text-[#055178]">TF BNI (Rp)</label>
                  <input name="bayarTf" id="es-tf" type="number" min="0" value="${Number(s.bayarTf||0)}" class="w-full mt-0.5 border border-slate-300 bg-white rounded-lg px-2 py-1.5 num" />
                </div>
                <div>
                  <label class="text-[10.5px] font-semibold text-amber-700">Potong Nota</label>
                  <input name="potongNota" id="es-potong" type="number" min="0" value="${Number(s.potongNota||0)}" class="w-full mt-0.5 border border-slate-300 bg-white rounded-lg px-2 py-1.5 num" />
                </div>
                <div>
                  <label class="text-[10.5px] font-semibold text-[#991b1b]">Sisa Piutang</label>
                  <div id="es-piutang-disp" class="w-full mt-0.5 border border-slate-200 bg-slate-100 rounded-lg px-2 py-1.5 num font-bold text-[#991b1b]">${rp(s.sisaPiutang||0)}</div>
                </div>
              </div>
              <div id="es-warn" class="hidden text-[11px] font-semibold text-[#991b1b] bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">Total pembayaran melebihi Total Tagihan!</div>
            </div>
            <label class="flex items-start gap-2 text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5 cursor-pointer">
              <input type="checkbox" name="syncCashbook" id="es-sync-cb" ${hasLinkedCash ? 'checked' : ''} class="mt-0.5 rounded border-slate-300" />
              <span>Sesuaikan juga entri terkait di <strong>Arus Kas (Cash / TF BNI)</strong>.${hasLinkedCash ? ' <span class="text-[#055178] font-semibold">(Entri terhubung ditemukan)</span>' : ' <span class="text-slate-400">(Tidak ada entri otomatis yang terhubung untuk nota ini)</span>'}</span>
            </label>
            <div class="flex gap-2 justify-end pt-1">
              <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
              <button type="submit" id="btn-save-edit-sale" class="px-5 py-2 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Perubahan</button>
            </div>
          </form>`);
        const esProd = document.getElementById('es-prod');
        const esQty = document.getElementById('es-qty');
        const esHarga = document.getElementById('es-harga');
        const esTotal = document.getElementById('es-total');
        const esCash = document.getElementById('es-cash');
        const esTf = document.getElementById('es-tf');
        const esPotong = document.getElementById('es-potong');
        const esPiutangDisp = document.getElementById('es-piutang-disp');
        const esWarn = document.getElementById('es-warn');
        const parseNum = (el) => {
          if (!el) return 0;
          const raw = String(el.value || '').trim();
          if (!raw) return 0;
          const v = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
          const n = Number(v);
          return isFinite(n) ? n : 0;
        };
        const recalcTotal = () => {
          const q = parseNum(esQty);
          const h = parseNum(esHarga);
          esTotal.value = Math.round(q * h);
          recalcPiutang();
        };
        const recalcPiutang = () => {
          const tot = Math.round(parseNum(esTotal));
          const paid = Math.round(parseNum(esCash) + parseNum(esTf) + parseNum(esPotong));
          const sisa = tot - paid;
          if (sisa < 0) {
            esPiutangDisp.textContent = rp(sisa);
            esWarn.classList.remove('hidden');
          } else {
            esPiutangDisp.textContent = rp(sisa);
            esWarn.classList.add('hidden');
          }
        };
        esProd.addEventListener('change', () => {
          const opt = esProd.options[esProd.selectedIndex];
          const h = Number(opt?.dataset?.harga || 0);
          if (h > 0) { esHarga.value = h; recalcTotal(); }
        });
        esQty.addEventListener('input', recalcTotal);
        esHarga.addEventListener('input', recalcTotal);
        esTotal.addEventListener('input', recalcPiutang);
        [esCash, esTf, esPotong].forEach(el => el.addEventListener('input', recalcPiutang));
        document.querySelectorAll('[data-es-quick]').forEach(qb => qb.addEventListener('click', () => {
          const tot = Math.round(parseNum(esTotal));
          const m = qb.dataset.esQuick;
          esCash.value = m === 'CASH' ? tot : 0;
          esTf.value = m === 'TF' ? tot : 0;
          esPotong.value = m === 'POTONG' ? tot : 0;
          recalcPiutang();
        }));
        document.getElementById('form-edit-sale').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const tgl = String(fd.get('tanggal') || s.tanggal);
          const cust = String(fd.get('customerNama') || s.customerNama).trim().toUpperCase();
          const prodId = String(fd.get('productId') || s.productId);
          const qty = parseNum(esQty);
          const harga = Math.round(parseNum(esHarga));
          const total = Math.round(parseNum(esTotal));
          const bc = Math.round(parseNum(esCash));
          const bt = Math.round(parseNum(esTf));
          const bp = Math.round(parseNum(esPotong));
          if (!cust || qty <= 0) { toast('Pembeli dan QTY wajib diisi dengan benar.', 'error'); return; }
          if (bc + bt + bp > total) { toast('Total pembayaran tidak boleh melebihi Total Tagihan.', 'error'); return; }
          const sisa = total - bc - bt - bp;
          const oldDesc = `${s.customerNama} ${qf(s.qty)} bl ${rp(s.totalTagihan)}`;
          s.tanggal = tgl;
          s.customerNama = cust;
          s.productId = prodId;
          s.qty = qty;
          s.hargaSatuan = harga;
          s.totalTagihan = total;
          s.bayarCash = bc;
          s.bayarTf = bt;
          s.potongNota = bp;
          s.bankId = bt > 0 ? 'B1' : '';
          s.sisaPiutang = sisa;
          s.statusBayar = sisa === 0 ? 'Lunas' : 'Piutang';
          const activeMethods = [bc > 0 ? 'CASH' : '', bt > 0 ? 'TF' : '', bp > 0 ? 'POTONG' : '', sisa > 0 ? 'PIUTANG' : ''].filter(Boolean);
          s.catatan = activeMethods.length === 1 ? activeMethods[0] : (activeMethods.length > 1 ? 'CAMPURAN' : 'CASH');
          if (document.getElementById('es-sync-cb')?.checked) {
            const cIdx = state.cashbook.findIndex(k => k.kategori === 'Penjualan Es (Cash)' && k.keterangan && k.keterangan.includes(`(${s.noNota})`));
            if (bc > 0) {
              if (cIdx !== -1) {
                state.cashbook[cIdx].tanggal = tgl;
                state.cashbook[cIdx].nominal = bc;
                state.cashbook[cIdx].keterangan = `Cash ${cust} (${s.noNota})`;
              } else {
                state.cashbook.push({ id: uid('K'), tanggal: tgl, akun: 'cash', bankId: '', tipe: 'masuk', kategori: 'Penjualan Es (Cash)', nominal: bc, keterangan: `Cash ${cust} (${s.noNota})` });
              }
            } else if (cIdx !== -1) {
              state.cashbook.splice(cIdx, 1);
            }
            const tIdx = state.cashbook.findIndex(k => k.kategori === 'Penjualan Es (TF)' && k.keterangan && k.keterangan.includes(`(${s.noNota})`));
            if (bt > 0) {
              if (tIdx !== -1) {
                state.cashbook[tIdx].tanggal = tgl;
                state.cashbook[tIdx].nominal = bt;
                state.cashbook[tIdx].keterangan = `TF ${cust} (${s.noNota})`;
              } else {
                state.cashbook.push({ id: uid('K'), tanggal: tgl, akun: 'bank', bankId: 'B1', tipe: 'masuk', kategori: 'Penjualan Es (TF)', nominal: bt, keterangan: `TF ${cust} (${s.noNota})` });
              }
            } else if (tIdx !== -1) {
              state.cashbook.splice(tIdx, 1);
            }
          }
          addAudit('Edit Nota', 'Penjualan', `${s.noNota}: ${oldDesc} → ${cust} ${qf(qty)} bl ${rp(total)} (${s.statusBayar})`);
          saveState();
          closeModal();
          render();
          toast(`Nota ${s.noNota} berhasil diperbarui!`);
        });
      }));
      document.querySelectorAll('[data-void-sale]').forEach(b => b.addEventListener('click', () => {
        const s = state.sales.find(x => x.id === b.dataset.voidSale);
        if (!s) return;
        s.status = 'void';
        addAudit('Void Nota', 'Penjualan', `${s.noNota} (${s.customerNama}) dibatalkan`);
        saveState(); toast(`Nota ${s.noNota} dibatalkan (Void).`, 'info'); render();
      }));
      document.querySelectorAll('[data-restore-sale]').forEach(b => b.addEventListener('click', () => {
        const s = state.sales.find(x => x.id === b.dataset.restoreSale);
        if (!s) return;
        s.status = 'active';
        addAudit('Pulihkan Nota', 'Penjualan', `${s.noNota} (${s.customerNama}) dipulihkan dari Void`);
        saveState(); toast(`Nota ${s.noNota} berhasil dipulihkan!`); render();
      }));

      // Cash Actions
      const beo = document.getElementById('btn-edit-opening');
      if (beo) beo.addEventListener('click', openOpeningBalanceModal);
      const baeo = document.getElementById('btn-audit-edit-opening');
      if (baeo) baeo.addEventListener('click', openOpeningBalanceModal);
      const bar = document.getElementById('btn-audit-reset');
      if (bar) bar.addEventListener('click', openResetDataModal);

      const bej = document.getElementById('btn-export-json');
      if (bej) bej.addEventListener('click', () => {
        try {
          const payload = JSON.stringify({ app: 'Marindo IceFlow', exportedAt: new Date().toISOString(), storageKey: STORAGE_KEY, data: state }, null, 2);
          const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `marindo_iceflow_backup_${todayISO()}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          addAudit('Backup Data', 'Audit', `Ekspor JSON (${todayISO()})`);
          saveState();
          toast('Backup JSON berhasil diunduh!');
        } catch (err) {
          toast('Gagal membuat file backup JSON.', 'error');
        }
      });

      const bij = document.getElementById('btn-import-json');
      const iij = document.getElementById('inp-import-json');
      if (bij && iij) {
        bij.addEventListener('click', () => { iij.value = ''; iij.click(); });
        iij.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result || '{}'));
              const next = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
              if (!next || !Array.isArray(next.sales) || !Array.isArray(next.cashbook) || !Array.isArray(next.products)) {
                toast('File JSON tidak valid untuk Marindo IceFlow.', 'error');
                return;
              }
              openModal('Konfirmasi Restore Data?', `
                <div class="space-y-3 text-xs">
                  <p class="text-slate-600 leading-relaxed">Data aktif saat ini akan diganti dengan isi file <strong>${esc(file.name)}</strong>:</p>
                  <div class="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 num">
                    <div>Penjualan: <strong>${next.sales.length} nota</strong></div>
                    <div>Arus Kas: <strong>${next.cashbook.length} mutasi</strong></div>
                    <div>Produksi/Stok: <strong>${Array.isArray(next.productions) ? next.productions.length : 0} hari</strong></div>
                    <div>Kasbon: <strong>${Array.isArray(next.kasbon) ? next.kasbon.length : 0} data</strong></div>
                  </div>
                  <div class="flex justify-end gap-2 pt-1">
                    <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Batal</button>
                    <button type="button" id="btn-confirm-restore-json" class="px-3.5 py-2 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white font-semibold">Ya, Restore Data</button>
                  </div>
                </div>`);
              document.getElementById('btn-confirm-restore-json').addEventListener('click', () => {
                state = next;
                state.filters = Object.assign({ salesSearch: '', salesKet: 'ALL', salesDate: '', salesMonth: '', salesFrom: '', salesTo: '', salesView: 'rekap', stokMonth: '', stokFilter: 'ALL', dashMonth: '', kasMonth: '', kasbonMonth: '', piutangSearch: '' }, state.filters || {});
                addAudit('Restore Data', 'Audit', `Import dari ${file.name}`);
                saveState();
                closeModal();
                toast('Data berhasil dipulihkan dari backup!');
                render();
              });
            } catch (err) {
              toast('Gagal membaca file JSON. Pastikan format benar.', 'error');
            }
          };
          reader.readAsText(file);
        });
      }

      const bab = document.getElementById('btn-add-barang');
      if (bab) bab.addEventListener('click', () => {
        openModal('Tambah Barang / Varian Es', `
          <form id="form-new-barang" class="space-y-3 text-xs">
            <div><label class="font-semibold text-slate-600">Nama Barang</label><input name="nama" required placeholder="Mis. ES BALOK ANTAR (28.000)" class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 uppercase" /></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold text-slate-600">Tipe</label><select name="tipe" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"><option>GILING</option><option>ANTAR</option></select></div>
              <div><label class="font-semibold text-slate-600">Harga (Rp)</label><input name="harga" type="number" min="100" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" /></div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Simpan Barang</button>
          </form>`);
        document.getElementById('form-new-barang').addEventListener('submit', (e) => {
          e.preventDefault(); const fd = new FormData(e.target);
          state.products.push({ id: uid('P'), nama: String(fd.get('nama')).trim().toUpperCase(), tipe: fd.get('tipe'), harga: Number(fd.get('harga')) });
          addAudit('Tambah Barang', 'Master', fd.get('nama'));
          closeModal(); saveState(); toast('Barang baru ditambahkan!'); render();
        });
      });

      document.querySelectorAll('[data-edit-barang]').forEach(btn => btn.addEventListener('click', () => {
        const p = state.products.find(x => x.id === btn.dataset.editBarang);
        if (!p) return;
        openModal('Edit Master Barang', `
          <form id="form-edit-barang" class="space-y-3 text-xs">
            <div><label class="font-semibold text-slate-600">Nama Barang</label><input name="nama" value="${esc(p.nama)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 uppercase" /></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold text-slate-600">Tipe</label><select name="tipe" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"><option value="GILING" ${p.tipe==='GILING'?'selected':''}>GILING</option><option value="ANTAR" ${p.tipe==='ANTAR'?'selected':''}>ANTAR</option></select></div>
              <div><label class="font-semibold text-slate-600">Harga (Rp)</label><input name="harga" type="number" min="100" value="${Number(p.harga)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" /></div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Perubahan</button>
          </form>`);
        document.getElementById('form-edit-barang').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const oldNama = p.nama;
          p.nama = String(fd.get('nama')).trim().toUpperCase();
          p.tipe = fd.get('tipe');
          p.harga = Number(fd.get('harga'));
          addAudit('Edit Barang', 'Master', `${oldNama} → ${p.nama} (${rp(p.harga)})`);
          closeModal(); saveState(); toast('Perubahan barang berhasil disimpan!'); render();
        });
      }));

      document.querySelectorAll('[data-del-barang]').forEach(btn => btn.addEventListener('click', () => {
        const p = state.products.find(x => x.id === btn.dataset.delBarang);
        if (!p) return;
        const usedCount = state.sales.filter(s => s.productId === p.id).length;
        openModal('Hapus Master Barang', `
          <div class="space-y-3 text-xs">
            <div class="p-3 rounded-xl bg-red-50 border border-red-200 text-[#991b1b]">
              Hapus barang <strong>${esc(p.nama)}</strong> (${rp(p.harga)})?
              ${usedCount > 0 ? `<div class="mt-1.5 text-[11px] font-medium">Perhatian: barang ini tercatat pada <strong>${usedCount} nota penjualan</strong>. Menghapusnya dari master tidak mengubah nominal nota lama.</div>` : ''}
            </div>
            <div class="flex gap-2">
              <button type="button" id="btn-cancel-del-barang" class="flex-1 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold">Batal</button>
              <button type="button" id="btn-confirm-del-barang" class="flex-1 py-2.5 rounded-xl bg-[#991b1b] hover:bg-red-900 text-white font-bold">Ya, Hapus</button>
            </div>
          </div>`);
        document.getElementById('btn-cancel-del-barang').addEventListener('click', closeModal);
        document.getElementById('btn-confirm-del-barang').addEventListener('click', () => {
          state.products = state.products.filter(x => x.id !== p.id);
          addAudit('Hapus Barang', 'Master', `${p.nama} (${rp(p.harga)})`);
          closeModal(); saveState(); toast(`Barang ${p.nama} dihapus.`, 'info'); render();
        });
      }));

      const bapb = document.getElementById('btn-add-pembeli');
      if (bapb) bapb.addEventListener('click', () => {
        openModal('Tambah Pembeli / Kapal', `
          <form id="form-new-pembeli" class="space-y-3 text-xs">
            <div><label class="font-semibold text-slate-600">Nama Pembeli / Kapal</label><input name="nama" required placeholder="Mis. KM SINAR BAHARI" class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 uppercase" /></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold text-slate-600">Kategori</label><select name="kategori" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"><option>Umum</option><option>Agen</option><option>Internal</option><option>Potong Nota</option></select></div>
              <div><label class="font-semibold text-slate-600">Harga Default (Rp)</label><input name="defaultPrice" type="number" value="15000" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" /></div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Simpan Pembeli</button>
          </form>`);
        document.getElementById('form-new-pembeli').addEventListener('submit', (e) => {
          e.preventDefault(); const fd = new FormData(e.target);
          state.customers.push({ id: uid('C'), nama: String(fd.get('nama')).trim().toUpperCase(), kategori: fd.get('kategori'), defaultPrice: Number(fd.get('defaultPrice')) });
          addAudit('Tambah Pembeli', 'Master', fd.get('nama'));
          closeModal(); saveState(); toast('Pembeli baru ditambahkan!'); render();
        });
      });

      document.querySelectorAll('[data-edit-pembeli]').forEach(btn => btn.addEventListener('click', () => {
        const c = state.customers.find(x => x.id === btn.dataset.editPembeli);
        if (!c) return;
        openModal('Edit Pembeli / Kapal', `
          <form id="form-edit-pembeli" class="space-y-3 text-xs">
            <div><label class="font-semibold text-slate-600">Nama Pembeli / Kapal</label><input name="nama" value="${esc(c.nama)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 uppercase" /></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold text-slate-600">Kategori</label><select name="kategori" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2">${['Umum','Agen','Internal','Potong Nota'].map(k => `<option value="${k}" ${c.kategori===k?'selected':''}>${k}</option>`).join('')}</select></div>
              <div><label class="font-semibold text-slate-600">Harga Default (Rp)</label><input name="defaultPrice" type="number" value="${Number(c.defaultPrice||15000)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" /></div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Simpan Perubahan</button>
          </form>`);
        document.getElementById('form-edit-pembeli').addEventListener('submit', (e) => {
          e.preventDefault(); const fd = new FormData(e.target);
          const oldNama = c.nama;
          c.nama = String(fd.get('nama')).trim().toUpperCase();
          c.kategori = fd.get('kategori');
          c.defaultPrice = Number(fd.get('defaultPrice')) || 15000;
          addAudit('Edit Pembeli', 'Master', `${oldNama} → ${c.nama} (${c.kategori}, ${rp(c.defaultPrice)})`);
          closeModal(); saveState(); toast('Data pembeli diperbarui!'); render();
        });
      }));

      document.querySelectorAll('[data-del-pembeli]').forEach(btn => btn.addEventListener('click', () => {
        const c = state.customers.find(x => x.id === btn.dataset.delPembeli);
        if (!c) return;
        openModal('Hapus Pembeli?', `
          <div class="space-y-4 text-xs">
            <p class="text-slate-600 leading-relaxed">Hapus <strong>${esc(c.nama)}</strong> dari daftar Master Pembeli? Riwayat nota yang sudah tercatat tidak akan ikut terhapus.</p>
            <div class="flex justify-end gap-2">
              <button type="button" onclick="closeModal()" class="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Batal</button>
              <button type="button" id="btn-confirm-del-pembeli" class="px-3.5 py-2 rounded-lg bg-[#991b1b] hover:bg-red-900 text-white font-semibold">Ya, Hapus</button>
            </div>
          </div>`);
        document.getElementById('btn-confirm-del-pembeli').addEventListener('click', () => {
          state.customers = state.customers.filter(x => x.id !== c.id);
          addAudit('Hapus Pembeli', 'Master', c.nama);
          closeModal(); saveState(); toast(`Pembeli ${c.nama} dihapus.`, 'info'); render();
        });
      }));

      document.querySelectorAll('[data-edit-kas]').forEach(btn => btn.addEventListener('click', () => {
        const k = state.cashbook.find(x => x.id === btn.dataset.editKas);
        if (!k) return;
        const cats = [...new Set(state.cashbook.map(x => x.kategori).filter(Boolean))].sort();
        openModal('Edit Transaksi Arus Kas', `
          <form id="form-edit-kas" class="space-y-3 text-xs">
            <datalist id="edit-kas-cats">${cats.map(c => `<option value="${esc(c)}"></option>`).join('')}</datalist>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Tanggal</label>
                <input name="tanggal" type="date" value="${esc(k.tanggal)}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2" />
              </div>
              <div>
                <label class="font-semibold text-slate-600">Akun</label>
                <select name="akun" class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2">
                  <option value="cash" ${k.akun === 'cash' ? 'selected' : ''}>Uang Cash (Laci)</option>
                  <option value="bank" ${k.akun === 'bank' ? 'selected' : ''}>Bank BNI (TF)</option>
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Tipe Transaksi</label>
                <select name="tipe" class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2">
                  <option value="masuk" ${(k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? 'selected' : ''}>Masuk (Debet)</option>
                  <option value="keluar" ${(k.tipe === 'keluar' || k.tipe === 'pindah_keluar') ? 'selected' : ''}>Keluar (Kredit)</option>
                </select>
              </div>
              <div>
                <label class="font-semibold text-slate-600">Nominal (Rp)</label>
                <input id="edit-kas-nom" name="nominal" type="number" min="1" value="${Number(k.nominal || 0)}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2 num font-bold" />
              </div>
            </div>
            <div>
              <label class="font-semibold text-slate-600">Kategori</label>
              <input name="kategori" list="edit-kas-cats" value="${esc(k.kategori || '')}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2" />
            </div>
            <div>
              <label class="font-semibold text-slate-600">Deskripsi / Keterangan</label>
              <input name="keterangan" type="text" value="${esc(k.keterangan || '')}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2" />
            </div>
            <div class="flex gap-2 justify-end pt-1">
              <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Perubahan</button>
            </div>
          </form>`);
        document.getElementById('form-edit-kas').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const rawNom = String(document.getElementById('edit-kas-nom').value || '').trim();
          const nom = Math.round(Number(rawNom.includes(',') ? rawNom.replace(/\./g, '').replace(',', '.') : rawNom) || 0);
          if (nom <= 0) { toast('Nominal wajib lebih dari 0.', 'error'); return; }
          const oldInfo = `${fmtDate(k.tanggal)} ${k.keterangan} ${rp(k.nominal)}`;
          k.tanggal = String(fd.get('tanggal') || k.tanggal);
          k.akun = String(fd.get('akun') || k.akun);
          k.bankId = k.akun === 'bank' ? 'B1' : '';
          k.tipe = String(fd.get('tipe') || k.tipe);
          k.nominal = nom;
          k.kategori = String(fd.get('kategori') || '').trim();
          k.keterangan = String(fd.get('keterangan') || '').trim();
          addAudit('Edit Arus Kas', 'Arus Kas', `${oldInfo} → ${fmtDate(k.tanggal)} ${k.keterangan} ${rp(k.nominal)}`);
          saveState();
          closeModal();
          render();
          toast('Transaksi arus kas berhasil diperbarui!');
        });
      }));
      document.querySelectorAll('[data-del-kas]').forEach(btn => btn.addEventListener('click', () => {
        const k = state.cashbook.find(x => x.id === btn.dataset.delKas);
        if (!k) return;
        openModal('Hapus Transaksi Arus Kas', `
          <div class="space-y-3 text-xs">
            <p class="text-slate-700 leading-relaxed">Hapus transaksi <strong>${esc(k.keterangan)}</strong> (${esc(fmtDate(k.tanggal))}) sebesar <strong class="text-[#991b1b]">${rp(k.nominal)}</strong> dari Arus Kas?</p>
            <div class="flex gap-2 justify-end pt-1">
              <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
              <button id="btn-confirm-del-kas" type="button" class="px-4 py-2 rounded-xl bg-[#991b1b] hover:bg-red-900 text-white font-bold">Hapus</button>
            </div>
          </div>`);
        document.getElementById('btn-confirm-del-kas').addEventListener('click', () => {
          const idx = state.cashbook.findIndex(x => x.id === k.id);
          if (idx !== -1) {
            state.cashbook.splice(idx, 1);
            addAudit('Hapus Arus Kas', 'Arus Kas', `${fmtDate(k.tanggal)} ${k.keterangan} ${rp(k.nominal)} (${k.akun.toUpperCase()})`);
            saveState();
          }
          closeModal();
          render();
          toast('Transaksi arus kas berhasil dihapus.', 'info');
        });
      }));

      const bak = document.getElementById('btn-add-kas');
      if (bak) bak.addEventListener('click', () => {
        openModal('Catat Arus Kas', `
          <form id="form-kas" class="space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-2"><div><label>Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2"/></div><div><label>Jenis</label><select name="tipe" class="w-full mt-1 border rounded-lg px-2 py-2"><option value="keluar">Kredit (Keluar)</option><option value="masuk">Debet (Masuk)</option></select></div></div>
            <div class="grid grid-cols-2 gap-2"><div><label>Akun</label><select name="akun" class="w-full mt-1 border rounded-lg px-2 py-2"><option value="cash">Cash</option><option value="bank">Bank BNI</option></select></div><div><label>Kategori</label><select name="kategori" class="w-full mt-1 border rounded-lg px-2 py-2">${state.categories.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div></div>
            <div><label>Nominal (Rp)</label><input type="number" name="nominal" min="1" required class="w-full mt-1 border rounded-lg px-2 py-2"/></div>
            <div><label>Deskripsi</label><input type="text" name="keterangan" required class="w-full mt-1 border rounded-lg px-2 py-2"/></div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Simpan</button>
          </form>`);
        document.getElementById('form-kas').addEventListener('submit', (e) => {
          e.preventDefault(); const fd = new FormData(e.target); const akun = fd.get('akun');
          state.cashbook.push({ id: uid('K'), tanggal: fd.get('tanggal'), akun, bankId: akun==='bank'?'B1':'', tipe: fd.get('tipe'), kategori: fd.get('kategori'), nominal: Number(fd.get('nominal')), keterangan: fd.get('keterangan') });
          addAudit('Arus Kas', 'Kas', `${fd.get('tipe')} ${rp(fd.get('nominal'))} — ${fd.get('keterangan')}`);
          closeModal(); saveState(); toast('Transaksi kas tersimpan.'); render();
        });
      });
      const bsb = document.getElementById('btn-setor-bni');
      if (bsb) bsb.addEventListener('click', () => {
        openModal('Setor Cash ke Bank BNI', `
          <form id="form-setor" class="space-y-3 text-xs">
            <div><label>Tanggal</label><input type="date" name="tanggal" value="${todayISO()}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2"/></div>
            <div><label>Nominal Setor (Rp)</label><input type="number" name="nominal" min="1" required class="w-full mt-1 border rounded-lg px-2 py-2"/></div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Proses Setor ke BNI</button>
          </form>`);
        document.getElementById('form-setor').addEventListener('submit', (e) => {
          e.preventDefault(); const fd = new FormData(e.target); const tgl = fd.get('tanggal'); const nom = Number(fd.get('nominal'));
          state.cashbook.push({ id: uid('K'), tanggal: tgl, akun: 'cash', bankId: '', tipe: 'pindah_keluar', kategori: 'Pindah Buku / Setor Bank', nominal: nom, keterangan: 'SETOR KE BNI' });
          state.cashbook.push({ id: uid('K'), tanggal: tgl, akun: 'bank', bankId: 'B1', tipe: 'pindah_masuk', kategori: 'Pindah Buku / Setor Bank', nominal: nom, keterangan: 'Terima setoran cash ke BNI' });
          addAudit('Setor BNI', 'Kas', `Setor cash ke BNI ${rp(nom)}`);
          closeModal(); saveState(); toast('Setor ke BNI tercatat!'); render();
        });
      });
      const bpk = document.getElementById('btn-prt-kas');
      if (bpk) bpk.addEventListener('click', () => {
        const tab = state.subTabs.kas;
        const tabLabel = tab === 'cash' ? 'UANG CASH' : tab === 'bank' ? 'BANK BNI (TF)' : 'GABUNGAN (CASH + BNI)';
        const activeMonth = getActiveKasMonth();
        const monthLabel = activeMonth === 'ALL' ? 'Semua Bulan' : formatMonthLabel(activeMonth);
        const rawRows = collapseCashSalesByDate(state.cashbook
          .map((k, idx) => ({ k, idx }))
          .filter(x => tab === 'gabungan' ? true : x.k.akun === tab)
          .sort((a, b) => String(a.k.tanggal || '').localeCompare(String(b.k.tanggal || '')) || (a.idx - b.idx))
          .map(x => x.k));
        const saldoAwalInit = tab === 'cash'
          ? Number(state.saldoAwalCash || 0)
          : (tab === 'bank' ? Number(state.banks[0]?.saldoAwal || 0) : Number(state.saldoAwalCash || 0) + Number(state.banks[0]?.saldoAwal || 0));
        let runAll = saldoAwalInit;
        const allLedger = rawRows.map(k => {
          const isIn = k.tipe === 'masuk' || k.tipe === 'pindah_masuk';
          const amt = Number(k.nominal || 0);
          const saldoSebelum = runAll;
          runAll += isIn ? amt : -amt;
          return { ...k, isIn, amt, saldoSebelum, saldo: runAll };
        });
        const rows = activeMonth === 'ALL'
          ? allLedger
          : allLedger.filter(k => String(k.tanggal || '').slice(0, 7) === activeMonth);
        const priorBeforeMonth = activeMonth === 'ALL'
          ? []
          : allLedger.filter(k => String(k.tanggal || '').slice(0, 7) < activeMonth);
        const saldoAwal = activeMonth === 'ALL'
          ? saldoAwalInit
          : (rows.length > 0 ? rows[0].saldoSebelum : (priorBeforeMonth.length > 0 ? priorBeforeMonth[priorBeforeMonth.length - 1].saldo : saldoAwalInit));
        let run = saldoAwal;
        let totDebet = 0;
        let totKredit = 0;
        const bodyRows = rows.length === 0
          ? `<tr style="border-bottom:1px solid #e2e8f0;"><td colspan="6" style="padding:14px 6px; text-align:center; color:#64748b;">Tidak ada transaksi arus kas pada periode ${esc(monthLabel)}.</td></tr>`
          : rows.map(k => {
            if (k.isIn) { run += k.amt; totDebet += k.amt; } else { run -= k.amt; totKredit += k.amt; }
            return `<tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:4px; white-space:nowrap;">${fmtDate(k.tanggal)}</td>
              <td style="padding:4px; text-align:center; font-weight:700; text-transform:uppercase;">${k.akun==='cash'?'CASH':'BNI'}</td>
              <td style="padding:4px; text-transform:uppercase;">${esc(k.keterangan)}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:#065f46;">${k.isIn?rp(k.amt):'-'}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:#991b1b;">${!k.isIn?rp(k.amt):'-'}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; font-weight:700; color:${run<0?'#991b1b':'#0f172a'};">${rp(run)}</td>
            </tr>`;
          }).join('');
        openPrint(`${letterhead('LAPORAN ARUS KAS', `BUKU: ${tabLabel} • PERIODE: ${monthLabel.toUpperCase()} • CETAK: ${fmtDate(todayISO())}`)}
          <div style="display:flex; gap:8px; margin-bottom:10px; font-size:10px;">
            <div style="flex:1; border:1px solid #cbd5e1; padding:6px 8px; border-radius:4px;"><div>Saldo Awal ${esc(monthLabel)}</div><div style="font-weight:700; font-size:11.5px;">${rp(saldoAwal)}</div></div>
            <div style="flex:1; border:1px solid #cbd5e1; padding:6px 8px; border-radius:4px;"><div>Total Debet (Masuk)</div><div style="font-weight:700; color:#065f46; font-size:11.5px;">${rp(totDebet)}</div></div>
            <div style="flex:1; border:1px solid #cbd5e1; padding:6px 8px; border-radius:4px;"><div>Total Kredit (Keluar)</div><div style="font-weight:700; color:#991b1b; font-size:11.5px;">${rp(totKredit)}</div></div>
            <div style="flex:1; border:1px solid #055178; background:#f0f9ff; padding:6px 8px; border-radius:4px;"><div>Saldo Akhir</div><div style="font-weight:800; color:#055178; font-size:12px;">${rp(run)}</div></div>
          </div>
          <table style="width:100%; border-collapse:collapse; font-size:9.3px;">
            <thead><tr style="background:#055178; color:#fff;">
              <th style="padding:5px 4px; text-align:center;">Tgl</th>
              <th style="padding:5px 4px; text-align:center;">Akun</th>
              <th style="padding:5px 4px; text-align:center;">Deskripsi</th>
              <th style="padding:5px 4px; text-align:center;">Debet</th>
              <th style="padding:5px 4px; text-align:center;">Kredit</th>
              <th style="padding:5px 4px; text-align:center;">Saldo</th>
            </tr></thead>
            <tbody>
              <tr style="background:#f8fafc; border-bottom:1px solid #cbd5e1; font-weight:600;">
                <td style="padding:4px;" colspan="3">SALDO AWAL ${esc(monthLabel.toUpperCase())}</td>
                <td style="padding:4.5px 4px; text-align:center; border:1px solid #e2e8f0;">-</td>
                <td style="padding:4.5px 4px; text-align:center; border:1px solid #e2e8f0;">-</td>
                <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${rp(saldoAwal)}</td>
              </tr>
              ${bodyRows}
            </tbody>
            <tfoot>
              <tr style="background:#f1f5f9; border-top:2px solid #055178; font-weight:800; font-size:9.8px;">
                <td style="padding:6px 4px;" colspan="3">TOTAL &amp; SALDO AKHIR ${esc(monthLabel.toUpperCase())} (${rows.length} transaksi)</td>
                <td style="padding:6px 4px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#065f46;">${rp(totDebet)}</td>
                <td style="padding:6px 4px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#991b1b;">${rp(totKredit)}</td>
                <td style="padding:6px 4px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:${run<0?'#991b1b':'#055178'};">${rp(run)}</td>
              </tr>
            </tfoot>
          </table>${sigRow('Admin Pabrik', 'Kasir', 'Mengetahui', 'Pimpinan Marindo Citra Bahari')}`);
      });

      // Tagihan Piutang Per Pembeli (F4 & WA)
      document.querySelectorAll('[data-bill-f4]').forEach(b => b.addEventListener('click', () => {
        const nama = b.dataset.billF4;
        const items = state.sales.filter(s => s.status !== 'void' && s.sisaPiutang > 0 && s.customerNama === nama)
          .sort((a, c) => a.tanggal.localeCompare(c.tanggal));
        if (items.length === 0) return;
        const totQty = items.reduce((a, x) => a + Number(x.qty || 0), 0);
        const totTagihan = items.reduce((a, x) => a + Number(x.totalTagihan || 0), 0);
        const totBayar = items.reduce((a, x) => a + Number(x.bayarCash || 0) + Number(x.bayarTf || 0) + Number(x.potongNota || 0), 0);
        const totSisa = items.reduce((a, x) => a + Number(x.sisaPiutang || 0), 0);
        const tglISO = todayISO();
        const tglCetak = fmtDate(tglISO);
        const minTgl = fmtDate(items[0].tanggal);
        const maxTgl = fmtDate(items[items.length - 1].tanggal);
        const periodeStr = minTgl === maxTgl ? minTgl : `${minTgl} s/d ${maxTgl}`;
        const custSlug = String(nama || 'CUST').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6) || 'CUST';
        const refNo = `TGH/${custSlug}/${tglISO.replace(/-/g, '').slice(2)}`;
        const terbilangTxt = `${terbilangID(totSisa)} Rupiah`;

        const isCompact = items.length > 18;
        const rowPad = isCompact ? '2.5px 3.5px' : '5.5px 4px';
        const rowPadSm = isCompact ? '2.5px 2.5px' : '5.5px 3px';
        const rowPadBrg = isCompact ? '2.5px 4px' : '5.5px 6px';
        const tblFs = isCompact ? '7.3px' : '8.3px';
        const brgFs = isCompact ? '6.9px' : '7.8px';
        const headPad = isCompact ? '4px 3px' : '6.5px 4px';
        const footPad = isCompact ? '4px 4px' : '6.5px 4px';
        const secGap = isCompact ? '6px' : '12px';
        const cardPad = isCompact ? '6px 10px' : '9px 12px';

        const rowsHtml = items.map((s, i) => {
          const p = state.products.find(x => x.id === s.productId);
          const paid = Number(s.bayarCash || 0) + Number(s.bayarTf || 0) + Number(s.potongNota || 0);
          return `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
            <td style="padding:${rowPadSm}; text-align:center; border:1px solid #e2e8f0; color:#64748b;">${i + 1}</td>
            <td style="padding:${rowPad}; text-align:center; white-space:nowrap; border:1px solid #e2e8f0;">${esc(fmtDate(s.tanggal))}</td>
            <td style="padding:${rowPad}; text-align:center; white-space:nowrap; border:1px solid #e2e8f0; font-weight:700; color:#055178;">${esc(s.noNota)}</td>
            <td style="padding:${rowPadBrg}; text-align:left; white-space:nowrap; border:1px solid #e2e8f0; font-weight:600; color:#0f172a; font-size:${brgFs};">${esc(p ? p.nama : 'Es Balok')}</td>
            <td style="padding:${rowPadSm}; text-align:center; border:1px solid #e2e8f0; font-weight:600;">${qf(s.qty)}</td>
            <td style="padding:${rowPad}; text-align:right; white-space:nowrap; border:1px solid #e2e8f0;">${rp(s.hargaSatuan)}</td>
            <td style="padding:${rowPad}; text-align:right; white-space:nowrap; border:1px solid #e2e8f0; font-weight:600;">${rp(s.totalTagihan)}</td>
            <td style="padding:${rowPad}; text-align:right; white-space:nowrap; border:1px solid #e2e8f0; color:${paid > 0 ? '#065f46' : '#94a3b8'};">${paid > 0 ? rp(paid) : '-'}</td>
            <td style="padding:${rowPad}; text-align:right; white-space:nowrap; border:1px solid #e2e8f0; font-weight:700; color:#991b1b;">${rp(s.sisaPiutang)}</td>
          </tr>`;
        }).join('');

        const sigHtml = isCompact
          ? `<div style="margin-top:-10px;"><style>.mcb-compact-sig .sig-block{margin-top:16px !important;} .mcb-compact-sig .sig-space{height:36px !important;}</style><div class="mcb-compact-sig">${sigRow('Penerima Tagihan', esc(nama), 'Admin Pabrik / Kasir', 'Marindo Citra Bahari')}</div></div>`
          : sigRow('Penerima Tagihan', esc(nama), 'Admin Pabrik / Kasir', 'Marindo Citra Bahari');

        openPrint(`
          ${letterhead('TAGIHAN PIUTANG', `KEPADA: ${nama} • TANGGAL: ${tglCetak}`)}

          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:${secGap}; padding:${isCompact ? '4px 10px' : '6px 12px'}; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; font-size:${isCompact ? '8px' : '8.6px'};">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="mcb-status-pill" style="display:inline-flex; align-items:center; justify-content:center; padding:3px 9px; line-height:1.1; border-radius:999px; background:#991b1b; color:#ffffff; font-weight:800; font-size:7.6px; letter-spacing:0.6px; vertical-align:middle;">BELUM LUNAS</span>
              <span style="font-weight:700; color:#334155;">NO. REF: <span style="color:#055178;">${esc(refNo)}</span></span>
            </div>
            <div style="color:#64748b; font-weight:600;">
              TANGGAL REKAP: <strong style="color:#0f172a;">${tglCetak}</strong>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1.15fr 0.85fr; gap:10px; margin-bottom:${secGap}; font-size:${isCompact ? '8.4px' : '9px'};">
            <div style="border:1px solid #cbd5e1; border-radius:8px; padding:${cardPad}; background:#ffffff;">
              <div style="font-size:7.6px; font-weight:800; color:#055178; letter-spacing:0.6px; text-transform:uppercase; padding-bottom:3px; margin-bottom:4px; border-bottom:1px solid #e2e8f0;">Kepada Yth.</div>
              <div style="font-size:${isCompact ? '11px' : '12.5px'}; font-weight:800; color:#0f172a; text-transform:uppercase; margin-bottom:3px;">${esc(nama)}</div>
              <div style="display:grid; grid-template-columns:82px 8px 1fr; row-gap:2px; line-height:1.3; font-size:${isCompact ? '8px' : '8.6px'};">
                <span style="color:#64748b; font-weight:600;">Periode Nota</span><span>:</span><strong style="color:#334155;">${esc(periodeStr)}</strong>
                <span style="color:#64748b; font-weight:600;">Jumlah Nota</span><span>:</span><strong style="color:#0f172a;">${items.length} transaksi belum lunas</strong>
                <span style="color:#64748b; font-weight:600;">Total Kuantitas</span><span>:</span><strong style="color:#0f172a;">${qf(totQty)} balok</strong>
              </div>
            </div>
            <div style="border:1px solid #cbd5e1; border-radius:8px; padding:${cardPad}; background:#f8fafc; display:flex; flex-direction:column; justify-content:space-between;">
              <div style="font-size:7.6px; font-weight:800; color:#055178; letter-spacing:0.6px; text-transform:uppercase; padding-bottom:3px; margin-bottom:4px; border-bottom:1px solid #cbd5e1;">Ringkasan Tagihan</div>
              <div style="display:grid; grid-template-columns:88px 8px 1fr; row-gap:2.5px; font-size:${isCompact ? '8px' : '8.6px'}; font-variant-numeric:tabular-nums;">
                <span style="color:#64748b; font-weight:600;">Total Tagihan</span><span>:</span><strong style="text-align:right; color:#0f172a;">${rp(totTagihan)}</strong>
                <span style="color:#64748b; font-weight:600;">Telah Dibayar</span><span>:</span><strong style="text-align:right; color:#065f46;">${totBayar > 0 ? rp(totBayar) : '-'}</strong>
                <span style="color:#991b1b; font-weight:800;">Sisa Tagihan</span><span style="color:#991b1b;">:</span><strong style="text-align:right; color:#991b1b; font-size:${isCompact ? '9px' : '9.8px'};">${rp(totSisa)}</strong>
              </div>
            </div>
          </div>

          <div style="margin-bottom:${secGap};">
            <table style="width:100%; table-layout:fixed; border-collapse:collapse; font-size:${tblFs}; font-variant-numeric:tabular-nums;">
              <colgroup>
                <col style="width:3.8%;" />
                <col style="width:9.5%;" />
                <col style="width:11.2%;" />
                <col style="width:23.0%;" />
                <col style="width:5.5%;" />
                <col style="width:10.8%;" />
                <col style="width:11.8%;" />
                <col style="width:11.6%;" />
                <col style="width:12.8%;" />
              </colgroup>
              <thead>
                <tr style="background:#055178; color:#ffffff;">
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">NO</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">TANGGAL</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">NO. NOTA</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">BARANG</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">QTY</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">HARGA</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">TOTAL</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">DIBAYAR</th>
                  <th style="padding:${headPad}; text-align:center; border:1px solid #043e5d;">SISA</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
              <tfoot>
                <tr style="background:#f1f5f9; font-weight:800; font-size:${isCompact ? '7.6px' : '8.6px'}; color:#0f172a; border-top:1.5px solid #055178;">
                  <td style="padding:${footPad}; text-align:center; border:1px solid #cbd5e1; color:#055178; letter-spacing:0.3px;" colspan="4">TOTAL TAGIHAN</td>
                  <td style="padding:${footPad}; text-align:center; border:1px solid #cbd5e1;">${qf(totQty)}</td>
                  <td style="padding:${footPad}; text-align:center; border:1px solid #cbd5e1; color:#94a3b8;">-</td>
                  <td style="padding:${footPad}; text-align:right; white-space:nowrap; border:1px solid #cbd5e1;">${rp(totTagihan)}</td>
                  <td style="padding:${footPad}; text-align:right; white-space:nowrap; border:1px solid #cbd5e1; color:#065f46;">${totBayar > 0 ? rp(totBayar) : '-'}</td>
                  <td style="padding:${footPad}; text-align:right; white-space:nowrap; border:1px solid #cbd5e1; color:#991b1b; background:#f1f5f9;">${rp(totSisa)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style="border:1.5px solid #055178; background:#f8fafc; border-radius:8px; padding:${isCompact ? '7px 12px' : '10px 14px'}; display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:${secGap}; page-break-inside:avoid;">
            <div style="flex:1;">
              <div style="font-size:${isCompact ? '7.4px' : '8px'}; font-weight:800; color:#991b1b; letter-spacing:0.6px; text-transform:uppercase;">Total Sisa Tagihan Yang Harus Dibayar</div>
              <div style="font-size:${isCompact ? '7.8px' : '8.4px'}; color:#334155; font-style:italic; margin-top:1px;">Terbilang: # ${esc(terbilangTxt)} #</div>
            </div>
            <div style="font-size:${isCompact ? '13px' : '15px'}; font-weight:800; color:#991b1b; white-space:nowrap; font-variant-numeric:tabular-nums; letter-spacing:-0.2px;">${rp(totSisa)}</div>
          </div>

          <div style="border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; margin-bottom:${isCompact ? '6px' : '10px'}; page-break-inside:avoid;">
            <div class="mcb-card-hdr" style="background:#055178; color:#ffffff; padding:${isCompact ? '4.5px 10px' : '6px 12px'}; font-size:${isCompact ? '7.8px' : '8.4px'}; font-weight:800; letter-spacing:0.4px; line-height:1.2; display:flex; justify-content:space-between; align-items:center;">
              <span>Payment Please T/T to</span>
              <span style="font-size:7.2px; font-weight:600; color:#bae6fd;">TRANSFER BANK RESMI</span>
            </div>
            <div style="background:#f8fafc; padding:${isCompact ? '6px 10px' : '9px 12px'}; font-size:${isCompact ? '8.4px' : '9.3px'}; color:#334155;">
              <div style="display:grid; grid-template-columns:108px 10px 1fr; row-gap:2px; line-height:1.35;">
                <span style="color:#64748b; font-weight:600;">Bank</span><span>:</span><strong style="color:#0f172a;">BANK NEGARA INDONESIA (BNI)</strong>
                <span style="color:#64748b; font-weight:600;">Account Number</span><span>:</span><strong style="color:#055178; font-size:${isCompact ? '9.5px' : '10.5px'}; letter-spacing:0.4px;">8886118187</strong>
                <span style="color:#64748b; font-weight:600;">Account Name</span><span>:</span><strong style="color:#0f172a;">KOPERASI PRODUSEN MARINDO CITRA BAHARI</strong>
              </div>
              <div style="font-size:${isCompact ? '7.4px' : '8px'}; color:#64748b; margin-top:${isCompact ? '4px' : '6px'}; padding-top:${isCompact ? '3px' : '5px'}; border-top:1px dashed #cbd5e1;">Pembayaran juga dapat dilakukan secara tunai (Cash) di kantor pabrik. Mohon kirimkan bukti transfer setelah pembayaran untuk pembaruan status lunas.</div>
            </div>
          </div>

          ${sigHtml}
        `);
      }));

      document.querySelectorAll('[data-bill-wa]').forEach(b => b.addEventListener('click', () => {
        const nama = b.dataset.billWa;
        const items = state.sales.filter(s => s.status !== 'void' && s.sisaPiutang > 0 && s.customerNama === nama)
          .sort((a, c) => a.tanggal.localeCompare(c.tanggal));
        if (items.length === 0) return;
        const totQty = items.reduce((a, x) => a + Number(x.qty || 0), 0);
        const totSisa = items.reduce((a, x) => a + Number(x.sisaPiutang || 0), 0);
        const lines = items.map(s => `• ${fmtDate(s.tanggal)}: ${qf(s.qty)} balok = ${rp(s.sisaPiutang)}`).join('\n');
        const msg = `*TAGIHAN PIUTANG ES BALOK*\n*MARINDO CITRA BAHARI*\n\nKepada Yth: *${nama}*\nTanggal Rekap: ${fmtDate(todayISO())}\n\n*Rincian Nota Belum Lunas:*\n${lines}\n\nTotal Balok: *${qf(totQty)} balok*\n*TOTAL TAGIHAN: ${rp(totSisa)}*\n\n*Payment Please T/T to:*\nBank: BANK NEGARA INDONESIA (BNI)\nAccount Number: 8886118187\nAccount Name: KOPERASI PRODUSEN MARINDO CITRA BAHARI\n\nMohon konfirmasi bukti transfer setelah pembayaran. Terima kasih.`;
        copyText(msg);
      }));

      // Gaji Karyawan
      const gBulan = document.getElementById('gaji-bulan');
      if (gBulan) gBulan.addEventListener('change', (e) => { state.payrollMeta.periodeBulan = e.target.value; saveState(); render(); });
      const gLabel = document.getElementById('gaji-periode-label');
      if (gLabel) gLabel.addEventListener('change', (e) => { state.payrollMeta.periodeLabel = e.target.value.trim().toUpperCase(); saveState(); });
      const gTgl = document.getElementById('gaji-tanggal-bayar');
      if (gTgl) gTgl.addEventListener('change', (e) => { state.payrollMeta.tanggalBayar = e.target.value; saveState(); });
      const gSales = document.getElementById('gaji-sales-balok');
      if (gSales) gSales.addEventListener('change', (e) => { state.payrollMeta.penjualanBalok = Number(e.target.value) || 0; saveState(); render(); });
      const gRate = document.getElementById('gaji-rate');
      if (gRate) gRate.addEventListener('change', (e) => { state.payrollMeta.premiRate = Number(e.target.value) || 0; saveState(); render(); });
      const gAuto = document.getElementById('gaji-use-auto');
      if (gAuto) gAuto.addEventListener('change', (e) => { state.payrollMeta.useAutoSales = e.target.checked; saveState(); render(); });

      document.querySelectorAll('[data-emp-field]').forEach(inp => {
        inp.addEventListener('change', () => {
          const emp = state.employees.find(x => x.id === inp.dataset.empId);
          if (!emp) return;
          emp[inp.dataset.empField] = Math.max(0, Number(inp.value) || 0);
          saveState(); render();
        });
      });

      const bAddEmp = document.getElementById('btn-add-emp');
      if (bAddEmp) bAddEmp.addEventListener('click', () => {
        openModal('Tambah Karyawan', `
          <form id="form-emp" class="space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold">ID Karyawan</label><input name="id" required placeholder="MCBK008" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
              <div><label class="font-semibold">Jabatan</label><input name="jabatan" required placeholder="WORKER" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
            </div>
            <div><label class="font-semibold">Nama Lengkap</label><input name="nama" required placeholder="NAMA KARYAWAN" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold">No. Rekening</label><input name="noRek" placeholder="2014xxxxxx" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
              <div><label class="font-semibold">Gaji Pokok (Rp)</label><input name="gajiPokok" type="number" min="0" required value="1000000" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
            </div>
            <div class="grid grid-cols-3 gap-2.5">
              <div><label class="font-semibold">H. Kerja</label><input name="hariKerja" type="number" min="0" max="31" value="30" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
              <div><label class="font-semibold">Premi (%)</label><input name="premiPct" type="number" min="0" max="100" value="0" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
              <div><label class="font-semibold">Kasbon (Rp)</label><input name="kasbon" type="number" min="0" value="0" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Simpan Karyawan</button>
          </form>`);
        document.getElementById('form-emp').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          state.employees.push({
            id: String(fd.get('id')).trim().toUpperCase(),
            nama: String(fd.get('nama')).trim().toUpperCase(),
            jabatan: String(fd.get('jabatan')).trim().toUpperCase(),
            noRek: String(fd.get('noRek') || '').trim(),
            gajiPokok: Number(fd.get('gajiPokok')) || 0,
            hariKerja: Number(fd.get('hariKerja')) || 30,
            premiPct: Number(fd.get('premiPct')) || 0,
            kasbon: Number(fd.get('kasbon')) || 0
          });
          addAudit('Tambah', 'Gaji', `Tambah karyawan ${fd.get('nama')}`);
          saveState(); closeModal(); render(); toast('Karyawan berhasil ditambahkan.');
        });
      });

      document.querySelectorAll('[data-edit-emp]').forEach(b => b.addEventListener('click', () => {
        const emp = state.employees.find(x => x.id === b.dataset.editEmp);
        if (!emp) return;
        openModal(`Edit Karyawan (${emp.id})`, `
          <form id="form-edit-emp" class="space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold">ID Karyawan</label><input name="id" required value="${esc(emp.id)}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
              <div><label class="font-semibold">Jabatan</label><input name="jabatan" required value="${esc(emp.jabatan)}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
            </div>
            <div><label class="font-semibold">Nama Lengkap</label><input name="nama" required value="${esc(emp.nama)}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
            <div class="grid grid-cols-2 gap-2.5">
              <div><label class="font-semibold">No. Rekening</label><input name="noRek" value="${esc(emp.noRek || '')}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
              <div><label class="font-semibold">Gaji Pokok (Rp)</label><input name="gajiPokok" type="number" min="0" required value="${emp.gajiPokok}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
            </div>
            <div class="grid grid-cols-3 gap-2.5">
              <div><label class="font-semibold">H. Kerja</label><input name="hariKerja" type="number" min="0" max="31" value="${emp.hariKerja}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
              <div><label class="font-semibold">Premi (%)</label><input name="premiPct" type="number" min="0" max="100" value="${emp.premiPct}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
              <div><label class="font-semibold">Kasbon (Rp)</label><input name="kasbon" type="number" min="0" value="${emp.kasbon}" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"/></div>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] text-white font-bold">Simpan Perubahan</button>
          </form>`);
        document.getElementById('form-edit-emp').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          emp.id = String(fd.get('id')).trim().toUpperCase();
          emp.nama = String(fd.get('nama')).trim().toUpperCase();
          emp.jabatan = String(fd.get('jabatan')).trim().toUpperCase();
          emp.noRek = String(fd.get('noRek') || '').trim();
          emp.gajiPokok = Number(fd.get('gajiPokok')) || 0;
          emp.hariKerja = Number(fd.get('hariKerja')) || 30;
          emp.premiPct = Number(fd.get('premiPct')) || 0;
          emp.kasbon = Number(fd.get('kasbon')) || 0;
          addAudit('Edit', 'Gaji', `Update data karyawan ${emp.nama}`);
          saveState(); closeModal(); render(); toast('Data karyawan diperbarui.');
        });
      }));

      document.querySelectorAll('[data-del-emp]').forEach(b => b.addEventListener('click', () => {
        const emp = state.employees.find(x => x.id === b.dataset.delEmp);
        if (!emp) return;
        openModal('Konfirmasi Hapus Karyawan', `
          <div class="space-y-4 text-xs">
            <p class="text-slate-700">Yakin ingin menghapus karyawan <strong>${esc(emp.nama)} (${esc(emp.id)})</strong> dari daftar gaji?</p>
            <div class="flex justify-end gap-2">
              <button id="btn-cancel-del-emp" type="button" class="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold">Batal</button>
              <button id="btn-confirm-del-emp" type="button" class="px-3.5 py-2 rounded-lg bg-[#991b1b] hover:bg-red-900 text-white font-semibold">Hapus</button>
            </div>
          </div>`);
        document.getElementById('btn-cancel-del-emp').addEventListener('click', closeModal);
        document.getElementById('btn-confirm-del-emp').addEventListener('click', () => {
          state.employees = state.employees.filter(x => x.id !== emp.id);
          addAudit('Hapus', 'Gaji', `Hapus karyawan ${emp.nama}`);
          saveState(); closeModal(); render(); toast('Karyawan dihapus.');
        });
      }));

      const bSyncKb = document.getElementById('btn-sync-kasbon-gaji');
      if (bSyncKb) bSyncKb.addEventListener('click', () => {
        let matched = 0;
        state.employees.forEach(emp => {
          const target = normalizeKasbonEmpName(emp.nama);
          const sum = state.kasbon
            .filter(k => k.status !== 'Lunas' && normalizeKasbonEmpName(k.nama) === target)
            .reduce((a, k) => a + Number(k.nominal || 0), 0);
          emp.kasbon = sum;
          if (sum > 0) matched++;
        });
        saveState(); render();
        toast(matched > 0 ? `Kasbon disinkronkan untuk ${matched} karyawan (yang tidak ada kasbon otomatis 0).` : 'Tidak ada kasbon belum lunas — semua potongan kasbon diset 0.');
      });

      const bPostKas = document.getElementById('btn-post-gaji-kas');
      if (bPostKas) bPostKas.addEventListener('click', () => {
        const p = computePayroll();
        const deductedNames = new Set(
          p.rows.filter(r => Number(r.kasbon || 0) > 0).map(r => normalizeKasbonEmpName(r.nama))
        );
        const matchedKasbon = state.kasbon.filter(k =>
          k.status !== 'Lunas' && deductedNames.has(normalizeKasbonEmpName(k.nama))
        );
        const matchedKasbonTotal = matchedKasbon.reduce((a, k) => a + Number(k.nominal || 0), 0);
        const matchedNamesList = [...new Set(matchedKasbon.map(k => String(k.nama || '').trim().toUpperCase()))].join(', ');
        const kasbonBoxHtml = matchedKasbon.length > 0 ? `
            <label class="flex items-start gap-2.5 p-3 rounded-xl border border-amber-200 bg-amber-50/70 cursor-pointer select-none">
              <input type="checkbox" name="lunasKasbon" checked class="mt-0.5 w-4 h-4 rounded accent-emerald-600 shrink-0" />
              <div class="leading-relaxed">
                <div class="font-bold text-slate-900">Otomatis lunasi kasbon karyawan yang dipotong</div>
                <div class="text-[11px] text-amber-900 mt-0.5">
                  <strong>${matchedKasbon.length}</strong> catatan kasbon (${esc(matchedNamesList)}) senilai <strong>${rp(matchedKasbonTotal)}</strong> akan diubah menjadi <strong>Lunas</strong> tanpa mencatat kas ganda. Angka potongan di tabel gaji tetap tersimpan untuk arsip cetak.
                </div>
              </div>
            </label>` : (p.totKasbon > 0 ? `
            <div class="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-600">
              Tidak ada catatan Kasbon <em>Belum Lunas</em> yang cocok dengan nama karyawan berpotongan (${rp(p.totKasbon)}).
            </div>` : '');

        openModal('Catat Pembayaran Gaji ke Arus Kas', `
          <form id="form-post-gaji" class="space-y-3 text-xs">
            <div class="p-3 bg-sky-50 border border-sky-200 rounded-xl text-[#055178] font-bold">Total Gaji Bersih: ${rp(p.totJumlah)}</div>
            <div><label class="font-semibold">Tanggal Pembayaran</label><input type="date" name="tanggal" value="${esc(p.pm.tanggalBayar)}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2"/></div>
            <div><label class="font-semibold">Sumber Dana</label><select name="akun" class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2"><option value="bank">Bank BNI (TF)</option><option value="cash">Cash (Laci)</option></select></div>
            <div><label class="font-semibold">Keterangan</label><input name="keterangan" value="GAJI KARYAWAN PERIODE ${esc(p.pm.periodeLabel)}" required class="w-full mt-1 border border-slate-300 rounded-lg px-2.5 py-2 uppercase"/></div>
            ${kasbonBoxHtml}
            <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-[#055178] text-white font-bold transition">Catat Pengeluaran Gaji</button>
          </form>`);
        document.getElementById('form-post-gaji').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const akun = fd.get('akun');
          const doLunas = fd.get('lunasKasbon') === 'on';
          state.cashbook.push({
            id: uid('K'), tanggal: fd.get('tanggal'), akun, bankId: akun === 'bank' ? 'B1' : '',
            tipe: 'keluar', kategori: 'Gaji & Upah Harian', nominal: p.totJumlah,
            keterangan: String(fd.get('keterangan')).trim().toUpperCase()
          });
          addAudit('Catat Gaji', 'Arus Kas', `${rp(p.totJumlah)} (${akun.toUpperCase()}) - ${fd.get('keterangan')}`);

          let settledCount = 0;
          let settledTotal = 0;
          if (doLunas && matchedKasbon.length > 0) {
            matchedKasbon.forEach(k => {
              if (k.status !== 'Lunas') {
                k.status = 'Lunas';
                settledCount++;
                settledTotal += Number(k.nominal || 0);
              }
            });
            if (settledCount > 0) {
              addAudit('Lunasi Kasbon', 'Kasbon', `${settledCount} catatan (${rp(settledTotal)}) otomatis lunas via potong gaji ${p.pm.periodeLabel}`);
            }
          }

          saveState(); closeModal(); render();
          toast(settledCount > 0
            ? `Gaji dicatat ke Arus Kas & ${settledCount} catatan kasbon (${rp(settledTotal)}) ditandai Lunas.`
            : 'Pengeluaran gaji berhasil dicatat ke Arus Kas.');
        });
      });

      const bExpGaji = document.getElementById('btn-exp-gaji');
      if (bExpGaji) bExpGaji.addEventListener('click', () => {
        const p = computePayroll();
        exportCSV(`laporan_gaji_${p.pm.periodeBulan}.csv`, [
          ['NO','ID','NAMA','JABATAN','NO. REK','GAJI POKOK','H. KERJA','PREMI %','PREMI','TOTAL PENERIMAAN','KASBON','JUMLAH'],
          ...p.rows.map(r => [r.no, r.id, r.nama, r.jabatan, r.noRek, r.gajiPokok, r.hariKerja, r.premiPct+'%', r.premiNom, r.totalPenerimaan, r.kasbon, r.jumlah]),
          ['','','TOTAL','','', p.totGajiPokok, '', p.totPremiPct+'%', p.totPremi, p.totPenerimaan, p.totKasbon, p.totJumlah]
        ]);
      });

      const bPrtGaji = document.getElementById('btn-prt-gaji');
      if (bPrtGaji) bPrtGaji.addEventListener('click', () => {
        const p = computePayroll();
        const rowsHtml = p.rows.map((r, i) => `
          <tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
            <td style="padding:6px 3px; text-align:center; border:1px solid #e2e8f0; color:#64748b;">${r.no}</td>
            <td style="padding:6px 4px; text-align:center; border:1px solid #e2e8f0; font-weight:700; color:#055178; white-space:nowrap;">${esc(r.id)}</td>
            <td style="padding:6px 5px; text-align:left; border:1px solid #e2e8f0; font-weight:700; white-space:nowrap; text-transform:uppercase;">${esc(r.nama)}</td>
            <td style="padding:6px 4px; text-align:center; border:1px solid #e2e8f0; white-space:nowrap; text-transform:uppercase; font-size:7.2px;">${esc(r.jabatan)}</td>
            <td style="padding:6px 4px; text-align:center; border:1px solid #e2e8f0; white-space:nowrap;">${esc(r.noRek || '-')}</td>
            <td style="padding:6px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${rp(r.gajiPokok)}</td>
            <td style="padding:5.5px 3px; text-align:center; border:1px solid #e2e8f0;">${r.hariKerja}</td>
            <td style="padding:5.5px 3px; text-align:center; border:1px solid #e2e8f0; font-weight:${r.premiPct>0?'700':'400'}; color:${r.premiPct>0?'#055178':'#64748b'};">${r.premiPct}%</td>
            <td style="padding:5.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${r.premiNom>0?'#0f172a':'#94a3b8'};">${r.premiNom>0?rp(r.premiNom):'-'}</td>
            <td style="padding:5.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; font-weight:600; color:#0f172a;">${rp(r.totalPenerimaan)}</td>
            <td style="padding:5.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${r.kasbon>0?'#991b1b':'#94a3b8'};">${r.kasbon>0?rp(r.kasbon):'-'}</td>
            <td style="padding:5.5px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; font-weight:800; color:#055178;">${rp(r.jumlah)}</td>
          </tr>`).join('');
        openPrint(`
          ${letterhead('LAPORAN GAJI KARYAWAN', `PERIODE: ${p.pm.periodeLabel} • TANGGAL: ${fmtDate(p.pm.tanggalBayar)}`)}
          <div style="display:flex; justify-content:space-between; gap:12px; margin-bottom:10px; font-size:9px;">
            <div style="border:1px solid #cbd5e1; background:#ffffff; border-radius:6px; padding:7px 11px; flex:1; display:grid; grid-template-columns:64px 8px 1fr; row-gap:2.5px;">
              <span style="font-weight:700; color:#64748b;">DATA</span><span>:</span><strong>LAPORAN GAJI KARYAWAN</strong>
              <span style="font-weight:700; color:#64748b;">SUBYEK</span><span>:</span><strong>BIAYA TENAGA KERJA</strong>
              <span style="font-weight:700; color:#64748b;">PERIODE</span><span>:</span><strong>${esc(p.pm.periodeLabel)}</strong>
              <span style="font-weight:700; color:#64748b;">TANGGAL</span><span>:</span><strong>${fmtDate(p.pm.tanggalBayar)}</strong>
            </div>
            <div style="border:1px solid #cbd5e1; background:#f8fafc; border-radius:6px; padding:7px 12px; display:grid; grid-template-columns:120px 8px 1fr; row-gap:3px; align-content:center; min-width:248px;">
              <span style="font-weight:700; color:#475569;">PENJUALAN</span><span>:</span><strong style="text-align:right; color:#0f172a;">${qf(p.salesBalok)} BALOK</strong>
              <span style="font-weight:700; color:#475569;">STATUS PREMI</span><span>:</span><strong style="text-align:right; color:${p.eligible?'#055178':'#991b1b'};">${p.eligible?'AKTIF (≥ '+qf(p.threshold)+')':'TIDAK BERLAKU'}</strong>
              <span style="font-weight:700; color:#475569;">TOTAL PREMI (× ${rp(p.rate)})</span><span>:</span><strong style="text-align:right; color:${p.eligible?'#055178':'#991b1b'};">${rp(p.totPremi)}</strong>
            </div>
          </div>
          <table class="gaji-print-tbl" style="width:100%; table-layout:fixed; border-collapse:collapse; font-size:7px; font-variant-numeric:tabular-nums; margin-bottom:10px;">
            <colgroup>
              <col style="width:3.0%;" />
              <col style="width:8.0%;" />
              <col style="width:10.5%;" />
              <col style="width:10.5%;" />
              <col style="width:9.0%;" />
              <col style="width:10.5%;" />
              <col style="width:4.5%;" />
              <col style="width:5.0%;" />
              <col style="width:9.0%;" />
              <col style="width:11.0%;" />
              <col style="width:9.0%;" />
              <col style="width:10.0%;" />
            </colgroup>
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:6.5px 3px; border:1px solid #043e5d;">NO</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">ID</th>
                <th style="padding:6.5px 5px; border:1px solid #043e5d;">NAMA</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">JABATAN</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">NO. REK</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">GAJI POKOK</th>
                <th style="padding:6.5px 3px; border:1px solid #043e5d;">H. KERJA</th>
                <th style="padding:6.5px 3px; border:1px solid #043e5d;">PREMI %</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">PREMI</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">TOTAL PENERIMAAN</th>
                <th style="padding:6.5px 4px; border:1px solid #043e5d;">KASBON</th>
                <th style="padding:6.5px 5px; border:1px solid #043e5d;">JUMLAH</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:800; font-size:7.3px;">
                <td colspan="5" style="padding:7px 5px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:center; color:#055178; letter-spacing:0.4px;">JUMLAH TOTAL</td>
                <td style="padding:7px 4px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:right; white-space:nowrap; color:#0f172a;">${rp(p.totGajiPokok)}</td>
                <td style="padding:7px 3px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:center; color:#94a3b8;">-</td>
                <td style="padding:7px 3px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:center; color:#055178;">${qf(p.totPremiPct)}%</td>
                <td style="padding:7px 4px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:right; white-space:nowrap; color:#0f172a;">${rp(p.totPremi)}</td>
                <td style="padding:7px 4px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:right; white-space:nowrap; color:#0f172a;">${rp(p.totPenerimaan)}</td>
                <td style="padding:7px 4px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:right; white-space:nowrap; color:#991b1b;">${rp(p.totKasbon)}</td>
                <td style="padding:7px 5px; border:1px solid #cbd5e1; border-top:2px solid #055178; text-align:right; white-space:nowrap; color:#055178; background:#f1f5f9;">${rp(p.totJumlah)}</td>
              </tr>
            </tfoot>
          </table>
          <div style="font-size:8.4px; color:#475569; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:7px 10px; margin-bottom:14px;">
            <strong>* CATATAN:</strong> PENJUALAN DI BAWAH ${qf(p.threshold)} BALOK PREMI TIDAK DIBERLAKUKAN. DI ATAS ${qf(p.threshold)} BALOK PENJUALAN DI × ${rp(p.rate)} DIBAGI KE KARYAWAN SESUAI PERSENTASE.
          </div>
          <div style="margin-top:14px;">${sigRow('Disiapkan Oleh', 'Admin / Kasir', 'Mengetahui / Menyetujui', 'Pimpinan Marindo Citra Bahari')}</div>
        `);
      });

      document.querySelectorAll('[data-slip-emp]').forEach(btn => btn.addEventListener('click', () => {
        const p = computePayroll();
        const r = p.rows.find(x => x.id === btn.dataset.slipEmp);
        if (!r) return;
        const refNo = `SLIP/${r.id}/${String(p.pm.periodeBulan || '').replace('-', '')}`;
        const premiSub = p.eligible
          ? `Porsi ${r.premiPct}% dari pool ${rp(p.totPremi)}`
          : `Penjualan belum mencapai target ${qf(p.threshold)} balok`;
        const kasbonSub = r.kasbon > 0
          ? `Dipotong langsung dari gaji periode ini`
          : `Tidak ada potongan kasbon`;
        const hasPremi = Number(r.premiPct || 0) > 0 && Number(r.premiNom || 0) > 0;
        const terbilangTxt = `${terbilangID(r.jumlah)} Rupiah`;
        const payInfo = r.noRek
          ? `Transfer ke rekening <strong>Bank BNI ${esc(r.noRek)}</strong> a.n. <strong style="text-transform:uppercase;">${esc(r.nama)}</strong>`
          : `Dibayarkan secara tunai`;

        openPrint(`
          ${letterhead('SLIP GAJI KARYAWAN', `PERIODE: ${p.pm.periodeLabel} • NO: ${refNo}`)}

          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px; padding:6px 12px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; font-size:8.6px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="display:inline-block; padding:2px 8px; border-radius:999px; background:#055178; color:#ffffff; font-weight:800; font-size:7.6px; letter-spacing:0.6px;">SLIP RESMI</span>
              <span style="font-weight:700; color:#334155;">NO. REF: <span style="color:#055178;">${esc(refNo)}</span></span>
            </div>
            <div style="color:#64748b; font-weight:600;">
              TANGGAL BAYAR: <strong style="color:#0f172a;">${fmtDate(p.pm.tanggalBayar)}</strong>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px; font-size:9px;">
            <div style="border:1px solid #cbd5e1; border-radius:8px; padding:9px 12px; background:#ffffff;">
              <div style="font-size:7.8px; font-weight:800; color:#055178; letter-spacing:0.6px; text-transform:uppercase; padding-bottom:4px; margin-bottom:5px; border-bottom:1px solid #e2e8f0;">Identitas Karyawan</div>
              <div style="display:grid; grid-template-columns:76px 8px 1fr; row-gap:3.5px; line-height:1.35;">
                <span style="color:#64748b; font-weight:600;">ID Karyawan</span><span>:</span><strong style="color:#055178;">${esc(r.id)}</strong>
                <span style="color:#64748b; font-weight:600;">Nama</span><span>:</span><strong style="color:#0f172a; text-transform:uppercase;">${esc(r.nama)}</strong>
                <span style="color:#64748b; font-weight:600;">Jabatan</span><span>:</span><strong style="color:#334155; text-transform:uppercase;">${esc(r.jabatan)}</strong>
                <span style="color:#64748b; font-weight:600;">No. Rek BNI</span><span>:</span><strong style="color:#0f172a;">${esc(r.noRek || '-')}</strong>
              </div>
            </div>
            <div style="border:1px solid #cbd5e1; border-radius:8px; padding:9px 12px; background:#ffffff;">
              <div style="font-size:7.8px; font-weight:800; color:#055178; letter-spacing:0.6px; text-transform:uppercase; padding-bottom:4px; margin-bottom:5px; border-bottom:1px solid #e2e8f0;">Ringkasan Periode</div>
              <div style="display:grid; grid-template-columns:86px 8px 1fr; row-gap:3.5px; line-height:1.35;">
                <span style="color:#64748b; font-weight:600;">Periode Gaji</span><span>:</span><strong style="color:#0f172a;">${esc(p.pm.periodeLabel)}</strong>
                <span style="color:#64748b; font-weight:600;">Tanggal Bayar</span><span>:</span><strong style="color:#0f172a;">${fmtDate(p.pm.tanggalBayar)}</strong>
                <span style="color:#64748b; font-weight:600;">Hari Kerja</span><span>:</span><strong style="color:#0f172a;">${r.hariKerja} Hari</strong>
                ${hasPremi ? `
                <span style="color:#64748b; font-weight:600;">Status Premi</span><span>:</span><strong style="color:#065f46;">Aktif (${r.premiPct}% • ${qf(p.salesBalok)} Blk)</strong>` : `
                <span style="color:#64748b; font-weight:600;">Metode Bayar</span><span>:</span><strong style="color:#0f172a;">${r.noRek ? 'Transfer BNI' : 'Tunai'}</strong>`}
              </div>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
            <div style="border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; display:flex; flex-direction:column; background:#ffffff;">
              <div style="background:#055178; color:#ffffff; padding:6px 11px; font-size:8.4px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase; text-align:center;">A. Penerimaan</div>
              <div style="padding:8px 11px; flex:1; font-size:9px; font-variant-numeric:tabular-nums;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; padding:5px 0; ${hasPremi ? 'border-bottom:1px dashed #e2e8f0;' : ''}">
                  <div>
                    <div style="font-weight:700; color:#0f172a;">Gaji Pokok</div>
                    <div style="font-size:7.6px; color:#64748b;">Dasar ${r.hariKerja} hari kerja</div>
                  </div>
                  <div style="font-weight:700; color:#0f172a; white-space:nowrap; text-align:right;">${rp(r.gajiPokok)}</div>
                </div>
                ${hasPremi ? `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; padding:5px 0;">
                  <div>
                    <div style="font-weight:700; color:#0f172a;">Premi Penjualan</div>
                    <div style="font-size:7.6px; color:#64748b;">${premiSub}</div>
                  </div>
                  <div style="font-weight:700; color:#065f46; white-space:nowrap; text-align:right;">${rp(r.premiNom)}</div>
                </div>` : ''}
              </div>
              <div style="background:#f1f5f9; border-top:1px solid #cbd5e1; padding:7px 11px; display:flex; justify-content:space-between; align-items:center; font-size:9.2px; font-variant-numeric:tabular-nums;">
                <span style="font-weight:800; color:#065f46; font-size:8.2px; letter-spacing:0.3px;">TOTAL PENERIMAAN</span>
                <strong style="color:#065f46; white-space:nowrap;">${rp(r.totalPenerimaan)}</strong>
              </div>
            </div>

            <div style="border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; display:flex; flex-direction:column; background:#ffffff;">
              <div style="background:#334155; color:#ffffff; padding:6px 11px; font-size:8.4px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase; text-align:center;">B. Potongan</div>
              <div style="padding:8px 11px; flex:1; font-size:9px; font-variant-numeric:tabular-nums;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; padding:5px 0; border-bottom:1px dashed #e2e8f0;">
                  <div>
                    <div style="font-weight:700; color:#0f172a;">Kasbon / Pinjaman</div>
                    <div style="font-size:7.6px; color:#64748b;">${kasbonSub}</div>
                  </div>
                  <div style="font-weight:700; color:${r.kasbon > 0 ? '#991b1b' : '#94a3b8'}; white-space:nowrap; text-align:right;">${r.kasbon > 0 ? rp(r.kasbon) : '-'}</div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:5px 0; color:#94a3b8; font-size:8px;">
                  <span>Potongan Lainnya</span>
                  <span>-</span>
                </div>
              </div>
              <div style="background:${r.kasbon > 0 ? '#fef2f2' : '#f8fafc'}; border-top:1px solid ${r.kasbon > 0 ? '#fecaca' : '#e2e8f0'}; padding:7px 11px; display:flex; justify-content:space-between; align-items:center; font-size:9.2px; font-variant-numeric:tabular-nums;">
                <span style="font-weight:800; color:${r.kasbon > 0 ? '#991b1b' : '#475569'}; font-size:8.2px; letter-spacing:0.3px;">TOTAL POTONGAN</span>
                <strong style="color:${r.kasbon > 0 ? '#991b1b' : '#64748b'}; white-space:nowrap;">${r.kasbon > 0 ? rp(r.kasbon) : rp(0)}</strong>
              </div>
            </div>
          </div>

          <div style="border:1.5px solid #055178; background:#f0f9ff; border-radius:8px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px;">
            <div style="flex:1;">
              <div style="font-size:8px; font-weight:800; color:#055178; letter-spacing:0.6px; text-transform:uppercase;">Gaji Bersih Diterima (Take Home Pay)</div>
              <div style="font-size:8.4px; color:#334155; font-style:italic; margin-top:2px;">Terbilang: # ${esc(terbilangTxt)} #</div>
            </div>
            <div style="font-size:15px; font-weight:800; color:#055178; white-space:nowrap; font-variant-numeric:tabular-nums; letter-spacing:-0.2px;">${rp(r.jumlah)}</div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; font-size:8px; color:#475569; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:7px 11px; margin-bottom:8px; line-height:1.45;">
            <div><strong>PEMBAYARAN:</strong> ${payInfo}.</div>
            ${hasPremi ? `<div style="text-align:right; color:#64748b; white-space:nowrap;">Premi berlaku jika penjualan ≥ ${qf(p.threshold)} balok (× ${rp(p.rate)})</div>` : ''}
          </div>

          ${sigRow('Diterima Oleh', esc(r.nama), 'Disiapkan Oleh', 'Admin / Kasir')}
          <div style="margin-top:16px; border-top:1px dashed #cbd5e1; padding-top:4px; text-align:center; font-size:7px; color:#94a3b8; letter-spacing:0.6px;">
            — DOKUMEN INTERNAL • SIMPAN SEBAGAI BUKTI PENERIMAAN GAJI —
          </div>
        `);
      }));

      // Kasbon, Kas & Piutang Filters
      document.querySelectorAll('[data-kb-filter]').forEach(b => b.addEventListener('click', () => {
        state.filters = state.filters || {};
        state.filters.kasbonStatus = b.dataset.kbFilter;
        saveState(); render();
      }));
      const kbm = document.getElementById('kb-month');
      if (kbm) kbm.addEventListener('change', () => { state.filters.kasbonMonth = kbm.value || ''; saveState(); render(); });
      const kbRst = document.getElementById('btn-kb-reset-month');
      if (kbRst) kbRst.addEventListener('click', () => { state.filters.kasbonMonth = ''; saveState(); render(); });
      const km = document.getElementById('kas-month');
      if (km) km.addEventListener('change', () => { state.filters.kasMonth = km.value || ''; saveState(); render(); });
      const kRst = document.getElementById('btn-kas-reset-month');
      if (kRst) kRst.addEventListener('click', () => { state.filters.kasMonth = ''; saveState(); render(); });
      const kAll = document.getElementById('btn-kas-all-month');
      if (kAll) kAll.addEventListener('click', () => { state.filters.kasMonth = 'ALL'; saveState(); render(); });
      const ps = document.getElementById('piutang-search');
      if (ps) {
        ps.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); state.filters.piutangSearch = ps.value.trim(); saveState(); render(); }
        });
        ps.addEventListener('input', () => {
          state.filters.piutangSearch = ps.value;
          const pos = ps.selectionStart;
          render();
          const el = document.getElementById('piutang-search');
          if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch(_) {} }
        });
      }
      const pClr = document.getElementById('btn-piutang-clear-search');
      if (pClr) pClr.addEventListener('click', () => { state.filters.piutangSearch = ''; saveState(); render(); });
      const shiftPiutangMonth = (delta) => {
        const cur = getActivePiutangMonth() || todayISO().slice(0, 7);
        const [yy, mm] = cur.split('-').map(Number);
        const d = new Date(yy, (mm - 1) + delta, 1);
        state.filters.piutangMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        render();
      };
      const fpmk = document.getElementById('f-piutang-month');
      if (fpmk) fpmk.addEventListener('change', (e) => { state.filters.piutangMonth = e.target.value || 'ALL'; render(); });
      const bpprev = document.getElementById('btn-piutang-prev-month');
      if (bpprev) bpprev.addEventListener('click', () => shiftPiutangMonth(-1));
      const bpnext = document.getElementById('btn-piutang-next-month');
      if (bpnext) bpnext.addEventListener('click', () => shiftPiutangMonth(1));
      const bpall = document.getElementById('btn-piutang-all-month');
      if (bpall) bpall.addEventListener('click', () => {
        state.filters.piutangMonth = getActivePiutangMonth() ? 'ALL' : todayISO().slice(0, 7);
        render();
      });
      const bprst = document.getElementById('btn-piutang-reset-month');
      if (bprst) bprst.addEventListener('click', () => {
        state.filters.piutangMonth = 'ALL';
        state.filters.piutangSearch = '';
        render();
      });
      const fkb = document.getElementById('form-kasbon');
      if (fkb) fkb.addEventListener('submit', (e) => {
        e.preventDefault(); const fd = new FormData(fkb);
        const st = fd.get('status') || 'Belum Lunas';
        const rec = { id: uid('KB'), tanggal: fd.get('tanggal'), nama: String(fd.get('nama')).trim().toUpperCase(), nominal: Number(fd.get('nominal')), status: st, ket: fd.get('ket')||'Kasbon' };
        state.kasbon.push(rec);
        state.cashbook.push({ id: uid('K'), tanggal: rec.tanggal, akun: 'cash', bankId: '', tipe: 'keluar', kategori: 'Kasbon Karyawan', nominal: rec.nominal, keterangan: `KASBON ${rec.nama}` });
        addAudit('Kasbon', 'Kasbon', `${rec.nama} ${rp(rec.nominal)} (${st})`);
        saveState(); toast(`Kasbon dicatat (${st}) & masuk Kas Keluar.`); render();
      });
      document.querySelectorAll('[data-edit-kb]').forEach(btn => btn.addEventListener('click', () => {
        const k = state.kasbon.find(x => x.id === btn.dataset.editKb);
        if (!k) return;
        const isLunas = k.status === 'Lunas';
        openModal('Edit Kasbon Karyawan', `
          <form id="form-edit-kb" class="space-y-3 text-xs">
            <div>
              <label class="font-semibold text-slate-600">Tanggal</label>
              <input name="tanggal" type="date" value="${esc(k.tanggal)}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2" />
            </div>
            <div>
              <label class="font-semibold text-slate-600">Nama</label>
              <input name="nama" type="text" value="${esc(k.nama)}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2 uppercase" />
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="font-semibold text-slate-600">Nominal (Rp)</label>
                <input id="edit-kb-nom" name="nominal" type="number" min="1" value="${Number(k.nominal || 0)}" required class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2 num font-bold" />
              </div>
              <div>
                <label class="font-semibold text-slate-600">Status</label>
                <select name="status" class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2">
                  <option value="Belum Lunas" ${!isLunas ? 'selected' : ''}>Belum Lunas</option>
                  <option value="Lunas" ${isLunas ? 'selected' : ''}>Lunas</option>
                </select>
              </div>
            </div>
            <div>
              <label class="font-semibold text-slate-600">Keterangan</label>
              <input name="ket" type="text" value="${esc(k.ket || k.keterangan || '')}" placeholder="Keperluan kasbon" class="w-full mt-1 border border-slate-300 bg-white rounded-lg px-2.5 py-2" />
            </div>
            <div class="flex gap-2 justify-end pt-1">
              <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
              <button type="submit" class="px-5 py-2 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Perubahan</button>
            </div>
          </form>`);
        document.getElementById('form-edit-kb').addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const rawNom = String(document.getElementById('edit-kb-nom').value || '').trim();
          const nom = Math.round(Number(rawNom.includes(',') ? rawNom.replace(/\./g, '').replace(',', '.') : rawNom) || 0);
          if (nom <= 0) { toast('Nominal wajib lebih dari 0.', 'error'); return; }
          const oldInfo = `${k.nama} ${rp(k.nominal)}`;
          k.tanggal = String(fd.get('tanggal') || k.tanggal);
          k.nama = String(fd.get('nama') || k.nama).trim().toUpperCase();
          k.nominal = nom;
          k.status = String(fd.get('status') || k.status);
          k.ket = String(fd.get('ket') || '').trim();
          addAudit('Edit Kasbon', 'Kasbon', `${oldInfo} → ${k.nama} ${rp(k.nominal)} (${k.status})`);
          saveState();
          closeModal();
          render();
          toast('Data kasbon berhasil diperbarui!');
        });
      }));
      document.querySelectorAll('[data-del-kb]').forEach(btn => btn.addEventListener('click', () => {
        const k = state.kasbon.find(x => x.id === btn.dataset.delKb);
        if (!k) return;
        openModal('Hapus Kasbon', `
          <div class="space-y-3 text-xs">
            <p class="text-slate-700 leading-relaxed">Hapus catatan kasbon <strong>${esc(k.nama)}</strong> (${esc(fmtDate(k.tanggal))}) sebesar <strong class="text-[#991b1b]">${rp(k.nominal)}</strong>?</p>
            <div class="flex gap-2 justify-end pt-1">
              <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold">Batal</button>
              <button id="btn-confirm-del-kb" type="button" class="px-4 py-2 rounded-xl bg-[#991b1b] hover:bg-red-900 text-white font-bold">Hapus</button>
            </div>
          </div>`);
        document.getElementById('btn-confirm-del-kb').addEventListener('click', () => {
          const idx = state.kasbon.findIndex(x => x.id === k.id);
          if (idx !== -1) {
            state.kasbon.splice(idx, 1);
            addAudit('Hapus Kasbon', 'Kasbon', `${k.nama} ${fmtDate(k.tanggal)} ${rp(k.nominal)}`);
            saveState();
          }
          closeModal();
          render();
          toast('Catatan kasbon berhasil dihapus.', 'info');
        });
      }));

      document.querySelectorAll('[data-kb-status]').forEach(sel => sel.addEventListener('change', () => {
        const k = state.kasbon.find(x => x.id === sel.dataset.kbStatus);
        if (!k) return;
        k.status = sel.value;
        addAudit('Status Kasbon', 'Kasbon', `${k.nama} ${rp(k.nominal)} → ${sel.value}`);
        saveState(); toast(`Status kasbon ${k.nama} diubah ke ${sel.value}.`); render();
      }));
    }

    // =========================================================================
    // LAPORAN HARIAN 1-KLIK UNTUK ATASAN (WA + CETAK F4)
    // =========================================================================
    function getLatestActiveDate() {
      const dates = [
        ...state.sales.filter(s => s.status !== 'void').map(s => s.tanggal),
        ...state.productions.map(p => p.tanggal),
        ...state.cashbook.map(k => k.tanggal)
      ].filter(Boolean).sort();
      return dates[dates.length - 1] || todayISO();
    }

    function buildDailyReportData(tgl) {
      const stockRows = computeDailyStockRows();
      const prevStockRow = stockRows.filter(r => r.tanggal < tgl).slice(-1)[0];
      const fallbackStokKemarin = prevStockRow ? prevStockRow.real : Number(state.stokAwal || 0);
      const stockRow = stockRows.find(r => r.tanggal === tgl) || { tanggal: tgl, stokKemarin: fallbackStokKemarin, tir: 0, masuk: 0, totalTersedia: fallbackStokKemarin, keluar: 0, rusak: 0, bonus: 0, hitungan: fallbackStokKemarin, real: fallbackStokKemarin, selisih: 0 };

      const daySales = state.sales.filter(s => s.status !== 'void' && s.tanggal === tgl);
      const saleQty = daySales.reduce((a, s) => a + Number(s.qty || 0), 0);
      const saleTotal = daySales.reduce((a, s) => a + Number(s.totalTagihan || 0), 0);
      const saleCash = daySales.reduce((a, s) => a + Number(s.bayarCash || 0), 0);
      const saleTf = daySales.reduce((a, s) => a + Number(s.bayarTf || 0), 0);
      const salePotong = daySales.reduce((a, s) => a + Number(s.potongNota || 0), 0);
      const salePiutang = daySales.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);

      const dayCash = state.cashbook.filter(k => k.tanggal === tgl && k.akun === 'cash');
      const dayCashIn = dayCash.filter(k => k.tipe === 'masuk' || k.tipe === 'pindah_masuk').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const dayCashOutArr = dayCash.filter(k => k.tipe === 'keluar' || k.tipe === 'pindah_keluar');
      const dayCashOut = dayCashOutArr.reduce((a, k) => a + Number(k.nominal || 0), 0);

      const bankSaldoAwal = state.banks.reduce((a, b) => a + Number(b.saldoAwal || 0), 0);
      const saldoAwalCashHari = Number(state.saldoAwalCash || 0) + state.cashbook
        .filter(k => k.akun === 'cash' && k.tanggal < tgl)
        .reduce((a, k) => a + ((k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? Number(k.nominal || 0) : -Number(k.nominal || 0)), 0);

      // Running cash balance up to and including tgl
      const saldoCashSD = Number(state.saldoAwalCash || 0) + state.cashbook
        .filter(k => k.akun === 'cash' && k.tanggal <= tgl)
        .reduce((a, k) => a + ((k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? Number(k.nominal || 0) : -Number(k.nominal || 0)), 0);

      const dayBankArr = state.cashbook.filter(k => k.tanggal === tgl && k.akun === 'bank');
      const dayBankIn = dayBankArr.filter(k => k.tipe === 'masuk' || k.tipe === 'pindah_masuk').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const dayBankOut = dayBankArr.filter(k => k.tipe === 'keluar' || k.tipe === 'pindah_keluar').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const saldoAwalBankHari = bankSaldoAwal + state.cashbook
        .filter(k => k.akun === 'bank' && k.tanggal < tgl)
        .reduce((a, k) => a + ((k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? Number(k.nominal || 0) : -Number(k.nominal || 0)), 0);

      const saldoBankSD = bankSaldoAwal + state.cashbook
        .filter(k => k.akun === 'bank' && k.tanggal <= tgl)
        .reduce((a, k) => a + ((k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? Number(k.nominal || 0) : -Number(k.nominal || 0)), 0);
      const saldoAwalGabunganHari = saldoAwalCashHari + saldoAwalBankHari;
      const saldoGabunganSD = saldoCashSD + saldoBankSD;
      const dayCashAllArr = state.cashbook.filter(k => k.tanggal === tgl);

      // Akumulasi 1 Bulan (Month-to-Date s.d. tanggal laporan)
      const ym = tgl.slice(0, 7);
      const mtdSalesArr = state.sales.filter(s => s.status !== 'void' && s.tanggal.startsWith(ym) && s.tanggal <= tgl);
      const mtdQty = mtdSalesArr.reduce((a, s) => a + Number(s.qty || 0), 0);
      const mtdTotal = mtdSalesArr.reduce((a, s) => a + Number(s.totalTagihan || 0), 0);
      const mtdCash = mtdSalesArr.reduce((a, s) => a + Number(s.bayarCash || 0), 0);
      const mtdTf = mtdSalesArr.reduce((a, s) => a + Number(s.bayarTf || 0), 0);
      const mtdPotong = mtdSalesArr.reduce((a, s) => a + Number(s.potongNota || 0), 0);
      const mtdPiutang = mtdSalesArr.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);
      const mtdCount = mtdSalesArr.length;

      const mtdProdArr = stockRows.filter(r => r.tanggal.startsWith(ym) && r.tanggal <= tgl);
      const prevMonthStockRow = stockRows.filter(r => r.tanggal < `${ym}-01`).slice(-1)[0];
      const stokAwalBulan = prevMonthStockRow ? Number(prevMonthStockRow.real || 0) : Number(state.stokAwal || 0);
      const mtdTir = mtdProdArr.reduce((a, r) => a + Number(r.tir || 0), 0);
      const mtdMasuk = mtdProdArr.reduce((a, r) => a + Number(r.masuk || 0), 0);
      const mtdKeluar = mtdProdArr.reduce((a, r) => a + Number(r.keluar || 0), 0);
      const mtdRusak = mtdProdArr.reduce((a, r) => a + Number(r.rusak || 0), 0);
      const mtdBonus = mtdProdArr.reduce((a, r) => a + Number(r.bonus || 0), 0);
      const mtdSelisih = mtdProdArr.reduce((a, r) => a + Number(r.selisih || 0), 0);
      const lastStockRow = mtdProdArr[mtdProdArr.length - 1] || stockRow;

      // Arus Kas Gabungan (Cash & BNI) bulan berjalan s.d. tgl dengan running balance
      const monthStart = `${ym}-01`;
      const saldoAwalCashBulan = Number(state.saldoAwalCash || 0) + state.cashbook
        .filter(k => k.akun === 'cash' && k.tanggal < monthStart)
        .reduce((a, k) => a + ((k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? Number(k.nominal || 0) : -Number(k.nominal || 0)), 0);
      const saldoAwalBankBulan = bankSaldoAwal + state.cashbook
        .filter(k => k.akun === 'bank' && k.tanggal < monthStart)
        .reduce((a, k) => a + ((k.tipe === 'masuk' || k.tipe === 'pindah_masuk') ? Number(k.nominal || 0) : -Number(k.nominal || 0)), 0);
      const saldoAwalGabunganBulan = saldoAwalCashBulan + saldoAwalBankBulan;

      const monthCashSorted = collapseCashSalesByDate(
        state.cashbook
          .map((k, idx) => ({ k, idx }))
          .filter(x => String(x.k.tanggal || '').startsWith(ym) && x.k.tanggal <= tgl)
          .sort((a, b) => a.k.tanggal.localeCompare(b.k.tanggal) || a.idx - b.idx)
          .map(x => x.k)
      );

      let runningCash = saldoAwalCashBulan;
      let cashAllIn = 0;
      let cashAllOut = 0;
      const cashLedger = [];

      let runningBank = saldoAwalBankBulan;
      let bankAllIn = 0;
      let bankAllOut = 0;
      const bankLedger = [];

      monthCashSorted.forEach((k) => {
        const isIn = k.tipe === 'masuk' || k.tipe === 'pindah_masuk';
        const nom = Number(k.nominal || 0);
        const ketUp = String(k.keterangan || '').toUpperCase();
        const katUp = String(k.kategori || '').toUpperCase();
        const isKasbon = katUp.includes('KASBON') || ketUp.includes('KASBON');
        const isHighlightBlue = ketUp.includes('SETOR KE BNI') || ketUp.includes('GAJI') || katUp.includes('GAJI') || k.tipe === 'pindah_keluar' || k.tipe === 'pindah_masuk';

        if (k.akun === 'bank') {
          if (isIn) { runningBank += nom; bankAllIn += nom; }
          else { runningBank -= nom; bankAllOut += nom; }
          bankLedger.push({ ...k, isIn, debet: isIn ? nom : 0, kredit: isIn ? 0 : nom, saldo: runningBank, isKasbon, isHighlightBlue });
        } else {
          if (isIn) { runningCash += nom; cashAllIn += nom; }
          else { runningCash -= nom; cashAllOut += nom; }
          cashLedger.push({ ...k, isIn, debet: isIn ? nom : 0, kredit: isIn ? 0 : nom, saldo: runningCash, isKasbon, isHighlightBlue });
        }
      });

      const monthCashAllIn = cashAllIn + bankAllIn;
      const monthCashAllOut = cashAllOut + bankAllOut;

      const dayKasbon = state.kasbon.filter(k => k.tanggal === tgl);
      const unpaidKasbonList = state.kasbon.filter(k => k.status !== 'Lunas').sort((a, b) => String(a.tanggal || '').localeCompare(String(b.tanggal || '')));
      const totalKasbonAll = unpaidKasbonList.reduce((a, k) => a + Number(k.nominal || 0), 0);
      const piutangByBuyer = computePiutangByBuyer();
      const totalPiutangAll = state.sales.filter(s => s.status !== 'void').reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);
      const totalPiutangNota = state.sales.filter(s => s.status !== 'void' && Number(s.sisaPiutang || 0) > 0).length;
      const monthLabelUpper = formatMonthLabel(ym).toUpperCase();

      return {
        tgl, ym, monthLabelUpper, stockRow, lastStockRow, mtdProdArr, stokAwalBulan,
        daySales, saleQty, saleTotal, saleCash, saleTf, salePotong, salePiutang,
        dayCash, dayCashIn, dayCashOut, dayCashOutArr, saldoAwalCashHari, saldoCashSD,
        dayBankArr, dayBankIn, dayBankOut, saldoAwalBankHari, saldoBankSD,
        saldoAwalGabunganHari, saldoGabunganSD, dayCashAllArr,
        saldoAwalCashBulan, saldoAwalBankBulan, saldoAwalGabunganBulan,
        cashLedger, cashAllIn, cashAllOut,
        bankLedger, bankAllIn, bankAllOut,
        monthCashAllIn, monthCashAllOut,
        mtdQty, mtdTotal, mtdCash, mtdTf, mtdPotong, mtdPiutang, mtdCount,
        mtdTir, mtdMasuk, mtdKeluar, mtdRusak, mtdBonus, mtdSelisih,
        dayKasbon, unpaidKasbonList, totalKasbonAll,
        piutangByBuyer, totalPiutangAll, totalPiutangNota
      };
    }

    function getSaleItemLabel(s) {
      const p = state.products.find(x => x.id === s.productId);
      const h = Number(s.hargaSatuan || (p ? p.harga : 0));
      const baseName = p ? String(p.nama || 'ES BALOK').toUpperCase() : 'ES BALOK';
      if (!h) return baseName;
      return baseName.includes(h.toLocaleString('id-ID')) ? baseName : `${baseName} (${h.toLocaleString('id-ID')})`;
    }

    function getSaleKet(s) {
      const c = Number(s.bayarCash || 0) > 0;
      const t = Number(s.bayarTf || 0) > 0;
      const pn = Number(s.potongNota || 0) > 0;
      const pi = Number(s.sisaPiutang || 0) > 0;
      if (pi && (c || t)) return 'DP + PIUTANG';
      if (pi) return 'PIUTANG';
      if (pn) return 'POTONG NOTA';
      if (c && t) return 'CASH + TF';
      if (t) return 'TF';
      return 'CASH';
    }

    function buildDailyWhatsAppText(d) {
      const salesLines = d.daySales.length
        ? d.daySales.map(s => {
            const label = s.sisaPiutang > 0 ? 'Piutang' : s.potongNota > 0 ? 'Potong Nota' : s.bayarTf > 0 && s.bayarCash > 0 ? 'Cash+TF' : s.bayarTf > 0 ? 'TF' : 'Cash';
            return `• ${s.customerNama}: ${qf(s.qty)} balok (${rp(s.totalTagihan)}) [${label}]`;
          }).join('\n')
        : '• Tidak ada transaksi penjualan';
      const cashOutLines = d.dayCashOutArr.length
        ? d.dayCashOutArr.map(k => `• ${k.keterangan}: ${rp(k.nominal)}`).join('\n')
        : '• Tidak ada pengeluaran cash';
      const kasbonLines = d.dayKasbon.length
        ? '\n\n*KASBON HARI INI*\n' + d.dayKasbon.map(k => `• ${k.nama}: ${rp(k.nominal)}`).join('\n')
        : '';

      return `*LAPORAN HARIAN PABRIK ES BALOK*
*MARINDO CITRA BAHARI*
Tanggal: ${fmtDate(d.tgl)}

*1. STOK & PEMBONGKARAN*
• Pembongkaran: ${qf(d.stockRow.tir)} TIR (${qf(d.stockRow.masuk)} balok)
• Penjualan Keluar: ${qf(d.stockRow.keluar)} balok
• Rusak / Tidak Beku: ${qf(d.stockRow.rusak)} balok
• Bonus: ${qf(d.stockRow.bonus)} balok
• Sisa Stok Hitungan: ${qf(d.stockRow.hitungan)} balok
• Real Ice Storage: ${qf(d.stockRow.real)} balok (Selisih: ${qf(d.stockRow.selisih)})

*2. PENJUALAN HARIAN*
• Total Terjual: ${qf(d.saleQty)} balok (${d.daySales.length} transaksi)
• Total Omzet: ${rp(d.saleTotal)}
  - Cash: ${rp(d.saleCash)}
  - Transfer (TF): ${rp(d.saleTf)}
  - Potong Nota: ${rp(d.salePotong)}
  - Piutang Baru: ${rp(d.salePiutang)}

*Rincian Pembeli:*
${salesLines}

*3. ARUS KAS (CASH & BNI)*
• Cash Masuk: ${rp(d.dayCashIn)}
• Cash Keluar: ${rp(d.dayCashOut)}
• Saldo Akhir Cash (s.d. ${fmtDate(d.tgl)}): *${rp(d.saldoCashSD)}*
• Masuk Bank BNI (TF/Setoran): ${rp(d.dayBankIn)}

*Rincian Pengeluaran / Setoran Cash:*
${cashOutLines}${kasbonLines}

*4. AKUMULASI BULAN ${d.ym} (s.d. ${fmtDate(d.tgl)})*
• Total Pembongkaran: ${qf(d.mtdTir)} TIR (${qf(d.mtdMasuk)} balok)
• Total Rusak / Bonus: ${qf(d.mtdRusak)} / ${qf(d.mtdBonus)} balok
• Total Penjualan 1 Bulan: ${qf(d.mtdQty)} balok (${d.mtdCount} nota)
• Total Omzet 1 Bulan: *${rp(d.mtdTotal)}*
  - Cash: ${rp(d.mtdCash)}
  - Transfer (TF): ${rp(d.mtdTf)}
  - Potong Nota: ${rp(d.mtdPotong)}
  - Piutang: ${rp(d.mtdPiutang)}

*5. POSISI SALDO & KEWAJIBAN*
• Total Saldo Cash (Laci): *${rp(d.saldoCashSD)}*
• Total Saldo ATM / BNI: *${rp(d.saldoBankSD)}*
• Total Kas Gabungan: *${rp(d.saldoGabunganSD)}*
• Sisa Stok Real Ice Storage: *${qf(d.lastStockRow.real)} balok*
• Total Sisa Piutang Berjalan: ${rp(d.totalPiutangAll)}
• Total Kasbon Belum Lunas: ${rp(d.totalKasbonAll)}

Demikian laporan harian disampaikan. Terima kasih.`;
    }


    function setActiveReportTab(activeId) {
      const ids = ['btn-daily-report', 'btn-monthly-report', 'btn-annual-report'];
      ids.forEach(id => {
        const mBtn = document.getElementById(id + '-m');
        if (!mBtn) return;
        const mIcon = mBtn.querySelector('svg, i');
        if (id === activeId) {
          mBtn.classList.add('bg-[#055178]', 'text-white', 'shadow-sm');
          mBtn.classList.remove('text-slate-700', 'hover:bg-white');
          if (mIcon) mIcon.classList.remove('opacity-80');
        } else {
          mBtn.classList.remove('bg-[#055178]', 'text-white', 'shadow-sm');
          mBtn.classList.add('text-slate-700', 'hover:bg-white');
          if (mIcon) mIcon.classList.add('opacity-80');
        }
      });
      ids.forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        const icon = btn.querySelector('svg, i');
        if (id === activeId) {
          btn.classList.add('bg-[#055178]', 'hover:bg-[#033d5c]', 'text-white', 'shadow-sm');
          btn.classList.remove('text-slate-700', 'hover:bg-white', 'hover:text-[#055178]');
          if (icon) icon.classList.remove('opacity-80');
        } else {
          btn.classList.remove('bg-[#055178]', 'hover:bg-[#033d5c]', 'text-white', 'shadow-sm');
          btn.classList.add('text-slate-700', 'hover:bg-white', 'hover:text-[#055178]');
          if (icon) icon.classList.add('opacity-80');
        }
      });
    }

    function renderFullReportInMain(viewKey, activeBtnId, title, bodyHtml, badgeText = '') {
      state.activeView = viewKey;
      const pageTitleEl = document.getElementById('page-title');
      if (pageTitleEl) pageTitleEl.textContent = badgeText ? `${title} (${badgeText})` : title;
      document.querySelectorAll('[data-nav]').forEach(b => b.classList.remove('active'));
      setActiveReportTab(activeBtnId);
      if (charts.trend) { charts.trend.destroy(); charts.trend = null; }
      if (charts.pay) { charts.pay.destroy(); charts.pay = null; }

      const el = document.getElementById('app-content');
      el.innerHTML = `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 min-w-0">
                <h2 class="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">${esc(title)}</h2>
                ${badgeText ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[#055178] text-[11px] font-bold num whitespace-nowrap">${esc(badgeText)}</span>` : ''}
              </div>
              <p class="text-[11px] text-slate-500">Marindo Citra Bahari • Tampilan laporan penuh</p>
            </div>
            <div class="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto shrink-0">
              <button id="btn-report-top-print" type="button" class="px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition whitespace-nowrap">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i><span>Cetak F4 / PDF</span>
              </button>
              <button id="btn-back-from-report" type="button" class="px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition whitespace-nowrap">
                <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i><span>Kembali</span><span class="hidden sm:inline">ke Dashboard</span>
              </button>
            </div>
          </div>
          <div class="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 sm:p-5">
            ${bodyHtml}
          </div>
        </div>
      `;

      document.getElementById('btn-back-from-report')?.addEventListener('click', () => {
        state.activeView = 'dashboard';
        render();
      });

      const fsumm = document.getElementById('footer-summary');
      if (fsumm) {
        const cb = computeCashBalances();
        const st = computeSalesTotals();
        fsumm.textContent = state.role === 'mandor'
          ? `1 TIR = 13 Balok • Data tersimpan lokal di browser`
          : `Cash: ${rp(cb.cash)} • BNI: ${rp(cb.totalBank)} • Piutang: ${rp(st.piutang)}`;
      }
      applyAccountingRp(el);
      lucide.createIcons();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function openDailyReportModal(selectedDate) {
      const tgl = selectedDate || todayISO();
      const d = buildDailyReportData(tgl);
      const isMandor = state.role === 'mandor';

      const salesHtml = d.daySales.length
        ? d.daySales.map((s, i) => {
            const ket = getSaleKet(s);
            const ketCls = s.sisaPiutang > 0 ? 'text-[#991b1b]' : s.potongNota > 0 ? 'text-amber-700' : s.bayarTf > 0 ? 'text-[#055178]' : 'text-emerald-700';
            return `<tr class="${i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'} border-b border-slate-100">
              ${i === 0 ? `<td rowspan="${d.daySales.length}" class="py-1.5 px-2 text-center align-middle font-semibold text-slate-700 whitespace-nowrap border-r border-slate-100 bg-slate-50/40">${esc(fmtDate(d.tgl))}</td>` : ''}
              <td class="py-1.5 px-2 text-left font-semibold text-slate-800 whitespace-nowrap">${esc(s.customerNama)}</td>
              <td class="py-1.5 px-2 text-left text-slate-700 whitespace-nowrap">${esc(getSaleItemLabel(s))}</td>
              <td class="py-1.5 px-2 text-center num whitespace-nowrap">${qf(s.qty)}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap">${isMandor ? '-' : rp(s.hargaSatuan)}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap font-semibold text-slate-900">${isMandor ? '-' : rp(s.totalTagihan)}</td>
              <td class="py-1.5 px-2 text-center text-[10px] font-bold uppercase whitespace-nowrap ${ketCls}">${ket}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap text-emerald-700">${isMandor ? '-' : (s.bayarCash ? rp(s.bayarCash) : '-')}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap text-[#055178]">${isMandor ? '-' : (s.bayarTf ? rp(s.bayarTf) : '-')}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap text-amber-700">${isMandor ? '-' : (s.potongNota ? rp(s.potongNota) : '-')}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap font-semibold text-[#991b1b]">${isMandor ? '-' : (s.sisaPiutang ? rp(s.sisaPiutang) : '-')}</td>
            </tr>`;
          }).join('')
        : `<tr><td colspan="11" class="py-3 text-center text-slate-400">Tidak ada transaksi penjualan pada tanggal ini.</td></tr>`;

      const buildLedgerHtml = (rows, emptyText) => rows.length
        ? rows.map((k, i) => {
            const isToday = k.tanggal === d.tgl;
            const rowBg = k.isHighlightBlue
              ? 'bg-sky-100/80 font-semibold text-[#055178]'
              : (isToday ? 'bg-sky-50/70' : (i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'));
            const descCls = k.isKasbon ? 'text-[#991b1b] font-bold' : (k.isHighlightBlue ? 'text-[#055178] font-bold' : 'text-slate-800');
            return `<tr class="${rowBg} border-b border-slate-100">
              <td class="py-1.5 px-2 text-center num whitespace-nowrap ${isToday ? 'font-bold text-[#055178]' : 'text-slate-700'}">${esc(fmtDate(k.tanggal))}</td>
              <td class="py-1.5 px-2 uppercase ${descCls}">${esc(k.keterangan)}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap ${k.isIn ? 'text-emerald-700 font-semibold' : 'text-slate-400'}">${k.isIn ? rp(k.debet) : '-'}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap ${!k.isIn ? (k.isKasbon ? 'text-[#991b1b] font-bold' : 'text-[#991b1b] font-semibold') : 'text-slate-400'}">${!k.isIn ? rp(k.kredit) : '-'}</td>
              <td class="py-1.5 px-2 text-right num whitespace-nowrap font-bold ${k.saldo < 0 ? 'text-[#991b1b]' : 'text-slate-900'}">${rp(k.saldo)}</td>
            </tr>`;
          }).join('')
        : `<tr><td colspan="5" class="py-3 text-center text-slate-400">${esc(emptyText)}</td></tr>`;

      const cashOnlyLedgerHtml = buildLedgerHtml(d.cashLedger, 'Belum ada transaksi Uang Cash pada bulan ini.');
      const bankOnlyLedgerHtml = buildLedgerHtml(d.bankLedger, 'Belum ada transaksi Bank BNI pada bulan ini.');

      const stockMonthHtml = d.mtdProdArr.map((r, i) => {
        const isToday = r.tanggal === d.tgl;
        const rowBg = isToday ? 'bg-sky-50/90 font-semibold' : (i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white');
        return `<tr class="${rowBg} border-b border-slate-100 text-center num">
          <td class="py-1.5 px-2 whitespace-nowrap ${isToday ? 'text-[#055178] font-bold' : 'text-slate-700'}">${esc(fmtDate(r.tanggal))}</td>
          <td class="py-1.5 px-1.5">${qf(r.tir)}</td>
          <td class="py-1.5 px-1.5">${qf(r.masuk)}</td>
          <td class="py-1.5 px-1.5">${qf(r.keluar)}</td>
          <td class="py-1.5 px-1.5">${qf(r.masuk)}</td>
          <td class="py-1.5 px-1.5">${qf(r.keluar)}</td>
          <td class="py-1.5 px-1.5 ${r.rusak > 0 ? 'text-[#991b1b] font-semibold' : ''}">${qf(r.rusak)}</td>
          <td class="py-1.5 px-1.5">${qf(r.bonus)}</td>
          <td class="py-1.5 px-1.5">${qf(r.hitungan)}</td>
          <td class="py-1.5 px-1.5 font-bold text-[#055178]">${qf(r.real)}</td>
          <td class="py-1.5 px-1.5 font-bold ${r.selisih < 0 ? 'text-[#991b1b]' : (r.selisih > 0 ? 'text-emerald-700' : 'text-slate-600')}">${qf(r.selisih)}</td>
        </tr>`;
      }).join('');

      const piutangBuyerHtml = d.piutangByBuyer.length
        ? d.piutangByBuyer.map((b, i) => `<tr class="${i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'} border-b border-slate-100">
            <td class="py-1 px-2 text-left font-semibold text-slate-800">${esc(b.nama)}</td>
            <td class="py-1 px-1.5 text-center num">${b.count}</td>
            <td class="py-1 px-1.5 text-center num">${qf(b.qty)}</td>
            <td class="py-1 px-2 text-right num font-bold text-[#991b1b] whitespace-nowrap">${rp(b.nominal)}</td>
          </tr>`).join('')
        : `<tr><td colspan="4" class="py-2 text-center text-slate-400">Tidak ada piutang berjalan.</td></tr>`;

      const kasbonUnpaidHtml = d.unpaidKasbonList.length
        ? d.unpaidKasbonList.map((k, i) => `<tr class="${i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'} border-b border-slate-100">
            <td class="py-1 px-2 text-left font-semibold text-slate-800">${esc(k.nama)}</td>
            <td class="py-1 px-1.5 text-center num whitespace-nowrap">${esc(fmtDate(k.tanggal))}</td>
            <td class="py-1 px-2 text-left text-slate-600">${esc(k.keterangan || '-')}</td>
            <td class="py-1 px-2 text-right num font-bold text-amber-800 whitespace-nowrap">${rp(k.nominal)}</td>
          </tr>`).join('')
        : `<tr><td colspan="4" class="py-2 text-center text-slate-400">Tidak ada kasbon belum lunas.</td></tr>`;

      renderFullReportInMain('lap_harian', 'btn-daily-report', 'Laporan Harian', `
        <div class="space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-sky-50/90 to-white px-3.5 py-2.5 rounded-xl border border-sky-100">
            <div class="flex items-center gap-2.5">
              <span class="w-7 h-7 rounded-lg bg-[#055178] text-white flex items-center justify-center shadow-sm"><i data-lucide="calendar-days" class="w-4 h-4"></i></span>
              <div>
                <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Periode Laporan Lengkap</div>
                <label for="dr-date-picker" class="font-bold text-[#0f172a] text-xs cursor-pointer">${esc(fmtDate(d.tgl))} (${esc(d.monthLabelUpper)})</label>
              </div>
            </div>
            <input id="dr-date-picker" type="date" value="${esc(tgl)}" class="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-xs font-semibold text-[#055178] shadow-sm" />
          </div>

          <!-- 1. Laporan Penjualan Harian + Total Bulan -->
          <div class="border border-slate-200/90 rounded-xl p-3.5 space-y-2.5 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex justify-between items-center gap-2">
              <span class="flex items-center gap-2 font-bold text-[#0f172a] uppercase text-[11px] tracking-wide"><span class="w-5 h-5 rounded-md bg-sky-100 text-[#055178] inline-flex items-center justify-center text-[10px] font-black">1</span>Laporan Penjualan Harian (${qf(d.saleQty)} balok)</span>
              <strong class="text-sm num text-[#055178] bg-sky-50 px-2.5 py-0.5 rounded-lg border border-sky-100">${isMandor ? '-' : rp(d.saleTotal)}</strong>
            </div>
            ${!isMandor ? `
            <div class="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div class="bg-[#055178] text-white px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <span class="text-[10.5px] font-bold uppercase tracking-wider">Total Penjualan Bulan ${esc(d.monthLabelUpper)}</span>
                <span class="text-[10px] font-semibold bg-white/15 px-2 py-0.5 rounded-full num">${d.mtdCount} nota</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-center num bg-slate-50/60">
                <div class="py-2 px-2">
                  <div class="text-[9.5px] font-semibold uppercase tracking-wide text-slate-500">QTY</div>
                  <div class="font-extrabold text-xs text-slate-900 mt-0.5">${qf(d.mtdQty)}</div>
                </div>
                <div class="py-2 px-2 bg-sky-50/70">
                  <div class="text-[9.5px] font-semibold uppercase tracking-wide text-[#055178]">Total</div>
                  <div class="font-extrabold text-xs text-[#055178] mt-0.5">${rp(d.mtdTotal)}</div>
                </div>
                <div class="py-2 px-2">
                  <div class="text-[9.5px] font-semibold uppercase tracking-wide text-emerald-700">Cash</div>
                  <div class="font-bold text-xs text-emerald-800 mt-0.5">${rp(d.mtdCash)}</div>
                </div>
                <div class="py-2 px-2">
                  <div class="text-[9.5px] font-semibold uppercase tracking-wide text-sky-700">TF BNI</div>
                  <div class="font-bold text-xs text-[#055178] mt-0.5">${rp(d.mtdTf)}</div>
                </div>
                <div class="py-2 px-2">
                  <div class="text-[9.5px] font-semibold uppercase tracking-wide text-amber-700">Potong Nota</div>
                  <div class="font-bold text-xs text-amber-800 mt-0.5">${rp(d.mtdPotong)}</div>
                </div>
                <div class="py-2 px-2">
                  <div class="text-[9.5px] font-semibold uppercase tracking-wide text-[#991b1b]">Piutang</div>
                  <div class="font-bold text-xs text-[#991b1b] mt-0.5">${rp(d.mtdPiutang)}</div>
                </div>
              </div>
            </div>` : ''}
            <div class="overflow-x-auto border border-slate-200 rounded-lg">
              <table class="w-full text-[11px] border-collapse">
                <thead class="bg-[#055178] text-white">
                  <tr>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Tanggal</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Nama Pembeli</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Nama Barang</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">QTY</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Harga</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Total</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Ket</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Cash</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">TF</th>
                    <th class="py-1.5 px-2 text-center font-semibold border-r border-[#043e5d]">Potong Nota</th>
                    <th class="py-1.5 px-2 text-center font-semibold">Piutang</th>
                  </tr>
                </thead>
                <tbody>${salesHtml}</tbody>
                <tfoot class="bg-sky-50/90 border-t-2 border-[#055178] font-extrabold text-slate-900 num">
                  <tr>
                    <td colspan="3" class="py-1.5 px-2 text-center text-[#055178]">JUMLAH (${d.daySales.length} NOTA)</td>
                    <td class="py-1.5 px-2 text-center">${qf(d.saleQty)}</td>
                    <td class="py-1.5 px-2 text-center text-slate-400">-</td>
                    <td class="py-1.5 px-2 text-right whitespace-nowrap">${isMandor ? '-' : rp(d.saleTotal)}</td>
                    <td class="py-1.5 px-2 text-center text-slate-400">-</td>
                    <td class="py-1.5 px-2 text-right text-emerald-700 whitespace-nowrap">${isMandor ? '-' : rp(d.saleCash)}</td>
                    <td class="py-1.5 px-2 text-right text-[#055178] whitespace-nowrap">${isMandor ? '-' : rp(d.saleTf)}</td>
                    <td class="py-1.5 px-2 text-right text-amber-700 whitespace-nowrap">${isMandor ? '-' : rp(d.salePotong)}</td>
                    <td class="py-1.5 px-2 text-right text-[#991b1b] whitespace-nowrap">${isMandor ? '-' : rp(d.salePiutang)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          ${!isMandor ? `
          <!-- 2. Arus Kas Gabungan Cash & BNI -->
          <div class="border border-slate-200/90 rounded-xl p-3.5 space-y-2.5 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center gap-2 font-bold text-[#0f172a] uppercase text-[11px] tracking-wide"><span class="w-5 h-5 rounded-md bg-sky-100 text-[#055178] inline-flex items-center justify-center text-[10px] font-black">2</span>Arus Kas Gabungan (Cash &amp; BNI)</div>
            <div class="overflow-x-auto border border-slate-200 rounded-lg">
              <table class="w-full text-[11px] border-collapse">
                <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th class="py-1.5 px-2.5 text-center font-semibold">Akun</th>
                    <th class="py-1.5 px-2.5 text-center font-semibold">Saldo Awal Hari</th>
                    <th class="py-1.5 px-2.5 text-center font-semibold">Masuk Hari Ini</th>
                    <th class="py-1.5 px-2.5 text-center font-semibold">Keluar Hari Ini</th>
                    <th class="py-1.5 px-2.5 text-center font-semibold">Saldo Akhir</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="border-b border-slate-100 bg-white">
                    <td class="py-1.5 px-2.5 font-semibold text-emerald-800 whitespace-nowrap">Cash (Laci)</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap">${rp(d.saldoAwalCashHari)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-emerald-700 font-semibold">${rp(d.dayCashIn)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-[#991b1b] font-semibold">${rp(d.dayCashOut)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap font-bold text-emerald-800">${rp(d.saldoCashSD)}</td>
                  </tr>
                  <tr class="border-b border-slate-200 bg-slate-50/40">
                    <td class="py-1.5 px-2.5 font-semibold text-[#055178] whitespace-nowrap">Bank (BNI)</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap">${rp(d.saldoAwalBankHari)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-emerald-700 font-semibold">${rp(d.dayBankIn)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-[#991b1b] font-semibold">${rp(d.dayBankOut)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap font-bold text-[#055178]">${rp(d.saldoBankSD)}</td>
                  </tr>
                </tbody>
                <tfoot class="bg-sky-50/80 border-t border-[#055178]/30 font-extrabold text-slate-900">
                  <tr>
                    <td class="py-1.5 px-2.5 text-[#055178] whitespace-nowrap">Total Gabungan</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap">${rp(d.saldoAwalGabunganHari)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-emerald-700">${rp(d.dayCashIn + d.dayBankIn)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-[#991b1b]">${rp(d.dayCashOut + d.dayBankOut)}</td>
                    <td class="py-1.5 px-2.5 text-right num whitespace-nowrap text-[#055178]">${rp(d.saldoGabunganSD)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div class="space-y-3">
              <div class="border border-emerald-200 rounded-lg overflow-hidden">
                <div class="bg-[#055178] text-white px-2.5 py-1.5 text-[10.5px] font-bold flex justify-between items-center">
                  <span>2A. BUKU UANG CASH (LACI) — ${esc(d.monthLabelUpper)} s.d. ${esc(fmtDate(d.tgl))}</span>
                  <span class="text-emerald-100 font-normal">${d.cashLedger.length} transaksi</span>
                </div>
                <div class="overflow-x-auto max-h-64 overflow-y-auto">
                  <table class="w-full text-[11px] border-collapse">
                    <thead class="sticky top-0 bg-slate-100 text-slate-700 border-b border-slate-300 z-10">
                      <tr>
                        <th class="py-1.5 px-2 text-center">Tanggal</th>
                        <th class="py-1.5 px-2 text-center">Deskripsi</th>
                        <th class="py-1.5 px-2 text-center">Debet</th>
                        <th class="py-1.5 px-2 text-center">Kredit</th>
                        <th class="py-1.5 px-2 text-center">Saldo</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="bg-slate-50 border-b border-slate-200 font-semibold">
                        <td class="py-1.5 px-2 text-center text-slate-500">-</td>
                        <td class="py-1.5 px-2 text-slate-700 uppercase">SISA UANG / SALDO AWAL BULAN (CASH)</td>
                        <td class="py-1.5 px-2 text-right num text-emerald-700">${rp(d.saldoAwalCashBulan)}</td>
                        <td class="py-1.5 px-2 text-right num text-slate-400">-</td>
                        <td class="py-1.5 px-2 text-right num font-bold text-slate-900">${rp(d.saldoAwalCashBulan)}</td>
                      </tr>
                      ${cashOnlyLedgerHtml}
                    </tbody>
                    <tfoot class="sticky bottom-0 bg-slate-100 border-t-2 border-[#055178] font-extrabold text-slate-900 num">
                      <tr>
                        <td colspan="2" class="py-1.5 px-2 text-left text-emerald-800">TOTAL MUTASI &amp; SALDO AKHIR CASH</td>
                        <td class="py-1.5 px-2 text-right text-emerald-700 whitespace-nowrap">${rp(d.cashAllIn)}</td>
                        <td class="py-1.5 px-2 text-right text-[#991b1b] whitespace-nowrap">${rp(d.cashAllOut)}</td>
                        <td class="py-1.5 px-2 text-right text-emerald-800 whitespace-nowrap">${rp(d.saldoCashSD)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div class="border border-sky-200 rounded-lg overflow-hidden">
                <div class="bg-[#055178] text-white px-2.5 py-1.5 text-[10.5px] font-bold flex justify-between items-center">
                  <span>2B. BUKU BANK (BNI) — ${esc(d.monthLabelUpper)} s.d. ${esc(fmtDate(d.tgl))}</span>
                  <span class="text-sky-100 font-normal">${d.bankLedger.length} transaksi</span>
                </div>
                <div class="overflow-x-auto max-h-64 overflow-y-auto">
                  <table class="w-full text-[11px] border-collapse">
                    <thead class="sticky top-0 bg-slate-100 text-slate-700 border-b border-slate-300 z-10">
                      <tr>
                        <th class="py-1.5 px-2 text-center">Tanggal</th>
                        <th class="py-1.5 px-2 text-center">Deskripsi</th>
                        <th class="py-1.5 px-2 text-center">Debet</th>
                        <th class="py-1.5 px-2 text-center">Kredit</th>
                        <th class="py-1.5 px-2 text-center">Saldo</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr class="bg-slate-50 border-b border-slate-200 font-semibold">
                        <td class="py-1.5 px-2 text-center text-slate-500">-</td>
                        <td class="py-1.5 px-2 text-slate-700 uppercase">SALDO AWAL BULAN (BNI)</td>
                        <td class="py-1.5 px-2 text-right num text-emerald-700">${rp(d.saldoAwalBankBulan)}</td>
                        <td class="py-1.5 px-2 text-right num text-slate-400">-</td>
                        <td class="py-1.5 px-2 text-right num font-bold text-slate-900">${rp(d.saldoAwalBankBulan)}</td>
                      </tr>
                      ${bankOnlyLedgerHtml}
                    </tbody>
                    <tfoot class="sticky bottom-0 bg-sky-50 border-t-2 border-[#055178] font-extrabold text-slate-900 num">
                      <tr>
                        <td colspan="2" class="py-1.5 px-2 text-left text-[#055178]">TOTAL MUTASI &amp; SALDO AKHIR BNI</td>
                        <td class="py-1.5 px-2 text-right text-emerald-700 whitespace-nowrap">${rp(d.bankAllIn)}</td>
                        <td class="py-1.5 px-2 text-right text-[#991b1b] whitespace-nowrap">${rp(d.bankAllOut)}</td>
                        <td class="py-1.5 px-2 text-right text-[#055178] whitespace-nowrap">${rp(d.saldoBankSD)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#055178]/5 border border-[#055178]/30 rounded-lg p-2.5 text-center num">
                <div><div class="text-[9.5px] uppercase font-semibold text-slate-500">Total Debet Gabungan (Cash + BNI)</div><div class="font-extrabold text-emerald-700 text-xs">${rp(d.monthCashAllIn)}</div></div>
                <div><div class="text-[9.5px] uppercase font-semibold text-slate-500">Total Kredit Gabungan (Cash + BNI)</div><div class="font-extrabold text-[#991b1b] text-xs">${rp(d.monthCashAllOut)}</div></div>
                <div><div class="text-[9.5px] uppercase font-semibold text-[#055178]">Total Saldo Akhir Gabungan</div><div class="font-extrabold text-[#055178] text-sm">${rp(d.saldoGabunganSD)}</div></div>
              </div>
            </div>
          </div>` : ''}

          <!-- 3. Laporan Stok Es Balok Lengkap -->
          <div class="border border-slate-200/90 rounded-xl p-3.5 space-y-2.5 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex flex-wrap justify-between items-center gap-2">
              <span class="flex items-center gap-2 font-bold text-[#0f172a] uppercase text-[11px] tracking-wide"><span class="w-5 h-5 rounded-md bg-sky-100 text-[#055178] inline-flex items-center justify-center text-[10px] font-black">${isMandor ? '2' : '3'}</span>Laporan Stok Es Balok (${esc(d.monthLabelUpper)})</span>
              <span class="text-[11px] font-bold text-[#055178] bg-sky-50 px-2.5 py-0.5 rounded-lg border border-sky-100 num">Real Stok: ${qf(d.lastStockRow.real)} balok</span>
            </div>
            <div class="overflow-x-auto max-h-72 overflow-y-auto border border-slate-200 rounded-lg">
              <table class="w-full text-[10.5px] border-collapse">
                <thead class="sticky top-0 bg-[#055178] text-white z-10">
                  <tr>
                    <th rowspan="2" class="py-1.5 px-2 text-center border-r border-b border-[#043e5d]">Tanggal</th>
                    <th colspan="2" class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Pembongkaran</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Penjualan</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Stok Masuk</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Stok Keluar</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Stok Rusak</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">(Bonus)</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Sisa Hitungan</th>
                    <th class="py-1 px-1.5 text-center border-r border-b border-[#043e5d]">Real Storage</th>
                    <th rowspan="2" class="py-1.5 px-1.5 text-center border-b border-[#043e5d]">Selisih</th>
                  </tr>
                  <tr class="text-[9.5px] text-sky-100">
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">TIR</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                    <th class="py-1 px-1 text-center border-r border-b border-[#043e5d]">Balok</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="bg-slate-50 border-b border-slate-200 text-center font-semibold text-slate-700 num">
                    <td class="py-1 px-2">SISA</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td>
                    <td>${qf(d.stokAwalBulan)}</td><td>${qf(d.stokAwalBulan)}</td><td>0</td>
                  </tr>
                  ${stockMonthHtml}
                </tbody>
                <tfoot class="sticky bottom-0 bg-sky-50 border-t-2 border-[#055178] font-extrabold text-center text-slate-900 num">
                  <tr>
                    <td class="py-1.5 px-2 text-[#055178]">TOTAL</td>
                    <td>${qf(d.mtdTir)}</td>
                    <td>${qf(d.mtdMasuk)}</td>
                    <td>${qf(d.mtdKeluar)}</td>
                    <td>${qf(d.mtdMasuk)}</td>
                    <td>${qf(d.mtdKeluar)}</td>
                    <td class="${d.mtdRusak > 0 ? 'text-[#991b1b]' : ''}">${qf(d.mtdRusak)}</td>
                    <td>${qf(d.mtdBonus)}</td>
                    <td>${qf(d.lastStockRow.hitungan)}</td>
                    <td class="text-[#055178]">${qf(d.lastStockRow.real)}</td>
                    <td class="${d.mtdSelisih < 0 ? 'text-[#991b1b]' : (d.mtdSelisih > 0 ? 'text-emerald-700' : '')}">${qf(d.mtdSelisih)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          ${!isMandor ? `
          <!-- 4. Ringkasan Tambahan: Total Piutang, Potong Nota, Kasbon & Posisi Saldo -->
          <div class="border border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-white rounded-xl p-3.5 space-y-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between gap-2">
              <span class="flex items-center gap-2 font-bold text-[#0f172a] uppercase text-[11px] tracking-wide"><span class="w-5 h-5 rounded-md bg-[#055178] text-white inline-flex items-center justify-center text-[10px] font-black">4</span>Posisi Keuangan, Total Piutang &amp; Kasbon</span>
              <span class="font-extrabold text-[#055178] num text-xs bg-white px-2.5 py-0.5 rounded-lg border border-sky-200">Kas Gabungan: ${rp(d.saldoGabunganSD)}</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center">
              <div class="bg-white rounded-lg p-2 border border-slate-200"><div class="text-[9.5px] text-slate-500">Saldo Cash (Laci)</div><div class="font-bold text-emerald-700 num">${rp(d.saldoCashSD)}</div></div>
              <div class="bg-white rounded-lg p-2 border border-slate-200"><div class="text-[9.5px] text-slate-500">Saldo Bank (BNI)</div><div class="font-bold text-[#055178] num">${rp(d.saldoBankSD)}</div></div>
              <div class="bg-sky-50 rounded-lg p-2 border border-sky-200"><div class="text-[9.5px] text-[#055178] font-semibold">Total Kas Gabungan</div><div class="font-extrabold text-[#055178] num">${rp(d.saldoGabunganSD)}</div></div>
              <div class="bg-slate-50 rounded-lg p-2 border border-slate-200"><div class="text-[9.5px] text-[#991b1b] font-semibold">Total Piutang (${d.totalPiutangNota} nota)</div><div class="font-extrabold text-[#991b1b] num">${rp(d.totalPiutangAll)}</div></div>
              <div class="bg-amber-50 rounded-lg p-2 border border-amber-200"><div class="text-[9.5px] text-slate-600 font-semibold">Potong Nota Bulan</div><div class="font-extrabold text-amber-800 num">${rp(d.mtdPotong)}</div></div>
              <div class="bg-slate-50 rounded-lg p-2 border border-slate-200"><div class="text-[9.5px] text-slate-600 font-semibold">Kasbon Belum Lunas</div><div class="font-extrabold text-amber-800 num">${rp(d.totalKasbonAll)}</div></div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div class="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div class="bg-red-50 px-2.5 py-1.5 border-b border-red-100 text-[10.5px] font-bold text-[#991b1b] flex justify-between">
                  <span>Rekap Sisa Piutang per Pembeli</span>
                  <span class="num">${rp(d.totalPiutangAll)}</span>
                </div>
                <table class="w-full text-[10.5px] border-collapse">
                  <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr><th class="py-1 px-2 text-center">Pembeli</th><th class="py-1 px-1.5 text-center">Nota</th><th class="py-1 px-1.5 text-center">Balok</th><th class="py-1 px-2 text-center">Sisa Piutang</th></tr>
                  </thead>
                  <tbody>${piutangBuyerHtml}</tbody>
                </table>
              </div>
              <div class="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div class="bg-amber-50 px-2.5 py-1.5 border-b border-amber-100 text-[10.5px] font-bold text-amber-800 flex justify-between">
                  <span>Kasbon Karyawan Belum Lunas (${d.unpaidKasbonList.length})</span>
                  <span class="num">${rp(d.totalKasbonAll)}</span>
                </div>
                <table class="w-full text-[10.5px] border-collapse">
                  <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr><th class="py-1 px-2 text-center">Nama</th><th class="py-1 px-1.5 text-center">Tanggal</th><th class="py-1 px-2 text-center">Keterangan</th><th class="py-1 px-2 text-center">Nominal</th></tr>
                  </thead>
                  <tbody>${kasbonUnpaidHtml}</tbody>
                </table>
              </div>
            </div>
          </div>` : ''}
        </div>
      `, fmtDate(d.tgl));

      document.getElementById('dr-date-picker').addEventListener('change', (e) => openDailyReportModal(e.target.value));

      document.getElementById('btn-report-top-print')?.addEventListener('click', () => {
        const rowsSalesPrint = d.daySales.length
          ? d.daySales.map((s, i) => {
              const ket = getSaleKet(s);
              return `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'}; page-break-inside:avoid;">
                ${i === 0 ? `<td rowspan="${d.daySales.length}" style="padding:4px; text-align:center; vertical-align:middle; border:1px solid #cbd5e1; font-weight:600; white-space:nowrap; background:#f8fafc;">${esc(fmtDate(d.tgl))}</td>` : ''}
                <td style="padding:4px 5px; text-align:left; border:1px solid #cbd5e1; font-weight:600;">${esc(s.customerNama)}</td>
                <td style="padding:4px 5px; text-align:left; border:1px solid #cbd5e1;">${esc(getSaleItemLabel(s))}</td>
                <td style="padding:4px; text-align:center; border:1px solid #cbd5e1;">${qf(s.qty)}</td>
                <td style="padding:4px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${rp(s.hargaSatuan)}</td>
                <td style="padding:4px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:600;">${rp(s.totalTagihan)}</td>
                <td style="padding:4px; text-align:center; border:1px solid #cbd5e1; font-weight:700; font-size:7.6px;">${ket}</td>
                <td style="padding:4px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${s.bayarCash ? rp(s.bayarCash) : '-'}</td>
                <td style="padding:4px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${s.bayarTf ? rp(s.bayarTf) : '-'}</td>
                <td style="padding:4px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${s.potongNota ? rp(s.potongNota) : '-'}</td>
                <td style="padding:4px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#991b1b; font-weight:${s.sisaPiutang?'600':'400'};">${s.sisaPiutang ? rp(s.sisaPiutang) : '-'}</td>
              </tr>`;
            }).join('')
          : `<tr><td colspan="11" style="padding:8px; text-align:center; border:1px solid #cbd5e1;">Tidak ada transaksi penjualan.</td></tr>`;

        const buildLedgerPrintRows = (rows, emptyText) => rows.length
          ? rows.map((k, i) => {
              const isToday = k.tanggal === d.tgl;
              const bg = k.isHighlightBlue ? '#dbeafe' : (isToday ? '#f0f9ff' : (i % 2 === 1 ? '#f8fafc' : '#ffffff'));
              const descColor = k.isKasbon ? '#991b1b' : (k.isHighlightBlue ? '#055178' : '#0f172a');
              return `<tr style="background:${bg}; page-break-inside:avoid;">
                <td style="padding:3px 4px; text-align:center; border:1px solid #cbd5e1; white-space:nowrap; font-weight:${isToday?'700':'400'};">${esc(fmtDate(k.tanggal))}</td>
                <td style="padding:3px 5px; text-align:left; border:1px solid #cbd5e1; text-transform:uppercase; color:${descColor}; font-weight:${(k.isKasbon || k.isHighlightBlue)?'700':'400'};">${esc(k.keterangan)}</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a; font-weight:${k.isIn?'600':'400'};">${k.isIn ? rp(k.debet) : '-'}</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a; font-weight:${!k.isIn?'600':'400'};">${!k.isIn ? rp(k.kredit) : '-'}</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:700; color:${k.saldo < 0 ? '#991b1b' : '#0f172a'};">${rp(k.saldo)}</td>
              </tr>`;
            }).join('')
          : `<tr><td colspan="5" style="padding:6px; text-align:center; border:1px solid #cbd5e1;">${esc(emptyText)}</td></tr>`;

        const rowsCashOnlyPrint = buildLedgerPrintRows(d.cashLedger, 'Tidak ada transaksi Uang Cash bulan ini.');
        const rowsBankOnlyPrint = buildLedgerPrintRows(d.bankLedger, 'Tidak ada transaksi Bank BNI bulan ini.');

        const rowsStockPrint = d.mtdProdArr.map((r, i) => {
          const isToday = r.tanggal === d.tgl;
          const bg = isToday ? '#e0f2fe' : (i % 2 === 1 ? '#f8fafc' : '#ffffff');
          return `<tr style="background:${bg}; text-align:center; page-break-inside:avoid;">
            <td style="padding:3px 4px; border:1px solid #cbd5e1; white-space:nowrap; font-weight:${isToday?'700':'400'};">${esc(fmtDate(r.tanggal))}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.tir)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.masuk)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.keluar)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.masuk)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.keluar)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1; color:${r.rusak>0?'#991b1b':'inherit'}; font-weight:${r.rusak>0?'700':'400'};">${qf(r.rusak)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.bonus)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1;">${qf(r.hitungan)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1; font-weight:700; color:#055178;">${qf(r.real)}</td>
            <td style="padding:3px 3px; border:1px solid #cbd5e1; font-weight:700; color:${r.selisih<0?'#991b1b':(r.selisih>0?'#0f172a':'#334155')};">${qf(r.selisih)}</td>
          </tr>`;
        }).join('');

        const rowsPiutangPrint = d.piutangByBuyer.length
          ? d.piutangByBuyer.map((b, i) => `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
              <td style="padding:3.5px 6px; text-align:left; border:1px solid #cbd5e1; font-weight:600;">${esc(b.nama)}</td>
              <td style="padding:3.5px 4px; text-align:center; border:1px solid #cbd5e1;">${b.count}</td>
              <td style="padding:3.5px 4px; text-align:center; border:1px solid #cbd5e1;">${qf(b.qty)}</td>
              <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:700; color:#0f172a;">${rp(b.nominal)}</td>
            </tr>`).join('')
          : `<tr><td colspan="4" style="padding:5px; text-align:center; border:1px solid #cbd5e1; color:#64748b;">Tidak ada piutang berjalan.</td></tr>`;

        const rowsKasbonPrint = d.unpaidKasbonList.length
          ? d.unpaidKasbonList.map((k, i) => `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
              <td style="padding:3.5px 6px; text-align:left; border:1px solid #cbd5e1; font-weight:600;">${esc(k.nama)}</td>
              <td style="padding:3.5px 4px; text-align:center; border:1px solid #cbd5e1; white-space:nowrap;">${esc(fmtDate(k.tanggal))}</td>
              <td style="padding:3.5px 6px; text-align:left; border:1px solid #cbd5e1;">${esc(k.keterangan || '-')}</td>
              <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:700; color:#0f172a;">${rp(k.nominal)}</td>
            </tr>`).join('')
          : `<tr><td colspan="4" style="padding:5px; text-align:center; border:1px solid #cbd5e1; color:#64748b;">Tidak ada kasbon belum lunas.</td></tr>`;

        openPrint(`
          ${letterhead('LAPORAN HARIAN', `TANGGAL: ${fmtDate(d.tgl)} • ${d.monthLabelUpper}`)}

          <!-- 1. Penjualan Harian + Total Bulan -->
          <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:4px;">1. LAPORAN PENJUALAN HARIAN (${qf(d.saleQty)} BALOK — ${rp(d.saleTotal)})</div>
          <div style="border:1px solid #055178; border-radius:6px; overflow:hidden; margin-bottom:7px; font-variant-numeric:tabular-nums; page-break-inside:avoid; width:100%; max-width:100%; box-sizing:border-box;">
            <div style="display:flex; align-items:stretch; width:100%; min-width:0;">
              <div style="background:#055178; color:#ffffff; padding:5px 8px; display:flex; flex-direction:column; justify-content:center; flex:0 0 116px; border-right:1px solid #043e5d;">
                <div style="font-size:6.5px; font-weight:600; color:#bae6fd; text-transform:uppercase; letter-spacing:0.4px; line-height:1.2;">Total Penjualan</div>
                <div style="font-size:8.5px; font-weight:800; color:#ffffff; line-height:1.25; white-space:nowrap;">${esc(d.monthLabelUpper)}</div>
              </div>
              <div style="flex:1; min-width:0; display:grid; grid-template-columns:0.55fr 1.15fr 1.1fr 1.1fr 1.05fr 1.1fr; background:#f8fafc; text-align:center;">
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1; display:flex; flex-direction:column; justify-content:center;">
                  <div style="font-size:6.2px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:0.3px;">QTY</div>
                  <div style="font-size:8px; font-weight:800; color:#0f172a; margin-top:1px; white-space:nowrap;">${qf(d.mtdQty)}</div>
                </div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1; background:#f1f5f9; display:flex; flex-direction:column; justify-content:center;">
                  <div style="font-size:6.2px; font-weight:700; color:#055178; text-transform:uppercase; letter-spacing:0.3px;">Total</div>
                  <div style="font-size:8px; font-weight:800; color:#055178; margin-top:1px; white-space:nowrap;">${rp(d.mtdTotal)}</div>
                </div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1; display:flex; flex-direction:column; justify-content:center;">
                  <div style="font-size:6.2px; font-weight:700; color:#055178; text-transform:uppercase; letter-spacing:0.3px;">Cash</div>
                  <div style="font-size:8px; font-weight:700; color:#0f172a; margin-top:1px; white-space:nowrap;">${rp(d.mtdCash)}</div>
                </div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1; display:flex; flex-direction:column; justify-content:center;">
                  <div style="font-size:6.2px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.3px;">TF BNI</div>
                  <div style="font-size:8px; font-weight:700; color:#055178; margin-top:1px; white-space:nowrap;">${rp(d.mtdTf)}</div>
                </div>
                <div style="padding:4px 3px; min-width:0; border-right:1px solid #cbd5e1; display:flex; flex-direction:column; justify-content:center;">
                  <div style="font-size:6.2px; font-weight:700; color:#0f172a; text-transform:uppercase; letter-spacing:0.3px;">Potong Nota</div>
                  <div style="font-size:8px; font-weight:700; color:#0f172a; margin-top:1px; white-space:nowrap;">${rp(d.mtdPotong)}</div>
                </div>
                <div style="padding:4px 3px; min-width:0; display:flex; flex-direction:column; justify-content:center;">
                  <div style="font-size:6.2px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.3px;">Piutang</div>
                  <div style="font-size:8px; font-weight:700; color:#0f172a; margin-top:1px; white-space:nowrap;">${rp(d.mtdPiutang)}</div>
                </div>
              </div>
            </div>
          </div>
          <table class="daily-sales-print-tbl" style="width:100%; border-collapse:collapse; font-size:7px; font-variant-numeric:tabular-nums; margin-bottom:12px;">
            <colgroup>
              <col style="width:7%;">
              <col style="width:11%;">
              <col style="width:16%;">
              <col style="width:4%;">
              <col style="width:8.5%;">
              <col style="width:9.5%;">
              <col style="width:7.5%;">
              <col style="width:9%;">
              <col style="width:9%;">
              <col style="width:9.5%;">
              <col style="width:9%;">
            </colgroup>
            <thead><tr style="background:#055178; color:#fff;">
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Tanggal</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Nama Pembeli</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Nama Barang</th>
              <th style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">QTY</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Harga</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Total</th>
              <th style="padding:4px 2px; text-align:center; border:1px solid #043e5d;">Ket</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Cash</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">TF</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Potong Nota</th>
              <th style="padding:4px 2.5px; text-align:center; border:1px solid #043e5d;">Piutang</th>
            </tr></thead>
            <tbody>${rowsSalesPrint}</tbody>
            <tfoot><tr style="background:#f1f5f9; font-weight:800;">
              <td colspan="3" style="padding:4.5px; text-align:center; border:1px solid #055178; color:#055178;">JUMLAH (${d.daySales.length} NOTA)</td>
              <td style="padding:4.5px 3px; text-align:center; border:1px solid #055178;">${qf(d.saleQty)}</td>
              <td style="padding:4.5px 4px; text-align:center; border:1px solid #055178;">-</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #055178; white-space:nowrap;">${rp(d.saleTotal)}</td>
              <td style="padding:4.5px 3px; text-align:center; border:1px solid #055178;">-</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.saleCash)}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#055178;">${rp(d.saleTf)}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.salePotong)}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.salePiutang)}</td>
            </tr></tfoot>
          </table>

          <!-- 2. Arus Kas Gabungan Cash & BNI -->
          <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:4px;">2. ARUS KAS GABUNGAN (CASH &amp; BNI) — ${esc(d.monthLabelUpper)} s.d. ${esc(fmtDate(d.tgl))}</div>
          <table style="width:100%; border-collapse:collapse; font-size:8.6px; font-variant-numeric:tabular-nums; margin-bottom:6px;">
            <thead><tr style="background:#f1f5f9;">
              <th style="padding:4px 6px; text-align:center; border:1px solid #cbd5e1;">Akun</th>
              <th style="padding:4px 6px; text-align:center; border:1px solid #cbd5e1;">Saldo Awal Hari</th>
              <th style="padding:4px 6px; text-align:center; border:1px solid #cbd5e1;">Masuk Hari Ini</th>
              <th style="padding:4px 6px; text-align:center; border:1px solid #cbd5e1;">Keluar Hari Ini</th>
              <th style="padding:4px 6px; text-align:center; border:1px solid #cbd5e1;">Saldo Akhir</th>
            </tr></thead>
            <tbody>
              <tr>
                <td style="padding:3.5px 6px; border:1px solid #cbd5e1; font-weight:700; color:#0f172a;">Cash (Laci)</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${rp(d.saldoAwalCashHari)}</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a; font-weight:600;">${rp(d.dayCashIn)}</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a; font-weight:500;">${rp(d.dayCashOut)}</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:700; color:#0f172a;">${rp(d.saldoCashSD)}</td>
              </tr>
              <tr style="background:#f8fafc;">
                <td style="padding:3.5px 6px; border:1px solid #cbd5e1; font-weight:700; color:#055178;">Bank (BNI)</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${rp(d.saldoAwalBankHari)}</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a; font-weight:600;">${rp(d.dayBankIn)}</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a; font-weight:500;">${rp(d.dayBankOut)}</td>
                <td style="padding:3.5px 6px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; font-weight:700; color:#055178;">${rp(d.saldoBankSD)}</td>
              </tr>
            </tbody>
            <tfoot><tr style="background:#f1f5f9; font-weight:800;">
              <td style="padding:4px 6px; border:1px solid #055178; color:#055178;">Total Gabungan</td>
              <td style="padding:4px 6px; text-align:right; border:1px solid #055178; white-space:nowrap;">${rp(d.saldoAwalGabunganHari)}</td>
              <td style="padding:4px 6px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.dayCashIn + d.dayBankIn)}</td>
              <td style="padding:4px 6px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.dayCashOut + d.dayBankOut)}</td>
              <td style="padding:4px 6px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#055178;">${rp(d.saldoGabunganSD)}</td>
            </tr></tfoot>
          </table>

          <div class="mcb-page-break"></div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:8px; border-bottom:1.5px solid #055178; padding-bottom:4px; margin-bottom:8px; font-size:8px; line-height:1.25; color:#475569;">
            <span style="font-weight:800; color:#055178; letter-spacing:0.4px; white-space:nowrap;">LAPORAN HARIAN — BUKU UANG CASH (LACI)</span>
            <span style="font-weight:600; white-space:nowrap; flex-shrink:0;">TGL ${esc(fmtDate(d.tgl))} • LEMBAR 2</span>
          </div>
          <div style="font-size:9px; font-weight:700; color:#0f172a; margin:4px 0 3px;">2A. BUKU UANG CASH (LACI) — ${esc(d.monthLabelUpper)} s.d. ${esc(fmtDate(d.tgl))}</div>
          <table style="width:100%; border-collapse:collapse; font-size:7.6px; font-variant-numeric:tabular-nums; margin-bottom:8px;">
            <thead><tr style="background:#055178; color:#fff;">
              <th style="padding:3.5px 4px; text-align:center; border:1px solid #043e5d; width:64px;">Tanggal</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d;">Deskripsi</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d; width:82px;">Debet</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d; width:82px;">Kredit</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d; width:86px;">Saldo</th>
            </tr></thead>
            <tbody>
              <tr style="background:#f1f5f9; font-weight:700;">
                <td style="padding:3px 4px; text-align:center; border:1px solid #cbd5e1;">-</td>
                <td style="padding:3px 5px; text-align:left; border:1px solid #cbd5e1;">SISA UANG / SALDO AWAL BULAN (CASH)</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a;">${rp(d.saldoAwalCashBulan)}</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1;">-</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${rp(d.saldoAwalCashBulan)}</td>
              </tr>
              ${rowsCashOnlyPrint}
            </tbody>
            <tfoot><tr style="background:#f1f5f9; font-weight:800;">
              <td colspan="2" style="padding:4px 5px; text-align:left; border:1px solid #055178; color:#0f172a;">TOTAL MUTASI &amp; SALDO AKHIR CASH</td>
              <td style="padding:4px 5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.cashAllIn)}</td>
              <td style="padding:4px 5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.cashAllOut)}</td>
              <td style="padding:4px 5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.saldoCashSD)}</td>
            </tr></tfoot>
          </table>

          <div class="mcb-page-break"></div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:8px; border-bottom:1.5px solid #055178; padding-bottom:4px; margin-bottom:8px; font-size:8px; line-height:1.25; color:#475569;">
            <span style="font-weight:800; color:#055178; letter-spacing:0.4px; white-space:nowrap;">LAPORAN HARIAN — BUKU BANK (BNI) &amp; TOTAL GABUNGAN</span>
            <span style="font-weight:600; white-space:nowrap; flex-shrink:0;">TGL ${esc(fmtDate(d.tgl))} • LEMBAR 3</span>
          </div>
          <div style="font-size:9px; font-weight:700; color:#055178; margin:4px 0 3px;">2B. BUKU BANK (BNI) — ${esc(d.monthLabelUpper)} s.d. ${esc(fmtDate(d.tgl))}</div>
          <table style="width:100%; border-collapse:collapse; font-size:7.6px; font-variant-numeric:tabular-nums; margin-bottom:8px;">
            <thead><tr style="background:#055178; color:#fff;">
              <th style="padding:3.5px 4px; text-align:center; border:1px solid #043e5d; width:64px;">Tanggal</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d;">Deskripsi</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d; width:82px;">Debet</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d; width:82px;">Kredit</th>
              <th style="padding:3.5px 5px; text-align:center; border:1px solid #043e5d; width:86px;">Saldo</th>
            </tr></thead>
            <tbody>
              <tr style="background:#f1f5f9; font-weight:700;">
                <td style="padding:3px 4px; text-align:center; border:1px solid #cbd5e1;">-</td>
                <td style="padding:3px 5px; text-align:left; border:1px solid #cbd5e1;">SALDO AWAL BULAN (BNI)</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap; color:#0f172a;">${rp(d.saldoAwalBankBulan)}</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1;">-</td>
                <td style="padding:3px 5px; text-align:right; border:1px solid #cbd5e1; white-space:nowrap;">${rp(d.saldoAwalBankBulan)}</td>
              </tr>
              ${rowsBankOnlyPrint}
            </tbody>
            <tfoot><tr style="background:#f1f5f9; font-weight:800;">
              <td colspan="2" style="padding:4px 5px; text-align:left; border:1px solid #055178; color:#055178;">TOTAL MUTASI &amp; SALDO AKHIR BNI</td>
              <td style="padding:4px 5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.bankAllIn)}</td>
              <td style="padding:4px 5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#0f172a;">${rp(d.bankAllOut)}</td>
              <td style="padding:4px 5px; text-align:right; border:1px solid #055178; white-space:nowrap; color:#055178;">${rp(d.saldoBankSD)}</td>
            </tr></tfoot>
          </table>

          <div style="display:grid; grid-template-columns:repeat(3, 1fr); border:1px solid #055178; border-radius:6px; overflow:hidden; margin-bottom:12px; font-variant-numeric:tabular-nums; text-align:center; page-break-inside:avoid;">
            <div style="padding:5px 8px; background:#f8fafc; border-right:1px solid #cbd5e1;">
              <div style="font-size:6.8px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.3px;">Total Debet Gabungan (Cash + BNI)</div>
              <div style="font-size:9.2px; font-weight:800; color:#0f172a; margin-top:1px;">${rp(d.monthCashAllIn)}</div>
            </div>
            <div style="padding:5px 8px; background:#f8fafc; border-right:1px solid #cbd5e1;">
              <div style="font-size:6.8px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.3px;">Total Kredit Gabungan (Cash + BNI)</div>
              <div style="font-size:9.2px; font-weight:800; color:#0f172a; margin-top:1px;">${rp(d.monthCashAllOut)}</div>
            </div>
            <div style="padding:5px 8px; background:#f1f5f9;">
              <div style="font-size:6.8px; font-weight:700; color:#055178; text-transform:uppercase; letter-spacing:0.3px;">Total Saldo Akhir Gabungan</div>
              <div style="font-size:9.6px; font-weight:800; color:#055178; margin-top:1px;">${rp(d.saldoGabunganSD)}</div>
            </div>
          </div>

          <div class="mcb-page-break"></div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:8px; border-bottom:1.5px solid #055178; padding-bottom:4px; margin-bottom:8px; font-size:8px; line-height:1.25; color:#475569;">
            <span style="font-weight:800; color:#055178; letter-spacing:0.4px; white-space:nowrap;">LAPORAN HARIAN — STOK ES BALOK &amp; POSISI SALDO / PIUTANG</span>
            <span style="font-weight:600; white-space:nowrap; flex-shrink:0;">TGL ${esc(fmtDate(d.tgl))} • LEMBAR 4</span>
          </div>
          <!-- 3. Laporan Stok Es Balok Lengkap -->
          <div style="margin-bottom:12px;">
            <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:4px;">3. LAPORAN STOK ES BALOK — ${esc(d.monthLabelUpper)} (1 TIR = 13 BALOK)</div>
            <table style="width:100%; border-collapse:collapse; font-size:7.6px; font-variant-numeric:tabular-nums;">
              <thead>
                <tr style="background:#055178; color:#fff;">
                  <th rowspan="2" style="padding:3.5px 3px; text-align:center; border:1px solid #043e5d;">Tanggal</th>
                  <th colspan="2" style="padding:3px; text-align:center; border:1px solid #043e5d;">Laporan Pembongkaran</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">Laporan Penjualan</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">Stok Masuk</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">Stok Keluar</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">Stok Rusak</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">(Bonus)</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">Sisa Hitungan</th>
                  <th style="padding:3px; text-align:center; border:1px solid #043e5d;">Real Ice Storage</th>
                  <th rowspan="2" style="padding:3.5px 3px; text-align:center; border:1px solid #043e5d;">Hitungan Selisih</th>
                </tr>
                <tr style="background:#0b6594; color:#ffffff; font-size:6.8px;">
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">TIR</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                  <th style="padding:2px; border:1px solid #043e5d; text-align:center;">Balok</th>
                </tr>
              </thead>
              <tbody>
                <tr style="background:#f1f5f9; font-weight:700; text-align:center;">
                  <td style="padding:3px; border:1px solid #cbd5e1;">SISA</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">-</td><td style="padding:3px; border:1px solid #cbd5e1;">-</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">-</td><td style="padding:3px; border:1px solid #cbd5e1;">-</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">-</td><td style="padding:3px; border:1px solid #cbd5e1;">-</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">-</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">${qf(d.stokAwalBulan)}</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">${qf(d.stokAwalBulan)}</td>
                  <td style="padding:3px; border:1px solid #cbd5e1;">0</td>
                </tr>
                ${rowsStockPrint}
              </tbody>
              <tfoot>
                <tr style="background:#f1f5f9; font-weight:800; text-align:center;">
                  <td style="padding:4px 3px; border:1px solid #055178; color:#055178;">TOTAL</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.mtdTir)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.mtdMasuk)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.mtdKeluar)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.mtdMasuk)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.mtdKeluar)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178; color:${d.mtdRusak>0?'#991b1b':'inherit'};">${qf(d.mtdRusak)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.mtdBonus)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178;">${qf(d.lastStockRow.hitungan)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178; color:#055178;">${qf(d.lastStockRow.real)}</td>
                  <td style="padding:4px 3px; border:1px solid #055178; color:${d.mtdSelisih<0?'#991b1b':(d.mtdSelisih>0?'#0f172a':'inherit')};">${qf(d.mtdSelisih)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- 4. Ringkasan Keuangan, Total Piutang & Kasbon -->
          <div style="page-break-inside:avoid;">
            <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:6px; letter-spacing:0.2px;">4. POSISI SALDO, TOTAL PIUTANG &amp; KEWAJIBAN (s.d. ${esc(fmtDate(d.tgl))})</div>
            <div style="display:flex; gap:10px; align-items:stretch; margin-bottom:9px;">
              <!-- Card Kiri: Posisi Saldo & Aset Lancar -->
              <div style="flex:1; border:1px solid #cbd5e1; border-radius:6px; overflow:hidden; background:#ffffff; font-size:8.6px; display:flex; flex-direction:column;">
                <div style="background:#f1f5f9; border-bottom:1.5px solid #055178; padding:5px 9px; text-align:center; font-weight:800; color:#055178; font-size:8.4px; letter-spacing:0.03em;">POSISI SALDO &amp; ASET LANCAR</div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569;">Saldo Akhir Cash (Laci)</span>
                  <span style="font-weight:700; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.saldoCashSD)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569;">Saldo Akhir Bank (BNI)</span>
                  <span style="font-weight:700; color:#055178; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.saldoBankSD)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:5.5px 9px; background:#f1f5f9; border-bottom:1px solid #94a3b8;">
                  <span style="font-weight:800; color:#033d5c;">Total Kas Gabungan</span>
                  <span style="font-weight:800; color:#055178; font-size:9.6px; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.saldoGabunganSD)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569;">Stok Real Ice Storage</span>
                  <span style="font-weight:700; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${qf(d.lastStockRow.real)} balok</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px;">
                  <span style="color:#475569;">Selisih Stok Bulan Ini</span>
                  <span style="font-weight:700; color:${d.mtdSelisih<0?'#991b1b':'#0f172a'}; font-variant-numeric:tabular-nums; white-space:nowrap;">${qf(d.mtdSelisih)} balok</span>
                </div>
              </div>
              <!-- Card Kanan: Piutang, Potong Nota & Kasbon -->
              <div style="flex:1; border:1px solid #cbd5e1; border-radius:6px; overflow:hidden; background:#ffffff; font-size:8.6px; display:flex; flex-direction:column;">
                <div style="background:#f1f5f9; border-bottom:1.5px solid #055178; padding:5px 9px; text-align:center; font-weight:800; color:#055178; font-size:8.4px; letter-spacing:0.03em;">PIUTANG, POTONG NOTA &amp; KASBON</div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569;">Total Sisa Piutang (${d.totalPiutangNota} nota)</span>
                  <span style="font-weight:800; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.totalPiutangAll)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569;">Potong Nota Bulan ${esc(d.monthLabelUpper)}</span>
                  <span style="font-weight:700; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.mtdPotong)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; border-bottom:1px solid #f1f5f9;">
                  <span style="color:#475569;">Total Kasbon Belum Lunas (${d.unpaidKasbonList.length})</span>
                  <span style="font-weight:700; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.totalKasbonAll)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px; background:#f8fafc; border-bottom:1px solid #f1f5f9;">
                  <span style="font-weight:700; color:#0f172a;">Total Omzet Bulan Ini</span>
                  <span style="font-weight:800; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${rp(d.mtdTotal)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:baseline; padding:4.5px 9px;">
                  <span style="color:#475569;">Volume Terjual (${d.mtdCount} nota)</span>
                  <span style="font-weight:700; color:#0f172a; font-variant-numeric:tabular-nums; white-space:nowrap;">${qf(d.mtdQty)} balok</span>
                </div>
              </div>
            </div>

            <div style="display:flex; gap:10px; align-items:flex-start;">
              <div style="flex:1; min-width:0;">
                <div style="font-size:8.4px; font-weight:700; color:#055178; margin-bottom:3px; letter-spacing:0.02em;">REKAP SISA PIUTANG PER PEMBELI</div>
                <table class="sec4-mini-tbl" style="width:100%; border-collapse:collapse; font-size:7.6px; table-layout:fixed; border:1px solid #cbd5e1; border-radius:5px;">
                  <colgroup>
                    <col style="width:36%;" />
                    <col style="width:14%;" />
                    <col style="width:17%;" />
                    <col style="width:33%;" />
                  </colgroup>
                  <thead><tr style="background:#055178; color:#ffffff;">
                    <th style="padding:3.5px 6px; text-align:left; border-bottom:1px solid #043e5d;">Pembeli</th>
                    <th style="padding:3.5px 4px; text-align:center; border-bottom:1px solid #043e5d;">Nota</th>
                    <th style="padding:3.5px 4px; text-align:center; border-bottom:1px solid #043e5d;">Balok</th>
                    <th style="padding:3.5px 6px; text-align:right; border-bottom:1px solid #043e5d;">Sisa Piutang</th>
                  </tr></thead>
                  <tbody>${rowsPiutangPrint}</tbody>
                  <tfoot><tr style="background:#f1f5f9; color:#0f172a; font-weight:800;">
                    <td style="padding:4px 6px; border-top:1.5px solid #055178;">TOTAL</td>
                    <td style="padding:4px 4px; text-align:center; border-top:1.5px solid #055178;">${d.totalPiutangNota}</td>
                    <td style="padding:4px 4px; text-align:center; border-top:1.5px solid #055178;">${qf(d.piutangByBuyer.reduce((a, b) => a + Number(b.qty || 0), 0))}</td>
                    <td style="padding:4px 6px; text-align:right; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.totalPiutangAll)}</td>
                  </tr></tfoot>
                </table>
              </div>
              <div style="flex:1; min-width:0;">
                <div style="font-size:8.4px; font-weight:700; color:#055178; margin-bottom:3px; letter-spacing:0.02em;">KASBON KARYAWAN BELUM LUNAS</div>
                <table class="sec4-mini-tbl" style="width:100%; border-collapse:collapse; font-size:7.6px; table-layout:fixed; border:1px solid #cbd5e1; border-radius:5px;">
                  <colgroup>
                    <col style="width:30%;" />
                    <col style="width:21%;" />
                    <col style="width:18%;" />
                    <col style="width:31%;" />
                  </colgroup>
                  <thead><tr style="background:#055178; color:#ffffff;">
                    <th style="padding:3.5px 6px; text-align:left; border-bottom:1px solid #043e5d;">Nama</th>
                    <th style="padding:3.5px 4px; text-align:center; border-bottom:1px solid #043e5d;">Tgl</th>
                    <th style="padding:3.5px 4px; text-align:center; border-bottom:1px solid #043e5d;">Ket</th>
                    <th style="padding:3.5px 6px; text-align:right; border-bottom:1px solid #043e5d;">Nominal</th>
                  </tr></thead>
                  <tbody>${rowsKasbonPrint}</tbody>
                  <tfoot><tr style="background:#f1f5f9; color:#0f172a; font-weight:800;">
                    <td colspan="3" style="padding:4px 6px; border-top:1.5px solid #055178;">TOTAL (${d.unpaidKasbonList.length} kasbon)</td>
                    <td style="padding:4px 6px; text-align:right; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.totalKasbonAll)}</td>
                  </tr></tfoot>
                </table>
              </div>
            </div>
            ${sigRow('Dilaporkan Oleh', 'Admin Pabrik / Kasir', 'Diterima / Mengetahui', 'Pimpinan Marindo Citra Bahari')}
          </div>
        `);
      });
    }

    document.getElementById('btn-daily-report').addEventListener('click', () => { setActiveReportTab('btn-daily-report'); openDailyReportModal(); });

    function formatMonthLabel(ym) {
      const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
      const [y, m] = String(ym || '2026-12').split('-');
      const idx = parseInt(m, 10) - 1;
      return `${months[idx] || m} ${y || ''}`.trim();
    }

    function buildMonthlyReportData(ym) {
      const monthSales = state.sales.filter(s => s.status !== 'void' && String(s.tanggal || '').startsWith(ym));
      const saleQty = monthSales.reduce((a, s) => a + Number(s.qty || 0), 0);
      const saleTotal = monthSales.reduce((a, s) => a + Number(s.totalTagihan || 0), 0);
      const saleCash = monthSales.reduce((a, s) => a + Number(s.bayarCash || 0), 0);
      const saleTf = monthSales.reduce((a, s) => a + Number(s.bayarTf || 0), 0);
      const salePotong = monthSales.reduce((a, s) => a + Number(s.potongNota || 0), 0);
      const salePiutang = monthSales.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);

      const buyerMap = {};
      monthSales.forEach(s => {
        if (!buyerMap[s.customerNama]) buyerMap[s.customerNama] = { nama: s.customerNama, count: 0, qty: 0, total: 0, cash: 0, tf: 0, potong: 0, piutang: 0 };
        const b = buyerMap[s.customerNama];
        b.count += 1;
        b.qty += Number(s.qty || 0);
        b.total += Number(s.totalTagihan || 0);
        b.cash += Number(s.bayarCash || 0);
        b.tf += Number(s.bayarTf || 0);
        b.potong += Number(s.potongNota || 0);
        b.piutang += Number(s.sisaPiutang || 0);
      });
      const byBuyer = Object.values(buyerMap).sort((a, b) => b.total - a.total);

      const allStock = computeDailyStockRows();
      const monthStock = allStock.filter(r => String(r.tanggal || '').startsWith(ym));
      const tir = monthStock.reduce((a, r) => a + r.tir, 0);
      const masuk = monthStock.reduce((a, r) => a + r.masuk, 0);
      const keluar = monthStock.reduce((a, r) => a + r.keluar, 0);
      const rusak = monthStock.reduce((a, r) => a + r.rusak, 0);
      const bonus = monthStock.reduce((a, r) => a + r.bonus, 0);
      const selisih = monthStock.reduce((a, r) => a + r.selisih, 0);
      const prevMonthStock = allStock.filter(r => String(r.tanggal || '') < (ym + '-01')).slice(-1)[0];
      const stokAwalBulan = monthStock.length ? monthStock[0].stokKemarin : (prevMonthStock ? prevMonthStock.real : Number(state.stokAwal || 0));
      const totalTersediaBulan = Math.round((stokAwalBulan + masuk) * 10) / 10;
      const lastStock = monthStock.length ? monthStock[monthStock.length - 1] : { hitungan: stokAwalBulan, real: stokAwalBulan };

      const monthCashAll = state.cashbook.filter(k => String(k.tanggal || '').startsWith(ym)).sort((a, b) => String(a.tanggal || '').localeCompare(String(b.tanggal || '')) || String(a.id || '').localeCompare(String(b.id || '')));
      const monthCash = monthCashAll.filter(k => k.akun === 'cash');
      const cashIn = monthCash.reduce((a, k) => a + (k.tipe === 'masuk' || k.tipe === 'pindah_masuk' ? Number(k.nominal || 0) : 0), 0);
      const cashOut = monthCash.reduce((a, k) => a + (k.tipe === 'keluar' || k.tipe === 'pindah_keluar' ? Number(k.nominal || 0) : 0), 0);
      const allCashIn = monthCashAll.reduce((a, k) => a + (k.tipe === 'masuk' || k.tipe === 'pindah_masuk' ? Number(k.nominal || 0) : 0), 0);
      const allCashOut = monthCashAll.reduce((a, k) => a + (k.tipe === 'keluar' || k.tipe === 'pindah_keluar' ? Number(k.nominal || 0) : 0), 0);
      const bal = computeCashBalances();
      const totalKasbon = state.kasbon.filter(k => k.status !== 'Lunas').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const totalPiutangAll = state.sales.filter(s => s.status !== 'void' && s.sisaPiutang > 0).reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);

      return {
        ym, label: formatMonthLabel(ym), countDays: monthStock.length, countNota: monthSales.length,
        saleQty, saleTotal, saleCash, saleTf, salePotong, salePiutang, byBuyer,
        stokAwalBulan, totalTersediaBulan, tir, masuk, keluar, rusak, bonus, selisih, lastStock,
        monthCashAll, allCashIn, allCashOut, cashIn, cashOut, bal, totalKasbon, totalPiutangAll
      };
    }

    function openMonthlyReportModal(selectedYm) {
      const ym = selectedYm || todayISO().slice(0, 7);
      const d = buildMonthlyReportData(ym);
      const isMandor = state.role === 'mandor';

      const buyerRows = d.byBuyer.length
        ? d.byBuyer.map((b, i) => `<tr class="${i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'} border-b border-slate-100">
            <td class="py-1.5 px-2 font-semibold text-slate-900 whitespace-nowrap">${esc(b.nama)}</td>
            <td class="py-1.5 px-1.5 text-center num">${b.count}</td>
            <td class="py-1.5 px-1.5 text-center num">${qf(b.qty)}</td>
            <td class="py-1.5 px-2 text-right num font-bold whitespace-nowrap">${rp(b.total)}</td>
            <td class="py-1.5 px-2 text-right num whitespace-nowrap text-[#991b1b]">${b.piutang ? rp(b.piutang) : '-'}</td>
          </tr>`).join('')
        : `<tr><td colspan="5" class="py-6 text-center text-slate-400">Belum ada transaksi pada bulan ${esc(d.label)}.</td></tr>`;

      renderFullReportInMain('lap_bulanan', 'btn-monthly-report', 'Laporan Bulanan', `
        <div class="space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div class="flex items-center gap-2">
              <label class="font-semibold text-slate-700">Pilih Bulan:</label>
              <input type="month" id="monthly-report-ym" value="${esc(d.ym)}" class="border border-slate-300 bg-white rounded-lg px-2.5 py-1 text-xs font-semibold text-[#055178]" />
            </div>
            <span class="text-[11px] text-slate-500">${d.countDays} hari produksi • ${d.countNota} nota aktif</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div class="p-3 rounded-xl bg-white border border-slate-200">
              <div class="text-[10.5px] text-slate-500">Total Omzet</div>
              <div class="text-sm font-extrabold text-[#055178] num mt-0.5">${rp(d.saleTotal)}</div>
              <div class="text-[10px] text-slate-500">${qf(d.saleQty)} balok</div>
            </div>
            <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div class="text-[10.5px] text-emerald-700">Cash + TF BNI</div>
              <div class="text-sm font-extrabold text-emerald-800 num mt-0.5">${rp(d.saleCash + d.saleTf)}</div>
              <div class="text-[10px] text-slate-600">${rp(d.saleCash)} / ${rp(d.saleTf)}</div>
            </div>
            <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
              <div class="text-[10.5px] text-amber-800">Potong Nota</div>
              <div class="text-sm font-extrabold text-amber-800 num mt-0.5">${rp(d.salePotong)}</div>
              <div class="text-[10px] text-amber-700">Nota ikan</div>
            </div>
            <div class="p-3 rounded-xl bg-red-50/60 border border-red-200">
              <div class="text-[10.5px] text-[#991b1b]">Piutang Bulan Ini</div>
              <div class="text-sm font-extrabold text-[#991b1b] num mt-0.5">${rp(d.salePiutang)}</div>
              <div class="text-[10px] text-[#991b1b]">Total: ${rp(d.totalPiutangAll)}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center bg-sky-50/40 border border-sky-100 rounded-xl p-2.5">
            <div class="bg-white border border-slate-100 rounded-lg p-2"><div class="text-[10px] text-slate-500">Stok Awal Bulan</div><div class="font-bold text-slate-900 num">${qf(d.stokAwalBulan)} balok</div></div>
            <div class="bg-white border border-slate-100 rounded-lg p-2"><div class="text-[10px] text-slate-500">Pembongkaran</div><div class="font-bold text-slate-900 num">${qf(d.tir)} TIR <span class="text-[10px] font-normal text-slate-500">(${qf(d.masuk)})</span></div></div>
            <div class="bg-sky-50 border border-sky-200 rounded-lg p-2"><div class="text-[10px] text-[#055178] font-semibold">Total Tersedia</div><div class="font-extrabold text-[#055178] num">${qf(d.totalTersediaBulan)} balok</div><div class="text-[9.5px] text-slate-500">Awal + Masuk</div></div>
            <div class="bg-white border border-slate-100 rounded-lg p-2"><div class="text-[10px] text-slate-500">Keluar (Jual)</div><div class="font-bold text-slate-900 num">${qf(d.keluar)} balok</div></div>
            <div class="bg-white border border-slate-100 rounded-lg p-2"><div class="text-[10px] text-slate-500">Rusak / Bonus</div><div class="font-bold text-slate-900 num">${qf(d.rusak)} / ${qf(d.bonus)}</div></div>
            <div class="bg-sky-50/70 border border-sky-200 rounded-lg p-2"><div class="text-[10px] text-[#055178]">Stok Real Akhir</div><div class="font-extrabold text-[#055178] num">${qf(d.lastStock.real)} <span class="text-[10px] font-normal ${d.selisih<0?'text-[#991b1b]':'text-emerald-700'}">(${qf(d.selisih)})</span></div></div>
          </div>

          ${!isMandor ? `
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between items-center"><span class="text-slate-500">Cash (Laci)</span><strong class="num text-emerald-700">${rp(d.bal.cash)}</strong></div>
            <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between items-center"><span class="text-slate-500">ATM / BNI</span><strong class="num text-[#055178]">${rp(d.bal.totalBank)}</strong></div>
            <div class="p-2.5 rounded-xl bg-[#055178] text-white flex justify-between items-center"><span class="text-sky-100">Kas Gabungan</span><strong class="num">${rp(d.bal.total)}</strong></div>
          </div>` : ''}

          <div class="border border-slate-200 rounded-xl overflow-hidden">
            <div class="bg-slate-50 px-3 py-2 border-b border-slate-200 font-bold text-slate-800">Rekap Penjualan per Pembeli (${d.byBuyer.length} pembeli)</div>
            <div class="max-h-56 overflow-y-auto">
              <table class="w-full text-[11px] border-collapse">
                <thead class="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th class="py-2 px-2 text-center">Pembeli</th>
                    <th class="py-2 px-1.5 text-center">Nota</th>
                    <th class="py-2 px-1.5 text-center">QTY</th>
                    <th class="py-2 px-2 text-center">Total</th>
                    <th class="py-2 px-2 text-center">Piutang</th>
                  </tr>
                </thead>
                <tbody>${buyerRows}</tbody>
              </table>
            </div>
          </div>

          ${!isMandor ? `
          <div class="border border-slate-200 rounded-xl overflow-hidden">
            <div class="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center justify-between gap-2">
              <span class="font-bold text-slate-800">Rincian Arus Kas Bulan ${esc(d.label)} (${d.monthCashAll.length} transaksi)</span>
              <span class="text-[10.5px] font-semibold text-slate-500 num">Masuk: <span class="text-emerald-700">${rp(d.allCashIn)}</span> • Keluar: <span class="text-[#991b1b]">${rp(d.allCashOut)}</span></span>
            </div>
            <div class="max-h-72 overflow-y-auto overflow-x-auto">
              <table class="w-full text-[11px] border-collapse">
                <thead class="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Tanggal</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Akun</th>
                    <th class="py-2 px-2 text-center">Deskripsi</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Kategori</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Debet (Masuk)</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Kredit (Keluar)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${d.monthCashAll.length === 0 ? `<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada transaksi arus kas pada bulan ${esc(d.label)}.</td></tr>` : d.monthCashAll.map((k, i) => {
                    const isIn = k.tipe === 'masuk' || k.tipe === 'pindah_masuk';
                    return `<tr class="${i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white'}">
                      <td class="py-1.5 px-2 text-center whitespace-nowrap text-slate-600">${esc(fmtDate(k.tanggal))}</td>
                      <td class="py-1.5 px-2 text-center whitespace-nowrap"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${k.akun==='bank'?'bg-sky-50 text-[#055178] border border-sky-200':'bg-emerald-50 text-emerald-700 border border-emerald-200'}">${k.akun==='bank'?'BNI':'CASH'}</span></td>
                      <td class="py-1.5 px-2 text-left font-medium text-slate-900 uppercase">${esc(k.keterangan)}</td>
                      <td class="py-1.5 px-2 text-center text-slate-500 whitespace-nowrap uppercase">${esc(k.kategori)}</td>
                      <td class="py-1.5 px-2 text-right font-semibold text-emerald-700 whitespace-nowrap">${isIn ? rp(k.nominal) : '-'}</td>
                      <td class="py-1.5 px-2 text-right font-semibold text-[#991b1b] whitespace-nowrap">${!isIn ? rp(k.nominal) : '-'}</td>
                    </tr>`;
                  }).join('')}
                </tbody>
                ${d.monthCashAll.length > 0 ? `
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 font-extrabold text-slate-900 num">
                    <td colspan="4" class="py-2 px-2 text-left">TOTAL ARUS KAS ${esc(d.label.toUpperCase())}</td>
                    <td class="py-2 px-2 text-right text-emerald-700 whitespace-nowrap">${rp(d.allCashIn)}</td>
                    <td class="py-2 px-2 text-right text-[#991b1b] whitespace-nowrap">${rp(d.allCashOut)}</td>
                  </tr>
                </tfoot>` : ''}
              </table>
            </div>
          </div>` : ''}
        </div>
      `, d.label);

      document.getElementById('monthly-report-ym').addEventListener('change', (e) => {
        if (e.target.value) openMonthlyReportModal(e.target.value);
      });

      document.getElementById('btn-report-top-print')?.addEventListener('click', () => {
        const rowsPrint = d.byBuyer.length
          ? d.byBuyer.map((b, i) => `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
              <td style="padding:4.5px 6px; text-align:left; border:1px solid #e2e8f0; font-weight:600;">${esc(b.nama)}</td>
              <td style="padding:4.5px 4px; text-align:center; border:1px solid #e2e8f0;">${b.count}</td>
              <td style="padding:4.5px 4px; text-align:center; border:1px solid #e2e8f0;">${qf(b.qty)}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${rp(b.total)}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${b.cash?rp(b.cash):'-'}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${b.tf?rp(b.tf):'-'}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${b.potong?rp(b.potong):'-'}</td>
              <td style="padding:4.5px 4px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:#991b1b;">${b.piutang?rp(b.piutang):'-'}</td>
            </tr>`).join('')
          : `<tr><td colspan="8" style="padding:8px; text-align:center; border:1px solid #e2e8f0;">Belum ada transaksi penjualan pada bulan ini.</td></tr>`;

        openPrint(`
          ${letterhead('LAPORAN BULANAN', `PERIODE: ${d.label.toUpperCase()} • ${d.countDays} Hari • ${d.countNota} Nota`)}
          <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:4px;">1. RINGKASAN PRODUKSI &amp; STOK BULANAN</div>
          <table style="width:100%; border-collapse:collapse; font-size:8.8px; font-variant-numeric:tabular-nums; margin-bottom:12px;">
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Stok Awal</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Total TIR</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Masuk (×13)</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d; background:#0b6594;">Total Tersedia</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Keluar (Jual)</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Rusak</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Bonus</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Stok Akhir Real</th>
                <th style="padding:5px 4px; text-align:center; border:1px solid #043e5d;">Total Selisih</th>
              </tr>
            </thead>
            <tbody>
              <tr style="text-align:center; background:#ffffff;">
                <td style="padding:6px 4px; border:1px solid #cbd5e1; font-weight:600; color:#0f172a;">${qf(d.stokAwalBulan)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.tir)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.masuk)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; background:#f1f5f9; font-weight:800; color:#055178;">${qf(d.totalTersediaBulan)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.keluar)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; color:${d.rusak>0?'#991b1b':'#0f172a'};">${qf(d.rusak)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.bonus)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; font-weight:700; color:#055178;">${qf(d.lastStock.real)}</td>
                <td style="padding:6px 4px; border:1px solid #cbd5e1; font-weight:700; color:${d.selisih<0?'#991b1b':'#0f172a'};">${qf(d.selisih)}</td>
              </tr>
            </tbody>
          </table>

          <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:4px;">2. REKAP PENJUALAN PER PEMBELI (${qf(d.saleQty)} BALOK — ${rp(d.saleTotal)})</div>
          <table style="width:100%; border-collapse:collapse; font-size:8.6px; font-variant-numeric:tabular-nums; margin-bottom:12px;">
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:4.5px 6px; text-align:center; border:1px solid #043e5d;">Pembeli</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">Nota</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">QTY</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">Total</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">Cash</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">TF BNI</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">Potong Nota</th>
                <th style="padding:4.5px 4px; text-align:center; border:1px solid #043e5d;">Piutang</th>
              </tr>
            </thead>
            <tbody>${rowsPrint}</tbody>
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:800; color:#0f172a;">
                <td style="padding:5px 6px; text-align:left; border:1px solid #cbd5e1; border-top:1.5px solid #055178; color:#055178;">TOTAL</td>
                <td style="padding:5px 4px; text-align:center; border:1px solid #cbd5e1; border-top:1.5px solid #055178;">${d.countNota}</td>
                <td style="padding:5px 4px; text-align:center; border:1px solid #cbd5e1; border-top:1.5px solid #055178;">${qf(d.saleQty)}</td>
                <td style="padding:5px 4px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.saleTotal)}</td>
                <td style="padding:5px 4px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.saleCash)}</td>
                <td style="padding:5px 4px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.saleTf)}</td>
                <td style="padding:5px 4px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.salePotong)}</td>
                <td style="padding:5px 4px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#991b1b;">${rp(d.salePiutang)}</td>
              </tr>
            </tfoot>
          </table>

          <div style="font-size:10.5px; font-weight:700; color:#055178; margin-bottom:4px;">3. RINGKASAN ARUS KAS &amp; POSISI SALDO</div>
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; font-size:8.8px; font-variant-numeric:tabular-nums;">
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Cash Masuk (${esc(d.label)})</div><div style="font-weight:700; color:#0f172a; font-size:10.5px; margin-top:2px; white-space:nowrap;">${rp(d.cashIn)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Cash Keluar / Setor</div><div style="font-weight:700; color:#991b1b; font-size:10.5px; margin-top:2px; white-space:nowrap;">${rp(d.cashOut)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Saldo Akhir Cash</div><div style="font-weight:700; color:#0f172a; font-size:10.5px; margin-top:2px; white-space:nowrap;">${rp(d.bal.cash)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Saldo ATM / BNI</div><div style="font-weight:700; color:#055178; font-size:10.5px; margin-top:2px; white-space:nowrap;">${rp(d.bal.totalBank)}</div></div>
            <div style="border:1.5px solid #055178; background:#f1f5f9; padding:6px 8px; border-radius:5px;"><div style="color:#055178; font-size:8px; font-weight:700;">Total Kas Gabungan</div><div style="font-weight:800; color:#055178; font-size:10.8px; margin-top:2px; white-space:nowrap;">${rp(d.bal.total)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Sisa Piutang Berjalan</div><div style="font-weight:700; color:#991b1b; font-size:10.5px; margin-top:2px; white-space:nowrap;">${rp(d.totalPiutangAll)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Kasbon Belum Lunas</div><div style="font-weight:700; color:#0f172a; font-size:10.5px; margin-top:2px; white-space:nowrap;">${rp(d.totalKasbon)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:6px 8px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:8px;">Stok Real Ice Storage</div><div style="font-weight:700; color:#055178; font-size:10.5px; margin-top:2px; white-space:nowrap;">${qf(d.lastStock.real)} balok</div></div>
          </div>

          <div class="mcb-page-break"></div>
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #055178; padding-bottom:3px; margin-bottom:8px; font-size:8px; color:#475569;">
            <span style="font-weight:800; color:#055178; letter-spacing:0.3px;">MARINDO ICEFLOW • LAPORAN BULANAN ${esc(d.label.toUpperCase())}</span>
            <span style="font-weight:600;">LEMBAR 2 • RINCIAN ARUS KAS</span>
          </div>

          <div style="font-size:10.5px; font-weight:700; color:#055178; margin:0 0 4px;">4. RINCIAN ARUS KAS BULAN ${esc(d.label.toUpperCase())} (${d.monthCashAll.length} TRANSAKSI)</div>
          <table style="width:100%; table-layout:fixed; border-collapse:collapse; font-size:7.8px; font-variant-numeric:tabular-nums; margin-bottom:10px;">
            <colgroup>
              <col style="width:11%;" />
              <col style="width:8%;" />
              <col style="width:37%;" />
              <col style="width:16%;" />
              <col style="width:14%;" />
              <col style="width:14%;" />
            </colgroup>
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:4px 3px; text-align:center; border:1px solid #043e5d;">Tanggal</th>
                <th style="padding:4px 3px; text-align:center; border:1px solid #043e5d;">Akun</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Deskripsi</th>
                <th style="padding:4px 3px; text-align:center; border:1px solid #043e5d;">Kategori</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Debet (Masuk)</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Kredit (Keluar)</th>
              </tr>
            </thead>
            <tbody>
              ${d.monthCashAll.length === 0 ? `<tr><td colspan="6" style="padding:6px; text-align:center; border:1px solid #e2e8f0;">Tidak ada transaksi arus kas pada bulan ini.</td></tr>` : d.monthCashAll.map((k, i) => {
                const isIn = k.tipe === 'masuk' || k.tipe === 'pindah_masuk';
                return `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
                  <td style="padding:3px 3px; text-align:center; border:1px solid #e2e8f0; white-space:nowrap;">${esc(fmtDate(k.tanggal))}</td>
                  <td style="padding:3px 3px; text-align:center; border:1px solid #e2e8f0; font-weight:700; text-transform:uppercase; color:${k.akun==='bank'?'#055178':'#334155'};">${k.akun==='bank'?'BNI':'CASH'}</td>
                  <td style="padding:3px 5px; text-align:left; border:1px solid #e2e8f0; text-transform:uppercase;">${esc(k.keterangan)}</td>
                  <td style="padding:3px 3px; text-align:center; border:1px solid #e2e8f0; text-transform:uppercase; color:#475569;">${esc(k.kategori)}</td>
                  <td style="padding:3px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:#0f172a;">${isIn ? rp(k.nominal) : '-'}</td>
                  <td style="padding:3px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${!isIn?'#991b1b':'#94a3b8'};">${!isIn ? rp(k.nominal) : '-'}</td>
                </tr>`;
              }).join('')}
            </tbody>
            ${d.monthCashAll.length > 0 ? `
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:800; color:#0f172a;">
                <td colspan="4" style="padding:4.5px 5px; text-align:left; border:1px solid #cbd5e1; border-top:1.5px solid #055178; color:#055178;">TOTAL ARUS KAS ${esc(d.label.toUpperCase())}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#055178;">${rp(d.allCashIn)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#991b1b;">${rp(d.allCashOut)}</td>
              </tr>
            </tfoot>` : ''}
          </table>
          ${sigRow('Dilaporkan Oleh', 'Admin Pabrik / Kasir', 'Diterima / Mengetahui', 'Pimpinan Marindo Citra Bahari')}
        `);
      });
    }

    document.getElementById('btn-monthly-report').addEventListener('click', () => { setActiveReportTab('btn-monthly-report'); openMonthlyReportModal(); });

    function buildAnnualReportData(yearStr) {
      const yr = String(yearStr || getLatestActiveDate().slice(0, 4));
      const monthNames = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
      const yearSales = state.sales.filter(s => s.status !== 'void' && String(s.tanggal || '').startsWith(yr + '-'));

      const months = monthNames.map((name, i) => {
        const mm = String(i + 1).padStart(2, '0');
        const ym = `${yr}-${mm}`;
        const ms = yearSales.filter(s => String(s.tanggal || '').startsWith(ym));
        return {
          ym, name,
          count: ms.length,
          qty: ms.reduce((a, s) => a + Number(s.qty || 0), 0),
          total: ms.reduce((a, s) => a + Number(s.totalTagihan || 0), 0),
          cash: ms.reduce((a, s) => a + Number(s.bayarCash || 0), 0),
          tf: ms.reduce((a, s) => a + Number(s.bayarTf || 0), 0),
          potong: ms.reduce((a, s) => a + Number(s.potongNota || 0), 0),
          piutang: ms.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0)
        };
      });

      const countNota = yearSales.length;
      const saleQty = yearSales.reduce((a, s) => a + Number(s.qty || 0), 0);
      const saleTotal = yearSales.reduce((a, s) => a + Number(s.totalTagihan || 0), 0);
      const saleCash = yearSales.reduce((a, s) => a + Number(s.bayarCash || 0), 0);
      const saleTf = yearSales.reduce((a, s) => a + Number(s.bayarTf || 0), 0);
      const salePotong = yearSales.reduce((a, s) => a + Number(s.potongNota || 0), 0);
      const salePiutang = yearSales.reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);
      const activeMonths = months.filter(m => m.count > 0).length;

      const yearStock = computeDailyStockRows().filter(r => String(r.tanggal || '').startsWith(yr + '-'));
      const tir = yearStock.reduce((a, r) => a + r.tir, 0);
      const masuk = yearStock.reduce((a, r) => a + r.masuk, 0);
      const keluar = yearStock.reduce((a, r) => a + r.keluar, 0);
      const rusak = yearStock.reduce((a, r) => a + r.rusak, 0);
      const bonus = yearStock.reduce((a, r) => a + r.bonus, 0);
      const selisih = yearStock.reduce((a, r) => a + r.selisih, 0);
      const lastStock = yearStock.length ? yearStock[yearStock.length - 1] : { real: Number(state.stokAwal || 0) };

      const yearCashAll = state.cashbook.filter(k => String(k.tanggal || '').startsWith(yr + '-'));
      const yearCash = yearCashAll.filter(k => k.akun === 'cash');
      const cashIn = yearCash.reduce((a, k) => a + (k.tipe === 'masuk' || k.tipe === 'pindah_masuk' ? Number(k.nominal || 0) : 0), 0);
      const cashOut = yearCash.reduce((a, k) => a + (k.tipe === 'keluar' || k.tipe === 'pindah_keluar' ? Number(k.nominal || 0) : 0), 0);
      const cashMonths = monthNames.map((name, i) => {
        const mm = String(i + 1).padStart(2, '0');
        const ym = `${yr}-${mm}`;
        const mc = yearCashAll.filter(k => String(k.tanggal || '').startsWith(ym));
        const cIn = mc.filter(k => k.akun === 'cash' && (k.tipe === 'masuk' || k.tipe === 'pindah_masuk')).reduce((a, k) => a + Number(k.nominal || 0), 0);
        const cOut = mc.filter(k => k.akun === 'cash' && (k.tipe === 'keluar' || k.tipe === 'pindah_keluar')).reduce((a, k) => a + Number(k.nominal || 0), 0);
        const bIn = mc.filter(k => k.akun === 'bank' && (k.tipe === 'masuk' || k.tipe === 'pindah_masuk')).reduce((a, k) => a + Number(k.nominal || 0), 0);
        const bOut = mc.filter(k => k.akun === 'bank' && (k.tipe === 'keluar' || k.tipe === 'pindah_keluar')).reduce((a, k) => a + Number(k.nominal || 0), 0);
        return { ym, name, count: mc.length, cIn, cOut, netCash: cIn - cOut, bIn, bOut };
      });
      const bankInTotal = cashMonths.reduce((a, m) => a + m.bIn, 0);
      const bankOutTotal = cashMonths.reduce((a, m) => a + m.bOut, 0);

      const bal = computeCashBalances();
      const totalKasbon = state.kasbon.filter(k => k.status !== 'Lunas').reduce((a, k) => a + Number(k.nominal || 0), 0);
      const totalPiutangAll = state.sales.filter(s => s.status !== 'void' && s.sisaPiutang > 0).reduce((a, s) => a + Number(s.sisaPiutang || 0), 0);

      return {
        yr, months, activeMonths, countDays: yearStock.length, countNota,
        saleQty, saleTotal, saleCash, saleTf, salePotong, salePiutang,
        tir, masuk, keluar, rusak, bonus, selisih, lastStock,
        cashMonths, bankInTotal, bankOutTotal, cashIn, cashOut, bal, totalKasbon, totalPiutangAll
      };
    }

    function openAnnualReportModal(selectedYear) {
      const yr = String(selectedYear || todayISO().slice(0, 4));
      const d = buildAnnualReportData(yr);
      const isMandor = state.role === 'mandor';

      const mRows = d.months.map((m, i) => `
        <tr class="${m.count > 0 ? (i % 2 === 1 ? 'bg-slate-50/50' : 'bg-white') : 'bg-white text-slate-300'} border-b border-slate-100">
          <td class="py-1.5 px-2 font-semibold ${m.count > 0 ? 'text-slate-900' : 'text-slate-400'}">${m.name}</td>
          <td class="py-1.5 px-1.5 text-center num">${m.count || '-'}</td>
          <td class="py-1.5 px-1.5 text-center num">${m.qty ? qf(m.qty) : '-'}</td>
          <td class="py-1.5 px-2 text-right num font-bold whitespace-nowrap">${m.total ? rp(m.total) : '-'}</td>
          <td class="py-1.5 px-2 text-right num whitespace-nowrap ${m.piutang ? 'text-[#991b1b]' : ''}">${m.piutang ? rp(m.piutang) : '-'}</td>
        </tr>`).join('');

      renderFullReportInMain('lap_tahunan', 'btn-annual-report', 'Laporan Tahunan', `
        <div class="space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div class="flex items-center gap-2">
              <label class="font-semibold text-slate-700">Tahun:</label>
              <input type="number" id="annual-report-yr" value="${esc(d.yr)}" min="2020" max="2099" class="w-24 border border-slate-300 bg-white rounded-lg px-2.5 py-1 text-xs font-bold text-center text-[#055178]" />
            </div>
            <span class="text-[11px] text-slate-500">${d.activeMonths} bulan aktif • ${d.countDays} hari produksi • ${d.countNota} nota</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div class="p-3 rounded-xl bg-white border border-slate-200">
              <div class="text-[10.5px] text-slate-500">Omzet ${esc(d.yr)}</div>
              <div class="text-sm font-extrabold text-[#055178] num mt-0.5">${rp(d.saleTotal)}</div>
              <div class="text-[10px] text-slate-500">${qf(d.saleQty)} balok</div>
            </div>
            <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div class="text-[10.5px] text-emerald-700">Cash + TF BNI</div>
              <div class="text-sm font-extrabold text-emerald-800 num mt-0.5">${rp(d.saleCash + d.saleTf)}</div>
              <div class="text-[10px] text-slate-600">${rp(d.saleCash)} / ${rp(d.saleTf)}</div>
            </div>
            <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
              <div class="text-[10.5px] text-amber-800">Potong Nota</div>
              <div class="text-sm font-extrabold text-amber-800 num mt-0.5">${rp(d.salePotong)}</div>
              <div class="text-[10px] text-amber-700">Akumulasi tahun</div>
            </div>
            <div class="p-3 rounded-xl bg-red-50/60 border border-red-200">
              <div class="text-[10.5px] text-[#991b1b]">Piutang ${esc(d.yr)}</div>
              <div class="text-sm font-extrabold text-[#991b1b] num mt-0.5">${rp(d.salePiutang)}</div>
              <div class="text-[10px] text-[#991b1b]">Berjalan: ${rp(d.totalPiutangAll)}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center bg-sky-50/50 border border-sky-100 rounded-xl p-2.5">
            <div><div class="text-[10px] text-slate-500">Pembongkaran</div><div class="font-bold text-slate-900 num">${qf(d.tir)} TIR (${qf(d.masuk)})</div></div>
            <div><div class="text-[10px] text-slate-500">Rusak / Bonus</div><div class="font-bold text-slate-900 num">${qf(d.rusak)} / ${qf(d.bonus)}</div></div>
            <div><div class="text-[10px] text-slate-500">Stok Real Akhir</div><div class="font-bold text-[#055178] num">${qf(d.lastStock.real)} balok</div></div>
            <div><div class="text-[10px] text-slate-500">Total Selisih</div><div class="font-bold num ${d.selisih<0?'text-[#991b1b]':'text-emerald-700'}">${qf(d.selisih)} balok</div></div>
          </div>

          ${!isMandor ? `
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between items-center">
              <span class="text-slate-500">Cash (Laci)</span><strong class="num text-emerald-700">${rp(d.bal.cash)}</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex justify-between items-center">
              <span class="text-slate-500">ATM / BNI</span><strong class="num text-[#055178]">${rp(d.bal.totalBank)}</strong>
            </div>
            <div class="p-2.5 rounded-xl bg-[#055178] text-white flex justify-between items-center">
              <span class="text-sky-100">Kas Gabungan</span><strong class="num">${rp(d.bal.total)}</strong>
            </div>
          </div>` : ''}

          <div class="border border-slate-200 rounded-xl overflow-hidden">
            <div class="bg-slate-50 px-3 py-2 border-b border-slate-200 font-bold text-slate-800">Rekap Per Bulan (Januari – Desember ${esc(d.yr)})</div>
            <div class="max-h-60 overflow-y-auto">
              <table class="w-full text-[11px] border-collapse">
                <thead class="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th class="py-2 px-2 text-center">Bulan</th>
                    <th class="py-2 px-1.5 text-center">Nota</th>
                    <th class="py-2 px-1.5 text-center">QTY</th>
                    <th class="py-2 px-2 text-center">Omzet</th>
                    <th class="py-2 px-2 text-center">Piutang</th>
                  </tr>
                </thead>
                <tbody>${mRows}</tbody>
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 font-extrabold text-slate-900 num">
                    <td class="py-2 px-2 text-left">TOTAL</td>
                    <td class="py-2 px-1.5 text-center">${d.countNota}</td>
                    <td class="py-2 px-1.5 text-center">${qf(d.saleQty)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap">${rp(d.saleTotal)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap text-[#991b1b]">${rp(d.salePiutang)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          ${!isMandor ? `
          <div class="border border-slate-200 rounded-xl overflow-hidden">
            <div class="bg-slate-50 px-3 py-2 border-b border-slate-200 font-bold text-slate-800">Rekap Arus Kas Tahun ${esc(d.yr)} (Cash &amp; BNI per Bulan)</div>
            <div class="overflow-x-auto">
              <table class="w-full text-[11px] border-collapse">
                <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th class="py-2 px-2 text-center">Bulan</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Cash Masuk</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Cash Keluar</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Net Cash</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Masuk BNI</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">Keluar BNI</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 num">
                  ${d.cashMonths.map((m, i) => `
                    <tr class="${m.count > 0 ? (i % 2 === 1 ? 'bg-slate-50/40' : 'bg-white') : 'bg-white text-slate-300'}">
                      <td class="py-1.5 px-2 font-semibold ${m.count > 0 ? 'text-slate-900' : 'text-slate-400'}">${m.name}</td>
                      <td class="py-1.5 px-2 text-right whitespace-nowrap text-emerald-700">${m.cIn ? rp(m.cIn) : '-'}</td>
                      <td class="py-1.5 px-2 text-right whitespace-nowrap text-[#991b1b]">${m.cOut ? rp(m.cOut) : '-'}</td>
                      <td class="py-1.5 px-2 text-right whitespace-nowrap font-bold ${m.netCash < 0 ? 'text-[#991b1b]' : (m.count > 0 ? 'text-[#055178]' : '')}">${m.count ? rp(m.netCash) : '-'}</td>
                      <td class="py-1.5 px-2 text-right whitespace-nowrap text-[#055178]">${m.bIn ? rp(m.bIn) : '-'}</td>
                      <td class="py-1.5 px-2 text-right whitespace-nowrap text-[#991b1b]">${m.bOut ? rp(m.bOut) : '-'}</td>
                    </tr>`).join('')}
                </tbody>
                <tfoot>
                  <tr class="bg-slate-50 border-t-2 border-slate-200 font-extrabold text-slate-900 num">
                    <td class="py-2 px-2 text-left">TOTAL ${esc(d.yr)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap text-emerald-700">${rp(d.cashIn)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap text-[#991b1b]">${rp(d.cashOut)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap ${(d.cashIn-d.cashOut)<0?'text-[#991b1b]':'text-[#055178]'}">${rp(d.cashIn - d.cashOut)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap text-[#055178]">${rp(d.bankInTotal)}</td>
                    <td class="py-2 px-2 text-right whitespace-nowrap text-[#991b1b]">${rp(d.bankOutTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>` : ''}


        </div>
      `, String(d.yr));

      document.getElementById('annual-report-yr').addEventListener('change', (e) => {
        if (e.target.value && e.target.value.length === 4) openAnnualReportModal(e.target.value);
      });

document.getElementById('btn-report-top-print')?.addEventListener('click', () => {
        const rowsPrint = d.months.map((m, i) => `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'}; color:${m.count > 0 ? '#0f172a' : '#94a3b8'};">
            <td style="padding:4.5px 6px; text-align:left; border:1px solid #e2e8f0; font-weight:${m.count > 0 ? '600' : '400'};">${m.name}</td>
            <td style="padding:4.5px 4px; text-align:center; border:1px solid #e2e8f0;">${m.count || '-'}</td>
            <td style="padding:4.5px 4px; text-align:center; border:1px solid #e2e8f0;">${m.qty ? qf(m.qty) : '-'}</td>
            <td style="padding:4.5px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; font-weight:${m.count > 0 ? '700' : '400'};">${m.total ? rp(m.total) : '-'}</td>
            <td style="padding:4.5px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${m.cash ? rp(m.cash) : '-'}</td>
            <td style="padding:4.5px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${m.tf ? rp(m.tf) : '-'}</td>
            <td style="padding:4.5px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${m.potong ? rp(m.potong) : '-'}</td>
            <td style="padding:4.5px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${m.piutang ? '#991b1b' : 'inherit'};">${m.piutang ? rp(m.piutang) : '-'}</td>
          </tr>`).join('');

        openPrint(`
          ${letterhead('LAPORAN TAHUNAN', `TAHUN: ${d.yr} • ${d.activeMonths} Bulan Aktif • ${d.countNota} Nota`)}
          <div style="font-size:10px; font-weight:700; color:#055178; margin-bottom:3px;">1. RINGKASAN PRODUKSI &amp; STOK TAHUN ${esc(d.yr)}</div>
          <table style="width:100%; border-collapse:collapse; font-size:8.6px; font-variant-numeric:tabular-nums; margin-bottom:9px;">
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d;">Total TIR</th>
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d; background:#0b6594;">Masuk (×13)</th>
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d;">Keluar (Jual)</th>
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d;">Rusak</th>
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d;">Bonus</th>
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d;">Stok Akhir Real</th>
                <th style="padding:4px 4px; text-align:center; border:1px solid #043e5d;">Total Selisih</th>
              </tr>
            </thead>
            <tbody>
              <tr style="text-align:center; background:#ffffff;">
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.tir)}</td>
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; background:#f1f5f9; font-weight:800; color:#055178;">${qf(d.masuk)}</td>
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.keluar)}</td>
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; color:${d.rusak>0?'#991b1b':'#0f172a'};">${qf(d.rusak)}</td>
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; color:#0f172a;">${qf(d.bonus)}</td>
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; font-weight:700; color:#055178;">${qf(d.lastStock.real)}</td>
                <td style="padding:4.5px 4px; border:1px solid #cbd5e1; font-weight:700; color:${d.selisih<0?'#991b1b':'#0f172a'};">${qf(d.selisih)}</td>
              </tr>
            </tbody>
          </table>

          <div style="font-size:10px; font-weight:700; color:#055178; margin-bottom:3px;">2. REKAP PENJUALAN PER BULAN (${qf(d.saleQty)} BALOK — ${rp(d.saleTotal)})</div>
          <table style="width:100%; border-collapse:collapse; font-size:8.2px; font-variant-numeric:tabular-nums; margin-bottom:9px;">
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Bulan</th>
                <th style="padding:4px 3px; text-align:center; border:1px solid #043e5d;">Nota</th>
                <th style="padding:4px 3px; text-align:center; border:1px solid #043e5d;">QTY</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Omzet</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Cash</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">TF BNI</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Potong Nota</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Piutang</th>
              </tr>
            </thead>
            <tbody>${rowsPrint}</tbody>
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:800; color:#0f172a;">
                <td style="padding:4.5px 5px; text-align:left; border:1px solid #cbd5e1; border-top:1.5px solid #055178; color:#055178;">TOTAL ${esc(d.yr)}</td>
                <td style="padding:4.5px 3px; text-align:center; border:1px solid #cbd5e1; border-top:1.5px solid #055178;">${d.countNota}</td>
                <td style="padding:4.5px 3px; text-align:center; border:1px solid #cbd5e1; border-top:1.5px solid #055178;">${qf(d.saleQty)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.saleTotal)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.saleCash)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.saleTf)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.salePotong)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#991b1b;">${rp(d.salePiutang)}</td>
              </tr>
            </tfoot>
          </table>

          <div style="font-size:10px; font-weight:700; color:#055178; margin-bottom:3px;">3. RINGKASAN ARUS KAS &amp; POSISI SALDO</div>
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; font-size:8.4px; font-variant-numeric:tabular-nums; margin-bottom:9px;">
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Cash Masuk (${esc(d.yr)})</div><div style="font-weight:700; color:#0f172a; font-size:9.8px; margin-top:1px; white-space:nowrap;">${rp(d.cashIn)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Cash Keluar / Setor</div><div style="font-weight:700; color:#991b1b; font-size:9.8px; margin-top:1px; white-space:nowrap;">${rp(d.cashOut)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Saldo Akhir Cash</div><div style="font-weight:700; color:#0f172a; font-size:9.8px; margin-top:1px; white-space:nowrap;">${rp(d.bal.cash)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Saldo ATM / BNI</div><div style="font-weight:700; color:#055178; font-size:9.8px; margin-top:1px; white-space:nowrap;">${rp(d.bal.totalBank)}</div></div>
            <div style="border:1.5px solid #055178; background:#f1f5f9; padding:5px 7px; border-radius:5px;"><div style="color:#055178; font-size:7.6px; font-weight:700;">Total Kas Gabungan</div><div style="font-weight:800; color:#055178; font-size:10px; margin-top:1px; white-space:nowrap;">${rp(d.bal.total)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Sisa Piutang Berjalan</div><div style="font-weight:700; color:#991b1b; font-size:9.8px; margin-top:1px; white-space:nowrap;">${rp(d.totalPiutangAll)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Kasbon Belum Lunas</div><div style="font-weight:700; color:#0f172a; font-size:9.8px; margin-top:1px; white-space:nowrap;">${rp(d.totalKasbon)}</div></div>
            <div style="border:1px solid #cbd5e1; padding:5px 7px; border-radius:5px; background:#fff;"><div style="color:#475569; font-size:7.6px;">Stok Real Ice Storage</div><div style="font-weight:700; color:#055178; font-size:9.8px; margin-top:1px; white-space:nowrap;">${qf(d.lastStock.real)} balok</div></div>
          </div>

          <div style="font-size:10px; font-weight:700; color:#055178; margin:0 0 3px;">4. REKAP ARUS KAS PER BULAN TAHUN ${esc(d.yr)}</div>
          <table style="width:100%; border-collapse:collapse; font-size:8.2px; font-variant-numeric:tabular-nums; margin-bottom:6px;">
            <thead>
              <tr style="background:#055178; color:#ffffff;">
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Bulan</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Cash Masuk</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Cash Keluar</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Net Cash</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Masuk BNI</th>
                <th style="padding:4px 5px; text-align:center; border:1px solid #043e5d;">Keluar BNI</th>
              </tr>
            </thead>
            <tbody>
              ${d.cashMonths.map((m, i) => `<tr style="background:${i % 2 === 1 ? '#f8fafc' : '#ffffff'}; color:${m.count > 0 ? '#0f172a' : '#94a3b8'};">
                <td style="padding:3.2px 5px; text-align:left; border:1px solid #e2e8f0; font-weight:${m.count > 0 ? '600' : '400'};">${m.name}</td>
                <td style="padding:3.2px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap;">${m.cIn ? rp(m.cIn) : '-'}</td>
                <td style="padding:3.2px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${m.cOut ? '#991b1b' : 'inherit'};">${m.cOut ? rp(m.cOut) : '-'}</td>
                <td style="padding:3.2px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; font-weight:${m.count ? '700' : '400'}; color:${m.netCash < 0 ? '#991b1b' : (m.count ? '#055178' : 'inherit')};">${m.count ? rp(m.netCash) : '-'}</td>
                <td style="padding:3.2px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${m.bIn ? '#055178' : 'inherit'};">${m.bIn ? rp(m.bIn) : '-'}</td>
                <td style="padding:3.2px 5px; text-align:right; border:1px solid #e2e8f0; white-space:nowrap; color:${m.bOut ? '#991b1b' : 'inherit'};">${m.bOut ? rp(m.bOut) : '-'}</td>
              </tr>`).join('')}
            </tbody>
            <tfoot>
              <tr style="background:#f1f5f9; font-weight:800; color:#0f172a;">
                <td style="padding:4.5px 5px; text-align:left; border:1px solid #cbd5e1; border-top:1.5px solid #055178; color:#055178;">TOTAL ${esc(d.yr)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap;">${rp(d.cashIn)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#991b1b;">${rp(d.cashOut)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:${(d.cashIn-d.cashOut)<0?'#991b1b':'#055178'};">${rp(d.cashIn - d.cashOut)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#055178;">${rp(d.bankInTotal)}</td>
                <td style="padding:4.5px 5px; text-align:right; border:1px solid #cbd5e1; border-top:1.5px solid #055178; white-space:nowrap; color:#991b1b;">${rp(d.bankOutTotal)}</td>
              </tr>
            </tfoot>
          </table>
          <div style="margin-top:-10px;"><style>.mcb-annual-sig .sig-block{margin-top:18px !important;} .mcb-annual-sig .sig-space{height:40px !important;}</style><div class="mcb-annual-sig">${sigRow('Dilaporkan Oleh', 'Admin Pabrik / Kasir', 'Diterima / Mengetahui', 'Pimpinan Marindo Citra Bahari')}</div></div>
        `);
      });
    }

    document.getElementById('btn-annual-report').addEventListener('click', () => { setActiveReportTab('btn-annual-report'); openAnnualReportModal(); });

    const closeDrawer = () => document.getElementById('mobile-drawer').classList.add('hidden');
    document.getElementById('btn-mobile-menu').addEventListener('click', () => {
      document.getElementById('mobile-drawer').classList.remove('hidden');
      lucide.createIcons();
    });
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('mobile-drawer-backdrop').addEventListener('click', closeDrawer);
    document.getElementById('btn-drawer-reset').addEventListener('click', () => { closeDrawer(); openResetDataModal(); });

    document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => {
      state.activeView = b.dataset.nav; closeDrawer(); saveState(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    ['role-select-desktop','role-select-mobile'].forEach(id => {
      const _el = document.getElementById(id);
      if (_el) _el.addEventListener('change', () => { state.role = 'owner'; saveState(); render(); });
    });
    function openOpeningBalanceModal() {
      openModal('Atur Saldo & Stok Awal', `
        <form id="form-opening-bal" class="space-y-3 text-xs">
          <p class="text-slate-600">Sesuaikan nilai awal pembukuan tanpa menghapus riwayat transaksi yang sudah tercatat.</p>
          <div>
            <label class="font-semibold text-slate-700">Saldo Awal Cash (Rp)</label>
            <input type="number" name="saldoAwalCash" value="${Number(state.saldoAwalCash || 0)}" min="0" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="font-semibold text-slate-700">Saldo Awal Bank BNI / TF (Rp)</label>
            <input type="number" name="saldoAwalBank" value="${Number(state.banks[0]?.saldoAwal || 0)}" min="0" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="font-semibold text-slate-700">Stok Awal Es Balok (Balok)</label>
            <input type="number" step="0.5" name="stokAwal" value="${Number(state.stokAwal || 0)}" min="0" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2" />
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-[#055178] hover:bg-[#033d5c] text-white font-bold">Simpan Saldo Awal</button>
        </form>
      `);
      document.getElementById('form-opening-bal').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        state.saldoAwalCash = Number(fd.get('saldoAwalCash')) || 0;
        if (state.banks[0]) state.banks[0].saldoAwal = Number(fd.get('saldoAwalBank')) || 0;
        state.stokAwal = Number(fd.get('stokAwal')) || 0;
        addAudit('Ubah Saldo Awal', 'Pengaturan', `Cash: ${rp(state.saldoAwalCash)}, BNI: ${rp(state.banks[0]?.saldoAwal || 0)}, Stok: ${qf(state.stokAwal)} balok`);
        closeModal(); saveState(); toast('Saldo & stok awal diperbarui!'); render();
      });
    }

    function openResetDataModal() {
      openModal('Reset Data / Mulai Pembukuan Baru', `
        <div class="space-y-4 text-xs">
          <form id="form-reset-clean" class="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div class="font-bold text-slate-900 text-sm">Opsi 1 — Mulai Bersih dari Awal</div>
            <p class="text-slate-600">Seluruh transaksi penjualan, pembongkaran, arus kas, dan kasbon akan dikosongkan. Isi saldo awal di bawah untuk memulai periode baru:</p>
            <div>
              <label class="font-semibold text-slate-700">Tanggal Mulai</label>
              <input type="date" name="tglMulai" value="${todayISO()}" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 bg-white" />
            </div>
            <div>
              <label class="font-semibold text-slate-700">Saldo Awal Cash di Laci (Rp)</label>
              <input type="number" name="saldoAwalCash" value="0" min="0" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 bg-white" />
            </div>
            <div>
              <label class="font-semibold text-slate-700">Saldo Awal Bank BNI / TF (Rp)</label>
              <input type="number" name="saldoAwalBank" value="0" min="0" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 bg-white" />
            </div>
            <div>
              <label class="font-semibold text-slate-700">Stok Awal Es Balok di Gudang (Balok)</label>
              <input type="number" step="0.5" name="stokAwal" value="0" min="0" required class="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 bg-white" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#991b1b] hover:bg-red-900 text-white font-bold">Kosongkan &amp; Mulai dengan Saldo Awal Ini</button>
          </form>

          <div class="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-slate-800">Opsi 2 — Muat Data Excel Des 2026</div>
              <div class="text-[11px] text-slate-500">Kembalikan 112 transaksi riil Desember 2026.</div>
            </div>
            <button type="button" id="btn-restore-excel" class="px-3 py-2 rounded-lg bg-[#055178] hover:bg-[#033d5c] text-white font-semibold shrink-0">Pulihkan</button>
          </div>
        </div>
      `);

      document.getElementById('form-reset-clean').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const tgl = fd.get('tglMulai') || todayISO();
        const cashAwal = Number(fd.get('saldoAwalCash')) || 0;
        const bankAwal = Number(fd.get('saldoAwalBank')) || 0;
        const stokAwal = Number(fd.get('stokAwal')) || 0;

        const base = getSeedState();
        base.sales = [];
        base.productions = [];
        base.cashbook = [];
        base.kasbon = [];
        base.closings = [];
        base.saldoAwalCash = cashAwal;
        if (base.banks[0]) base.banks[0].saldoAwal = bankAwal;
        base.stokAwal = stokAwal;
        base.auditLogs = [{
          id: uid('AU'),
          waktu: tgl + ' (Mulai Baru)',
          user: state.role.toUpperCase(),
          aksi: 'Mulai Bersih',
          modul: 'Sistem',
          detail: `Data dikosongkan. Saldo Awal Cash: ${rp(cashAwal)}, Saldo Awal BNI: ${rp(bankAwal)}, Stok Awal: ${qf(stokAwal)} balok.`
        }];
        state = base;
        closeModal(); saveState();
        toast(`Data dikosongkan! Kas awal Cash ${rp(cashAwal)} & BNI ${rp(bankAwal)} siap dipakai.`);
        render();
      });

      document.getElementById('btn-restore-excel').addEventListener('click', () => {
        state = getSeedState();
        closeModal(); saveState();
        toast('Data dikembalikan ke Excel Desember 2026.', 'info');
        render();
      });
    }

    document.getElementById('btn-reset-demo').addEventListener('click', openResetDataModal);
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-overlay').addEventListener('click', (e) => { if (e.target.id === 'modal-overlay') closeModal(); });
    document.getElementById('btn-close-print').addEventListener('click', () => { document.getElementById('print-modal').classList.add('hidden'); document.getElementById('print-modal').classList.remove('flex'); });
    document.getElementById('btn-do-print').addEventListener('click', () => window.print());
    document.getElementById('btn-daily-report-m')?.addEventListener('click', () => { setActiveReportTab('btn-daily-report'); openDailyReportModal(); });
    document.getElementById('btn-monthly-report-m')?.addEventListener('click', () => { setActiveReportTab('btn-monthly-report'); openMonthlyReportModal(); });
    document.getElementById('btn-annual-report-m')?.addEventListener('click', () => { setActiveReportTab('btn-annual-report'); openAnnualReportModal(); });

    const syncHideTtd = (checked) => {
      document.getElementById('print-modal').classList.toggle('hide-ttd', checked);
      const desktopChk = document.getElementById('chk-hide-ttd');
      if (desktopChk) desktopChk.checked = checked;
      const lbl = document.getElementById('lbl-hide-ttd');
      const txt = document.getElementById('txt-hide-ttd');
      const curIco = lbl ? lbl.querySelector('svg, i') : null;
      if (lbl) {
        lbl.classList.toggle('bg-amber-50', checked);
        lbl.classList.toggle('border-amber-300', checked);
        lbl.classList.toggle('text-amber-800', checked);
        lbl.classList.toggle('bg-white', !checked);
        lbl.classList.toggle('border-slate-300', !checked);
        lbl.classList.toggle('text-slate-700', !checked);
        lbl.title = checked ? 'TTD disembunyikan (klik untuk tampilkan)' : 'TTD aktif (klik untuk sembunyikan)';
      }
      if (txt) txt.textContent = checked ? 'Tanpa TTD' : 'TTD Aktif';
      if (curIco) {
        const fresh = document.createElement('i');
        fresh.id = 'ico-hide-ttd';
        fresh.setAttribute('data-lucide', checked ? 'eye-off' : 'pen-tool');
        fresh.className = 'w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0';
        curIco.replaceWith(fresh);
        if (window.lucide) lucide.createIcons();
      }
    };
    document.getElementById('chk-hide-ttd').addEventListener('change', (e) => syncHideTtd(e.target.checked));
    document.getElementById('btn-zoom-print')?.addEventListener('click', () => {
      printZoomFull = !printZoomFull;
      fitPrintSheetToViewport();
      const wrap = document.getElementById('print-scroll-wrap');
      if (wrap) wrap.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    });

    async function renderPrintSheetCanvas() {
      if (typeof window.htmlToImage !== 'object' && typeof html2canvas !== 'function') {
        throw new Error('Library export gambar belum siap. Periksa koneksi internet Anda.');
      }
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch (_) {}
      }
      const sheet = document.getElementById('print-sheet');
      const hideTtd = document.getElementById('chk-hide-ttd')?.checked;
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed; left:-10000px; top:0; width:813px; background:#ffffff; margin:0; padding:0; z-index:-1; pointer-events:none;';
      const clone = sheet.cloneNode(true);
      clone.removeAttribute('id');
      clone.style.cssText = 'width:813px; max-width:813px; min-height:1134px; margin:0; padding:14mm 14mm 16mm; background:#ffffff; color:#0f172a; box-shadow:none; transform:none; font-family:Inter, system-ui, -apple-system, Arial, sans-serif; box-sizing:border-box; display:flex; flex-direction:column; -webkit-font-smoothing:antialiased; text-rendering:geometricPrecision;';
      if (hideTtd) {
        clone.querySelectorAll('.sig-block').forEach(el => el.remove());
      }
      host.appendChild(clone);
      document.body.appendChild(host);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      try {
        const w = 813;
        const h = Math.ceil(clone.getBoundingClientRect().height);
        const targetRatio = Math.max(2, Math.min(3, 12000 / Math.max(1, h)));

        // Utama: gunakan html-to-image (SVG foreignObject -> Canvas)
        // agar rendering font 100% identik dengan pratinjau browser tanpa pergeseran baseline.
        if (window.htmlToImage && typeof window.htmlToImage.toCanvas === 'function') {
          try {
            return await window.htmlToImage.toCanvas(clone, {
              pixelRatio: targetRatio,
              backgroundColor: '#ffffff',
              width: w,
              height: h,
              skipFonts: true,
              cacheBust: false,
              style: {
                transform: 'none',
                margin: '0',
                boxShadow: 'none'
              }
            });
          } catch (htiErr) {
            console.warn('html-to-image gagal, beralih ke html2canvas:', htiErr);
          }
        }

        if (typeof html2canvas !== 'function') {
          throw new Error('Library html2canvas belum siap. Periksa koneksi internet Anda.');
        }
        return await html2canvas(clone, {
          scale: targetRatio,
          backgroundColor: '#ffffff',
          useCORS: true,
          logging: false,
          width: w,
          height: h,
          windowWidth: w,
          windowHeight: h,
          scrollX: 0,
          scrollY: 0,
          x: 0,
          y: 0,
          onclone: (clonedDoc) => {
            const st = clonedDoc.createElement('style');
            st.textContent = `
              img { display: inline-block !important; }
              .sheet-f4 { font-family: Arial, Helvetica, sans-serif !important; }
              .sheet-f4 * { box-sizing: border-box !important; }
              .sheet-f4 .mcb-status-pill {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                line-height: 1.1 !important;
                padding-top: 1px !important;
                padding-bottom: 5px !important;
                vertical-align: middle !important;
              }
              .sheet-f4 .mcb-card-hdr {
                line-height: 1.2 !important;
                padding-top: 3px !important;
                padding-bottom: 8px !important;
                align-items: center !important;
              }
              .sheet-f4 .mcb-card-hdr > span {
                line-height: 1.2 !important;
                display: inline-block !important;
              }
              .sheet-f4 table {
                border-collapse: separate !important;
                border-spacing: 0 !important;
                border-radius: 8px !important;
                overflow: hidden !important;
                border: 1px solid #94a3b8 !important;
              }
              .sheet-f4 table thead tr:first-child th:first-child { border-top-left-radius: 7px !important; }
              .sheet-f4 table thead tr:first-child th:last-child { border-top-right-radius: 7px !important; }
              .sheet-f4 table tfoot tr:last-child td:first-child { border-bottom-left-radius: 7px !important; }
              .sheet-f4 table tfoot tr:last-child td:last-child { border-bottom-right-radius: 7px !important; }
              .sheet-f4 table th {
                vertical-align: middle !important;
                line-height: 1.2 !important;
                padding-top: 3px !important;
                padding-bottom: 7px !important;
                border-top: 0 !important;
                border-left: 0 !important;
                border-right: 1px solid #043e5d !important;
                border-bottom: 1px solid #043e5d !important;
              }
              .sheet-f4 table td {
                vertical-align: middle !important;
                line-height: 1.2 !important;
                padding-top: 3px !important;
                padding-bottom: 6px !important;
                border-top: 0 !important;
                border-left: 0 !important;
                border-right: 1px solid #cbd5e1 !important;
                border-bottom: 1px solid #cbd5e1 !important;
              }
              .sheet-f4 table tr > th:last-child,
              .sheet-f4 table tr > td:last-child { border-right: 0 !important; }
              .sheet-f4 table tfoot tr:first-child > td { border-top: 1.5px solid #055178 !important; }
              .sheet-f4 table tfoot tr:last-child > td,
              .sheet-f4 table > tbody:last-child > tr:last-child > td { border-bottom: 0 !important; }
              .mcb-kop-wrap { padding-bottom: 2px !important; }
              .mcb-kop-wrap .mcb-kop-bar { margin-top: 3px !important; }
              .mcb-foot-wrap div { line-height: 1.28 !important; }
              .rp-acct { display: flex !important; justify-content: space-between !important; align-items: baseline !important; width: 100% !important; gap: 6px !important; }
              .rp-acct .rp-sym { text-align: left !important; }
              .rp-acct .rp-val { text-align: right !important; }
              .sec4-mini-tbl .rp-acct { display: inline-flex !important; justify-content: flex-end !important; width: auto !important; gap: 3px !important; }
              .sec4-mini-tbl .rp-acct .rp-val { flex: 0 0 auto !important; }
            `;
            clonedDoc.head.appendChild(st);
          }
        });
      } finally {
        host.remove();
      }
    }

    function downloadCanvasAsJPG(canvas) {
      const link = document.createElement('a');
      link.download = `Marindo_IceFlow_Laporan_${todayISO()}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.98);
      link.click();
    }

    document.getElementById('btn-copy-img').addEventListener('click', async () => {
      const btn = document.getElementById('btn-copy-img');
      const oldHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 sm:w-3.5 sm:h-3.5 animate-spin"></i><span class="hidden sm:inline">Memproses...</span>';
      if (window.lucide) lucide.createIcons();
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const blobPromise = renderPrintSheetCanvas().then(canvas =>
            new Promise((resolve, reject) => {
              canvas.toBlob(b => b ? resolve(b) : reject(new Error('Gagal mengonversi gambar')), 'image/png');
            })
          );
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
          toast('Gambar laporan tersalin! Silakan paste (Ctrl+V) ke WhatsApp.');
        } else {
          toast('Browser membatasi salin gambar langsung. Silakan klik Unduh JPG.', 'info');
        }
      } catch (err) {
        toast('Salin clipboard dibatasi pratinjau browser. Buka file HTML langsung di browser atau gunakan Unduh JPG.', 'info');
      } finally {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
        if (window.lucide) lucide.createIcons();
      }
    });

    document.getElementById('btn-dl-jpg').addEventListener('click', async () => {
      const btn = document.getElementById('btn-dl-jpg');
      const oldHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 sm:w-3.5 sm:h-3.5 animate-spin"></i><span class="hidden sm:inline">Memproses...</span>';
      if (window.lucide) lucide.createIcons();
      try {
        const canvas = await renderPrintSheetCanvas();
        downloadCanvasAsJPG(canvas);
        toast('File JPG berhasil diunduh!');
      } catch (err) {
        toast('Gagal mengunduh JPG: ' + (err.message || 'Coba ulangi'), 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
        if (window.lucide) lucide.createIcons();
      }
    });

    // Desktop Sidebar: Collapse via Logo & Resizable Width
    (function initDesktopSidebar() {
      const sb = document.getElementById('desktop-sidebar');
      const logoBtn = document.getElementById('btn-sidebar-logo');
      const resizer = document.getElementById('sidebar-resizer');
      if (!sb || !logoBtn || !resizer) return;

      const DEFAULT_W = 256;
      const MIN_W = 190;
      const MAX_W = 420;
      const W_KEY = 'mcb_sidebar_width';
      const C_KEY = 'mcb_sidebar_collapsed';

      const applyWidth = (w) => {
        const clamped = Math.max(MIN_W, Math.min(MAX_W, Math.round(w)));
        sb.style.setProperty('--sidebar-w', clamped + 'px');
        return clamped;
      };

      const savedW = parseInt(localStorage.getItem(W_KEY) || '', 10);
      if (!isNaN(savedW) && savedW >= MIN_W && savedW <= MAX_W) {
        applyWidth(savedW);
      } else {
        applyWidth(DEFAULT_W);
      }

      if (localStorage.getItem(C_KEY) === '1') {
        sb.classList.add('collapsed');
      }

      logoBtn.addEventListener('click', () => {
        const isCollapsed = sb.classList.toggle('collapsed');
        localStorage.setItem(C_KEY, isCollapsed ? '1' : '0');
      });

      const K_KEY = 'mcb_sb_karyawan_open';
      window.setKaryawanMenuOpen = function(open) {
        document.querySelectorAll('[data-sb-group="karyawan"]').forEach(g => g.classList.toggle('open', open));
        document.querySelectorAll('[data-sb-menu="karyawan"]').forEach(m => m.classList.toggle('hidden', !open));
        try { localStorage.setItem(K_KEY, open ? '1' : '0'); } catch (_) {}
      };
      if (localStorage.getItem(K_KEY) === '1' || state.activeView === 'gaji' || state.activeView === 'kasbon') {
        window.setKaryawanMenuOpen(true);
      }
      document.querySelectorAll('[data-sb-toggle="karyawan"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const inDesktop = btn.closest('#desktop-sidebar');
          if (inDesktop && sb.classList.contains('collapsed')) {
            sb.classList.remove('collapsed');
            localStorage.setItem(C_KEY, '0');
            window.setKaryawanMenuOpen(true);
            return;
          }
          const grp = btn.closest('[data-sb-group="karyawan"]');
          const willOpen = grp ? !grp.classList.contains('open') : true;
          window.setKaryawanMenuOpen(willOpen);
        });
      });

      let dragging = false;
      let startX = 0;
      let startW = DEFAULT_W;

      resizer.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        dragging = true;
        startX = e.clientX;
        startW = sb.getBoundingClientRect().width;
        sb.classList.add('is-resizing');
        resizer.classList.add('active');
        document.body.style.userSelect = 'none';
        document.body.style.cursor = 'col-resize';
        resizer.setPointerCapture(e.pointerId);
      });

      resizer.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const nextW = startW + (e.clientX - startX);
        if (nextW < 120) {
          sb.classList.add('collapsed');
          localStorage.setItem(C_KEY, '1');
        } else {
          if (sb.classList.contains('collapsed')) {
            sb.classList.remove('collapsed');
            localStorage.setItem(C_KEY, '0');
          }
          applyWidth(nextW);
        }
      });

      const stopDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        sb.classList.remove('is-resizing');
        resizer.classList.remove('active');
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        if (!sb.classList.contains('collapsed')) {
          const finalW = applyWidth(sb.getBoundingClientRect().width);
          localStorage.setItem(W_KEY, String(finalW));
        }
        try { resizer.releasePointerCapture(e.pointerId); } catch (_) {}
      };

      resizer.addEventListener('pointerup', stopDrag);
      resizer.addEventListener('pointercancel', stopDrag);

      resizer.addEventListener('dblclick', () => {
        sb.classList.remove('collapsed');
        localStorage.setItem(C_KEY, '0');
        applyWidth(DEFAULT_W);
        localStorage.setItem(W_KEY, String(DEFAULT_W));
      });
    })();

    const MS_METHODS = [
      { value: 'CASH', label: 'CASH', icon: 'banknote', btnCls: 'bg-emerald-50/70 border-emerald-200 text-emerald-800 hover:border-emerald-400', rowCls: 'text-emerald-800 hover:bg-emerald-50', iconCls: 'text-emerald-600' },
      { value: 'TF', label: 'TF (BNI)', icon: 'landmark', btnCls: 'bg-sky-50/70 border-sky-200 text-[#055178] hover:border-sky-400', rowCls: 'text-[#055178] hover:bg-sky-50', iconCls: 'text-[#055178]' },
      { value: 'POTONG', label: 'POTONG NOTA', icon: 'scissors', btnCls: 'bg-amber-50/70 border-amber-200 text-amber-800 hover:border-amber-400', rowCls: 'text-amber-800 hover:bg-amber-50', iconCls: 'text-amber-600' },
      { value: 'PIUTANG', label: 'PIUTANG', icon: 'clock', btnCls: 'bg-red-50/70 border-red-200 text-[#991b1b] hover:border-red-400', rowCls: 'text-[#991b1b] hover:bg-red-50', iconCls: 'text-[#991b1b]' }
    ];
    let activeMsMenu = null;
    function closeMsMethodMenu() {
      if (activeMsMenu) { activeMsMenu.remove(); activeMsMenu = null; }
    }
    function openMsMethodMenu(triggerBtn, currentVal, onSelect) {
      const wasSame = activeMsMenu && activeMsMenu._trigger === triggerBtn;
      closeMsMethodMenu();
      if (wasSame) return;

      const rect = triggerBtn.getBoundingClientRect();
      const menu = document.createElement('div');
      menu._trigger = triggerBtn;
      menu.className = 'fixed z-[70] bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 space-y-1 text-xs font-semibold';
      menu.style.minWidth = Math.max(rect.width, 168) + 'px';
      menu.innerHTML = MS_METHODS.map(m => {
        const active = m.value === currentVal;
        return `<button type="button" data-val="${m.value}" class="relative w-full px-7 py-2 rounded-lg flex items-center justify-center gap-2 transition ${m.rowCls} ${active ? 'bg-slate-100/90 ring-1 ring-slate-200' : ''}">
          <span class="inline-flex items-center justify-center gap-2 whitespace-nowrap"><i data-lucide="${m.icon}" class="w-4 h-4 shrink-0 ${m.iconCls}"></i><span>${m.label}</span></span>
          ${active ? '<i data-lucide="check" class="w-3.5 h-3.5 shrink-0 text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2"></i>' : ''}
        </button>`;
      }).join('');
      document.body.appendChild(menu);
      if (window.lucide) lucide.createIcons();

      const mRect = menu.getBoundingClientRect();
      let left = rect.left + (rect.width - mRect.width) / 2;
      if (left < 8) left = 8;
      if (left + mRect.width > window.innerWidth - 8) left = window.innerWidth - mRect.width - 8;
      let top = rect.bottom + 6;
      if (top + mRect.height > window.innerHeight - 8) top = rect.top - mRect.height - 6;
      menu.style.left = left + 'px';
      menu.style.top = top + 'px';

      menu.querySelectorAll('button[data-val]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          onSelect(btn.dataset.val);
          closeMsMethodMenu();
        });
      });
      activeMsMenu = menu;
    }
    document.addEventListener('click', closeMsMethodMenu);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMsMethodMenu(); });
    window.addEventListener('resize', closeMsMethodMenu);
    window.addEventListener('scroll', closeMsMethodMenu, true);

    // Global Excel-Style Formula Input (=9+5+5+5 -> 24) for all numeric fields
    (function initExcelFormulaInputs() {
      function parseExcelExpr(exprRaw) {
        let s = String(exprRaw || '').trim();
        if (!s.startsWith('=')) return { ok: false, isFormula: false };
        s = s.slice(1).trim();
        if (!s) return { ok: false, isFormula: true, empty: true };
        s = s.replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/,/g, '.').replace(/\s+/g, '');
        if (!/^[0-9+\-*/().%]+$/.test(s)) return { ok: false, isFormula: true };

        let i = 0;
        function peek() { return s[i]; }
        function parseNumber() {
          let numStr = '';
          let seenDot = false;
          while (i < s.length) {
            const ch = s[i];
            if (ch >= '0' && ch <= '9') { numStr += ch; i++; }
            else if (ch === '.' && !seenDot) { seenDot = true; numStr += ch; i++; }
            else break;
          }
          if (!numStr || numStr === '.') throw new Error('Invalid number');
          let val = parseFloat(numStr);
          if (peek() === '%') { i++; val /= 100; }
          return val;
        }
        function parsePrimary() {
          const ch = peek();
          if (ch === '+') { i++; return parsePrimary(); }
          if (ch === '-') { i++; return -parsePrimary(); }
          if (ch === '(') {
            i++;
            const val = parseAddSub();
            if (peek() !== ')') throw new Error('Missing )');
            i++;
            if (peek() === '%') { i++; return val / 100; }
            return val;
          }
          return parseNumber();
        }
        function parseMulDiv() {
          let left = parsePrimary();
          while (i < s.length && (peek() === '*' || peek() === '/')) {
            const op = s[i++];
            const right = parsePrimary();
            if (op === '*') left *= right;
            else {
              if (right === 0) throw new Error('Divide by zero');
              left /= right;
            }
          }
          return left;
        }
        function parseAddSub() {
          let left = parseMulDiv();
          while (i < s.length && (peek() === '+' || peek() === '-')) {
            const op = s[i++];
            const right = parseMulDiv();
            left = (op === '+') ? (left + right) : (left - right);
          }
          return left;
        }

        try {
          const result = parseAddSub();
          if (i !== s.length || !Number.isFinite(result)) return { ok: false, isFormula: true };
          const cleaned = Math.round(result * 10000) / 10000;
          return { ok: true, isFormula: true, value: cleaned };
        } catch (_) {
          return { ok: false, isFormula: true };
        }
      }

      const tip = document.createElement('div');
      tip.id = 'mcb-formula-tip';
      tip.style.cssText = 'position:fixed; z-index:9999; display:none; padding:2px 8px; border-radius:6px; font-size:11px; font-weight:700; font-family:Inter,system-ui,sans-serif; box-shadow:0 4px 10px rgba(15,23,42,0.16); pointer-events:none; white-space:nowrap; font-variant-numeric:tabular-nums;';
      document.body.appendChild(tip);

      let activeTipInput = null;
      function hideTip() {
        tip.style.display = 'none';
        activeTipInput = null;
      }
      function updateTip(el) {
        if (!el || !el.matches('input[data-excel-calc="1"]')) { hideTip(); return; }
        const val = String(el.value || '');
        if (!val.trim().startsWith('=')) { hideTip(); return; }
        const res = parseExcelExpr(val);
        if (res.empty) {
          tip.textContent = '= ketik rumus (mis. 9+5+5+5)';
          tip.style.background = '#055178';
          tip.style.color = '#ffffff';
        } else if (res.ok) {
          tip.textContent = `= ${res.value.toLocaleString('id-ID', { maximumFractionDigits: 4 })}`;
          tip.style.background = '#055178';
          tip.style.color = '#ffffff';
        } else {
          tip.textContent = 'Rumus belum valid';
          tip.style.background = '#991b1b';
          tip.style.color = '#ffffff';
        }
        const rect = el.getBoundingClientRect();
        tip.style.display = 'block';
        const tipH = tip.offsetHeight || 20;
        let top = rect.bottom + 4;
        if (top + tipH > window.innerHeight - 6) top = rect.top - tipH - 4;
        let left = rect.left;
        const tipW = tip.offsetWidth || 80;
        if (left + tipW > window.innerWidth - 6) left = window.innerWidth - tipW - 6;
        if (left < 6) left = 6;
        tip.style.top = top + 'px';
        tip.style.left = left + 'px';
        activeTipInput = el;
      }

      function commitFormula(el, triggerEvents) {
        if (!el || !el.matches('input[data-excel-calc="1"]')) return false;
        const raw = String(el.value || '').trim();
        if (!raw.startsWith('=')) return false;
        const res = parseExcelExpr(raw);
        if (!res.ok) return false;
        el.value = String(res.value);
        if (activeTipInput === el) hideTip();
        if (triggerEvents) {
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return true;
      }

      function upgradeNumericInputs(root) {
        const list = (root && root.querySelectorAll) ? root.querySelectorAll('input[type="number"]') : [];
        list.forEach(el => {
          if (el.readOnly || el.id === 'annual-report-yr' || el.dataset.excelCalc === '1') return;
          if (el.hasAttribute('step')) el.dataset.step = el.getAttribute('step');
          if (el.hasAttribute('min')) el.dataset.min = el.getAttribute('min');
          if (el.hasAttribute('max')) el.dataset.max = el.getAttribute('max');
          el.type = 'text';
          el.setAttribute('inputmode', 'decimal');
          el.setAttribute('autocomplete', 'off');
          el.dataset.excelCalc = '1';
          if (!el.title) el.title = 'Mendukung rumus Excel, contoh: =9+5+5+5';
        });
      }

      // Guard existing & dynamic DOM
      upgradeNumericInputs(document);
      const mo = new MutationObserver((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType !== 1) continue;
            if (n.matches && n.matches('input[type="number"]')) upgradeNumericInputs(n.parentElement || document);
            else if (n.querySelector && n.querySelector('input[type="number"]')) upgradeNumericInputs(n);
          }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });

      document.addEventListener('input', (e) => {
        if (e.target && e.target.matches && e.target.matches('input[data-excel-calc="1"]')) {
          updateTip(e.target);
        }
      });
      document.addEventListener('focusin', (e) => {
        if (e.target && e.target.matches && e.target.matches('input[data-excel-calc="1"]')) {
          updateTip(e.target);
        }
      });
      document.addEventListener('focusout', (e) => {
        if (e.target && e.target.matches && e.target.matches('input[data-excel-calc="1"]')) {
          commitFormula(e.target, true);
          hideTip();
        }
      });
      document.addEventListener('keydown', (e) => {
        const el = e.target;
        if (!el || !el.matches || !el.matches('input[data-excel-calc="1"]')) return;
        if (e.key === 'Enter' && String(el.value || '').trim().startsWith('=')) {
          if (commitFormula(el, true)) {
            e.preventDefault();
            e.stopPropagation();
          }
        } else if (e.key === 'Escape' && activeTipInput === el) {
          hideTip();
        }
      }, true);
      document.addEventListener('submit', (e) => {
        const form = e.target;
        if (!form || !form.querySelectorAll) return;
        form.querySelectorAll('input[data-excel-calc="1"]').forEach(inp => commitFormula(inp, true));
        hideTip();
      }, true);
      window.addEventListener('scroll', () => { if (activeTipInput) updateTip(activeTipInput); }, true);
      window.addEventListener('resize', () => { if (activeTipInput) updateTip(activeTipInput); });
    })();

    // =========================================================================
    // GLOBAL SIDEBAR QUICK SEARCH
    // =========================================================================
    (function initSidebarGlobalSearch() {
      const inp = document.getElementById('sb-global-search');
      const box = document.getElementById('sb-search-results');
      if (!inp || !box) return;
      const menuItems = [
        { view: 'dashboard', label: 'Dashboard', sub: 'Ringkasan utama' },
        { view: 'stok', label: 'Pembongkaran & Stok', sub: 'Input TIR & rekap stok' },
        { view: 'penjualan', label: 'Penjualan Harian', sub: 'Input nota & rekap per hari' },
        { view: 'piutang', label: 'Sisa Piutang & Potong', sub: 'Tagihan pembeli & potong nota' },
        { view: 'kas', label: 'Arus Kas (Cash / BNI)', sub: 'Mutasi kas laci & bank BNI' },
        { view: 'gaji', label: 'Gaji Karyawan', sub: 'Penggajian & premi' },
        { view: 'kasbon', label: 'Buku Kasbon', sub: 'Pinjaman karyawan' },
        { view: 'master', label: 'Master Barang & Pembeli', sub: 'Daftar harga & pelanggan' },
        { view: 'audit', label: 'Tutup Buku & Audit', sub: 'Riwayat aktivitas & reset' }
      ];
      const hide = () => { box.classList.add('hidden'); box.innerHTML = ''; };
      let lastMatches = [];
      const doSearch = () => {
        const q = String(inp.value || '').trim().toLowerCase();
        if (!q) { hide(); lastMatches = []; return; }
        const hits = [];
        menuItems.forEach(m => {
          if (m.label.toLowerCase().includes(q) || m.sub.toLowerCase().includes(q)) {
            hits.push({ kind: 'MENU', title: m.label, sub: m.sub, run: () => { state.activeView = m.view; render(); } });
          }
        });
        const saleMatches = state.sales.filter(s => s.status !== 'void' && (String(s.customerNama || '').toLowerCase().includes(q) || String(s.noNota || '').toLowerCase().includes(q))).slice(-5).reverse();
        saleMatches.forEach(s => {
          hits.push({
            kind: 'NOTA',
            title: `${s.customerNama} • ${s.noNota}`,
            sub: `${fmtDate(s.tanggal)} • ${qf(s.qty)} bl • ${rp(s.totalTagihan)}`,
            run: () => {
              state.activeView = 'penjualan';
              state.subTabs.penjualan = 'riwayat';
              state.filters.salesSearch = s.customerNama;
              state.filters.salesMonth = String(s.tanggal || '').slice(0, 7);
              state.filters.salesView = 'list';
              render();
            }
          });
        });
        const prodMatches = state.products.filter(p => String(p.nama || '').toLowerCase().includes(q)).slice(0, 3);
        prodMatches.forEach(p => {
          hits.push({ kind: 'BARANG', title: p.nama, sub: rp(p.harga), run: () => { state.activeView = 'master'; render(); } });
        });
        if (state.role !== 'mandor') {
          const kasMatches = state.cashbook.filter(k => String(k.keterangan || '').toLowerCase().includes(q) || String(k.kategori || '').toLowerCase().includes(q)).slice(-4).reverse();
          kasMatches.forEach(k => {
            hits.push({
              kind: 'KAS',
              title: String(k.keterangan || k.kategori || '-').slice(0, 42),
              sub: `${fmtDate(k.tanggal)} • ${k.akun.toUpperCase()} • ${rp(k.nominal)}`,
              run: () => { state.activeView = 'kas'; state.subTabs.kas = k.akun === 'bank' ? 'bank' : 'cash'; render(); }
            });
          });
          const kbMatches = state.kasbon.filter(k => String(k.nama || '').toLowerCase().includes(q) || String(k.ket || '').toLowerCase().includes(q)).slice(0, 3);
          kbMatches.forEach(k => {
            hits.push({ kind: 'KASBON', title: k.nama, sub: `${fmtDate(k.tanggal)} • ${rp(k.nominal)} • ${k.status}`, run: () => { state.activeView = 'kasbon'; render(); } });
          });
        }
        lastMatches = hits;
        if (!hits.length) {
          box.innerHTML = `<div class="px-3 py-3 text-[11px] text-sky-200/70 text-center">Tidak ada hasil untuk "${esc(inp.value)}".</div>`;
        } else {
          box.innerHTML = hits.map((h, i) => `
            <button type="button" data-sb-hit="${i}" class="w-full text-left px-3 py-2 border-b border-white/10 last:border-b-0 hover:bg-white/10 transition flex items-start gap-2">
              <span class="shrink-0 mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider bg-cyan-400/20 text-cyan-200 border border-cyan-300/25">${h.kind}</span>
              <div class="min-w-0">
                <div class="text-[11.5px] font-semibold text-white truncate">${esc(h.title)}</div>
                <div class="text-[10px] text-sky-200/75 truncate">${esc(h.sub)}</div>
              </div>
            </button>`).join('');
          box.querySelectorAll('[data-sb-hit]').forEach(btn => btn.addEventListener('click', () => {
            const item = lastMatches[Number(btn.dataset.sbHit)];
            if (item && item.run) item.run();
            inp.value = '';
            hide();
          }));
        }
        box.classList.remove('hidden');
      };
      inp.addEventListener('input', doSearch);
      inp.addEventListener('focus', () => { if (inp.value.trim()) doSearch(); });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { hide(); inp.blur(); }
        else if (e.key === 'Enter' && lastMatches.length) {
          e.preventDefault();
          lastMatches[0].run();
          inp.value = '';
          hide();
        }
      });
      document.addEventListener('click', (e) => {
        if (!inp.contains(e.target) && !box.contains(e.target)) hide();
      });
    })();

    // =========================================================================
    // FIREBASE AUTH & FIRESTORE CLOUD SYNC (SINGLE-USER / OWNER)
    // =========================================================================
    let fbAuth = null;
    let fbDb = null;
    let fbUser = null;
    let fbUnsub = null;
    let fbSyncTimer = null;
    let fbApplyingRemote = false;
    const FB_CLIENT_TOKEN = Math.random().toString(36).slice(2) + Date.now().toString(36);

    function isFirebaseConfigured() {
      return !!(
        FIREBASE_CONFIG &&
        FIREBASE_CONFIG.apiKey &&
        !String(FIREBASE_CONFIG.apiKey).startsWith('ISI_') &&
        FIREBASE_CONFIG.projectId &&
        !String(FIREBASE_CONFIG.projectId).startsWith('ISI_')
      );
    }

    function setSyncUI(status, label) {
      const dotD = document.getElementById('sync-dot-desktop');
      const txtD = document.getElementById('sync-text-desktop');
      const dotM = document.getElementById('sync-dot-mobile');
      const color =
        status === 'synced' ? '#34d399' :
        status === 'syncing' ? '#fbbf24' :
        status === 'error' ? '#f87171' : '#94a3b8';
      const glow =
        status === 'synced' ? '0 0 8px rgba(52,211,153,0.9)' :
        status === 'syncing' ? '0 0 8px rgba(251,191,36,0.85)' :
        status === 'error' ? '0 0 8px rgba(248,113,113,0.85)' : 'none';
      if (dotD) { dotD.style.background = color; dotD.style.boxShadow = glow; }
      if (dotM) { dotM.style.background = color; dotM.style.boxShadow = glow; }
      if (txtD && label) txtD.textContent = label;
    }

    function setAuthError(msg) {
      const box = document.getElementById('auth-error');
      if (!box) return;
      if (!msg) { box.classList.add('hidden'); box.textContent = ''; }
      else { box.textContent = msg; box.classList.remove('hidden'); }
    }

    function showAuthGate() {
      document.body.classList.add('auth-locked');
      const gate = document.getElementById('auth-gate');
      if (gate) gate.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function hideAuthGate() {
      document.body.classList.remove('auth-locked');
      const gate = document.getElementById('auth-gate');
      if (gate) gate.classList.add('hidden');
    }

    function translateAuthError(err) {
      const code = (err && err.code) || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return 'Email atau kata sandi salah.';
      }
      if (code === 'auth/invalid-email') return 'Format email tidak valid.';
      if (code === 'auth/too-many-requests') return 'Terlalu banyak percobaan gagal. Coba lagi beberapa saat.';
      if (code === 'auth/network-request-failed') return 'Koneksi internet bermasalah. Periksa jaringan Anda.';
      if (code === 'auth/user-disabled') return 'Akun ini dinonaktifkan di Firebase Auth.';
      return (err && err.message) ? err.message : 'Gagal masuk. Periksa kembali kredensial Anda.';
    }

    function getDocRef(uid) {
      return fbDb.collection(FIRESTORE_COLLECTION).doc('owner_' + uid);
    }

    let _lastCloudDataSig = '';
    function getCloudDataSig(s) {
      if (!s || typeof s !== 'object') return '';
      const { activeView, subTabs, filters, role, ...dataOnly } = s;
      return JSON.stringify(dataOnly);
    }

    async function pushStateToCloud() {
      if (!fbDb || !fbUser || fbApplyingRemote) return;
      const sig = getCloudDataSig(state);
      try {
        setSyncUI('syncing', 'Menyimpan...');
        await getDocRef(fbUser.uid).set({
          payload: JSON.stringify(state),
          updatedAt: new Date().toISOString(),
          clientToken: FB_CLIENT_TOKEN,
          email: fbUser.email || ''
        });
        _lastCloudDataSig = sig;
        setSyncUI('synced', 'Cloud Sync');
      } catch (e) {
        console.error('Gagal sinkron ke Firestore:', e);
        setSyncUI('error', 'Gagal Sinkron');
      }
    }

    function scheduleCloudSync() {
      if (!fbDb || !fbUser || fbApplyingRemote) return;
      const sig = getCloudDataSig(state);
      if (sig === _lastCloudDataSig) return;
      clearTimeout(fbSyncTimer);
      setSyncUI('syncing', 'Menyimpan...');
      fbSyncTimer = setTimeout(pushStateToCloud, 900);
    }

    function attachCloudListener(user) {
      if (fbUnsub) { fbUnsub(); fbUnsub = null; }
      const docRef = getDocRef(user.uid);
      fbUnsub = docRef.onSnapshot((snap) => {
        if (!snap.exists) {
          pushStateToCloud();
          return;
        }
        const data = snap.data() || {};
        if (data.clientToken === FB_CLIENT_TOKEN) {
          _lastCloudDataSig = getCloudDataSig(state);
          setSyncUI('synced', 'Cloud Sync');
          return;
        }
        if (typeof data.payload === 'string' && data.payload.length > 2) {
          try {
            const parsed = JSON.parse(data.payload);
            if (parsed && Array.isArray(parsed.sales) && Array.isArray(parsed.cashbook)) {
              fbApplyingRemote = true;
              const prevActiveView = state.activeView || 'dashboard';
              const prevSubTabs = state.subTabs;
              const prevFilters = state.filters;
              parsed.role = 'owner';
              parsed.activeView = prevActiveView;
              if (prevSubTabs) parsed.subTabs = prevSubTabs;
              if (prevFilters) parsed.filters = prevFilters;
              migrateLegacyNoNota(parsed);
              ensurePayrollState(parsed);
              state = parsed;
              _lastCloudDataSig = getCloudDataSig(state);
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
              render();
              setSyncUI('synced', 'Cloud Sync');
              fbApplyingRemote = false;
            }
          } catch (e) {
            fbApplyingRemote = false;
            console.warn('Gagal membaca snapshot cloud:', e);
          }
        }
      }, (err) => {
        console.error('Listener Firestore error:', err);
        setSyncUI('error', 'Offline / Error');
      });
    }

    const AUTH_HINT_KEY = 'mcb_iceflow_auth_hint';
    const AUTH_EMAIL_KEY = 'mcb_iceflow_auth_email';

    function setAuthHint(email) {
      try {
        localStorage.removeItem(AUTH_HINT_KEY);
        localStorage.removeItem(AUTH_EMAIL_KEY);
        if (email) {
          sessionStorage.setItem(AUTH_HINT_KEY, '1');
          sessionStorage.setItem(AUTH_EMAIL_KEY, email);
        } else {
          sessionStorage.removeItem(AUTH_HINT_KEY);
          sessionStorage.removeItem(AUTH_EMAIL_KEY);
        }
      } catch (_) {}
    }

    function handleLogout() {
      if (!fbAuth) return;
      if (fbUnsub) { fbUnsub(); fbUnsub = null; }
      fbUser = null;
      setAuthHint('');
      fbAuth.signOut().then(() => {
        toast('Berhasil keluar dari akun.', 'info');
        showAuthGate();
      }).catch((e) => {
        console.error(e);
        toast('Gagal keluar akun.', 'error');
      });
    }

    function bindAuthUI() {
      const form = document.getElementById('auth-login-form');
      const pwInp = document.getElementById('auth-password');
      const eyeBtn = document.getElementById('auth-toggle-pw');
      const submitBtn = document.getElementById('auth-submit');
      const submitTxt = document.getElementById('auth-submit-text');

      if (eyeBtn && pwInp) {
        eyeBtn.addEventListener('click', () => {
          const isPw = pwInp.type === 'password';
          pwInp.type = isPw ? 'text' : 'password';
          const ico = document.getElementById('auth-pw-eye');
          if (ico) ico.setAttribute('data-lucide', isPw ? 'eye-off' : 'eye');
          if (window.lucide) lucide.createIcons();
        });
      }

      ['btn-logout-desktop', 'btn-logout-mobile', 'btn-drawer-logout'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.addEventListener('click', () => { if (typeof closeDrawer === 'function') closeDrawer(); handleLogout(); });
      });

      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          setAuthError('');
          if (!isFirebaseConfigured() || !fbAuth) {
            setAuthError('Firebase belum dikonfigurasi. Tempel konfigurasi project Firebase Anda pada variabel FIREBASE_CONFIG di dalam file HTML ini.');
            return;
          }
          const email = (document.getElementById('auth-email')?.value || '').trim();
          const pass = (pwInp?.value || '');
          if (!email || !pass) {
            setAuthError('Email dan kata sandi wajib diisi.');
            return;
          }
          if (ALLOWED_OWNER_EMAIL && email.toLowerCase() !== ALLOWED_OWNER_EMAIL.trim().toLowerCase()) {
            setAuthError('Akses ditolak. Akun ini tidak diizinkan membuka aplikasi.');
            return;
          }
          if (submitBtn) submitBtn.disabled = true;
          if (submitTxt) submitTxt.textContent = 'Memeriksa...';
          try {
            if (firebase.auth.Auth && firebase.auth.Auth.Persistence) {
              await fbAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
            }
            await fbAuth.signInWithEmailAndPassword(email, pass);
            state.activeView = 'dashboard';
            try { saveState(); } catch (_) {}
            if (pwInp) pwInp.value = '';
          } catch (err) {
            setAuthError(translateAuthError(err));
          } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (submitTxt) submitTxt.textContent = 'Masuk ke Aplikasi';
          }
        });
      }
    }

    let _appSplashHidden = false;
    const _appSplashStart = Date.now();
    function hideAppSplash(minDelayMs = 450) {
      if (_appSplashHidden) return;
      _appSplashHidden = true;
      const el = document.getElementById('app-splash');
      if (!el) return;
      const elapsed = Date.now() - _appSplashStart;
      const wait = Math.max(0, minDelayMs - elapsed);
      setTimeout(() => {
        el.classList.add('splash-hide');
        setTimeout(() => { el.style.display = 'none'; }, 380);
      }, wait);
    }

    function initAuthAndApp() {
      bindAuthUI();
      if (window.lucide) lucide.createIcons();
      // Pengaman agar layar loading tidak pernah tertahan terlalu lama
      setTimeout(() => hideAppSplash(0), 2600);

      if (!isFirebaseConfigured() || typeof firebase === 'undefined') {
        setAuthHint('');
        const warn = document.getElementById('auth-config-warn');
        if (warn) warn.classList.remove('hidden');
        setSyncUI('offline', 'Belum Dikonfigurasi');
        showAuthGate();
        hideAppSplash();
        return;
      }

      // Langsung tampilkan aplikasi dari cache lokal jika sesi sebelumnya aktif
      // agar halaman login tidak berkedip saat browser di-refresh.
      let hasHint = false;
      try {
        localStorage.removeItem(AUTH_HINT_KEY);
        localStorage.removeItem(AUTH_EMAIL_KEY);
        hasHint = sessionStorage.getItem(AUTH_HINT_KEY) === '1';
        if (hasHint) {
          state.role = 'owner';
          hideAuthGate();
          setSyncUI('syncing', 'Memeriksa sesi...');
          render();
        }
      } catch (_) {}

      try {
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        fbAuth = firebase.auth();
        fbDb = firebase.firestore();
        if (firebase.auth.Auth && firebase.auth.Auth.Persistence) {
          fbAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION).catch(() => {});
        }
        fbAuth.onAuthStateChanged((user) => {
          if (!user) {
            fbUser = null;
            setAuthHint('');
            state.activeView = 'dashboard';
            try { saveState(); } catch (_) {}
            if (fbUnsub) { fbUnsub(); fbUnsub = null; }
            setSyncUI('offline', 'Belum Login');
            showAuthGate();
            hideAppSplash();
            return;
          }
          if (ALLOWED_OWNER_EMAIL && String(user.email || '').toLowerCase() !== ALLOWED_OWNER_EMAIL.trim().toLowerCase()) {
            setAuthHint('');
            fbAuth.signOut();
            setAuthError('Akses ditolak. Akun ini bukan pemilik yang diizinkan.');
            showAuthGate();
            hideAppSplash();
            return;
          }
          fbUser = user;
          setAuthHint(user.email || 'Owner');
          state.role = 'owner';
          if (!hasHint) {
            state.activeView = 'dashboard';
            try { saveState(); } catch (_) {}
          }
          hideAuthGate();
          setSyncUI('syncing', 'Memuat Cloud...');
          if (!hasHint) render();
          attachCloudListener(user);
          hideAppSplash();
        });
      } catch (e) {
        console.error('Gagal inisialisasi Firebase:', e);
        setAuthHint('');
        setAuthError('Inisialisasi Firebase gagal. Periksa objek FIREBASE_CONFIG Anda.');
        setSyncUI('error', 'Error Firebase');
        showAuthGate();
        hideAppSplash();
      }
    }

    // =========================================================================
    // CUSTOM INDONESIAN MONTH PICKER (GLOBAL UNTUK SEMUA <input type="month">)
    // =========================================================================
    (function initCustomMonthPicker() {
      const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const MONTHS_FULL_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      let pop = null;
      let activeInput = null;
      let viewYear = new Date().getFullYear();

      function ensurePopover() {
        if (pop) return pop;
        pop = document.createElement('div');
        pop.id = 'mcb-month-popover';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', 'Pilih Bulan dan Tahun');
        pop.addEventListener('pointerdown', (e) => e.stopPropagation());
        pop.addEventListener('click', (e) => e.stopPropagation());
        document.body.appendChild(pop);
        return pop;
      }

      function getCurrentYM() {
        try {
          if (typeof todayISO === 'function') return todayISO().slice(0, 7);
        } catch (_) {}
        const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
        return d.toISOString().slice(0, 7);
      }

      function closePicker() {
        if (!pop) return;
        pop.classList.remove('open');
        activeInput = null;
      }

      function applyValue(ym) {
        if (!activeInput) return;
        const target = activeInput;
        target.value = ym;
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        closePicker();
      }

      function renderPicker() {
        const el = ensurePopover();
        const curYM = getCurrentYM();
        const [curY, curM] = curYM.split('-').map(Number);
        const selVal = (activeInput && activeInput.value) || '';
        const [selY, selM] = /^\d{4}-\d{2}$/.test(selVal) ? selVal.split('-').map(Number) : [0, 0];

        el.innerHTML = `
          <div class="mcb-mp-head">
            <button type="button" class="mcb-mp-nav" data-mp-yr="-1" aria-label="Tahun sebelumnya">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <div class="mcb-mp-year-wrap">
              <span class="mcb-mp-year">${viewYear}</span>
              <span class="mcb-mp-sub">Pilih Bulan</span>
            </div>
            <button type="button" class="mcb-mp-nav" data-mp-yr="1" aria-label="Tahun berikutnya">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
          <div class="mcb-mp-grid">
            ${MONTHS_ID.map((mName, idx) => {
              const mNum = idx + 1;
              const isSel = selY === viewYear && selM === mNum;
              const isCur = curY === viewYear && curM === mNum;
              const cls = ['mcb-mp-cell', isSel ? 'is-selected' : '', (!isSel && isCur) ? 'is-current' : ''].filter(Boolean).join(' ');
              const val = `${viewYear}-${String(mNum).padStart(2, '0')}`;
              return `<button type="button" class="${cls}" data-mp-val="${val}" title="${MONTHS_FULL_ID[idx]} ${viewYear}">${mName}</button>`;
            }).join('')}
          </div>
          <div class="mcb-mp-foot">
            <button type="button" class="mcb-mp-foot-btn is-clear" data-mp-clear="1">Hapus</button>
            <button type="button" class="mcb-mp-foot-btn is-today" data-mp-today="1">Bulan Ini</button>
          </div>
        `;

        el.querySelectorAll('[data-mp-yr]').forEach(btn => {
          btn.addEventListener('click', () => {
            viewYear += Number(btn.dataset.mpYr);
            renderPicker();
          });
        });
        el.querySelectorAll('[data-mp-val]').forEach(btn => {
          btn.addEventListener('click', () => applyValue(btn.dataset.mpVal));
        });
        const clrBtn = el.querySelector('[data-mp-clear]');
        if (clrBtn) clrBtn.addEventListener('click', () => applyValue(''));
        const tdBtn = el.querySelector('[data-mp-today]');
        if (tdBtn) tdBtn.addEventListener('click', () => applyValue(curYM));
      }

      function positionPicker(input) {
        const el = ensurePopover();
        const rect = input.getBoundingClientRect();
        const pw = 272;
        const ph = 278;
        const pad = 10;

        let left = rect.left;
        if (left + pw > window.innerWidth - pad) left = window.innerWidth - pw - pad;
        if (left < pad) left = pad;

        let top = rect.bottom + 8;
        if (top + ph > window.innerHeight - pad && rect.top - ph - 8 > pad) {
          top = rect.top - ph - 8;
        }
        el.style.left = `${Math.round(left)}px`;
        el.style.top = `${Math.round(top)}px`;
      }

      function openPicker(input) {
        if (!input || input.disabled || input.readOnly) return;
        activeInput = input;
        const val = input.value || '';
        const curY = Number(getCurrentYM().slice(0, 4));
        viewYear = /^\d{4}-\d{2}$/.test(val) ? Number(val.slice(0, 4)) : curY;
        renderPicker();
        positionPicker(input);
        pop.classList.add('open');
      }

      document.addEventListener('click', (e) => {
        const inp = e.target.closest && e.target.closest('input[type="month"]');
        if (inp) {
          if (inp.disabled || inp.readOnly) return;
          e.preventDefault();
          e.stopPropagation();
          if (activeInput === inp && pop && pop.classList.contains('open')) {
            closePicker();
          } else {
            openPicker(inp);
          }
          return;
        }
        if (pop && pop.classList.contains('open') && !pop.contains(e.target)) {
          closePicker();
        }
      }, true);

      document.addEventListener('keydown', (e) => {
        const inp = e.target.closest && e.target.closest('input[type="month"]');
        if (inp && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
          if (inp.disabled || inp.readOnly) return;
          e.preventDefault();
          openPicker(inp);
          return;
        }
        if (e.key === 'Escape' && pop && pop.classList.contains('open')) {
          closePicker();
        }
      }, true);

      window.addEventListener('resize', () => { if (activeInput && pop && pop.classList.contains('open')) positionPicker(activeInput); });
      window.addEventListener('scroll', (e) => {
        if (pop && pop.classList.contains('open') && !pop.contains(e.target)) closePicker();
      }, true);
    })();

    // =========================================================================
    // CUSTOM INDONESIAN DATE PICKER (GLOBAL UNTUK SEMUA <input type="date">)
    // =========================================================================
    (function initCustomDatePicker() {
      const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const MONTHS_FULL_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      let pop = null;
      let activeInput = null;
      let viewYear = new Date().getFullYear();
      let viewMonth = new Date().getMonth(); // 0..11
      let mode = 'day'; // 'day' | 'month'

      function ensurePopover() {
        if (pop) return pop;
        pop = document.createElement('div');
        pop.id = 'mcb-date-popover';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', 'Pilih Tanggal');
        pop.addEventListener('pointerdown', (e) => e.stopPropagation());
        pop.addEventListener('click', (e) => e.stopPropagation());
        document.body.appendChild(pop);
        return pop;
      }

      function getTodayISO() {
        try {
          if (typeof todayISO === 'function') return todayISO();
        } catch (_) {}
        const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
        return d.toISOString().slice(0, 10);
      }

      function closePicker() {
        if (!pop) return;
        pop.classList.remove('open');
        activeInput = null;
        mode = 'day';
      }

      function applyValue(iso) {
        if (!activeInput) return;
        const target = activeInput;
        target.value = iso;
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
        closePicker();
      }

      function fmtISO(y, m0, d) {
        return `${y}-${String(m0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }

      function renderPicker() {
        const el = ensurePopover();
        const today = getTodayISO();
        const selVal = (activeInput && /^\d{4}-\d{2}-\d{2}$/.test(activeInput.value)) ? activeInput.value : '';

        if (mode === 'month') {
          el.innerHTML = `
            <div class="mcb-mp-head">
              <button type="button" class="mcb-mp-nav" data-dp-yr="-1" aria-label="Tahun sebelumnya">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <button type="button" class="mcb-dp-title-btn" data-dp-mode="day" title="Kembali ke kalender">
                <span class="mcb-mp-year">${viewYear}</span>
                <span class="mcb-mp-sub">Pilih Bulan</span>
              </button>
              <button type="button" class="mcb-mp-nav" data-dp-yr="1" aria-label="Tahun berikutnya">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </div>
            <div class="mcb-mp-grid">
              ${MONTHS_ID.map((mName, idx) => {
                const isSel = viewMonth === idx;
                return `<button type="button" class="mcb-mp-cell${isSel ? ' is-selected' : ''}" data-dp-m="${idx}">${mName}</button>`;
              }).join('')}
            </div>
            <div class="mcb-mp-foot">
              <button type="button" class="mcb-mp-foot-btn is-clear" data-dp-mode="day">Kembali</button>
              <button type="button" class="mcb-mp-foot-btn is-today" data-dp-today="1">Hari Ini</button>
            </div>
          `;
        } else {
          const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
          const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
          const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

          const cells = [];
          for (let i = firstDay - 1; i >= 0; i--) {
            const pm = viewMonth === 0 ? 11 : viewMonth - 1;
            const py = viewMonth === 0 ? viewYear - 1 : viewYear;
            const d = daysInPrev - i;
            const iso = fmtISO(py, pm, d);
            cells.push(`<button type="button" class="mcb-dp-cell is-muted${iso === selVal ? ' is-selected' : ''}" data-dp-val="${iso}">${d}</button>`);
          }
          for (let d = 1; d <= daysInMonth; d++) {
            const iso = fmtISO(viewYear, viewMonth, d);
            const isSel = iso === selVal;
            const isToday = iso === today;
            const isSun = new Date(viewYear, viewMonth, d).getDay() === 0;
            const cls = ['mcb-dp-cell', isSel ? 'is-selected' : '', (!isSel && isToday) ? 'is-today' : '', (!isSel && isSun) ? 'is-sun' : ''].filter(Boolean).join(' ');
            cells.push(`<button type="button" class="${cls}" data-dp-val="${iso}">${d}</button>`);
          }
          const rem = (7 - (cells.length % 7)) % 7;
          const totalNeeded = cells.length + rem < 42 ? 42 - cells.length : rem;
          for (let d = 1; d <= totalNeeded; d++) {
            const nm = viewMonth === 11 ? 0 : viewMonth + 1;
            const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
            const iso = fmtISO(ny, nm, d);
            cells.push(`<button type="button" class="mcb-dp-cell is-muted${iso === selVal ? ' is-selected' : ''}" data-dp-val="${iso}">${d}</button>`);
          }

          el.innerHTML = `
            <div class="mcb-mp-head">
              <button type="button" class="mcb-mp-nav" data-dp-mo="-1" aria-label="Bulan sebelumnya">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <button type="button" class="mcb-dp-title-btn" data-dp-mode="month" title="Klik untuk ganti bulan/tahun">
                <span class="mcb-mp-year" style="font-size:14.5px;">${MONTHS_FULL_ID[viewMonth]} ${viewYear}</span>
                <span class="mcb-mp-sub">Pilih Tanggal</span>
              </button>
              <button type="button" class="mcb-mp-nav" data-dp-mo="1" aria-label="Bulan berikutnya">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </button>
            </div>
            <div class="mcb-dp-dow">
              ${DAYS_ID.map((d, i) => `<span class="${i === 0 ? 'is-sun' : ''}">${d}</span>`).join('')}
            </div>
            <div class="mcb-dp-grid">
              ${cells.join('')}
            </div>
            <div class="mcb-mp-foot">
              <button type="button" class="mcb-mp-foot-btn is-clear" data-dp-clear="1">Hapus</button>
              <button type="button" class="mcb-mp-foot-btn is-today" data-dp-today="1">Hari Ini</button>
            </div>
          `;
        }

        el.querySelectorAll('[data-dp-mo]').forEach(btn => {
          btn.addEventListener('click', () => {
            viewMonth += Number(btn.dataset.dpMo);
            if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
            if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
            renderPicker();
          });
        });
        el.querySelectorAll('[data-dp-yr]').forEach(btn => {
          btn.addEventListener('click', () => {
            viewYear += Number(btn.dataset.dpYr);
            renderPicker();
          });
        });
        el.querySelectorAll('[data-dp-mode]').forEach(btn => {
          btn.addEventListener('click', () => {
            mode = btn.dataset.dpMode;
            renderPicker();
          });
        });
        el.querySelectorAll('[data-dp-m]').forEach(btn => {
          btn.addEventListener('click', () => {
            viewMonth = Number(btn.dataset.dpM);
            mode = 'day';
            renderPicker();
          });
        });
        el.querySelectorAll('[data-dp-val]').forEach(btn => {
          btn.addEventListener('click', () => applyValue(btn.dataset.dpVal));
        });
        const clr = el.querySelector('[data-dp-clear]');
        if (clr) clr.addEventListener('click', () => applyValue(''));
        const td = el.querySelector('[data-dp-today]');
        if (td) td.addEventListener('click', () => applyValue(today));
      }

      function positionPicker(input) {
        const el = ensurePopover();
        const rect = input.getBoundingClientRect();
        const pw = 296;
        const ph = 342;
        const pad = 10;

        let left = rect.left;
        if (left + pw > window.innerWidth - pad) left = window.innerWidth - pw - pad;
        if (left < pad) left = pad;

        let top = rect.bottom + 8;
        if (top + ph > window.innerHeight - pad && rect.top - ph - 8 > pad) {
          top = rect.top - ph - 8;
        }
        el.style.left = `${Math.round(left)}px`;
        el.style.top = `${Math.round(top)}px`;
      }

      function openPicker(input) {
        if (!input || input.disabled || input.readOnly) return;
        const mp = document.getElementById('mcb-month-popover');
        if (mp) mp.classList.remove('open');
        activeInput = input;
        mode = 'day';
        const val = /^\d{4}-\d{2}-\d{2}$/.test(input.value || '') ? input.value : getTodayISO();
        viewYear = Number(val.slice(0, 4));
        viewMonth = Number(val.slice(5, 7)) - 1;
        renderPicker();
        positionPicker(input);
        pop.classList.add('open');
      }

      document.addEventListener('click', (e) => {
        const inp = e.target.closest && e.target.closest('input[type="date"]');
        if (inp) {
          if (inp.disabled || inp.readOnly) return;
          e.preventDefault();
          e.stopPropagation();
          if (activeInput === inp && pop && pop.classList.contains('open')) {
            closePicker();
          } else {
            openPicker(inp);
          }
          return;
        }
        if (pop && pop.classList.contains('open') && !pop.contains(e.target)) {
          closePicker();
        }
      }, true);

      document.addEventListener('keydown', (e) => {
        const inp = e.target.closest && e.target.closest('input[type="date"]');
        if (inp && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
          if (inp.disabled || inp.readOnly) return;
          e.preventDefault();
          openPicker(inp);
          return;
        }
        if (e.key === 'Escape' && pop && pop.classList.contains('open')) {
          closePicker();
        }
      }, true);

      window.addEventListener('resize', () => { if (activeInput && pop && pop.classList.contains('open')) positionPicker(activeInput); });
      window.addEventListener('scroll', (e) => {
        if (pop && pop.classList.contains('open') && !pop.contains(e.target)) closePicker();
      }, true);
    })();

    initAuthAndApp();
