import { ACH_BY_ID, achExists } from './data/achievements';
import { AWARD_BY_ID, awardsDue } from './data/awards';
import { FIELD_SPARKS, SECTION_SPARKS, SHEET_KEYS, sectionOf } from './data/cheatsheet';
import { nodeOf, THEME_BY_ID, MISSIONS, CHALLENGES, missionFor, type RoadNode } from './data/road';

export type UID = 'a' | 'b';
export type User = { id: UID; name: string; color: string };
export type Step = { text: string; done: boolean; bonus: boolean };
export type Place = { name: string; meta: string; note?: string };
export type DateRec = {
  id: string; achId: string; place?: Place; when: string;
  steps: Step[]; spent: number; budget: number | null;
  rating: Partial<Record<UID, number>>; confirm: Partial<Record<UID, boolean>>;
  status: 'active' | 'done'; createdAt: string; doneAt?: string;
  first?: Partial<Record<UID, boolean>>;  // «для меня впервые», у каждого своё
  note?: string;        // рассказ о свидании, если его отметили задним числом
  achIds?: string[];    // какие моменты засчитаны этим свиданием
  ideaId?: string;      // свидание по идее из рилса
  by?: UID;
};
// Ответ одного партнёра в кружке пути.
export type RoadEntry = { at: string; text?: string; pick?: number; guess?: number; picks?: number[]; guesses?: number[]; items?: string[]; lie?: number; lieGuess?: number; done?: boolean };
export type LogKind = 'date' | 'intim' | 'fight' | 'peace';
export type LogEntry = { id: string; kind: LogKind; at: string; by: UID };
export type Shelf = 'near' | 'trip' | 'try' | 'film';
const SHELF_IDS = ['near', 'trip', 'try', 'film'];
export type Idea = { id: string; url: string; platform: string; title: string; author: string; thumb: string; shelf: Shelf; by: UID; likes: Partial<Record<UID, boolean>>; at: string; dateId?: string };
export type Wish = { id: string; owner: UID | 'shared'; title: string; kind: 'Подарок' | 'Впечатление' | 'Цель'; price: string; url?: string; bookedBy: UID | null; done: boolean };
export type Good = { id: string; title: string; price: number; limit: string };
export type Coupon = { id: string; seller: UID; buyer: UID; title: string; status: 'pending' | 'done'; at: string };
export type HistoryItem = { what: string; amount: number; at: string };

export type State = {
  users: Partial<Record<UID, User>>;
  me: UID;
  code: string;
  startDate: string | null;
  xp: number;
  achDone: Record<string, string>;
  dates: DateRec[];
  wishes: Wish[];
  ideas: Idea[];
  sheet: Record<UID, Record<string, string>>;
  sheetDone: Record<UID, Record<string, string>>;  // за что уже дали искры
  sparks: Record<UID, number>;
  history: Record<UID, HistoryItem[]>;
  goods: Record<UID, Good[]>;
  coupons: Coupon[];
  quiz: Record<UID, Record<string, number[]>>;
  quizText: Record<UID, Record<string, string>>;
  qotd: Record<string, Partial<Record<UID, string>>>;
  jars: Jar[];
  log: LogEntry[];
  awards: Record<string, string>;
  road: Record<string, Partial<Record<UID, RoadEntry>>>;
  roadDone: Record<string, string>;
  chests: Record<string, string>;
  exams: Record<string, Partial<Record<UID, { score: number; total: number; pass: boolean; at: string }>>>;
  missions: Record<string, string>;      // 'неделя|uid' -> когда выполнена
  challenge: { id: number; start: string; days: Partial<Record<UID, string[]>>; done: Partial<Record<UID, string>> } | null;
  chDone: Partial<Record<UID, number>>;
  peace: { from: UID; at: string; done?: boolean } | null;
  adultOn: boolean;
};

export type Op =
  | { t: 'setStart'; iso: string }
  | { t: 'toggleAdult' }
  | { t: 'startQuest'; id: string; achId: string; place?: Place }
  | { t: 'toggleStep'; id: string; i: number }
  | { t: 'setWhen'; id: string; when: string }
  | { t: 'setSpent'; id: string; v: number }
  | { t: 'rate'; id: string; v: number }
  | { t: 'cancelDate'; id: string }
  | { t: 'confirmDate'; id: string }
  | { t: 'checkAuto' }
  | { t: 'addWish'; w: Wish }
  | { t: 'removeWish'; id: string }
  | { t: 'addIdea'; idea: Omit<Idea, 'by' | 'likes' | 'at'> }
  | { t: 'setIdeaShelf'; id: string; shelf: Shelf }
  | { t: 'likeIdea'; id: string }
  | { t: 'removeIdea'; id: string }
  | { t: 'setSheet'; key: string; value: string }
  | { t: 'roadSave'; node: string; e: Partial<RoadEntry> }
  | { t: 'openChest'; theme: string }
  | { t: 'examDone'; theme: string; score: number; total: number }
  | { t: 'missionDone'; week: string }
  | { t: 'chStart'; id: number }
  | { t: 'chDay'; day: string }
  | { t: 'bookWish'; id: string }
  | { t: 'fulfillWish'; id: string }
  | { t: 'addGood'; g: Good }
  | { t: 'removeGood'; id: string }
  | { t: 'buyGood'; seller: UID; goodId: string; couponId: string }
  | { t: 'completeCoupon'; id: string }
  | { t: 'answer'; qid: string; opts: number[] }
  | { t: 'answerText'; key: string; value: string }
  | { t: 'qotd'; day: string; text: string }
  | { t: 'addJar'; id: string; title: string; target: number }
  | { t: 'putJar'; id: string; amount: number }
  | { t: 'removeJar'; id: string }
  | { t: 'logDate'; id: string; day: string; text: string; achIds: string[]; ideaId?: string }
  | { t: 'toggleFirst'; id: string }
  | { t: 'mark'; id: string; kind: LogKind }
  | { t: 'unmark'; id: string }
  | { t: 'peaceOffer' }
  | { t: 'peaceAccept' };

export const uid = () => Math.random().toString(36).slice(2, 9);
const now = () => new Date().toISOString();
export type Jar = { id: string; title: string; target: number; saved: Partial<Record<UID, number>>; done: boolean; createdAt: string };
export const other = (u: UID): UID => (u === 'a' ? 'b' : 'a');
export const COLORS: Record<UID, string> = { a: '#007AFF', b: '#FF2D55' };

const defaultGoods = (): Good[] => [
  { id: uid(), title: 'Массаж 15 минут', price: 50, limit: 'Раз в неделю' },
  { id: uid(), title: 'Я выбираю фильм', price: 20, limit: '' },
  { id: uid(), title: 'Завтрак в постель', price: 80, limit: '' },
  { id: uid(), title: 'Вечер без телефонов', price: 40, limit: '' },
];

export const fresh = (code?: string): State => ({
  users: {}, me: 'a',
  code: code ?? 'VD-' + Math.floor(1000 + Math.random() * 9000),
  startDate: null, xp: 0, achDone: {}, dates: [], wishes: [], ideas: [], sheet: { a: {}, b: {} }, sheetDone: { a: {}, b: {} },
  sparks: { a: 0, b: 0 }, history: { a: [], b: [] },
  goods: { a: defaultGoods(), b: defaultGoods() },
  coupons: [], quiz: { a: {}, b: {} }, quizText: { a: {}, b: {} }, qotd: {}, jars: [], log: [], awards: {}, road: {}, roadDone: {}, chests: {}, exams: {}, missions: {}, challenge: null, chDone: {}, peace: null, adultOn: false,
});

export const LEVELS = ['Новички', 'Первые шаги', 'Тёплая пара', 'Сладкая парочка', 'Команда', 'Неразлучные', 'Родные души', 'Легенды'];
export const XP_PER_LEVEL = 250;
export const levelOf = (xp: number) => {
  const lvl = Math.floor(xp / XP_PER_LEVEL) + 1;
  return { lvl, name: LEVELS[Math.min(lvl - 1, LEVELS.length - 1)], inLevel: xp % XP_PER_LEVEL };
};
export const daysTogether = (s: State) => s.startDate ? Math.max(0, Math.floor((Date.now() - new Date(s.startDate).getTime()) / 86400000)) : 0;

const weekKey = (d: Date) => {
  const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x.getTime();
};
export const streakWeeks = (s: State) => {
  const weeks = new Set(s.dates.filter(d => d.status === 'done' && d.doneAt).map(d => weekKey(new Date(d.doneAt!))));
  let w = weekKey(new Date()); let n = 0;
  if (!weeks.has(w)) w -= 7 * 86400000;
  while (weeks.has(w)) { n++; w -= 7 * 86400000; }
  return n;
};

const members = (d: State) => (['a', 'b'] as UID[]).filter(u => d.users[u]);
function award(d: State, who: UID[], amount: number, what: string) {
  for (const u of who) { d.sparks[u] += amount; d.history[u].unshift({ what, amount, at: now() }); }
  for (const u of who) d.history[u] = d.history[u].slice(0, 200);
}

export const autoDue = (d: State) => awardsDue(d);

// Приводит старое состояние к текущей схеме (сервер хранит JSON, поля добавляются со временем).
export function normalize(d: State): State {
  d.quizText ??= { a: {}, b: {} };
  d.quizText.a ??= {}; d.quizText.b ??= {};
  d.qotd ??= {};
  d.jars ??= [];
  d.ideas ??= [];
  d.sheet ??= { a: {}, b: {} }; d.sheet.a ??= {}; d.sheet.b ??= {};
  d.sheetDone ??= { a: {}, b: {} }; d.sheetDone.a ??= {}; d.sheetDone.b ??= {};
  d.log ??= [];
  d.awards ??= {};
  d.road ??= {}; d.roadDone ??= {}; d.chests ??= {}; d.exams ??= {}; d.missions ??= {}; d.chDone ??= {};
  if (d.challenge === undefined) d.challenge = null;
  if (d.peace === undefined) d.peace = null;
  return d;
}


// ---------- Путь пары ----------
const dateFor = (s: State, achId: string) => s.dates.filter(x => x.achId === achId || x.achIds?.includes(achId));
const filled = (e: RoadEntry | undefined, n: RoadNode) => {
  if (!e) return false;
  switch (n.kind) {
    case 'q': return !!e.text;
    case 'guess': return Number.isInteger(e.pick) && Number.isInteger(e.guess);
    case 'pairs': return (e.picks?.length ?? 0) === n.pairs!.length && (e.guesses?.length ?? 0) === n.pairs!.length;
    case 'truths': return (e.items?.length ?? 0) === 3 && Number.isInteger(e.lie);
    case 'deed': return !!e.done;
    default: return false;
  }
};
export function nodeComplete(s: State, id: string) {
  const n = nodeOf(id); if (!n) return false;
  if (n.kind === 'date') return !!s.achDone[n.achId!] || dateFor(s, n.achId!).some(x => x.status === 'done');
  const r = s.road?.[id] ?? {};
  if (!filled(r.a, n) || !filled(r.b, n)) return false;
  if (n.kind === 'truths') return Number.isInteger(r.a!.lieGuess) && Number.isInteger(r.b!.lieGuess);
  return true;
}
// Моя часть сделана: можно идти дальше, даже если партнёр ещё не ответил.
export function myPartDone(s: State, id: string, u: UID) {
  const n = nodeOf(id); if (!n) return false;
  if (n.kind === 'date') return nodeComplete(s, id) || dateFor(s, n.achId!).length > 0;
  const r = s.road?.[id] ?? {};
  if (!filled(r[u], n)) return false;
  if (n.kind === 'truths' && filled(r[other(u)], n)) return Number.isInteger(r[u]!.lieGuess);
  return true;
}
export const examNeed = (total: number) => (total >= 5 ? total - 1 : Math.max(1, total - 1));
export const myMission = (week: string, u: UID, code: string) => MISSIONS[missionFor(week, u, code)];
export const themeComplete = (s: State, themeId: string) => !!THEME_BY_ID[themeId]?.nodes.every(n => nodeComplete(s, n.id));
function finishNode(d: State, id: string) {
  if (d.roadDone[id] || !nodeComplete(d, id)) return;
  const n = nodeOf(id)!; const r = d.road[id] ?? {};
  d.roadDone[id] = now(); d.xp += 30;
  award(d, members(d), 10, (id.startsWith('ev-') ? 'Событие: ' : 'Путь: ') + n.title);
  for (const u of ['a', 'b'] as UID[]) {
    const me = r[u], him = r[other(u)]; if (!me || !him) continue;
    let hits = 0;
    if (n.kind === 'guess' && me.guess === him.pick) hits = 1;
    if (n.kind === 'pairs') hits = (me.guesses ?? []).filter((g, i) => g === him.picks?.[i]).length;
    if (n.kind === 'truths' && me.lieGuess === him.lie) hits = 1;
    if (hits && d.users[u]) award(d, [u], 5 * hits, `Угадал(а): ${n.title}`);
  }
}

const TIER_XP: Record<string, [number, number]> = { common: [20, 10], rare: [50, 25], epic: [120, 60], legendary: [400, 200], mythic: [1000, 500] };

const TEXT_KEYS = ['birthYear', 'birthPlace', 'country', 'city', 'languages', 'job'];

// Mutates d. Same code runs in the browser and on the server.
export function applyOp(d: State, me: UID, op: Op) {
  normalize(d);
  const date = (id: string) => d.dates.find(x => x.id === id);
  switch (op.t) {
    case 'setStart': d.startDate = op.iso; break;
    case 'toggleAdult': d.adultOn = !d.adultOn; break;
    case 'startQuest': {
      const a = ACH_BY_ID[op.achId]; if (!achExists(op.achId) || date(op.id)) break;
      const steps: Step[] = [];
      if (a.steps?.length) {
        a.steps.forEach(t => steps.push({ text: t, done: false, bonus: false }));
      } else {
        steps.push({ text: a.desc, done: false, bonus: false });
      }
      d.dates.unshift({ id: op.id, achId: op.achId, place: op.place, when: '', steps, spent: 0, budget: null, rating: {}, confirm: {}, status: 'active', createdAt: now() });
      break;
    }
    case 'toggleStep': { const r = date(op.id); if (r && r.status === 'active' && r.steps[op.i]) r.steps[op.i].done = !r.steps[op.i].done; break; }
    case 'setWhen': { const r = date(op.id); if (r) r.when = String(op.when).slice(0, 80); break; }
    case 'setSpent': { const r = date(op.id); if (r) r.spent = Math.max(0, Number(op.v) || 0); break; }
    case 'rate': { const r = date(op.id); if (r) r.rating[me] = Math.min(5, Math.max(1, op.v)); break; }
    case 'cancelDate': d.dates = d.dates.filter(x => !(x.id === op.id && x.status === 'active')); break;
    case 'confirmDate': {
      const r = date(op.id); if (!r || r.status === 'done') break;
      r.confirm[me] = !r.confirm[me];
      const both = r.confirm.a && (r.confirm.b || !d.users.b);
      if (both) {
        const a = ACH_BY_ID[r.achId];
        const bonusDone = r.steps.filter(s => s.bonus && s.done).length;
        r.status = 'done'; r.doneAt = now();
        const first = !d.achDone[r.achId];
        if (first) d.achDone[r.achId] = r.doneAt;
        d.xp += (first ? a.xp : Math.round(a.xp / 2)) + bonusDone * 15; // бюджет на награду не влияет
        award(d, members(d), (first ? a.sparks : Math.round(a.sparks / 2)) + bonusDone * 10, `Момент «${a.name}»`);
        for (const u of members(d)) if (r.first?.[u]) award(d, [u], 10, `Впервые: «${a.name}»`);
      }
      break;
    }
    case 'checkAuto':
      for (const a of awardsDue(d)) { const t = AWARD_BY_ID[a.id]; d.awards[a.id] = now(); d.xp += TIER_XP[t.tier][0]; award(d, members(d), TIER_XP[t.tier][1], `Ачивка «${t.name}»`); }
      break;
    case 'logDate': {
      if (date(op.id) || !/^\d{4}-\d{2}-\d{2}$/.test(op.day)) break;
      const ids = [...new Set((op.achIds || []).filter(achExists))].slice(0, 10);
      const at = new Date(op.day + 'T12:00:00Z').toISOString();
      d.dates.unshift({ id: op.id, achId: ids[0] ?? 'free', achIds: ids, note: String(op.text ?? '').trim().slice(0, 2000), by: me, when: op.day, steps: [], spent: 0, budget: null, rating: {}, confirm: { [me]: true }, status: 'done', createdAt: at, doneAt: at });
      d.xp += 30; award(d, members(d), 15, 'Свидание');
      const idea = op.ideaId ? d.ideas.find(x => x.id === op.ideaId) : undefined;
      if (idea && !idea.dateId) { idea.dateId = op.id; d.dates[0].ideaId = idea.id; d.xp += 20; award(d, members(d), 20, 'Идея из рилса исполнена'); }
      for (const id of ids) {
        const a = ACH_BY_ID[id]; const first = !d.achDone[id];
        if (first) d.achDone[id] = at;
        d.xp += first ? a.xp : Math.round(a.xp / 2);
        award(d, members(d), first ? a.sparks : Math.round(a.sparks / 2), `Момент «${a.name}»`);
      }
      break;
    }
    case 'toggleFirst': {
      const r = date(op.id); if (!r || r.status === 'done') break;
      r.first ??= {}; r.first[me] = !r.first[me];
      break;
    }
    case 'mark': {
      if (!['date', 'intim', 'fight'].includes(op.kind) || d.log.some(l => l.id === op.id)) break;
      if (op.kind === 'intim' && !d.adultOn) break;
      d.log.unshift({ id: op.id, kind: op.kind, at: now(), by: me });
      d.log = d.log.slice(0, 5000);
      break;
    }
    case 'unmark': {
      const l = d.log.find(x => x.id === op.id);
      if (l && l.by === me && Date.now() - new Date(l.at).getTime() < 86400000) d.log = d.log.filter(x => x.id !== op.id);
      break;
    }
    case 'addIdea': {
      const i = op.idea; const cut = (x: unknown, n: number) => String(x ?? '').slice(0, n);
      if (!/^https?:\/\//.test(String(i.url)) || d.ideas.some(x => x.id === i.id || x.url === i.url) || d.ideas.length >= 500) break;
      const shelf: Shelf = SHELF_IDS.includes(i.shelf) ? i.shelf : 'try';
      d.ideas.unshift({ id: cut(i.id, 40), url: cut(i.url, 500), platform: cut(i.platform, 20), title: cut(i.title, 300), author: cut(i.author, 80), thumb: /^https:\/\//.test(String(i.thumb)) ? cut(i.thumb, 1000) : '', shelf, by: me, likes: { [me]: true }, at: now() });
      break;
    }
    case 'setIdeaShelf': { const i = d.ideas.find(x => x.id === op.id); if (i && SHELF_IDS.includes(op.shelf)) i.shelf = op.shelf; break; }
    case 'likeIdea': { const i = d.ideas.find(x => x.id === op.id); if (i) i.likes[me] = !i.likes[me]; break; }
    case 'removeIdea': d.ideas = d.ideas.filter(x => x.id !== op.id); break;
    case 'setSheet': {
      if (!SHEET_KEYS.has(op.key)) break;
      const v = String(op.value ?? '').trim().slice(0, 120);
      if (v) d.sheet[me][op.key] = v; else delete d.sheet[me][op.key];
      if (v && !d.sheetDone[me][op.key]) { d.sheetDone[me][op.key] = now(); award(d, [me], FIELD_SPARKS, 'Шпаргалка для подарков'); }
      const sec = sectionOf(op.key)!;
      if (v && !d.sheetDone[me]['§' + sec.id] && sec.fields.every(f => d.sheet[me][f.key])) { d.sheetDone[me]['§' + sec.id] = now(); award(d, [me], SECTION_SPARKS, `Раздел «${sec.title}» заполнен`); }
      break;
    }
    case 'addWish': {
      const w = op.w; if (d.wishes.some(x => x.id === w.id)) break;
      if (w.owner !== 'shared' && w.owner !== me) break;
      d.wishes.unshift({ id: w.id, owner: w.owner, title: String(w.title).slice(0, 120), kind: w.kind, price: String(w.price ?? '').slice(0, 30), url: /^https?:\/\//.test(String(w.url ?? '')) ? String(w.url).slice(0, 500) : undefined, bookedBy: null, done: false });
      break;
    }
    case 'removeWish': d.wishes = d.wishes.filter(w => !(w.id === op.id && (w.owner === me || w.owner === 'shared'))); break;
    case 'bookWish': { const w = d.wishes.find(x => x.id === op.id); if (w && w.owner === other(me)) w.bookedBy = w.bookedBy === me ? null : (w.bookedBy ?? me); break; }
    case 'fulfillWish': {
      const w = d.wishes.find(x => x.id === op.id); if (!w || w.done) break;
      w.done = true;
      if (w.owner === other(me)) award(d, [me], 50, `Исполнил(а) хотелку «${w.title}»`);
      if (w.owner === 'shared') award(d, members(d), 30, `Общая хотелка «${w.title}»`);
      break;
    }
    case 'addGood': if (!d.goods[me].some(g => g.id === op.g.id)) d.goods[me].push({ id: op.g.id, title: String(op.g.title).slice(0, 80), price: Math.max(1, Math.round(Number(op.g.price) || 1)), limit: String(op.g.limit ?? '').slice(0, 40) }); break;
    case 'removeGood': d.goods[me] = d.goods[me].filter(g => g.id !== op.id); break;
    case 'buyGood': {
      if (op.seller === me || d.coupons.some(c => c.id === op.couponId)) break;
      const g = d.goods[op.seller].find(x => x.id === op.goodId);
      if (!g || d.sparks[me] < g.price) break;
      d.sparks[me] -= g.price;
      d.history[me].unshift({ what: `Купил(а): ${g.title}`, amount: -g.price, at: now() });
      d.coupons.unshift({ id: op.couponId, seller: op.seller, buyer: me, title: g.title, status: 'pending', at: now() });
      break;
    }
    case 'completeCoupon': { const c = d.coupons.find(x => x.id === op.id); if (c && c.seller === me) c.status = 'done'; break; }
    case 'addJar': {
      const title = String(op.title ?? '').trim().slice(0, 60);
      const target = Math.round(Number(op.target));
      if (!title || !(target > 0 && target < 1e8) || d.jars.length >= 20 || d.jars.some(j => j.id === op.id)) break;
      d.jars.unshift({ id: op.id, title, target, saved: {}, done: false, createdAt: now() });
      break;
    }
    case 'putJar': {
      const j = d.jars.find(x => x.id === op.id); const a = Math.round(Number(op.amount));
      if (!j || j.done || !Number.isFinite(a) || a === 0 || Math.abs(a) > 1e7) break;
      j.saved[me] = Math.max(0, (j.saved[me] ?? 0) + a);
      if ((j.saved.a ?? 0) + (j.saved.b ?? 0) >= j.target) { j.done = true; award(d, ['a', 'b'], 100, 'Копилка мечты собрана: ' + j.title); }
      break;
    }
    case 'removeJar': d.jars = d.jars.filter(j => j.id !== op.id); break;
    case 'peaceOffer': d.peace = { from: me, at: now() }; break;
    case 'peaceAccept': {
      if (!d.peace || d.peace.from === me || d.peace.done) break;
      d.peace.done = true; award(d, ['a', 'b'], 20, 'Помирились');
      d.log.unshift({ id: 'peace-' + Date.now(), kind: 'peace', at: now(), by: me });
      break;
    }
    case 'roadSave': {
      const n = nodeOf(op.node); if (!n || n.kind === 'date' || d.roadDone[op.node]) break;
      const e = op.e ?? {}; const r = (d.road[op.node] ??= {}); const cur: RoadEntry = { ...(r[me] ?? { at: now() }) };
      const idx = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < max;
      if (n.kind === 'q' && typeof e.text === 'string') cur.text = e.text.trim().slice(0, 1000) || undefined;
      if (n.kind === 'guess') { const m = n.options!.length; if (idx(e.pick, m)) cur.pick = e.pick; if (idx(e.guess, m)) cur.guess = e.guess; }
      if (n.kind === 'pairs') { const m = n.pairs!.length; const ok = (a?: number[]) => Array.isArray(a) && a.length === m && a.every(x => x === 0 || x === 1); if (ok(e.picks)) cur.picks = e.picks; if (ok(e.guesses)) cur.guesses = e.guesses; }
      if (n.kind === 'truths') {
        if (!filled(cur, n) && Array.isArray(e.items) && e.items.length === 3 && idx(e.lie, 3)) { const it = e.items.map(x => String(x ?? '').trim().slice(0, 200)); if (it.every(Boolean)) { cur.items = it; cur.lie = e.lie; } }
        if (idx(e.lieGuess, 3) && filled(r[other(me)], n) && !Number.isInteger(cur.lieGuess)) cur.lieGuess = e.lieGuess;
      }
      if (n.kind === 'deed' && e.done) cur.done = true;
      cur.at = now(); r[me] = cur;
      finishNode(d, op.node);
      break;
    }
    case 'openChest': {
      const t = THEME_BY_ID[op.theme]; if (!t || d.chests[t.id]) break;
      for (const n of t.nodes) finishNode(d, n.id);
      if (!themeComplete(d, t.id) || !d.exams[t.id]?.[me]?.pass) break;
      d.chests[t.id] = now(); d.xp += 100;
      award(d, members(d), 50, `Сундук темы «${t.title}»`);
      break;
    }
    case 'examDone': {
      const t = THEME_BY_ID[op.theme]; if (!t) break;
      const total = Math.max(0, Math.min(20, Math.round(Number(op.total) || 0)));
      const score = Math.max(0, Math.min(total, Math.round(Number(op.score) || 0)));
      const pass = total === 0 || score >= examNeed(total);
      const e = (d.exams[t.id] ??= {}); const was = e[me]?.pass;
      e[me] = { score, total, pass, at: now() };
      if (pass && !was && total) award(d, [me], 20, `Экзамен «${t.title}» сдан`);
      break;
    }
    case 'missionDone': {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(op.week)) break;
      const k = op.week + '|' + me; if (d.missions[k]) break;
      d.missions[k] = now(); d.xp += 15; award(d, [me], 20, 'Секретная миссия');
      break;
    }
    case 'chStart': {
      const c = d.challenge;
      const busy = c && !(c.done.a && c.done.b) && Date.now() - new Date(c.start).getTime() < 14 * 86400000;
      if (busy || !Number.isInteger(op.id) || op.id < 0 || op.id >= CHALLENGES.length) break;
      d.challenge = { id: op.id, start: now(), days: {}, done: {} };
      break;
    }
    case 'chDay': {
      const c = d.challenge; if (!c || c.done[me] || !/^\d{4}-\d{2}-\d{2}$/.test(op.day)) break;
      const l = (c.days[me] ??= []); if (l.includes(op.day) || l.length >= 7) break;
      l.push(op.day);
      if (l.length >= 7) { c.done[me] = now(); d.chDone[me] = (d.chDone[me] ?? 0) + 1; d.xp += 50; award(d, [me], 70, 'Челлендж: ' + CHALLENGES[c.id].title); }
      break;
    }
    case 'qotd': {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(op.day)) break;
      const v = String(op.text ?? '').trim().slice(0, 500);
      if (!v) break;
      const e = (d.qotd[op.day] ??= {});
      const first = !e[me];
      e[me] = v;
      if (first) { award(d, [me], 5, 'Вопрос дня'); if (e[other(me)]) award(d, [me, other(me)], 5, 'Вы оба ответили на вопрос дня'); }
      const keys = Object.keys(d.qotd).sort();
      for (const k of keys.slice(0, Math.max(0, keys.length - 400))) delete d.qotd[k];
      break;
    }
    case 'answerText': {
      if (!TEXT_KEYS.includes(op.key)) break;
      const v = String(op.value ?? '').trim().slice(0, 120);
      const first = !d.quizText[me][op.key];
      if (v) d.quizText[me][op.key] = v; else delete d.quizText[me][op.key];
      if (first && v) award(d, [me], 5, 'Ответ в анкете');
      break;
    }
    case 'answer': {
      const opts = (op.opts || []).filter(n => Number.isInteger(n) && n >= 0 && n < 12).slice(0, 12);
      if (!opts.length) break;
      const first = !d.quiz[me][op.qid];
      d.quiz[me][op.qid] = opts;
      if (first) award(d, [me], 5, 'Ответ в анкете');
      break;
    }
  }
}
