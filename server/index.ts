import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { applyOp, COLORS, fresh, type Op, type State, type UID } from '../app/src/logic';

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
  console.log('setWebhook', (await tgApi('setWebhook', { url: PUBLIC + HOOK, allowed_updates: ['message'] })).ok);
  console.log('menu', (await tgApi('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Вдвоём', web_app: { url: PUBLIC } } })).ok);
  await tgApi('setMyCommands', { commands: [{ command: 'start', description: 'Открыть игру для пары' }] });
}

async function onUpdate(u: any) {
  const m = u?.message;
  if (!m?.text || !m.chat) return;
  const [cmd, arg] = m.text.trim().split(/\s+/);
  if (cmd !== '/start') return;
  const code = (arg || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const url = PUBLIC + (code ? `/?code=${encodeURIComponent(code)}` : '/');
  const text = code
    ? `Тебя позвали в «Вдвоём» 💞\nКод пары: ${code}\n\nЖми кнопку, впиши имя, и вы в одной игре.`
    : 'Привет! Это «Вдвоём», игра для пары: ачивки, квесты свиданий, хотелки и искры.\n\nЖми кнопку, чтобы начать.';
  await tgApi('sendMessage', { chat_id: m.chat.id, text, reply_markup: { inline_keyboard: [[{ text: code ? 'Присоединиться' : 'Открыть игру', web_app: { url } }]] } });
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
  let s = ''; req.on('data', c => { s += c; if (s.length > 1e6) req.destroy(); });
  req.on('end', () => { try { res(s ? JSON.parse(s) : {}); } catch { res({}); } }); req.on('error', rej);
});
const send = (res: http.ServerResponse, code: number, data: unknown) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };

const routes: Record<string, (ctx: Ctx, body: any) => Promise<unknown>> = {
  'GET /api/state': ctx => getMe(ctx.tgId),
  'POST /api/register': register,
  'POST /api/join': join,
  'POST /api/op': op,
};

http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  try {
    if (req.method === 'POST' && url.pathname === HOOK) {
      const body = await readBody(req); send(res, 200, { ok: true });
      onUpdate(body).catch(e => console.error('update', e));
      return;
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
});
