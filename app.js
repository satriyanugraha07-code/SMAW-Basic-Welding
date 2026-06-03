// ================= APPLICATION STATE =================
const state = {
  activeTab: 'dashboard',
  welderName: 'Siswa SMK',
  bestScore: null,
  
  // APD Game State
  apd: {
    helm: false,
    apron: false,
    'sarung-tangan': false,
    sepatu: false,
    respirator: false
  },
  apdLocked: true,

  // Selected Welding Parameters (Default values)
  params: {
    electrodeType: 'E6013',
    diameter: '2.6',
    ampere: 75,
    ampState: 'ideal', // 'low', 'ideal', 'high'
    travelAngle: 75
  }
};

// Workstation Component Data
const workstationData = {
  'mesin-las': {
    title: 'Mesin Las SMAW',
    badge: 'SUMBER TENAGA',
    desc: 'Mesin yang berfungsi mengubah energi listrik tegangan tinggi dari PLN menjadi tegangan rendah dengan arus listrik yang sangat tinggi untuk proses pengelasan. Mesin las dapat menghasilkan arus bolak-balik (AC) maupun searah (DC). Pada mesin DC, kabel dapat dipasang dalam dua cara polaritas: DCEP (kabel elektroda bermuatan positif untuk penembusan las yang dalam) atau DCEN (kabel elektroda bermuatan negatif untuk pengelasan plat tipis).',
    specs: [
      'Jenis Arus: Alternating Current (AC) / Direct Current (DC)',
      'Rentang Arus: 20 A - 200 A (dapat diatur sesuai diameter kawat las)',
      'Siklus Kerja (Duty Cycle): Menunjukkan waktu aktif mesin las (misal 60% artinya mesin aman digunakan selama 6 menit dari setiap 10 menit)'
    ],
    bgClass: 'mesin-las-bg'
  },
  'kabel-las': {
    title: 'Kabel Elektroda',
    badge: 'PENGANTAR ARUS (+)',
    desc: 'Kabel tembaga serabut tebal berisolasi khusus yang menyalurkan arus listrik pengelasan dari mesin las menuju ke pemegang elektroda. Kabel ini harus memiliki kelenturan yang tinggi agar memudahkan welder memanipulasi elektroda saat mengelas, serta dibungkus bahan isolasi karet tahan gesek dan cipratan api.',
    specs: [
      'Bahan Inti: Serabut tembaga murni densitas tinggi',
      'Fungsi K3: Terisolasi sempurna untuk mencegah tersetrum tegangan mesin',
      'Kapasitas Hantar Arus (KHA): Harus lebih besar dari arus maksimal pengelasan'
    ],
    bgClass: 'kabel-las-bg'
  },
  'kabel-massa': {
    title: 'Kabel Massa',
    badge: 'PENUTUP SIRKUIT (-)',
    desc: 'Kabel tembaga tebal yang menyalurkan arus kembali dari meja las atau benda kerja ke mesin las melalui klem massa. Tanpa kabel massa yang terhubung dengan kencang, rangkaian listrik las tidak akan terbentuk dan busur las tidak akan menyala sama sekali.',
    specs: [
      'Bahan Inti: Serabut tembaga murni fleksibel',
      'Warna Jaket Kabel: Biasanya berwarna hitam (ground)',
      'Ketentuan: Harus dicek secara berkala dari keretakan isolator kawat tembaga'
    ],
    bgClass: 'kabel-massa-bg'
  },
  'tang-las': {
    title: 'Pemegang Elektroda (Electrode Holder)',
    badge: 'TANG LAS',
    desc: 'Alat jepit khusus yang digunakan untuk memegang elektroda bersalutan secara erat. Bagian mulut jepitannya memiliki alur sudut (biasanya 45°, 90°, dan 180°) untuk menyesuaikan posisi kawat las. Gagang pemegang dilapisi bahan isolasi khusus (bakelit/ebonit) tahan panas ekstrim agar tangan welder terhindar dari panas las dan sengatan listrik.',
    specs: [
      'Bahan Isolasi: Plastik Bakelite tebal tahan api',
      'Kapasitas Arus: Umumnya 200 A - 500 A',
      'Perawatan: Mulut penjepit kuningan di dalam harus bersih dari karat agar kontak listrik sempurna'
    ],
    bgClass: 'tang-las-bg'
  },
  'elektroda': {
    title: 'Elektroda Bersalutan (Kawat Las)',
    badge: 'BAHAN TAMBAH & PELINDUNG',
    desc: 'Logam pengisi berbentuk kawat silinder yang dilapisi oleh campuran bahan kimia yang disebut salutan (flux). Selama pengelasan, kawat inti mencair mengisi celah sambungan, sementara salutan (flux) ikut terbakar membentuk gas pelindung (menghalangi udara luar mengoksidasi lasan) dan cairan terak (slag) yang membeku di atas manik las untuk melambatkan pendinginan.',
    specs: [
      'Bahan Salutan: Rutil, Selulosa, atau Hidrogen Rendah (Low Hydrogen)',
      'Identifikasi: Menggunakan kode klasifikasi AWS (contoh: E6013)',
      'Penyimpanan: Harus disimpan di tempat kering/oven pemanas khusus agar salutan tidak menyerap kelembapan udara'
    ],
    bgClass: 'elektroda-bg'
  },
  'klem-massa': {
    title: 'Klem Massa (Ground Clamp)',
    badge: 'PENGENCANG GROUNDING',
    desc: 'Alat penjepit bermulut tembaga/kuningan padat dilengkapi pegas kuat yang dipasang pada meja las atau langsung ke benda kerja. Fungsinya memastikan kontak listrik antara kabel massa dengan logam dasar terhubung dengan kencang dan konduktif tanpa hambatan listrik yang dapat melemahkan busur las.',
    specs: [
      'Bahan Kontak: Tembaga padat dengan daya hantar arus tinggi',
      'Kekuatan Pegas: Cukup kuat untuk menjepit plat besi tebal',
      'K3: Pemasangan yang longgar dapat menimbulkan percikan api liar pada titik klem massa'
    ],
    bgClass: 'klem-massa-bg'
  },
  'benda-kerja': {
    title: 'Benda Kerja (Logam Induk)',
    badge: 'PLAT BESI',
    desc: 'Logam dasar yang akan disambung melalui proses pencairan las. Dalam praktik SMK, benda kerja biasanya berupa plat baja karbon rendah (mild steel). Permukaan benda kerja harus dibersihkan secara teliti dari lapisan cat, karat, gemuk/oli, maupun sisa air sebelum dilas guna menghindari cacat las akibat perangkap gas dalam cairan besi.',
    specs: [
      'Bahan Utama: Mild Steel / Baja Karbon Rendah (St. 37 / ASTM A36)',
      'Persiapan Sambungan: Sambungan tumpul (butt joint) bersudut V, atau sambungan sudut (fillet)',
      'Pembersihan: Menggunakan sikat baja atau mesin gerinda tangan'
    ],
    bgClass: 'benda-kerja-bg'
  }
};

// Electrode Parameter Ranges Data
const parameterRanges = {
  '2.0': {
    min: 30, max: 60, idealMin: 40, idealMax: 50,
    headline: 'Elektroda 2.0 mm (Sangat Tipis)',
    msgLow: 'Ampere terlalu rendah! Elektroda akan terus-menerus menempel (lengket) pada plat besi, busur las tidak stabil, dan penetrasi las sangat dangkal sehingga sambungan rapuh.',
    msgHigh: 'Ampere terlalu tinggi! Plat besi tipis berisiko bolong (burn-through), percikan api las cair (spatter) berserakan parah, dan terjadi kikisan pinggir las (undercut).',
    msgIdeal: 'Ampere Ideal! Busur las menyala stabil, cairan las mengalir tenang dengan kedalaman penetrasi yang pas, dan hasil lasan memiliki rigi-rigi (wave) yang rapi.'
  },
  '2.6': {
    min: 60, max: 90, idealMin: 70, idealMax: 80,
    headline: 'Elektroda 2.6 mm (Ukuran Standar Praktik)',
    msgLow: 'Ampere terlalu rendah! Loncatan busur las lemah, kawat las sering mati tengah jalan, dan logam pengisi menumpuk tinggi di atas permukaan tanpa melebur dengan plat.',
    msgHigh: 'Ampere terlalu tinggi! Cairan las terlalu panas dan encer sehingga meluber liar, memicu terjadinya spatter berlebih yang mengotori plat, dan elektroda cepat gosong sebelum habis.',
    msgIdeal: 'Ampere Ideal! Keseimbangan panas sempurna. Busur mendesis rata seperti suara menggoreng telur. Pengelasan berjalan lancar dengan cacat las minimal.'
  },
  '3.2': {
    min: 90, max: 130, idealMin: 105, idealMax: 117,
    headline: 'Elektroda 3.2 mm (Ketebalan Medium)',
    msgLow: 'Ampere terlalu rendah! Panas tidak mampu mencairkan plat besi tebal, busur las mudah padam, dan terak las berisiko terjebak di dalam manik logam (slag inclusion).',
    msgHigh: 'Ampere terlalu tinggi! Kawah las melebar berlebih, busur menyembur keras sehingga memakan logam dasar di pinggiran las (cacat undercut) dan menghasilkan rongga udara.',
    msgIdeal: 'Ampere Ideal! Menghasilkan penetrasi las yang kokoh untuk sambungan sudut maupun tumpul. Rigi-rigi las terbentuk dengan lebar yang ideal dan rapi.'
  },
  '4.0': {
    min: 130, max: 190, idealMin: 150, idealMax: 170,
    headline: 'Elektroda 4.0 mm (Sangat Tebal)',
    msgLow: 'Ampere terlalu rendah! Kurang panas untuk mencairkan elektroda berdiameter tebal ini. Kawat las akan membeku menempel terus pada besi tanpa ada penetrasi.',
    msgHigh: 'Ampere terlalu tinggi! Hembusan busur las terlalu kuat, memicu spatter raksasa, asap las sangat tebal menggumpal, dan dapat merusak plat baja secara permanen.',
    msgIdeal: 'Ampere Ideal! Sempurna untuk pengelasan konstruksi berat/plat tebal. Laju pengisian logam sangat cepat, busur stabil bertenaga, dan penetrasi sangat dalam.'
  }
};

// ================= DOM CONTENT INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
  // Sync name input
  const nameInput = document.getElementById('welder-name-input');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      state.welderName = e.target.value.trim() || 'Siswa SMK';
    });
  }

  // Set up navigation listeners
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      if (tab === 'simulator' && state.apdLocked) {
        // Double check block
        return;
      }
      switchTab(tab);
    });
  });

  // Set up Workstation hotspot listeners
  const hotspots = document.querySelectorAll('.diagram-hotspot');
  hotspots.forEach(hotspot => {
    hotspot.addEventListener('click', () => {
      const itemKey = hotspot.getAttribute('data-item');
      showWorkstationDetail(itemKey);
    });
  });

  // Set up AWS Electrode code click explanations
  const codeParts = document.querySelectorAll('.code-part');
  codeParts.forEach(part => {
    part.addEventListener('click', () => {
      // Remove active from all
      codeParts.forEach(p => p.classList.remove('active'));
      // Add active to current
      part.classList.add('active');
      
      const explainKey = part.getAttribute('data-explain');
      showElectrodeExplanation(explainKey);
    });
  });

  // Set up Diameter selector buttons
  const diaBtns = document.querySelectorAll('.diameter-btn');
  diaBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diaBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const diaVal = btn.getAttribute('data-dia');
      state.params.diameter = diaVal;
      
      // Update slider bounds & value according to new diameter
      updateSliderBounds(diaVal);
    });
  });

  // Set up Ampere slider input listener
  const ampSlider = document.getElementById('ampere-slider');
  if (ampSlider) {
    ampSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      state.params.ampere = val;
      document.getElementById('ampere-val').innerText = `${val} A`;
      calculateParameterAnalysis();
    });
  }

  // Set up Electrode Type radios
  const typeRadios = document.querySelectorAll('input[name="electrode-type"]');
  typeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      state.params.electrodeType = radio.value;
      calculateParameterAnalysis();
    });
  });

  // Set up Simulator parameter sliders
  const simAngleSlider = document.getElementById('travel-angle-slider');
  if (simAngleSlider) {
    simAngleSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      state.params.travelAngle = val;
      document.getElementById('travel-angle-val').innerText = `${val}°`;
      
      // Update active parameters in sidebar
      document.getElementById('sim-active-angle').innerHTML = `${val}&deg;`;
    });
  }

  // Initialize
  resetAPD();
  updateSliderBounds(state.params.diameter);
});

// ================= NAVIGATION SYSTEM =================
function switchTab(tabId) {
  if (tabId === 'simulator' && state.apdLocked) {
    alert("K3 Belum Aman! Silakan pasang Alat Pelindung Diri (APD) secara lengkap terlebih dahulu di menu Game APD!");
    switchTab('apd');
    return;
  }

  // Hide all sections
  const sections = document.querySelectorAll('.content-section');
  sections.forEach(s => s.classList.remove('active'));

  // Show target section
  const targetSection = document.getElementById(`tab-${tabId}`);
  if (targetSection) {
    targetSection.classList.add('active');
  }

  // Update nav button active classes
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Headers
  const sectionTitles = {
    dashboard: { title: 'Dashboard Pembelajaran', subtitle: 'Selamat datang di Kelas Las Virtual SMAW' },
    workstation: { title: 'Stasiun Kerja SMAW', subtitle: 'Mengenal bagian dan rangkaian alat las busur listrik terlindung' },
    apd: { title: 'Game APD Keselamatan Kerja', subtitle: 'Lengkapi welder Anda dengan peralatan keselamatan kerja standar K3' },
    calculator: { title: 'Kalkulator Parameter Las', subtitle: 'Atur kombinasi elektroda dan arus listrik sebelum mengelas' },
    simulator: { title: 'Simulator Pengelasan Virtual', subtitle: 'Latihan pengelasan virtual dengan real-time feedback' }
  };

  const headerInfo = sectionTitles[tabId] || { title: 'E-Weld SMAW', subtitle: '' };
  document.getElementById('current-section-title').innerText = headerInfo.title;
  document.getElementById('current-section-subtitle').innerText = headerInfo.subtitle;

  state.activeTab = tabId;

  // Trigger special init if needed
  if (tabId === 'simulator') {
    // If simulator JS is ready, check/init canvas
    if (window.initSimulatorCanvas) {
      window.initSimulatorCanvas();
    }
  }
}

// ================= MODUL 1: WORKSTATION INFO =================
function showWorkstationDetail(itemKey) {
  const data = workstationData[itemKey];
  if (!data) return;

  const emptyState = document.getElementById('workstation-empty-state');
  const contentCard = document.getElementById('workstation-content-card');
  
  if (emptyState) emptyState.classList.add('hidden');
  if (contentCard) contentCard.classList.remove('hidden');

  document.getElementById('info-badge').innerText = data.badge;
  document.getElementById('info-title').innerText = data.title;
  document.getElementById('info-description').innerText = data.desc;
  
  // Set image placeholder or render visually
  const imgBox = document.getElementById('info-image');
  imgBox.className = `info-image-placeholder ${data.bgClass}`;
  imgBox.innerHTML = `<span>[Visual: ${data.title}]</span>`;

  // Specs list
  const specsList = document.getElementById('info-specs');
  specsList.innerHTML = '';
  data.specs.forEach(spec => {
    const li = document.createElement('li');
    li.innerText = spec;
    specsList.appendChild(li);
  });
}

// ================= MODUL 2: GAME APD (K3) =================
function equipAPD(itemKey) {
  if (state.apd[itemKey] !== undefined) {
    state.apd[itemKey] = true;
    
    // Highlight Wardrobe card
    const card = document.getElementById(`card-apd-${itemKey}`);
    if (card) {
      card.classList.add('equipped');
      const btn = card.querySelector('.btn-equip');
      if (btn) btn.innerText = 'Dipasang';
    }

    // Toggle SVG visibility
    const layer = document.getElementById(`layer-${itemKey}`);
    if (layer) {
      layer.classList.remove('hidden');
    }

    // Update Checklist item
    const checkLi = document.getElementById(`check-${itemKey}`);
    if (checkLi) {
      checkLi.classList.add('valid');
      checkLi.querySelector('.check-icon').innerText = '✓';
    }

    playUISound('equip');
    checkAPDComplete();
  }
}

function equipDangerousItem(itemKey) {
  playUISound('alert');
  if (itemKey === 'sandal') {
    alert("⚠️ TINDAKAN BERBAHAYA! Sandal jepit tidak boleh dipakai di area pengelasan. Kaki Anda berisiko tinggi terkena tetesan slag baja cair bersuhu 1500°C yang dapat merusak kulit hingga ke tulang, serta bahaya sengatan arus listrik langsung dari tanah lembap!");
  } else if (itemKey === 'topi') {
    alert("⚠️ PERALATAN TIDAK LAYAK! Topi Koboi tidak memiliki perlindungan kaca filter gelap nomor 10-11. Melihat busur listrik las SMAW tanpa topeng las khusus akan membuat mata terkena radiasi sinar ultra-violet & infra-merah kuat yang mengakibatkan cacat mata permanen (Arc Eye / Mata Gosong)!");
  }
}

function resetAPD() {
  for (let key in state.apd) {
    state.apd[key] = false;
    
    // Reset Wardrobe cards
    const card = document.getElementById(`card-apd-${key}`);
    if (card) {
      card.classList.remove('equipped');
      const btn = card.querySelector('.btn-equip');
      if (btn) btn.innerText = 'Pasang';
    }

    // Hide SVG layers
    const layer = document.getElementById(`layer-${key}`);
    if (layer) {
      layer.classList.add('hidden');
    }

    // Reset Checklist items
    const checkLi = document.getElementById(`check-${key}`);
    if (checkLi) {
      checkLi.classList.remove('valid');
      checkLi.querySelector('.check-icon').innerText = 'X';
    }
  }

  // Lock Simulator tab again
  state.apdLocked = true;
  const simNav = document.getElementById('nav-simulator');
  if (simNav) {
    simNav.disabled = true;
    simNav.classList.add('locked');
  }

  // Reset status displays
  document.getElementById('status-safety').innerText = 'BELUM AMAN';
  document.getElementById('status-safety').className = 'value text-red';
  document.getElementById('apd-nav-badge').innerText = 'X';
  document.getElementById('apd-nav-badge').className = 'status-badge badge-missing';
  
  // Lock simulator UI
  const lockOverlay = document.getElementById('sim-lock-overlay');
  if (lockOverlay) lockOverlay.classList.remove('hidden');

  // Update Link Dashboard
  document.getElementById('dashboard-simulator-link').innerText = 'Buka Simulator (Terkunci) 🔒';
}

function checkAPDComplete() {
  let allEquipped = true;
  for (let key in state.apd) {
    if (!state.apd[key]) {
      allEquipped = false;
      break;
    }
  }
  return allEquipped;
}

function validateAPD() {
  const complete = checkAPDComplete();
  
  if (complete) {
    state.apdLocked = false;
    
    // Unlock Simulator Tab in Sidebar
    const simNav = document.getElementById('nav-simulator');
    if (simNav) {
      simNav.disabled = false;
      simNav.classList.remove('locked');
    }

    // Update Header Status
    document.getElementById('status-safety').innerText = 'AMAN (LENGKAP)';
    document.getElementById('status-safety').className = 'value text-green';
    
    // Update Badge in Sidebar
    const badge = document.getElementById('apd-nav-badge');
    badge.innerText = '✓';
    badge.className = 'status-badge badge-equipped';

    // Remove lock overlay on Simulator
    const lockOverlay = document.getElementById('sim-lock-overlay');
    if (lockOverlay) lockOverlay.classList.add('hidden');

    // Update Link Dashboard
    document.getElementById('dashboard-simulator-link').innerText = 'Buka Simulator &rarr;';

    playUISound('success');
    
    // Ask if want to go to simulator
    if (confirm("Selamat! Perlengkapan APD K3 Anda telah teruji layak dan aman. Akses simulator pengelasan virtual telah dibuka. Apakah Anda ingin langsung masuk ke tab Simulator Las?")) {
      switchTab('simulator');
    }
  } else {
    // Show missing items alert
    const missing = [];
    if (!state.apd.helm) missing.push("Topeng Las");
    if (!state.apd.apron) missing.push("Apron Kulit");
    if (!state.apd['sarung-tangan']) missing.push("Sarung Tangan Kulit");
    if (!state.apd.sepatu) missing.push("Sepatu Safety");
    if (!state.apd.respirator) missing.push("Masker Respirator");
    
    alert(`⚠️ K3 KESELAMATAN KERJA DITOLAK!\n\nAnda belum melengkapi APD penting berikut:\n- ${missing.join('\n- ')}\n\nLengkapi welder Anda agar aman dari kecelakaan kerja!`);
    playUISound('alert');
  }
}

// ================= MODUL 3: PARAMETER CALCULATOR =================
function showElectrodeExplanation(partKey) {
  const box = document.getElementById('electrode-explanation-box');
  if (!box) return;

  const explanations = {
    e: {
      title: 'E = Elektroda (Electrode)',
      desc: 'Menunjukkan bahwa kawat ini adalah elektroda terbungkus/bersalutan flux yang dirancang untuk pengelasan busur listrik manual (Shielded Metal Arc Welding).'
    },
    strength: {
      title: '60 = Kekuatan Tarik Minimum (Tensile Strength)',
      desc: 'Dua angka pertama menunjukkan kekuatan tarik minimum dari logam hasil lasan, dikalikan dengan 1.000 psi. Kode "60" berarti kekuatan tarik minimumnya adalah 60.000 psi (~42 kg/mm²). Jika kodenya "70" (seperti E7018), kekuatannya adalah 70.000 psi, sangat ideal untuk mengelas tangki tekanan tinggi, bejana tekan, dan jembatan baja.'
    },
    position: {
      title: '1 = Posisi Pengelasan (Welding Position)',
      desc: 'Angka ketiga ini mengklasifikasikan posisi pengelasan yang diperbolehkan:\n- 1: Dapat digunakan untuk semua posisi (Flat, Horizontal, Vertikal, Overhead).\n- 2: Hanya dapat digunakan untuk pengelasan posisi Datar (Flat) dan horizontal sudut (Fillet).'
    },
    coating: {
      title: '3 = Jenis Salutan (Flux Coating) & Arus Kerja',
      desc: 'Angka terakhir menunjukkan bahan kimia salutan (flux) dan karakteristik arus listrik:\n- Kode 3 (misal E6013): Berisi salutan Rutil Kalium tinggi. Karakteristik busurnya halus, percikan sedikit, penetrasinya dangkal-sedang, dan dapat dijalankan pada arus AC maupun DC (kutub positif maupun negatif). Sangat populer di sekolah SMK.\n- Kode 8 (misal E7018): Berisi salutan Hidrogen Rendah (Low Hydrogen) dan serbuk besi. Busur las sangat stabil, penetrasi dalam, hasil lasan memiliki keuletan tinggi dan bebas risiko retak dingin. Hanya berjalan optimal pada arus DC polaritas positif (DCEP).'
    }
  };

  const info = explanations[partKey];
  if (info) {
    box.innerHTML = `
      <h4>${info.title}</h4>
      <p style="white-space: pre-line;">${info.desc}</p>
    `;
  }
}

function updateSliderBounds(dia) {
  const bounds = parameterRanges[dia];
  const slider = document.getElementById('ampere-slider');
  
  if (bounds && slider) {
    slider.min = bounds.min;
    slider.max = bounds.max;
    
    // Set slider value to middle of ideal range
    const defaultAmp = Math.round((bounds.idealMin + bounds.idealMax) / 2);
    slider.value = defaultAmp;
    state.params.ampere = defaultAmp;
    document.getElementById('ampere-val').innerText = `${defaultAmp} A`;
    
    // Update labels in slider min max indicator
    const limits = document.querySelector('.slider-limits');
    if (limits) {
      limits.children[0].innerText = `Min: ${bounds.min} A`;
      limits.children[1].innerText = `Max: ${bounds.max} A`;
    }
    
    calculateParameterAnalysis();
  }
}

function calculateParameterAnalysis() {
  const dia = state.params.diameter;
  const bounds = parameterRanges[dia];
  const currentAmp = state.params.ampere;
  
  if (!bounds) return;

  const needle = document.getElementById('needle');
  const statusDisplay = document.getElementById('feedback-status');
  const headline = document.getElementById('feedback-headline');
  const text = document.getElementById('feedback-text');

  // 1. Calculate Gauge needle rotation angle (-90deg to +90deg)
  const range = bounds.max - bounds.min;
  const pct = (currentAmp - bounds.min) / range;
  const angle = -90 + (pct * 180);
  
  if (needle) {
    needle.style.transform = `rotate(${angle}deg)`;
  }

  // 2. Classify state and update text info
  let ampState = 'ideal';
  let statusText = 'AMPERE IDEAL';
  let statusClass = 'feedback-status status-ideal';
  let bodyText = bounds.msgIdeal;

  if (currentAmp < bounds.idealMin) {
    ampState = 'low';
    statusText = 'AMPERE TERLALU RENDAH';
    statusClass = 'feedback-status status-too-low';
    bodyText = bounds.msgLow;
  } else if (currentAmp > bounds.idealMax) {
    ampState = 'high';
    statusText = 'AMPERE TERLALU TINGGI';
    statusClass = 'feedback-status status-too-high';
    bodyText = bounds.msgHigh;
  }

  state.params.ampState = ampState;

  if (statusDisplay) {
    statusDisplay.innerText = statusText;
    statusDisplay.className = statusClass;
  }
  
  if (headline) {
    headline.innerText = `${bounds.headline} - Arus ${currentAmp} A`;
  }
  
  if (text) {
    text.innerText = bodyText;
  }
}

function applyParamsToSimulator() {
  // Sync to active simulator variables
  document.getElementById('sim-active-electrode').innerText = state.params.electrodeType;
  document.getElementById('sim-active-dia').innerText = `${state.params.diameter} mm`;
  document.getElementById('sim-active-amp').innerText = `${state.params.ampere} A`;
  
  playUISound('success');
  
  // Switch to simulator tab
  switchTab('simulator');
}

// ================= AUDIO FEEDBACK SYSTEM (WEB AUDIO API) =================
let audioCtx = null;
let humOsc = null;
let humGain = null;
let crackleSource = null;
let crackleGain = null;

// Initialize Audio Context on first user click to satisfy browser security
function initAudio() {
  if (audioCtx) return;
  
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
    
    // 1. Create Electric Hum (50Hz and 100Hz harmonics)
    humOsc = audioCtx.createOscillator();
    const humOsc2 = audioCtx.createOscillator();
    humGain = audioCtx.createGain();
    
    humOsc.type = 'sawtooth';
    humOsc.frequency.setValueAtTime(50, audioCtx.currentTime); // 50 Hz base frequency
    humOsc2.type = 'sine';
    humOsc2.frequency.setValueAtTime(100, audioCtx.currentTime); // 100 Hz harmonic
    
    const humFilter = audioCtx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(120, audioCtx.currentTime);
    
    // Connect hum nodes
    humOsc.connect(humFilter);
    humOsc2.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(audioCtx.destination);
    
    humGain.gain.setValueAtTime(0.0, audioCtx.currentTime); // Silent initially
    
    humOsc.start();
    humOsc2.start();

    // 2. Synthesize Crackling Sparks sound via Audio Worklet or custom white noise with envelope generator
    // We will generate buffer noise for quick responsive sputtering
    const bufferSize = audioCtx.sampleRate * 2; // 2 seconds
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    
    crackleSource = audioCtx.createBufferSource();
    crackleSource.buffer = noiseBuffer;
    crackleSource.loop = true;
    
    const crackleFilter = audioCtx.createBiquadFilter();
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.setValueAtTime(1000, audioCtx.currentTime);
    crackleFilter.Q.setValueAtTime(3.0, audioCtx.currentTime);
    
    crackleGain = audioCtx.createGain();
    crackleGain.gain.setValueAtTime(0.0, audioCtx.currentTime); // Silent initially
    
    crackleSource.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(audioCtx.destination);
    
    crackleSource.start();
  } catch (e) {
    console.warn("Web Audio API not supported on this browser:", e);
  }
}

// Control sound during simulation
// state: 'off', 'ideal', 'too-far' (long arc), 'menempel' (short circuit)
function setWeldingSound(status) {
  if (!state.apd.helm) return; // safety check
  initAudio();
  
  if (!audioCtx) return;
  
  // Ensure Audio Context is running (user interactions might suspend it)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const toggleSound = document.getElementById('toggle-weld-sound').checked;
  if (!toggleSound) {
    status = 'off';
  }

  const now = audioCtx.currentTime;
  
  switch(status) {
    case 'ideal':
      // Steady sizzling sound and mild electric hum
      humGain.gain.setTargetAtTime(0.12, now, 0.05);
      crackleGain.gain.setTargetAtTime(0.18, now, 0.05);
      break;
      
    case 'too-far':
      // Slower, louder snapping pops, low frequency hum is weaker
      humGain.gain.setTargetAtTime(0.06, now, 0.1);
      crackleGain.gain.setTargetAtTime(0.28, now, 0.05); // louder but we can modulate frequency to sound crackly
      break;
      
    case 'menempel':
      // Loud hum (high short circuit current), no spark crackle at all
      humGain.gain.setTargetAtTime(0.35, now, 0.02);
      crackleGain.gain.setTargetAtTime(0.0, now, 0.02);
      break;
      
    case 'off':
    default:
      // Turn off audio
      if (humGain) humGain.gain.setTargetAtTime(0.0, now, 0.05);
      if (crackleGain) crackleGain.gain.setTargetAtTime(0.0, now, 0.05);
      break;
  }
}

// Basic sound generator for UI buttons clicks
function playUISound(type) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new (AudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    if (type === 'equip') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.22);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'alert') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(250, now);
      osc.frequency.linearRampToValueAtTime(150, now + 0.2);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'clink') { // Palu terak sound
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1800, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'brush') { // Sikat baja scratch
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(100, now);
      gain.gain.setValueAtTime(0.03, now);
      // Generate some white noise click for scratch feel
      gain.gain.linearRampToValueAtTime(0, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch(e) {}
}

// Make functions available globally
window.switchTab = switchTab;
window.state = state;
window.equipAPD = equipAPD;
window.equipDangerousItem = equipDangerousItem;
window.resetAPD = resetAPD;
window.validateAPD = validateAPD;
window.applyParamsToSimulator = applyParamsToSimulator;
window.setWeldingSound = setWeldingSound;
window.playUISound = playUISound;
