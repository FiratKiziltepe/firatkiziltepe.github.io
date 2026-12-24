// Jüri sayfası: dört konunun kontrol ve deney örnek bölümlerini yan yana koyar; tek dosya, internetsiz açılır.
// Çalıştırma (kökten): npx tsx docs/sunum/juri-ornekler/uret.ts
// Kontrol metinleri tohumdan, deney metinleri hattın çıktısından (hat-*.json) gelir; ölçüler burada hesaplanır.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { bigramOverlap } from '../../../shared/src/domain/checks'
import { THINK_MARK, syllables, type NarrationConcept } from '../../../shared/src/domain/narration'
import { TOPIC_NARRATIONS, depthExample } from '../../../shared/src/seed/topics/narrations'

const here = (f: string) => new URL(f, import.meta.url)
const json = <T>(f: string) => JSON.parse(readFileSync(here(f), 'utf8')) as T
interface Run { bolumler: { satirlar: string[] }[]; itirazlar: { itiraz: string; neden: string; duzeltme: string }[] }
const run = (t: string) => json<Run>(`hat-${t}.json`)
const SYLLABLES_PER_SECOND = 5.8 // 4.1 kontrol sesinden ölçüldü

interface Side { soru: string; ilk: string; neden: string }
interface Version extends Side { ilgi: string; /** `videolar/` altındaki dosya adı. */ video?: string; metin: string[][]; itiraz: { itiraz: string; duzeltme: string }[]; not?: string }
/** Tam konu videosunun bölümü (`video/uret.py` çıktısı): `common` iki grupta birebir aynı olan sahnedir. */
interface Part { title: string; common: boolean; start: number }
interface Topic { id: string; kod: string; baslik: string; /** Video yalnızca örnek bölümü değil, konunun tamamı. */ tamVideo?: true; kontrol: Side & { video?: string }; deney: Version[] }

/** Model bazen düz tırnak yazıyor; sayfada hepsi aynı görünsün. */
const quotes = (s: string) => s.replace(/"([^"]*)"/g, '“$1”')
const picks = (t: string, idx: number[]) => run(t).itirazlar.filter((_, i) => idx.includes(i)).map(({ itiraz, duzeltme }) => ({ itiraz: quotes(itiraz), duzeltme: quotes(duzeltme) }))
const lines = (t: string) => run(t).bolumler.map((b) => b.satirlar)
const coffee = json<{ satirlar: string[] }>('../../prompt-testleri/ornek-bolumu-4.1/sonuc/hat-kahve-2.json').satirlar
const seriesReview = json<Run>('../../prompt-testleri/ornek-bolumu-4.1/sonuc/itiraz-opus.json').itirazlar

const topics: Topic[] = [
  {
    id: 'M1-1', kod: '1.1', baslik: 'Araştırma problemi',
    kontrol: { soru: 'Öğleden sonraki ilk derste sınıf neden toparlanamıyor?', ilk: 'Yemekten sonra uyku basıyor.', neden: 'Herkesin hemen yanıtladığı soru, araştırılamayacak kadar geniş.', video: '1.1-kontrol' },
    deney: [{
      ilgi: 'Kedi ve köpekler', video: '1.1-kopek', soru: 'Köpek suç işlediğini biliyor mu?', ilk: 'Biliyor tabii, yüzünden belli.', neden: 'Çöpü kedi devirmiş. Köpek belki azara tepki verdi.',
      metin: lines('1.1'), itiraz: picks('1.1', [0, 6]),
    }],
  },
  {
    id: 'M1-2', kod: '1.2', baslik: 'Alanyazın taraması',
    kontrol: { soru: 'Sınavdan önceki nefes egzersizi kaygıyı azaltıyor mu?', ilk: 'Üç sonuç çıktı, demek ki bunu kimse araştırmamış.', neden: 'Araştırmacılar aynı şeye “solunum” ya da “gevşeme” diyor.' },
    deney: [{
      ilgi: 'Pop müzik', soru: 'Nakaratı çok yinelenen şarkı, dile daha mı kolay takılıyor?', ilk: 'Üç sonuç geldi, demek kimse araştırmamış.', neden: 'Dile takılmanın başka adları var: kulak kurdu, earworm.',
      metin: lines('1.2'), itiraz: picks('1.2', [0, 5]),
    }],
  },
  {
    id: 'M1-3', kod: '1.3', baslik: 'Değişkenler ve hipotez', tamVideo: true,
    kontrol: { soru: 'Her derse kısa bir tekrarla girmek kalıcı öğrenmeyi artırır mı?', ilk: 'Sınavın puanı yüksek, demek ki öğrenmişler.', neden: 'Sınav konunun ertesi günüydü; akılda kalan da doğru sayıldı.', video: '1.3-kontrol' },
    deney: [{
      ilgi: 'Diziler', video: '1.3-dizi', soru: 'Heyecanlı yerde kesilen bölüm “bir bölüm daha” dedirtir mi?', ilk: 'Aynı akşam üç bölüm izlenmiş, demek ki dedirtiyor.', neden: 'Otomatik oynatma sonraki bölümü kendiliğinden başlatmış olabilir.',
      metin: lines('1.3'), itiraz: picks('1.3', [1, 5]),
    }],
  },
  {
    id: 'M4-1', kod: '4.1', baslik: 'Evren ve örneklem',
    kontrol: { soru: 'Veliler okuldan gerçekten memnun mu?', ilk: 'Dört yüz veli yanıtlamış, onda dokuzu memnun.', neden: 'Bağlantı yalnızca sınıf gruplarına atılmış; küsen veli gruptan çoktan çıkmış.' },
    deney: [
      {
        ilgi: 'Kahve kültürü', soru: 'Köpüğü tutmayan bir tek ben miyim?', ilk: 'Dört yüz fotoğrafın neredeyse hepsi bol köpüklü.', neden: 'En köpüklü fincan paylaşılır, sönüğü içilir.',
        metin: [coffee],
        // Kahve üretiminin itirazları çalıştırma kaydından (run-1d670737) alındı.
        itiraz: [
          { itiraz: 'Defne’nin araştırmacı arkadaşı Selin, kahvecinin müşteri adlarına ve telefonlarına ulaşamaz.', duzeltme: 'Selin, kahvecide telefon siparişlerini alan ve sipariş defterini tutan çalışan olur.' },
          { itiraz: 'Kuru kahvecide her alıcının adı ve numarası satış defterine yazılmaz.', duzeltme: 'Satış defteri yerine telefonla verilen siparişlerin yazıldığı sipariş defteri kullanılır.' },
        ],
      },
      {
        ilgi: 'Diziler', soru: 'Diziyi yarıda bırakanlara kim sordu?', ilk: 'Dört bin kişi oy vermiş, onda dokuzu beğenmiş.', neden: 'Oy kartı son bölümden sonra çıkıyor; yarıda bırakan onu hiç görmüyor.',
        metin: [depthExample('M1-3', 'spor').split('\n')], itiraz: seriesReview.filter((_, i) => i === 0 || i === 7).map(({ itiraz, duzeltme }) => ({ itiraz, duzeltme })),
        not: 'Bu metne yapay zekâdan sonra elle son düzeltme yapıldı.',
      },
    ],
  },
]

// ---- Metin: kavramlar işaretlenir ----

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const pattern = (term: string) => (term === term.toLocaleUpperCase('tr-TR')
  ? `${term}(?![\\p{L}])`
  : term.replace(/s?[ıiuü]$/u, '').replace(/[iİ]/g, '[iİ]').replace(/ı/g, '[ıI]') + '[\\p{L}]*')
function marker(concepts: NarrationConcept[]) {
  const order = concepts.map((c, i) => ({ i, p: pattern(c.term), upper: c.term === c.term.toLocaleUpperCase('tr-TR'), n: c.term.length })).sort((a, b) => b.n - a.n)
  return (raw: string) => {
    const line = quotes(raw)
    // Uzun terimler önce: bulunan yer, içindeki kısa terim için yeniden işaretlenmez.
    let parts: { t: string; c?: number }[] = [{ t: line }]
    for (const o of order) {
      const re = new RegExp(`(?<![\\p{L}])(${o.p})`, o.upper ? 'gu' : 'giu')
      parts = parts.flatMap((x) => (x.c !== undefined ? [x] : x.t.split(re).map((t, k) => (k % 2 ? { t, c: o.i } : { t })).filter((y) => y.t)))
    }
    return parts.map((x) => (x.c === undefined ? esc(x.t) : `<mark data-c="${x.c}">${esc(x.t)}</mark>`)).join('')
  }
}

/** Videoların ortak süresi (sn); kare sayıları farklıysa durur: süre eşitliği iki grubun karşılaştırma koşuludur. */
function videoSeconds(control?: string, own?: string): number | undefined {
  if (!control || !own) return undefined
  const [a, b] = [control, own].map((f) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames,duration', '-of', 'csv=p=0', here(`videolar/${f}.mp4`)], { encoding: 'utf8' }).trim())
  if (a !== b) throw new Error(`Video süreleri farklı: ${a} / ${b}`)
  return Math.round(Number(a.split(',')[0]) * 10) / 10
}

const parts = (kod: string) => JSON.parse(readFileSync(here(`videolar/${kod}.json`), 'utf8')) as Part[]

const data = topics.map((t) => {
  const spec = TOPIC_NARRATIONS[t.id]!.blocks
  const concepts = spec.flatMap((b) => b.concepts).filter((c, i, all) => all.findIndex((x) => x.term === c.term) === i)
  const mark = marker(concepts)
  const html = (blocks: string[][]) => blocks.map((b) => b.map((l) => (l === THINK_MARK ? null : mark(l))))
  const seconds = (blocks: string[][]) => blocks.map((b) => Math.round(syllables(b) / SYLLABLES_PER_SECOND))
  const said = (blocks: string[][]) => blocks.flat().filter((l) => l !== THINK_MARK).join(' ')
  const control = spec.map((b) => b.control)
  for (const f of [t.kontrol.video, ...t.deney.map((v) => v.video)]) if (f && !existsSync(here(`videolar/${f}.mp4`))) throw new Error(`Video yok: ${f}`)
  for (const v of t.deney) for (const [i, c] of concepts.entries()) {
    for (const [side, blocks] of [['kontrol', control], ['deney', v.metin]] as const) {
      if (!html(blocks).flat().some((l) => l?.includes(`data-c="${i}"`))) throw new Error(`${t.kod} ${side}: kavram bulunamadı: ${c.term}`)
    }
  }
  return {
    kod: t.kod, baslik: t.baslik, bolumler: t.tamVideo && parts(t.kod), kavramlar: concepts.map((c) => c.term), adimlar: spec.map((b) => b.steps),
    kontrol: { ...t.kontrol, metin: html(control), sure: seconds(control) },
    deney: t.deney.map((v) => ({ ...v, videoSn: videoSeconds(t.kontrol.video, v.video), metin: html(v.metin), sure: seconds(v.metin), ortusme: Math.round(bigramOverlap(said(v.metin), said(control)) * 100) })),
  }
})

const font = (f: string) => readFileSync(here(`../../../video/motor/assets/${f}`)).toString('base64')
const html = readFileSync(here('sablon.html'), 'utf8')
  .replace(/\{\{font:([\w-]+\.woff2)\}\}/g, (_, f: string) => font(f))
  .replace('{{veri}}', () => JSON.stringify(data).replace(/</g, '\\u003c'))
writeFileSync(here('index.html'), html)
console.log('index.html', Math.round(html.length / 1024), 'KB')
for (const d of data) for (const v of d.deney) console.log(d.kod, v.ilgi, 'süre', d.kontrol.sure.join('+'), '/', v.sure.join('+'), 'sn · örtüşme %' + v.ortusme)
