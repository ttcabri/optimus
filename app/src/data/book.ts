// «Книга нашей истории»: все моменты разложены по главам. Каждый момент — страница альбома.
// Глава открывает следующую, когда собрано NEED страниц. 100% — золотая глава.
import { ACHIEVEMENTS, type Achievement, type CatId } from './achievements';

export type BookChapter = { id: string; title: string; sub: string; ids: string[]; special?: 'dreams' | 'adult' | 'distance'; minDays?: number };

// Явные переносы: момент уходит не в главу своей категории, а в эту.
const OVERRIDE: Record<string, string> = {};
const put = (ch: string, ids: string) => ids.split(' ').forEach(id => (OVERRIDE[id] = ch));
put('closer', 't-36 t-lovemap t-deep-walk t-gratitude-talk candles dt-stargaze dt-dress-up dt-roles dt-surprise-plan dt-mystery-box dt-poetry surprise yes-day dt-yes-day2');
put('start', 't-firsts t-fun t-childhood t-truth-dare t-love-langs c-note c-goodmorning c-favorite boardgame hm-game-night');
put('city', 'dt-rooftop dt-theatre dt-jazz dt-planetarium dt-vr dt-drive-in dt-sunset-boat dt-tasting dt-dinner-dark dt-cooking-battle dt-alphabet dt-sport-match dt-spa-day dt-midnight dt-thrift-outfit loud escape bowling ice museum amsterdam dt-library co-capital-museum co-market co-festival co-tradition co-dish co-local-words co-volunteer');
put('deep', 't-trust t-conflict t-money t-growth t-dreams t-regret t-values t-fear t-politics t-intimacy t-bucket c-peace c-protect c-sick c-future-letter c-memory-box c-photobook c-video c-gift-handmade c-cook-fav c-wish-fulfil m-first-fight');
put('people', 'm-meet-parents m-meet-friends m-holidays-family t-parents-q t-family family-call');
put('habits', 'c-365 c-gratitude-jar c-ritual-morning c-ritual-evening t-check-in');
put('future', 't-future-house t-proposal-talk t-year-review t-letters-read d-dream-board d-savings-goal');
put('forever', 'm-engaged m-wedding w-proposal w-vows w-honeymoon d-wedding-abroad w-vegas-chapel m-baby');

// Повторы старых моментов и функции, которых пока нет: в книгу не попадают (в каталоге остаются).
const HIDE = new Set('hm-pillow hm-jigsaw hm-cozy-sunday hm-cook-new dt-mystery-box'.split(' '));

const BY_CAT: Partial<Record<CatId, string>> = {
  dates: 'start', home: 'home', food: 'food', care: 'closer', adventure: 'adventure', skills: 'skills',
  trips: 'travel', country: 'travel', season: 'seasons', holidays: 'seasons', people: 'people',
  challenge: 'habits', talks: 'closer', milestones: 'future', dreams: 'dreams', distance: 'distance', adult: 'adult',
};

const DEFS: Omit<BookChapter, 'ids'>[] = [
  { id: 'start', title: 'Знакомство', sub: 'Первые свидания и лёгкие разговоры' },
  { id: 'home', title: 'Уют вдвоём', sub: 'Вечера дома, которые запоминаются' },
  { id: 'food', title: 'Вкусы мира', sub: 'Кухни разных стран, дома или в поездке' },
  { id: 'closer', title: 'Ближе', sub: 'Забота, нежность и вопросы глубже' },
  { id: 'adventure', title: 'Приключения', sub: 'Немного страшно и очень весело' },
  { id: 'skills', title: 'Учимся вместе', sub: 'Новые умения на двоих' },
  { id: 'city', title: 'Город и культура', sub: 'Театры, крыши, музыка и вкусы города' },
  { id: 'seasons', title: 'Времена года', sub: 'Праздники и сезоны, которые стоит прожить вместе' },
  { id: 'travel', title: 'Путешествия', sub: 'Уехать вдвоём и узнать свою страну' },
  { id: 'people', title: 'Свои люди', sub: 'Друзья и семьи друг друга', minDays: 60 },
  { id: 'habits', title: 'Привычки пары', sub: 'Ритуалы и вызовы, которые делают вас командой', minDays: 60 },
  { id: 'deep', title: 'Глубина', sub: 'Доверие, страхи, деньги и мечты', minDays: 90 },
  { id: 'future', title: 'Наше будущее', sub: 'Общий дом, планы и большие шаги', minDays: 180 },
  { id: 'forever', title: 'Навсегда', sub: 'Предложение, клятвы и свадьба', minDays: 365 },
  { id: 'dreams', title: 'Мечты мира', sub: 'Легендарные моменты, о которых мечтает каждый', special: 'dreams' },
  { id: 'distance', title: 'На расстоянии', sub: 'Когда вы в разных городах', special: 'distance' },
  { id: 'adult', title: 'Тайная глава', sub: 'Только для вас двоих', special: 'adult' },
];

export const BOOK: BookChapter[] = (() => {
  const map = new Map<string, string[]>(DEFS.map(d => [d.id, []]));
  for (const a of ACHIEVEMENTS) {
    if (a.cat === 'secret' || a.auto || HIDE.has(a.id)) continue;
    const ch = OVERRIDE[a.id] ?? BY_CAT[a.cat] ?? 'start';
    map.get(ch)!.push(a.id);
  }
  return DEFS.map(d => ({ ...d, ids: map.get(d.id)! }));
})();
export const MAIN = BOOK.filter(c => !c.special);
export const CHAPTER_OF: Record<string, string> = Object.fromEntries(BOOK.flatMap(c => c.ids.map(id => [id, c.id])));

// Сколько страниц нужно, чтобы открыть следующую главу.
export const needFor = (c: BookChapter) => Math.min(6, Math.max(3, Math.ceil(c.ids.length * 0.2)));

export type ChapterState = { c: BookChapter; got: number; open: boolean; gold: boolean; waitDays: number };
export function bookState(achDone: Record<string, string>, days: number, adultOn: boolean): { chapters: ChapterState[]; current: ChapterState } {
  const out: ChapterState[] = [];
  let prevOk = true;
  for (const c of MAIN) {
    const got = c.ids.filter(id => achDone[id]).length;
    const daysOk = (c.minDays ?? 0) <= days;
    const open: boolean = prevOk && daysOk;
    out.push({ c, got, open, gold: got === c.ids.length && c.ids.length > 0, waitDays: prevOk && !daysOk ? (c.minDays ?? 0) - days : 0 });
    prevOk = open && got >= needFor(c);
  }
  const current = [...out].reverse().find(x => x.open) ?? out[0];
  for (const c of BOOK.filter(x => x.special && (x.special !== 'adult' || adultOn))) {
    const got = c.ids.filter(id => achDone[id]).length;
    out.push({ c, got, open: true, gold: got === c.ids.length, waitDays: 0 });
  }
  return { chapters: out, current };
}

// Подсказки недели (как желания в Sims): из открытых глав, ещё не собранные, можно смахнуть.
export function weeklyIdeas(all: Achievement[], achDone: Record<string, string>, openIds: Set<string>, skipped: string[], seed: number, n = 3) {
  const pool = all.filter(a => openIds.has(a.id) && !achDone[a.id] && !skipped.includes(a.id) && a.tier !== 'mythic');
  const h = (id: string) => { let x = seed; for (const ch of id) x = (x * 31 + ch.charCodeAt(0)) | 0; return x >>> 0; };
  return pool.sort((p, q) => h(p.id) - h(q.id)).slice(0, n);
}
