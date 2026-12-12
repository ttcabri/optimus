import { useState } from 'react';
import { other, useStore } from '../store';
import { BackLink, Icon, Screen, Sheet, Spark, Tile, useNav } from '../ui';
import { useToast } from '../App';

const GOOD_COLORS = ['#FF2D55', '#AF52DE', '#FF9500', '#1C1C1E', '#32ADE6', '#34C759'];

export function Wallet() {
  const { s, partner, actions } = useStore();
  const { go } = useNav();
  const toast = useToast();
  const myCoupons = s.coupons.filter(c => c.buyer === s.me && c.status === 'pending');
  const owe = s.coupons.filter(c => c.seller === s.me && c.status === 'pending');
  const history = s.history[s.me];

  return (
    <Screen tabs>
      <h1 className="large" style={{ marginTop: 8 }}>Искры</h1>
      <div style={{ background: '#FF9F0A', borderRadius: 24, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#5C2E00', textTransform: 'uppercase', letterSpacing: 0.4 }}>Твой баланс</span>
        <div className="row" style={{ gap: 10 }}><Spark size={40} color="#fff" /><span style={{ fontSize: 56, fontWeight: 800, color: '#fff', letterSpacing: -1 }}>{s.sparks[s.me]}</span></div>
        {partner && <span style={{ fontSize: 15, fontWeight: 500, color: '#5C2E00' }}>{partner.name}: {s.sparks[other(s.me)]}</span>}
      </div>

      <div className="grid2">
        <button className="card col" style={{ textAlign: 'left', gap: 10 }} onClick={() => go('shop')}>
          <Tile icon="shop" color="#FF2D55" />
          <span className="h3">Лавка партнёра</span>
          <span className="sub" style={{ fontSize: 14 }}>{partner?.name}</span>
        </button>
        <button className="card col" style={{ textAlign: 'left', gap: 10 }} onClick={() => go('myshop')}>
          <Tile icon="settings" color="#8E8E93" />
          <span className="h3">Моя лавка</span>
          <span className="sub" style={{ fontSize: 14 }}>Цены назначаешь ты</span>
        </button>
      </div>

      {(myCoupons.length > 0 || owe.length > 0) && (
        <div className="col">
          <span className="cap" style={{ paddingLeft: 16 }}>Купоны</span>
          <div className="group">
            {myCoupons.map(c => (
              <div className="cell" key={c.id}><Tile icon="ticket" color="#34C759" size={36} /><div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{c.title}</span><span className="cell-sub">Твой купон · ждёт выполнения</span></div></div>
            ))}
            {owe.map(c => (
              <div className="cell" key={c.id}><Tile icon="ticket" color="#FF9500" size={36} /><div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{c.title}</span><span className="cell-sub">{partner?.name} купил(а) у тебя</span></div>
                <button className="pill" style={{ background: '#34C759' }} onClick={() => { actions.completeCoupon(c.id); toast('Купон выполнен'); }}>Готово</button></div>
            ))}
          </div>
        </div>
      )}

      <div className="col">
        <span className="cap" style={{ paddingLeft: 16 }}>История</span>
        <div className="group">
          {history.length === 0 && <div className="cell"><span className="sub">Пока пусто. Искры дают за свидания, моменты, анкету и исполненные хотелки.</span></div>}
          {history.slice(0, 30).map((h, i) => (
            <div className="cell" key={i}>
              <div className="cell-main"><span className="cell-title">{h.what}</span><span className="cell-sub" style={{ fontSize: 13 }}>{new Date(h.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span></div>
              <span style={{ fontSize: 17, fontWeight: 700, color: h.amount >= 0 ? '#34C759' : '#FF3B30' }}>{h.amount >= 0 ? '+' : '−'}{Math.abs(h.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  );
}

export function Shop() {
  const { s, partner, actions } = useStore();
  const toast = useToast();
  const seller = other(s.me);
  const goods = s.goods[seller];
  const bal = s.sparks[s.me];
  return (
    <Screen>
      <div className="row-between">
        <BackLink label="Искры" />
        <div className="row" style={{ gap: 6, background: '#FF9F0A', borderRadius: 16, padding: '6px 12px' }}><Spark size={16} color="#fff" /><span style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{bal}</span></div>
      </div>
      <div className="row">
        <div className="avatar" style={{ width: 52, height: 52, background: partner?.color, fontSize: 22 }}>{partner?.name.slice(0, 1)}</div>
        <div className="col" style={{ gap: 2 }}><h1 className="large" style={{ fontSize: 30 }}>Лавка партнёра</h1><span className="sub" style={{ fontSize: 14 }}>Товары и цены назначает: {partner?.name}</span></div>
      </div>
      {goods.length === 0 && <div className="card sub">В лавке пока пусто.</div>}
      <div className="grid2">
        {goods.map((g, i) => {
          const can = bal >= g.price;
          return (
            <div key={g.id} className="card col" style={{ gap: 8, padding: 14 }}>
              <Tile icon="gift" color={GOOD_COLORS[i % GOOD_COLORS.length]} size={40} />
              <span style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.2, minHeight: 38 }}>{g.title}</span>
              <span style={{ fontSize: 12, color: '#8E8E93', minHeight: 15 }}>{g.limit}</span>
              <button disabled={!can} onClick={() => { actions.buyGood(seller, g.id); toast(`Куплено: ${g.title}`); }} style={{ height: 36, borderRadius: 12, background: can ? '#FFF1DC' : '#F2F2F7', color: can ? '#8A4B00' : '#8E8E93', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                <Spark size={14} color={can ? '#C46A00' : '#AEAEB2'} />{g.price}
              </button>
            </div>
          );
        })}
      </div>
      {bal === 0 && <span className="sub" style={{ textAlign: 'center' }}>Отмечайте свидания, чтобы накопить искры</span>}
    </Screen>
  );
}

export function MyShop() {
  const { s, actions } = useStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('50');
  const [limit, setLimit] = useState('');
  const save = () => { actions.addGood({ title: title.trim(), price: Math.max(1, Number(price) || 1), limit: limit.trim() }); setTitle(''); setLimit(''); setOpen(false); };
  return (
    <Screen>
      <BackLink label="Искры" />
      <div className="row-between" style={{ alignItems: 'flex-end' }}>
        <h1 className="large">Моя лавка</h1>
        <button className="round-btn" aria-label="Добавить товар" onClick={() => setOpen(true)}><Icon name="plus" size={18} color="#fff" width={3} /></button>
      </div>
      <span className="sub">Что ты готов(а) сделать для партнёра и за сколько искр. Партнёр покупает, у тебя появляется купон к выполнению.</span>
      <div className="group">
        {s.goods[s.me].map(g => (
          <div className="cell" key={g.id}>
            <div className="cell-main"><span className="cell-title" style={{ fontWeight: 500 }}>{g.title}</span>{g.limit && <span className="cell-sub">{g.limit}</span>}</div>
            <span className="row" style={{ gap: 4, fontWeight: 700 }}><Spark size={14} />{g.price}</span>
            <button className="icon-btn" aria-label="Удалить" onClick={() => actions.removeGood(g.id)}><Icon name="trash" size={16} color="#8E8E93" /></button>
          </div>
        ))}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Новый товар">
        <input className="field" placeholder="Например, массаж 15 минут" value={title} onChange={e => setTitle(e.target.value)} aria-label="Название" autoFocus />
        <input className="field" type="number" inputMode="numeric" placeholder="Цена в искрах" value={price} onChange={e => setPrice(e.target.value)} aria-label="Цена в искрах" />
        <input className="field" placeholder="Ограничение, например раз в неделю" value={limit} onChange={e => setLimit(e.target.value)} aria-label="Ограничение" />
        <button className="btn primary" disabled={!title.trim()} onClick={save}>Добавить</button>
      </Sheet>
    </Screen>
  );
}
