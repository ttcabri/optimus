// Ачивки: открываются сами, когда выполнено условие. Запустить их нельзя, у каждой есть прогресс.
import type { State } from '../logic';
import { ACH_BY_ID, TIERS, type Tier } from './achievements';

export type Award = { id: string; name: string; desc: string; icon: string; tier: Tier; goal: number; adult?: boolean; value: (s: State) => number };

const DAY = 86400000;
const doneDates = (s: State) => s.dates.filter(d => d.status === 'done');
const doneIn = (s: State, pred: (id: string) => boolean) => new Set(doneDates(s).flatMap(d => d.achIds?.length ? d.achIds : [d.achId]).filter(pred)).size;
const logOf = (s: State, kind: string) => (s.log ?? []).filter(l => l.kind === kind);
const weekKey = (iso: string) => Math.floor((new Date(iso).getTime() + 3 * DAY) / (7 * DAY));
// Сколько недель подряд (до текущей или прошлой) было хоть одно событие.
function weekStreak(times: string[]) {
  const set = new Set(times.map(weekKey));
  let w = weekKey(new Date().toISOString()); if (!set.has(w)) w--;
  let n = 0; while (set.has(w)) { n++; w--; }
  return n;
}
function dayStreak(days: string[]) {
  const set = new Set(days); const d = new Date(); let n = 0;
  const key = (x: Date) => x.toISOString().slice(0, 10);
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  while (set.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const days = (s: State) => (s.startDate ? Math.max(0, Math.floor((Date.now() - new Date(s.startDate).getTime()) / DAY)) : 0);
const dateTimes = (s: State) => [...doneDates(s).map(d => d.doneAt ?? d.createdAt), ...logOf(s, 'date').map(l => l.at)];
const firsts = (s: State) => doneDates(s).reduce((n, d) => n + Object.values(d.first ?? {}).filter(Boolean).length, 0);
const qotdBoth = (s: State) => Object.entries(s.qotd ?? {}).filter(([, v]) => v.a && v.b).map(([k]) => k);
const cat = (c: string) => (s: State) => doneIn(s, id => ACH_BY_ID[id]?.cat === c);

type Row = [string, string, string, string, Tier, number, Award['value'], boolean?];
const rows: Row[] = [
  // Время вместе
  ['d30', 'Месяц', 'Вы вместе 30 дней.', 'heart', 'common', 30, days],
  ['d100', '100 дней', 'Вы вместе 100 дней.', 'heart', 'rare', 100, days],
  ['d182', 'Полгода', 'Вы вместе полгода.', 'heart', 'rare', 182, days],
  ['d365', 'Год', 'Вы вместе целый год.', 'crown', 'epic', 365, days],
  ['d1000', '1000 дней', 'Тысяча дней вместе.', 'crown', 'legendary', 1000, days],
  ['d1826', 'Пять лет', 'Пять лет вместе.', 'crown', 'mythic', 1826, days],
  // Свидания
  ['dates1', 'Первое свидание', 'Первое свидание в приложении.', 'heart', 'common', 1, s => dateTimes(s).length],
  ['dates10', '10 свиданий', 'Десять свиданий.', 'heart', 'rare', 10, s => dateTimes(s).length],
  ['dates50', '50 свиданий', 'Пятьдесят свиданий.', 'medal', 'epic', 50, s => dateTimes(s).length],
  ['dates100', '100 свиданий', 'Сто свиданий.', 'crown', 'legendary', 100, s => dateTimes(s).length],
  ['iron', 'Железные', '10 недель подряд хотя бы одно свидание.', 'flame', 'epic', 10, s => weekStreak(dateTimes(s))],
  ['iron26', 'Полгода без пропусков', '26 недель подряд со свиданием.', 'flame', 'legendary', 26, s => weekStreak(dateTimes(s))],
  // Задания
  ['tasks10', 'Разогрев', 'Выполните 10 разных заданий.', 'check', 'common', 10, s => Object.keys(s.achDone).filter(id => ACH_BY_ID[id] && ACH_BY_ID[id].cat !== 'secret').length],
  ['tasks50', 'В деле', 'Выполните 50 разных заданий.', 'medal', 'epic', 50, s => Object.keys(s.achDone).filter(id => ACH_BY_ID[id] && ACH_BY_ID[id].cat !== 'secret').length],
  ['tasks100', 'Сотня', 'Выполните 100 разных заданий.', 'crown', 'legendary', 100, s => Object.keys(s.achDone).filter(id => ACH_BY_ID[id] && ACH_BY_ID[id].cat !== 'secret').length],
  ['food10', 'Гурманы', 'Попробуйте 10 кухонь мира.', 'pan', 'epic', 10, cat('food')],
  ['food25', 'Повелители вкуса', 'Попробуйте 25 кухонь мира.', 'crown', 'legendary', 25, cat('food')],
  ['adv10', 'Бесстрашные', '10 разных приключений.', 'bolt', 'legendary', 10, cat('adventure')],
  ['skills10', 'Мастера на все руки', 'Освойте 10 навыков вместе.', 'star', 'legendary', 10, cat('skills')],
  ['talks8', 'Знаем друг друга', 'Пройдите 8 заданий-разговоров.', 'heart', 'epic', 8, cat('talks')],
  ['dreams5', 'Мечтатели', 'Исполните 5 заданий из «Мечты».', 'star', 'legendary', 5, cat('dreams')],
  ['country10', 'Знатоки страны', '10 заданий из «Своя страна».', 'map', 'epic', 10, cat('country')],
  // Впервые
  ['first1', 'Новичок', 'Кто-то из вас впервые сделал что-то в задании.', 'star', 'common', 1, firsts],
  ['first20', 'Первооткрыватели', '20 раз «впервые» на двоих.', 'star', 'epic', 20, firsts],
  ['first100', 'Жизнь заново', '100 раз «впервые» на двоих.', 'crown', 'legendary', 100, firsts],
  // Вопрос дня
  ['qotd7', 'Неделя честности', '7 дней подряд вы оба ответили на вопрос дня.', 'list', 'rare', 7, s => dayStreak(qotdBoth(s))],
  ['qotd30', 'Месяц разговоров', '30 дней подряд вопрос дня.', 'list', 'epic', 30, s => dayStreak(qotdBoth(s))],
  ['qotd100', '100 вопросов', 'Вы оба ответили на 100 вопросов дня.', 'crown', 'legendary', 100, s => qotdBoth(s).length],
  // Ссоры и мир
  ['peace', 'Мир', 'Первое примирение после ссоры.', 'peace', 'rare', 1, s => logOf(s, 'peace').length],
  ['calm30', 'Тишь да гладь', '30 дней без отмеченных ссор.', 'peace', 'epic', 30, s => {
    const last = logOf(s, 'fight').map(l => l.at).sort().pop() ?? s.startDate; return last ? Math.floor((Date.now() - new Date(last).getTime()) / DAY) : 0;
  }],
  // Копилка
  ['jar1', 'Мечта сбылась', 'Соберите первую копилку мечты.', 'euro', 'epic', 1, s => (s.jars ?? []).filter(j => j.done).length],
  // 18+
  ['x-first', 'Начало', 'Первая отметка близости.', 'heart', 'common', 1, s => logOf(s, 'intim').length, true],
  ['x-50', 'Пятьдесят', '50 отметок близости.', 'flame', 'epic', 50, s => logOf(s, 'intim').length, true],
  ['x-100', 'Сотня страсти', '100 отметок близости.', 'crown', 'legendary', 100, s => logOf(s, 'intim').length, true],
  ['x-week', 'Неделя страсти', 'Близость 7 дней подряд.', 'flame', 'rare', 7, s => dayStreak(logOf(s, 'intim').map(l => l.at.slice(0, 10))), true],
  ['x-weeks12', 'Каждую неделю', 'Близость каждую неделю 12 недель подряд.', 'flame', 'epic', 12, s => weekStreak(logOf(s, 'intim').map(l => l.at)), true],
  ['x-year', 'Целый год', 'Близость каждую неделю целый год.', 'crown', 'mythic', 52, s => weekStreak(logOf(s, 'intim').map(l => l.at)), true],
  ['x-pos10', 'Десять поз', 'Выполните 10 заданий-поз.', 'heart', 'epic', 10, s => doneIn(s, id => id.startsWith('x-pos-')), true],
  ['x-risk5', 'Отчаянные', '5 рискованных мест.', 'bolt', 'legendary', 5, s => doneIn(s, id => id.startsWith('x-risk-')), true],
];

export const AWARDS: Award[] = rows.map(([id, name, desc, icon, tier, goal, value, adult]) => ({ id, name, desc, icon, tier, goal, value, adult }));
export const AWARD_BY_ID: Record<string, Award> = Object.fromEntries(AWARDS.map(a => [a.id, a]));
export const awardsDue = (s: State) => AWARDS.filter(a => !s.awards?.[a.id] && (s.adultOn || !a.adult) && a.value(s) >= a.goal);
export const awardReward = (a: Award) => TIERS[a.tier];
