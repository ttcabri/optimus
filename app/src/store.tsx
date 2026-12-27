import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { applyOp, COLORS, fresh, other, uid, type Good, type Op, type Place, type State, type UID, type User, type Wish, type Idea, type Shelf, type RoadEntry } from './logic';

export * from './logic';

const KEY = 'vdvoem-v1';
const tg = (window as any).Telegram?.WebApp;
export const SERVER: boolean = !!tg?.initData;
export const startCode: string = (tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('code') || '').toUpperCase();

const loadLocal = (): State => {
  try { const s = localStorage.getItem(KEY); if (s) return { ...fresh(), ...JSON.parse(s) }; } catch { /* empty */ }
  return fresh();
};

export async function api(path: string, body?: unknown) {
  const r = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'content-type': 'application/json', 'x-init-data': tg?.initData ?? '' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Ошибка сервера');
  return j;
}

type Remote = { slot: UID | null; state: State | null; bot?: string };

function makeActions(dispatch: (op: Op) => Promise<unknown>, setLocal: (fn: (d: State) => void) => void) {
  return {
    // local demo only
    register: (name: string) => setLocal(d => { d.users.a = { id: 'a', name, color: COLORS.a }; d.me = 'a'; }),
    addPartner: (name: string) => setLocal(d => { d.users.b = { id: 'b', name, color: COLORS.b }; }),
    switchUser: () => setLocal(d => { if (d.users.b) d.me = other(d.me); }),
    reset: () => { try { localStorage.removeItem(KEY); } catch { /* empty */ } location.reload(); },
    // shared ops
    setStart: (iso: string) => dispatch({ t: 'setStart', iso }),
    roadSave: (node: string, e: Partial<RoadEntry>) => dispatch({ t: 'roadSave', node, e }),
    openChest: (theme: string) => dispatch({ t: 'openChest', theme }),
    examDone: (theme: string, score: number, total: number) => dispatch({ t: 'examDone', theme, score, total }),
    missionDone: (week: string) => dispatch({ t: 'missionDone', week }),
    chStart: (id: number) => dispatch({ t: 'chStart', id }),
    chDay: (day: string) => dispatch({ t: 'chDay', day }),
    toggleAdult: () => dispatch({ t: 'toggleAdult' }),
    startQuest: (achId: string, place?: Place): string => { const id = uid(); dispatch({ t: 'startQuest', id, achId, place }); return id; },
    toggleStep: (id: string, i: number) => dispatch({ t: 'toggleStep', id, i }),
    setWhen: (id: string, when: string) => dispatch({ t: 'setWhen', id, when }),
    setSpent: (id: string, v: number) => dispatch({ t: 'setSpent', id, v }),
    rate: (id: string, v: number) => dispatch({ t: 'rate', id, v }),
    cancelDate: (id: string) => dispatch({ t: 'cancelDate', id }),
    confirmDate: (id: string) => dispatch({ t: 'confirmDate', id }),
    checkAuto: () => dispatch({ t: 'checkAuto' }),
    addWish: (w: Omit<Wish, 'id' | 'bookedBy' | 'done'>) => dispatch({ t: 'addWish', w: { ...w, id: uid(), bookedBy: null, done: false } }),
    removeWish: (id: string) => dispatch({ t: 'removeWish', id }),
    bookWish: (id: string) => dispatch({ t: 'bookWish', id }),
    fulfillWish: (id: string) => dispatch({ t: 'fulfillWish', id }),
    addGood: (g: Omit<Good, 'id'>) => dispatch({ t: 'addGood', g: { ...g, id: uid() } }),
    removeGood: (id: string) => dispatch({ t: 'removeGood', id }),
    buyGood: (seller: UID, goodId: string) => dispatch({ t: 'buyGood', seller, goodId, couponId: uid() }),
    completeCoupon: (id: string) => dispatch({ t: 'completeCoupon', id }),
    answer: (qid: string, opts: number[]) => dispatch({ t: 'answer', qid, opts }),
    answerText: (key: string, value: string) => dispatch({ t: 'answerText', key, value }),
    qotd: (day: string, text: string) => dispatch({ t: 'qotd', day, text }),
    addJar: (title: string, target: number) => dispatch({ t: 'addJar', id: uid(), title, target }),
    putJar: (id: string, amount: number) => dispatch({ t: 'putJar', id, amount }),
    addIdea: (idea: Omit<Idea, 'by' | 'likes' | 'at'>) => dispatch({ t: 'addIdea', idea }),
    setIdeaShelf: (id: string, shelf: Shelf) => dispatch({ t: 'setIdeaShelf', id, shelf }),
    likeIdea: (id: string) => dispatch({ t: 'likeIdea', id }),
    setSheet: (key: string, value: string) => dispatch({ t: 'setSheet', key, value }),
    removeIdea: (id: string) => dispatch({ t: 'removeIdea', id }),
    removeJar: (id: string) => dispatch({ t: 'removeJar', id }),
    logDate: (day: string, text: string, achIds: string[], ideaId?: string): { id: string; done: Promise<unknown> } => { const id = uid(); const done = dispatch({ t: 'logDate', id, day, text, achIds, ideaId }); return { id, done }; },
    toggleFirst: (id: string) => dispatch({ t: 'toggleFirst', id }),
    mark: (kind: 'date' | 'intim' | 'fight') => dispatch({ t: 'mark', id: uid(), kind }),
    unmark: (id: string) => dispatch({ t: 'unmark', id }),
    peaceOffer: () => dispatch({ t: 'peaceOffer' }),
    peaceAccept: () => dispatch({ t: 'peaceAccept' }),
  };
}

type Ctx = {
  s: State;
  me: User; partner?: User;
  actions: ReturnType<typeof makeActions>;
  server: boolean;
  ready: boolean;
  registered: boolean;
  bot?: string;
  error: string | null;
  join: (code: string, name: string) => Promise<void>;
  registerRemote: (name: string) => Promise<void>;
};

const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(() => (SERVER ? fresh('') : loadLocal()));
  const [ready, setReady] = useState(!SERVER);
  const [registered, setRegistered] = useState(!SERVER);
  const [bot, setBot] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const slot = useRef<UID>('a');
  const pending = useRef(0);
  const chain = useRef<Promise<unknown>>(Promise.resolve());

  const take = (r: Remote) => {
    if (r.bot) setBot(r.bot);
    if (!r.slot || !r.state) { setRegistered(false); setReady(true); return; }
    slot.current = r.slot;
    setRegistered(true); setReady(true);
    if (pending.current === 0) setS({ ...fresh(''), ...r.state, me: r.slot });
  };

  useEffect(() => { if (!SERVER) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* empty */ } } }, [s]);

  useEffect(() => {
    if (!SERVER) return;
    tg.ready?.(); tg.expand?.();
    const pull = () => api('/api/state').then(take).catch(e => { setError(e.message); setReady(true); });
    pull();
    const t = setInterval(() => { if (document.visibilityState === 'visible' && pending.current === 0) pull(); }, 4000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line

  const setLocal = (fn: (d: State) => void) => setS(prev => { const d = structuredClone(prev); fn(d); return d; });

  const dispatch = (op: Op): Promise<unknown> => {
    setS(prev => { const d = structuredClone(prev); applyOp(d, d.me, op); return d; });
    if (!SERVER) return Promise.resolve();
    pending.current++;
    chain.current = chain.current.then(() => api('/api/op', { op }))
      .then(r => { pending.current--; take(r); })
      .catch(e => { pending.current--; setError(e.message); });
    return chain.current;
  };

  const [actions] = useState(() => makeActions(dispatch, setLocal));

  const registerRemote = async (name: string) => { setError(null); take(await api('/api/register', { name })); };
  const join = async (code: string, name: string) => { setError(null); take(await api('/api/join', { code, name })); };

  const me = s.users[s.me] ?? { id: s.me, name: '', color: COLORS[s.me] };
  const partner = s.users[other(s.me)];
  return <C.Provider value={{ s, me, partner, actions, server: SERVER, ready, registered, bot, error, join, registerRemote }}>{children}</C.Provider>;
}

export const useStore = () => useContext(C)!;
