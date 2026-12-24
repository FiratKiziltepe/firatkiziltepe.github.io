/* Sahnede kullanılan 3B parçalar. Geometriler uygulamanın açılış sahnesindeki dille (scripts/design/models.js) aynıdır. */
window.Model = (() => {
  const T = window.THREE;
  if (T.ColorManagement && 'legacyMode' in T.ColorManagement) T.ColorManagement.legacyMode = false;
  const R90 = Math.PI / 2;
  const RENK = {
    zemin: 0xE6EEEC, beyaz: 0xFBFAF7, kagit: 0xFFFFFF, gri: 0xB4C1BE, acikgri: 0xD3DDDA, koyu: 0x27323A,
    ogrenci: 0xF6C445, kod: 0x5B6BE8, ajan: 0xEE6C2B, akademisyen: 0x0E8C7F,
    evet: 0x2E9E63, hayir: 0xD64545, kahve: 0xB9753F, koyukahve: 0x6B4226, basket: 0xE8803A,
  };
  const bellek = new Map();
  /** Aynı renkteki malzeme paylaşılır; `ozel` ise yeni kopya döner (tek tek renklendirilen parçalar). */
  function mat(c, o = {}, ozel = false) {
    const k = c + JSON.stringify(o);
    if (!ozel && bellek.has(k)) return bellek.get(k);
    const m = new T.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0, ...o });
    if (!ozel) bellek.set(k, m);
    return m;
  }
  function koy(g, geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
    const x = new T.Mesh(geo, m);
    x.position.set(...p); x.rotation.set(...r); x.scale.set(...s);
    x.castShadow = true; x.receiveShadow = true;
    g.add(x);
    return x;
  }
  const kure = (r) => new T.SphereGeometry(r, 30, 20);
  const sil = (a, b, h, n = 36) => new T.CylinderGeometry(a, b, h, n);
  const halka = (R, r, yay = Math.PI * 2) => new T.TorusGeometry(R, r, 14, 48, yay);
  function kutu(w, h, d, r = 0.1) {
    const b = Math.min(r, d / 2 - 0.001, 0.07), W = w - 2 * b, H = h - 2 * b, q = Math.max(Math.min(r - b, W / 2, H / 2), 0.001);
    const s = new T.Shape();
    s.moveTo(-W / 2 + q, -H / 2); s.lineTo(W / 2 - q, -H / 2); s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + q);
    s.lineTo(W / 2, H / 2 - q); s.quadraticCurveTo(W / 2, H / 2, W / 2 - q, H / 2);
    s.lineTo(-W / 2 + q, H / 2); s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - q);
    s.lineTo(-W / 2, -H / 2 + q); s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + q, -H / 2);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
    g.center();
    return g;
  }
  const grup = (ust, p = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); if (ust) ust.add(g); return g; };

  /** Sahnenin içindeki yazı: tuvale çizilip düzleme giydirilir. */
  function yazi(metin, { w = 1, h = 0.4, boy = 64, renk = '#11211E', zemin = null, kalin = 700, yazitipi = 'Baslik' } = {}) {
    const c = document.createElement('canvas'), o = 256;
    c.width = Math.round(w * o); c.height = Math.round(h * o);
    const x = c.getContext('2d');
    if (zemin) { x.fillStyle = zemin; x.fillRect(0, 0, c.width, c.height); }
    x.fillStyle = renk; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `${kalin} ${boy}px ${yazitipi}, sans-serif`;
    const satir = String(metin).split('\n');
    satir.forEach((s, i) => x.fillText(s, c.width / 2, c.height / 2 + (i - (satir.length - 1) / 2) * boy * 1.15, c.width * 0.94));
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    return m;
  }

  // ---- Kişiler ----
  function piyon(ust, renk, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), m = mat(renk);
    koy(g, sil(0.42, 0.46, 0.12), m, [0, 0.06, 0]); koy(g, sil(0.13, 0.38, 0.86), m, [0, 0.55, 0]); koy(g, kure(0.3), m, [0, 1.2, 0]);
    g.scale.setScalar(s);
    return g;
  }
  function akademisyen(ust, p = [0, 0, 0], s = 1) {
    const g = piyon(ust, RENK.akademisyen, p, s), k = mat(RENK.koyu);
    koy(g, sil(0.24, 0.26, 0.14), k, [0, 1.42, 0]); koy(g, kutu(0.78, 0.78, 0.06, 0.05), k, [0, 1.52, 0], [R90, 0, 0.5]);
    koy(g, sil(0.02, 0.02, 0.3, 8), mat(RENK.ogrenci), [0.36, 1.38, 0.12]);
    for (const x of [-0.12, 0.12]) koy(g, halka(0.09, 0.018), k, [x, 1.2, 0.28]);
    return g;
  }
  /** YZ ajanı: gövdesinin rengi hep turuncu; elindeki alet görevini söyler. */
  function robot(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), bas = grup(g, [0, 1.55, 0]);
    const isik = mat(0x17C3AE, { emissive: 0x17C3AE, emissiveIntensity: 0.7 }, true);
    koy(g, kutu(1.05, 0.9, 0.7, 0.22), mat(RENK.ajan), [0, 0.62, 0]); koy(g, sil(0.42, 0.5, 0.18), mat(RENK.koyu), [0, 0.09, 0]);
    koy(g, kutu(0.5, 0.3, 0.06, 0.08), mat(RENK.beyaz), [0, 0.68, 0.36]);
    koy(bas, kutu(1.3, 0.98, 0.92, 0.28), mat(RENK.beyaz)); koy(bas, kutu(0.98, 0.6, 0.1, 0.2), mat(RENK.koyu), [0, 0, 0.44]);
    const gozler = [-1, 1].map((i) => koy(bas, kure(0.11), isik, [i * 0.23, 0.05, 0.5]));
    koy(bas, kutu(0.26, 0.05, 0.04, 0.02), isik, [0, -0.15, 0.5]);
    for (const i of [-1, 1]) koy(bas, sil(0.14, 0.14, 0.14), mat(RENK.ajan), [i * 0.7, 0, 0], [0, 0, R90]);
    koy(bas, sil(0.03, 0.03, 0.26), mat(RENK.gri), [0, 0.6, 0]); koy(bas, kure(0.1), mat(RENK.ajan), [0, 0.78, 0]);
    const kollar = [-1, 1].map((i) => { const k = grup(g, [i * 0.62, 0.9, 0.05]); koy(k, sil(0.09, 0.09, 0.6), mat(RENK.gri), [0, -0.25, 0]); koy(k, kure(0.15), mat(RENK.koyu), [0, -0.58, 0]); return k; });
    g.scale.setScalar(s); g.userData = { bas, gozler, kollar, isik };
    return g;
  }

  // ---- İlgi nesneleri ----
  function gitar(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), sag = [[0, -0.95], [0.48, -0.88], [0.7, -0.5], [0.52, -0.08], [0.43, 0.14], [0.5, 0.42], [0.36, 0.68], [0, 0.76]];
    const n = [...sag, ...sag.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new T.Vector2(x, y));
    const sekil = new T.Shape(new T.SplineCurve([...n, n[0]]).getPoints(80));
    const govde = new T.ExtrudeGeometry(sekil, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }); govde.translate(0, 0, -0.1);
    koy(g, govde, mat(0xD9924E, { roughness: 0.4 }));
    koy(g, sil(0.2, 0.2, 0.02), mat(RENK.koyukahve), [0, 0.12, 0.155], [R90, 0, 0]); koy(g, halka(0.23, 0.025), mat(RENK.beyaz), [0, 0.12, 0.155]);
    koy(g, kutu(0.5, 0.09, 0.07, 0.03), mat(RENK.koyukahve), [0, -0.48, 0.17]);
    koy(g, kutu(0.17, 1.35, 0.1, 0.03), mat(RENK.koyukahve), [0, 1.0, 0.14]); koy(g, kutu(0.3, 0.42, 0.09, 0.06), mat(RENK.koyukahve), [0, 1.84, 0.12]);
    for (let i = 0; i < 6; i++) koy(g, kutu(0.17, 0.018, 0.02, 0.005), mat(RENK.gri), [0, 0.5 + i * 0.18, 0.2]);
    for (const x of [-0.05, -0.017, 0.017, 0.05]) koy(g, kutu(0.008, 2.2, 0.008, 0.002), mat(RENK.beyaz), [x, 0.6, 0.215]);
    for (const y of [1.74, 1.94]) for (const i of [-1, 1]) koy(g, kure(0.05), mat(RENK.beyaz), [i * 0.2, y, 0.12]);
    g.scale.setScalar(s);
    return g;
  }
  function futbol(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), gor = new Set(), k = new T.IcosahedronGeometry(1, 0).attributes.position;
    koy(g, kure(1), mat(RENK.beyaz));
    for (let i = 0; i < k.count; i++) {
      const v = [k.getX(i), k.getY(i), k.getZ(i)], a = v.map((n) => n.toFixed(2)).join();
      if (gor.has(a)) continue; gor.add(a);
      koy(g, kure(0.4), mat(RENK.koyu), v.map((n) => n * 0.635));
    }
    g.scale.setScalar(s);
    return g;
  }
  function basketbol(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), c = mat(RENK.koyu);
    koy(g, kure(1), mat(RENK.basket));
    koy(g, halka(0.985, 0.03), c); koy(g, halka(0.985, 0.03), c, [0, 0, 0], [0, R90, 0]); koy(g, halka(0.985, 0.03), c, [0, 0, 0], [R90, 0, 0]);
    for (const i of [-1, 1]) koy(g, halka(0.8, 0.03), c, [i * 0.58, 0, 0], [0, R90, 0]);
    g.scale.setScalar(s);
    return g;
  }
  function klaket(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p);
    koy(g, kutu(1.8, 1.15, 0.18, 0.1), mat(RENK.koyu), [0, -0.3, 0]);
    for (const y of [-0.12, -0.4]) koy(g, kutu(1.3, 0.08, 0.03, 0.03), mat(RENK.gri), [0, y, 0.1]);
    for (const [y, r] of [[0.42, 0], [0.7, 0.28]]) {
      const k = grup(g, [-0.9, y, 0]); k.rotation.z = r;
      koy(k, kutu(1.8, 0.25, 0.2, 0.06), mat(RENK.koyu), [0.9, 0, 0]);
      for (let i = 0; i < 4; i++) koy(k, kutu(0.2, 0.255, 0.205, 0.02), mat(RENK.beyaz), [0.28 + i * 0.42, 0, 0]);
    }
    g.scale.setScalar(s);
    return g;
  }

  // ---- Eşyalar ----
  /** Yazılı kâğıt: `renk` üst şeridin rengi. */
  function belge(ust, p = [0, 0, 0], { renk = RENK.gri, w = 1.1, h = 1.45, satir = 5 } = {}) {
    const g = grup(ust, p);
    koy(g, kutu(w, h, 0.05, 0.08), mat(RENK.kagit)); koy(g, kutu(w * 0.8, 0.16, 0.03, 0.04), mat(renk), [0, h / 2 - 0.22, 0.03]);
    for (let i = 0; i < satir; i++) koy(g, kutu(w * (i % 3 === 2 ? 0.5 : 0.8), 0.06, 0.02, 0.02), mat(RENK.acikgri), [i % 3 === 2 ? -w * 0.15 : 0, h / 2 - 0.5 - i * 0.18, 0.03]);
    return g;
  }
  function pano(ust, p = [0, 0, 0], w = 2, h = 2.6, renk = RENK.koyu) {
    const g = grup(ust, p);
    koy(g, kutu(w, h, 0.14, 0.14), mat(renk)); koy(g, kutu(w - 0.24, h - 0.24, 0.05, 0.08), mat(RENK.kagit), [0, 0, 0.07]);
    return g;
  }
  function ekran(ust, p = [0, 0, 0], w = 3, h = 1.8) {
    const g = grup(ust, p);
    koy(g, kutu(w, h, 0.14, 0.14), mat(RENK.koyu)); g.userData.yuz = koy(g, kutu(w - 0.2, h - 0.2, 0.05, 0.08), mat(0xEEF4F2, {}, true), [0, 0, 0.07]);
    return g;
  }
  function kaide(ust, p, r, renk) { const g = grup(ust, p); const s = koy(g, sil(r, r, 1), mat(renk, {}, true), [0, 0.5, 0]); g.userData.govde = s; return g; }
  function ampul(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), cam = mat(0xF2E3B0, { emissive: 0xF6C445, emissiveIntensity: 0, roughness: 0.35 }, true);
    koy(g, kure(0.5), cam, [0, 0.25, 0]); koy(g, sil(0.3, 0.22, 0.28), cam, [0, -0.26, 0]); koy(g, sil(0.22, 0.19, 0.24), mat(RENK.gri), [0, -0.5, 0]);
    g.scale.setScalar(s); g.userData.cam = cam;
    return g;
  }
  function kilit(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p);
    koy(g, kutu(0.62, 0.5, 0.24, 0.1), mat(RENK.koyu)); koy(g, halka(0.2, 0.05, Math.PI), mat(RENK.gri), [0, 0.24, 0]); koy(g, kure(0.07), mat(RENK.ogrenci), [0, 0, 0.13]);
    g.scale.setScalar(s);
    return g;
  }
  function buyutec(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p);
    koy(g, halka(0.5, 0.08), mat(RENK.koyu)); koy(g, sil(0.48, 0.48, 0.04), mat(0xCFEFF5, { transparent: true, opacity: 0.45 }), [0, 0, 0], [R90, 0, 0]);
    koy(g, sil(0.09, 0.09, 0.75), mat(RENK.ajan), [0.62, -0.62, 0], [0, 0, Math.PI / 4]);
    g.scale.setScalar(s);
    return g;
  }
  function muhur(ust, p = [0, 0, 0], renk = RENK.akademisyen) {
    const g = grup(ust, p);
    koy(g, sil(0.34, 0.38, 0.2), mat(renk), [0, 0.1, 0]); koy(g, sil(0.09, 0.13, 0.5), mat(RENK.koyukahve), [0, 0.42, 0]); koy(g, kure(0.2), mat(RENK.koyukahve), [0, 0.76, 0]);
    return g;
  }
  /** Film karesi: iki yanında delikler. */
  function kare(ust, p, renk, w = 1, h = 0.95) {
    const g = grup(ust, p);
    koy(g, kutu(w, h + 0.42, 0.08, 0.05), mat(RENK.koyu));
    g.userData.yuz = koy(g, kutu(w - 0.1, h - 0.12, 0.05, 0.05), mat(renk, {}, true), [0, 0, 0.045]);
    for (const y of [-1, 1]) for (let i = 0; i < 3; i++) koy(g, kutu(0.13, 0.1, 0.03, 0.03), mat(RENK.beyaz), [(i - 1) * w * 0.3, y * (h / 2 + 0.08), 0.04]);
    return g;
  }
  function metronom(ust, p = [0, 0, 0], s = 1) {
    const g = grup(ust, p), kol = grup(g, [0, 0.45, 0.42]);
    koy(g, new T.CylinderGeometry(0.42, 0.95, 2.1, 4, 1), mat(0xB9753F), [0, 1.05, 0], [0, Math.PI / 4, 0]); koy(g, kutu(1.5, 0.18, 1.5, 0.05), mat(RENK.koyukahve), [0, 0.06, 0]);
    koy(kol, sil(0.03, 0.03, 1.7, 10), mat(RENK.beyaz), [0, 0.85, 0.12]); koy(kol, kutu(0.26, 0.24, 0.12, 0.05), mat(RENK.ogrenci), [0, 1.15, 0.12]);
    g.scale.setScalar(s); g.userData.kol = kol;
    return g;
  }
  /** Ölçek formu: satır başına beş seçenek. Duygu ölçeğinde daireler uygulamadaki gibi büyür. Seçim gösterilmez. */
  function olcek(ust, p, n, buyuyen, w = 3.6, h = 3.3) {
    const g = pano(ust, p, w, h, RENK.kod), ara = (h - 0.7) / n; g.userData.satir = [];
    for (let i = 0; i < n; i++) {
      const s = grup(g, [0, h / 2 - 0.35 - ara * (i + 0.5), 0.12]);
      const cizgi = koy(s, kutu(w * 0.36, 0.1, 0.04, 0.04), mat(RENK.gri, {}, true), [-w * 0.27, 0, 0]);
      const d = [0, 1, 2, 3, 4].map((j) => koy(s, sil(1, 1, 0.06, 24), mat(RENK.acikgri, {}, true), [w * (0.02 + j * 0.105), 0, 0], [R90, 0, 0], buyuyen ? [0.055 + j * 0.024, 1, 0.055 + j * 0.024] : [0.1, 1, 0.1]));
      g.userData.satir.push({ s, d, cizgi });
    }
    return g;
  }
  function para(ust, p = [0, 0, 0]) {
    const g = grup(ust, p);
    koy(g, sil(0.3, 0.3, 0.07), mat(RENK.ogrenci, { roughness: 0.35 }), [0, 0, 0], [R90, 0, 0]); koy(g, halka(0.23, 0.02), mat(0xC79518), [0, 0, 0.04]); koy(g, halka(0.23, 0.02), mat(0xC79518), [0, 0, -0.04]);
    return g;
  }
  function tik(ust, p, renk = RENK.evet, s = 1) {
    const g = grup(ust, p), m = mat(renk);
    koy(g, kutu(0.12, 0.34, 0.09, 0.04), m, [-0.14, -0.04, 0], [0, 0, 0.75]); koy(g, kutu(0.12, 0.62, 0.09, 0.04), m, [0.13, 0.07, 0], [0, 0, -0.65]);
    g.scale.setScalar(s);
    return g;
  }
  function carpi(ust, p, renk = RENK.hayir, s = 1) {
    const g = grup(ust, p), m = mat(renk);
    for (const a of [0.78, -0.78]) koy(g, kutu(0.13, 0.62, 0.09, 0.04), m, [0, 0, 0], [0, 0, a]);
    g.scale.setScalar(s);
    return g;
  }
  /** Bandın üstünde giden paket: her istasyon bir katman ekler. */
  const KATMAN = [['profil', RENK.ogrenci], ['ilgi', 0xD9924E], ['senaryo', RENK.ajan], ['icerik', RENK.kagit], ['kontrol', RENK.kod], ['denetim', RENK.ajan], ['video', RENK.koyu], ['onay', RENK.akademisyen]];
  function paket(ust, p, n) {
    const g = grup(ust, p); g.userData.katman = [];
    koy(g, kutu(1.5, 1.15, 0.12, 0.12), mat(RENK.gri), [0, 0.06, 0], [R90, 0, 0]);
    KATMAN.slice(0, n).forEach(([, c], i) => g.userData.katman.push(koy(g, kutu(1.3, 0.95, 0.13, 0.1), mat(c), [0, 0.2 + i * 0.14, 0], [R90, 0, 0])));
    return g;
  }
  return { T, R90, RENK, mat, koy, kure, sil, halka, kutu, grup, yazi, piyon, akademisyen, robot, gitar, futbol, basketbol, klaket, belge, pano, ekran, kaide, ampul, kilit, buyutec, muhur, kare, metronom, olcek, para, tik, carpi, paket };
})();
