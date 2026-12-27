import { RoadCard, EventCard, MissionCard, ChallengeCard, WrappedCard } from './Road';
import { useState } from 'react';
import { daysTogether, levelOf, other, streakWeeks, useStore, XP_PER_LEVEL } from '../store';
import { ACHIEVEMENTS, ACH_BY_ID, CATS, TIERS, catColor, type CatId } from '../data/achievements';
import { questionsFor } from '../data/quiz';
import { dayKey, qotdFor } from '../data/qotd';
import { AWARDS } from '../data/awards';
import { PATH, PATH_IDS, pathState } from '../data/path';
import { QuestPhotos } from './Album';
import { usePhotos } from '../photos';
import { Avatar, BackLink, Icon, Medal, Screen, Spark, Tile, plural, useNav } from '../ui';
import { useToast } from '../App';

const visibleCats = (adult: boolean) => CATS.filter(c => (adult || c.id !== 'adult') && c.id !== 'secret');

export function Main() {
  const { s, me, partner } = useStore();
  const { go } = useNav();
  const lv = levelOf(s.xp);
  const days = daysTogether(s);
  const doneDates = s.dates.filter(d => d.status === 'done').length;
  const active = s.dates.filter(d => d.status === 'active');
  const streak = streakWeeks(s);
  const QS = questionsFor(s.adultOn);
  const answered = QS.filter(q => q.key ? s.quizText?.[s.me]?.[q.key] : s.quiz[s.me]?.[q.id]?.length).length;
  const total = QS.length;
  const circ = 2 * Math.PI * 40;
  const today = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen tabs>
      <div className="row-between" style={{ alignItems: 'flex-end', marginTop: 8 }}>
        <div className="col" style={{ gap: 2 }}>
          <span className="cap">{today}</span>
          <h1 className="large">Мы</h1>
        </div>
        <button className="row" style={{ gap: 0 }} onClick={() => go('settings')} aria-label="Профиль и настройки">
          <Avatar name={me.name} color={me.color} ring />
          {partner && <div style={{ marginLeft: -10 }}><Avatar name={partner.name} color={partner.color} ring /></div>}
        </button>
      </div>

      <WrappedCard />
      <EventCard />
      <RoadCard />
      <MissionCard />
      <ChallengeCard />

      <div className="card dark" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="40" fill="none" stroke="#3A1420" strokeWidth="12" />
          <circle cx="48" cy="48" r="40" fill="none" stroke="#FF2D55" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(lv.inLevel / XP_PER_LEVEL) * circ} ${circ}`} transform="rotate(-90 48 48)" />
          <text x="48" y="57" textAnchor="middle" fontSize="28" fontWeight="700" fill="#fff">{lv.lvl}</text>
        </svg>
        <div className="col" style={{ gap: 4 }}>
          <span className="cap" style={{ color: '#FF2D55' }}>Титул пары</span>
          <span style={{ fontSize: 22, fontWeight: 700 }}>{lv.name}</span>
          <span style={{ fontSize: 15, color: '#AEAEB2' }}>{lv.inLevel} из {XP_PER_LEVEL} XP до уровня {lv.lvl + 1}</span>
        </div>
      </div>

      <div className="grid2">
        <Stat label="Вместе" color="#FF2D55" value={days} unit={plural(days, 'день', 'дня', 'дней')} />
        <Stat label="Свидания" color="#AF52DE" value={doneDates} />
        <Stat label="Серия" color="#FF9500" value={streak} unit={plural(streak, 'неделя', 'недели', 'недель')} />
        <button className="card" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }} onClick={() => go('wallet')}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#FF9500' }}>Искры</span>
          <span className="row" style={{ gap: 6, fontSize: 32, fontWeight: 700 }}><Spark size={24} />{s.sparks[s.me]}</span>
        </button>
      </div>

      {active.length > 0 && (
        <div className="col">
          <span className="h2">В процессе</span>
          <div className="group">
            {active.map(d => {
              const a = ACH_BY_ID[d.achId];
              const wait = d.confirm[s.me] ? 'Ждём подтверждения партнёра' : d.place ? d.place.name : 'Нажми, чтобы продолжить';
              return (
                <button key={d.id} className="cell" onClick={() => go('date:' + d.id)}>
                  <Tile icon={a.icon} color={catColor(a.cat)} />
                  <div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{a.name}</span><span className="cell-sub">{wait}</span></div>
                  <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="#C7C7CC" strokeWidth="2" aria-hidden="true"><path d="M1 1l6 6-6 6" /></svg>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button className="btn primary" style={{ height: 60, fontSize: 18, borderRadius: 18 }} onClick={() => go('log')}>
        <Icon name="plus" size={22} color="#fff" width={2.6} />Отметить свидание
      </button>

      <QotdCard />

      <button className="card row" style={{ gap: 14, textAlign: 'left' }} onClick={() => go('ai')}>
        <Tile icon="heart" color="#AF52DE" size={48} />
        <div className="cell-main"><span className="h3">Помощник пары</span><span className="sub">Поговорить наедине и получить совет</span></div>
        <span style={{ fontSize: 22, color: '#C7C7CC' }}>›</span>
      </button>

      <div className="col">
        <span className="h2">Анкета пары</span>
        <button className="card row" style={{ gap: 14, textAlign: 'left' }} onClick={() => go(answered < total ? 'quiz' : 'quizres')}>
          <Tile icon="list" color="#007AFF" size={48} />
          <div className="cell-main" style={{ gap: 6 }}>
            <span className="h3">{answered < total ? `Ответов: ${answered} из ${total}` : 'Анкета заполнена'}</span>
            <div className="bar"><div style={{ width: `${(answered / total) * 100}%`, background: '#007AFF' }} /></div>
          </div>
          <span style={{ color: '#007AFF', fontWeight: 600 }}>{answered < total ? 'Дальше' : 'Итоги'}</span>
        </button>
      </div>

    </Screen>
  );
}

function Stat({ label, color, value, unit }: { label: string; color: string; value: number; unit?: string }) {
  return (
    <div className="card col" style={{ gap: 6 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color }}>{label}</span>
      <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.5 }}>{value} {unit && <span style={{ fontSize: 17, fontWeight: 600, color: '#8E8E93' }}>{unit}</span>}</span>
    </div>
  );
}

function qotdStreak(q: Record<string, Partial<Record<string, string>>>) {
  let n = 0; const d = new Date();
  if (!(q[dayKey(d)]?.a && q[dayKey(d)]?.b)) d.setDate(d.getDate() - 1);
  while (q[dayKey(d)]?.a && q[dayKey(d)]?.b) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function MarksCard() {
  const { s, actions } = useStore();
  const toast = useToast();
  const kinds = [['date', 'Свидание', 'heart', '#FF2D55'], ['fight', 'Поссорились', 'bolt', '#8E8E93'], ...(s.adultOn ? [['intim', 'Близость', 'flame', '#1C1C1E']] : [])] as const;
  const last = (s.log ?? []).find(l => l.by === s.me && l.kind !== 'peace' && Date.now() - new Date(l.at).getTime() < 86400000);
  const name: Record<string, string> = { date: 'Свидание', fight: 'Ссора', intim: 'Близость' };
  return (
    <div className="card col" style={{ gap: 10 }}>
      <span className="cap">Отметить</span>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${kinds.length}, minmax(0,1fr))`, gap: 8 }}>
        {kinds.map(([k, label, icon, color]) => (
          <button key={k} className="col" style={{ alignItems: 'center', gap: 6, padding: '10px 4px', borderRadius: 14, background: '#F2F2F7' }}
            onClick={() => { actions.mark(k as 'date' | 'fight' | 'intim'); toast(k === 'fight' ? 'Отмечено. Мирилка ждёт в разделе «Вместе»' : 'Отмечено'); }}>
            <Icon name={icon} size={22} color={color} /><span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
          </button>
        ))}
      </div>
      {last && <button className="sub" style={{ textAlign: 'left', color: '#007AFF' }} onClick={() => actions.unmark(last.id)}>Отменить последнюю отметку: {name[last.kind]}</button>}
      <span className="sub">Один тап. Нужно для серий и ачивок. Видите только вы двое.</span>
    </div>
  );
}

export function PathCard() {
  const { s } = useStore();
  const { go } = useNav();
  const p = pathState(s.achDone, daysTogether(s));
  const left = Math.max(0, p.need - p.got);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row-between"><span className="h2">Путь пары</span><span className="sub">Глава {p.current + 1} из {PATH.length}</span></div>
      <div className="card col" style={{ gap: 4, padding: 0, overflow: 'hidden' }}>
        <div className="col" style={{ gap: 6, padding: '14px 16px', background: '#1C1C1E', color: '#fff' }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>{p.chapter.title}</span>
          <span style={{ fontSize: 14, color: '#AEAEB2' }}>{p.chapter.sub}</span>
          <div className="bar" style={{ background: '#3A3A3C', height: 6 }}><div style={{ width: `${(p.got / p.chapter.ids.length) * 100}%`, background: '#FF2D55' }} /></div>
          <span style={{ fontSize: 13, color: '#AEAEB2' }}>{p.current >= PATH.length - 1 ? `Собрано ${p.got} из ${p.chapter.ids.length}` : left > 0 ? `Соберите ещё ${left}, и откроется глава ${p.current + 2}` : p.waitDays > 0 ? `Следующая глава откроется через ${p.waitDays} ${plural(p.waitDays, 'день', 'дня', 'дней')} вместе` : `Собрано ${p.got} из ${p.chapter.ids.length}`}</span>
        </div>
        {p.chapter.ids.map(id => {
          const a = ACH_BY_ID[id]; const done = !!s.achDone[id];
          return (
            <button key={id} className="cell" onClick={() => go('quest:' + id)} style={{ opacity: done ? 0.55 : 1 }}>
              <span className="check" style={{ background: done ? '#34C759' : '#fff', border: done ? 'none' : '2px solid #C7C7CC' }}><Icon name="check" size={14} color="#fff" width={3.5} /></span>
              <div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{a.name}</span><span className="cell-sub">{a.desc}</span></div>
              <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="#C7C7CC" strokeWidth="2" aria-hidden="true"><path d="M1 1l6 6-6 6" /></svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QotdCard() {
  const { s, actions, partner, me } = useStore();
  const day = dayKey();
  const e = s.qotd?.[day] ?? {};
  const mine = e[s.me], theirs = e[other(s.me)];
  const [text, setText] = useState('');
  const streak = qotdStreak(s.qotd ?? {});
  return (
    <div className="card col" style={{ gap: 10 }}>
      <div className="row-between"><span className="cap">Вопрос дня</span>{streak > 0 && <span className="tag" style={{ background: '#FFF1DC', color: '#8A4B00' }}>Серия {streak} {plural(streak, 'день', 'дня', 'дней')}</span>}</div>
      <span className="h3" style={{ lineHeight: 1.3 }}>{qotdFor(day)}</span>
      {mine ? (
        <div className="col" style={{ gap: 6 }}>
          <span style={{ fontSize: 15 }}><b style={{ color: me.color }}>{me.name}:</b> {mine}</span>
          <span style={{ fontSize: 15, color: theirs ? '#000' : '#8E8E93' }}><b style={{ color: partner?.color }}>{partner?.name ?? 'Партнёр'}:</b> {theirs ?? 'ещё не ответил(а)'}</span>
        </div>
      ) : (
        <>
          <div className="row" style={{ gap: 8 }}>
            <input className="field gray" placeholder="Твой ответ" value={text} maxLength={500} onChange={e2 => setText(e2.target.value)} onKeyDown={e2 => { if (e2.key === 'Enter' && text.trim()) actions.qotd(day, text); }} />
            <button className="pill" style={{ height: 50, borderRadius: 14 }} disabled={!text.trim()} onClick={() => actions.qotd(day, text)}>Ок</button>
          </div>
          <span className="sub">{theirs ? `${partner?.name ?? 'Партнёр'} уже ответил(а). Ответь, чтобы увидеть.` : 'Ответ партнёра откроется после твоего.'}</span>
        </>
      )}
    </div>
  );
}

export function AwardsScreen() {
  return <Screen><BackLink label="Книга" /><h1 className="large">Награды</h1><AwardsGrid /></Screen>;
}

function AwardsGrid() {
  const { s } = useStore();
  const list = AWARDS.filter(a => s.adultOn || !a.adult);
  return (
    <div className="col" style={{ gap: 8 }}>
      <span className="sub">Ачивки открываются сами, когда вы выполняете условие.</span>
      <div className="group">
        {list.map(a => {
          const got = !!s.awards?.[a.id]; const v = Math.min(a.goal, a.value(s));
          return (
            <div className="cell" key={a.id}>
              <div className="medal" style={{ width: 44, height: 44, flexShrink: 0, background: got ? TIERS[a.tier].color : '#E5E5EA' }}><Icon name={a.icon} size={22} color={got ? '#fff' : '#AEAEB2'} /></div>
              <div className="cell-main" style={{ gap: 4 }}>
                <div className="row-between"><span style={{ fontSize: 16, fontWeight: 600 }}>{a.name}</span><span style={{ fontSize: 12, color: TIERS[a.tier].color, fontWeight: 600 }}>{TIERS[a.tier].name}</span></div>
                <span style={{ fontSize: 13, color: '#6C6C70' }}>{a.desc}</span>
                {!got && <div className="row" style={{ gap: 8 }}><div className="bar" style={{ flex: 1, height: 6 }}><div style={{ width: `${(v / a.goal) * 100}%`, background: '#007AFF' }} /></div><span style={{ fontSize: 12, color: '#8E8E93' }}>{v}/{a.goal}</span></div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Achievements() {
  const { s } = useStore();
  const { go } = useNav();
  const [open, setOpen] = useState<CatId | null>(null);
  const [tab, setTab] = useState<'tasks' | 'awards'>('tasks');
  const cats = visibleCats(s.adultOn).slice().sort((x, y) => (x.id === 'dreams' ? -1 : y.id === 'dreams' ? 1 : 0));
  const total = ACHIEVEMENTS.filter(a => (s.adultOn || a.cat !== 'adult') && a.cat !== 'secret').length;
  const got = Object.keys(s.achDone).filter(id => ACH_BY_ID[id]?.cat !== 'secret').length;
  const ps = pathState(s.achDone, daysTogether(s));
  const openPath = new Set(PATH.slice(0, ps.unlocked).flatMap(c => c.ids));
  const visible = (id: string, cat: string) => !!s.achDone[id] || openPath.has(id) || cat === 'dreams';
  void PATH_IDS;
  return (
    <Screen tabs>
      <div className="row-between" style={{ alignItems: 'flex-end', marginTop: 8 }}>
        <h1 className="large">{tab === 'tasks' ? 'Моменты' : 'Награды'}</h1>
        <span style={{ fontSize: 17, fontWeight: 600, color: '#8E8E93' }}>{tab === 'tasks' ? `открыто ${got} из ${total}` : `${Object.keys(s.awards ?? {}).length} из ${AWARDS.filter(a => s.adultOn || !a.adult).length}`}</span>
      </div>
      <div className="row" style={{ background: '#E5E5EA', borderRadius: 10, padding: 2 }}>
        {(['tasks', 'awards'] as const).map(t => <button key={t} onClick={() => setTab(t)} style={{ flex: 1, height: 32, borderRadius: 8, fontWeight: 600, fontSize: 15, background: tab === t ? '#fff' : 'transparent' }}>{t === 'tasks' ? 'Моменты' : 'Награды'}</button>)}
      </div>
      {tab === 'awards' && <AwardsGrid />}
      {tab === 'tasks' && <span className="sub">Большинство моментов спрятано. Они открываются сами, когда вы отмечаете свидание, похожее на них. Моменты из «Пути пары» и «Мечты мира» видны сразу.</span>}
      {tab === 'tasks' && cats.map(c => {
        const full = ACHIEVEMENTS.filter(a => a.cat === c.id);
        const done = full.filter(a => s.achDone[a.id]).length;
        const isOpen = open === c.id; const dream = c.id === 'dreams';
        const list = [...full].sort((x, y) => Number(visible(y.id, y.cat)) - Number(visible(x.id, x.cat)) || Number(!!s.achDone[y.id]) - Number(!!s.achDone[x.id]));
        return (
          <div className="col" key={c.id} style={{ gap: 10 }}>
            <button className="card row-between" onClick={() => setOpen(isOpen ? null : c.id)} style={{ background: dream ? '#1C1C1E' : '#fff', color: dream ? '#fff' : '#000', textAlign: 'left' }}>
              <div className="row" style={{ gap: 12 }}>
                <Tile icon={dream ? 'crown' : (full[0]?.icon ?? 'star')} color={dream ? '#FFB800' : c.color} size={40} />
                <div className="col" style={{ gap: 2 }}>
                  <span style={{ fontSize: 17, fontWeight: 700 }}>{dream ? 'Мечты мира' : c.name}</span>
                  <span style={{ fontSize: 13, color: dream ? '#AEAEB2' : '#8E8E93' }}>{dream ? 'Легендарные моменты, о которых мечтает каждый' : `${full.length} моментов`}</span>
                </div>
              </div>
              <div className="col" style={{ alignItems: 'flex-end', gap: 4, minWidth: 64 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{done} / {full.length}</span>
                <div className="bar" style={{ width: 64, height: 5 }}><div style={{ width: `${(done / Math.max(1, full.length)) * 100}%`, background: dream ? '#FFB800' : c.color }} /></div>
              </div>
            </button>
            {isOpen && (
              <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', rowGap: 16, columnGap: 4, padding: '16px 8px' }}>
                {list.map(a => visible(a.id, a.cat) ? (
                  <button key={a.id} className="col" style={{ alignItems: 'center', gap: 8 }} onClick={() => go('quest:' + a.id)}>
                    <Medal a={a} done={!!s.achDone[a.id]} size={72} />
                    <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'center', color: s.achDone[a.id] ? '#000' : '#6C6C70' }}>{a.name}</span>
                  </button>
                ) : (
                  <div key={a.id} className="col" style={{ alignItems: 'center', gap: 8 }}>
                    <div className="medal" style={{ width: 72, height: 72, background: '#F2F2F7', color: '#C7C7CC', fontSize: 30, fontWeight: 700 }}>?</div>
                    <span style={{ fontSize: 13, color: '#C7C7CC' }}>Скрыто</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </Screen>
  );
}

function MomentPhotos({ achId }: { achId: string }) {
  const { list } = usePhotos();
  const ph = list.filter(p => p.achId === achId);
  if (!ph.length) return <div className="card sub">Страница собрана. Добавьте фото, и оно появится в книге.</div>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 6 }}>
      {ph.map(p => <div key={p.id} style={{ aspectRatio: '1', borderRadius: 10, background: `#E5E5EA url(${p.url}) center/cover` }} />)}
    </div>
  );
}

export function Quest({ id }: { id: string }) {
  const { s, actions } = useStore();
  const { go } = useNav();
  const a = ACH_BY_ID[id];
  if (!a) return <Screen><BackLink label="Назад" /><p>Момент не найден</p></Screen>;
  const done = !!s.achDone[id];
  const active = s.dates.find(d => d.achId === id && d.status === 'active');
  const times = s.dates.filter(d => d.achId === id && d.status === 'done').length;
  const color = catColor(a.cat);
  const catName = CATS.find(c => c.id === a.cat)!.name;

  const start = () => {
    const did = actions.startQuest(id); go('date:' + did);
  };

  return (
    <Screen>
      <BackLink label="Назад" />
      <div className="col" style={{ alignItems: 'center', gap: 10 }}>
        <div className="medal" style={{ width: 128, height: 128, background: done ? color : '#C7C7CC', boxShadow: 'inset 0 0 0 7px rgba(255,255,255,.35)' }}><Icon name={a.icon} size={56} color="#fff" /></div>
        <h1 className="large" style={{ textAlign: 'center' }}>{a.name}</h1>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="tag" style={{ background: color + '22', color: a.cat === 'adult' ? '#000' : color }}>{catName}</span>
          <span className="tag" style={{ background: TIERS[a.tier].color, color: '#fff' }}>{TIERS[a.tier].name}</span>
          <span className="tag" style={{ background: '#E3F6E8', color: '#1A7F37' }}>+{a.xp} XP</span>
          <span className="tag" style={{ background: '#FFF1DC', color: '#8A4B00' }}><Spark size={13} color="#C46A00" />+{a.sparks}</span>
          {done && <span className="tag" style={{ background: '#E8F1FF', color: '#0062CC' }}>Выполнено{times > 1 ? ` × ${times}` : ''}</span>}
        </div>
      </div>
      <div className="card col" style={{ gap: 6 }}>
        <span className="cap">Что это</span>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.4 }}>{a.desc}</p>
      </div>
      {a.bonuses.length > 0 && (
        <div className="col">
          <span className="cap" style={{ paddingLeft: 16 }}>Бонусы внутри</span>
          <div className="group">
            {a.bonuses.map(b => (
              <div className="cell" key={b}><Tile icon="star" color={color === '#1C1C1E' ? '#FF2D55' : color} size={32} /><span className="cell-title" style={{ flex: 1 }}>{b}</span><span style={{ fontWeight: 600, color: '#8E8E93' }}>+15</span></div>
            ))}
          </div>
        </div>
      )}
      {a.auto ? (
        <div className="demo">Эта ачивка откроется сама, когда условие выполнится.</div>
      ) : active ? (
        <button className="btn primary" onClick={() => go('date:' + active.id)}>Продолжить</button>
      ) : (
        <button className="btn primary" onClick={start}>
          {done ? 'Сделать ещё раз' : 'Делаем'}
        </button>
      )}
      {done && <MomentPhotos achId={id} />}
      {!a.auto && <button className="btn gray" onClick={() => go('log:' + id)}>{done ? 'Добавить ещё раз' : 'Мы это уже делали'}</button>}
      {done && !a.auto && <span className="sub" style={{ textAlign: 'center' }}>Повтор даёт половину XP и искр</span>}
    </Screen>
  );
}

export function Search({ id }: { id: string }) {
  const { s, actions } = useStore();
  const { go } = useNav();
  const a = ACH_BY_ID[id];
  const myCity = [s.quizText?.[s.me]?.city, s.quizText?.[s.me]?.country].filter(Boolean).join(', ');
  const herCity = [s.quizText?.[other(s.me)]?.city, s.quizText?.[other(s.me)]?.country].filter(Boolean).join(', ');
  const [city, setCity] = useState(myCity);
  const [own, setOwn] = useState('');
  const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const pick = (name: string, meta: string) => { const did = actions.startQuest(id, { name, meta }); go('date:' + did); };
  const towns = [...new Set([myCity, herCity].filter(Boolean))];

  return (
    <Screen>
      <BackLink label={a.name} />
      <div className="col" style={{ gap: 4 }}>
        <h1 className="large">Где играем?</h1>
        <span className="sub">Ищем: {a.search?.toLowerCase()}</span>
      </div>
      <div className="col">
        <label className="lbl" htmlFor="city">Город</label>
        <input id="city" className="field" placeholder="Например: Лиссабон" value={city} onChange={e => setCity(e.target.value)} />
        {towns.length > 1 && <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>{towns.map(t => <button key={t} className="pill" onClick={() => setCity(t)}>{t}</button>)}</div>}
        {!myCity && <span className="sub">Совет: укажи город в анкете, и он подставится сам.</span>}
      </div>
      <div className="card col" style={{ gap: 12 }}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <Tile icon={a.icon} color={catColor(a.cat)} size={52} />
          <div className="cell-main">
            <span className="h3">{a.search}{city ? ` · ${city}` : ''}</span>
            <span className="cell-sub">Открой карту, выбери место и вернись сюда</span>
          </div>
        </div>
        <div className="grid2" style={{ gap: 8 }}>
          <a className="btn gray" style={{ height: 40, borderRadius: 12, fontSize: 15, textDecoration: 'none' }} href={maps(`${a.search} ${city}`.trim())} target="_blank" rel="noreferrer">Google Карты</a>
          <button className="btn primary" style={{ height: 40, borderRadius: 12, fontSize: 15 }} disabled={!city.trim()} onClick={() => pick(`${a.search}, ${city.trim()}`, city.trim())}>Выбираем город</button>
        </div>
      </div>
      <div className="col">
        <label className="lbl" htmlFor="own">Или впиши конкретное место</label>
        <div className="row">
          <input id="own" className="field" placeholder="Название и адрес" value={own} onChange={e => setOwn(e.target.value)} />
          <button className="pill" style={{ height: 50, borderRadius: 14 }} disabled={!own.trim()} onClick={() => pick(own.trim(), 'своё место')}>Ок</button>
        </div>
      </div>
    </Screen>
  );
}

function LoggedDate({ id }: { id: string }) {
  const { s, actions, partner } = useStore();
  const { go } = useNav();
  const d = s.dates.find(x => x.id === id)!;
  const num = s.dates.filter(x => x.createdAt <= d.createdAt).length;
  const ids = d.achIds ?? [];
  const myRating = d.rating[s.me] ?? 0; const theirRating = d.rating[other(s.me)];
  return (
    <Screen>
      <BackLink label="Назад" />
      <div className="col" style={{ gap: 4 }}>
        <span className="cap" style={{ color: '#34C759' }}>{new Date(d.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        <h1 className="large">Свидание №{num}</h1>
      </div>
      {d.note && <div className="card" style={{ fontSize: 17, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{d.note}</div>}
      {ids.length > 0 && (
        <div className="col">
          <span className="cap" style={{ paddingLeft: 16 }}>Собранные моменты</span>
          <div className="group">
            {ids.map(x => { const a = ACH_BY_ID[x]; return (
              <button key={x} className="cell" onClick={() => go('quest:' + x)}>
                <Tile icon={a.icon} color={catColor(a.cat)} size={36} />
                <div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{a.name}</span><span className="cell-sub">{TIERS[a.tier].name}</span></div>
              </button>); })}
          </div>
        </div>
      )}
      <QuestPhotos dateId={d.id} achId={d.achId} />
      <div className="card col" style={{ gap: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#FFB800' }}>Твоя оценка</span>
        <div className="row" style={{ gap: 2 }}>
          {[1, 2, 3, 4, 5].map(n => <button key={n} aria-label={`${n} из 5`} onClick={() => actions.rate(id, n)} style={{ fontSize: 26, color: n <= myRating ? '#FFCC00' : '#D1D1D6', lineHeight: 1 }}>★</button>)}
        </div>
        <span style={{ fontSize: 13, color: '#6C6C70' }}>{partner?.name}: {theirRating ? '★'.repeat(theirRating) : 'ещё не оценил(а)'}</span>
      </div>
    </Screen>
  );
}

export function DateScreen({ id }: { id: string }) {
  const { s, me, partner, actions } = useStore();
  const { back, replace } = useNav();
  const toast = useToast();
  const d = s.dates.find(x => x.id === id);
  if (!d) return <Screen><BackLink label="Назад" /><p>Момент не найден</p></Screen>;
  if (d.note !== undefined) return <LoggedDate id={id} />;
  const a = ACH_BY_ID[d.achId];
  const num = s.dates.filter(x => x.createdAt <= d.createdAt).length;
  const done = d.status === 'done';
  const myRating = d.rating[s.me] ?? 0;
  const theirRating = d.rating[other(s.me)];
  const iConfirmed = !!d.confirm[s.me];
  const theyConfirmed = !!d.confirm[other(s.me)];

  const confirm = () => {
    if (!iConfirmed && theyConfirmed) toast('Момент собран!');
    else if (!iConfirmed) toast('Отметили. Ждём подтверждения партнёра');
    actions.confirmDate(id);
  };

  return (
    <Screen>
      <BackLink label="Назад" />
      <div className="col" style={{ gap: 4 }}>
        <span className="cap" style={{ color: done ? '#34C759' : '#FF9500' }}>{done ? `«${a.name}» собран` : `«${a.name}» в процессе`}</span>
        <h1 className="large">Свидание №{num}</h1>
      </div>

      <div className="card col" style={{ gap: 4 }}>
        <span className="cap">Как пройти</span>
        {d.steps.map((st, i) => (
          <button key={i} className="row" style={{ gap: 12, padding: '8px 0', textAlign: 'left' }} disabled={done} onClick={() => actions.toggleStep(id, i)} aria-pressed={st.done}>
            <span className="check" style={{ background: st.done ? '#34C759' : '#fff', border: st.done ? 'none' : '2px solid #C7C7CC' }}><Icon name="check" size={14} color="#fff" width={3.5} /></span>
            <span style={{ flex: 1, fontSize: 16, color: st.done ? '#8E8E93' : '#000', textDecoration: st.done ? 'line-through' : 'none' }}>{st.text}</span>
          </button>
        ))}
      </div>

      {a.tips && (
        <div className="card col" style={{ gap: 4 }}>
          <span className="cap">Совет</span>
          <span style={{ fontSize: 16, lineHeight: 1.4 }}>{a.tips}</span>
        </div>
      )}

      <div className="card col" style={{ gap: 4 }}>
        <span className="cap">Впервые</span>
        {[me, partner].filter(Boolean).map(u => {
          const on = !!d.first?.[u!.id]; const mine = u!.id === s.me;
          return (
            <button key={u!.id} className="row" style={{ gap: 12, padding: '8px 0', textAlign: 'left' }} disabled={!mine || done} onClick={() => actions.toggleFirst(id)} aria-pressed={on}>
              <span className="check" style={{ background: on ? '#FF9500' : '#fff', border: on ? 'none' : '2px solid #C7C7CC' }}><Icon name="check" size={14} color="#fff" width={3.5} /></span>
              <span style={{ flex: 1, fontSize: 16 }}>{mine ? 'Для меня это впервые' : `${u!.name}: ${on ? 'впервые' : 'не отметил(а)'}`}</span>
              {mine && <span style={{ fontWeight: 700, color: '#8A4B00', display: 'flex', alignItems: 'center', gap: 2 }}>+10<Spark size={13} color="#C46A00" /></span>}
            </button>
          );
        })}
      </div>


      <QuestPhotos dateId={d.id} achId={d.achId} />

      <div>
        <div className="card col" style={{ gap: 4 }}>
          <label className="cap" htmlFor="when">Когда</label>
          <input id="when" placeholder="Суббота, 19:00" value={d.when} disabled={done} onChange={e => actions.setWhen(id, e.target.value)} style={{ border: 'none', outline: 'none', fontSize: 15, padding: 0, background: 'transparent', width: '100%' }} />
        </div>
      </div>

      <div>
        <div className="card col" style={{ gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#FFB800' }}>Твоя оценка</span>
          <div className="row" style={{ gap: 2 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} aria-label={`${n} из 5`} onClick={() => actions.rate(id, n)} style={{ fontSize: 26, color: n <= myRating ? '#FFCC00' : '#D1D1D6', lineHeight: 1 }}>★</button>
            ))}
          </div>
          <span style={{ fontSize: 13, color: '#6C6C70' }}>{partner?.name}: {theirRating ? '★'.repeat(theirRating) : 'ещё не оценил(а)'}</span>
        </div>
      </div>

      <div className="col">
        <span className="cap" style={{ paddingLeft: 16 }}>Подтверждение</span>
        <div className="group">
          {[me, partner].filter(Boolean).map(u => (
            <div className="cell" key={u!.id}>
              <Avatar name={u!.name} color={u!.color} size={36} />
              <span className="cell-title" style={{ flex: 1 }}>{u!.name}</span>
              <span style={{ fontSize: 15, fontWeight: 600, color: d.confirm[u!.id] ? '#34C759' : '#8E8E93' }}>{d.confirm[u!.id] ? 'Выполнено' : 'Ждём'}</span>
            </div>
          ))}
        </div>
      </div>

      {done ? (
        <div className="card row" style={{ gap: 12, background: '#E3F6E8' }}>
          <Tile icon="check" color="#34C759" size={44} />
          <div className="cell-main"><span className="h3" style={{ color: '#1A7F37' }}>Ачивка получена</span><span style={{ fontSize: 14, color: '#2E7D32' }}>XP и искры уже начислены</span></div>
        </div>
      ) : (
        <>
          <button className={'btn ' + (iConfirmed ? 'gray' : 'green')} onClick={confirm}>{iConfirmed ? 'Отменить моё подтверждение' : 'Подтверждаю, выполнено'}</button>
          <button className="btn danger" onClick={() => { actions.cancelDate(id); back(); replace('main'); }}>Отменить</button>
        </>
      )}
    </Screen>
  );
}
