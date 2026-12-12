import { useRef, useState } from 'react';
import { useStore } from '../store';
import { ACH_BY_ID } from '../data/achievements';
import { usePhotos, type Photo } from '../photos';
import { BackLink, Icon, Screen, useNav } from '../ui';

const fmt = (iso: string) => new Date(iso).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Блок фото внутри квеста.
export function QuestPhotos({ dateId, achId }: { dateId: string; achId: string }) {
  const { s, me } = useStore();
  const { list, add, busy, err } = usePhotos();
  const input = useRef<HTMLInputElement>(null);
  const mine = list.filter(p => p.dateId === dateId);
  const place = s.quizText?.[s.me]?.city ?? '';
  const [open, setOpen] = useState<Photo | null>(null);
  return (
    <div className="card col" style={{ gap: 8 }}>
      <span className="cap">Фото</span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 6 }}>
        {mine.map(p => <button key={p.id} onClick={() => setOpen(p)} style={{ aspectRatio: '1', borderRadius: 10, background: `#E5E5EA url(${p.url}) center/cover` }} aria-label="Открыть фото" />)}
        <button onClick={() => input.current?.click()} disabled={busy} style={{ aspectRatio: '1', borderRadius: 10, border: '2px dashed #C7C7CC', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, color: '#8E8E93', fontSize: 12 }}>
          {busy ? 'Загрузка…' : <><Icon name="camera" size={22} color="#8E8E93" />Добавить</>}
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) add(f, { dateId, achId, place, by: me.id }); e.target.value = ''; }} />
      <span className="sub">Сними камерой или выбери из галереи. Дата и момент сохранятся сами.</span>
      {err && <span className="sub" style={{ color: '#FF3B30' }}>{err}</span>}
      {open && <Viewer p={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Viewer({ p, onClose }: { p: Photo; onClose: () => void }) {
  const { s } = useStore();
  const { remove } = usePhotos();
  const a = p.achId ? ACH_BY_ID[p.achId] : undefined;
  const d = p.dateId ? s.dates.find(x => x.id === p.dateId) : undefined;
  const num = d ? s.dates.filter(x => x.createdAt <= d.createdAt).length : 0;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.92)', zIndex: 50, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 16, gap: 12 }}>
      <img src={p.url} alt={a?.name ?? 'Фото'} style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 12 }} />
      <div style={{ color: '#fff' }}>
        <div style={{ fontSize: 20, fontWeight: 700 }}>{a?.name ?? 'Просто момент'}</div>
        <div style={{ fontSize: 15, color: '#C7C7CC' }}>{fmt(p.at)}{p.place ? ` · ${p.place}` : ''}{num ? ` · свидание №${num}` : ''}</div>
      </div>
      <button className="btn danger" onClick={e => { e.stopPropagation(); if (confirm('Удалить фото?')) { remove(p.id); onClose(); } }}>Удалить</button>
    </div>
  );
}

// Альбом пары: фото по месяцам с подписями.
export function Album() {
  const { s, me } = useStore();
  const { list, add, busy } = usePhotos();
  const { go } = useNav();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<Photo | null>(null);
  const groups: [string, Photo[]][] = [];
  for (const p of list) {
    const k = new Date(p.at).toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
    const g = groups.find(x => x[0] === k); if (g) g[1].push(p); else groups.push([k, [p]]);
  }
  return (
    <Screen>
      <BackLink label="Назад" />
      <div className="row-between" style={{ alignItems: 'flex-end' }}>
        <h1 className="large">Альбом</h1>
        <span className="sub">{list.length} фото</span>
      </div>
      {!list.length && (
        <div className="card col" style={{ gap: 8, alignItems: 'center', textAlign: 'center' }}>
          <Icon name="camera" size={40} color="#C7C7CC" />
          <span className="h3">Здесь будут ваши моменты</span>
          <span className="sub">Отмечайте свидания и добавляйте фото. Они соберутся здесь по месяцам, а в конце года из них получится ваш итог года.</span>
          <button className="btn primary" onClick={() => go('log')}>Отметить свидание</button>
        </div>
      )}
      {groups.map(([month, ps]) => (
        <div className="col" key={month} style={{ gap: 10 }}>
          <span className="h2" style={{ textTransform: 'capitalize' }}>{month}</span>
          {ps.map(p => {
            const a = p.achId ? ACH_BY_ID[p.achId] : undefined;
            return (
              <button key={p.id} className="card" onClick={() => setOpen(p)} style={{ padding: 0, overflow: 'hidden', textAlign: 'left' }}>
                <div style={{ height: 220, background: `#E5E5EA url(${p.url}) center/cover` }} />
                <div className="col" style={{ padding: '10px 14px', gap: 2 }}>
                  <span className="h3">{a?.name ?? 'Просто момент'}</span>
                  <span className="sub">{fmt(p.at)}{p.place ? ` · ${p.place}` : ''} · {s.users[p.by as 'a' | 'b']?.name ?? ''}</span>
                  {(() => { const d = p.dateId ? s.dates.find(x => x.id === p.dateId) : undefined; const who = d?.first ? (['a', 'b'] as const).filter(u => d.first![u]).map(u => s.users[u]?.name) : []; return who.length ? <span style={{ fontSize: 13, fontWeight: 600, color: '#C46A00' }}>Впервые для: {who.join(' и ')}</span> : null; })()}
                </div>
              </button>
            );
          })}
        </div>
      ))}
      {list.length > 0 && <button className="btn gray" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Загрузка…' : 'Добавить фото без свидания'}</button>}
      <input ref={input} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) add(f, { place: s.quizText?.[s.me]?.city, by: me.id }); e.target.value = ''; }} />
      {open && <Viewer p={open} onClose={() => setOpen(null)} />}
    </Screen>
  );
}
