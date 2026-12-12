// Подбор моментов по рассказу о свидании. Основы слов (4 и 5 букв) с весом по редкости слова:
// частые слова вроде «ресторан» или «найдите» почти ничего не значат, редкие («хинкали») значат много.
import { ACHIEVEMENTS, type Achievement } from './data/achievements';

const STOP = new Set('были было была вместе потом очень просто сегодня вчера сходили ходили пошли тоже когда чтобы который которые этот этой после перед долго немного много найдите попробуйте вдвоём вдвоем друг другу друга можно хотя'.split(' '));
const words = (t: string) => (t.toLowerCase().replace(/ё/g, 'е').match(/[a-zа-я]{3,}/g) ?? []).filter(w => !STOP.has(w));
const keys = (t: string) => words(t).flatMap(w => (w.length >= 5 ? [w.slice(0, 5), '#' + w.slice(0, 4)] : [w]));

type Doc = { a: Achievement; name: Set<string>; body: Set<string> };
let docs: Doc[] | null = null;
let idf: Map<string, number> | null = null;
function build() {
  if (docs) return;
  docs = ACHIEVEMENTS.filter(a => a.cat !== 'secret' && !a.auto).map(a => ({ a, name: new Set(keys(a.name)), body: new Set(keys([a.desc, a.search ?? '', ...(a.steps ?? [])].join(' '))) }));
  const df = new Map<string, number>();
  for (const d of docs) for (const k of new Set([...d.name, ...d.body])) df.set(k, (df.get(k) ?? 0) + 1);
  idf = new Map([...df].map(([k, n]) => [k, Math.log(docs!.length / n)]));
}

export function matchMoments(text: string, adultOn: boolean, n = 5): Achievement[] {
  build();
  const q = [...new Set(keys(text))];
  if (!q.length) return [];
  const scored = docs!
    .filter(d => adultOn || d.a.cat !== 'adult')
    .map(d => ({ a: d.a, score: q.reduce((sc, k) => {
      const w = (idf!.get(k) ?? 0) * (k.startsWith('#') ? 0.5 : 1);
      return sc + (d.name.has(k) ? 2.5 * w : 0) + (d.body.has(k) ? w : 0);
    }, 0) }))
    .filter(x => x.score >= 4)
    .sort((x, y) => y.score - x.score);
  const top = scored[0]?.score ?? 0;
  return scored.filter(x => x.score >= top * 0.25).slice(0, n).map(x => x.a);
}
