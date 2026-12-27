import { useState } from 'react';
import { other, useStore, type Wish } from '../store';
import { Icon, Screen, Sheet, Tile } from '../ui';
import { useToast } from '../App';
import { IdeasBoard, openLink } from './Ideas';
import { SheetCard } from './Sheet';

const KINDS: Wish['kind'][] = ['Подарок', 'Впечатление', 'Цель'];
const kindStyle = (k: Wish['kind']) => k === 'Подарок' ? { icon: 'gift', color: '#FF9500' } : k === 'Впечатление' ? { icon: 'star', color: '#AF52DE' } : { icon: 'check', color: '#34C759' };

export function Wishlist({ start }: { start?: 'things' | 'ideas' } = {}) {
  const { s, partner, actions } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<'mine' | 'theirs' | 'shared'>('mine');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<Wish['kind']>('Подарок');
  const [price, setPrice] = useState('');
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState<'things' | 'ideas'>(start ?? 'things');

  const owner = tab === 'mine' ? s.me : tab === 'theirs' ? other(s.me) : 'shared';
  const list = s.wishes.filter(w => w.owner === owner);
  const canAdd = tab !== 'theirs';

  const save = () => {
    actions.addWish({ owner: owner as Wish['owner'], title: title.trim(), kind, price: price.trim(), url: url.trim() || undefined });
    setTitle(''); setPrice(''); setUrl(''); setOpen(false);
  };

  return (
    <Screen tabs>
      <div className="row-between" style={{ alignItems: 'flex-end', marginTop: 8 }}>
        <h1 className="large">Хотелки</h1>
        {mode === 'things' && canAdd && <button className="round-btn" aria-label="Добавить хотелку" onClick={() => setOpen(true)}><Icon name="plus" size={18} color="#fff" width={3} /></button>}
      </div>
      <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}>
        <button className={mode === 'things' ? 'on' : ''} onClick={() => setMode('things')}>Вещи</button>
        <button className={mode === 'ideas' ? 'on' : ''} onClick={() => setMode('ideas')}>Хотим вместе{s.ideas?.length ? ` · ${s.ideas.length}` : ''}</button>
      </div>
      {mode === 'ideas' ? <IdeasBoard /> : <>
      <SheetCard />
      <div className="seg" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>Мои</button>
        <button className={tab === 'theirs' ? 'on' : ''} onClick={() => setTab('theirs')}>{partner?.name ?? 'Партнёра'}</button>
        <button className={tab === 'shared' ? 'on' : ''} onClick={() => setTab('shared')}>Общие</button>
      </div>

      {list.length === 0 ? (
        <div className="card col" style={{ alignItems: 'center', textAlign: 'center', padding: 28, gap: 10 }}>
          <Tile icon="gift" color="#FF9500" size={56} />
          <span className="h3">{tab === 'theirs' ? `${partner?.name ?? 'Партнёр'} пока ничего не добавил(а)` : 'Добавь первую хотелку'}</span>
          <span className="sub">{tab === 'mine' ? 'Подарки, впечатления, цели. Партнёр увидит и сможет тайно забронировать.' : tab === 'shared' ? 'То, что вы хотите сделать или купить вместе.' : 'Когда появятся хотелки, ты сможешь их тайно забронировать.'}</span>
          {canAdd && <button className="pill" onClick={() => setOpen(true)}>Добавить</button>}
        </div>
      ) : (
        <div className="group">
          {list.map(w => {
            const k = kindStyle(w.kind);
            const bookedByMe = w.bookedBy === s.me;
            return (
              <div className="cell" key={w.id} style={{ opacity: w.done ? 0.55 : 1 }}>
                <Tile icon={k.icon} color={k.color} size={48} />
                <div className="cell-main" style={{ gap: 3 }}>
                  <span className="cell-title" style={{ fontWeight: 500, textDecoration: w.done ? 'line-through' : 'none' }}>{w.title}</span>
                  <span className="cell-sub">{w.kind}{w.price ? ' · ' + w.price : ''}</span>
                  {w.url && <button onClick={() => openLink(w.url!)} style={{ alignSelf: 'flex-start', color: '#007AFF', fontSize: 14, fontWeight: 600 }}>Открыть ссылку ↗</button>}
                  {tab === 'theirs' && bookedByMe && !w.done && <span className="tag" style={{ alignSelf: 'flex-start', background: '#E3F6E8', color: '#1A7F37', fontSize: 12, padding: '3px 8px' }}>Ты забронировал(а) · не видно</span>}
                </div>
                {tab === 'theirs' && !w.done && (
                  w.bookedBy && !bookedByMe ? <span className="sub" style={{ fontSize: 13 }}>Занято</span> :
                  bookedByMe ? <button className="pill" style={{ background: '#34C759' }} onClick={() => { actions.fulfillWish(w.id); toast('Хотелка исполнена! +50 искр'); }}>Подарил(а)</button> :
                  <button className="pill soft" onClick={() => actions.bookWish(w.id)}>Бронь</button>
                )}
                {tab === 'shared' && !w.done && <button className="pill soft" onClick={() => { actions.fulfillWish(w.id); toast('Сделали вместе! +30 искр'); }}>Сделали</button>}
                {tab !== 'theirs' && <button className="icon-btn" aria-label="Удалить" onClick={() => actions.removeWish(w.id)}><Icon name="trash" size={16} color="#8E8E93" /></button>}
              </div>
            );
          })}
        </div>
      )}
      {tab === 'theirs' && <div className="row" style={{ gap: 10, color: '#6C6C70', fontSize: 14, alignItems: 'flex-start' }}><Icon name="lock" size={18} color="#8E8E93" /><span>Бронь секретная: хозяин хотелки не узнает, что подарок уже в пути</span></div>}
      </>}

      <Sheet open={open} onClose={() => setOpen(false)} title={tab === 'shared' ? 'Общая хотелка' : 'Моя хотелка'}>
        <input className="field" placeholder="Что хочется?" value={title} onChange={e => setTitle(e.target.value)} aria-label="Название" autoFocus />
        <div className="seg" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
          {KINDS.map(k => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{k}</button>)}
        </div>
        <input className="field" placeholder="Примерная цена, необязательно" value={price} onChange={e => setPrice(e.target.value)} aria-label="Цена" />
        <input className="field" inputMode="url" placeholder="Ссылка на товар или сайт, необязательно" value={url} onChange={e => setUrl(e.target.value)} aria-label="Ссылка" />
        <button className="btn primary" disabled={!title.trim()} onClick={save}>Добавить</button>
      </Sheet>
    </Screen>
  );
}
