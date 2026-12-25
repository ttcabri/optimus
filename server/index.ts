import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { applyOp, COLORS, fresh, other, type Op, type State, type UID } from '../app/src/logic';
import { aiSummary } from '../app/src/profile';
import { ACH_BY_ID } from '../app/src/data/achievements';

const PORT = Number(process.env.PORT || 3000);
const TOKEN = process.env.BOT_TOKEN || '';
const PUBLIC = process.env.PUBLIC_URL || (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '');
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app', 'dist');
const HOOK = '/bot/' + crypto.createHash('sha256').update('hook' + TOKEN).digest('hex').slice(0, 24);

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL?.includes('railway.internal') ? false : undefined });
let botName = '';

async function initDb() {
  await db.query(`CREATE TABLE IF NOT EXISTS couples (id text PRIMARY KEY, code text UNIQUE NOT NULL, state jsonb NOT NULL, created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now())`);
  await db.query(`CREATE TABLE IF NOT EXISTS users (tg_id bigint PRIMARY KEY, name text NOT NULL, couple_id text REFERENCES couples(id), slot text NOT NULL, created_at timestamptz DEFAULT now())`);
  // Личный чат с помощником: виден только автору. Подсказки: короткие советы для партнёра без пересказа чата.
  await db.query(`CREATE TABLE IF NOT EXISTS ai_msgs (id bigserial PRIMARY KEY, tg_id bigint NOT NULL, role text NOT NULL, text text NOT NULL, created_at timestamptz DEFAULT now())`);
  await db.query(`CREATE TABLE IF NOT EXISTS photos (id text PRIMARY KEY, couple_id text NOT NULL, slot text NOT NULL, date_id text, ach_id text, place text, taken_at timestamptz DEFAULT now(), mime text NOT NULL, data bytea NOT NULL)`);
  await db.query(`CREATE INDEX IF NOT EXISTS photos_couple ON photos (couple_id, taken_at DESC)`);
  await db.query(`CREATE TABLE IF NOT EXISTS kv (k text PRIMARY KEY, v text)`);
  await db.query(`CREATE TABLE IF NOT EXISTS ai_hints (id bigserial PRIMARY KEY, couple_id text NOT NULL, slot text NOT NULL, text text NOT NULL, seen boolean DEFAULT false, created_at timestamptz DEFAULT now())`);
}

// ---- AI-помощник ----
const AI_KEY = process.env.ANTHROPIC_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'claude-sonnet-5-5';

function aiSystem(st: State, slot: UID) {
  const me = st.users[slot]?.name || 'пользователь';
  const partner = st.users[other(slot)]?.name || 'партнёр';
  const recent = st.dates.filter(d => d.status === 'done').slice(0, 8).map(d => ACH_BY_ID[d.achId]?.name).filter(Boolean).join(', ');
  return `Ты тёплый и честный помощник пары в приложении «Вдвоём», по стилю как семейный психолог. Ты говоришь лично с ${me}. Партнёр: ${partner}. Отвечай на языке собеседника, коротко и по делу, без воды и без длинных тире.

Что известно из анкет:
${aiSummary(st, slot)}
${st.users[other(slot)] ? aiSummary(st, other(slot)) : ''}
Вместе с: ${st.startDate || 'неизвестно'}. Недавние свидания: ${recent || 'пока нет'}.

Правила:
- Этот разговор конфиденциален. Никогда не пересказывай партнёру слова собеседника и не цитируй их.
- Помогай понять себя и партнёра, предлагай конкретные маленькие шаги и ачивки из приложения.
- Не принимай сторону в споре, не ставь диагнозы. Если тема серьёзная (насилие, угроза жизни, тяжёлое состояние), мягко посоветуй обратиться к специалисту или в экстренные службы.
- Если из разговора видно, что партнёру стоит что-то знать, чтобы отношения стали лучше, добавь в самом конце одну строку вида <hint>совет для ${partner}</hint>. Совет должен быть общим и ненавязчивым (например «на этой неделе хорошо бы устроить вечер без телефонов»), без упоминания этого разговора, без секретов и без слов «${me} сказал(а)». Если подсказка не нужна, не добавляй строку.`;
}

async function coupleOf(tgId: number) {
  const { rows } = await db.query('SELECT u.slot, c.id, c.state FROM users u JOIN couples c ON c.id = u.couple_id WHERE u.tg_id = $1', [tgId]);
  if (!rows[0]) throw new Error('Сначала зарегистрируйся');
  return { slot: rows[0].slot as UID, id: rows[0].id as string, state: { ...fresh(''), ...(rows[0].state as State) } };
}

async function aiGet({ tgId }: Ctx) {
  const c = await coupleOf(tgId);
  const { rows } = await db.query('SELECT role, text, created_at FROM ai_msgs WHERE tg_id = $1 ORDER BY id DESC LIMIT 60', [tgId]);
  const hints = await db.query('SELECT id, text, created_at FROM ai_hints WHERE couple_id = $1 AND slot = $2 ORDER BY id DESC LIMIT 5', [c.id, c.slot]);
  return { enabled: !!AI_KEY, messages: rows.reverse(), hints: hints.rows };
}

async function aiSend({ tgId }: Ctx, body: any) {
  if (!AI_KEY) throw new Error('Помощник скоро появится');
  const text = String(body.text ?? '').trim().slice(0, 2000);
  if (!text) throw new Error('Пустое сообщение');
  const c = await coupleOf(tgId);
  const recent = await db.query(`SELECT count(*)::int n FROM ai_msgs WHERE tg_id = $1 AND role = 'user' AND created_at > now() - interval '1 day'`, [tgId]);
  if (recent.rows[0].n >= 60) throw new Error('На сегодня лимит сообщений исчерпан');
  await db.query('INSERT INTO ai_msgs (tg_id, role, text) VALUES ($1, $2, $3)', [tgId, 'user', text]);
  const hist = (await db.query('SELECT role, text FROM ai_msgs WHERE tg_id = $1 ORDER BY id DESC LIMIT 30', [tgId])).rows.reverse();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': AI_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 800, system: aiSystem(c.state, c.slot), messages: hist.map((m: any) => ({ role: m.role, content: m.text })) }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('ai', r.status, j?.error?.message); throw new Error('Помощник сейчас недоступен'); }
  let answer = (j.content || []).map((b: any) => b.text || '').join('').trim();
  const hint = answer.match(/<hint>([\s\S]*?)<\/hint>/)?.[1]?.trim();
  answer = answer.replace(/<hint>[\s\S]*?<\/hint>/g, '').trim();
  await db.query('INSERT INTO ai_msgs (tg_id, role, text) VALUES ($1, $2, $3)', [tgId, 'assistant', answer]);
  if (hint && c.state.users[other(c.slot)]) await db.query('INSERT INTO ai_hints (couple_id, slot, text) VALUES ($1, $2, $3)', [c.id, other(c.slot), hint.slice(0, 300)]);
  return aiGet({ tgId });
}

// ---- Фото ----
const photoSig = (id: string) => crypto.createHmac('sha256', 'photo' + TOKEN).update(id).digest('hex').slice(0, 32);
const photoUrl = (id: string) => `/p/${id}/${photoSig(id)}`;

async function photosList({ tgId }: Ctx) {
  const c = await coupleOf(tgId);
  const { rows } = await db.query('SELECT id, slot, date_id, ach_id, place, taken_at FROM photos WHERE couple_id = $1 ORDER BY taken_at DESC LIMIT 2000', [c.id]);
  return { photos: rows.map((r: any) => ({ id: r.id, by: r.slot, dateId: r.date_id, achId: r.ach_id, place: r.place, at: r.taken_at, url: photoUrl(r.id) })) };
}

async function photoAdd({ tgId }: Ctx, body: any) {
  const c = await coupleOf(tgId);
  const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(body.data || ''));
  if (!m) throw new Error('Не получилось прочитать фото');
  const buf = Buffer.from(m[3], 'base64');
  if (buf.length > 2_500_000) throw new Error('Фото слишком большое');
  const n = await db.query('SELECT count(*)::int n FROM photos WHERE couple_id = $1', [c.id]);
  if (n.rows[0].n >= 2000) throw new Error('Альбом заполнен');
  const dateId = body.dateId ? String(body.dateId).slice(0, 40) : null;
  const dt = dateId ? c.state.dates.find(d => d.id === dateId) : undefined;
  await db.query('INSERT INTO photos (id, couple_id, slot, date_id, ach_id, place, mime, data) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
    [crypto.randomUUID(), c.id, c.slot, dt ? dt.id : null, dt ? dt.achId : null, String(body.place ?? '').trim().slice(0, 80) || null, m[1], buf]);
  return photosList({ tgId });
}

async function photoDel({ tgId }: Ctx, body: any) {
  const c = await coupleOf(tgId);
  await db.query('DELETE FROM photos WHERE id = $1 AND couple_id = $2', [String(body.id), c.id]);
  return photosList({ tgId });
}

async function aiClear({ tgId }: Ctx) {
  await db.query('DELETE FROM ai_msgs WHERE tg_id = $1', [tgId]);
  return aiGet({ tgId });
}

// ---- Идеи из рилсов ----
const URL_RE = /https?:\/\/[^\s<>"]+/i;
function platformOf(u: string) {
  const h = (() => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  if (/instagram\.com$/.test(h)) return 'Instagram';
  if (/tiktok\.com$/.test(h)) return 'TikTok';
  if (/youtube\.com$|youtu\.be$/.test(h)) return 'YouTube';
  if (/google\.[a-z.]+$|goo\.gl$|maps\.app\.goo\.gl$/.test(h)) return 'Карты';
  return h || 'Ссылка';
}
const decode = (x: string) => x.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
async function enrich(url: string) {
  const platform = platformOf(url);
  const out = { platform, title: '', author: '', thumb: '' };
  const get = async (u: string) => { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000); try { return await fetch(u, { signal: ctl.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; VdvoemBot/1.0)', 'accept-language': 'ru,en;q=0.8' } }); } finally { clearTimeout(t); } };
  try {
    if (platform === 'TikTok' || platform === 'YouTube') {
      const api = platform === 'TikTok' ? `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}` : `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`;
      const r = await get(api);
      if (r.ok) { const j: any = await r.json(); out.title = j.title || ''; out.author = j.author_name || ''; out.thumb = j.thumbnail_url || ''; }
    }
    if (!out.title) {
      const r = await get(url);
      if (r.ok) {
        const html = (await r.text()).slice(0, 300000);
        const meta = (k: string) => decode((html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]+content=["']([^"']*)`, 'i')) || [])[1] || '');
        out.title = meta('og:description') || meta('og:title') || decode((html.match(/<title>([^<]*)/i) || [])[1] || '');
        out.thumb = meta('og:image'); out.author ||= meta('og:site_name');
      }
    }
  } catch (e) { console.error('enrich', platform, (e as Error).message); }
  out.title = out.title.replace(/\s+/g, ' ').trim().slice(0, 300);
  return out;
}
const TRIP_RE = /travel|trip|hotel|island|beach|country|путешеств|поездк|отел|остров|пляж|страна|город|горы|mountain|bali|paris|italy|santorini|europe|europa|wereld|reizen/i;
const NEAR_RE = /caf[eé]|coffee|restaurant|bar\b|brunch|bakery|food|кафе|кофе|ресторан|бар\b|завтрак|еда|вкусн|десерт|пицц|бургер|koffie|eten/i;
const FILM_RE = /trend|тренд|challenge|челлендж|повтор|couplegoals|couple goals|pov|transition|переход/i;
const guessShelf = (t: string) => (FILM_RE.test(t) ? 'film' : NEAR_RE.test(t) ? 'near' : TRIP_RE.test(t) ? 'trip' : 'try') as 'near' | 'trip' | 'try' | 'film';

async function withCouple(tgId: number, fn: (st: State, slot: UID) => void) {
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const { rows } = await c.query('SELECT u.slot, c.id, c.state FROM users u JOIN couples c ON c.id = u.couple_id WHERE u.tg_id = $1 FOR UPDATE OF c', [tgId]);
    if (!rows[0]) throw new Error('not registered');
    const st = { ...fresh(''), ...(rows[0].state as State) };
    fn(st, rows[0].slot);
    await c.query('UPDATE couples SET state = $2, updated_at = now() WHERE id = $1', [rows[0].id, st]);
    await c.query('COMMIT');
    return st;
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}

async function addIdeaFrom(tgId: number, url: string, text: string) {
  const info = await enrich(url);
  const id = crypto.randomUUID();
  const shelf = guessShelf(`${info.title} ${text}`);
  await withCouple(tgId, (st, slot) => applyOp(st, slot, { t: 'addIdea', idea: { id, url, shelf, ...info, title: info.title || text.replace(URL_RE, '').trim() } }));
  return { id, shelf, ...info };
}
const SHELF_NAME: Record<string, string> = { near: 'Рядом с нами', trip: 'Съездить', try: 'Попробовать', film: 'Хотим снять' };
const shelfKeyboard = (id: string) => ({ inline_keyboard: [
  [{ text: 'Рядом', callback_data: `sh:${id}:near` }, { text: 'Съездить', callback_data: `sh:${id}:trip` }, { text: 'Попробовать', callback_data: `sh:${id}:try` }, { text: 'Снять', callback_data: `sh:${id}:film` }],
  [{ text: 'Открыть доску', web_app: { url: PUBLIC + '/?go=ideas' } }],
] });

async function ideaApi({ tgId }: Ctx, body: any) {
  const url = (String(body.url ?? '').match(URL_RE) || [])[0];
  if (!url) throw new Error('Вставь ссылку на ролик или место');
  await addIdeaFrom(tgId, url, String(body.url));
  return getMe(tgId);
}

// ---- Telegram ----
async function tgApi(method: string, body: unknown) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json() as Promise<any>;
}

function verifyInitData(initData: string): { id: number; first_name?: string } | null {
  if (!initData || !TOKEN) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const dcs = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(TOKEN).digest();
  const calc = crypto.createHmac('sha256', secret).update(dcs).digest('hex');
  if (calc.length !== hash.length || !crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(hash))) return null;
  const authDate = Number(params.get('auth_date') || 0);
  if (Date.now() / 1000 - authDate > 7 * 86400) return null;
  try { return JSON.parse(params.get('user') || 'null'); } catch { return null; }
}

async function setupBot() {
  if (!TOKEN) return console.log('BOT_TOKEN missing');
  const me = await tgApi('getMe', {});
  botName = me?.result?.username || '';
  console.log('bot', botName);
  if (!PUBLIC) return console.log('PUBLIC_URL missing, webhook not set');
  console.log('setWebhook', (await tgApi('setWebhook', { url: PUBLIC + HOOK, allowed_updates: ['message', 'callback_query'] })).ok);
  console.log('menu', (await tgApi('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Вдвоём', web_app: { url: PUBLIC } } })).ok);
  await tgApi('setMyCommands', { commands: [{ command: 'start', description: 'Открыть игру для пары' }] });
}

async function onUpdate(u: any) {
  const cb = u?.callback_query;
  if (cb?.data?.startsWith('sh:')) {
    const [, id, shelf] = cb.data.split(':');
    try {
      await withCouple(cb.from.id, (st, slot) => applyOp(st, slot, { t: 'setIdeaShelf', id, shelf } as Op));
      await tgApi('answerCallbackQuery', { callback_query_id: cb.id, text: 'Перенёс в «' + (SHELF_NAME[shelf] ?? '') + '»' });
      if (cb.message) await tgApi('editMessageText', { chat_id: cb.message.chat.id, message_id: cb.message.message_id, text: cb.message.text.replace(/«[^»]*»/, '«' + SHELF_NAME[shelf] + '»'), reply_markup: shelfKeyboard(id) });
    } catch { await tgApi('answerCallbackQuery', { callback_query_id: cb.id, text: 'Не получилось' }); }
    return;
  }
  const m = u?.message;
  if (!m?.chat) return;
  const body = String(m.text ?? m.caption ?? '');
  const link = (body.match(URL_RE) || [])[0];
  if (link && !body.startsWith('/')) {
    try {
      const r = await addIdeaFrom(m.from.id, link, body);
      const what = r.title ? `\n${r.title.slice(0, 120)}${r.title.length > 120 ? '…' : ''}` : '';
      await tgApi('sendMessage', { chat_id: m.chat.id, reply_to_message_id: m.message_id, text: `Добавил в «${SHELF_NAME[r.shelf]}» 💞${what}\n\nЕсли полка не та, выбери другую:`, reply_markup: shelfKeyboard(r.id) });
    } catch (e) {
      const notReg = (e as Error).message === 'not registered';
      await tgApi('sendMessage', { chat_id: m.chat.id, text: notReg ? 'Сначала открой игру и зарегистрируйся, потом присылай рилсы 🙂' : 'Не получилось сохранить ссылку, попробуй ещё раз.', reply_markup: notReg ? { inline_keyboard: [[{ text: 'Открыть игру', web_app: { url: PUBLIC } }]] } : undefined });
    }
    return;
  }
  if (m.video || m.animation) {
    await tgApi('sendMessage', { chat_id: m.chat.id, text: 'Пришли, пожалуйста, ссылку на ролик: в Инстаграме или Тиктоке нажми «Поделиться» и выбери этот чат. Так я сохраню превью и описание.' });
    return;
  }
  if (!m.text) return;
  const [cmd, arg] = m.text.trim().split(/\s+/);
  if (cmd !== '/start') return;
  const code = (arg || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const url = PUBLIC + (code ? `/?code=${encodeURIComponent(code)}` : '/');
  const text = code
    ? `Тебя позвали в «Вдвоём» 💞\nКод пары: ${code}\n\nЖми кнопку, впиши имя, и вы в одной игре.`
    : 'Привет! Это «Вдвоём», игра для пары: книга вашей истории, свидания, хотелки и искры.\n\nУвидел классное место в рилсе? Нажми «Поделиться» и отправь сюда, я сохраню его в «Хотим вместе».\n\nЖми кнопку, чтобы начать.';
  await tgApi('sendMessage', { chat_id: m.chat.id, text, reply_markup: { inline_keyboard: [[{ text: code ? 'Присоединиться' : 'Открыть игру', web_app: { url } }]] } });
}

// ---- Еженедельное напоминание: воскресенье, 19:00 по Амстердаму (17–18 UTC) ----
async function weeklyReminder() {
  if (!TOKEN || !PUBLIC) return;
  const now = new Date();
  const local = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' }));
  if (local.getDay() !== 0 || local.getHours() !== 19) return;
  const key = 'remind:' + local.toISOString().slice(0, 10);
  const ins = await db.query('INSERT INTO kv (k, v) VALUES ($1, $2) ON CONFLICT (k) DO NOTHING', [key, now.toISOString()]);
  if (!ins.rowCount) return;
  const { rows } = await db.query('SELECT tg_id FROM users WHERE couple_id IS NOT NULL');
  for (const r of rows) {
    await tgApi('sendMessage', { chat_id: r.tg_id, text: 'Как прошла неделя? 💞\nБыло свидание или что-то новое вместе? Отметь, пока помнишь. Можно просто рассказать, приложение само найдёт моменты.',
      reply_markup: { inline_keyboard: [[{ text: 'Отметить свидание', web_app: { url: PUBLIC + '/?go=log' } }]] } }).catch(() => {});
    await new Promise(r2 => setTimeout(r2, 60));
  }
  console.log('weekly reminder sent', rows.length);
}

// ---- API ----
type Ctx = { tgId: number };
const codeGen = () => 'VD-' + Math.floor(1000 + Math.random() * 9000);
const cleanName = (n: unknown) => String(n ?? '').trim().slice(0, 30) || 'Без имени';

async function getMe(tgId: number) {
  const { rows } = await db.query('SELECT u.slot, c.state FROM users u JOIN couples c ON c.id = u.couple_id WHERE u.tg_id = $1', [tgId]);
  return rows[0] ? { slot: rows[0].slot as UID, state: rows[0].state as State, bot: botName } : { slot: null, state: null, bot: botName };
}

async function register({ tgId }: Ctx, body: any) {
  const existing = await getMe(tgId);
  if (existing.slot) return existing;
  const name = cleanName(body.name);
  for (let i = 0; i < 20; i++) {
    const code = codeGen();
    const st = fresh(code);
    st.users.a = { id: 'a', name, color: COLORS.a };
    const id = crypto.randomUUID();
    try {
      await db.query('INSERT INTO couples (id, code, state) VALUES ($1, $2, $3)', [id, code, st]);
      await db.query('INSERT INTO users (tg_id, name, couple_id, slot) VALUES ($1, $2, $3, $4) ON CONFLICT (tg_id) DO UPDATE SET name = $2, couple_id = $3, slot = $4', [tgId, name, id, 'a']);
      return getMe(tgId);
    } catch (e: any) { if (e.code !== '23505') throw e; }
  }
  throw new Error('Не удалось создать пару, попробуй ещё раз');
}

async function join({ tgId }: Ctx, body: any) {
  const existing = await getMe(tgId);
  if (existing.slot) return existing;
  const code = String(body.code ?? '').trim().toUpperCase();
  const name = cleanName(body.name);
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const { rows } = await c.query('SELECT id, state FROM couples WHERE code = $1 FOR UPDATE', [code]);
    if (!rows[0]) throw new Error('Пара с таким кодом не найдена');
    const st = rows[0].state as State;
    if (st.users.b) throw new Error('В этой паре уже двое');
    st.users.b = { id: 'b', name, color: COLORS.b };
    await c.query('UPDATE couples SET state = $2, updated_at = now() WHERE id = $1', [rows[0].id, st]);
    await c.query('INSERT INTO users (tg_id, name, couple_id, slot) VALUES ($1, $2, $3, $4) ON CONFLICT (tg_id) DO UPDATE SET name = $2, couple_id = $3, slot = $4', [tgId, name, rows[0].id, 'b']);
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  return getMe(tgId);
}

async function op({ tgId }: Ctx, body: any) {
  const o = body.op as Op;
  if (!o || typeof o !== 'object' || typeof (o as any).t !== 'string') throw new Error('Неверная операция');
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const { rows } = await c.query('SELECT u.slot, c.id, c.state FROM users u JOIN couples c ON c.id = u.couple_id WHERE u.tg_id = $1 FOR UPDATE OF c', [tgId]);
    if (!rows[0]) throw new Error('Сначала зарегистрируйся');
    const st = { ...fresh(''), ...(rows[0].state as State) };
    applyOp(st, rows[0].slot, o);
    await c.query('UPDATE couples SET state = $2, updated_at = now() WHERE id = $1', [rows[0].id, st]);
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  return getMe(tgId);
}

// ---- HTTP ----
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
let indexHtml = '';
const getIndex = () => indexHtml ||= fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').replace('<head>', '<head>\n    <script src="https://telegram.org/js/telegram-web-app.js"></script>');

const readBody = (req: http.IncomingMessage) => new Promise<any>((res, rej) => {
  let s = ''; req.on('data', c => { s += c; if (s.length > 4e6) req.destroy(); });
  req.on('end', () => { try { res(s ? JSON.parse(s) : {}); } catch { res({}); } }); req.on('error', rej);
});
const send = (res: http.ServerResponse, code: number, data: unknown) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };

const routes: Record<string, (ctx: Ctx, body: any) => Promise<unknown>> = {
  'GET /api/state': ctx => getMe(ctx.tgId),
  'POST /api/register': register,
  'POST /api/join': join,
  'POST /api/op': op,
  'GET /api/ai': aiGet,
  'POST /api/ai': aiSend,
  'POST /api/ai/clear': aiClear,
  'GET /api/photos': photosList,
  'POST /api/photo': photoAdd,
  'POST /api/idea': ideaApi,
  'POST /api/photo/delete': photoDel,
};

http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  try {
    if (req.method === 'POST' && url.pathname === HOOK) {
      const body = await readBody(req); send(res, 200, { ok: true });
      onUpdate(body).catch(e => console.error('update', e));
      return;
    }
    const pm = /^\/p\/([\w-]{36})\/([0-9a-f]{32})$/.exec(url.pathname);
    if (pm && req.method === 'GET') {
      const a = Buffer.from(pm[2]), b = Buffer.from(photoSig(pm[1]));
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return send(res, 404, { error: 'Нет фото' });
      const { rows } = await db.query('SELECT mime, data FROM photos WHERE id = $1', [pm[1]]);
      if (!rows[0]) return send(res, 404, { error: 'Нет фото' });
      res.writeHead(200, { 'content-type': rows[0].mime, 'cache-control': 'private, max-age=31536000, immutable' });
      return res.end(rows[0].data);
    }
    if (url.pathname === '/api/clientlog' && req.method === 'POST') {
      const b = await readBody(req); console.error('CLIENT', String(b.msg ?? '').slice(0, 2000), '|', String(b.ua ?? '').slice(0, 200));
      return send(res, 200, { ok: true });
    }
    if (url.pathname === '/health') return send(res, 200, { ok: true, bot: botName });
    const route = routes[`${req.method} ${url.pathname}`];
    if (route) {
      const user = verifyInitData(String(req.headers['x-init-data'] || ''));
      if (!user?.id) return send(res, 401, { error: 'Открой приложение через Telegram' });
      const body = req.method === 'POST' ? await readBody(req) : {};
      return send(res, 200, await route({ tgId: user.id }, body));
    }
    // static
    const file = path.normalize(path.join(DIST, url.pathname));
    if (url.pathname !== '/' && file.startsWith(DIST) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable' });
      return fs.createReadStream(file).pipe(res);
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    res.end(getIndex());
  } catch (e: any) {
    console.error(e);
    send(res, 400, { error: e?.code ? 'Ошибка сервера, попробуй ещё раз' : e?.message || 'Ошибка' });
  }
}).listen(PORT, async () => {
  console.log('listening', PORT);
  try { await initDb(); console.log('db ok'); } catch (e) { console.error('db', e); }
  try { await setupBot(); } catch (e) { console.error('bot', e); }
  setInterval(() => weeklyReminder().catch(e => console.error('remind', e)), 10 * 60 * 1000);
});
