// Профиль человека и пары из ответов анкеты. Используется для подбора ачивок, подсказок и AI.
import { QUESTIONS } from './data/quiz';
import type { State, UID } from './logic';

export type LoveLang = 'words' | 'acts' | 'gifts' | 'time' | 'touch';
export const LL_NAME: Record<LoveLang, string> = { words: 'Слова', acts: 'Дела', gifts: 'Подарки', time: 'Время вместе', touch: 'Прикосновения' };
export const CONFLICT_NAME: Record<string, string> = {
  compete: 'отстаивает своё', collab: 'ищет решение для обоих', compromise: 'ищет середину',
  avoid: 'уходит от спора', accommodate: 'уступает',
};

export type Profile = {
  answered: number;
  tags: Set<string>;
  info: Record<string, string>;
  loveLangs: LoveLang[];             // по убыванию
  llScore: Record<LoveLang, number>;
  conflict?: string;
  thrill: number;                    // 0..1, поиск ощущений
  novelty: number;                   // 0..1
  budget?: number;                   // 0..3
  formats: string[];                 // fmt:* без префикса
  avoid: string[];                   // no:*
  chrono?: string;
  alcohol?: number;
  boldness?: number;                 // 18+: 0..3
  tryAdult: string[];
};

const num = (tags: Set<string>, prefix: string) => {
  for (const t of tags) if (t.startsWith(prefix + ':')) { const v = Number(t.split(':')[1]); if (!Number.isNaN(v)) return v; }
  return undefined;
};
const str = (tags: Set<string>, prefix: string) => { for (const t of tags) if (t.startsWith(prefix + ':')) return t.split(':')[1]; return undefined; };
const all = (tags: Set<string>, prefix: string) => [...tags].filter(t => t.startsWith(prefix + ':')).map(t => t.split(':')[1]);

export function computeProfile(s: State, u: UID): Profile {
  const ans = s.quiz[u] ?? {};
  const info = { ...(s.quizText?.[u] ?? {}) };
  const tags = new Set<string>();
  const ll: Record<LoveLang, number> = { words: 0, acts: 0, gifts: 0, time: 0, touch: 0 };
  const ss: Record<string, number[]> = {};
  let answered = Object.keys(info).length;
  for (const q of QUESTIONS) {
    const a = ans[q.id]; if (!a || !a.length) continue;
    answered++;
    if (q.kind === 'scale') { (ss[q.tags[0]] ??= []).push(a[0] + 1); continue; }
    for (const k of a) {
      const t = q.tags[k]; if (!t) continue;
      tags.add(t);
      if (t.startsWith('ll:')) ll[t.slice(3) as LoveLang]++;
    }
  }
  const mean = (k: string) => (ss[k]?.length ? ss[k].reduce((x, y) => x + y, 0) / ss[k].length : 3);
  const thrill = (mean('ss:thrill') - 1) / 4;
  const novelty = ((mean('ss:exp') + mean('ss:bore')) / 2 - 1) / 4;
  const loveLangs = (Object.keys(ll) as LoveLang[]).sort((a, b) => ll[b] - ll[a]);
  return {
    answered, tags, info, llScore: ll,
    loveLangs: Object.values(ll).some(v => v > 0) ? loveLangs : [],
    conflict: str(tags, 'conflict'), thrill, novelty,
    budget: num(tags, 'budget'), formats: all(tags, 'fmt'), avoid: all(tags, 'no').filter(x => x !== 'none'),
    chrono: str(tags, 'chrono'), alcohol: num(tags, 'alc'), boldness: num(tags, 'bold'), tryAdult: all(tags, 'try'),
  };
}

// Категории каталога, которые подходят паре. Чем выше вес, тем раньше предлагаем.
const FMT_CAT: Record<string, string[]> = {
  food: ['food'], nature: ['dates', 'country'], culture: ['dates'], active: ['adventure', 'skills'],
  adventure: ['adventure'], skills: ['skills'], home: ['home'], trips: ['trips', 'dreams', 'country'], people: ['people'],
};
export function catWeights(pa: Profile, pb?: Profile): Record<string, number> {
  const w: Record<string, number> = {};
  for (const p of [pa, pb]) if (p) for (const f of p.formats) for (const c of FMT_CAT[f] ?? []) w[c] = (w[c] ?? 0) + 1;
  const thrill = Math.min(pa.thrill, pb?.thrill ?? pa.thrill); // по менее смелому
  w.adventure = (w.adventure ?? 0) + (thrill > 0.6 ? 2 : thrill < 0.3 ? -2 : 0);
  return w;
}

export type Insight = { title: string; text: string };
export function coupleInsights(a: Profile, b: Profile, an: string, bn: string): Insight[] {
  const out: Insight[] = [];
  if (a.loveLangs[0] && b.loveLangs[0]) {
    if (a.loveLangs[0] === b.loveLangs[0]) out.push({ title: 'Один язык любви', text: `Вы оба больше всего цените: ${LL_NAME[a.loveLangs[0]].toLowerCase()}. Это легко дарить друг другу.` });
    else out.push({ title: 'Разные языки любви', text: `${an} больше всего ценит ${LL_NAME[a.loveLangs[0]].toLowerCase()}, а ${bn} — ${LL_NAME[b.loveLangs[0]].toLowerCase()}. Дарите друг другу то, что важно партнёру, а не себе.` });
  }
  if (a.conflict && b.conflict) {
    if ((a.conflict === 'avoid') !== (b.conflict === 'avoid') && (a.conflict === 'compete' || b.conflict === 'compete' || a.conflict === 'collab' || b.conflict === 'collab'))
      out.push({ title: 'Споры', text: 'В споре один из вас хочет договорить сразу, а другой отходит. Договоритесь о паузе: например, 30 минут, а потом спокойный разговор.' });
    else if (a.conflict === 'accommodate' && b.conflict === 'accommodate')
      out.push({ title: 'Споры', text: 'Вы оба склонны уступать. Следите, чтобы важное не оставалось несказанным.' });
    else out.push({ title: 'Споры', text: `${an} ${CONFLICT_NAME[a.conflict]}, ${bn} ${CONFLICT_NAME[b.conflict]}. Зная это, проще не ранить друг друга.` });
  }
  const t = Math.abs(a.thrill - b.thrill);
  if (t > 0.4) out.push({ title: 'Смелость', text: 'Один из вас любит адреналин сильнее. Начинайте с мягких приключений: зиплайн, скалодром, сап. Потом выше.' });
  else if (a.thrill > 0.6 && b.thrill > 0.6) out.push({ title: 'Смелость', text: 'Вы оба любите адреналин. Категория «Приключения» ваша.' });
  const common = a.formats.filter(f => b.formats.includes(f));
  if (common.length) out.push({ title: 'Общие форматы', text: 'Вам обоим нравятся: ' + common.map(f => FMT_NAME[f] ?? f).join(', ') + '. Ищите такие ачивки в первую очередь.' });
  if (a.budget !== undefined && b.budget !== undefined && a.budget !== b.budget)
    out.push({ title: 'Бюджет', text: 'У вас разные представления о бюджете свидания. В каждой ачивке выбирайте вариант по меньшему: награда от этого не меняется.' });
  return out;
}
export const FMT_NAME: Record<string, string> = { food: 'еда и кухни', nature: 'природа', culture: 'культура', active: 'движение', adventure: 'адреналин', skills: 'мастер-классы', home: 'уют дома', trips: 'поездки', people: 'компании' };

// Текст для AI: коротко и без лишнего. Личное (18+) уходит только если включено.
export function aiSummary(s: State, u: UID): string {
  const p = computeProfile(s, u);
  const name = s.users[u]?.name ?? (u === 'a' ? 'Партнёр A' : 'Партнёр B');
  const lines = [`${name}:`];
  const i = p.info;
  if (i.birthYear) lines.push(`год рождения ${i.birthYear}`);
  if (i.birthPlace) lines.push(`родом из ${i.birthPlace}`);
  if (i.country || i.city) lines.push(`живёт: ${[i.city, i.country].filter(Boolean).join(', ')}`);
  if (i.languages) lines.push(`языки: ${i.languages}`);
  if (i.job) lines.push(`занятие: ${i.job}`);
  if (p.loveLangs.length) lines.push(`язык любви: ${p.loveLangs.slice(0, 2).map(l => LL_NAME[l]).join(', ')}`);
  if (p.conflict) lines.push(`в споре ${CONFLICT_NAME[p.conflict]}`);
  lines.push(`смелость ${Math.round(p.thrill * 100)}%, тяга к новому ${Math.round(p.novelty * 100)}%`);
  if (p.formats.length) lines.push(`любит: ${p.formats.map(f => FMT_NAME[f]).join(', ')}`);
  if (p.avoid.length) lines.push(`избегать: ${p.avoid.join(', ')}`);
  for (const t of p.tags) if (/^(diet|alc|support|repair|cool|text|surprise|trip|goal|kids|gift|flowers|pet|live|living|stage):/.test(t)) lines.push(t);
  if (s.adultOn && p.boldness !== undefined) lines.push(`18+: смелость ${p.boldness}/3, интересно: ${p.tryAdult.join(', ')}`);
  return lines.join('; ');
}

import type { Achievement } from './data/achievements';
// Подбор ачивок «для вас»: вес категории из анкет, смелость пары и то, чего избегать.
export function recommend(s: State, all: Achievement[], n = 3): Achievement[] {
  const pa = computeProfile(s, 'a'), pb = s.users.b ? computeProfile(s, 'b') : undefined;
  const w = catWeights(pa, pb);
  const avoid = new Set([...pa.avoid, ...(pb?.avoid ?? [])]);
  const thrill = Math.min(pa.thrill, pb?.thrill ?? pa.thrill);
  const week = Math.floor(Date.now() / (7 * 86400000));
  const hash = (id: string) => { let h = week; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0) % 1000 / 1000; };
  const tierPenalty: Record<string, number> = { common: 0, rare: 0, epic: 0.3, legendary: 1.2, mythic: 3 };
  return all
    .filter(a => !s.achDone[a.id] && !a.auto && (s.adultOn || a.cat !== 'adult') && a.cat !== 'secret')
    .filter(a => !(avoid.has('height') && /zipline|parachute|bungee|balloon|heli|paraglide|summit|climb/.test(a.id)))
    .filter(a => !(avoid.has('water') && /kayak|sup|surf|dive|sail|swim/.test(a.id)))
    .map(a => ({ a, score: (w[a.cat] ?? 0) - tierPenalty[a.tier] - (a.cat === 'adventure' && thrill < 0.3 && a.tier !== 'common' ? 1 : 0) + hash(a.id) * 1.5 }))
    .sort((x, y) => y.score - x.score).slice(0, n).map(x => x.a);
}
