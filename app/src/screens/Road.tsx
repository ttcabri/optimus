import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { myPartDone, nodeComplete, other, themeComplete, type RoadEntry, type State, type UID } from '../logic';
import { KIND_META, NODE_BY_ID, ROAD, THEME_BY_ID, THEME_OF, type RoadNode, type Theme } from '../data/road';
import { ACH_BY_ID } from '../data/achievements';
import { BackLink, Screen, useNav } from '../ui';
import { useToast } from '../App';

// ---------- Прогресс ----------
export function roadProgress(s: State) {
  let theme = ROAD[0]; let ti = 0;
  for (let i = 0; i < ROAD.length; i++) { theme = ROAD[i]; ti = i; if (!s.chests?.[ROAD[i].id]) break; }
  const allDone = ROAD.every(t => s.chests?.[t.id]);
  const next = theme.nodes.find(n => !myPartDone(s, n.id, s.me));
  const done = theme.nodes.filter(n => nodeComplete(s, n.id)).length;
  return { theme, ti, next, done, allDone, chestReady: themeComplete(s, theme.id) && !s.chests?.[theme.id] };
}
const themeUnlocked = (s: State, i: number) => i === 0 || !!s.chests?.[ROAD[i - 1].id];
function nodeUnlocked(s: State, t: Theme, idx: number) {
  return t.nodes.slice(0, idx).every(n => nodeComplete(s, n.id) || myPartDone(s, n.id, s.me));
}

// ---------- Карточка на главной ----------
export function RoadCard() {
  const { s, partner } = useStore();
  const { go } = useNav();
  const p = roadProgress(s);
  const t = p.theme;
  const waiting = !p.next && !p.chestReady && !p.allDone;
  const label = p.allDone ? 'Путь пройден 💍' : p.chestReady ? 'Открыть сундук 🎁' : p.next ? `${KIND_META[p.next.kind].icon} ${p.next.title}` : `Ждём ${partner?.name ?? 'партнёра'}`;
  return (
    <button className="card col" style={{ background: t.color, color: '#fff', textAlign: 'left', gap: 10 }} onClick={() => go('road')}>
      <div className="row-between">
        <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.9 }}>НАШ ПУТЬ · ТЕМА {p.ti + 1} ИЗ {ROAD.length}</span>
        <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.9 }}>{p.done}/{t.nodes.length}</span>
      </div>
      <span style={{ fontSize: 24, fontWeight: 700 }}>{t.title}</span>
      <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,.3)' }}><div style={{ width: `${(p.done / t.nodes.length) * 100}%`, height: 8, borderRadius: 4, background: '#fff' }} /></div>
      <div style={{ background: '#fff', color: waiting ? '#8E8E93' : '#1C1C1E', borderRadius: 14, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 17, boxShadow: '0 4px 0 rgba(0,0,0,.15)' }}>{label}</div>
    </button>
  );
}

// ---------- Экран пути ----------
const OFFS = [0, 60, 90, 60, 0, -60, -90, -60];

export function RoadScreen() {
  const { s, actions } = useStore();
  const { go } = useNav();
  const toast = useToast();
  const p = roadProgress(s);
  const cur = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setTimeout(() => cur.current?.scrollIntoView({ block: 'center' }), 50); return () => clearTimeout(t); }, []);
  const badges = ROAD.filter(t => s.chests?.[t.id]);

  const openChest = async (t: Theme) => {
    await actions.openChest(t.id);
    toast('Сундук открыт: +50 искр, +100 XP');
    go('recap:' + t.id);
  };

  return (
    <Screen>
      <BackLink label="Главная" />
      <h1 className="large">Наш путь</h1>
      {badges.length > 0 && (
        <div className="card row" style={{ gap: 10, flexWrap: 'wrap' }}>
          <span className="cap" style={{ width: '100%' }}>Значки пары</span>
          {badges.map(t => <button key={t.id} onClick={() => go('recap:' + t.id)} className="col" style={{ alignItems: 'center', gap: 2, width: 60 }}><span style={{ fontSize: 30 }}>{t.badge}</span><span style={{ fontSize: 11, color: '#8E8E93' }}>{t.badgeName}</span></button>)}
        </div>
      )}
      {ROAD.map((t, ti) => {
        const open = themeUnlocked(s, ti);
        const done = t.nodes.filter(n => nodeComplete(s, n.id)).length;
        const chestOpen = !!s.chests?.[t.id];
        const ready = themeComplete(s, t.id) && !chestOpen;
        return (
          <div key={t.id} className="col" style={{ gap: 14, opacity: open ? 1 : 0.5 }}>
            <div className="card" style={{ background: open ? t.color : '#C7C7CC', color: '#fff' }}>
              <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.9 }}>ТЕМА {ti + 1}{open ? ` · ${done} из ${t.nodes.length}` : ' · закрыта'}</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{t.title}</div>
              <div style={{ fontSize: 14, opacity: 0.9 }}>{open ? t.sub : 'Откроется после сундука прошлой темы'}</div>
            </div>
            {open && (
              <div className="col" style={{ alignItems: 'center', gap: 18, padding: '6px 0 10px' }}>
                {t.nodes.map((n, i) => {
                  const complete = nodeComplete(s, n.id);
                  const mine = myPartDone(s, n.id, s.me);
                  const unlocked = nodeUnlocked(s, t, i);
                  const isCur = unlocked && !mine && !complete && p.next?.id === n.id;
                  const bg = complete ? t.color : mine ? '#FFCC00' : unlocked ? '#fff' : '#E5E5EA';
                  const sz = isCur ? 76 : 64;
                  return (
                    <div key={n.id} ref={isCur ? cur : undefined} className="col" style={{ alignItems: 'center', gap: 6, transform: `translateX(${OFFS[i % OFFS.length]}px)` }}>
                      <button disabled={!unlocked} onClick={() => go('node:' + n.id)} aria-label={n.title}
                        style={{ width: sz, height: sz, borderRadius: sz / 2, background: bg, fontSize: isCur ? 32 : 26, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 6px 0 ${complete ? 'rgba(0,0,0,.22)' : '#D1D1D6'}`, border: isCur ? `4px solid ${t.color}` : 'none', color: '#fff' }}>
                        {complete ? '✓' : unlocked ? KIND_META[n.kind].icon : '🔒'}
                      </button>
                      <span style={{ fontSize: 13, fontWeight: isCur ? 700 : 500, color: unlocked ? '#1C1C1E' : '#8E8E93', maxWidth: 140, textAlign: 'center' }}>
                        {n.title}{mine && !complete ? ' · ждём' : ''}
                      </span>
                    </div>
                  );
                })}
                <button className="col" disabled={!ready && !chestOpen} onClick={() => chestOpen ? go('recap:' + t.id) : openChest(t)} style={{ alignItems: 'center', gap: 6 }}>
                  <div
                    style={{ width: 84, height: 84, borderRadius: 24, background: chestOpen ? '#fff' : ready ? '#FF9500' : '#E5E5EA', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 0 rgba(0,0,0,.15)' }}>
                    {chestOpen ? t.badge : '🎁'}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: ready ? '#FF9500' : '#8E8E93' }}>{chestOpen ? 'Итоги темы' : ready ? 'Открыть сундук!' : 'Сундук темы'}</span>
                </button>
              </div>
            )}
          </div>
        );
      })}
      <div className="card" style={{ textAlign: 'center', color: '#8E8E93' }}>💍 В конце пути: ваша свадьба. А потом новые главы.</div>
    </Screen>
  );
}

// ---------- Кружок ----------
function Chips({ options, value, onPick, disabled }: { options: string[]; value?: number; onPick: (i: number) => void; disabled?: boolean }) {
  return (
    <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
      {options.map((o, i) => <button key={i} disabled={disabled} className={'chip' + (value === i ? ' on' : '')} onClick={() => onPick(i)}>{o}</button>)}
    </div>
  );
}

export function NodeScreen({ id }: { id: string }) {
  const { s, partner, actions } = useStore();
  const { go, back } = useNav();
  const toast = useToast();
  const n = NODE_BY_ID[id];
  if (!n) return <Screen><BackLink label="Путь" /><p>Шаг не найден</p></Screen>;
  const t = THEME_OF[id];
  const pn = partner?.name ?? 'Партнёр';
  const r = s.road?.[id] ?? {};
  const mine = r[s.me]; const his = r[other(s.me)];
  const complete = nodeComplete(s, id);
  const save = async (e: Partial<RoadEntry>, msg?: string) => {
    await actions.roadSave(id, e);
    if (msg) toast(msg);
  };

  return (
    <Screen>
      <BackLink label="Путь" />
      <div className="col" style={{ gap: 4 }}>
        <span className="cap" style={{ color: t.color }}>{KIND_META[n.kind].icon} {KIND_META[n.kind].name} · {t.title}</span>
        <h1 className="large">{n.title}</h1>
      </div>
      {n.kind === 'q' && <QNode n={n} mine={mine} his={his} pn={pn} complete={complete} save={save} />}
      {n.kind === 'guess' && <GuessNode n={n} mine={mine} his={his} pn={pn} complete={complete} save={save} />}
      {n.kind === 'pairs' && <PairsNode n={n} mine={mine} his={his} pn={pn} complete={complete} save={save} />}
      {n.kind === 'truths' && <TruthsNode n={n} mine={mine} his={his} pn={pn} complete={complete} save={save} />}
      {n.kind === 'deed' && <DeedNode n={n} mine={mine} his={his} pn={pn} complete={complete} save={save} />}
      {n.kind === 'date' && <DateNode n={n} />}
      {complete && <button className="btn green" onClick={back}>✓ Готово · к пути</button>}
      {!complete && myPartDone(s, id, s.me) && n.kind !== 'date' && (
        <div className="card" style={{ background: '#FFF8DB', color: '#7A5A00' }}>Твоя часть готова. Кружок загорится, когда ответит {pn}. Можно идти дальше по пути.</div>
      )}
      {!complete && myPartDone(s, id, s.me) && <button className="btn gray" onClick={() => go('road')}>К пути</button>}
    </Screen>
  );
}

type P = { n: RoadNode; mine?: RoadEntry; his?: RoadEntry; pn: string; complete: boolean; save: (e: Partial<RoadEntry>, msg?: string) => Promise<void> };

function QNode({ n, mine, his, pn, complete, save }: P) {
  const [text, setText] = useState(mine?.text ?? '');
  return (
    <>
      <div className="card" style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.3 }}>{n.text}</div>
      {!complete ? (
        <>
          <textarea className="field" rows={4} style={{ height: 'auto', padding: 14 }} placeholder="Твой ответ" value={text} maxLength={1000} onChange={e => setText(e.target.value)} />
          <button className="btn primary" disabled={!text.trim() || text.trim() === mine?.text} onClick={() => save({ text }, mine?.text ? 'Ответ обновлён' : 'Ответ сохранён')}>{mine?.text ? 'Обновить ответ' : 'Ответить'}</button>
          {!mine?.text && <span className="sub">{his?.text ? `${pn} уже ответил(а). Ответ откроется, когда ответишь ты.` : `Ответ ${pn} увидишь, когда ответите оба.`}</span>}
        </>
      ) : (
        <>
          <Bubble who="Ты" text={mine!.text!} />
          <Bubble who={pn} text={his!.text!} other />
        </>
      )}
    </>
  );
}

function Bubble({ who, text, other: o }: { who: string; text: string; other?: boolean }) {
  return (
    <div className="card col" style={{ gap: 4, background: o ? '#fff' : '#E8F1FF' }}>
      <span className="cap">{who}</span>
      <span style={{ fontSize: 17, whiteSpace: 'pre-wrap' }}>{text}</span>
    </div>
  );
}

function GuessNode({ n, mine, his, pn, complete, save }: P) {
  const [pick, setPick] = useState<number | undefined>(mine?.pick);
  const [guess, setGuess] = useState<number | undefined>(mine?.guess);
  const o = n.options!;
  if (complete) {
    const hit = mine!.guess === his!.pick; const hitHim = his!.guess === mine!.pick;
    return (
      <>
        <div className="card" style={{ fontSize: 18, fontWeight: 600 }}>{n.text}</div>
        <Reveal label={`${pn} выбрал(а)`} value={o[his!.pick!]} note={`Твоя догадка: ${o[mine!.guess!]}`} ok={hit} />
        <Reveal label="Ты выбрал(а)" value={o[mine!.pick!]} note={`${pn} думал(а): ${o[his!.guess!]}`} ok={hitHim} />
      </>
    );
  }
  return (
    <>
      <div className="card col" style={{ gap: 12 }}>
        <span style={{ fontSize: 18, fontWeight: 600 }}>{n.text}</span>
        <span className="cap">Про себя</span>
        <Chips options={o} value={pick} onPick={setPick} />
      </div>
      <div className="card col" style={{ gap: 12 }}>
        <span style={{ fontSize: 18, fontWeight: 600 }}>А что выберет {pn}?</span>
        <Chips options={o} value={guess} onPick={setGuess} />
      </div>
      <button className="btn primary" disabled={pick === undefined || guess === undefined || (pick === mine?.pick && guess === mine?.guess)} onClick={() => save({ pick, guess }, 'Ответ сохранён')}>{mine ? 'Обновить' : 'Готово'}</button>
      {!mine && <span className="sub">Ответы откроются, когда пройдёте оба. За точную догадку +5 искр.</span>}
    </>
  );
}

function Reveal({ label, value, note, ok }: { label: string; value: string; note: string; ok: boolean }) {
  return (
    <div className="card col" style={{ gap: 4, background: ok ? '#E3F6E8' : '#fff' }}>
      <span className="cap">{label}</span>
      <span style={{ fontSize: 20, fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: 15, color: ok ? '#1A7F37' : '#8E8E93' }}>{note} {ok ? '✓ угадано' : '✗ мимо'}</span>
    </div>
  );
}

function PairsNode({ n, mine, his, pn, complete, save }: P) {
  const ps = n.pairs!;
  const [picks, setPicks] = useState<(number | undefined)[]>(mine?.picks ?? ps.map(() => undefined));
  const [guesses, setGuesses] = useState<(number | undefined)[]>(mine?.guesses ?? ps.map(() => undefined));
  const set = (arr: (number | undefined)[], fn: (a: (number | undefined)[]) => void, i: number, v: number) => { const c = [...arr]; c[i] = v; fn(c); };
  if (complete) {
    const hits = mine!.guesses!.filter((g, i) => g === his!.picks![i]).length;
    return (
      <>
        <div className="card" style={{ fontSize: 17, fontWeight: 600 }}>Ты угадал(а) {hits} из {ps.length}</div>
        <div className="group">
          {ps.map((p, i) => (
            <div key={i} className="cell" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: 15 }}>Ты: <b>{p[mine!.picks![i]]}</b></span>
              <span style={{ fontSize: 15, color: mine!.guesses![i] === his!.picks![i] ? '#1A7F37' : '#1C1C1E' }}>{pn}: <b>{p[his!.picks![i]]}</b>{mine!.picks![i] === his!.picks![i] ? ' 💞' : ''}</span>
            </div>
          ))}
        </div>
        <span className="sub">💞 значит, вы выбрали одно и то же</span>
      </>
    );
  }
  const ready = picks.every(x => x !== undefined) && guesses.every(x => x !== undefined);
  return (
    <>
      <span className="h3">Что выбираешь ты?</span>
      {ps.map((p, i) => <div key={i} className="seg" style={{ gridTemplateColumns: '1fr 1fr' }}>{p.map((x, j) => <button key={j} className={picks[i] === j ? 'on' : ''} onClick={() => set(picks, setPicks, i, j)}>{x}</button>)}</div>)}
      <span className="h3" style={{ marginTop: 8 }}>А что выберет {pn}?</span>
      {ps.map((p, i) => <div key={i} className="seg" style={{ gridTemplateColumns: '1fr 1fr' }}>{p.map((x, j) => <button key={j} className={guesses[i] === j ? 'on' : ''} onClick={() => set(guesses, setGuesses, i, j)}>{x}</button>)}</div>)}
      <button className="btn primary" disabled={!ready} onClick={() => save({ picks: picks as number[], guesses: guesses as number[] }, 'Ответ сохранён')}>{mine ? 'Обновить' : 'Готово'}</button>
    </>
  );
}

function TruthsNode({ n, mine, his, pn, complete, save }: P) {
  const [items, setItems] = useState<string[]>(['', '', '']);
  const [lie, setLie] = useState<number | undefined>();
  const wrote = (mine?.items?.length ?? 0) === 3;
  const hisWrote = (his?.items?.length ?? 0) === 3;
  if (complete) {
    return (
      <>
        <TruthReveal who={pn} e={his!} guess={mine!.lieGuess!} guesser="Ты" />
        <TruthReveal who="Ты" e={mine!} guess={his!.lieGuess!} guesser={pn} />
      </>
    );
  }
  if (!wrote) {
    return (
      <>
        <div className="card" style={{ fontSize: 16 }}>{n.text}</div>
        {items.map((v, i) => (
          <div key={i} className="row" style={{ gap: 8 }}>
            <input className="field" style={{ flex: 1 }} placeholder={`Факт ${i + 1}`} value={v} maxLength={200} onChange={e => { const c = [...items]; c[i] = e.target.value; setItems(c); }} />
            <button className="chip" style={{ background: lie === i ? '#FF3B30' : '#fff', color: lie === i ? '#fff' : '#1C1C1E', height: 50, borderRadius: 14 }} onClick={() => setLie(i)}>Ложь</button>
          </div>
        ))}
        <button className="btn primary" disabled={items.some(x => !x.trim()) || lie === undefined} onClick={() => save({ items, lie }, 'Сохранено')}>Готово</button>
        <span className="sub">Отметь кнопкой «Ложь» выдуманный факт. После сохранения поменять нельзя.</span>
      </>
    );
  }
  if (!hisWrote) return <div className="card sub">Твои факты сохранены. Когда {pn} напишет свои, вернись сюда и найди ложь.</div>;
  return (
    <>
      <span className="h3">Где ложь у {pn}?</span>
      {his!.items!.map((x, i) => <button key={i} className="opt" style={{ textAlign: 'left', fontSize: 17 }} onClick={() => save({ lieGuess: i }, 'Ответ принят')}>{x}</button>)}
    </>
  );
}

function TruthReveal({ who, e, guess, guesser }: { who: string; e: RoadEntry; guess: number; guesser: string }) {
  return (
    <div className="card col" style={{ gap: 8 }}>
      <span className="cap">{who === 'Ты' ? 'Твои факты' : `Факты: ${who}`} · {guesser} {guess === e.lie ? 'нашёл(ла) ложь ✓' : 'не угадал(а)'}</span>
      {e.items!.map((x, i) => <div key={i} style={{ fontSize: 16, padding: '8px 12px', borderRadius: 12, background: i === e.lie ? '#FFE5E3' : '#F2F2F7' }}>{i === e.lie ? '🎭 ' : '✓ '}{x}</div>)}
    </div>
  );
}

function DeedNode({ n, mine, his, pn, complete, save }: P) {
  return (
    <>
      <div className="card" style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}>{n.text}</div>
      {n.tip && <div className="card" style={{ background: '#FFF8DB' }}>💡 {n.tip}</div>}
      <div className="group">
        <div className="cell"><span className="cell-main">Ты</span><span>{mine?.done ? '✓ сделали' : '—'}</span></div>
        <div className="cell"><span className="cell-main">{pn}</span><span>{his?.done ? '✓ сделали' : '—'}</span></div>
      </div>
      {!complete && !mine?.done && <button className="btn green" onClick={() => save({ done: true }, 'Отмечено')}>Мы сделали</button>}
      {!complete && mine?.done && <span className="sub">Ждём, когда отметит {pn}.</span>}
    </>
  );
}

function DateNode({ n }: { n: RoadNode }) {
  const { s } = useStore();
  const { go } = useNav();
  const a = ACH_BY_ID[n.achId!];
  const active = s.dates.find(d => d.achId === n.achId && d.status === 'active');
  const done = nodeComplete(s, n.id);
  return (
    <>
      <div className="card col" style={{ gap: 6 }}>
        <span style={{ fontSize: 20, fontWeight: 700 }}>{a.name}</span>
        <span style={{ fontSize: 16, color: '#3A3A3C' }}>{a.desc}</span>
      </div>
      <div className="card sub">Это свидание вживую. Внутри подсказки, чек-лист и фото, которые попадут в альбом.</div>
      {done ? <div className="card" style={{ background: '#E3F6E8', color: '#1A7F37', fontWeight: 600 }}>✓ Вы это сделали</div>
        : active ? <button className="btn primary" onClick={() => go('date:' + active.id)}>Продолжить свидание</button>
        : <button className="btn primary" onClick={() => go('quest:' + n.achId)}>Открыть свидание</button>}
    </>
  );
}

// ---------- Итоги темы (сундук) ----------
export function RecapScreen({ id }: { id: string }) {
  const { s, partner } = useStore();
  const t = THEME_BY_ID[id];
  if (!t) return <Screen><BackLink label="Путь" /></Screen>;
  const pn = partner?.name ?? 'Партнёр';
  const me = s.me; const ot: UID = other(me);
  let hits = 0, tries = 0, same = 0;
  const lines: { title: string; mine: string; his: string }[] = [];
  for (const n of t.nodes) {
    const r = s.road?.[n.id]; const a = r?.[me], b = r?.[ot];
    if (!a || !b) continue;
    if (n.kind === 'q') lines.push({ title: n.text!, mine: a.text!, his: b.text! });
    if (n.kind === 'guess') { tries += 2; hits += Number(a.guess === b.pick) + Number(b.guess === a.pick); same += Number(a.pick === b.pick); lines.push({ title: n.text!, mine: n.options![a.pick!], his: n.options![b.pick!] }); }
    if (n.kind === 'pairs') n.pairs!.forEach((_p, i) => { tries += 2; hits += Number(a.guesses![i] === b.picks![i]) + Number(b.guesses![i] === a.picks![i]); same += Number(a.picks![i] === b.picks![i]); });
    if (n.kind === 'truths' && a.items && b.items) { tries += 2; hits += Number(a.lieGuess === b.lie) + Number(b.lieGuess === a.lie); }
  }
  return (
    <Screen>
      <BackLink label="Путь" />
      <div className="col" style={{ alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 80 }}>{t.badge}</span>
        <span className="cap">Значок пары «{t.badgeName}»</span>
        <h1 className="large" style={{ textAlign: 'center' }}>{t.title}</h1>
      </div>
      <div className="grid2">
        <div className="card col" style={{ gap: 4 }}><span className="cap">Угадали</span><span style={{ fontSize: 28, fontWeight: 700 }}>{hits} из {tries}</span></div>
        <div className="card col" style={{ gap: 4 }}><span className="cap">Совпали</span><span style={{ fontSize: 28, fontWeight: 700 }}>{same} 💞</span></div>
      </div>
      <span className="h2">Что вы узнали друг о друге</span>
      {lines.map((l, i) => (
        <div key={i} className="card col" style={{ gap: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: '#8E8E93' }}>{l.title}</span>
          <span style={{ fontSize: 16 }}><b>Ты:</b> {l.mine}</span>
          <span style={{ fontSize: 16 }}><b>{pn}:</b> {l.his}</span>
        </div>
      ))}
      <div className="card sub">Скоро здесь появится разбор темы от помощника пары.</div>
    </Screen>
  );
}
