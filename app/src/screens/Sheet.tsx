import { useState } from 'react';
import { other, useStore } from '../store';
import { FIELD_SPARKS, SECTION_SPARKS, SHEET, type Field } from '../data/cheatsheet';
import { BackLink, Icon, Screen, Tile, useNav } from '../ui';

const total = SHEET.reduce((n, s) => n + s.fields.length, 0);
const filledOf = (v: Record<string, string>) => SHEET.reduce((n, s) => n + s.fields.filter(f => v[f.key]).length, 0);

// Карточка-вход для экрана «Хотелки».
export function SheetCard() {
  const { s, partner } = useStore();
  const { go } = useNav();
  const mine = filledOf(s.sheet?.[s.me] ?? {});
  const theirs = filledOf(s.sheet?.[other(s.me)] ?? {});
  return (
    <button className="card row" style={{ gap: 14, textAlign: 'left' }} onClick={() => go('sheet')}>
      <Tile icon="list" color="#AF52DE" size={48} />
      <div className="cell-main">
        <span className="h3">Шпаргалка для подарков</span>
        <span className="sub">Размеры, замеры и вкусы · твоя {mine}/{total}{partner ? ` · ${partner.name} ${theirs}/${total}` : ''}</span>
      </div>
      <span style={{ fontSize: 22, color: '#C7C7CC' }}>›</span>
    </button>
  );
}

function FieldEdit({ f, value, onSave }: { f: Field; value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value);
  const done = !!value;
  return (
    <div className="col" style={{ gap: 6, padding: '12px 16px', borderTop: '0.5px solid #E5E5EA' }}>
      <div className="row-between">
        <span style={{ fontSize: 16, fontWeight: 600 }}>{f.label}</span>
        {done ? <Icon name="check" size={16} color="#34C759" width={3} /> : <span style={{ fontSize: 12, fontWeight: 700, color: '#C46A00' }}>+{FIELD_SPARKS} искр</span>}
      </div>
      {f.hint && <span style={{ fontSize: 13, color: '#6C6C70', lineHeight: 1.35 }}>{f.hint}</span>}
      {f.options ? (
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {f.options.map(o => (
            <button key={o} onClick={() => { const nv = value === o ? '' : o; setV(nv); onSave(nv); }}
              style={{ padding: '7px 12px', borderRadius: 16, fontSize: 14, fontWeight: 600, background: value === o ? '#007AFF' : '#F2F2F7', color: value === o ? '#fff' : '#000' }}>{o}</button>
          ))}
        </div>
      ) : (
        <div className="row" style={{ gap: 8 }}>
          <input className="field gray" style={{ height: 44 }} inputMode={f.num ? 'decimal' : 'text'} placeholder={f.ph ?? (f.unit ? 'Например, 70' : '')} value={v}
            onChange={e => setV(e.target.value)} onBlur={() => v.trim() !== value && onSave(v)} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
          {f.unit && <span className="sub" style={{ minWidth: 24 }}>{f.unit}</span>}
        </div>
      )}
    </div>
  );
}

export function SheetScreen() {
  const { s, partner, actions } = useStore();
  const [tab, setTab] = useState<'mine' | 'theirs'>('mine');
  const [open, setOpen] = useState<string | null>(SHEET[0].id);
  const who = tab === 'mine' ? s.me : other(s.me);
  const vals = s.sheet?.[who] ?? {};
  const filled = filledOf(vals);
  return (
    <Screen>
      <BackLink label="Хотелки" />
      <div className="col" style={{ gap: 4 }}>
        <h1 className="large">Шпаргалка</h1>
        <span className="sub">То, что неловко спрашивать, но очень нужно для подарка. Твою шпаргалку видит только {partner?.name ?? 'партнёр'}.</span>
      </div>
      <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))' }}>
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>Моя</button>
        <button className={tab === 'theirs' ? 'on' : ''} onClick={() => setTab('theirs')}>{partner?.name ?? 'Партнёра'}</button>
      </div>
      <div className="card col" style={{ gap: 6 }}>
        <div className="row-between"><span style={{ fontWeight: 700 }}>Заполнено {filled} из {total}</span>{tab === 'mine' && <span className="sub">+{FIELD_SPARKS} за поле, +{SECTION_SPARKS} за раздел</span>}</div>
        <div className="bar" style={{ height: 6 }}><div style={{ width: `${(filled / total) * 100}%`, background: '#AF52DE' }} /></div>
      </div>

      {SHEET.map(sec => {
        const got = sec.fields.filter(f => vals[f.key]).length;
        const isOpen = open === sec.id;
        return (
          <div key={sec.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <button className="row-between" style={{ width: '100%', padding: '14px 16px' }} onClick={() => setOpen(isOpen ? null : sec.id)}>
              <div className="row" style={{ gap: 12 }}><Tile icon={sec.icon} color={sec.color} size={36} /><span style={{ fontSize: 17, fontWeight: 700 }}>{sec.title}</span></div>
              <span style={{ fontSize: 14, fontWeight: 700, color: got === sec.fields.length ? '#34C759' : '#8E8E93' }}>{got}/{sec.fields.length}</span>
            </button>
            {isOpen && (tab === 'mine'
              ? sec.fields.map(f => <FieldEdit key={f.key} f={f} value={vals[f.key] ?? ''} onSave={v => actions.setSheet(f.key, v)} />)
              : sec.fields.map(f => (
                <div key={f.key} className="row-between" style={{ padding: '12px 16px', borderTop: '0.5px solid #E5E5EA', gap: 12 }}>
                  <span style={{ fontSize: 15, color: '#3A3A3C' }}>{f.label}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: vals[f.key] ? '#000' : '#C7C7CC', textAlign: 'right' }}>{vals[f.key] ? `${vals[f.key]}${f.unit && /^[\d.,\s]+$/.test(vals[f.key]) ? ' ' + f.unit : ''}` : 'пока пусто'}</span>
                </div>
              )))}
          </div>
        );
      })}
      {tab === 'theirs' && filled < total && <span className="sub" style={{ textAlign: 'center' }}>Подскажи {partner?.name ?? 'партнёру'} заполнить: за каждое поле даются искры.</span>}
    </Screen>
  );
}
