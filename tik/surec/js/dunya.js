/* 3B dünya: üç sıra hâlinde kıvrılan bant ve yirmi iki istasyon. Her istasyonun kendi zaman çizelgesi vardır; "v0", "v1"…
   etiketleri anlatımın vuruşlarıdır. Böylece herhangi bir vuruşa atlamak, ileri ve geri sarmak hep aynı görüntüyü verir. */
window.DunyaKur = () => {
  const M = window.Model, { T, R90, RENK, mat, koy, kure, sil, halka, kutu, grup } = M;
  const V = window.VERI;
  const SIRA_Z = 20;
  const YER = [
    ...Array.from({ length: 7 }, (_, i) => [-39 + i * 13, -SIRA_Z, 1]),
    ...Array.from({ length: 7 }, (_, i) => [39 - i * 13, 0, -1]),
    ...Array.from({ length: 8 }, (_, i) => [-39 + i * 13, SIRA_Z, 1]),
  ];
  const BANT_Z = 2.7;
  const sahne = new T.Scene();
  sahne.background = new T.Color(0xE9F0EE);
  sahne.fog = new T.Fog(0xE9F0EE, 26, 62);
  sahne.add(new T.HemisphereLight(0xffffff, 0xD8DEE0, 0.55));
  const gunes = new T.DirectionalLight(0xffffff, 0.46);
  gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.03; gunes.shadow.radius = 5;
  sahne.add(gunes, gunes.target);
  const dolgu = new T.DirectionalLight(0xffffff, 0.2); dolgu.position.set(3, 6, 30); sahne.add(dolgu);
  const yer = new T.Mesh(new T.PlaneGeometry(260, 200), new T.MeshStandardMaterial({ color: RENK.zemin, roughness: 1 }));
  yer.rotation.x = -R90; yer.receiveShadow = true; sahne.add(yer);

  // ---- Bant ----
  const okDokusu = (zemin, ok) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const x = c.getContext('2d'); x.fillStyle = zemin; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = ok; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(48, 38); x.lineTo(76, 64); x.lineTo(48, 90); x.stroke();
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t;
  };
  const dokular = [];
  function serit(egri, en, zemin, ok, y = 0.05) {
    const n = Math.round(egri.getLength() * 2), konum = [], uv = [], sira = [], uz = egri.getLength() / en;
    for (let i = 0; i <= n; i++) {
      const p = egri.getPointAt(i / n), t = egri.getTangentAt(i / n), nx = -t.z, nz = t.x;
      konum.push(p.x + (nx * en) / 2, y, p.z + (nz * en) / 2, p.x - (nx * en) / 2, y, p.z - (nz * en) / 2);
      uv.push((i / n) * uz, 0, (i / n) * uz, 1);
      if (i < n) sira.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(konum, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(sira); g.computeVertexNormals();
    const d = okDokusu(zemin, ok); dokular.push(d);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: d, roughness: 0.9, side: T.DoubleSide })); m.receiveShadow = true; sahne.add(m);
    return m;
  }
  /** Köşeleri yuvarlatılmış yol. */
  function yol(noktalar, r = 5) {
    const y = new T.CurvePath(), v = noktalar.map(([x, z]) => new T.Vector3(x, 0, z));
    let bas = v[0];
    for (let i = 1; i < v.length - 1; i++) {
      const a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(r)), b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(r));
      y.add(new T.LineCurve3(bas, a)); y.add(new T.QuadraticBezierCurve3(a, v[i], b)); bas = b;
    }
    y.add(new T.LineCurve3(bas, v[v.length - 1]));
    return y;
  }
  const B = BANT_Z, S = SIRA_Z;
  // Ortak yol gruplara atamada ikiye ayrılır; kontrol yolu üretim hattını dolaşıp ders videosunun önünde geri katılır.
  const KAT_X = 6.5;
  const ortak = yol([[-45.5, -S + B], [42.5, -S + B]]);
  const deney = yol([[42.5, -S + B], [47, -S + B], [47, B], [-47, B], [-47, S + B], [KAT_X, S + B]], 3.9);
  const kontrol = yol([[42.5, -S + B], [54, -S + B], [54, 12.6], [KAT_X, 12.6], [KAT_X, S + B - 0.95]], 3.9);
  const ders = yol([[KAT_X, S + B], [58.5, S + B]]);
  serit(ortak, 1.9, '#CFDAD7', '#AEBDB9'); serit(deney, 1.9, '#3A474F', '#6E7D85'); serit(kontrol, 1.9, '#CFDAD7', '#AEBDB9', 0.04); serit(ders, 1.9, '#CFDAD7', '#AEBDB9');
  /** İstasyon sırasını yol üstündeki yere çevirir. */
  const tamYol = new T.CurvePath(); [...ortak.curves, ...deney.curves, ...ders.curves].forEach((c) => tamYol.add(c));
  const orneklem = Array.from({ length: 1601 }, (_, i) => tamYol.getPointAt(i / 1600));
  const yolda = YER.map(([x, z]) => { let k = 0, e = 1e9; orneklem.forEach((p, i) => { const u = (p.x - x) ** 2 + (p.z - z - B) ** 2; if (u < e) { e = u; k = i; } }); return k / 1600; });

  // ---- Etiketler (HTML) ----
  const etiketKutusu = document.getElementById('etiketler');
  const etiketler = [];
  function etiket(ist, ust, konum, metin, sinif = '') {
    const el = document.createElement('div'); el.className = `etiket ${sinif}`; el.innerHTML = metin; etiketKutusu.appendChild(el);
    const hedef = grup(ust, konum), e = { el, hedef, ist, o: 0 };
    etiketler.push(e);
    return e;
  }

  // ---- İstasyon iskeleti ----
  const istasyonlar = [];
  function istasyon(id, kur, kamera = {}) {
    const i = istasyonlar.length, [x, z, yon] = YER[i], g = new T.Group();
    g.position.set(x, 0, z); sahne.add(g);
    koy(g, kutu(11, 5.6, 0.16, 0.5), mat(0xF4F8F7), [0, 0.0, -0.95], [R90, 0, 0]).castShadow = false;
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } }), don = [];
    let n = 0;
    const a = {
      g, tl, yon, don, olay: [],
      /** Yeni vuruş. Boş tween, sonraki '>' ve '<' konumlarının önceki vuruşa taşmasını önler. */
      v() { const z = tl.duration(); tl.addLabel(`v${n++}`, z); tl.to({}, { duration: 0.01 }, z); },
      et: (ust, p, m, s) => etiket(i, ust || g, p, m, s),
      /** Nesneyi büyüterek getirir. */
      gel(o, at = '>-0.35', d = 0.55) { const s = o.scale.clone(); tl.fromTo(o.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: s.x, y: s.y, z: s.z, duration: d, ease: 'back.out(1.6)' }, at); return o; },
      git(o, at = '<', d = 0.4) { tl.to(o.scale, { x: 0.001, y: 0.001, z: 0.001, duration: d, ease: 'power2.in' }, at); },
      tasi(o, p, at = '>', d = 0.8, ease = 'power2.inOut') { tl.to(o.position, { x: p[0], y: p[1], z: p[2], duration: d, ease }, at); },
      ac(e, at = '<0.1') { tl.to(e, { o: 1, duration: 0.35 }, at); },
      kapa(e, at = '<') { tl.to(e, { o: 0, duration: 0.25 }, at); },
      renk(m, c, at = '<', d = 0.35) { const k = new T.Color(c); tl.to(m.color, { r: k.r, g: k.g, b: k.b, duration: d }, at); },
      /** Paket: istasyona `once` katmanla gelir. */
      paket(once, konum = [0, 0.1, B]) { const p = M.paket(g, konum, 8); p.userData.katman.forEach((k, j) => { if (j >= once) k.visible = false; }); return p; },
      katman(p, j, at = '>-0.1') { const k = p.userData.katman[j], y = k.position.y; tl.set(k, { visible: true }, at); tl.fromTo(k.position, { y: y + 1.6 }, { y, duration: 0.5, ease: 'bounce.out' }, '<'); },
      zipla(o, x, z, at = '>', d = 0.8) { tl.to(o.position, { x, z, duration: d, ease: 'power1.inOut' }, at); tl.to(o.position, { y: '+=0.7', duration: d / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, '<'); },
    };
    kur(a);
    tl.addLabel('son', tl.duration());
    tl.progress(1).progress(0);
    istasyonlar.push({ id, g, tl, don, olay: a.olay, vurus: n, kamera: { p: [0, 6.2, 13.2], t: [0, 1.55, 0], ...kamera }, yer: new T.Vector3(x, 0, z) });
  }
  const salin = (o, hiz = 1, m = 0.06) => { const y = o.position.y; return (t) => { o.position.y = y + Math.sin(t * hiz) * m; }; };

  // ---- 1 Kayıt ----
  istasyon('kayit', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-4.4, 0, B], 1.15), pan = M.pano(a.g, [1.2, 2.05, -0.8], 4.2, 3.7);
    const satir = Array.from({ length: 8 }, (_, i) => {
      const y = 1.3 - i * 0.37, s = grup(pan, [0, y, 0.12]);
      koy(s, kutu(i % 3 === 1 ? 1.7 : 2.3, 0.13, 0.04, 0.05), mat(i < 3 ? RENK.koyu : RENK.gri), [i % 3 === 1 ? -0.75 : -0.45, 0, 0]);
      return [s, M.tik(s, [1.5, 0, 0.05], RENK.evet, 0.42)];
    });
    const e1 = a.et(pan, [0, 2.2, 0], 'Kayıt formu');
    a.v(); a.ac(e1, 0); a.zipla(p, -2.6, 0.9, 0.1, 0.9);
    satir.slice(0, 3).forEach(([s, t]) => { a.gel(s, '>-0.15', 0.35); a.gel(t, '>-0.05', 0.3); });
    a.v(); satir.slice(3).forEach(([s, t]) => { a.gel(s, '>-0.12', 0.32); a.gel(t, '>-0.05', 0.28); });
  }, { t: [-0.5, 1.7, 0] });

  // ---- 2 Ön test ----
  istasyon('ontest', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-4.1, 0, 1.1], 1.15), pan = M.pano(a.g, [0.8, 2.15, -0.9], 6.4, 3.4), k = [];
    for (let i = 0; i < V.onTest.madde; i++) k.push(koy(pan, kutu(0.5, 0.72, 0.08, 0.08), mat(RENK.acikgri, {}, true), [-2.56 + (i % 9) * 0.64, 0.92 - Math.floor(i / 9) * 0.92, 0.12]));
    const e1 = a.et(pan, [0, 2.05, 0], `${V.onTest.madde} soru, modül başına üç`), kl = M.kilit(a.g, [3.3, 1.1, 1.2], 2), e2 = a.et(kl, [0, -0.62, 0], 'Puan sunucuda kalır', 'koyu');
    a.v(); a.ac(e1, 0.1);
    k.forEach((m, i) => { a.tl.to(m.rotation, { y: Math.PI, duration: 0.4 }, 0.2 + i * 0.07); a.renk(m.material, i % 3 === 1 ? 0xF0A884 : RENK.ajan, 0.35 + i * 0.07, 0.2); });
    a.v(); a.gel(kl, '>', 0.6); a.ac(e2);
    k.forEach((m) => a.renk(m.material, RENK.acikgri, '<', 0.4));
  }, { t: [0, 1.8, 0] });

  // ---- 3 İlgi alanları ----
  const ILGI = [['futbol', 4, (g, p) => M.futbol(g, p, 0.62), 0.66], ['basketbol', 3, (g, p) => M.basketbol(g, p, 0.62), 0.66], ['gitar', 5, (g, p) => M.gitar(g, p, 0.72), 0.75], ['belgesel', 2, (g, p) => M.klaket(g, p, 0.5), 0.5]];
  const KAT = 0.56;
  istasyon('ilgi', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-4.7, 0, 1.6], 1.1);
    const s = ILGI.map(([ad, puan, yap, alt], i) => {
      const x = -2.7 + i * 2.1, k = M.kaide(a.g, [x, 0, -0.4], 0.72, RENK.acikgri), o = yap(a.g, [x, 0.3 + alt, -0.4]);
      k.scale.y = 0.3;
      const no = M.yazi(puan, { w: 0.9, h: 0.9, boy: 190, renk: '#11211E' }); no.position.set(x, 0.62, 0.42); a.g.add(no);
      a.don.push((t) => { o.rotation.y = Math.sin(t * 0.7 + i) * 0.45; });
      return { ad, puan, k, o, no, alt, x, e: a.et(o, [0, ad === 'gitar' ? 2.5 : 1.35, 0], ad === 'gitar' ? 'enstrüman çalma' : ad) };
    });
    a.v(); s.forEach((n, i) => { a.gel(n.k, 0.1 + i * 0.2, 0.3); a.gel(n.o, 0.2 + i * 0.25); a.ac(n.e); });
    a.v(); a.tl.addLabel('yuk');
    s.forEach((n, i) => {
      const h = n.puan * KAT, at = `yuk+=${i * 0.25}`;
      a.tl.to(n.k.scale, { y: h, duration: 0.9, ease: 'power3.out' }, at); a.tl.to(n.o.position, { y: h + n.alt, duration: 0.9, ease: 'power3.out' }, at);
      a.gel(n.no, `yuk+=${i * 0.25 + 0.4}`, 0.35); a.renk(n.k.userData.govde.material, RENK.ogrenci, at, 0.6);
    });
    const c1 = a.et(s[2].o, [2.1, 1.5, 0], '“Gitar çalıyorum”', 'soz'), c2 = a.et(s[0].o, [-0.3, 2.3, 0], '“Galatasaray”', 'soz');
    a.v(); a.ac(c2, '>'); a.ac(c1, '>');
    a.zipla(p, -4.2, 1.6, '<', 0.6);
  }, { p: [0, 5.6, 13.6], t: [0.2, 2.15, 0] });

  // ---- 4 Profil onayı ----
  istasyon('profil', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-3.9, 0, 1.2], 1.15), kart = M.pano(a.g, [0.3, 2.05, -0.5], 3.4, 3.6, RENK.ogrenci);
    ILGI.map((x) => x).sort((x, y) => y[1] - x[1]).forEach(([, puan, yap], i) => {
      const y = 0.78 - i * 0.6, o = yap(kart, [-1.15, y - (i ? 0 : 0.05), 0.28]); o.scale.multiplyScalar(0.36);
      for (let j = 0; j < 5; j++) koy(kart, kure(0.1), mat(j < puan ? RENK.ogrenci : RENK.acikgri), [-0.35 + j * 0.36, y, 0.15]);
    });
    const kod = M.yazi('K-ORNEK', { w: 1.9, h: 0.45, boy: 84 }); kod.position.set(0, 1.36, 0.13); kart.add(kod);
    const onay = M.tik(a.g, [2.35, 3.55, 0], RENK.evet, 1.5), kl = M.kilit(a.g, [4.1, 0.75, 0.4], 1.9);
    const ad = a.et(a.g, [1.2, 3.25, 0.6], 'Ad soyad', 'koyu'), ep = a.et(a.g, [1.2, 2.65, 0.6], 'E-posta', 'koyu');
    a.v(); a.gel(kart, 0.1, 0.7); a.zipla(p, -2.6, 1.3, '<', 0.8); a.gel(onay, '>0.3', 0.5);
    a.v(); a.gel(kl, '>', 0.45); a.ac(ad, '<'); a.ac(ep, '<');
    a.tasi(ad.hedef, [4.1, 2.1, 0.4], '>0.5', 0.9); a.tasi(ep.hedef, [4.1, 1.6, 0.4], '<0.15', 0.9);
    const pk = a.paket(0, [0.3, 0.1, B]); a.git(onay, '<'); a.gel(pk, '>', 0.4);
    a.tl.to(kart.position, { y: 0.9, z: B, duration: 0.6, ease: 'power2.in' }, '>'); a.tl.to(kart.scale, { x: 0.3, y: 0.3, z: 0.3, duration: 0.6 }, '<'); a.tl.to(kart.rotation, { x: -R90, duration: 0.6 }, '<');
    a.git(kart, '>', 0.15); a.katman(pk, 0, '<');
  }, { t: [0.3, 1.75, 0] });

  // ---- 5 Modül 0 ----
  istasyon('modul0', (a) => {
    const e = M.ekran(a.g, [0, 2.5, -1.9], 5.6, 3.1), oynat = grup(e, [0, 0, 0.14]);
    const uc = new T.Shape(); uc.moveTo(-0.35, -0.45); uc.lineTo(0.5, 0); uc.lineTo(-0.35, 0.45); uc.closePath();
    koy(oynat, new T.ExtrudeGeometry(uc, { depth: 0.08, bevelEnabled: false }), mat(RENK.akademisyen));
    const k = Array.from({ length: 8 }, (_, i) => M.piyon(a.g, i === 2 ? RENK.ogrenci : RENK.beyaz, [-2.7 + (i % 4) * 1.8 + (i > 3 ? 0.5 : 0), 0, i > 3 ? 1.5 : 0.2], 0.85));
    const e0 = a.et(e, [0, 1.8, 0], 'Modül 0, iki gruba ortak'), e1 = a.et(a.g, [0, 3.95, -1.6], 'Her videodan sonra mikro-görev', 'ogr');
    const kart = [0, 1, 2].map((i) => { const g = grup(e, [-1.65 + i * 1.65, 0, 0.16]); koy(g, kutu(1.35, 1.7, 0.1, 0.12), mat(RENK.kagit)); for (let j = 0; j < 3; j++) { koy(g, kutu(0.62, 0.1, 0.04, 0.03), mat(RENK.gri), [-0.2, 0.45 - j * 0.45, 0.07]); koy(g, kutu(0.26, 0.26, 0.05, 0.06), mat(RENK.ogrenci), [0.42, 0.45 - j * 0.45, 0.07]); } return g; });
    a.v(); a.gel(e, 0, 0.6); a.ac(e0); k.forEach((p, i) => a.gel(p, 0.3 + i * 0.1, 0.4)); a.gel(oynat, '>', 0.4);
    a.tl.to(oynat.scale, { x: 1.2, y: 1.2, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, '>');
    a.v(); a.git(oynat, '>', 0.3); a.kapa(e0, '<'); kart.forEach((g) => a.gel(g, '>-0.1', 0.4)); a.ac(e1, '>');
  }, { p: [0, 6, 13.5], t: [0, 2, 0] });

  // ---- 6 İlk ölçüm ----
  const rowIn = (a, p, d = 0.3) => p.userData.satir.forEach(({ s }, i) => a.gel(s, i ? '>-0.16' : '>', d));
  istasyon('olcum0', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-4.9, 0, 1.5], 1.05), p1 = M.olcek(a.g, [-2.05, 2.05, -0.9], 6, false, 3.9, 3.5), p2 = M.olcek(a.g, [2.55, 2.05, -0.9], 7, true, 3.9, 3.5);
    const e1 = a.et(p1, [0, 2.1, 0], 'Durumsal ilgi', 'kod'), e2 = a.et(p2, [0, 2.1, 0], 'Epistemik duygular', 'kod');
    a.v(); a.gel(p1, 0.1, 0.5); a.ac(e1); a.zipla(p, -3.6, 1.4, '<', 0.7); rowIn(a, p1);
    a.v(); a.gel(p2, '>', 0.5); a.ac(e2); a.zipla(p, 1.2, 1.5, '<', 0.9); rowIn(a, p2);
  }, { p: [0, 5.8, 13.2], t: [0, 1.9, 0] });

  // ---- 7 Grup ataması ----
  istasyon('atama', (a) => {
    const puan = [3, 6, 2, 7, 5, 4, 8, 1], sirali = [...puan].sort((x, y) => y - x), biz = 5;
    const o = puan.map((s, i) => {
      const g = grup(a.g, [-4.2 + i * 1.2, 0, -0.4]), k = M.kaide(g, [0, 0, 0], 0.4, RENK.acikgri), h = 0.2 + s * 0.2; k.scale.y = h;
      const p = M.piyon(g, s === biz ? RENK.ogrenci : RENK.beyaz, [0, h, 0], 0.72);
      return { s, g, k, p, h };
    });
    const e0 = a.et(a.g, [0, 3.9, -0.4], 'Ön test puanına göre sıra (temsilî 8 öğrenci)'), cift = [0, 1, 2, 3].map((i) => koy(a.g, kutu(2.1, 1.3, 0.08, 0.3), mat(0xDDE1FB), [-3.6 + i * 2.4, 0.12, -0.4], [R90, 0, 0]));
    a.v(); a.ac(e0, 0.1); o.forEach((n, i) => a.gel(n.g, 0.1 + i * 0.08, 0.4)); a.tl.addLabel('sirala', '>0.2');
    o.forEach((n) => a.tl.to(n.g.position, { x: -4.2 + sirali.indexOf(n.s) * 1.2, duration: 1.1, ease: 'power2.inOut' }, 'sirala'));
    a.v(); a.tl.addLabel('cift');
    o.forEach((n) => { const j = sirali.indexOf(n.s), c = Math.floor(j / 2); a.tl.to(n.g.position, { x: -3.6 + c * 2.4 + (j % 2 ? 0.48 : -0.48), duration: 0.7 }, 'cift'); });
    cift.forEach((c, i) => a.gel(c, `cift+=${0.4 + i * 0.12}`, 0.4));
    a.v(); a.tl.addLabel('kura');
    const deneyde = [1, 0, 1, 0]; // ikililerde deneye çıkan sıra; sarı öğrenci (5 puan, 4. sıra) ikinci ikilinin sağında
    deneyde[1] = 1;
    [0, 1, 2, 3].forEach((c) => { const m = M.para(a.g, [-3.6 + c * 2.4, 3.1, -0.2]); a.gel(m, `kura+=${c * 0.15}`, 0.3); a.tl.to(m.rotation, { x: Math.PI * 6, duration: 1.2, ease: 'power2.out' }, '<'); a.git(m, '>0.1', 0.25); });
    a.tl.addLabel('ayril', '>-0.1');
    o.forEach((n) => { const j = sirali.indexOf(n.s), c = Math.floor(j / 2), d = (j % 2) === deneyde[c]; a.tl.to(n.g.position, { x: -3.6 + c * 2.4, z: d ? 1.1 : -1.9, duration: 0.9, ease: 'power2.inOut' }, 'ayril'); a.renk(n.k.userData.govde.material, d ? RENK.koyu : RENK.gri, 'ayril', 0.6); });
    cift.forEach((c) => a.git(c, 'ayril'));
    const e1 = a.et(a.g, [4.9, 0.9, 1.1], 'Deney', 'koyu'), e2 = a.et(a.g, [4.9, 0.9, -1.9], 'Kontrol', 'gri'); a.ac(e1, 'ayril+=0.5'); a.ac(e2, '<');
  }, { p: [0, 7.4, 13], t: [0, 1.4, 0] });

  // ---- 8 İlgi seçimi ----
  istasyon('secim', (a) => {
    const pk = a.paket(1), s = [...ILGI].sort((x, y) => y[1] - x[1]).map(([ad, puan, yap, alt], i) => {
      const x = -3.6 + i * 2.4, h = puan * KAT, k = M.kaide(a.g, [x, 0, -1.2], 0.7, RENK.ogrenci); k.scale.y = h;
      const o = yap(a.g, [x, h + alt, -1.2]), no = M.yazi(puan, { w: 0.9, h: 0.9, boy: 190 }); no.position.set(x, 0.62, -0.42); a.g.add(no);
      return { ad, puan, yap, x, h, alt, k, o, no };
    });
    const cam = koy(a.g, new T.BoxGeometry(10.4, 0.05, 2.6), new T.MeshStandardMaterial({ color: RENK.kod, transparent: true, opacity: 0.32 }), [0, 4 * KAT - 0.12, -1.2]); cam.castShadow = false;
    const e0 = a.et(a.g, [-5.1, 4 * KAT + 0.2, -0.2], 'Eşik: 4 puan', 'kod');
    a.v(); a.tl.fromTo(cam.position, { x: -14 }, { x: 0, duration: 0.9 }, 0.2); a.ac(e0, '>-0.2');
    s.filter((n) => n.puan < 4).forEach((n) => { a.renk(n.k.userData.govde.material, RENK.acikgri, '>-0.1'); a.tl.to(n.o.position, { y: -1.6, duration: 0.7, ease: 'power2.in' }, '<'); a.tl.to(n.k.scale, { y: 0.12, duration: 0.7, ease: 'power2.in' }, '<'); a.git(n.no, '<'); });
    a.v();
    const plaka = V.konular.map((k, i) => {
      const g = grup(a.g, [1.0 + i * 1.75, 0.1, 0.75]); koy(g, kutu(1.5, 1.35, 0.14, 0.16), mat(i === 2 ? RENK.kod : RENK.beyaz), [0, 0, 0], [R90, 0, 0]);
      const y = M.yazi(k.kod, { w: 1.1, h: 0.6, boy: 130, renk: i === 2 ? '#FFFFFF' : '#11211E' }); y.rotation.x = -0.75; y.position.set(0, 0.3, 0.5); g.add(y); return g;
    });
    plaka.forEach((g, i) => {
      const src = s[i % 2]; a.gel(g, i ? '>-0.1' : '>', 0.35);
      const o = src.yap(a.g, [src.x, src.h + src.alt, -1.2]); o.scale.multiplyScalar(0.55); a.gel(o, '<', 0.2);
      a.tl.to(o.position, { x: g.position.x, z: 0.55, duration: 0.8, ease: 'power1.inOut' }, '>'); a.tl.to(o.position, { y: src.alt * 0.55 + 0.22, duration: 0.8, ease: 'power2.in' }, '<');
    });
    a.katman(pk, 1, '>0.2');
    s.slice(0, 2).forEach((n, i) => a.don.push((t) => { n.o.rotation.y = Math.sin(t * 0.7 + i) * 0.4; }));
  }, { p: [0, 6.2, 13.4], t: [0, 1.7, 0] });

  // ---- 9 Senaryo ajanı ----
  istasyon('senaryo', (a) => {
    const pk = a.paket(2), r = M.robot(a.g, [-3.4, 0, -0.6], 1.15); r.rotation.y = 0.35;
    a.don.push((t) => { r.userData.bas.rotation.y = Math.sin(t * 0.8) * 0.18; r.userData.bas.position.y = 1.55 + Math.sin(t * 1.6) * 0.03; });
    const bel = [['Profil', RENK.ogrenci], ['Kazanım', RENK.kod], ['Standart içerik', RENK.gri], ['Sabit ögeler', RENK.kod]].map(([m, c], i) => { const b = M.belge(a.g, [-0.6 + i * 1.6, 1.25, -0.9 + (i % 2) * 0.3], { renk: c }); return [b, a.et(b, [0, 1.05, 0], m)]; });
    a.v(); bel.forEach(([b, e], i) => { a.gel(b, 0.15 + i * 0.3); a.ac(e); });
    a.tl.to({}, { duration: 0.5 });
    a.v(); a.tl.addLabel('oku');
    bel.forEach(([b, e], i) => { a.kapa(e, `oku+=${i * 0.08}`); a.tl.to(b.position, { x: -3.2, y: 1.2, z: 0.3, duration: 0.5, ease: 'power2.in' }, `oku+=${i * 0.12}`); a.git(b, '>-0.15', 0.2); });
    const am = [-0.4, 2.0, 4.4].map((x) => M.ampul(a.g, [x, 2.5, -0.9], 1.15)), ad = ['Tek uzun oturum mu, iki kısa oturum mu?', 'Metronom tempoyu korutur mu?', 'Yeni tel daha mı iyi duyulur?'].map((m, i) => a.et(am[i], [0, 1.25, 0], m, 'dar'));
    am.forEach((l, i) => { a.gel(l, i ? '>-0.1' : '>', 0.45); a.ac(ad[i]); a.tl.to(l.userData.cam, { emissiveIntensity: 0.35, duration: 0.3 }, '<'); });
    a.v(); a.tl.to(am[0].userData.cam, { emissiveIntensity: 1, duration: 0.5 }, '>'); a.renk(am[0].userData.cam, 0xFFD75E, '<'); a.tl.to(am[0].scale, { x: 1.6, y: 1.6, z: 1.6, duration: 0.5, ease: 'back.out(2)' }, '<');
    a.tl.to(am[2].userData.cam, { emissiveIntensity: 0, duration: 0.4 }, '<'); a.renk(am[2].userData.cam, RENK.acikgri, '<'); a.tl.to(am[1].userData.cam, { emissiveIntensity: 0.2, duration: 0.4 }, '<');
    a.v(); a.tl.addLabel('esle'); [am[1], am[2]].forEach((l) => a.git(l, 'esle')); ad.forEach((e) => a.kapa(e, 'esle'));
    a.tl.to(am[0].position, { x: 1.7, y: 2.0, duration: 0.7, ease: 'power2.inOut' }, 'esle');
    const es = [['Bağımsız değişken', -0.9, 3.5], ['Bağımlı değişken', 4.3, 3.5], ['Sayıltı', -0.9, 0.9], ['Sınırlılık', 4.3, 0.9]].map(([m, x, y]) => {
      const g = grup(a.g, [1.7, 2.1, -0.9]), v = new T.Vector3(x - 1.7, y - 2.1, 0), c = koy(g, sil(0.035, 0.035, v.length(), 8), mat(RENK.ajan), [v.x / 2, v.y / 2, 0]); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize());
      koy(g, kure(0.17), mat(RENK.ajan), [v.x, v.y, 0]); return [g, a.et(a.g, [x, y + 0.42, -0.9], m)];
    });
    es.forEach(([g, e]) => { a.gel(g, '>-0.15', 0.4); a.ac(e); });
    a.v(); es.forEach(([g, e]) => { a.git(g, '<'); a.kapa(e, '<'); }); a.git(am[0], '<');
    const plan = M.belge(a.g, [1.2, 2.0, -0.4], { renk: RENK.ajan, w: 2.1, h: 2.7, satir: 9 }), ep = a.et(plan, [0, 1.75, 0], 'Senaryo tasarımı', 'ajan'); a.gel(plan, '>', 0.6); a.ac(ep);
    a.kapa(ep, '>1'); a.tl.to(plan.position, { x: 0, y: 0.8, z: B, duration: 0.7, ease: 'power2.in' }, '<'); a.git(plan, '>-0.3', 0.3); a.katman(pk, 2, '>-0.1');
  }, { p: [0.2, 6, 13], t: [0.2, 1.8, 0] });

  // ---- 10 Üretim ajanı ----
  istasyon('uretim', (a) => {
    const pk = a.paket(3), r = M.robot(a.g, [3.6, 0, -0.6], 1.15); r.rotation.y = -0.4;
    a.don.push((t) => { r.userData.bas.rotation.y = Math.sin(t * 0.9) * 0.15; r.userData.bas.position.y = 1.55 + Math.sin(t * 1.7) * 0.03; });
    const duvar = koy(a.g, kutu(0.3, 3.4, 3.4, 0.14), mat(RENK.koyu), [-2.9, 1.7, -0.9]), std = M.belge(a.g, [-4.4, 1.3, -0.6], { renk: RENK.gri, w: 1.5, h: 2 }), x = M.carpi(a.g, [-2.7, 2, 0.95], RENK.hayir, 1.6);
    const e0 = a.et(std, [0, 1.35, 0], 'Standart örnek'), bel = [['Senaryo tasarımı', RENK.ajan], ['Görevin yapısı', RENK.gri], ['Kelime hedefleri', RENK.kod]].map(([m, c], i) => { const b = M.belge(a.g, [-1.4 + i * 1.5, 1.35, -0.9], { renk: c }); return [b, a.et(b, [0, 1.05 + (i % 2) * 0.42, 0], m)]; });
    a.v(); a.gel(std, 0.1); a.ac(e0); a.gel(duvar, '>', 0.45); a.gel(x, '>', 0.35); bel.forEach(([b, e]) => { a.gel(b, '>-0.1', 0.4); a.ac(e); });
    a.v(); a.tl.addLabel('oku'); bel.forEach(([b, e], i) => { a.kapa(e, 'oku'); a.tl.to(b.position, { x: 3.4, y: 1.2, z: 0.2, duration: 0.5, ease: 'power2.in' }, `oku+=${i * 0.12}`); a.git(b, '>-0.15', 0.2); });
    [duvar, std, x].forEach((o) => a.git(o, 'oku')); a.kapa(e0, 'oku');
    const parca = ['Senaryo', 'Adım 1', 'Adım 2', 'Adım 3', 'Mikro-görev'].map((m, i) => {
      const w = 1.35, px = -4.0 + i * 1.5, g = grup(a.g, [px, 1.5, -0.7]), tel = koy(g, new T.BoxGeometry(w, 1.9, 0.3), new T.MeshBasicMaterial({ color: RENK.gri, wireframe: true })), dolu = koy(g, kutu(w, 1.9, 0.3, 0.12), mat(i === 4 ? 0xF7B590 : 0xF9CDB3)); tel.castShadow = false;
      for (let j = 0; j < 4; j++) koy(dolu, kutu(j === 3 ? 0.6 : 0.95, 0.09, 0.05, 0.03), mat(RENK.ajan), [j === 3 ? -0.17 : 0, 0.5 - j * 0.3, 0.17]);
      return { g, dolu, e: a.et(g, [0, 1.25, 0], m) };
    });
    parca.forEach((q, i) => { a.gel(q.g, i ? '>-0.25' : '>', 0.35); a.ac(q.e); });
    parca.forEach((q) => { const s = q.dolu.scale; a.tl.fromTo(s, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.45, ease: 'back.out(1.4)' }, '>'); a.tl.fromTo(r.userData.kollar[0].rotation, { x: 0 }, { x: -1.2, duration: 0.22, yoyo: true, repeat: 1 }, '<'); });
    a.v(); a.tl.addLabel('topla', '>0.4'); parca.forEach((q, i) => { a.kapa(q.e, 'topla'); a.tl.to(q.g.position, { x: 0, y: 0.9, z: B, duration: 0.6, ease: 'power2.in' }, `topla+=${i * 0.08}`); a.git(q.g, '>-0.2', 0.2); }); a.katman(pk, 3, '>-0.1');
  }, { p: [-0.2, 6, 13], t: [-0.2, 1.8, 0] });

  // ---- 11 Otomatik kontroller ----
  istasyon('kontrol', (a) => {
    const pk = a.paket(4, [5.6, 0.1, 0.4]); pk.scale.setScalar(0.72);
    const kapi = V.kontroller.map((k, i) => {
      const x = 4.2 - i * 1.05, g = grup(a.g, [x, 0, 0.4]), m = mat(RENK.kod, {}, true);
      for (const z of [-0.95, 0.95]) koy(g, sil(0.09, 0.09, 1.9), m, [0, 0.95, z]);
      koy(g, kutu(0.26, 0.3, 2.3, 0.08), m, [0, 1.95, 0]); const t = M.tik(g, [0, 2.45, 0], RENK.evet, 0.8); t.rotation.y = 0; return { x, m, t, g };
    });
    const e0 = a.et(a.g, [0, 3.6, 0.4], 'Dokuz kapı, dokuz ölçüm', 'kod'); a.v(); a.ac(e0, 0); kapi.forEach((k, i) => a.gel(k.g, 0.05 + i * 0.06, 0.35)); a.tl.addLabel('gec', '>0.1');
    a.tl.to(pk.position, { x: -5.4, duration: 4.4, ease: 'none' }, 'gec');
    kapi.forEach((k) => { const at = `gec+=${((5.6 - k.x) / 11) * 4.4}`; a.olay.push(((5.6 - k.x) / 11) * 4.4 + a.tl.labels.gec); a.renk(k.m, RENK.evet, at, 0.25); a.gel(k.t, at, 0.35); });
    a.tl.set(pk.userData.katman[4], { visible: true }, '>');
    a.v(); const b = M.buyutec(a.g, [-3.2, 3.3, 1.6], 1.7), e1 = a.et(b, [1.5, 0.75, 0], 'Anlamı kim okuyacak?', 'ajan'); a.kapa(e0, '<'); a.gel(b, '>', 0.5); a.ac(e1); a.tasi(b, [-1.4, 3.3, 1.6], '>', 1.1);
  }, { p: [2.4, 6.6, 12.6], t: [0, 1.5, 0.2] });

  // ---- 12 Denetim ajanı ----
  istasyon('denetim', (a) => {
    a.paket(5); const r = M.robot(a.g, [-4.1, 0, -0.5], 1.15), by = M.buyutec(r, [1.05, 1.1, 0.75], 0.85); r.rotation.y = 0.4;
    a.don.push((t) => { by.position.x = 1.05 + Math.sin(t * 1.1) * 0.12; r.userData.bas.rotation.y = 0.1 + Math.sin(t * 0.9) * 0.14; });
    const d = V.denemeler[0], gos = [['Derinlik', d.derinlik], ['Tane büyüklüğü', d.tane]].map(([m, p], i) => {
      const g = grup(a.g, [0.2 + i * 2.6, 0, -0.9]); koy(g, sil(0.75, 0.8, 0.15), mat(RENK.koyu), [0, 0.08, 0]);
      const b = [0, 1, 2].map((j) => [koy(g, sil(0.6, 0.6, 0.78), mat(RENK.acikgri, { transparent: true, opacity: 0.5 }), [0, 0.6 + j * 0.86, 0]), j < p ? koy(g, sil(0.62, 0.62, 0.8), mat(RENK.ajan), [0, 0.6 + j * 0.86, 0]) : null]);
      return { g, b, e: a.et(g, [0, 3.35, 0], `${m} ${p}/3`, 'ajan') };
    });
    a.v(); gos.forEach((q, i) => { a.gel(q.g, 0.2 + i * 0.2); }); gos.forEach((q) => { q.b.forEach(([, n]) => n && a.gel(n, '>-0.1', 0.4)); a.ac(q.e); });
    a.v(); gos.forEach((q) => { a.git(q.g, '<'); a.kapa(q.e, '<'); });
    const kar = d.olcutler.map((o, i) => { const g = koy(a.g, kutu(0.82, 0.82, 0.16, 0.14), mat(RENK.acikgri, {}, true), [-1.5 + (i % 6) * 1.02, 3.75 - Math.floor(i / 6) * 1.02, -1.1]); return [g, o, o.gecti ? M.tik(g, [0, 0, 0.16], RENK.beyaz, 0.8) : M.carpi(g, [0, 0, 0.16], RENK.beyaz, 0.8)]; });
    a.tl.addLabel('kar', '>'); kar.forEach(([g], i) => a.gel(g, `kar+=${i * 0.03}`, 0.3));
    kar.forEach(([g, o, t], i) => { const at = `kar+=${0.6 + i * 0.12}`; a.tl.to(g.rotation, { x: Math.PI * 2, duration: 0.4 }, at); a.renk(g.material, o.gecti ? RENK.evet : RENK.hayir, at, 0.3); a.gel(t, at, 0.3); });
    a.v(); a.tl.addLabel('rub'); kar.forEach(([g]) => a.git(g, 'rub', 0.3));
    const s = d.rubrik.map((o, i) => { const h = Math.max(0.12, (o.puan ?? 0) * 2.6), g = grup(a.g, [-1.6 + i * 0.66, 0.1, -0.9]); koy(g, kutu(0.5, h, 0.5, 0.08), mat(o.puan === 1 ? RENK.ajan : 0xF6B48F), [0, h / 2, 0]); return g; });
    s.forEach((g, i) => { const at = `rub+=${0.35 + i * 0.12}`; a.tl.fromTo(g.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.5 }, at); });
    const cizgi = koy(a.g, new T.BoxGeometry(6.9, 0.05, 0.9), new T.MeshStandardMaterial({ color: RENK.kod, transparent: true, opacity: 0.4 }), [1.35, 0.1 + 2.6 * V.esik.rubrik, -0.9]); cizgi.castShadow = false; a.gel(cizgi, '>', 0.4);
    const e2 = a.et(a.g, [1.35, 3.6, -0.9], `Rubrik ortalaması ${V.sayi(d.ortalama)}`, 'ajan'); a.ac(e2, '>');
  }, { p: [0, 6.2, 13], t: [0, 1.95, 0] });

  // ---- 13 Karar ve revizyon ----
  istasyon('karar', (a) => {
    const pk = a.paket(6, [2.6, 0.1, 0.9]), dn = V.denemeler;
    const direk = grup(a.g, [0, 0, -0.9]); koy(direk, sil(0.14, 0.2, 3.4), mat(RENK.koyu), [0, 1.7, 0]);
    const tabela = [['Onaya', RENK.evet, -1, 3.1], ['Revizyona', RENK.ajan, 1, 2.45], ['Elle incelemeye', RENK.gri, -1, 1.8]].map(([m, c, y, h]) => { const g = grup(direk, [y * 1.15, h, 0.1]); koy(g, kutu(2.2, 0.5, 0.14, 0.12), mat(c)); const t = M.yazi(m, { w: 2, h: 0.46, boy: 74, renk: c === RENK.gri ? '#11211E' : '#FFFFFF' }); t.position.z = 0.1; g.add(t); return g; });
    const r = M.robot(a.g, [4.6, 0, -1.6], 0.75), er = a.et(r, [0, 3.3, 0], 'Üretim ajanı', 'ajan'); r.rotation.y = -0.5;
    a.v(); a.gel(direk, 0.1, 0.6); tabela.forEach((g) => a.gel(g, '>-0.2', 0.4)); a.gel(r, '<', 0.4); a.ac(er);
    const isaret = dn.map((d, i) => { const g = grup(a.g, [-3.4 + i * 0.0, 0, 0]); g.visible = true; const p = d.karar === 'uygun' ? M.tik(g, [0, 2.1, 0.9], RENK.evet, 2.2) : M.carpi(g, [0, 2.1, 0.9], RENK.hayir, 1.9); p.position.x = 2.6 + 3.4; return p; });
    const de = dn.map((d, i) => a.et(a.g, [2.6, 3.5, 0.9], `${i + 1}. deneme`, d.karar === 'uygun' ? 'evet' : 'hayir'));
    dn.forEach((d, i) => {
      a.v();
      if (i) {
        // Geri dönüş yayı: paket üretim ajanına gider, yeni metinle gelir.
        a.kapa(de[i - 1], '>'); a.git(isaret[i - 1], '<', 0.25);
        a.tl.to(pk.position, { x: 4.6, z: 0.1, duration: 0.6, ease: 'power1.in' }, '>'); a.tl.to(pk.position, { y: 1.1, duration: 0.3, yoyo: true, repeat: 1 }, '<');
        a.tl.to(pk.userData.katman[3].material, { duration: 0.01 }, '>'); a.tl.fromTo(r.userData.kollar[1].rotation, { x: 0 }, { x: -1.3, duration: 0.25, yoyo: true, repeat: 3 }, '>');
        a.tl.to(pk.position, { x: 2.6, z: 0.9, duration: 0.6, ease: 'power1.out' }, '>');
      }
      a.ac(de[i], '>'); a.gel(isaret[i], '>', 0.5);
      if (d.karar !== 'uygun') a.tl.to(tabela[1].scale, { x: 1.18, y: 1.18, duration: 0.25, yoyo: true, repeat: 1 }, '>');
    });
    const son = dn[dn.length - 1].karar === 'uygun';
    a.tl.to(tabela[son ? 0 : 2].scale, { x: 1.25, y: 1.25, duration: 0.3 }, '>'); a.tl.to(pk.position, { x: -3.6, duration: 1.2, ease: 'power2.inOut' }, '>');
    a.kapa(de[dn.length - 1], '<'); a.git(isaret[dn.length - 1], '<');
  }, { p: [0.6, 6, 13], t: [0.6, 1.8, 0] });

  // ---- 14 Akademisyen metni inceler ----
  istasyon('inceleme', (a) => {
    a.paket(6); const h = M.akademisyen(a.g, [-4.5, 0, 0.6], 1.35), r = M.robot(a.g, [4.3, 0, -0.5], 1.05); r.rotation.y = -0.45;
    a.don.push((t) => { r.userData.bas.rotation.y = Math.sin(t * 0.8) * 0.15; });
    const d = V.denemeler.map((n, i) => { const g = M.belge(a.g, [-2.1 + i * 2.1, 1.7, -1.2], { renk: RENK.hayir, w: 1.6, h: 2.1, satir: 7 }); return [g, a.et(g, [0, 1.4, 0], `${n.no}. deneme`, n.no === V.secilen.attempt ? 'akd' : 'gri')]; });
    a.v(); a.gel(h, 0.1, 0.5); d.forEach(([g, e]) => { a.gel(g, '>-0.15', 0.4); a.ac(e); }); a.tl.addLabel('sec', '>0.3');
    d.forEach(([g, e], i) => { if (V.denemeler[i].no === V.secilen.attempt) a.tl.to(g.position, { z: 0.2, y: 1.9, duration: 0.6 }, 'sec'); else { a.tl.to(g.scale, { x: 0.75, y: 0.75, duration: 0.5 }, 'sec'); } });
    a.v(); a.tl.addLabel('not'); d.forEach(([g, e], i) => { if (V.denemeler[i].no !== V.secilen.attempt) { a.git(g, 'not'); a.kapa(e, 'not'); } });
    const n = M.belge(a.g, [-3.4, 2.5, 0.8], { renk: RENK.akademisyen, w: 1.0, h: 1.0, satir: 2 }), en = a.et(n, [0, 0.85, 0], 'Akademisyenin notu', 'akd'); a.gel(r, 'not', 0.5); a.gel(n, '>', 0.4); a.ac(en);
    a.tasi(n, [0.7, 1.9, 0.75], '>0.4', 0.9); a.kapa(en, '>');
    const sm = d[V.denemeler.findIndex((x) => x.no === V.secilen.attempt)];
    a.v(); a.kapa(sm[1], '<'); a.tl.addLabel('git'); [n, sm[0]].forEach((o) => { a.tl.to(o.position, { x: 4.1, y: 1.1, z: 0.4, duration: 0.6, ease: 'power2.in' }, 'git'); a.git(o, 'git+=0.45', 0.2); });
    a.tl.fromTo(r.userData.kollar[0].rotation, { x: 0 }, { x: -1.3, duration: 0.25, yoyo: true, repeat: 3 }, 'git+=0.7');
    V.not.denemeler.forEach((x, i) => { const iyi = x.karar === 'uygun', g = M.belge(a.g, [-1.7 + i * 2.6, 1.85, -0.4], { renk: iyi ? RENK.evet : RENK.hayir, w: 1.8, h: 2.3, satir: 7 }); (iyi ? M.tik : M.carpi)(g, [0.75, 0.95, 0.2], iyi ? RENK.evet : RENK.hayir, 1.1); a.gel(g, i ? '>0.2' : '>', 0.5); a.ac(a.et(g, [0, 1.55, 0], `Notla ${x.no}. deneme`, iyi ? 'evet' : 'hayir')); });
  }, { t: [0, 1.75, 0] });

  // ---- 15 Videoya yerleştirme ----
  const ADIM = 1.02;
  istasyon('yerlestir', (a) => {
    const pk = a.paket(6), x = (i) => -4.6 + i * ADIM;
    const film = V.sahneler.map((s, i) => { const k = M.kare(a.g, [x(i), 2.3, -0.8], s.ornek ? RENK.gri : 0xBFE3DD, 0.98, 1.15), n = M.yazi(i + 1, { w: 0.6, h: 0.6, boy: 110 }); n.position.z = 0.1; k.add(n); return { k, s }; });
    const orn = film.filter((f) => f.s.ornek), e0 = a.et(a.g, [0, 3.85, -0.8], 'Konu 1.3 videosu: on sahne');
    a.v(); a.ac(e0, 0.1); film.forEach((f, i) => a.gel(f.k, 0.1 + i * 0.12, 0.4));
    a.v(); a.kapa(e0, '<'); a.tl.addLabel('cik');
    const yuva = orn.map((f) => { const g = grup(a.g, f.k.position.toArray()); [[0, 0.8, 0.98, 0.06], [0, -0.8, 0.98, 0.06], [-0.47, 0, 0.06, 1.6], [0.47, 0, 0.06, 1.6]].forEach(([p, q, w, h]) => koy(g, kutu(w, h, 0.08, 0.03), mat(RENK.ajan), [p, q, 0])); return g; });
    orn.forEach((f, i) => { a.tl.to(f.k.position, { z: 0.7, y: 1.4, duration: 0.7, ease: 'power2.inOut' }, 'cik'); a.gel(yuva[i], 'cik+=0.4', 0.4); });
    const e1 = orn.map((f) => a.et(f.k, [0, -1.15, 0], 'kontrol örneği', 'gri')); e1.forEach((e) => a.ac(e, 'cik+=0.6'));
    a.v(); a.tl.addLabel('tak'); e1.forEach((e) => a.kapa(e, 'tak')); orn.forEach((f) => { a.tl.to(f.k.position, { z: -3.5, y: 0.2, duration: 0.6, ease: 'power2.in' }, 'tak'); a.git(f.k, 'tak+=0.4', 0.2); });
    const yeni = orn.map((f) => { const k = M.kare(a.g, [f.k.position.x, 2.3, -0.8], 0xF6B48F, 0.98, 1.15), o = M.gitar(k, [0, -0.12, 0.15], 0.34); return { k, o }; });
    yeni.forEach((q, i) => { const p = q.k.position, at = `tak+=${0.5 + i * 0.35}`; a.gel(q.k, at, 0.35); a.tl.fromTo(p, { x: 0, y: 0.8, z: B }, { x: p.x, y: 2.3, z: -0.8, duration: 1, ease: 'power2.inOut' }, at); a.don.push((t) => { q.o.rotation.y = Math.sin(t + i) * 0.4; }); });
    const e2 = a.et(a.g, [0, 3.85, -0.8], 'Sekiz sahne ortak, iki sahne bu öğrencinin', 'ajan'); a.ac(e2, '>'); yuva.forEach((g) => a.git(g, '<', 0.3)); a.katman(pk, 6, '<');
  }, { p: [0, 5.4, 13], t: [0, 1.9, 0] });

  // ---- 16 Şablon ----
  istasyon('sablon', (a) => {
    a.paket(7); const e = M.ekran(a.g, [0, 2.45, -1.1], 7.4, 4), y = grup(e, [0, -0.1, 0.14]);
    const yuva = [-2.15, 2.15].map((x) => { const g = grup(y, [x, 0, 0]); [[0, 0.75, 2.5, 0.06], [0, -0.75, 2.5, 0.06], [-1.25, 0, 0.06, 1.5], [1.25, 0, 0.06, 1.5]].forEach(([p, q, w, h]) => koy(g, kutu(w, h, 0.06, 0.02), mat(RENK.gri), [p, q, 0])); return g; });
    const ok = grup(y); koy(ok, kutu(1.1, 0.08, 0.06, 0.02), mat(RENK.koyu)); for (const s of [-1, 1]) koy(ok, kutu(0.42, 0.08, 0.06, 0.02), mat(RENK.koyu), [0.42, s * 0.13, 0], [0, 0, -s * 0.75]);
    const kart = (x, m, c, yk) => { const g = grup(y, [x, 0, 0.08]); koy(g, kutu(2.44, 1.44, 0.12, 0.16), mat(c)); const t = M.yazi(m, { w: 2.3, h: 1, boy: 66, renk: yk }); t.position.z = 0.09; g.add(t); return g; };
    const S1 = V.sablon.kontrol, S2 = V.sablon.gitar;
    const k1 = [kart(-2.15, S1.neyinKisa, RENK.acikgri, '#11211E'), kart(2.15, S1.neyeKisa, RENK.acikgri, '#11211E')], k2 = [kart(-2.15, S2.neyinKisa, 0xF6B48F, '#11211E'), kart(2.15, S2.neyeKisa, 0xF6B48F, '#11211E')];
    const git = M.gitar(a.g, [4.9, 1.35, 0.3], 1), e0 = a.et(e, [0, 2.3, 0], 'Değişken şeması şablonu'), e1 = a.et(yuva[0], [0, 1.1, 0.1], 'Neyin?', 'koyu'), e2 = a.et(yuva[1], [0, 1.1, 0.1], 'Neye?', 'koyu');
    a.don.push((t) => { git.rotation.y = -0.4 + Math.sin(t * 0.8) * 0.35; });
    a.v(); a.gel(e, 0.1, 0.6); a.ac(e0); yuva.forEach((g, i) => { a.gel(g, '>-0.1', 0.35); a.ac(i ? e2 : e1); }); a.gel(ok, '>', 0.35);
    a.v(); k1.forEach((k) => { a.gel(k, '>-0.1', 0.4); a.tl.fromTo(k.position, { z: 2.4 }, { z: 0.08, duration: 0.6 }, '<'); });
    a.v(); a.tl.addLabel('degis'); a.gel(git, 'degis', 0.5); k1.forEach((k) => { a.tl.to(k.rotation, { y: R90, duration: 0.3, ease: 'power2.in' }, 'degis+=0.2'); a.tl.set(k, { visible: false }, 'degis+=0.5'); });
    k2.forEach((k) => { a.tl.fromTo(k.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.01 }, 'degis+=0.5'); a.tl.fromTo(k.rotation, { y: -R90 }, { y: 0, duration: 0.4 }, 'degis+=0.5'); });
  }, { p: [0.4, 5, 13], t: [0.4, 2.2, 0] });

  // ---- 17 Ses, süre, görüntü ----
  istasyon('ses', (a) => {
    a.paket(7); const N = 46, dalga = (y, c, tohum, ek) => { const g = grup(a.g, [-3.9, y, -0.8]), m = mat(c), b = []; for (let i = 0; i < N + ek; i++) { const h = 0.18 + Math.abs(Math.sin(i * 0.73 + tohum) * Math.cos(i * 0.31 + tohum * 2)) * 1.0; b.push(koy(g, kutu(0.1, h, 0.16, 0.04), m, [i * 0.17, 0, 0])); } return { g, b }; };
    const d1 = dalga(3.3, 0x8FA19C, 1, 0), d2 = dalga(1.6, RENK.ajan, 2.4, 6), e1 = a.et(a.g, [-4.75, 3.3, -0.8], 'kontrol', 'gri'), e2 = a.et(a.g, [-4.75, 1.6, -0.8], 'kişisel', 'ajan');
    const sinir = koy(a.g, kutu(0.08, 4, 0.3, 0.03), mat(RENK.kod), [-3.9 + (N - 0.4) * 0.17, 2.3, -0.8]), es = a.et(a.g, [-3.9 + N * 0.17, 4.6, -0.8], 'kilitli süre', 'kod');
    a.v(); a.ac(e1, 0.1); d1.b.forEach((b, i) => a.gel(b, 0.1 + i * 0.02, 0.25)); a.tl.addLabel('d2', '>0.1'); a.ac(e2, 'd2'); d2.b.forEach((b, i) => a.gel(b, `d2+=${i * 0.02}`, 0.25));
    a.v(); a.gel(sinir, '>', 0.4); a.ac(es); a.tl.to(d2.g.scale, { x: N / (N + 6), duration: 1.1, ease: 'power2.inOut' }, '>0.3'); a.tl.to(sinir.scale, { x: 2, duration: 0.2, yoyo: true, repeat: 1 }, '>');
    a.v(); a.tl.addLabel('bir'); [e1, e2, es].forEach((e) => a.kapa(e, 'bir')); a.git(sinir, 'bir'); [d1, d2].forEach((d) => { a.tl.to(d.g.position, { y: 0.4, duration: 0.5, ease: 'power2.in' }, 'bir'); a.git(d.g, 'bir+=0.3', 0.3); });
    const ek = ['kontrol', 'kisisel'].map((s, i) => { const g = M.ekran(a.g, [-2.6 + i * 5.2, 2.3, -0.8], 4.6, 2.75); if (i) M.gitar(g, [0, -0.35, 0.2], 0.75); else { koy(g, kutu(1.5, 1.1, 0.12, 0.1), mat(RENK.akademisyen), [0, 0, 0.16]); koy(g, kutu(0.06, 1.1, 0.14, 0.02), mat(RENK.beyaz), [0, 0, 0.17]); } return [g, a.et(g, [0, 1.65, 0], i ? 'kişisel sürüm' : 'kontrol sürümü', i ? 'ajan' : 'gri')]; });
    ek.forEach(([g, e]) => { a.gel(g, '>-0.1', 0.5); a.ac(e); });
  }, { p: [0, 5.4, 13], t: [0, 2.1, 0] });

  // ---- 18 Akademisyen onayı ----
  istasyon('akademisyen', (a) => {
    const pk = a.paket(7), h = M.akademisyen(a.g, [-4.6, 0, 0.7], 1.35);
    const ek = [0, 1].map((i) => { const g = M.ekran(a.g, [-1.2 + i * 4.1, 2.35, -1.2], 3.7, 2.4); if (i) M.gitar(g, [0, -0.3, 0.2], 0.68); else { koy(g, kutu(1.3, 0.95, 0.12, 0.1), mat(RENK.akademisyen), [0, 0, 0.16]); koy(g, kutu(0.06, 0.95, 0.14, 0.02), mat(RENK.beyaz), [0, 0, 0.17]); } return [g, a.et(g, [0, 1.5, 0], i ? 'kişisel içerik' : 'standart içerik', i ? 'ajan' : 'gri')]; });
    a.v(); a.gel(h, 0.1, 0.5); ek.forEach(([g, e]) => { a.gel(g, '>-0.1', 0.45); a.ac(e); }); a.tl.to(h.rotation, { y: 0.5, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '>');
    a.v(); const dg = [['Onayla', RENK.evet, 'evet'], ['Notla yeniden üret', RENK.ajan, 'ajan'], ['Reddet', RENK.hayir, 'hayir']].map(([m, c, s], i) => { const g = grup(a.g, [[-2.5, 1.95, 4.3][i], 0, 0.7]); koy(g, sil(0.62, 0.7, 0.3), mat(RENK.koyu), [0, 0.15, 0]); koy(g, sil(0.48, 0.5, 0.3), mat(c), [0, 0.38, 0]); return [g, a.et(g, [0, 0.95, 0], m, s)]; });
    dg.forEach(([g, e]) => { a.gel(g, '>-0.15', 0.4); a.ac(e); });
    a.v(); const mh = M.muhur(a.g, [0, 3.2, B]); dg.forEach(([, e], i) => i && a.kapa(e, '<')); a.tl.to(dg[0][0].children[1].position, { y: 0.26, duration: 0.2 }, '>'); a.gel(mh, '>', 0.35); a.tl.to(mh.position, { y: 1.35, duration: 0.35, ease: 'power3.in' }, '>'); a.katman(pk, 7, '>-0.05'); a.tl.to(mh.position, { y: 3.4, duration: 0.5 }, '>'); a.git(mh, '>-0.2', 0.3);
  }, { p: [0, 6, 13], t: [0, 1.85, 0] });

  // ---- 19 Ders videosu ----
  istasyon('ogrenci', (a) => {
    const y = [0, 1].map((i) => {
      const g = grup(a.g, [-2.65 + i * 5.3, 0, 0]), e = M.ekran(g, [0, 2.75, -1.5], 4.5, 2.7), p = M.piyon(g, i ? RENK.ogrenci : RENK.beyaz, [0, 0, 1.5], 1.05);
      if (i) M.gitar(e, [0, -0.3, 0.2], 0.72); else { koy(e, kutu(1.5, 1.1, 0.12, 0.1), mat(RENK.akademisyen), [0, 0, 0.16]); koy(e, kutu(0.06, 1.1, 0.14, 0.02), mat(RENK.beyaz), [0, 0, 0.17]); }
      const kare = V.sahneler.map((n, j) => [koy(g, kutu(0.36, 0.5, 0.12, 0.06), mat(RENK.acikgri, {}, true), [-2.02 + j * 0.45, 0.42, 0]), n.ornek]);
      return { g, e, p, kare, et: a.et(e, [0, 1.65, 0], i ? 'deney' : 'kontrol', i ? 'koyu' : 'gri') };
    });
    a.v(); y.forEach((q, i) => { a.gel(q.e, 0.1 + i * 0.1, 0.5); a.gel(q.p, '<0.2', 0.4); a.ac(q.et, '<'); q.kare.forEach(([m]) => a.gel(m, '<0.02', 0.3)); });
    a.v(); a.tl.addLabel('izle'); y.forEach((q, i) => q.kare.forEach(([m, ornek], j) => { a.renk(m.material, ornek ? (i ? RENK.ajan : RENK.akademisyen) : 0x9CC9C1, `izle+=${j * 0.32}`, 0.25); if (ornek) a.tl.to(m.position, { y: 0.78, duration: 0.3 }, `izle+=${j * 0.32}`); }));
    const es = y.map((q, i) => a.et(q.kare[3][0], [i ? 0.9 : 0.9, 0.62, 0], 'örnek sahneleri', i ? 'ajan' : 'akd')); es.forEach((e) => a.ac(e, '>'));
  }, { p: [0, 6.2, 13.4], t: [0, 2, 0] });

  // ---- 20 Mikro-görev ----
  istasyon('gorev', (a) => {
    const gt = M.gitar(a.g, [-2.6, 1.05, -0.9], 1.05), mt = M.metronom(a.g, [2.4, 0.08, -0.7], 1.15), e1 = a.et(a.g, [-2.6, 3.75, -0.9], 'Videodaki örnek: çalışma düzeni'), e2 = a.et(a.g, [2.4, 3.75, -0.7], 'Görev: metronom', 'ajan');
    const p = M.piyon(a.g, RENK.ogrenci, [-4.7, 0, 1.7], 1);
    a.don.push((t) => { mt.userData.kol.rotation.z = Math.sin(t * 4.2) * 0.38; gt.rotation.y = Math.sin(t * 0.7) * 0.3; });
    a.v(); a.gel(gt, 0.1, 0.6); a.ac(e1); a.gel(mt, '>0.2', 0.6); a.ac(e2);
    a.v(); a.tl.addLabel('kutular'); [gt, mt].forEach((o) => a.git(o, 'kutular')); [e1, e2].forEach((e) => a.kapa(e, 'kutular'));
    const sinif = V.gorev.parts[0], anahtar = V.gorev.key.p1, renk = [RENK.kod, RENK.akademisyen, RENK.ogrenci, RENK.ajan];
    const kutular = sinif.categories.map((m, i) => { const g = grup(a.g, [-3.3 + i * 2.35, 0.08, 0.2]), c = mat(renk[i]); [[0, 0.45, 0.6, 1.8, 0.9, 0.1], [0, 0.45, -0.6, 1.8, 0.9, 0.1]].forEach(([x, y, z, w, h, d]) => koy(g, kutu(w, h, d, 0.05), c, [x, y, z])); for (const x of [-0.87, 0.87]) koy(g, kutu(1.2, 0.9, 0.1, 0.05), c, [x, 0.45, 0], [0, R90, 0]); return [g, a.et(g, [0, 0.42, 0.75], m)]; });
    kutular.forEach(([g, e], i) => { a.gel(g, `kutular+=${0.4 + i * 0.12}`, 0.4); a.ac(e); });
    const kart = sinif.items.map((x, i) => { const g = grup(a.g, [-3.9 + i * 1.6, 3.5, -0.8]); koy(g, kutu(1.35, 0.95, 0.1, 0.1), mat(RENK.kagit)); const n = M.yazi('abcdef'[i], { w: 0.5, h: 0.5, boy: 96 }); n.position.set(-0.42, 0.12, 0.07); g.add(n); koy(g, kutu(0.6, 0.08, 0.03, 0.03), mat(RENK.gri), [0.22, 0.16, 0.06]); koy(g, kutu(0.6, 0.08, 0.03, 0.03), mat(RENK.gri), [0.22, -0.04, 0.06]); return [g, x.id]; });
    kart.forEach(([g]) => a.gel(g, '>-0.2', 0.35));
    a.v(); const dolu = [0, 0, 0, 0];
    kart.forEach(([g, id], i) => { const h = anahtar.placement[id], n = dolu[h]++, k = kutular[h][0].position, t = M.tik(g, [0.62, 0.45, 0.12], RENK.evet, 0.8); a.tl.to(g.position, { x: k.x + (n ? 0.22 : -0.12), y: 1.25 + n * 0.28, z: k.z - 0.1 - n * 0.22, duration: 0.65, ease: 'power2.inOut' }, i ? '>-0.3' : '>'); a.gel(t, '>-0.05', 0.25); });
    a.v(); a.tl.addLabel('yaz'); kart.forEach(([g]) => a.git(g, 'yaz', 0.3)); kutular.forEach(([g, e]) => { a.git(g, 'yaz', 0.3); a.kapa(e, 'yaz'); });
    ['H₀', 'Yönlü H₁'].forEach((m, i) => { const g = M.belge(a.g, [-1.7 + i * 3.5, 1.75, -0.6], { renk: RENK.ogrenci, w: 2.4, h: 2.3, satir: 5 }); a.gel(g, i ? '>-0.1' : 'yaz+=0.4', 0.5); a.ac(a.et(g, [0, 1.55, 0], m)); a.gel(M.tik(g, [1.05, 0.95, 0.15], RENK.evet, 1), '>', 0.3); });
  }, { p: [0, 6, 13.2], t: [0, 1.95, 0] });

  // ---- 21 Yansıma ve durumsal ilgi ----
  istasyon('durumsal', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-4.2, 0, 1.3], 1.15), y = M.belge(a.g, [0.4, 1.95, -0.8], { renk: RENK.ogrenci, w: 3.4, h: 3, satir: 7 }), ey = a.et(y, [0, 1.85, 0], 'Yansıma: açık uçlu tek soru', 'ogr');
    a.v(); a.gel(y, 0.1, 0.6); a.ac(ey); a.zipla(p, -3, 1.1, '<', 0.8);
    a.v(); a.git(y, '>', 0.35); a.kapa(ey, '<'); const f = M.olcek(a.g, [0.5, 2.15, -0.8], 6, false, 6.2, 3.8), e = a.et(f, [0, 2.25, 0], 'Durumsal ilgi: 6 madde, 5 seçenek', 'kod'); a.gel(f, '>', 0.5); a.ac(e); rowIn(a, f, 0.35);
    a.v(); const t = f.userData.satir[5]; a.renk(t.cizgi.material, RENK.ajan, '>', 0.4); t.d.forEach((m, i) => a.renk(m.material, RENK.ajan, `<${i ? 0.06 : 0}`, 0.3)); a.ac(a.et(t.s, [-2.5, -0.42, 0.1], 'ters madde', 'ajan'), '<');
  }, { p: [0, 5.8, 13.2], t: [0, 2, 0] });

  // ---- 22 Epistemik duygular ----
  istasyon('epistemik', (a) => {
    const p = M.piyon(a.g, RENK.ogrenci, [-4.8, 0, 1.7], 1);
    const sut = V.olcek.duygu.maddeler.map((m, i) => { const g = grup(a.g, [-3.7 + i * 1.3, 0, -0.7]), taban = koy(g, sil(0.5, 0.55, 0.14), mat(RENK.kod), [0, 0.08, 0]); void taban; let y = 0.2; const k = [0, 1, 2, 3, 4].map((j) => { const r = 0.13 + j * 0.065; y += r; const o = koy(g, kure(r), mat(0xAAB3F5), [0, y, 0]); y += r + 0.03; return o; }); return [g, k, a.et(g, [0, i % 2 ? 3.55 : 3.05, 0], m.metin)]; });
    a.v(); sut.forEach(([g, k, e], i) => { a.gel(g, i ? '>-0.28' : 0.1, 0.35); a.ac(e, '<'); k.forEach((o, j) => a.gel(o, `<${j ? 0.05 : 0}`, 0.25)); });
    a.v(); a.tl.addLabel('zaman'); sut.forEach(([g, , e]) => { a.git(g, 'zaman', 0.35); a.kapa(e, 'zaman'); });
    const nokta = Array.from({ length: 9 }, (_, i) => { const g = grup(a.g, [-4 + i * 1.02, 0.08, -0.6]); koy(g, sil(0.4, 0.44, 1.1), mat(i ? RENK.kod : RENK.ogrenci), [0, 0.55, 0]); const n = M.yazi(i, { w: 0.6, h: 0.6, boy: 120, renk: i ? '#FFFFFF' : '#11211E' }); n.position.set(0, 0.55, 0.45); g.add(n); const f = M.belge(g, [0, 1.65, 0], { renk: i ? RENK.kod : RENK.ogrenci, w: 0.66, h: 0.86, satir: 2 }); void f; return g; });
    nokta.forEach((g, i) => a.gel(g, `zaman+=${0.4 + i * 0.13}`, 0.4)); const ez = [a.et(nokta[0], [0, 2.75, 0], 'ilk ölçüm', 'ogr'), a.et(nokta[4], [0.5, 2.75, 0], 'her modülün sonunda yeniden', 'kod')]; ez.forEach((e) => a.ac(e, '>'));
    a.v(); a.tl.addLabel('karsi'); nokta.forEach((g) => a.git(g, 'karsi', 0.3)); ez.forEach((e) => a.kapa(e, 'karsi')); a.git(p, 'karsi', 0.3);
    const tz = grup(a.g, [0, 0, -0.8]); koy(tz, sil(0.12, 0.2, 2.9), mat(RENK.koyu), [0, 1.45, 0]); const kol = koy(tz, kutu(6, 0.14, 0.16, 0.05), mat(RENK.koyu), [0, 2.9, 0]);
    [-1, 1].forEach((x) => { const k = grup(kol, [x * 2.8, -1.1, 0]); koy(k, sil(1.05, 0.8, 0.16), mat(x < 0 ? RENK.gri : RENK.koyu)); koy(k, sil(0.02, 0.02, 1.1, 6), mat(RENK.gri), [0, 0.55, 0]); [-0.45, 0.05, 0.5].forEach((dx, i) => M.piyon(k, x > 0 && i === 1 ? RENK.ogrenci : RENK.beyaz, [dx, 0.08, i === 1 ? 0.3 : -0.2], 0.62)); a.don.push(() => { k.rotation.z = -kol.rotation.z; }); a.ac(a.et(a.g, [x * 2.8, 3.6, -0.8], x < 0 ? 'kontrol' : 'deney', x < 0 ? 'gri' : 'koyu'), 'karsi+=0.9'); });
    a.gel(tz, 'karsi+=0.4', 0.6); a.tl.to(kol.rotation, { z: 0.06, duration: 0.7, yoyo: true, repeat: 3, ease: 'sine.inOut' }, '>');
  }, { p: [0, 5.8, 13.4], t: [0, 1.95, 0] });

  // ---- Genel bakış: istasyon adları ve bantta akan paketler ----
  const adlar = istasyonlar.map((s, i) => etiket(-1, s.g, [0, 5.6, -2], '', 'istasyon'));
  const gezgin = { paket: M.paket(sahne, [0, 0, 0], 8), piyon: M.piyon(sahne, RENK.ogrenci, [0, 0, 0], 0.95) };
  const akan = Array.from({ length: 11 }, (_, i) => ({ g: M.paket(sahne, [0, 0, 0], 8), u: i / 11 }));
  function yerlestir(o, u, y = 0.1) { const p = tamYol.getPointAt(Math.min(1, Math.max(0, u))), t = tamYol.getTangentAt(Math.min(0.9999, Math.max(0, u))); o.position.set(p.x, y, p.z); o.rotation.y = Math.atan2(-t.z, t.x); }
  const katmanSayisi = [0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 8];
  const katmanGoster = (o, n) => o.userData.katman.forEach((k, j) => { k.visible = j < n; });

  return { sahne, gunes, istasyonlar, etiketler, adlar, dokular, gezgin, akan, yolda, yerlestir, katmanSayisi, katmanGoster, YER };
};
