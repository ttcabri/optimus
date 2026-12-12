import { useMemo, useState } from 'react';
import { daysTogether, useStore } from '../store';
import { ACHIEVEMENTS, ACH_BY_ID, TIERS, catColor } from '../data/achievements';
import { AWARDS } from '../data/awards';
import { bookState, needFor, weeklyIdeas, type ChapterState } from '../data/book';
import { usePhotos } from '../photos';
import { BackLink, Icon, Screen, Tile, plural, useNav } from '../ui';

const GOLD = '#E0A100';
const SKIP_KEY = 'vdvoem-skip';
const loadSkip = (): string[] => { try { return JSON.parse(localStorage.getItem(SKIP_KEY) || '[]'); } catch { return []; } };

export function useBook() {
  const { s } = useStore();
  return useMemo(() => bookState(s.achDone, daysTogether(s), s.adultOn), [s.achDone, s.startDate, s.adultOn]); // eslint-disable-line
}

function Progress({ got, total, color }: { got: number; total: number; color: string }) {
  return <div className="bar" style={{ height: 6 }}><div style={{ width: `${(got / Math.max(1, total)) * 100}%`, background: color }} /></div>;
}

// Карточка на главном: текущая глава и подсказки недели.
export function BookCard() {
  const { s } = useStore();
  const { go } = useNav();
  const { chapters, current } = useBook();
  const [skip, setSkip] = useState<string[]>(loadSkip);
  const open = new Set(chapters.filter(x => x.open && x.c.special !== 'dreams').flatMap(x => x.c.ids));
  const week = Math.floor(Date.now() / (7 * 86400000));
  const ideas = weeklyIdeas(ACHIEVEMENTS, s.achDone, open, skip, week);
  const n = chapters.indexOf(current) + 1;
  const need = needFor(current.c);
  const dismiss = (id: string) => { const next = [...skip, id].slice(-200); setSkip(next); try { localStorage.setItem(SKIP_KEY, JSON.stringify(next)); } catch { /* */ } };
  return (
    <div className="col" style={{ gap: 10 }}>
      <button className="card col" style={{ gap: 8, textAlign: 'left', background: '#1C1C1E', color: '#fff' }} onClick={() => go('chapter:' + current.c.id)}>
        <span style={{ fontSize: 13, color: '#AEAEB2' }}>Книга нашей истории · глава {n}</span>
        <span style={{ fontSize: 22, fontWeight: 700 }}>{current.c.title}</span>
        <span style={{ fontSize: 14, color: '#AEAEB2' }}>{current.c.sub}</span>
        <div className="bar" style={{ background: '#3A3A3C', height: 6 }}><div style={{ width: `${(current.got / current.c.ids.length) * 100}%`, background: current.gold ? GOLD : '#FF2D55' }} /></div>
        <span style={{ fontSize: 13, color: '#AEAEB2' }}>
          {current.got} из {current.c.ids.length} страниц
          {current.got < need ? ` · ещё ${need - current.got}, и откроется следующая глава` : current.gold ? ' · золотая глава' : ''}
        </span>
      </button>
      {ideas.length > 0 && (
        <div className="col" style={{ gap: 8 }}>
          <span className="h2">Идеи на неделю</span>
          {ideas.map(a => (
            <div key={a.id} className="card row" style={{ gap: 12, padding: '12px 14px' }}>
              <button className="row" style={{ gap: 12, flex: 1, textAlign: 'left' }} onClick={() => go('quest:' + a.id)}>
                <Tile icon={a.icon} color={catColor(a.cat)} size={42} />
                <div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{a.name}</span><span className="cell-sub">{a.desc}</span></div>
              </button>
              <button aria-label="Не сейчас" onClick={() => dismiss(a.id)} style={{ width: 32, height: 32, borderRadius: 16, background: '#F2F2F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="x" size={14} color="#8E8E93" width={2.5} /></button>
            </div>
          ))}
          <span className="sub">Не нравится идея? Смахни крестиком, придёт другая.</span>
        </div>
      )}
    </div>
  );
}

function ChapterRow({ x, n }: { x: ChapterState; n?: number }) {
  const { go } = useNav();
  const total = x.c.ids.length;
  return (
    <button className="cell" disabled={!x.open} onClick={() => go('chapter:' + x.c.id)} style={{ opacity: x.open ? 1 : 0.5, alignItems: 'center' }}>
      <div style={{ width: 40, height: 52, borderRadius: 6, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18,
        background: x.gold ? GOLD : x.open ? (x.c.special === 'adult' ? '#1C1C1E' : '#FFE5EC') : '#E5E5EA', color: x.gold || x.c.special === 'adult' ? '#fff' : x.open ? '#C2185B' : '#8E8E93' }}>
        {x.open ? (n ?? <Icon name={x.c.special === 'dreams' ? 'crown' : x.c.special === 'adult' ? 'lock' : 'heart'} size={18} color={x.gold || x.c.special === 'adult' ? '#fff' : '#C2185B'} />) : <Icon name="lock" size={16} color="#8E8E93" />}
      </div>
      <div className="cell-main" style={{ gap: 4 }}>
        <span className="cell-title" style={{ fontWeight: 700 }}>{x.c.title}</span>
        <span className="cell-sub">{x.open ? x.c.sub : x.waitDays > 0 ? `Откроется через ${x.waitDays} ${plural(x.waitDays, 'день', 'дня', 'дней')} вместе` : 'Откроется после предыдущей главы'}</span>
        {x.open && <Progress got={x.got} total={total} color={x.gold ? GOLD : '#FF2D55'} />}
      </div>
      {x.open && <span style={{ fontSize: 13, fontWeight: 700, color: x.gold ? GOLD : '#8E8E93', minWidth: 44, textAlign: 'right' }}>{x.got}/{total}</span>}
    </button>
  );
}

// Оглавление книги.
export function Book() {
  const { s } = useStore();
  const { go } = useNav();
  const { chapters } = useBook();
  const main = chapters.filter(x => !x.c.special);
  const special = chapters.filter(x => x.c.special);
  const pages = chapters.reduce((n, x) => n + x.got, 0);
  const total = chapters.reduce((n, x) => n + x.c.ids.length, 0);
  const gold = main.filter(x => x.gold).length;
  const awards = Object.keys(s.awards ?? {}).length;
  return (
    <Screen tabs>
      <div className="col" style={{ gap: 2, marginTop: 8 }}>
        <span className="cap">Том 1</span>
        <h1 className="large">Наша история</h1>
        <span className="sub">{pages} из {total} страниц · золотых глав: {gold}</span>
      </div>
      <div className="col">
        <span className="cap" style={{ paddingLeft: 16 }}>Главы</span>
        <div className="group">{main.map((x, i) => <ChapterRow key={x.c.id} x={x} n={i + 1} />)}</div>
      </div>
      <div className="col">
        <span className="cap" style={{ paddingLeft: 16 }}>Особые главы</span>
        <div className="group">{special.map(x => <ChapterRow key={x.c.id} x={x} />)}</div>
      </div>
      <div className="group">
        <button className="cell" onClick={() => go('awards')}><Tile icon="medal" color="#FF9500" size={36} /><div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>Награды</span><span className="cell-sub">Открыто {awards} из {AWARDS.filter(a => s.adultOn || !a.adult).length}</span></div></button>
        <button className="cell" onClick={() => go('album')}><Tile icon="camera" color="#007AFF" size={36} /><div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>Все фото по датам</span><span className="cell-sub">Альбом вашей истории</span></div></button>
      </div>
      <span className="sub" style={{ textAlign: 'center' }}>Собранная страница появляется в книге с вашими фото. Чтобы открыть следующую главу, хватит нескольких страниц. Соберите все, и глава станет золотой.</span>
    </Screen>
  );
}

// Глава: страницы альбома.
export function ChapterScreen({ id }: { id: string }) {
  const { s } = useStore();
  const { go } = useNav();
  const { chapters } = useBook();
  const { list } = usePhotos();
  const x = chapters.find(c => c.c.id === id);
  if (!x) return <Screen><BackLink label="Книга" /><p>Глава не найдена</p></Screen>;
  const n = chapters.filter(c => !c.c.special).indexOf(x) + 1;
  const pages = [...x.c.ids].sort((p, q) => Number(!!s.achDone[q]) - Number(!!s.achDone[p]) || (s.achDone[p] ?? '').localeCompare(s.achDone[q] ?? ''));
  const photoOf = (aid: string) => list.find(p => p.achId === aid);
  const need = needFor(x.c);
  return (
    <Screen>
      <BackLink label="Книга" />
      <div className="col" style={{ gap: 4 }}>
        <span className="cap" style={{ color: x.gold ? GOLD : '#C2185B' }}>{x.c.special ? 'Особая глава' : `Глава ${n}`}{x.gold ? ' · золотая' : ''}</span>
        <h1 className="large">{x.c.title}</h1>
        <span className="sub">{x.c.sub}</span>
      </div>
      <div className="card col" style={{ gap: 6 }}>
        <div className="row-between"><span style={{ fontWeight: 700 }}>{x.got} из {x.c.ids.length} страниц</span>{!x.c.special && x.got < need && <span className="sub">ещё {need - x.got} до следующей главы</span>}</div>
        <Progress got={x.got} total={x.c.ids.length} color={x.gold ? GOLD : '#FF2D55'} />
      </div>
      {!x.open ? <div className="card sub">Эта глава пока закрыта.</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
          {pages.map(pid => {
            const a = ACH_BY_ID[pid]; const done = s.achDone[pid]; const ph = photoOf(pid);
            return (
              <button key={pid} onClick={() => go('quest:' + pid)} className="col" style={{ textAlign: 'left', borderRadius: 16, overflow: 'hidden', background: '#fff', border: done ? 'none' : '1.5px dashed #D1D1D6' }}>
                {done ? (
                  <div style={{ height: 120, background: ph ? `#E5E5EA url(${ph.url}) center/cover` : catColor(a.cat), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {!ph && <Icon name={a.icon} size={40} color="#fff" />}
                  </div>
                ) : (
                  <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F7F7F9' }}><Icon name={a.icon} size={28} color="#C7C7CC" /></div>
                )}
                <div className="col" style={{ padding: '8px 10px 10px', gap: 2 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: done ? '#000' : '#3A3A3C' }}>{a.name}</span>
                  {done ? <span style={{ fontSize: 12, color: '#8E8E93' }}>{new Date(done).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    : <span style={{ fontSize: 12, color: '#8E8E93', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.desc}</span>}
                  {!done && a.tier !== 'common' && <span style={{ fontSize: 11, fontWeight: 700, color: TIERS[a.tier].color }}>{TIERS[a.tier].name}</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Screen>
  );
}
