/* =========================================================
   SCRIPT.JS - 10 MENU PER HALAMAN + GUNUNG BERAPI 3D HD
   ========================================================= */

// 1. SINKRONISASI NAMA PENGGUNA DARI LOGIN.HTML
(function initUserPill() {
  const pill = document.getElementById('user-pill');
  const saved = localStorage.getItem('merapi_active_user');
  if (pill && saved) {
    try {
      const user = JSON.parse(saved);
      if (user.fullname) pill.textContent = `👤 ${user.fullname} · Keluar`;
    } catch (e) {}
  }
})();

// 2. NAVIGASI 10 MENU PER HALAMAN (HANYA 1 HALAMAN TAMPIL)
function navigatePage(pageId) {
  document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
  const target = document.getElementById(`page-${pageId}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-btn[data-page]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageId);
  });

  document.getElementById('nav-menu-strip').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileNav() {
  document.getElementById('nav-menu-strip').classList.toggle('open');
}

// 3. PENCARIAN CEPAT & CTRL + K
function focusHeroSearch() {
  navigatePage('beranda');
  setTimeout(() => {
    const inp = document.getElementById('hero-search-input');
    if (inp) inp.focus();
  }, 80);
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    focusHeroSearch();
  }
});

function routeByKeyword(raw) {
  const q = raw.toLowerCase().trim();
  if (!q) return;
  if (q.includes('tujuan') || q.includes('identitas') || q.includes('capaian')) {
    navigatePage('identitas');
  } else if (q.includes('konsep')) {
    navigatePage('konsep');
  } else if (q.includes('kubah') || q.includes('erupsi')) {
    navigatePage('materi');
    jumpToSlide(0);
  } else if (q.includes('lahar') || q.includes('hujan')) {
    navigatePage('materi');
    jumpToSlide(1);
  } else if (q.includes('krb') || q.includes('peta') || q.includes('gendol')) {
    navigatePage('geospasial');
  } else if (q.includes('awan panas') || q.includes('wedhus') || q.includes('audio') || q.includes('video')) {
    navigatePage('multimedia');
  } else if (q.includes('kasus') || q.includes('investigasi') || q.includes('argumen')) {
    navigatePage('aktivitas');
  } else if (q.includes('kuis') || q.includes('evaluasi') || q.includes('soal')) {
    navigatePage('evaluasi');
  } else if (q.includes('referensi') || q.includes('sumber')) {
    navigatePage('referensi');
  } else if (q.includes('profil') || q.includes('pengembang')) {
    navigatePage('profil');
  } else {
    navigatePage('materi');
  }
}

function handleTopicSearch(event) {
  event.preventDefault();
  routeByKeyword(document.getElementById('hero-search-input').value);
}

function handleFooterSearch(event) {
  event.preventDefault();
  routeByKeyword(document.getElementById('footer-search-input').value);
}

function quickJumpTopic(topic) {
  routeByKeyword(topic);
}

// =========================================================
// 4. ENGINE GUNUNG BERAPI 3D HD INTERAKTIF (THREE.JS WEBGL)
// =========================================================
let volcanoAutoSpin = true;
let eruptionHighMode = true;
let volcanoControlsState;

function initVolcano3D() {
  const container = document.getElementById('volcano-3d-viewport');
  if (!container || typeof THREE === 'undefined') return;

  const width = container.clientWidth || 520;
  const height = container.clientHeight || 325;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b192c, 0.045);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 4.4, 8.6);
  camera.lookAt(0, 1.1, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x94a3b8, 0.85));

  const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
  sunLight.position.set(6, 10, 7);
  scene.add(sunLight);

  const craterLight = new THREE.PointLight(0xff4500, 3.2, 8);
  craterLight.position.set(0, 2.75, 0);
  scene.add(craterLight);

  const volcanoGroup = new THREE.Group();
  scene.add(volcanoGroup);

  const geo = new THREE.PlaneGeometry(9.2, 9.2, 128, 128);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = [];

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.sqrt(x * x + z * z);
    const angle = Math.atan2(z, x);

    const gullies = Math.sin(angle * 7) * 0.11 + Math.cos(angle * 13) * 0.05;
    let y = 3.1 * Math.exp(-0.24 * r * r) + gullies * Math.min(r * 0.45, 1.1);
    if (r < 0.62) y -= (0.62 - r) * 1.15;
    pos.setY(i, Math.max(0, y));

    const c = new THREE.Color();
    if (r < 0.45 && y > 2.1) c.setHex(0xea580c);
    else if (y > 1.75) c.setHex(0x475569);
    else if (y > 0.75) c.setHex(0x166534);
    else c.setHex(0x14532d);
    colors.push(c.r, c.g, c.b);
  }

  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  volcanoGroup.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.08
  })));

  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xff5500,
    emissive: 0xff3b00,
    emissiveIntensity: 1.5,
    roughness: 0.4
  });
  const lavaDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), domeMat);
  lavaDome.position.set(0, 2.48, 0);
  lavaDome.scale.set(1.15, 0.75, 1.15);
  volcanoGroup.add(lavaDome);

  const smokeGroup = new THREE.Group();
  volcanoGroup.add(smokeGroup);
  const smokeParticles = [];
  const smokeGeo = new THREE.DodecahedronGeometry(0.18, 1);

  for (let i = 0; i < 55; i++) {
    const isEmber = i % 7 === 0;
    const mesh = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({
      color: isEmber ? 0xfb923c : 0xcbd5e1,
      transparent: true,
      opacity: isEmber ? 0.85 : 0.35
    }));
    smokeParticles.push({
      mesh,
      progress: Math.random(),
      speed: 0.004 + Math.random() * 0.005,
      driftX: (Math.random() - 0.5) * 0.9,
      driftZ: (Math.random() - 0.5) * 0.9,
      isEmber
    });
    smokeGroup.add(mesh);
  }

  let isDragging = false, prevX = 0, prevY = 0;
  volcanoControlsState = { rotY: 0.4, rotX: 0.05, zoomZ: 8.6 };

  container.addEventListener('pointerdown', e => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', e => {
    if (!isDragging) return;
    volcanoControlsState.rotY += (e.clientX - prevX) * 0.01;
    volcanoControlsState.rotX = Math.max(-0.25, Math.min(0.42, volcanoControlsState.rotX + (e.clientY - prevY) * 0.006));
    prevX = e.clientX;
    prevY = e.clientY;
  });
  container.addEventListener('wheel', e => {
    e.preventDefault();
    volcanoControlsState.zoomZ = Math.max(5.5, Math.min(11.5, volcanoControlsState.zoomZ + e.deltaY * 0.004));
  }, { passive: false });

  let clock = 0;
  function animate() {
    requestAnimationFrame(animate);
    clock += 0.03;
    if (volcanoAutoSpin && !isDragging) volcanoControlsState.rotY += 0.0055;

    volcanoGroup.rotation.y = volcanoControlsState.rotY;
    volcanoGroup.rotation.x = volcanoControlsState.rotX;
    camera.position.z += (volcanoControlsState.zoomZ - camera.position.z) * 0.1;

    domeMat.emissiveIntensity = eruptionHighMode ? (1.4 + Math.sin(clock * 2.5) * 0.55) : 0.45;
    craterLight.intensity = eruptionHighMode ? (2.8 + Math.sin(clock * 2.5) * 1.1) : 0.8;

    smokeParticles.forEach(p => {
      p.progress += p.speed * (eruptionHighMode ? 1.35 : 0.65);
      if (p.progress > 1) p.progress = 0;
      const h = p.progress * (eruptionHighMode ? 2.5 : 1.4);
      p.mesh.position.set(p.driftX * p.progress * 1.3, 2.55 + h, p.driftZ * p.progress * 1.3);
      const scale = p.isEmber ? (0.35 * (1 - p.progress)) : (0.55 + p.progress * 1.65);
      p.mesh.scale.set(scale, scale, scale);
      p.mesh.material.opacity = (1 - p.progress) * (p.isEmber ? 0.9 : 0.36);
    });

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (w && h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  });
}

function toggleVolcanoSpin() {
  volcanoAutoSpin = !volcanoAutoSpin;
  const btn = document.getElementById('btn-auto-spin');
  btn.textContent = volcanoAutoSpin ? '🔄 Gerak Otomatis: ON' : '⏸️ Gerak Otomatis: OFF';
  btn.classList.toggle('active', volcanoAutoSpin);
}

function toggleEruptionMode() {
  eruptionHighMode = !eruptionHighMode;
  const btn = document.getElementById('btn-eruption-mode');
  btn.textContent = eruptionHighMode ? '🌋 Mode: Siaga (Lava Aktif)' : '🟢 Mode: Normal (Tenang)';
}

function resetVolcanoCamera() {
  if (volcanoControlsState) {
    volcanoControlsState.rotY = 0.4;
    volcanoControlsState.rotX = 0.05;
    volcanoControlsState.zoomZ = 8.6;
  }
}

// =========================================================
// 5. PETA KONSEP, MATERI SLIDE, PETA KRB, INVESTIGASI & KUIS
// =========================================================
const conceptTexts = [
  '<strong>01. Dinamika Vulkanik:</strong> Gunung Merapi bertipe strato dengan magma andesitik-basaltik kental yang membentuk kubah lava di puncak. Runtuhan kubah lava memicu awan panas guguran (<em>wedhus gembel</em>) menuruni lembah sungai berkecepatan >100 km/jam.',
  '<strong>02. Zonasi Spasial (KRB):</strong> PVMBG membagi lereng Merapi menjadi KRB III (sangat berbahaya dekat puncak & hulu sungai), KRB II (potensi awan panas & lontaran batu), serta KRB I (potensi banjir lahar dingin di bantaran sungai).',
  '<strong>03. Peringatan Dini:</strong> Pemantauan seismik, deformasi (EDM/tiltmeter), dan geokimia gas menentukan 4 level status: Normal (I), Waspada (II), Siaga (III), dan Awas (IV).',
  '<strong>04. Ketangguhan Warga:</strong> Program <em>Sister Village</em> memasangkan desa di KRB III dengan desa penyangga aman sebelum erupsi terjadi, didukung Sabo Dam dan Tas Siaga Bencana 72 jam.'
];

function selectConcept(idx, el) {
  document.querySelectorAll('.concept-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('concept-detail').innerHTML = conceptTexts[idx];
}

const slides = [
  {
    title: 'Slide 1: Karakteristik Erupsi Tipe Merapi',
    html: `<p>Gunung Merapi (2.968 mdpl) memiliki tipe erupsi khas (<em>Merapi-type eruption</em>) akibat magma kental yang menyumbat kawah.</p>
           <ul>
             <li><strong>Pertumbuhan Kubah Lava:</strong> Magma membentuk kubah lava labil di puncak kawah.</li>
             <li><strong>Awan Panas Guguran:</strong> Runtuhan kubah meluncurkan gas panas dan material piroklastik berkecepatan >100 km/jam.</li>
           </ul>`
  },
  {
    title: 'Slide 2: Ancaman Sekunder Banjir Lahar Hujan',
    html: `<p>Bahaya Merapi berlanjut saat musim hujan karena jutaan meter kubik material vulkanik mengendap di lereng atas.</p>
           <ul>
             <li><strong>Mekanisme Aliran:</strong> Hujan deras di puncak menggerus abu dan pasir menjadi aliran lumpur pekat.</li>
             <li><strong>Koridor Sungai:</strong> Kali Gendol, Kali Kuning, Kali Boyong, dan Kali Krasak menjadi jalur utama lahar dingin.</li>
           </ul>`
  },
  {
    title: 'Slide 3: Zonasi Kawasan Rawan Bencana (KRB)',
    html: `<p>Peta KRB menjadi pedoman tata ruang dan batas evakuasi resmi PVMBG:</p>
           <ul>
             <li><strong>KRB III (Merah Tua):</strong> Kawasan puncak & hulu sungai; terlarang untuk hunian tetap.</li>
             <li><strong>KRB II (Oranye):</strong> Berpotensi terlanda awan panas & lontaran batu pijar.</li>
             <li><strong>KRB I (Kuning):</strong> Bantaran sungai hilir yang berpotensi terlanda banjir lahar hujan.</li>
           </ul>`
  },
  {
    title: 'Slide 4: Mitigasi Struktural & Sister Village',
    html: `<p>Pengurangan risiko bencana Merapi memadukan infrastruktur fisik dan kesiapsiagaan komunitas:</p>
           <ul>
             <li><strong>Mitigasi Struktural:</strong> Pembangunan <em>Sabo Dam</em> penahan sedimen lahar di alur sungai.</li>
             <li><strong>Mitigasi Nonstruktural:</strong> Kemitraan desa penyangga (<em>Sister Village</em>) dan pemantauan telemetri 24 jam BPPTKG.</li>
           </ul>`
  }
];
let slideIdx = 0;

function renderSlide() {
  document.getElementById('slide-counter').textContent = `Slide ${slideIdx + 1} dari ${slides.length}`;
  document.getElementById('slide-body').innerHTML = `<h3>${slides[slideIdx].title}</h3>${slides[slideIdx].html}`;
  document.getElementById('prev-slide').disabled = slideIdx === 0;
  document.getElementById('next-slide').disabled = slideIdx === slides.length - 1;
}

function changeSlide(step) {
  slideIdx = Math.max(0, Math.min(slides.length - 1, slideIdx + step));
  renderSlide();
}

function jumpToSlide(idx) {
  slideIdx = idx;
  renderSlide();
}

let scaleVal = 1;
function toggleLayer(id, visible) {
  const el = document.getElementById(id);
  if (el) el.style.display = visible ? 'inline' : 'none';
}
function zoomMap(delta) {
  scaleVal = Math.max(1, Math.min(1.75, scaleVal + delta));
  document.getElementById('krb-svg').style.transform = `scale(${scaleVal})`;
}
function resetZoom() {
  scaleVal = 1;
  document.getElementById('krb-svg').style.transform = 'scale(1)';
}
function inspectFeature(title, desc) {
  document.getElementById('gis-inspector').innerHTML = `
    <span class="insp-tag">Pola Ruang Terpilih</span>
    <h4 style="margin:4px 0;">${title}</h4>
    <p>${desc}</p>
  `;
}

function verifyCase(num) {
  const val = document.getElementById(`case-${num}`).value;
  const fb = document.getElementById(`case-${num}-fb`);
  if (!val) return alert('Pilih salah satu keputusan terlebih dahulu.');
  fb.classList.remove('hidden');

  if (num === 1) {
    fb.innerHTML = val === 'ok'
      ? '<strong>✅ Bukti Terverifikasi:</strong> Bantaran Kali Gendol pada jarak 11 km masuk <strong>KRB I</strong>. Hujan lebat di puncak memicu banjir lahar dingin meskipun di hilir cerah.'
      : '<strong>⚠️ Kurang Tepat:</strong> Banjir lahar dingin dikendalikan oleh curah hujan di puncak Merapi, bukan cuaca di desa hilir.';
  } else {
    fb.innerHTML = val === 'ok'
      ? '<strong>✅ Bukti Terverifikasi:</strong> Radius 4,2 km di sektor bukaan kawah masuk <strong>KRB III</strong>. Kelompok rentan wajib dievakuasi lebih awal ke desa penyangga (<em>Sister Village</em>).'
      : '<strong>⚠️ Berbahaya:</strong> Awan panas guguran meluncur >100 km/jam sehingga tidak menyisakan waktu evakuasi mendadak.';
  }
}

function submitArgument() {
  const txt = document.getElementById('student-argument').value.trim();
  const fb = document.getElementById('argument-feedback');
  if (txt.length < 20) {
    return alert('Tuliskan argumen berbasis bukti spasial minimal 1 kalimat lengkap.');
  }
  fb.classList.remove('hidden');
  fb.innerHTML = `
    <strong>✅ Argumen Berbasis Bukti Tersimpan!</strong>
    <p style="margin-top:4px;"><em>Ringkasan Pembahasan:</em> Sungai yang berhulu di puncak Merapi (Kali Gendol, Boyong, Kuning, Krasak) berfungsi sebagai koridor alami luncuran awan panas (KRB III/II) dan aliran banjir lahar hujan (KRB I), sehingga permukiman wajib menjaga sempadan aman di luar zona bahaya.</p>
  `;
}

function playAudio() {
  if (!('speechSynthesis' in window)) return alert('Browser Anda tidak mendukung pemutar suara otomatis.');
  window.speechSynthesis.cancel();
  const wave = document.getElementById('wave-bars');
  const utter = new SpeechSynthesisUtterance(
    'Berbeda dengan letusan eksplosif vertikal raksasa, karakteristik khas Gunung Merapi modern adalah pertumbuhan kubah lava di puncak yang tidak stabil. Ketika kubah lava runtuh akibat gravitasi atau dorongan magma, terbentuklah awan panas guguran yang meluncur menuruni lembah sungai dengan kecepatan lebih dari 100 kilometer per jam dan suhu mencapai 600 derajat Celsius. Warga lereng Merapi menyebut gulungan awan piroklastik putih keabu-abuan ini sebagai wedhus gembel.'
  );
  utter.lang = 'id-ID';
  utter.onstart = () => wave.classList.add('playing');
  utter.onend = () => wave.classList.remove('playing');
  utter.onerror = () => wave.classList.remove('playing');
  window.speechSynthesis.speak(utter);
}
function stopAudio() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  document.getElementById('wave-bars').classList.remove('playing');
}

const quizQuestions = [
  {
    q: '1. Karakteristik khas erupsi Gunung Merapi modern yang membedakannya dari letusan gunung api perisai adalah...',
    opts: [
      'Pertumbuhan dan runtuhnya kubah lava kental yang memicu awan panas guguran',
      'Aliran lava basaltik sangat encer tanpa awan panas',
      'Letusan bawah laut yang memicu tsunami',
      'Pembentukan kaldera raksasa tanpa kubah lava'
    ],
    ans: 0,
    exp: 'Erupsi tipe Merapi dicirikan oleh kubah lava kental yang labil di puncak sehingga runtuhannya memicu awan panas guguran.'
  },
  {
    q: '2. Sebuah permukiman berada di bantaran Kali Putih berjarak 13 km dari puncak (KRB I). Saat puncak diguyur hujan lebat pascaerupsi, ancaman utama dusun tersebut adalah...',
    opts: ['Gas beracun kawah', 'Banjir lahar hujan (lahar dingin)', 'Lontaran batu pijar', 'Intrusi magma dangkal'],
    ans: 1,
    exp: 'Endapan material piroklastik di hulu sungai yang terbawa air hujan lebat mengalir sebagai banjir lahar hujan.'
  },
  {
    q: '3. Dalam Peta Kawasan Rawan Bencana (KRB) Merapi, zona berwarna merah tua di sekitar puncak dan hulu sungai yang terlarang untuk hunian tetap adalah...',
    opts: ['KRB I', 'KRB II', 'KRB III', 'Zona Penyangga'],
    ans: 2,
    exp: 'KRB III (merah tua) adalah zona paling dekat dengan puncak dan lembah hulu sungai yang paling sering terlanda awan panas.'
  },
  {
    q: '4. Apabila BPPTKG menaikkan status Merapi menjadi Level III (Siaga), langkah kesiapsiagaan paling tepat bagi warga KRB III adalah...',
    opts: [
      'Menunggu abu vulkanik masuk ke rumah sebelum berkemas',
      'Menyiapkan Tas Siaga Bencana dan mengevakuasi kelompok rentan lebih awal ke barak aman',
      'Mendekati bibir kawah untuk merekam kubah lava',
      'Mengabaikan arahan BPBD selama belum terdengar gemuruh'
    ],
    ans: 1,
    exp: 'Pada status Siaga (Level III), kelompok rentan dievakuasi lebih awal agar tidak terjebak kemacetan saat erupsi puncak.'
  },
  {
    q: '5. Program Sister Village (Desa Bersaudara) di lereng Merapi bertujuan untuk...',
    opts: [
      'Membangun bendungan sabo penahan sedimen lahar',
      'Memasang seismograf otomatis di kawah',
      'Menghubungkan desa rawan bencana KRB III dengan desa penyangga aman agar pengungsian terencana',
      'Menambang pasir secara massal di hulu sungai'
    ],
    ans: 2,
    exp: 'Sister Village memasangkan desa KRB III dengan desa penyangga aman sehingga lokasi barak, logistik, dan pendataan warga sudah siap.'
  }
];

function renderQuiz() {
  document.getElementById('quiz-form').innerHTML = quizQuestions.map((item, i) => `
    <div class="quiz-item">
      <strong>${item.q}</strong>
      ${item.opts.map((opt, j) => `<label class="quiz-opt"><input type="radio" name="q${i}" value="${j}"> ${opt}</label>`).join('')}
    </div>
  `).join('');
}

function submitQuiz() {
  let score = 0;
  let details = '';
  quizQuestions.forEach((item, i) => {
    const sel = document.querySelector(`input[name="q${i}"]:checked`);
    const ok = sel && parseInt(sel.value, 10) === item.ans;
    if (ok) score += 20;
    details += `<p style="margin-top:8px;"><strong>Soal ${i + 1}:</strong> ${ok ? '✅ Benar' : '❌ Kurang Tepat'} — ${item.exp}</p>`;
  });
  const passed = score >= 80;
  const panel = document.getElementById('quiz-result');
  panel.classList.remove('hidden');
  panel.innerHTML = `
    <h3>Skor Evaluasi Anda: ${score} / 100</h3>
    <p><strong>Status Ketuntasan:</strong> ${passed ? 'Tuntas (Kompeten)' : 'Belum Tuntas — Ulangi kuis setelah membaca pembahasan.'}</p>
    ${passed ? '<div class="cert-banner"><strong>🏅 Sertifikat Ketuntasan Belajar Geografi:</strong> Selamat! Anda telah mencapai target kompetensi (Skor ≥ 80) pada modul <em>Siap Siaga Gunung Merapi</em>.</div>' : ''}
    <hr style="margin:12px 0; border-color:#e2e8f0;">
    ${details}
  `;
}

function resetQuiz() {
  renderQuiz();
  document.getElementById('quiz-result').classList.add('hidden');
}

function handleContactSubmit(event) {
  event.preventDefault();
  alert('Terima kasih! Pesan Anda kepada Tim Pengembang Siap Siaga Merapi telah terkirim.');
  event.target.reset();
}

initVolcano3D();
renderSlide();
renderQuiz();