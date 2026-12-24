/* Kumanda: adım ve vuruş durumu, kamera, etiketlerin ekrana izdüşümü, panel, klavye. */
(async () => {
  const T = window.THREE, I = window.Icerik, V = window.VERI, { ADIM } = I, SON = ADIM.length;
  const $ = (s) => document.querySelector(s);
  const el = { sahne: $('#sahne'), tuval: $('#tuval'), panel: $('#panel'), ray: $('#ray'), kapak: $('#kapak'), ayrinti: $('#ayrinti') };
  await Promise.all(['700 40px Baslik', '400 16px Govde', '600 16px Govde'].map((f) => document.fonts.load(f, 'Ağış 0'))).catch(() => {});
  let cizer;
  try { cizer = new T.WebGLRenderer({ canvas: el.tuval, antialias: true }); } catch {
    el.sahne.insertAdjacentHTML('beforeend', '<p class="hata">Bu tarayıcıda üç boyutlu çizim (WebGL) kapalı. Anlatımı güncel Chrome, Edge, Firefox ya da Safari ile açın.</p>');
    return;
  }
  gsap.ticker.lagSmoothing(0); // yavaş karede süre uzamasın, animasyon saate uysun
  // Atamaya kadar ve ders başladıktan sonra yolda öğrenci, arada içerik paketi ilerler.
  const PAKET_BAS = 7, PAKET_SON = 18, paketli = (a) => a >= PAKET_BAS && a <= PAKET_SON;
  const D = window.DunyaKur(), sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cizer.outputEncoding = T.sRGBEncoding; cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFSoftShadowMap;
  const kamera = new T.PerspectiveCamera(36, 1, 0.1, 400);
  const kam = { px: 0, py: 60, pz: 58, tx: 0, ty: 0, tz: 0 }, bak = { yaw: 0, pitch: 0, zoom: 1 };
  let en = 1, boy = 1;
  const GENEL = () => { const o = en / boy, u = Math.max(1, 1.75 / o), dz = -Math.max(0, 1.1 - o) * 45; return { px: 5, py: 86 * u, pz: 74 * u + dz, tx: 5, ty: 0, tz: -0.6 + dz }; };

  // ---- Durum ----
  // adım: -1 kapak, 0…21 istasyon, 22 kapanış
  const d = { adim: -1, vurus: 0, oynat: false, tasiniyor: false };
  let bekleme = null;
  D.istasyonlar.forEach((s) => s.tl.progress(1));
  D.istasyonlar.forEach((s, i) => { if (s.vurus !== ADIM[i].vurus.length) console.error('Vuruş sayısı uyuşmuyor', s.id, s.vurus, ADIM[i].vurus.length); });

  const istKamera = (i) => {
    const s = D.istasyonlar[i], u = Math.max(1, 1.28 / (en / boy)), { p, t } = s.kamera, y = s.yer;
    return { px: y.x + t[0] + (p[0] - t[0]) * u, py: t[1] + (p[1] - t[1]) * u, pz: y.z + t[2] + (p[2] - t[2]) * u, tx: y.x + t[0], ty: t[1], tz: y.z + t[2] };
  };
  const son = (i, v) => { const l = D.istasyonlar[i].tl.labels; return l[`v${v + 1}`] ?? l.son; };
  function oynatVurus(i, v) {
    const s = D.istasyonlar[i], b = s.tl.labels[`v${v}`], e = son(i, v);
    gsap.killTweensOf(s.tl);
    if (sakin) { s.tl.time(e); return bitti(); }
    s.tl.time(b);
    gsap.fromTo(s.tl, { time: b }, { time: e, duration: Math.max(0.01, e - b), ease: 'none', onComplete: bitti });
  }
  function bitti() {
    if (!d.oynat) return;
    const metin = el.panel.querySelector('.govde')?.textContent.length ?? 0;
    clearTimeout(bekleme); bekleme = setTimeout(() => d.oynat && ileri(), Math.min(15000, 2200 + metin * 21));
  }

  let ucus = null;
  function git(a, v = 0) {
    a = Math.max(-1, Math.min(SON, a));
    const onceki = d.adim, ayni = a === onceki;
    clearTimeout(bekleme);
    if (onceki >= 0 && onceki < SON) gsap.killTweensOf(D.istasyonlar[onceki].tl);
    d.adim = a; d.vurus = v;
    const genel = a < 0 || a >= SON;
    history.replaceState(null, '', genel ? '#' : `#${a + 1}.${v + 1}`);
    document.body.classList.toggle('genel', genel);
    boyutla();
    if (!ayni) { ucus?.kill(); D.gezgin.paket.visible = D.gezgin.piyon.visible = false; if (onceki >= 0 && onceki < SON) D.istasyonlar[onceki].tl.progress(1); gsap.to(bak, { yaw: 0, pitch: 0, zoom: 1, duration: 0.6 }); }
    if (genel) {
      D.istasyonlar.forEach((s) => s.tl.progress(1));
      el.kapak.innerHTML = I.KAPAK[a < 0 ? 'giris' : 'son'];
      d.tasiniyor = false; if (a >= SON) oynat(false);
      ucus = gsap.to(kam, { ...GENEL(), duration: sakin ? 0 : 1.6, ease: 'power2.inOut' });
      rayYaz(); return;
    }
    panelYaz(); rayYaz();
    if (ayni) { if (!d.tasiniyor) oynatVurus(a, v); return; }
    // İstasyona yolculuk: kamera uçar, bant üstündeki paket ya da öğrenci birlikte gelir.
    const s = D.istasyonlar[a]; s.tl.time(s.tl.labels[`v${v}`]);
    d.tasiniyor = true;
    const komsu = a - onceki === 1 && onceki >= 0, sure = sakin ? 0 : komsu ? 1.5 : 1.8, h = istKamera(a);
    ucus = gsap.timeline({ onComplete: () => { d.tasiniyor = false; D.gezgin.paket.visible = D.gezgin.piyon.visible = false; oynatVurus(d.adim, d.vurus); } });
    ucus.to(kam, { ...h, duration: sure, ease: 'power2.inOut' }, 0);
    if (!komsu && onceki >= 0 && onceki < SON) { const uz = Math.hypot(h.px - kam.px, h.pz - kam.pz); ucus.to(bak, { zoom: 1 + Math.min(1.1, uz / 45), duration: sure / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0); }
    if (komsu && !sakin) {
      const g = paketli(a) ? D.gezgin.paket : D.gezgin.piyon, u = { u: D.yolda[onceki] }; g.visible = true;
      if (paketli(a)) D.katmanGoster(g, D.katmanSayisi[a]);
      ucus.to(u, { u: D.yolda[a], duration: sure, ease: 'power2.inOut', onUpdate: () => D.yerlestir(g, u.u, paketli(a) ? 0.1 : 0.05) }, 0);
    }
  }
  function ileri() {
    if (d.adim < 0) return git(0);
    if (d.adim >= SON) return;
    if (d.vurus + 1 < ADIM[d.adim].vurus.length) git(d.adim, d.vurus + 1); else git(d.adim + 1);
  }
  function geri() {
    if (d.adim < 0) return;
    if (d.adim >= SON) return git(SON - 1, ADIM[SON - 1].vurus.length - 1);
    if (d.vurus > 0) git(d.adim, d.vurus - 1); else git(d.adim - 1, d.adim ? ADIM[d.adim - 1].vurus.length - 1 : 0);
  }
  function oynat(acik = !d.oynat) {
    d.oynat = acik; clearTimeout(bekleme);
    if (acik) { if (d.adim < 0 || d.adim >= SON) git(0); else if (!d.tasiniyor && !gsap.isTweening(D.istasyonlar[d.adim].tl)) bitti(); }
    rayYaz();
  }

  // ---- Panel ----
  /** Mikro-görevde seyircinin denemesi: madde kimliği → kutu. Kaydedilmez. */
  const cevap = {};
  let yazilan = -1;
  function panelYaz() {
    const a = ADIM[d.adim], [sinif, durum] = I.DURUM[a.durum ?? 'calisiyor'];
    el.panel.className = `r-${a.kim[0]}`;
    if (yazilan !== d.adim) {
      el.panel.innerHTML = `<div class="ust"><div class="kim">${a.kim.map((r) => I.cip(r, I.KIM[r])).join('')}<span class="durum ${sinif}">${durum}</span></div><h2>${a.baslik}</h2></div><div class="govde"></div><div class="alt"><div class="vurus"></div></div>`;
      yazilan = d.adim;
    }
    const g = el.panel.querySelector('.govde');
    g.innerHTML = `<div class="gir">${typeof a.vurus[d.vurus] === 'function' ? a.vurus[d.vurus](cevap) : a.vurus[d.vurus]}</div>`; g.scrollTop = 0;
    g.firstChild.style.display = 'contents'; [...g.firstChild.children].forEach((x, i) => { x.classList.add('gir'); x.style.animationDelay = `${i * 70}ms`; }); g.replaceChildren(...g.firstChild.children);
    el.panel.querySelector('.vurus').innerHTML = a.vurus.map((_, i) => `<button type="button" class="${i <= d.vurus ? 'dolu' : ''}" data-git="${d.adim}" data-vurus="${i}" aria-label="${i + 1}. bölüm, toplam ${a.vurus.length}"></button>`).join('');
  }
  function rayYaz() {
    const genel = d.adim < 0 || d.adim >= SON;
    el.ray.innerHTML = I.BOLUM.map((b, j) => `<div class="bolum"><span>${b}</span><div>${ADIM.map((a, i) => (a.bolum === j ? `<button type="button" class="r-${a.kim[0]} ${i < d.adim ? 'gecti' : ''}" data-git="${i}" title="${a.ad}" aria-label="${i + 1}. ${a.ad}" ${i === d.adim ? 'aria-current="step"' : ''}>${i + 1}</button>` : '')).join('')}</div></div>`).join('')
      + `<span class="simdi">${genel ? '' : ADIM[d.adim].ad}</span><div class="kumanda"><button type="button" data-is="oynat">${d.oynat ? 'Duraklat' : 'Kendiliğinden oynat'}</button><button type="button" data-is="geri" ${d.adim < 0 ? 'disabled' : ''}>Geri</button><button type="button" class="ileri" data-is="ileri" ${d.adim >= SON ? 'disabled' : ''}>${d.adim < 0 ? 'Başla' : 'İleri'}</button></div>`;
  }

  // ---- Ayrıntı penceresi ----
  const pre = (m) => `<pre>${I.k(m)}</pre>`;
  const guzel = (m) => { try { return JSON.stringify(JSON.parse(m.replace(/^```(?:json)?\s*|\s*```$/g, '')), null, 2); } catch { return m; } };
  function sekmeler(a) {
    const kaynak = ['Kaynak dosyalar', `<p>Bu adımın kuralı ya da ekranı şu dosyalardadır:</p>${I.madde(a.kaynak.map((x) => `<code>${x}</code>`))}`];
    if (Array.isArray(a.detay)) {
      const [iz, asama, deneme] = a.detay, k = V.iz[iz].filter((x) => x.asama === asama);
      const s = [...k].sort((x, y) => (y.deneme === deneme) - (x.deneme === deneme)).flatMap((x) => { const n = k.length > 1 ? `${x.deneme}. deneme: ` : ''; return [[`${n}yanıt`, `<p class="ince">Modelin döndürdüğü JSON. ${x.saniye} saniye sürdü.</p>${pre(guzel(x.cikti))}`], [`${n}giden istek`, `<p class="ince">Değişkenleri doldurulmuş kullanıcı promptu.</p>${pre(x.istek)}`]]; });
      return [['Ajanın yönergesi', `<p class="ince">Sistem promptu, ${V.prompt}. Model: ${V.model}.</p>${pre(k[0].sistem)}`], ...s, kaynak];
    }
    if (a.detay === 'profil') return [['Profil dosyası', `<p class="ince">Konu 1.3 için ajanlara giden hâli.</p>${pre(JSON.stringify(V.profil, null, 2))}`], kaynak];
    if (a.detay === 'kontrol') return [...V.denemeler.map((x) => [`${x.no}. deneme`, I.satir(x.kontroller.map((c) => [`${c.gecti ? 'Geçti' : 'Kaldı'}: ${I.k(c.ad)}`, I.k(c.detay)]))]), kaynak];
    if (a.detay === 'karar') return [...V.denemeler.map((x) => [`${x.no}. deneme`, `${I.madde(x.gerekceler.map((g) => ({ g: false, m: I.kisa(g) })))}<h3>Üretim ajanına dönen talimat</h3><p style="white-space:pre-line">${I.k(x.talimat)}</p>`]), kaynak];
    if (a.detay === 'olcek') { const o = V.olcek; return [['Durumsal ilgi', `<p>${I.k(o.ilgi.yonerge)}</p>${I.madde(o.ilgi.maddeler.map((m) => I.k(m.metin) + (m.ters ? ' <b>(ters madde)</b>' : '')))}<h3>Seçenekler</h3>${I.madde(o.ilgi.secenekler.map((m, i) => `${i + 1}. ${I.k(m)}`))}`], ['Epistemik duygular', `<p>${I.k(o.duygu.yonerge)}</p>${I.madde(o.duygu.maddeler.map((m) => I.k(m.metin)))}<h3>Uçlar</h3><p>1: ${I.k(o.duygu.enAz)}. 5: ${I.k(o.duygu.enCok)}.</p>`], kaynak]; }
    return [kaynak];
  }
  /** Aynı pencere iki iş görür: adımın ayrıntısı ve bütün rubrik. */
  let rubrikAcik = false;
  const rubrik = (sec = 0) => { rubrikAcik = true; pencere('Değerlendirme rubriği', I.RUBRIK, sec, '<a class="dugme" href="Icerik_Degerlendirme_Rubrigi.docx" download>Word dosyası</a>'); };
  function ayrinti(sec = 0) {
    const a = ADIM[d.adim]; if (!a) return;
    rubrikAcik = false; pencere(a.ad, sekmeler(a), sec);
  }
  function pencere(ad, s, sec, ek = '') {
    oynat(false);
    el.ayrinti.innerHTML = `<div class="ab"><h2 id="ayrinti-baslik">${ad}</h2>${ek}<button class="dugme" type="button" data-kapat>Kapat</button></div><div class="asek sekme" role="tablist">${s.map(([b], i) => `<button type="button" role="tab" data-sekme="${i}" aria-selected="${i === sec}">${b.charAt(0).toLocaleUpperCase('tr')}${b.slice(1)}</button>`).join('')}</div><div class="aic" role="tabpanel">${s[sec][1]}</div>`;
    if (!el.ayrinti.open) el.ayrinti.showModal();
    el.ayrinti.querySelector(`[data-sekme="${sec}"]`).focus({ preventScroll: true });
  }

  // ---- Olaylar ----
  D.adlar.forEach((e, i) => { const a = ADIM[i]; e.el.innerHTML = `<button type="button" tabindex="-1" class="r-${a.kim[0]}" data-git="${i}"><b>${i + 1}</b>${a.ad}</button>`; });
  document.addEventListener('click', (o) => {
    const b = o.target.closest('button'); if (!b) return;
    if (b.dataset.git !== undefined) git(+b.dataset.git, +(b.dataset.vurus ?? 0));
    else if (b.dataset.is) ({ oynat: () => oynat(), geri, ileri })[b.dataset.is]();
    else if (b.dataset.ayrinti !== undefined) ayrinti();
    else if (b.dataset.sekme) (rubrikAcik ? rubrik : ayrinti)(+b.dataset.sekme);
    else if (b.dataset.rubrik !== undefined) rubrik(+b.dataset.rubrik);
    else if (b.dataset.kapat !== undefined) el.ayrinti.close();
    else if (b.dataset.sablon) { b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); el.panel.querySelector('[data-yer=sablon]').innerHTML = I.sablon(V.sablon[b.dataset.sablon]); }
    else if (b.dataset.madde) { if (d.oynat) oynat(false); cevap[b.dataset.madde] = +b.dataset.kutu; b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    else if (b.dataset.gonder !== undefined) ileri();
    else if (b.id === 'harita') git(d.adim >= SON - 1 ? SON : -1);
  });
  el.ayrinti.addEventListener('click', (o) => o.target === el.ayrinti && el.ayrinti.close());
  document.addEventListener('keydown', (o) => {
    if (el.ayrinti.open || o.metaKey || o.ctrlKey || o.altKey || o.target.closest?.('video')) return;
    const bas = o.target.closest?.('button');
    const is = { ArrowRight: ileri, PageDown: ileri, ArrowLeft: geri, PageUp: geri, Home: () => git(-1), End: () => git(SON), p: () => oynat(), P: () => oynat(), ...(bas ? {} : { ' ': ileri }) }[o.key];
    if (is) { o.preventDefault(); is(); }
  });
  document.addEventListener('play', () => oynat(false), true); // video izlenirken anlatım ilerlemesin
  let tut = null;
  el.tuval.addEventListener('pointerdown', (o) => { tut = [o.clientX, o.clientY, bak.yaw, bak.pitch]; el.tuval.setPointerCapture(o.pointerId); });
  el.tuval.addEventListener('pointermove', (o) => { if (!tut) return; bak.yaw = Math.max(-1.1, Math.min(1.1, tut[2] - (o.clientX - tut[0]) / 260)); bak.pitch = Math.max(-0.35, Math.min(0.7, tut[3] + (o.clientY - tut[1]) / 320)); });
  ['pointerup', 'pointercancel'].forEach((n) => el.tuval.addEventListener(n, () => { tut = null; }));
  el.tuval.addEventListener('wheel', (o) => { o.preventDefault(); bak.zoom = Math.max(0.45, Math.min(1.7, bak.zoom * (1 + o.deltaY / 900))); }, { passive: false });

  function boyutla() {
    const r = el.sahne.getBoundingClientRect(); if (r.width === en && r.height === boy) return;
    en = Math.max(1, r.width); boy = Math.max(1, r.height);
    cizer.setPixelRatio(Math.min(devicePixelRatio, 2)); cizer.setSize(en, boy, false); kamera.aspect = en / boy; kamera.updateProjectionMatrix();
    if (!d.tasiniyor && !ucus?.isActive()) Object.assign(kam, d.adim < 0 || d.adim >= SON ? GENEL() : istKamera(d.adim));
  }
  new ResizeObserver(boyutla).observe(el.sahne);

  // ---- Çizim döngüsü ----
  const v = new T.Vector3(), kure = new T.Spherical(), saat = new T.Clock();
  function ciz() {
    const dt = Math.min(0.05, saat.getDelta()), t = saat.elapsedTime, genel = d.adim < 0 || d.adim >= SON;
    v.set(kam.px - kam.tx, kam.py - kam.ty, kam.pz - kam.tz); kure.setFromVector3(v);
    kure.theta += bak.yaw; kure.phi = Math.max(0.15, Math.min(1.5, kure.phi - bak.pitch)); kure.radius *= bak.zoom; v.setFromSpherical(kure);
    kamera.position.set(kam.tx + v.x, kam.ty + v.y, kam.tz + v.z); kamera.lookAt(kam.tx, kam.ty, kam.tz);
    D.sahne.fog.near = kure.radius * 1.35; D.sahne.fog.far = kure.radius * (genel ? 4 : 3.4);
    const g = genel ? 66 : 11; if (D.gunes.shadow.camera.right !== g) { Object.assign(D.gunes.shadow.camera, { left: -g, right: g, top: g, bottom: -g, near: 1, far: 140 }); D.gunes.shadow.camera.updateProjectionMatrix(); }
    D.gunes.target.position.set(genel ? 0 : kam.tx, 0, genel ? 0 : kam.tz); D.gunes.position.set(D.gunes.target.position.x - 14, 46, D.gunes.target.position.z + 24);
    if (!sakin) {
      D.dokular.forEach((x) => { x.offset.x -= dt * 0.35; });
      if (!genel) D.istasyonlar[d.adim].don.forEach((f) => f(t));
    }
    // Kontrol listesi, paket kapıdan geçtikçe işaretlenir.
    if (!genel && D.istasyonlar[d.adim].olay.length) { const { tl, olay } = D.istasyonlar[d.adim]; el.panel.querySelectorAll('[data-liste] li').forEach((x, i) => x.classList.toggle('bek', d.vurus === 0 && tl.time() < olay[i])); }
    D.akan.forEach((p) => {
      p.g.visible = p.k.visible = false; if (!genel) return;
      if (!sakin) p.u = (p.u + dt * 0.012) % 1;
      const i = D.yolda.findIndex((x) => x > p.u), n = i < 0 ? ADIM.length - 1 : i, o = p.u > D.yolda[PAKET_BAS - 1] + 0.01 && p.u < D.yolda[PAKET_SON] ? p.g : p.k; o.visible = true; if (o === p.g) D.katmanGoster(o, D.katmanSayisi[n]); D.yerlestir(o, p.u, o === p.g ? 0.1 : 0.05);
    });
    D.sahne.updateMatrixWorld(); kamera.updateMatrixWorld();
    D.etiketler.forEach((e) => {
      const acik = e.ist === -1 ? genel : e.ist === d.adim && !genel, op = acik ? (e.ist === -1 ? 1 : e.o) : 0;
      if (op < 0.01) { if (e.son !== 0) { e.el.style.opacity = 0; e.el.style.visibility = 'hidden'; e.son = 0; } return; }
      e.hedef.getWorldPosition(v).project(kamera);
      const x = (v.x * 0.5 + 0.5) * en, y = (-v.y * 0.5 + 0.5) * boy;
      e.gen ??= e.el.offsetWidth; const yari = e.gen / 2 + 4, xx = e.ist === -1 ? x : Math.max(yari, Math.min(en - yari, x));
      e.el.style.visibility = v.z < 1 ? 'visible' : 'hidden'; e.el.style.opacity = op; e.son = op;
      e.el.style.transform = `translate(${xx.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    });
    cizer.render(D.sahne, kamera);
    requestAnimationFrame(ciz);
  }
  D.akan.forEach((p) => { p.k = window.Model.piyon(D.sahne, window.Model.RENK.ogrenci, [0, 0, 0], 0.95); });
  D.gezgin.paket.visible = D.gezgin.piyon.visible = false;

  const [, ha, hv] = location.hash.match(/^#(\d+)(?:\.(\d+))?$/) ?? [];
  boyutla();
  if (ha) git(+ha - 1, Math.min((+hv || 1) - 1, (ADIM[+ha - 1]?.vurus.length ?? 1) - 1)); else git(-1);
  Object.assign(kam, ha ? kam : GENEL());
  window.Mimari = { git, ileri, geri, durum: d, D };
  ciz();
})();
