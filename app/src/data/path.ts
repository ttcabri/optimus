// Путь пары: главы по 5 моментов от простого к смелому. Собрали 3 из 5, открылась следующая глава.
// need: сколько собрать, чтобы открыть следующую главу; minDays: сколько дней вместе нужно для этой главы.
export type Chapter = { title: string; sub: string; ids: string[]; need?: number; minDays?: number };
export const NEED = 3;
export const PATH: Chapter[] = [
  { title: 'Первые шаги', sub: 'Простые свидания, чтобы начать', ids: ['coffee', 'kino', 'picnic', 't-firsts', 'dt-ferris'] },
  { title: 'Ближе друг к другу', sub: 'Вечера, после которых знаешь друг друга лучше', ids: ['t-36', 'candles', 'hm-pillow', 'c-breakfast', 'dt-stargaze'] },
  { title: 'Вкусы мира', sub: 'Еда, которую вы ещё не пробовали', ids: ['f-italy', 'f-japan', 'hm-cook-new', 'dt-tasting', 'f-street'] },
  { title: 'В движении', sub: 'Немного спорта и азарта', ids: ['ice', 'bowling', 'a-ropes', 'a-trampoline', 'a-karting'] },
  { title: 'Своими руками', sub: 'Создать что-то вместе', ids: ['s-pottery', 's-paint', 's-photo', 'hm-karaoke', 's-bake'] },
  { title: 'Город вдвоём', sub: 'Культура, крыши и музыка', ids: ['dt-rooftop', 'dt-theatre', 'dt-gallery', 'dt-jazz', 'co-market'] },
  { title: 'На природе', sub: 'Выбраться из города', ids: ['a-night-hike', 'a-camp', 'a-waterfall', 'se-berries', 'a-kayak'] },
  { title: 'Забота', sub: 'Маленькие вещи, которые много значат', ids: ['c-note', 'c-spa', 'c-letter', 'c-cook-fav', 'c-memory-box'] },
  { title: 'Важные разговоры', sub: 'О мечтах, деньгах и семье', ids: ['t-dreams', 't-money', 't-family', 't-values', 't-bucket'] },
  { title: 'Вылазки', sub: 'Уехать вдвоём', ids: ['tr-weekend', 'tr-cabin', 'tr-thermal', 'tr-lighthouse', 'tr-unusual-stay'] },
  { title: 'Смелость', sub: 'Немного страшно, очень весело', ids: ['escape', 'a-zipline', 'a-climb', 'a-haunted', 'a-sup'] },
  { title: 'Большие шаги', sub: 'То, что запомнится надолго', ids: ['tr-flight-random', 'a-balloon', 's-run-5k', 's-tango', 'dt-dinner-dark'] },
  { title: 'Свои люди', sub: 'Друзья и семьи друг друга', minDays: 60, ids: ['m-meet-friends', 'p-double-date', 'm-meet-parents', 't-parents-q', 'm-holidays-family'] },
  { title: 'Первое большое путешествие', sub: 'Дорога проверяет и сближает', minDays: 90, ids: ['m-first-trip', 'tr-capital-neighbor', 'co-island', 'a-sunrise-peak', 'tr-bike-trip'] },
  { title: 'Наш дом', sub: 'Общие ключи, общие вещи, общий быт', minDays: 180, ids: ['m-keys', 'm-move-in', 'hm-rearrange', 'm-shared-account', 'm-pet'] },
  { title: 'Будущее', sub: 'Говорим о том, что впереди', minDays: 270, ids: ['t-future-house', 't-proposal-talk', 'd-dream-board', 'd-savings-goal', 'm-big-purchase'] },
  { title: 'Мечта вдвоём', sub: 'Исполните одну большую мечту из «Мечт мира»', minDays: 300, need: 1, ids: ['w-eiffel', 'w-aurora', 'w-sakura', 'w-santorini', 'w-lapland'] },
  { title: 'Предложение', sub: 'Когда вы оба готовы', minDays: 365, need: 1, ids: ['w-proposal', 'm-engaged', 'w-vows', 't-letters-read', 'm-anniversary-repeat'] },
  { title: 'Свадьба', sub: 'Финал этой истории и начало новой', minDays: 365, need: 1, ids: ['m-wedding', 'w-honeymoon', 'd-wedding-abroad', 'w-vegas-chapel', 'm-house'] },
];

export function pathState(achDone: Record<string, string>, days = 0) {
  let unlocked = 1; let waitDays = 0;
  for (let i = 0; i < PATH.length - 1; i++) {
    const done = PATH[i].ids.filter(id => achDone[id]).length >= (PATH[i].need ?? NEED);
    if (!done) break;
    const next = PATH[i + 1];
    if ((next.minDays ?? 0) > days) { waitDays = (next.minDays ?? 0) - days; break; }
    unlocked = i + 2;
  }
  const current = Math.min(unlocked, PATH.length) - 1;
  const ch = PATH[current];
  return { unlocked, current, chapter: ch, need: ch.need ?? NEED, waitDays, got: ch.ids.filter(id => achDone[id]).length };
}
export const PATH_IDS = new Set(PATH.flatMap(c => c.ids));
