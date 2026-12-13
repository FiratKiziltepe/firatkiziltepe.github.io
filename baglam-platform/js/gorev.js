/* Etkileşimli mikro-görev prototipi ve 6 alternatif etkileşim şablonu */
window.GorevPrototip = (() => {
  'use strict';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Transfer senaryoları: Çözümlü örnekten (hücum/su sıcaklığı/çalışma süresi) bağımsız yeni problem çözmeye geçiş */
  const SENARYOLAR = [
    {
      id: 'standart',
      etiket: 'Kontrol grubu — Standart içerik',
      kisa: 'Standart (Kontrol)',
      baslik: 'Problem çözme yöntemi başarıyı etkiler mi?',
      metin: 'Bir araştırmacı, farklı problem çözme yöntemlerinin öğrencilerin doğru çözdükleri problem sayısına etkisini incelemektedir. Öğrenciler rastgele üç gruba ayrılmış, her grupta farklı bir problem çözme yöntemi uygulanmış ve sonunda doğru çözülen problem sayıları kaydedilmiştir.',
      temaTip: 'standart',
      kosullar: [
        { ad: 'Örnekli çözüm', deger: '12 problem', diyagram: 'saat1' },
        { ad: 'Grup tartışması', deger: '17 problem', diyagram: 'saat2' },
        { ad: 'Bireysel çalışma', deger: '14 problem', diyagram: 'saat3' },
      ],
      bagimsizSecenekler: ['Problem çözme yöntemi', 'Doğru çözülen problem sayısı', 'Öğrenci sayısı', 'Soru sayısı'],
      bagimsizDogru: 0,
      bagimliSecenekler: ['Soru sayısı', 'Doğru çözülen problem sayısı', 'Öğrenci sayısı', 'Problem çözme yöntemi'],
      bagimliDogru: 1,
      ipucuBagimsiz: 'Bağımsız değişken için araştırmacının üç grupta bilerek farklılaştırdığı yönteme odaklan.',
      ipucuBagimli: 'Bağımlı değişken için uygulama sonunda her gruptan ölçülen sonuca odaklan.',
      aciklamaDogru: 'Harika! Araştırmacı gruplar arasında problem çözme yöntemini değiştirdiği için bağımsız değişken "Problem çözme yöntemi", sonunda ölçtüğü sonuç ise "Doğru çözülen problem sayısı" olduğu için bağımlı değişken budur.',
    },
    {
      id: 'basketbol',
      etiket: 'Deney grubu — Basketbol (Öğrenci 1)',
      kisa: 'Basketbol (Paslaşma)',
      baslik: 'Paslaşma düzeni takım performansını etkiler mi?',
      metin: 'Bir basketbol analisti, farklı paslaşma düzenlerinin takımın başarılı asist sayısı üzerindeki etkisini araştırmaktadır. Analist aynı oyuncularla, eşit süreli üç deneme maçı düzenlemiş ve her maçta farklı bir paslaşma düzeni uygulamıştır. Maçların sonunda başarılı asist sayılarını kaydetmiştir.',
      temaTip: 'basketbol',
      kosullar: [
        { ad: 'Kısa pas düzeni', deger: '14 asist', diyagram: 'saha1' },
        { ad: 'Çapraz pas düzeni', deger: '21 asist', diyagram: 'saha2' },
        { ad: 'Hızlı geçiş pası', deger: '18 asist', diyagram: 'saha3' },
      ],
      bagimsizSecenekler: ['Paslaşma düzeni', 'Başarılı asist sayısı', 'Oyuncu sayısı', 'Maç süresi'],
      bagimsizDogru: 0,
      bagimliSecenekler: ['Maç süresi', 'Başarılı asist sayısı', 'Oyuncu sayısı', 'Paslaşma düzeni'],
      bagimliDogru: 1,
      ipucuBagimsiz: 'Bağımsız değişken için araştırmacının üç maçta farklılaştırdığı koşula odaklan.',
      ipucuBagimli: 'Bağımlı değişken için maçların sonunda ölçülen performans çıktısına odaklan.',
      aciklamaDogru: 'Doğru! Analist maçlar arasında paslaşma düzenini değiştirdiği için bağımsız değişken "Paslaşma düzeni", bunun sonucunda ölçtüğü çıktı ise "Başarılı asist sayısı" olduğu için bağımlı değişken budur.',
    },
    {
      id: 'kahve',
      etiket: 'Deney grubu — V60 Kahve (Öğrenci 5)',
      kisa: 'Kahve (Demleme Süresi)',
      baslik: 'Demleme süresi aromatik yoğunluğu etkiler mi?',
      metin: 'Bir gıda araştırmacısı, aynı kahve çekirdeği ve aynı su sıcaklığıyla V60 demlerken uygulanan farklı demleme sürelerinin kahvenin aromatik yoğunluk puanı üzerindeki etkisini incelemektedir. Katılımcılar üç farklı sürede demlenen kahveleri tatmış ve aromatik yoğunluk puanları kaydedilmiştir.',
      temaTip: 'kahve',
      kosullar: [
        { ad: '2 dakika', deger: '68 puan', diyagram: 'kahve1' },
        { ad: '3 dakika', deger: '85 puan', diyagram: 'kahve2' },
        { ad: '4 dakika', deger: '74 puan', diyagram: 'kahve3' },
      ],
      bagimsizSecenekler: ['Demleme süresi', 'Aromatik yoğunluk puanı', 'Çekirdek miktarı', 'Su sıcaklığı'],
      bagimsizDogru: 0,
      bagimliSecenekler: ['Su sıcaklığı', 'Aromatik yoğunluk puanı', 'Çekirdek miktarı', 'Demleme süresi'],
      bagimliDogru: 1,
      ipucuBagimsiz: 'Bağımsız değişken için diğer koşullar sabit tutulurken araştırmacının değiştirdiği süreye odaklan.',
      ipucuBagimli: 'Bağımlı değişken için tadım sonunda katılımcılardan ölçülen puana odaklan.',
      aciklamaDogru: 'Doğru! Araştırmacı demleme süresini değiştirdiği için bağımsız değişken "Demleme süresi", tadım sonucunda ölçülen değer ise "Aromatik yoğunluk puanı" olduğu için bağımlı değişken budur.',
    },
  ];

  /* 6 Alternatif Etkileşim Şablonu */
  const SABLONLAR = [
    { id: 'eslestirme', ad: 'Eşleştirme', kazanim: 'Değişkenler, kavramlar ve tanımlar' },
    { id: 'siniflandirma', ad: 'Sınıflandırma', kazanim: 'Evren, örneklem, veri türleri' },
    { id: 'sirala', ad: 'Sıralama', kazanim: 'Araştırma sürecinin aşamaları' },
    { id: 'gorsel_veri', ad: 'Görsel veri yorumlama', kazanim: 'Grafikler, tablolar ve bulgular' },
    { id: 'bosluk', ad: 'Boşluk doldurma', kazanim: 'Kavramların hatırlanması ve uygulanması' },
    { id: 'acik_uclu', ad: 'Açık uçlu uygulama', kazanim: 'Araştırma sorusu ve hipotez oluşturma' },
  ];

  const TABLO_KARS = [
    ['Sesli anlatım', 'Temel sunum biçimi', 'İsteğe bağlı'],
    ['Görseller', 'Var', 'Var'],
    ['Grafik ve tablolar', 'Gerektiğinde', 'Gerektiğinde'],
    ['Adım adım çözüm', 'Var', 'Yanıt sonrasında'],
    ['Öğrenci etkileşimi', 'İlerleme ve gezinme', 'Aktif problem çözme'],
    ['İpucu', 'Gerekli değil', 'İsteğe bağlı'],
    ['Açıklayıcı geri bildirim', 'Çözümün parçası', 'Yanıt sonrasında'],
    ['Tahmini süre', '1–2 dakika', '1–3 dakika'],
  ];

  const IKON = {
    ses: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
    metin: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h6"/>',
    ampul: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    bilgi: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    yukari: '<polyline points="18 15 12 9 6 15"/>',
    asagi: '<polyline points="6 9 12 15 18 9"/>',
    sag: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  };
  const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IKON[k] || ''}</svg>`;

  function senaryoSVG(tip) {
    if (tip === 'basketbol') {
      return `<svg viewBox="0 0 420 240" aria-hidden="true">
        <rect width="420" height="240" fill="#13332D"/>
        <g stroke="#9FD8CC" stroke-width="1.8" fill="none" opacity=".25">
          <rect x="24" y="22" width="372" height="196" rx="10"/>
          <line x1="210" y1="22" x2="210" y2="218"/>
          <circle cx="210" cy="120" r="36"/>
          <path d="M24 72h64a48 48 0 0 1 0 96H24M396 72h-64a48 48 0 0 0 0 96h64"/>
        </g>
        <path d="M96 158 L184 92 L286 146 L342 88" stroke="#EE6C2B" stroke-width="3" stroke-dasharray="6 5" fill="none" stroke-linecap="round"/>
        <circle cx="96" cy="158" r="11" fill="#0E8C7F" stroke="#fff" stroke-width="2"/>
        <circle cx="184" cy="92" r="11" fill="#0E8C7F" stroke="#fff" stroke-width="2"/>
        <circle cx="286" cy="146" r="11" fill="#0E8C7F" stroke="#fff" stroke-width="2"/>
        <circle cx="342" cy="88" r="13" fill="#EE6C2B" stroke="#fff" stroke-width="2.5"/>
        <rect x="24" y="24" width="150" height="30" rx="8" fill="#0D221E" stroke="#2D5E55"/>
        <text x="99" y="43" fill="#9FD8CC" font-family="Figtree,sans-serif" font-size="12" font-weight="700" text-anchor="middle">PASLAŞMA &amp; ASİST</text>
      </svg>`;
    }
    if (tip === 'kahve') {
      return `<svg viewBox="0 0 420 240" aria-hidden="true">
        <rect width="420" height="240" fill="#F5ECE3"/>
        <rect x="44" y="192" width="332" height="10" rx="5" fill="#DCCBBC"/>
        <g transform="translate(88 66)">
          <polygon points="10,0 74,0 54,48 30,48" fill="#fff" stroke="#0E8C7F" stroke-width="2.5"/>
          <path d="M24 48 h36 l12 58 a10 10 0 0 1 -10 12 H22 a10 10 0 0 1 -10 -12 Z" fill="#fff" stroke="#5C6C68" stroke-width="2"/>
          <path d="M18 86 h48 l4 22 a8 8 0 0 1 -8 8 H22 a8 8 0 0 1 -8 -8 Z" fill="#8A4B24"/>
        </g>
        <g transform="translate(222 64)">
          <rect width="144" height="34" rx="10" fill="#fff" stroke="#DFE7E5" stroke-width="1.8"/>
          <text x="16" y="22" fill="#11211E" font-family="Figtree,sans-serif" font-size="13" font-weight="700">2 dk · Hafif gövde</text>
          <rect y="44" width="144" height="34" rx="10" fill="#E1F3F0" stroke="#0E8C7F" stroke-width="2"/>
          <text x="16" y="66" fill="#0A6A60" font-family="Figtree,sans-serif" font-size="13" font-weight="700">3 dk · En yüksek aroma</text>
          <rect y="88" width="144" height="34" rx="10" fill="#FFEDE2" stroke="#EE6C2B" stroke-width="1.8"/>
          <text x="16" y="110" fill="#B84A12" font-family="Figtree,sans-serif" font-size="13" font-weight="700">4 dk · Yoğun acılık</text>
        </g>
      </svg>`;
    }
    if (tip === 'basketbol_oyuncu') {
      return `<svg viewBox="0 0 420 240" aria-hidden="true">
        <rect width="420" height="240" fill="#15322C"/>
        <circle cx="318" cy="76" r="16" fill="none" stroke="#EE6C2B" stroke-width="4"/>
        <path d="M84 186 Q192 50 312 76" fill="none" stroke="#EE6C2B" stroke-width="3" stroke-dasharray="6 5"/>
        <circle cx="84" cy="186" r="14" fill="#0E8C7F" stroke="#fff" stroke-width="2"/>
        <rect x="28" y="26" width="176" height="32" rx="8" fill="#0D221E" stroke="#2D5E55"/>
        <text x="116" y="46" fill="#9FD8CC" font-family="Figtree,sans-serif" font-size="12" font-weight="700" text-anchor="middle">SERBEST ATIŞ &amp; ISINMA</text>
      </svg>`;
    }
    if (tip === 'oyun') {
      return `<svg viewBox="0 0 420 240" aria-hidden="true">
        <rect width="420" height="240" fill="#1B233E"/>
        <rect x="38" y="54" width="102" height="132" rx="12" fill="#263258" stroke="#5B6BE8" stroke-width="2"/>
        <text x="89" y="102" fill="#fff" font-family="Bricolage Grotesque,sans-serif" font-size="20" font-weight="700" text-anchor="middle">Tek Sur</text>
        <text x="89" y="132" fill="#9FB0F5" font-family="Figtree,sans-serif" font-size="12" text-anchor="middle">8,5 dk</text>
        <rect x="159" y="44" width="102" height="152" rx="12" fill="#2A3C66" stroke="#17A594" stroke-width="2.5"/>
        <text x="210" y="98" fill="#F6C445" font-family="Bricolage Grotesque,sans-serif" font-size="20" font-weight="700" text-anchor="middle">Kule + Sur</text>
        <text x="210" y="130" fill="#9FD8CC" font-family="Figtree,sans-serif" font-size="12" text-anchor="middle">14,2 dk</text>
        <rect x="280" y="54" width="102" height="132" rx="12" fill="#263258" stroke="#EE6C2B" stroke-width="2"/>
        <text x="331" y="102" fill="#fff" font-family="Bricolage Grotesque,sans-serif" font-size="20" font-weight="700" text-anchor="middle">Karakol</text>
        <text x="331" y="132" fill="#F4A278" font-family="Figtree,sans-serif" font-size="12" text-anchor="middle">11,4 dk</text>
      </svg>`;
    }
    if (tip === 'muzik') {
      return `<svg viewBox="0 0 420 240" aria-hidden="true">
        <rect width="420" height="240" fill="#FAF2E4"/>
        <rect x="36" y="76" width="348" height="88" rx="12" fill="#5A3821"/>
        ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="36" y1="${88 + i * 13}" x2="384" y2="${88 + i * 13}" stroke="#EAD7C3" stroke-width="1.5"/>`).join('')}
        <circle cx="122" cy="101" r="8" fill="#0E8C7F"/><circle cx="210" cy="127" r="8" fill="#EE6C2B"/><circle cx="298" cy="114" r="8" fill="#0E8C7F"/>
      </svg>`;
    }
    if (tip === 'sanat') {
      return `<svg viewBox="0 0 420 240" aria-hidden="true">
        <rect width="420" height="240" fill="#EAF2F0"/>
        <rect x="48" y="34" width="170" height="172" rx="14" fill="#fff" stroke="#0E8C7F" stroke-width="2.5"/>
        <circle cx="133" cy="102" r="34" fill="#F7E4D4" stroke="#0E8C7F" stroke-width="2"/>
        <line x1="133" y1="58" x2="133" y2="148" stroke="#EE6C2B" stroke-dasharray="4 3"/>
        <line x1="92" y1="102" x2="174" y2="102" stroke="#EE6C2B" stroke-dasharray="4 3"/>
        <g transform="translate(242 54)">
          <rect width="136" height="36" rx="9" fill="#fff" stroke="#CBD8D4"/><text x="14" y="23" fill="#11211E" font-family="Figtree,sans-serif" font-size="12.5" font-weight="700">5 dk Eskiz · 71p</text>
          <rect y="48" width="136" height="36" rx="9" fill="#E1F3F0" stroke="#0E8C7F"/><text x="14" y="71" fill="#0A6A60" font-family="Figtree,sans-serif" font-size="12.5" font-weight="700">10 dk Eskiz · 81p</text>
          <rect y="96" width="136" height="36" rx="9" fill="#FFEDE2" stroke="#EE6C2B"/><text x="14" y="119" fill="#B84A12" font-family="Figtree,sans-serif" font-size="12.5" font-weight="700">15 dk Eskiz · 89p</text>
        </g>
      </svg>`;
    }
    return `<svg viewBox="0 0 420 240" aria-hidden="true">
      <rect width="420" height="240" fill="#E8F2EF"/>
      <g transform="translate(38 48)">
        <rect width="102" height="140" rx="14" fill="#fff" stroke="#CBE0DA" stroke-width="2"/>
        <text x="51" y="48" fill="#0E8C7F" font-family="Bricolage Grotesque,sans-serif" font-size="24" font-weight="700" text-anchor="middle">12</text>
        <text x="51" y="76" fill="#11211E" font-family="Figtree,sans-serif" font-size="12" font-weight="700" text-anchor="middle">Örnekli çözüm</text>
        <text x="51" y="98" fill="#5C6C68" font-family="Figtree,sans-serif" font-size="11" text-anchor="middle">Grup 1</text>
      </g>
      <g transform="translate(159 48)">
        <rect width="102" height="140" rx="14" fill="#fff" stroke="#0E8C7F" stroke-width="2.5"/>
        <text x="51" y="48" fill="#0E8C7F" font-family="Bricolage Grotesque,sans-serif" font-size="24" font-weight="700" text-anchor="middle">17</text>
        <text x="51" y="76" fill="#11211E" font-family="Figtree,sans-serif" font-size="12" font-weight="700" text-anchor="middle">Grup tartışması</text>
        <text x="51" y="98" fill="#5C6C68" font-family="Figtree,sans-serif" font-size="11" text-anchor="middle">Grup 2</text>
      </g>
      <g transform="translate(280 48)">
        <rect width="102" height="140" rx="14" fill="#fff" stroke="#EE6C2B" stroke-width="2"/>
        <text x="51" y="48" fill="#EE6C2B" font-family="Bricolage Grotesque,sans-serif" font-size="24" font-weight="700" text-anchor="middle">14</text>
        <text x="51" y="76" fill="#11211E" font-family="Figtree,sans-serif" font-size="12" font-weight="700" text-anchor="middle">Bireysel çalışma</text>
        <text x="51" y="98" fill="#5C6C68" font-family="Figtree,sans-serif" font-size="11" text-anchor="middle">Grup 3</text>
      </g>
    </svg>`;
  }

  function kosulSVG(kod, idx) {
    if (kod.startsWith('saha')) {
      const pts = [[[34, 22], [74, 48], [116, 28]], [[30, 58], [76, 30], [122, 62]], [[28, 42], [82, 22], [126, 44]]][idx % 3];
      return `<svg viewBox="0 0 164 84" aria-hidden="true">
        <rect x="6" y="6" width="152" height="72" rx="8" fill="#E8F1EE" stroke="#8EB3A8" stroke-width="1.5"/>
        <line x1="82" y1="6" x2="82" y2="78" stroke="#8EB3A8" stroke-width="1.3"/>
        <circle cx="82" cy="42" r="14" fill="none" stroke="#8EB3A8" stroke-width="1.3"/>
        <path d="M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]} L${pts[2][0]} ${pts[2][1]}" stroke="#EE6C2B" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
        ${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#0E8C7F"/>`).join('')}
      </svg>`;
    }
    if (kod.startsWith('kahve')) {
      const aci = [120, 180, 240][idx % 3];
      return `<svg viewBox="0 0 164 84" aria-hidden="true">
        <rect x="6" y="6" width="152" height="72" rx="8" fill="#E8F1EE" stroke="#8EB3A8" stroke-width="1.4"/>
        <circle cx="82" cy="42" r="22" fill="#fff" stroke="#0E8C7F" stroke-width="2"/>
        <line x1="82" y1="42" x2="${82 + Math.sin(aci * Math.PI / 180) * 14}" y2="${42 - Math.cos(aci * Math.PI / 180) * 14}" stroke="#EE6C2B" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 164 84" aria-hidden="true">
      <rect x="6" y="6" width="152" height="72" rx="8" fill="#E8F1EE" stroke="#8EB3A8" stroke-width="1.4"/>
      <rect x="34" y="${54 - idx * 12}" width="24" height="${16 + idx * 12}" rx="4" fill="#9FD8CC"/>
      <rect x="70" y="${44 - idx * 10}" width="24" height="${26 + idx * 10}" rx="4" fill="#0E8C7F"/>
      <rect x="106" y="${38 - idx * 8}" width="24" height="${32 + idx * 8}" rx="4" fill="#EE6C2B"/>
    </svg>`;
  }

  /* 6 Öğrenci Profili (o1..o6) için Çözümlü Örnekten Farklı Transfer Mikro-Görev Bağlamları */
  const JURI_GOREV_BAGLAMLAR = {
    o1: {
      id: 'o1',
      etiket: 'Öğrenci 1 — Basketbol (İzleyici · Paslaşma & Asist)',
      kisa: 'Basketbol (Paslaşma)',
      temaTip: 'basketbol',
      c: {
        tema: "EuroLeague'de paslaşma düzeni ve başarılı asist sayısı",
        gozlem: 'Bir basketbol analisti, farklı paslaşma düzenlerinin (kısa pas, çapraz pas, hızlı geçiş pası) takımın başarılı asist sayısı üzerindeki etkisini araştırmaktadır. Aynı oyuncularla eşit süreli üç deneme maçı düzenlenmiş ve maç sonundaki asist sayıları kaydedilmiştir.',
        soru: 'Paslaşma düzeni takımın maç başına başarılı asist sayısını etkiler mi?',
        bagimsiz: 'Uygulanan paslaşma düzeni',
        bagimli: 'Yapılan başarılı asist sayısı',
        kontrol: ['Maç süresi ve oyuncu kadrosu', 'Rakip savunma düzeni'],
        evren: 'EuroLeague turnuvasındaki 200 basketbol oyuncusu',
        birim: 'oyuncu',
        tabakalar: ['Oyun Kurucular', 'Şutör Guardlar', 'Forvetler'],
        arac: 'Resmî maç asist takip tablosu ve pas ağı video analizi',
        nitel: 'Oyun kurucular savunma baskısı altında pas tercihini nasıl yapıyor?',
        karma: 'Önce 200 oyuncunun pas ve asist istatistikleri karşılaştırılır, ardından asist ortalaması en yüksek ve en düşük 8 oyuncuyla görüşülür.',
        etik: 'Oyuncuların maç içi nabız ve performans verileri kulüp ve oyuncu onamı alınarak anonim kodlarla işlenir.',
        gecersiz: 'Takımın paslaşma başarısını ölçmek için asist sayısı yerine yalnızca salonun seyirci kapasitesine bakılması',
        guvenilmez: 'İki farklı istatistikçinin asist tanımını farklı yorumlayıp aynı maçta 14 ve 25 gibi çelişkili asist sayıları kaydetmesi',
        veri: { etiket: ['Kısa pas', 'Çapraz pas', 'Hızlı geçiş'], deger: [14, 21, 18], olcu: 'Maç başına ortalama asist' },
        bulgu: 'Çapraz pas düzeninin uygulandığı maçlarda ortalama 21 asist yapılırken, hızlı geçiş pasında 18, kısa pas düzeninde 14 asist yapılmıştır.',
      },
    },
    o2: {
      id: 'o2',
      etiket: 'Öğrenci 2 — Basketbol (Oyuncu · Serbest Atış Isınması)',
      kisa: 'Basketbol (Oyuncu)',
      temaTip: 'basketbol_oyuncu',
      c: {
        tema: 'Atış öncesi ısınma rutini ve serbest atış isabeti',
        gozlem: 'Bir basketbol antrenörü, atış öncesi uygulanan üç farklı ısınma rutininin (statik esneme, dinamik top sürme, ritimli şut ısınması) oyuncuların 15 serbest atıştaki isabet sayısı üzerindeki etkisini incelemektedir.',
        soru: 'Atış öncesi uygulanan ısınma rutini, oyuncuların 15 denemedeki serbest atış isabetini etkiler mi?',
        bagimsiz: 'Atış öncesi uygulanan ısınma rutini',
        bagimli: '15 denemedeki isabetli serbest atış sayısı',
        kontrol: ['Serbest atış çizgisi mesafesi', 'Toplam atış sayısı (15 atış)'],
        evren: 'Spor fakültesindeki 200 üniversite basketbol oyuncusu',
        birim: 'oyuncu',
        tabakalar: ['1. Sınıf Oyuncuları', '2–3. Sınıf Oyuncuları', '4. Sınıf Kaptanlar'],
        arac: '15 atışlık standart serbest atış kayıt formu',
        nitel: 'Oyuncular maçın son saniyesindeki kritik serbest atış öncesinde nefes ve dikkatlerini nasıl düzenliyor?',
        karma: 'Önce 120 oyuncunun üç ısınma rutinindeki serbest atış isabetleri ölçülür, ardından 8 oyuncuyla atış anı odaklanma deneyimleri üzerine görüşülür.',
        etik: 'Öğrencilerin antrenman testi sonuçları ders notunu veya takımdan çıkarılma kararını etkilemez; gönüllü onamla toplanır.',
        gecersiz: 'Serbest atış isabetini ölçmek için potaya giren atışlar yerine oyuncunun koşu hızının ölçülmesi',
        guvenilmez: 'Aynı oyuncuya iki gün arayla farklı ağırlıktaki toplarla test yapıldığı için tutarsız isabet sayıları çıkması',
        veri: { etiket: ['Statik esneme', 'Dinamik sürme', 'Ritimli şut'], deger: [10, 12, 14], olcu: '15 atışta ortalama isabet' },
        bulgu: 'Ritimli şut ısınması yapan grubun 15 serbest atıştaki ortalaması 14 isabet iken, dinamik top sürmede 12, statik esnemede 10 isabettir.',
      },
    },
    o3: {
      id: 'o3',
      etiket: 'Öğrenci 3 — Strateji Oyunları (AoE IV · Üs Savunma Düzeni)',
      kisa: 'Strateji (Savunma)',
      temaTip: 'oyun',
      c: {
        tema: 'Age of Empires IV üs savunma düzeni ve ayakta kalma süresi',
        gozlem: 'Bir oyun araştırmacısı, strateji oyununda üç farklı üs savunma düzeninin (tek sur hattı, kule destekli sur, ileri karakol düzeni) rakip saldırısına karşı üssün ayakta kalma süresi üzerindeki etkisini kontrollü karşılaşmalarda incelemektedir.',
        soru: 'Uygulanan üs savunma düzeni, üssün saldırıya karşı ayakta kalma süresini etkiler mi?',
        bagimsiz: 'Uygulanan üs savunma düzeni',
        bagimli: 'Üssün saldırıya karşı ayakta kalma süresi (dakika)',
        kontrol: ['Saldıran ordunun büyüklüğü', 'Harita ve başlangıç kaynakları'],
        evren: 'Strateji topluluğundaki 200 Age of Empires IV oyuncusu',
        birim: 'oyuncu',
        tabakalar: ['Savunmacı Oyuncular', 'Dengeli Oyuncular', 'Hücumcu Oyuncular'],
        arac: 'Oyun kaydı (replay) savunma kronometresi ve hasar dökümü',
        nitel: 'Oyuncular üsleri aynı anda iki cepheden saldırı altındayken öncelik kararlarını nasıl veriyor?',
        karma: 'Önce 150 karşılaşmada üç savunma düzeninin dayanma süreleri ölçülür, ardından 9 oyuncuyla kriz anı stratejileri üzerine görüşülür.',
        etik: 'Turnuva hazırlığındaki oyuncuların özel taktik dizilimleri açık kimlikle paylaşılmaz; veriler anonim kodlarla kaydedilir.',
        gecersiz: 'Üssün savunma dayanıklılığını ölçmek için ayakta kalma süresi yerine oyuncunun ekran parlaklığı ayarına bakılması',
        guvenilmez: 'Karşılaşmalarda oyun zorluk seviyesi her seferinde rastgele değiştiği için aynı savunma düzeninde tutarsız süreler çıkması',
        veri: { etiket: ['Tek sur', 'İleri karakol', 'Kule + Sur'], deger: [8.5, 11.4, 14.2], olcu: 'Ortalama dayanma süresi (dk)' },
        bulgu: 'Kule destekli sur düzeninde üssün ortalama ayakta kalma süresi 14,2 dakika iken, ileri karakol düzeninde 11,4, tek sur hattında 8,5 dakikadır.',
      },
    },
    o4: {
      id: 'o4',
      etiket: 'Öğrenci 4 — Enstrüman Çalmak (Gitar · Akor Geçiş Hızı)',
      kisa: 'Müzik (Akor Geçişi)',
      temaTip: 'muzik',
      c: {
        tema: 'Günlük egzersiz süresi ve akor geçiş hızı',
        gozlem: 'Bir müzik eğitmeni, üç farklı günlük parmak egzersizi süresinin (15, 30 ve 45 dakika) akustik gitar öğrencilerinin bir dakikada yaptıkları temiz akor geçişi sayısı üzerindeki etkisini bir hafta sonunda ölçmektedir.',
        soru: 'Günlük gitar egzersiz süresi, öğrencilerin bir dakikada yaptığı doğru akor geçişi sayısını etkiler mi?',
        bagimsiz: 'Günlük parmak egzersizi süresi (15, 30, 45 dk)',
        bagimli: 'Bir dakikada yapılan temiz akor geçişi sayısı',
        kontrol: ['Sorulan akor dizisi (Am–G–C–F)', 'Öğrencilerin deneyim düzeyi'],
        evren: 'Üniversite müzik kulübündeki 200 akustik gitar öğrencisi',
        birim: 'öğrenci',
        tabakalar: ['1. Yıl Öğrencileri', '2. Yıl Öğrencileri', '3. Yıl Öğrencileri'],
        arac: '1 dakikalık standart akor geçiş testi ve ses temizliği rubriği',
        nitel: 'Öğrenciler günlük gitar egzersizini ders yoğunluğu arasında sürdürürken motivasyonlarını nasıl koruyor?',
        karma: 'Önce 120 öğrencinin egzersiz süresi ve akor geçiş hızları ölçülür, ardından en çok ilerleyen ve zorlanan 8 öğrenciyle görüşülür.',
        etik: 'Performans kayıtları yalnızca araştırma ekibince dinlenir ve öğrencilerin onamı alınarak isimleri gizlenir.',
        gecersiz: 'Akor geçiş hızını ölçmek için dakikadaki doğru akor sayısı yerine öğrencinin bildiği şarkı sözü sayısının sorulması',
        guvenilmez: 'Test sırasında kronometre bazen 40 saniyede bazen 75 saniyede durdurulduğu için aynı öğrencinin puanının sürekli değişmesi',
        veri: { etiket: ['15 dk egzersiz', '30 dk egzersiz', '45 dk egzersiz'], deger: [22, 31, 38], olcu: 'Dakikada ortalama temiz akor geçişi' },
        bulgu: 'Günde 45 dakika egzersiz yapan grubun dakikadaki ortalama akor geçişi 38 iken, 30 dakika yapanların 31, 15 dakika yapanların 22’dir.',
      },
    },
    o5: {
      id: 'o5',
      etiket: 'Öğrenci 5 — Kahve ve Çay (V60 · Demleme Süresi & Aroma)',
      kisa: 'Kahve (Demleme Süresi)',
      temaTip: 'kahve',
      c: {
        tema: 'V60 demleme süresi ve aromatik yoğunluk puanı',
        gozlem: 'Bir gıda araştırmacısı, aynı kahve çekirdeği ve sabit 92°C su sıcaklığıyla V60 demlerken uygulanan üç farklı demleme süresinin (2 dk, 3 dk ve 4 dk) kahvenin aromatik yoğunluk puanı üzerindeki etkisini incelemektedir.',
        soru: 'V60 filtre kahvede demleme süresi, kahvenin aromatik yoğunluk puanını etkiler mi?',
        bagimsiz: 'V60 demleme süresi (2, 3 ve 4 dakika)',
        bagimli: 'Aromatik yoğunluk puanı (100 üzerinden)',
        kontrol: ['Su sıcaklığı (92°C)', 'Kahve/su oranı (15 g / 250 ml)'],
        evren: 'Kahve tadım etkinliğine katılan 200 nitelikli kahve sever',
        birim: 'katılımcı',
        tabakalar: ['Sabah Tüketicileri', 'Öğleden Sonra Tüketicileri', 'Ev Baristaları'],
        arac: 'Uluslararası SCA aromatik yoğunluk tadım ölçeği',
        nitel: 'Tadım katılımcıları meyvemsi ve çikolatamsı kahve notalarını kendi geçmiş tat belleğiyle nasıl ilişkilendiriyor?',
        karma: 'Önce 120 katılımcının üç demleme süresine verdiği aromatik yoğunluk puanları karşılaştırılır, ardından 8 katılımcıyla tat algıları üzerine görüşülür.',
        etik: 'Kör tadımda katılımcılara kafein miktarı hakkında bilgi verilir, gönüllü onam alınır ve bireysel puanlar anonim tutulur.',
        gecersiz: 'Kahvenin aromatik yoğunluğunu ölçmek için tat ve koku yerine yalnızca demleme sürahisinin ağırlığının ölçülmesi',
        guvenilmez: 'Tadım yapılan bardakların bir kısmı soğuk bir kısmı sıcak sunulduğu için aynı kahveye iki turda bambaşka puanlar verilmesi',
        veri: { etiket: ['2 dakika', '3 dakika', '4 dakika'], deger: [68, 85, 74], olcu: 'Ortalama aromatik yoğunluk puanı' },
        bulgu: '3 dakika demlenen V60 kahvenin ortalama aromatik yoğunluk puanı 85 iken, 4 dakika demlenen kahvenin 74, 2 dakika demlenenin 68 puandır.',
      },
    },
    o6: {
      id: 'o6',
      etiket: 'Öğrenci 6 — Resim ve Çizim (Dijital Karakter Eskiz Süresi)',
      kisa: 'Sanat (Eskiz Süresi)',
      temaTip: 'sanat',
      c: {
        tema: 'Çizim öncesi eskiz hazırlık süresi ve anatomik oran-orantı',
        gozlem: 'Bir tasarım araştırmacısı, dijital karakter çizimine başlamadan önce yapılan üç farklı kaba eskiz hazırlık süresinin (5, 10 ve 15 dakika) nihai karakter çizimindeki oran-orantı doğruluk puanına etkisini incelemektedir.',
        soru: 'Dijital karakter çizimi öncesi yapılan eskiz hazırlık süresi, oran-orantı doğruluk puanını etkiler mi?',
        bagimsiz: 'Çizim öncesi eskiz hazırlık süresi (5, 10, 15 dk)',
        bagimli: 'Karakter çizimi oran-orantı doğruluk puanı',
        kontrol: ['Toplam boyama süresi', 'Çizilen karakter referansı ve tablet modeli'],
        evren: 'Dijital sanat topluluğundaki 200 karakter tasarımcısı öğrenci',
        birim: 'çizer',
        tabakalar: ['1. Sınıf Tasarım', '2. Sınıf İllüstrasyon', '3. Sınıf Animasyon'],
        arac: 'Karakter anatomisi ve perspektif doğruluk rubriği (100 puanlık)',
        nitel: 'Öğrenciler hızlı eskiz aşamasından temiz çizgi (line-art) aşamasına geçerken çizgilerinin dinamizmini nasıl koruyor?',
        karma: 'Önce 120 öğrencinin eskiz süresi ve rubrik puanları karşılaştırılır, ardından 8 öğrenciyle eskiz defteri alışkanlıkları üzerine görüşülür.',
        etik: 'Öğrencilerin çizim dosyaları izinsiz sergi veya ticari amaçla kullanılmaz; puanlama kör hakemlik ile isimler gizlenerek yapılır.',
        gecersiz: 'Karakterin anatomik oran-orantı doğruluğunu ölçmek için çizim oranları yerine yalnızca kullanılan renk sayısının sayılması',
        guvenilmez: 'Değerlendirme rubriğinde açık kriter olmadığı için aynı çizime sabah 60, öğleden sonra 90 puan verilmesi',
        veri: { etiket: ['5 dk eskiz', '10 dk eskiz', '15 dk eskiz'], deger: [71, 81, 89], olcu: 'Ortalama oran-orantı puanı' },
        bulgu: '15 dakika eskiz hazırlığı yapan grubun ortalama oran-orantı puanı 89 iken, 10 dakika yapanların 81, 5 dakika yapanların 71 puandır.',
      },
    },
  };

  function baglamdanSenaryo(b, modulId = 'm2') {
    if (modulId === 'm2' && b.alt && b.alt.id === 'spor.basketbol') return SENARYOLAR[1];
    if (modulId === 'm2' && b.alt && b.alt.id === 'yemek.kahve') return SENARYOLAR[2];
    const c = b.c, et = c.veri.etiket, dg = c.veri.deger;
    const kucuk = t => { const x = String(t || ''); const ilk = x.split(/\s/)[0]; return /^\p{Lu}[\p{Ll}]+$/u.test(ilk) ? x[0].toLocaleLowerCase('tr') + x.slice(1) : x; };
    const temaTip = b.ilgi && b.ilgi.id === 'spor' ? 'basketbol' : b.ilgi && b.ilgi.id === 'yemek' ? 'kahve' : 'standart';
    const baz = {
      id: `${modulId}-${b.alt ? b.alt.id : 'genel'}`,
      modulId,
      etiket: b.alt ? b.alt.ad : 'Seçili bağlam',
      eyebrow: `${modulId.replace('m', 'MODÜL 0')} · MİKRO-GÖREV`,
      baslik: c.soru,
      metin: c.gozlem,
      temaTip,
      kosullar: et.map((ad, i) => ({ ad, deger: String(dg[i]), diyagram: `genel${i + 1}` })),
    };

    if (modulId === 'm1') {
      return {
        ...baz,
        gorevTipi: 'm1_sirala_etik',
        altYazi: 'Araştırma döngüsü adımlarını doğru sıraya koy ve bilimsel etik ilkesini belirle.',
        soruBaslik: '1. Bölüm: Bilimsel araştırma adımlarını baştan sona sırala',
        soruAlt: 'Ok düğmelerini kullanarak 4 adımı doğru mantıksal sıraya getir',
        siralaAdimlar: [
          `Gözlem ve sınanabilir araştırma sorusunu tanımlama (${c.soru})`,
          `Hedef gruptan (${c.evren}) etik onam alarak ${c.arac} ile veri toplama`,
          `${et.join(', ')} gruplarının ölçümlerini (${c.veri.olcu}) karşılaştırıp analiz etme`,
          `Ulaşılan bulguyu (${c.bulgu}) sınırlılıklarıyla birlikte açıkça raporlama`,
        ],
        soru1: '2. Bölüm: Bu çalışmada veri toplamadan önce uygulanması gereken temel bilimsel etik kuralı hangisidir?',
        bagimsizSecenekler: [
          c.etik,
          'Katılımcılara haber vermeden gizlice kayıt almak',
          'Yalnızca beklentiyi doğrulayan yüksek puanlı katılımcıları rapora yazmak',
          'Sonuçları kesin kanıt gibi göstermek için katılımcı isimlerini açıkça yayınlamak',
        ],
        bagimsizDogru: 0,
        ipucuBagimsiz: 'Araştırma her zaman gözlem/soru ile başlar, veri toplama ve analizle devam eder, raporlama ile biter.',
        ipucuBagimli: 'Katılımcıların gönüllü onamı, kişisel verilerinin gizliliği ve şeffaflık bilimsel etiğin temelidir.',
        aciklamaDogru: `Doğru! Bilimsel araştırma döngüsü soru → veri toplama → analiz → raporlama sırasıyla ilerler ve süreç boyunca "${c.etik}" ilkesine uyulur.`,
      };
    }

    if (modulId === 'm3') {
      return {
        ...baz,
        gorevTipi: 'm3_desen_siniflandir',
        altYazi: 'Aynı konu üzerindeki 3 farklı araştırma kurgusunu uygun araştırma desenine yerleştir.',
        soruBaslik: '1. Bölüm: Üç araştırma kurgusunu uygun desene sınıflandır',
        soruAlt: 'Bir araştırma kurgusuna dokun, ardından ait olduğu desen kutusunu seç',
        sinifKategoriler: ['Nicel (İlişkisel / Deneysel)', 'Nitel (Olgubilim / Görüşme)', 'Karma Yöntem (Sıralı)'],
        sinifOgeler: [
          { metin: `${c.soru} (${c.arac} ile sayısal karşılaştırma)`, kategori: 0 },
          { metin: `${c.nitel} (Derinlemesine yarı yapılandırılmış görüşme)`, kategori: 1 },
          { metin: c.karma, kategori: 2 },
        ],
        soru1: '2. Bölüm: Nicel bir çalışmada araştırmacı katılımcılara müdahale etmeden sadece mevcut durumu ölçüyorsa hangi desen kullanılmıştır?',
        bagimsizSecenekler: [
          'İlişkisel (Korelasyonel) tarama deseni',
          'Gerçek deneysel desen',
          'Nitel olgubilim deseni',
          'Eylem araştırması',
        ],
        bagimsizDogru: 0,
        ipucuBagimsiz: 'Sayısal ölçüm yapan kurguyu Nicel, deneyimi soranı Nitel, ikisini sıralı birleştireni Karma kutusuna yerleştir.',
        ipucuBagimli: 'Değişkene müdahale (manipülasyon) yoksa deneysel değil ilişkisel tarama deseni söz konusudur.',
        aciklamaDogru: 'Tebrikler! Üç araştırma kurgusunu da amacına göre doğru desene yerleştirdin ve müdahalesiz nicel incelemenin ilişkisel desen olduğunu doğru belirledin.',
      };
    }

    if (modulId === 'm4') {
      return {
        ...baz,
        gorevTipi: 'm4_nitel_desen_eslestir',
        altYazi: 'Dört nitel araştırma kurgusunu uygun desenle eşleştir ve karma desen türünü belirle.',
        soruBaslik: '1. Bölüm: Araştırma kurgularını nitel desenlerle eşleştir',
        soruAlt: 'Yukarıdaki kurgulardan birine dokun, ardından aşağıdaki uygun desen yuvasına yerleştir',
        slotIpucu: 'Yukarıdan bir kurgu seçip buraya dokun',
        eslestirOgeler: [
          c.durum || `Seçilen tek bir ${c.birim || 'örnek'} üzerinde “${c.tema}” sürecini gözlem, görüşme ve belgelerle bütüncül biçimde incelemek`,
          `${c.nitel} (yaşantıyı deneyimleyenlerle derinlemesine görüşme)`,
          c.gomulu || `“${c.tema}” konusundaki kararları açıklayan bir model geliştirmek için görüşmeleri sürekli karşılaştırarak analiz etmek`,
          c.eylemSorun ? `${c.eylemSorun} Uygulayıcı değişikliği planlar, uygular, sonucu gözler ve yeni döngüyü planlar.` : `Bir uygulayıcının kendi ortamında ${kucuk(c.bagimsiz)} üzerinde değişiklik planlayıp uygulaması, sonucu gözleyip yeni döngüyü planlaması`,
        ],
        eslestirRoller: [
          'Durum çalışması (Sınırlı tek bir durum)',
          'Olgubilim (Ortak yaşantının özü)',
          'Gömülü teori (Veriden model)',
          'Eylem araştırması (Uygulamayı iyileştirme döngüsü)',
        ],
        soru1: `2. Bölüm: Bir araştırmacı önce görüşmelerle “${c.tema}” konusundaki temaları çıkarıyor, ardından bu temalardan bir anket geliştirip geniş bir gruba uyguluyor. Hangi karma desen kullanılmıştır?`,
        bagimsizSecenekler: [
          'Keşfedici sıralı karma desen',
          'Açıklayıcı sıralı karma desen',
          'Eş zamanlı (yakınsayan) karma desen',
          'İlişkisel tarama deseni',
        ],
        bagimsizDogru: 0,
        ipucuBagimsiz: 'Tek bir örneğin bütününe bakan durum çalışması, yaşantının anlamını soran olgubilim, model geliştiren gömülü teori, kendi uygulamasını döngüyle iyileştiren eylem araştırmasıdır.',
        ipucuBagimli: 'Nitel aşama önce gelip nicel aracı geliştirmek için kullanılıyorsa desen keşfedicidir.',
        aciklamaDogru: 'Doğru! Dört çalışmayı amaçlarına göre nitel desenlerle eşleştirdin ve nitelden nicele ilerleyen akışın keşfedici sıralı karma desen olduğunu belirledin.',
      };
    }

    if (modulId === 'm6') {
      return {
        ...baz,
        gorevTipi: 'm6_arac_siniflandir',
        altYazi: 'Dört veri ihtiyacını uygun veri toplama aracıyla sınıflandır ve kusurlu anket maddesini teşhis et.',
        soruBaslik: '1. Bölüm: Veri ihtiyaçlarını uygun araca sınıflandır',
        soruAlt: 'Bir veri ihtiyacına dokun, ardından onu toplayacak aracın kutusunu seç',
        sinifKategoriler: ['Anket (olgu / sıklık)', 'Likert tipi ölçek (tutum)', 'Görüşme (deneyim)', 'Gözlem formu (doğal davranış)'],
        sinifOgeler: [
          { metin: `Katılımcıların yaşını, deneyim süresini ve ${kucuk(c.bagimsiz)} bilgisini kısa sorularla öğrenmek`, kategori: 0 },
          { metin: `Katılımcıların “${c.tema}” konusundaki tutumlarını 1–5 arası katılım düzeyiyle ölçmek`, kategori: 1 },
          { metin: `“${c.nitel}” sorusunu birebir ve derinlemesine yanıtlamak`, kategori: 2 },
          { metin: `Doğal ortamda “${c.tema}” ile ilgili belirlenen davranışların sıklığını bir kodlama formuyla kaydetmek`, kategori: 3 },
        ],
        soru1: `2. Bölüm: Ankete eklenmek istenen “${c.bagimsiz} hem önemli hem de ${kucuk(c.bagimli)} üzerinde etkili mi?” maddesinin temel sorunu nedir?`,
        bagimsizSecenekler: [
          'Çift namlulu madde: tek maddede iki ayrı yargı soruluyor',
          'Oran düzeyinde veri ürettiği için ankette kullanılamaz',
          'Gözlem formuna ait olduğu için ankette yer alamaz',
          'Bilgilendirilmiş onam gerektirmediği için geçersizdir',
        ],
        bagimsizDogru: 0,
        ipucuBagimsiz: 'Olgu ve sıklık sorusu anket, katılım derecesi Likert, “nasıl ve neden” deneyimi görüşme, doğal ortamda davranış kaydı gözlem formudur.',
        ipucuBagimli: '“Hem … hem …” yapısı iki ayrı yargıyı tek maddede birleştirir; yanıtlayan hangisine katıldığını belirtemez.',
        aciklamaDogru: 'Doğru! Dört veri ihtiyacını uygun araçlarla eşleştirdin ve iki yargıyı birleştiren maddenin çift namlulu olduğunu belirledin.',
      };
    }

    if (modulId === 'm5') {
      const tablar = (c.tabakalar || et).slice(0, 3);
      return {
        ...baz,
        gorevTipi: 'm4_tabakali_orneklem',
        altYazi: 'Evrendeki 3 alt tabakadan eşit temsil sağlayacak şekilde tabakalı örneklem seç.',
        soruBaslik: `1. Bölüm: Tabakalı Örnekleme Simülasyonu (${c.evren})`,
        soruAlt: `Her tabakadan tam 2 ${c.birim} seçerek toplam 6 ${c.birim}lik dengeli bir alt örneklem oluştur`,
        birim: c.birim,
        hedefAdet: 2,
        tabakalar: tablar,
        soru1: '2. Bölüm: Bu araştırmada tabakalı örnekleme kullanmanın temel bilimsel amacı nedir?',
        bagimsizSecenekler: [
          `Evrendeki tüm alt grupların (${tablar.join(', ')}) örneklemde dengeli ve yansız biçimde temsil edilmesini sağlamak`,
          'Sadece en kolay ulaşılan tek bir gruptan hızlıca veri toplamak',
          'Örneklem büyüklüğünü evrenin tamamına eşitlemek',
          'İstatistiksel analiz yapma ihtiyacını ortadan kaldırmak',
        ],
        bagimsizDogru: 0,
        ipucuBagimsiz: `Üç tabakanın her birinden 2'şer nokta seçtiğinden emin ol.`,
        ipucuBagimli: 'Tabakalı örnekleme, alt grupların şans eseri dışarıda kalmasını önleyerek temsil gücünü artırır.',
        aciklamaDogru: `Doğru! Her tabakadan eşit sayıda ${c.birim} seçerek tüm alt grupların örneklemde adil biçimde temsil edilmesini sağladın.`,
      };
    }

    if (modulId === 'm7') {
      return {
        ...baz,
        gorevTipi: 'm5_gecerlik_guvenirlik',
        altYazi: 'Veri toplama sürecinde karşılaşılan 4 ölçüm sorununu Geçerlik veya Güvenirlik sorunu olarak teşhis et.',
        soruBaslik: `1. Bölüm: Ölçüm Sorunlarını Sınıflandır (${c.arac})`,
        soruAlt: 'Her bir ölçüm hatasına dokun ve zedelediği özelliğin kutusuna yerleştir',
        sinifKategoriler: ['Geçerlik Sorunu (Hedef Sapması)', 'Güvenirlik Sorunu (Tutarsızlık)'],
        sinifOgeler: [
          { metin: c.gecersiz || `Aracın "${c.bagimli}" yerine katılımcının başka bir özelliğini ölçmesi`, kategori: 0 },
          { metin: c.guvenilmez || 'Aynı katılımcıya kısa arayla uygulandığında birbiriyle çelişen çok farklı puanlar vermesi', kategori: 1 },
          { metin: 'Soruların katılımcıyı belirli bir cevaba yönlendirecek biçimde yanlı yazılması', kategori: 0 },
          { metin: 'İki farklı puanlayıcının aynı performansa birbirinden tamamen kopuk puanlar vermesi', kategori: 1 },
        ],
        soru1: '2. Bölüm: Bir ölçme aracı her seferinde tutarlı sonuç veriyor ancak yanlış özelliği ölçüyorsa bu aracın durumu nedir?',
        bagimsizSecenekler: [
          'Güvenilirdir ancak geçerli değildir',
          'Geçerlidir ancak güvenilir değildir',
          'Hem geçerli hem güvenilirdir',
          'Rastgele hatası çok yüksektir',
        ],
        bagimsizDogru: 0,
        ipucuBagimsiz: 'Yanlış şeyi ölçmek veya yönlendirici soru sormak Geçerlik; tekrarlı ölçümde veya puanlayıcılar arasında tutarsızlık olması Güvenirlik sorunudur.',
        ipucuBagimli: 'Hedef tahtasında aynı köşeye toplanan atışlar tutarlıdır (güvenilir) ama merkezi vurmamıştır (geçersiz).',
        aciklamaDogru: 'Harika! Geçerlik ve güvenirlik tehditlerini doğru teşhis ettin; tutarlı ama hedeften sapmış ölçümün "güvenilir ama geçersiz" olduğunu doğru belirledin.',
      };
    }

    if (modulId === 'm8') {
      return {
        ...baz,
        gorevTipi: 'm6_analiz_rapor',
        altYazi: 'Grafik verilerini incele, veriye sadık bulgu cümlesini ve araştırmanın yöntemsel sınırlılığını belirle.',
        soruBaslik: `Veri Yorumlama ve Şeffaf Raporlama (${c.veri.olcu})`,
        soruAlt: 'Tablo/grafik bulgusunu aşırı genellemeden yorumla',
        veriBirimi: c.veri.olcu,
        soru1: '1. Grafiğe ve araştırma verilerine dayanarak aşağıdaki bulgu cümlelerinden hangisi doğrudan ve nesnel olarak yazılabilir?',
        bagimsizSecenekler: [
          c.bulgu,
          `${c.bagimsiz}, bütün insanlarda ${c.bagimli.toLocaleLowerCase('tr')} sonucunu belirleyen tek kesin nedendir.`,
          'En düşük puan alan gruptaki katılımcıların tamamı başarısız olmuştur.',
          'Bu bulgu hiçbir sınırlılık olmaksızın tüm yaş ve kültür gruplarına genellenebilir.',
        ],
        bagimsizDogru: 0,
        soru2: '2. Bu araştırmanın raporunun “Sınırlılıklar” bölümünde aşağıdakilerden hangisinin belirtilmesi gerekir?',
        bagimliSecenekler: [
          'Grafikte üç farklı sütun kullanılmış olması',
          `Bulguların "${c.evren}" kapsamıyla sınırlı olması ve kontrol edilmeyen bireysel etkenlerin bulunabilmesi`,
          'Verilerin tablo halinde özetlenmiş olması',
          'Araştırma sorusunun sınanabilir olması',
        ],
        bagimliDogru: 1,
        ipucuBagimsiz: 'Yalnızca ölçülen grupların ortalamalarını abartısız aktaran seçeneği bul.',
        ipucuBagimli: 'Örneklem kapsamı ve kontrol edilemeyen değişkenler her araştırmanın doğal sınırlılığıdır.',
        aciklamaDogru: `Doğru! Veriye sadık bulgu cümlesini ("${c.bulgu}") ve örneklem kapsamına dayalı yöntemsel sınırlılığı eksiksiz belirledin.`,
      };
    }

    // Varsayılan Modül 2 (m2): Değişken Rollerini Eşleştirme (Bağımsız / Bağımlı / Kontrol) + Araştırma Sorusu
    return {
      ...baz,
      gorevTipi: 'm2_degisken_eslestir',
      altYazi: 'Senaryodaki değişkenleri araştırmadaki rolleriyle eşleştir ve kontrol mantığını doğrula.',
      soruBaslik: '1. Bölüm: Değişkenleri Rolleriyle Eşleştir',
      soruAlt: 'Yukarıdaki kavramlardan birine dokun, ardından aşağıdaki uygun değişken rolü yuvasına yerleştir',
      eslestirOgeler: [
        c.bagimsiz,
        c.bagimli,
        (c.kontrol && c.kontrol[0]) || 'Katılımcıların ön deneyim düzeyi',
      ],
      eslestirRoller: [
        'Bağımsız Değişken (Araştırmacının değiştirdiği)',
        'Bağımlı Değişken (Sonuç olarak ölçülen)',
        'Kontrol Değişkeni (Sabit tutulan)',
      ],
      soru1: '2. Bölüm: Bu araştırmada kontrol değişkenlerini sabit tutmanın temel amacı nedir?',
      bagimsizSecenekler: [
        `“${c.bagimli}” üzerindeki değişimin başka etkenlerden değil, gerçekten “${c.bagimsiz}” değişkeninden kaynaklandığını görebilmek`,
        'Araştırmayı daha karmaşık ve uzun hale getirmek',
        'Bağımsız değişkenin etkisini tamamen ortadan kaldırmak',
        'Örneklemdeki katılımcı sayısını azaltmak',
      ],
      bagimsizDogru: 0,
      bagimliSecenekler: [c.kontrol[1] || 'Uygulama süresi', c.bagimli, c.kontrol[0] || 'Katılımcı sayısı', c.bagimsiz],
      bagimliDogru: 1,
      ipucuBagimsiz: `Değiştirilen koşul (${c.bagimsiz}) bağımsız, ölçülen sonuç (${c.bagimli}) bağımlı, sabit tutulan unsur ise kontrol değişkenidir.`,
      ipucuBagimli: 'Kontrol değişkenleri sabit tutulmazsa sonucun neyden kaynaklandığı bilinemez.',
      aciklamaDogru: `Doğru! Araştırmacı "${c.bagimsiz}" koşulunu değiştirdiği için bağımsız değişken, ölçtüğü "${c.bagimli}" bağımlı değişken, sabit tuttuğu unsur ise kontrol değişkenidir.`,
    };
  }

  function getDeneyGorev(modulId = 'm2', profilId = 'o1') {
    const p = JURI_GOREV_BAGLAMLAR[profilId] || JURI_GOREV_BAGLAMLAR.o1;
    const uret = baglamdanSenaryo({
      ilgi: { id: p.temaTip, ad: p.kisa },
      alt: { id: profilId, ad: p.etiket },
      c: p.c,
    }, modulId);
    uret.id = `deney-gorev-${modulId}-${profilId}`;
    uret.etiket = p.etiket;
    uret.kisa = p.kisa;
    uret.temaTip = p.temaTip;
    return uret;
  }

  /* Etkileşimli Ana Mikro-Görev Oynatıcı:
     Modülün konusuna (gorevTipi) göre Sıralama, Eşleştirme, Sınıflandırma, Tabakalı Örneklem Seçimi veya Grafik Analizi şablonunu çalıştırır.
     Aynı modül içinde Kontrol ve Deney grubu BİREBİR AYNI etkileşim şablonunu paylaşır. */
  function createTaskPlayer(host, senaryo, opts = {}) {
    if (!host) return { destroy() {} };
    const gorevTipi = senaryo.gorevTipi || 'ikili_secim';
    // M4 ve M6 kendi görev tiplerini taşır ama eşleştirme (M2) ve sınıflandırma (M3/M7) oynatıcılarını kullanır.
    const etkilesim = ({ m4_nitel_desen_eslestir: 'm2_degisken_eslestir', m6_arac_siniflandir: 'm3_desen_siniflandir' })[gorevTipi] || gorevTipi;
    // Seçenekler cevap kutularıyla aynı sırada listelenmesin diye sabit bir gösterim sırası (iki grupta da aynı).
    const gosterimSirasi = n => n === 4 ? [2, 0, 3, 1] : n === 3 ? [2, 0, 1] : n === 2 ? [1, 0] : Array.from({ length: n }, (_, i) => n - 1 - i);
    let sec1 = null, sec2 = null, kontrol = false, ipucu = false, metin = false, caliyor = false, audioEl = null, destroyed = false;

    // Modül-spesifik etkileşim durumları:
    // M1 sıralama: başlangıçta karışık sıra [2, 0, 3, 1]
    let siraList = Array.isArray(senaryo.siralaAdimlar) ? [2, 0, 3, 1].filter(i => i < senaryo.siralaAdimlar.length) : [];
    if (Array.isArray(senaryo.siralaAdimlar) && siraList.length !== senaryo.siralaAdimlar.length) {
      siraList = senaryo.siralaAdimlar.map((_, i) => i).reverse();
    }
    // M2 eşleştirme:
    let esSec = null;
    let esYer = {};
    // M3 & M7 sınıflandırma:
    let sinifSec = null;
    let sinifYer = {};
    // M5 tabakalı örneklem seçimi:
    let tabakaSec = [[], [], []];

    const durdurSes = () => {
      caliyor = false;
      if (audioEl) { try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) { /* yoksay */ } audioEl = null; }
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) { /* yoksay */ }
    };

    const guncelleSesBtn = () => {
      const b = host.querySelector('[data-mg="ses"]');
      if (b) {
        b.classList.toggle('on', caliyor);
        b.innerHTML = `${ic('ses')} ${caliyor ? 'Seslendirmeyi durdur' : 'Senaryoyu dinle'}`;
      }
    };

    function hesaplaDurum() {
      const dSoru1 = sec1 === (senaryo.bagimsizDogru ?? 0);
      if (etkilesim === 'm1_sirala_etik') {
        const siraTam = siraList.every((oi, pos) => oi === pos);
        return { hazir: sec1 != null, d1: siraTam, d2: dSoru1, tam: kontrol && siraTam && dSoru1 };
      }
      if (etkilesim === 'm2_degisken_eslestir') {
        const top = (senaryo.eslestirRoller || []).length || 3;
        const dolu = Object.keys(esYer).length === top;
        const esTam = dolu && Object.keys(esYer).every(ri => +esYer[ri] === +ri);
        return { hazir: dolu && sec1 != null, d1: esTam, d2: dSoru1, tam: kontrol && esTam && dSoru1 };
      }
      if (etkilesim === 'm3_desen_siniflandir' || etkilesim === 'm5_gecerlik_guvenirlik') {
        const ogeler = senaryo.sinifOgeler || [];
        const dolu = Object.keys(sinifYer).length === ogeler.length;
        const sinifTam = dolu && ogeler.every((o, idx) => sinifYer[idx] === o.kategori);
        return { hazir: dolu && sec1 != null, d1: sinifTam, d2: dSoru1, tam: kontrol && sinifTam && dSoru1 };
      }
      if (etkilesim === 'm4_tabakali_orneklem') {
        const hedef = senaryo.hedefAdet || 2;
        const tabTam = tabakaSec.every(l => l.length === hedef);
        return { hazir: tabakaSec.some(l => l.length > 0) && sec1 != null, d1: tabTam, d2: dSoru1, tam: kontrol && tabTam && dSoru1 };
      }
      // m6_analiz_rapor veya klasik ikili_secim
      const dSoru2 = sec2 === (senaryo.bagimliDogru ?? 1);
      return { hazir: sec1 != null && sec2 != null, d1: dSoru1, d2: dSoru2, tam: kontrol && dSoru1 && dSoru2 };
    }

    function renderEtkilesimAlan() {
      if (etkilesim === 'm1_sirala_etik') {
        const adimlar = senaryo.siralaAdimlar || [];
        return `<div class="mg-etkilesim-blok">
          <ol class="sr mg-sr-liste">
            ${siraList.map((oi, pos) => `<li class="${kontrol ? (oi === pos ? 'd' : 'y') : ''}">
              <span class="no">${pos + 1}</span>
              <span class="sr-t"><b>${esc(adimlar[oi])}</b></span>
              <span class="sr-ok">
                <button type="button" data-mg-sira="${pos}" data-yon="-1" aria-label="Yukarı taşı"${pos === 0 ? ' disabled' : ''}>${ic('yukari')}</button>
                <button type="button" data-mg-sira="${pos}" data-yon="1" aria-label="Aşağı taşı"${pos === siraList.length - 1 ? ' disabled' : ''}>${ic('asagi')}</button>
              </span>
            </li>`).join('')}
          </ol>
        </div>`;
      }

      if (etkilesim === 'm2_degisken_eslestir') {
        const ogeler = senaryo.eslestirOgeler || [];
        const roller = senaryo.eslestirRoller || ['Bağımsız Değişken', 'Bağımlı Değişken', 'Kontrol Değişkeni'];
        return `<div class="mg-etkilesim-blok">
          <div class="havuz" data-mg-eshavuz="1">
            ${gosterimSirasi(ogeler.length).map(i => Object.values(esYer).includes(i) ? '' : `<button type="button" class="cip${esSec === i ? ' sec' : ''}" data-mg-escip="${i}">${esc(ogeler[i])}</button>`).join('')}
          </div>
          <div class="es-izgara">
            ${roller.map((r, ri) => {
              const oi = esYer[ri];
              const cls = oi != null ? (kontrol ? (oi === ri ? ' dogru' : ' yanlis') : ' dolu') : '';
              return `<button type="button" class="es-slot${cls}" data-mg-esslot="${ri}">
                <small>${esc(r)}</small>
                ${oi != null ? `<b>${esc(ogeler[oi])}</b>` : `<span>${esc(senaryo.slotIpucu || 'Yukarıdan bir kavram seçip buraya dokun')}</span>`}
              </button>`;
            }).join('')}
          </div>
        </div>`;
      }

      if (etkilesim === 'm3_desen_siniflandir' || etkilesim === 'm5_gecerlik_guvenirlik') {
        const kategoriler = senaryo.sinifKategoriler || ['Kategori 1', 'Kategori 2'];
        const ogeler = senaryo.sinifOgeler || [];
        return `<div class="mg-etkilesim-blok">
          <div class="havuz" data-mg-snhavuz="1">
            ${gosterimSirasi(ogeler.length).map(i => sinifYer[i] == null ? `<button type="button" class="cip${sinifSec === i ? ' sec' : ''}" data-mg-sncip="${i}">${esc(ogeler[i].metin)}</button>` : '').join('')}
          </div>
          <div class="kutular">
            ${kategoriler.map((kt, ki) => `<div class="kutu" role="button" tabindex="0" data-mg-snkutu="${ki}">
              <h4>${esc(kt)}</h4>
              ${ogeler.map((o, i) => sinifYer[i] === ki ? `<button type="button" class="cip${kontrol ? (o.kategori === ki ? ' d' : ' y') : ''}" data-mg-sncip="${i}">${esc(o.metin)}</button>` : '').join('')}
            </div>`).join('')}
          </div>
        </div>`;
      }

      if (etkilesim === 'm4_tabakali_orneklem') {
        const tabakalar = (senaryo.tabakalar || ['1. Tabaka', '2. Tabaka', '3. Tabaka']).slice(0, 3);
        const hedef = senaryo.hedefAdet || 2;
        const birim = senaryo.birim || 'katılımcı';
        const renkler = ['#17A594', '#5B6BE8', '#EE6C2B'];
        return `<div class="mg-etkilesim-blok">
          <div class="tabakalar">
            ${tabakalar.map((t, ti) => {
              const secilenler = tabakaSec[ti] || [];
              const n = secilenler.length;
              return `<div class="tb" style="--tc:${renkler[ti % 3]}">
                <div class="tb-bas">
                  <b>${esc(t)}</b>
                  <span class="${n === hedef ? 'tam' : n > hedef ? 'fazla' : ''}">${n}/${hedef} ${esc(birim)}</span>
                </div>
                <div class="tb-n">
                  ${Array.from({ length: 8 }, (_, ni) => {
                    const aktif = secilenler.includes(ni);
                    return `<button type="button" class="${aktif ? 's' : ''}" data-mg-tb="${ti}" data-n="${ni}" aria-pressed="${aktif}" aria-label="${esc(t)} ${ni + 1}. ${esc(birim)}"></button>`;
                  }).join('')}
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>`;
      }

      return '';
    }

    function renderVeriBolumu() {
      const kosullar = Array.isArray(senaryo.kosullar) ? senaryo.kosullar : [];
      if (!kosullar.length) return '';
      if (gorevTipi === 'm6_analiz_rapor') {
        const sayilar = kosullar.map(k => parseFloat(String(k.deger).replace(',', '.').replace(/[^0-9.]/g, '')) || 10);
        const max = Math.max(...sayilar, 1);
        return `<div class="mg-veri-bolum">
          <div class="mg-bolum-bas">
            <b>Araştırma Veri Tablosu ve Karşılaştırma Grafiği</b>
            <small>${esc(senaryo.veriBirimi || 'Gruplara göre ölçülen ortalama değerler')}</small>
          </div>
          <div class="slayt-vurgu-kutu turuncu">
            <div class="slayt-barlar">
              ${kosullar.map((k, i) => `<div class="slayt-bar-satir">
                <span>${esc(k.ad)}</span>
                <div class="slayt-bar-yol"><i style="width:${Math.max(18, (sayilar[i] / max) * 92).toFixed(1)}%"></i></div>
                <b>${esc(k.deger)}</b>
              </div>`).join('')}
            </div>
          </div>
        </div>`;
      }
      return `<div class="mg-veri-bolum">
        <div class="mg-bolum-bas">
          <b>Senaryo Özeti &amp; Koşullar</b>
          <small>Temsili şemalar ve araştırma verileri</small>
        </div>
        <div class="slayt-kosul-izgara">
          ${kosullar.map((k, idx) => `<div class="slayt-kosul">${kosulSVG(k.diyagram || 'genel', idx)}<small>${esc(k.ad)}</small><b>${esc(k.deger)}</b></div>`).join('')}
        </div>
      </div>`;
    }

    function draw() {
      const { hazir, d1, d2, tam } = hesaplaDurum();
      const ikiliSoruMu = gorevTipi === 'ikili_secim' || gorevTipi === 'm6_analiz_rapor' || (!senaryo.gorevTipi && Array.isArray(senaryo.bagimliSecenekler));
      let geriBildirim = '';
      if (kontrol) {
        if (tam) {
          geriBildirim = `<div class="gb d">${ic('bilgi')}<div><b>Tebrikler, görevin tüm adımlarını doğru tamamladın!</b><br>${esc(senaryo.aciklamaDogru)}</div></div>`;
        } else if (d1 && !d2) {
          geriBildirim = `<div class="gb y">${ic('bilgi')}<div><b>İlk bölüm doğru, ikinci adıma tekrar bakalım.</b><br>${esc(senaryo.feedback2Yanlis || senaryo.ipucuBagimli || 'İkinci sorudaki seçeneğini gözden geçir.')}</div></div>`;
        } else if (!d1 && d2) {
          geriBildirim = `<div class="gb y">${ic('bilgi')}<div><b>Soru seçimin doğru, ancak 1. bölümdeki etkileşimi düzeltmelisin.</b><br>${esc(senaryo.feedback1Yanlis || senaryo.ipucuBagimsiz || 'Yukarıdaki etkileşimli eşleştirme/sıralama adımlarını kontrol et.')}</div></div>`;
        } else {
          geriBildirim = `<div class="gb y">${ic('bilgi')}<div><b>Tekrar deneyelim.</b><br>${esc(senaryo.ipucuBagimsiz || '')} ${esc(senaryo.ipucuBagimli || '')}</div></div>`;
        }
      }

      const tamamBtn = opts.onCompleteHash
        ? `<a class="btn lg" href="#${esc(opts.onCompleteHash)}" data-act="${esc(opts.onCompleteAct || '')}" data-m="${esc(opts.moduleId || '')}">${esc(opts.completeLabel || 'Mikro-görevi tamamla')} ${ic('sag')}</a>`
        : '';

      const etkilesimHTML = renderEtkilesimAlan();

      host.innerHTML = `<div class="mg-kart">
        <div class="mg-ust">
          <div>
            <span class="mg-eyebrow">${esc(senaryo.eyebrow || 'MODÜL 02 · MİKRO-GÖREV')}</span>
            <h2>Şimdi sıra sende!</h2>
            <p>${esc(senaryo.altYazi || 'Araştırma senaryosunu incele ve görevi tamamla.')}</p>
          </div>
          <span class="mg-sure">Yaklaşık 2 dk.</span>
        </div>

        <div class="mg-senaryo-kutu">
          <div class="mg-gorsel">${senaryo.image_data_url ? `<img class="mg-uretilen-img" src="${senaryo.image_data_url}" alt="${esc(senaryo.baslik)}">` : senaryoSVG(senaryo.temaTip)}</div>
          <div class="mg-senaryo-metin">
            <span class="mg-senaryo-etiket">Transfer araştırma senaryosu</span>
            <h3>${esc(senaryo.baslik)}</h3>
            <p>${esc(senaryo.metin)}</p>
            <div class="mg-ses-satir">
              <button type="button" class="mg-ses-dugme${caliyor ? ' on' : ''}" data-mg="ses">${ic('ses')} ${caliyor ? 'Seslendirmeyi durdur' : 'Senaryoyu dinle'}</button>
              <button type="button" class="mg-ses-dugme${metin ? ' on' : ''}" data-mg="metin">${ic('metin')} ${metin ? 'Anlatım metnini gizle' : 'Anlatım metnini göster'}</button>
            </div>
            ${metin ? `<div class="mg-anlatim-kutu"><b>Seslendirme özeti:</b> ${esc(senaryo.metin)}</div>` : ''}
          </div>
        </div>

        ${renderVeriBolumu()}

        <div class="mg-veri-bolum">
          <div class="mg-bolum-bas">
            <b>${esc(senaryo.soruBaslik || 'Araştırmanın değişkenlerini belirle')}</b>
            <small>${esc(senaryo.soruAlt || 'Bağımlı ve bağımsız değişkenler')}</small>
          </div>

          ${etkilesimHTML}

          <div class="mg-sorular">
            <div class="mg-soru-kart">
              <div class="mg-soru-bas"><span class="mg-soru-no">${etkilesimHTML ? '2' : '1'}</span><b>${esc(senaryo.soru1 || 'Bağımsız değişken hangisidir?')}</b></div>
              <div class="mg-secenek-grid" role="radiogroup" aria-label="${esc(senaryo.soru1 || '1. Soru')}">
                ${(senaryo.bagimsizSecenekler || []).map((s, i) => {
                  const on = sec1 === i;
                  const cls = on ? (kontrol ? (i === (senaryo.bagimsizDogru ?? 0) ? ' dogru' : ' yanlis') : ' sec') : '';
                  return `<button type="button" class="mg-sec-btn${cls}" data-mg-sec="1" data-i="${i}" aria-pressed="${on}">${esc(s)}</button>`;
                }).join('')}
              </div>
            </div>
            ${ikiliSoruMu ? `<div class="mg-soru-kart">
              <div class="mg-soru-bas"><span class="mg-soru-no">2</span><b>${esc(senaryo.soru2 || 'Bağımlı değişken hangisidir?')}</b></div>
              <div class="mg-secenek-grid" role="radiogroup" aria-label="${esc(senaryo.soru2 || '2. Soru')}">
                ${(senaryo.bagimliSecenekler || []).map((s, i) => {
                  const on = sec2 === i;
                  const cls = on ? (kontrol ? (i === (senaryo.bagimliDogru ?? 1) ? ' dogru' : ' yanlis') : ' sec') : '';
                  return `<button type="button" class="mg-sec-btn${cls}" data-mg-sec="2" data-i="${i}" aria-pressed="${on}">${esc(s)}</button>`;
                }).join('')}
              </div>
            </div>` : ''}
          </div>
        </div>

        ${ipucu ? `<div class="mg-ipucu-kutu">${ic('ampul')}<div><b>İpucu:</b> ${esc(senaryo.ipucuBagimsiz || '')} ${esc(senaryo.ipucuBagimli || '')}</div></div>` : ''}
        ${geriBildirim}

        <div class="mg-aksiyon">
          <div class="mg-aksiyon-sol">
            <button type="button" class="btn ghost" data-mg="ipucu">${ic('ampul')} ${ipucu ? 'İpucunu gizle' : 'İpucuna ihtiyacım var'}</button>
            <button type="button" class="btn" data-mg="kontrol"${hazir ? '' : ' disabled'}>${kontrol && !tam ? 'Cevaplarımı tekrar kontrol et' : 'Cevapları kontrol et'}</button>
            ${tam ? tamamBtn : ''}
          </div>
          <span class="mg-durum">${tam ? 'Mikro-görev tamamlandı' : 'Mikro-görev devam ediyor'}</span>
        </div>
      </div>`;
    }

    const onClick = ev => {
      // M1 Sıralama okları
      const siraBtn = ev.target.closest('[data-mg-sira]');
      if (siraBtn && !siraBtn.disabled) {
        const pos = +siraBtn.dataset.mgSira;
        const yon = +siraBtn.dataset.yon;
        const yeni = pos + yon;
        if (yeni >= 0 && yeni < siraList.length) {
          [siraList[pos], siraList[yeni]] = [siraList[yeni], siraList[pos]];
          kontrol = false;
          draw();
        }
        return;
      }
      // M2 Eşleştirme çipleri ve yuvaları
      const esCip = ev.target.closest('[data-mg-escip]');
      if (esCip) {
        const i = +esCip.dataset.mgEscip;
        esSec = esSec === i ? null : i;
        draw();
        return;
      }
      const esSlot = ev.target.closest('[data-mg-esslot]');
      if (esSlot) {
        const ri = +esSlot.dataset.mgEsslot;
        if (esSec == null) {
          delete esYer[ri];
        } else {
          Object.keys(esYer).forEach(k => { if (esYer[k] === esSec) delete esYer[k]; });
          esYer[ri] = esSec;
          esSec = null;
        }
        kontrol = false;
        draw();
        return;
      }
      // M3 & M7 Sınıflandırma çipleri ve kutuları
      const snCip = ev.target.closest('[data-mg-sncip]');
      if (snCip) {
        const i = +snCip.dataset.mgSncip;
        sinifSec = sinifSec === i ? null : i;
        draw();
        return;
      }
      const snKutu = ev.target.closest('[data-mg-snkutu]');
      if (snKutu && !ev.target.closest('[data-mg-sncip]')) {
        if (sinifSec != null) {
          sinifYer[sinifSec] = +snKutu.dataset.mgSnkutu;
          sinifSec = null;
          kontrol = false;
          draw();
        }
        return;
      }
      const snHavuz = ev.target.closest('[data-mg-snhavuz]');
      if (snHavuz && !ev.target.closest('[data-mg-sncip]')) {
        if (sinifSec != null) {
          delete sinifYer[sinifSec];
          sinifSec = null;
          kontrol = false;
          draw();
        }
        return;
      }
      // M5 Tabakalı örneklem noktaları
      const tbBtn = ev.target.closest('[data-mg-tb]');
      if (tbBtn) {
        const ti = +tbBtn.dataset.mgTb;
        const ni = +tbBtn.dataset.n;
        const l = tabakaSec[ti] = tabakaSec[ti] || [];
        const idx = l.indexOf(ni);
        if (idx < 0) l.push(ni); else l.splice(idx, 1);
        kontrol = false;
        draw();
        return;
      }
      // Çoktan seçmeli soru şıkları
      const sec = ev.target.closest('[data-mg-sec]');
      if (sec) {
        if (sec.dataset.mgSec === '1') sec1 = +sec.dataset.i;
        else sec2 = +sec.dataset.i;
        kontrol = false;
        draw();
        return;
      }
      const act = ev.target.closest('[data-mg]');
      if (!act || act.disabled) return;
      const tur = act.dataset.mg;
      if (tur === 'ipucu') { ipucu = !ipucu; draw(); }
      else if (tur === 'metin') { metin = !metin; draw(); }
      else if (tur === 'kontrol') { kontrol = true; draw(); }
      else if (tur === 'ses') {
        if (caliyor) { durdurSes(); guncelleSesBtn(); return; }
        durdurSes();
        caliyor = true;
        guncelleSesBtn();
        const speechYedek = () => {
          if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
            try {
              if (window.speechSynthesis.paused) window.speechSynthesis.resume();
              const u = new SpeechSynthesisUtterance(senaryo.metin);
              u.lang = 'tr-TR';
              const tr = (window.speechSynthesis.getVoices() || []).find(v => /^tr/i.test(v.lang));
              if (tr) u.voice = tr;
              u.onend = () => { if (!destroyed) { caliyor = false; guncelleSesBtn(); } };
              u.onerror = () => { if (!destroyed) { caliyor = false; guncelleSesBtn(); } };
              window.speechSynthesis.speak(u);
              return;
            } catch (e) { /* yoksay */ }
          }
          caliyor = false;
          guncelleSesBtn();
        };
        if (senaryo.audio_data_url) {
          try {
            audioEl = new Audio(senaryo.audio_data_url);
            audioEl.onended = () => { if (!destroyed) { caliyor = false; audioEl = null; guncelleSesBtn(); } };
            audioEl.onerror = () => { if (!destroyed && caliyor) { audioEl = null; speechYedek(); } };
            const pr = audioEl.play();
            if (pr && pr.catch) pr.catch(() => { if (!destroyed && caliyor) { audioEl = null; speechYedek(); } });
            return;
          } catch (e) { audioEl = null; }
        }
        speechYedek();
      }
    };

    host.addEventListener('click', onClick);
    draw();
    return {
      destroy() { destroyed = true; durdurSes(); host.removeEventListener('click', onClick); },
    };
  }

  /* 6 Alternatif Etkileşim Şablonu Kütüphanesi (Jüri Sunumu için etkileşimli gösterim) */
  function createTemplateShowcase(host) {
    if (!host) return { destroy() {} };
    let aktifSablon = 'eslestirme';
    let baglam = 'basketbol'; // 'standart' | 'basketbol' | 'kahve'
    const st = {
      esSec: null, esYer: {}, esKontrol: false,
      snSec: null, snYer: {}, snKontrol: false,
      srSira: [1, 3, 0, 2], srKontrol: false,
      gvSec: null, gvKontrol: false,
      bd1: '', bd2: '', bdKontrol: false,
      auMetin: '', auOrnek: false,
    };

    function baglamVerisi() {
      if (baglam === 'standart') {
        return {
          etiket: 'Standart (Kontrol)',
          esOgeler: ['Problem çözme yöntemi', 'Doğru çözülen problem sayısı', 'Aynı sınıf düzeyi'],
          snOgeler: [['Fakültedeki 300 öğrenci', 0], ['Rastgele seçilen 60 öğrenci', 1], ['Üniversitedeki 1.400 öğrenci', 0], ['Anket uygulanan 140 öğrenci', 1]],
          srAdimlar: ['Araştırma problemini belirle', 'Çalışma gruplarını planla', 'Test verilerini topla', 'Doğru problem sayılarını analiz et'],
          gvBaslik: 'Problem çözme yöntemine göre ortalama doğru sayısı',
          gvVeri: [['Örnekli', 12], ['Tartışma', 17], ['Bireysel', 14]],
          gvSecenekler: [
            ['Grup tartışması yapan öğrenciler ortalama 17 problemle en yüksek başarıyı göstermiştir.', true, 'Doğrudan grafikteki değerleri aktarıyor.'],
            ['Bireysel çalışma bütün öğrencilerin başarısını kesin olarak düşürür.', false, 'Aşırı genelleme içeriyor.'],
            ['Örnekli çözüm her yaş grubunda etkisizdir.', false, 'Evren dışı genelleme yapılamaz.'],
          ],
          auSoru: 'Farklı problem çözme yöntemleri ve başarı testi için bir hipotez yaz.',
          auOrnek: 'Grup tartışması yöntemini kullanan öğrencilerin doğru çözdükleri problem sayısı, bireysel çalışanlardan anlamlı düzeyde yüksek olacaktır.',
        };
      }
      if (baglam === 'kahve') {
        return {
          etiket: 'Kahve (V60 Demleme)',
          esOgeler: ['Demleme süresi', 'Aromatik yoğunluk puanı', 'Sabit 92°C su sıcaklığı'],
          snOgeler: [['Şehirdeki 300 nitelikli kahve tüketicisi', 0], ['Anket uygulanan 60 tüketici', 1], ['Tadım etkinliğindeki 200 kişi', 0], ['Puanları kaydedilen 40 katılımcı', 1]],
          srAdimlar: ['Demleme problemini belirle', 'Süre koşullarını planla', 'Tadım puanlarını topla', 'Aromatik yoğunlukları analiz et'],
          gvBaslik: 'V60 demleme süresine göre aromatik yoğunluk puanı',
          gvVeri: [['2 dk', 68], ['3 dk', 85], ['4 dk', 74]],
          gvSecenekler: [
            ['3 dakika demlenen kahve 85 puanla en yüksek aromatik yoğunluk puanını almıştır.', true, 'Doğrudan grafikteki ölçüme dayanıyor.'],
            ['4 dakika demlenen kahve her zaman içilemez olur.', false, 'Grafikten çıkarılamayacak öznel bir yargı.'],
            ['Kahve çekirdeğinin türü aromayı hiç etkilemez.', false, 'Sabit tutulan değişken hakkında sonuç çıkarılamaz.'],
          ],
          auSoru: 'V60 demleme süresi ve aromatik yoğunluk için bir hipotez yaz.',
          auOrnek: '3 dakikalık demleme süresiyle hazırlanan V60 kahvenin aromatik yoğunluk puanı, 2 dakikalık demlemeye göre daha yüksek olacaktır.',
        };
      }
      return {
        etiket: 'Basketbol (Paslaşma)',
        esOgeler: ['Paslaşma düzeni', 'Başarılı asist sayısı', 'Eşit maç süresi'],
        snOgeler: [["EuroLeague'deki 300 maç", 0], ['Rastgele seçilen 60 maç', 1], ['Turnuvadaki 200 oyuncu', 0], ['Verisi incelenen 40 oyuncu', 1]],
        srAdimlar: ['Araştırma problemini belirle', 'Deneme maçı düzenini planla', 'Asist verilerini topla', 'Paslaşma sonuçlarını analiz et'],
        gvBaslik: 'Paslaşma düzenine göre maç başına başarılı asist sayısı',
        gvVeri: [['Kısa pas', 14], ['Çapraz pas', 21], ['Hızlı geçiş', 18]],
        gvSecenekler: [
          ['Çapraz pas düzeninde takım maç başına 21 asistle en yüksek değere ulaşmıştır.', true, 'Bu ifade doğrudan grafikteki değerleri aktarıyor.'],
          ['Kısa pas düzeni bütün basketbol liglerinde yasaklanmalıdır.', false, 'Veriye dayalı bilimsel bir sonuç değildir.'],
          ['Oyuncuların boy uzunluğu asist sayısını belirlemiştir.', false, 'Araştırmada incelenen değişken bu değildir.'],
        ],
        auSoru: 'Paslaşma düzeni ve asist performansı için bir hipotez yaz.',
        auOrnek: 'Çapraz pas düzeninin uygulandığı maçlarda takımın başarılı asist sayısı, kısa pas düzenine göre daha yüksek olacaktır.',
      };
    }

    function sablonIcerik() {
      const b = baglamVerisi();
      if (aktifSablon === 'eslestirme') {
        const roller = ['Bağımsız değişken', 'Bağımlı değişken', 'Kontrol değişkeni'];
        const dogru = Object.keys(st.esYer).filter(k => +st.esYer[k] === +k).length;
        return `<div class="sablon-sahne-ust"><b>Eşleştirme · Kavramları rolleriyle eşleştir</b><span>${esc(b.etiket)}</span></div>
          <div class="havuz" data-tb="es-havuz">${b.esOgeler.map((ad, i) => Object.values(st.esYer).includes(i) ? '' : `<button type="button" class="cip${st.esSec === i ? ' sec' : ''}" data-tb="es-cip" data-i="${i}">${esc(ad)}</button>`).join('')}</div>
          <div class="es-izgara">${roller.map((r, ri) => {
            const oi = st.esYer[ri];
            const cls = oi != null ? (st.esKontrol ? (oi === ri ? ' dogru' : ' yanlis') : ' dolu') : '';
            return `<button type="button" class="es-slot${cls}" data-tb="es-slot" data-r="${ri}"><small>${esc(r)}</small>${oi != null ? `<b>${esc(b.esOgeler[oi])}</b>` : '<span>Bir kavram seçip buraya dokun</span>'}</button>`;
          }).join('')}</div>
          ${st.esKontrol ? `<div class="gb ${dogru === 3 ? 'd' : 'y'}">${ic('bilgi')}${dogru === 3 ? 'Tüm kavramlar doğru rolle eşleşti.' : `${dogru}/3 doğru eşleşme.`}</div>` : ''}
          <div class="gorev-alt"><button type="button" class="btn ghost" data-tb="es-kontrol">Kontrol et</button><button type="button" class="btn ghost" data-tb="es-sifirla">Sıfırla</button></div>`;
      }
      if (aktifSablon === 'siniflandirma') {
        const dogru = b.snOgeler.filter((o, i) => st.snYer[i] === o[1]).length;
        const yerlesen = Object.keys(st.snYer).length;
        return `<div class="sablon-sahne-ust"><b>Sınıflandırma · Evren mi, örneklem mi?</b><span>${esc(b.etiket)}</span></div>
          <div class="havuz" data-tb="sn-havuz">${b.snOgeler.map(([ad], i) => st.snYer[i] == null ? `<button type="button" class="cip${st.snSec === i ? ' sec' : ''}" data-tb="sn-cip" data-i="${i}">${esc(ad)}</button>` : '').join('')}</div>
          <div class="kutular">${['Evren', 'Örneklem'].map((kt, ki) => `<div class="kutu" role="button" tabindex="0" data-tb="sn-kutu" data-k="${ki}"><h4>${kt}</h4>${b.snOgeler.map(([ad, d], i) => st.snYer[i] === ki ? `<button type="button" class="cip${st.snKontrol ? (d === ki ? ' d' : ' y') : ''}" data-tb="sn-cip" data-i="${i}">${esc(ad)}</button>` : '').join('')}</div>`).join('')}</div>
          ${st.snKontrol ? `<div class="gb ${yerlesen === 4 && dogru === 4 ? 'd' : 'y'}">${ic('bilgi')}${yerlesen < 4 ? 'Önce tüm ifadeleri yerleştir.' : dogru === 4 ? 'Evren ve örneklem ayrımı tamamen doğru!' : `${dogru}/4 doğru sınıflandırma.`}</div>` : ''}
          <div class="gorev-alt"><button type="button" class="btn ghost" data-tb="sn-kontrol">Kontrol et</button><button type="button" class="btn ghost" data-tb="sn-sifirla">Sıfırla</button></div>`;
      }
      if (aktifSablon === 'sirala') {
        const dogru = st.srSira.filter((oi, pos) => oi === pos).length;
        return `<div class="sablon-sahne-ust"><b>Sıralama · Araştırma aşamalarını sıraya koy</b><span>${esc(b.etiket)}</span></div>
          <ol class="sr">${st.srSira.map((oi, pos) => `<li class="${st.srKontrol ? (oi === pos ? 'd' : 'y') : ''}"><span class="no">${pos + 1}</span><span></span><span class="sr-t"><b>${esc(b.srAdimlar[oi])}</b></span><span class="sr-ok"><button type="button" data-tb="sr-tasi" data-pos="${pos}" data-yon="-1"${pos ? '' : ' disabled'}>${ic('yukari')}</button><button type="button" data-tb="sr-tasi" data-pos="${pos}" data-yon="1"${pos < 3 ? '' : ' disabled'}>${ic('asagi')}</button></span></li>`).join('')}</ol>
          ${st.srKontrol ? `<div class="gb ${dogru === 4 ? 'd' : 'y'}">${ic('bilgi')}${dogru === 4 ? 'Araştırma süreci doğru sıralandı.' : `${dogru}/4 adım doğru sırada.`}</div>` : ''}
          <div class="gorev-alt"><button type="button" class="btn ghost" data-tb="sr-kontrol">Kontrol et</button></div>`;
      }
      if (aktifSablon === 'gorsel_veri') {
        const max = Math.max(...b.gvVeri.map(v => v[1]), 1);
        return `<div class="sablon-sahne-ust"><b>Görsel veri yorumlama · Grafikten hangi sonuca ulaşılabilir?</b><span>${esc(b.etiket)}</span></div>
          <div class="slayt-vurgu-kutu turuncu">
            <b class="slayt-vurgu-ad">${esc(b.gvBaslik)}</b>
            <div class="slayt-barlar">${b.gvVeri.map(([et, dg]) => `<div class="slayt-bar-satir"><span>${esc(et)}</span><div class="slayt-bar-yol"><i style="width:${Math.max(18, (dg / max) * 92).toFixed(1)}%"></i></div><b>${dg}</b></div>`).join('')}</div>
          </div>
          <div class="secenekler">${b.gvSecenekler.map(([m, d], i) => `<button type="button" class="secenek${st.gvSec === i ? (st.gvKontrol ? (d ? ' d' : ' y') : ' sec') : ''}" data-tb="gv-sec" data-i="${i}"><i></i><span>${esc(m)}</span></button>`).join('')}</div>
          ${st.gvKontrol && st.gvSec != null ? `<div class="gb ${b.gvSecenekler[st.gvSec][1] ? 'd' : 'y'}">${ic('bilgi')}${esc(b.gvSecenekler[st.gvSec][2])}</div>` : ''}
          <div class="gorev-alt"><button type="button" class="btn ghost" data-tb="gv-kontrol"${st.gvSec == null ? ' disabled' : ''}>Kontrol et</button></div>`;
      }
      if (aktifSablon === 'bosluk') {
        const d1 = st.bd1.trim().toLocaleLowerCase('tr') === 'bağımsız';
        const d2 = st.bd2.trim().toLocaleLowerCase('tr') === 'bağımlı';
        return `<div class="sablon-sahne-ust"><b>Boşluk doldurma · Kavramları cümleye yerleştir</b><span>${esc(b.etiket)}</span></div>
          <div class="bd-cumle">Araştırmacının gruplar arasında bilerek değiştirdiği unsur <span class="bd-bosluk${st.bd1 ? (st.bdKontrol ? (d1 ? ' dogru' : ' yanlis') : '') : ' bos'}">${esc(st.bd1 || '1. boşluk')}</span> değişkendir; bu değişime bağlı olarak ölçtüğü sonuç ise <span class="bd-bosluk${st.bd2 ? (st.bdKontrol ? (d2 ? ' dogru' : ' yanlis') : '') : ' bos'}">${esc(st.bd2 || '2. boşluk')}</span> değişkendir.</div>
          <div class="yon-hat-izgara">
            <div class="yon-alan"><label>1. boşluk</label><div class="yon-girdi-satir"><input class="girdi" data-tb-inp="bd1" value="${esc(st.bd1)}" placeholder="Kavramı yaz (ör. bağımsız)"></div></div>
            <div class="yon-alan"><label>2. boşluk</label><div class="yon-girdi-satir"><input class="girdi" data-tb-inp="bd2" value="${esc(st.bd2)}" placeholder="Kavramı yaz (ör. bağımlı)"></div></div>
          </div>
          <div class="mg-ses-satir">
            <button type="button" class="mg-ses-dugme" data-tb="bd-cip" data-kelime="bağımsız">bağımsız</button>
            <button type="button" class="mg-ses-dugme" data-tb="bd-cip" data-kelime="bağımlı">bağımlı</button>
            <button type="button" class="mg-ses-dugme" data-tb="bd-cip" data-kelime="kontrol">kontrol</button>
          </div>
          ${st.bdKontrol ? `<div class="gb ${d1 && d2 ? 'd' : 'y'}">${ic('bilgi')}${d1 && d2 ? 'İki boşluk da doğru tamamlandı!' : 'İpucu: Değiştirilen unsur bağımsız, ölçülen sonuç bağımlı değişkendir.'}</div>` : ''}
          <div class="gorev-alt"><button type="button" class="btn ghost" data-tb="bd-kontrol">Kontrol et</button></div>`;
      }
      return `<div class="sablon-sahne-ust"><b>Açık uçlu uygulama · Hipotez oluşturma</b><span>${esc(b.etiket)}</span></div>
        <p class="gorev-soru">${esc(b.auSoru)}</p>
        <div class="acik-duzen">
          <div><textarea data-tb-inp="auMetin" placeholder="Hipotezini yaz...">${esc(st.auMetin)}</textarea><span class="sayac">${(st.auMetin.trim().match(/\S+/g) || []).length} kelime</span></div>
          <aside class="ipucu"><h4>Kontrol listesi</h4><ul><li>Bağımsız değişken yer alıyor mu?</li><li>Bağımlı değişken ölçülebilir mi?</li><li>Beklenen yön veya fark belirtilmiş mi?</li></ul></aside>
        </div>
        <div class="gorev-alt"><button type="button" class="btn ghost" data-tb="au-ornek">${st.auOrnek ? 'Örnek yanıtı gizle' : 'Örnek kontrol yanıtını gör'}</button></div>
        ${st.auOrnek ? `<div class="gb d">${ic('bilgi')}<div><b>Örnek hipotez:</b> ${esc(b.auOrnek)}</div></div>` : ''}`;
    }

    function draw() {
      host.innerHTML = `<div class="slayt-sarici">
        <div class="juri-slayt-seciciler" role="group" aria-label="Şablon bağlamını seç">
          ${[['basketbol', 'Deney: Basketbol (Paslaşma)'], ['kahve', 'Deney: V60 Kahve'], ['standart', 'Kontrol: Standart']].map(([id, ad]) => `<button type="button" class="juri-slayt-tab${baglam === id ? ' on' : ''}" data-tb="baglam" data-id="${id}">${ad}</button>`).join('')}
        </div>
        <div class="sablon-sekmeler" role="tablist" aria-label="Mikro-görev etkileşim şablonları">
          ${SABLONLAR.map(s => `<button type="button" class="sablon-tab${aktifSablon === s.id ? ' on' : ''}" data-tb="sablon" data-id="${s.id}" role="tab" aria-selected="${aktifSablon === s.id}"><b>${esc(s.ad)}</b><small>${esc(s.kazanim)}</small></button>`).join('')}
        </div>
        <div class="sablon-sahne">${sablonIcerik()}</div>
      </div>`;
    }

    const onClick = ev => {
      const el = ev.target.closest('[data-tb]');
      if (!el || el.disabled) return;
      const a = el.dataset.tb;
      if (a === 'sablon') { aktifSablon = el.dataset.id; draw(); }
      else if (a === 'baglam') { baglam = el.dataset.id; draw(); }
      else if (a === 'es-cip') { const i = +el.dataset.i; st.esSec = st.esSec === i ? null : i; draw(); }
      else if (a === 'es-slot') { if (st.esSec == null) delete st.esYer[+el.dataset.r]; else { Object.keys(st.esYer).forEach(k => { if (st.esYer[k] === st.esSec) delete st.esYer[k]; }); st.esYer[+el.dataset.r] = st.esSec; st.esSec = null; } st.esKontrol = false; draw(); }
      else if (a === 'es-havuz') { if (st.esSec != null) { Object.keys(st.esYer).forEach(k => { if (st.esYer[k] === st.esSec) delete st.esYer[k]; }); st.esSec = null; draw(); } }
      else if (a === 'es-kontrol') { st.esKontrol = true; draw(); }
      else if (a === 'es-sifirla') { st.esSec = null; st.esYer = {}; st.esKontrol = false; draw(); }
      else if (a === 'sn-cip') { const i = +el.dataset.i; st.snSec = st.snSec === i ? null : i; draw(); }
      else if (a === 'sn-kutu') { if (st.snSec == null) return; st.snYer[st.snSec] = +el.dataset.k; st.snSec = null; st.snKontrol = false; draw(); }
      else if (a === 'sn-havuz') { if (st.snSec == null) return; delete st.snYer[st.snSec]; st.snSec = null; st.snKontrol = false; draw(); }
      else if (a === 'sn-kontrol') { st.snKontrol = true; draw(); }
      else if (a === 'sn-sifirla') { st.snSec = null; st.snYer = {}; st.snKontrol = false; draw(); }
      else if (a === 'sr-tasi') { const p = +el.dataset.pos, y = p + +el.dataset.yon; if (y >= 0 && y < 4) { [st.srSira[p], st.srSira[y]] = [st.srSira[y], st.srSira[p]]; st.srKontrol = false; draw(); } }
      else if (a === 'sr-kontrol') { st.srKontrol = true; draw(); }
      else if (a === 'gv-sec') { st.gvSec = +el.dataset.i; st.gvKontrol = false; draw(); }
      else if (a === 'gv-kontrol') { st.gvKontrol = true; draw(); }
      else if (a === 'bd-cip') { if (!st.bd1) st.bd1 = el.dataset.kelime; else if (!st.bd2) st.bd2 = el.dataset.kelime; else st.bd1 = el.dataset.kelime; st.bdKontrol = false; draw(); }
      else if (a === 'bd-kontrol') { st.bdKontrol = true; draw(); }
      else if (a === 'au-ornek') { st.auOrnek = !st.auOrnek; draw(); }
    };
    const onInput = ev => {
      const t = ev.target;
      if (t.dataset && t.dataset.tbInp) {
        st[t.dataset.tbInp] = t.value;
        if (t.dataset.tbInp === 'auMetin') {
          const s = host.querySelector('.sayac');
          if (s) s.textContent = (t.value.trim().match(/\S+/g) || []).length + ' kelime';
        }
      }
    };

    host.addEventListener('click', onClick);
    host.addEventListener('input', onInput);
    draw();
    return {
      destroy() { host.removeEventListener('click', onClick); host.removeEventListener('input', onInput); },
    };
  }

  return { SENARYOLAR, SABLONLAR, TABLO_KARS, JURI_GOREV_BAGLAMLAR, getDeneyGorev, baglamdanSenaryo, createTaskPlayer, createTemplateShowcase };
})();
