import { useState } from 'react';
import { startCode, useStore } from '../store';
import { Avatar, Icon, Screen, useNav } from '../ui';
import { useToast } from '../App';

export function Welcome() {
  const { actions, server, registerRemote, join } = useStore();
  const tgName: string = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.first_name ?? '';
  const [name, setName] = useState(tgName);
  const [joining, setJoining] = useState(!!startCode);
  const [code, setCode] = useState(startCode);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    if (!server) return actions.register(name.trim());
    setBusy(true); setErr('');
    try { joining ? await join(code.trim().toUpperCase(), name.trim()) : await registerRemote(name.trim()); }
    catch (e: any) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <Screen>
      <div style={{ position: 'relative', height: 280, marginTop: 30 }}>
        <div className="medal" style={{ position: 'absolute', left: 30, top: 50, width: 116, height: 116, background: '#FF2D55', transform: 'rotate(-10deg)', boxShadow: 'inset 0 0 0 6px rgba(255,255,255,.35)' }}><Icon name="film" size={50} color="#fff" /></div>
        <div className="medal" style={{ position: 'absolute', right: 30, top: 30, width: 100, height: 100, background: '#FF9500', transform: 'rotate(12deg)', boxShadow: 'inset 0 0 0 6px rgba(255,255,255,.35)' }}><Icon name="bowling" size={44} color="#fff" /></div>
        <div className="medal" style={{ position: 'absolute', left: '50%', marginLeft: -68, top: 130, width: 136, height: 136, background: '#AF52DE', boxShadow: 'inset 0 0 0 7px rgba(255,255,255,.35)' }}><Icon name="heart" size={62} fill="#fff" /></div>
      </div>
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: 44, fontWeight: 800, letterSpacing: -1 }}>Вдвоём</h1>
        <p style={{ margin: 0, fontSize: 19, lineHeight: 1.35, color: '#3A3A3C' }}>Игра, в которой пара собирает ачивки, копит общие воспоминания и исполняет хотелки друг друга</p>
      </div>
      <div className="col" style={{ marginTop: 16 }}>
        <label className="lbl" htmlFor="name">Как тебя зовут?</label>
        <input id="name" className="field" placeholder="Андрей" value={name} onChange={e => setName(e.target.value)} />
      </div>
      {joining && (
        <div className="col">
          <label className="lbl" htmlFor="code">Код пары</label>
          <input id="code" className="field" placeholder="VD-1234" value={code} onChange={e => setCode(e.target.value)} autoCapitalize="characters" />
        </div>
      )}
      {err && <span style={{ color: '#FF3B30', fontSize: 15 }}>{err}</span>}
      <button className="btn tg" disabled={!name.trim() || busy || (joining && !code.trim())} onClick={go}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M21.5 3.5L2.8 10.7c-1 .4-1 1.6.1 1.9l4.6 1.4 1.8 5.6c.3.8 1.3 1 1.9.4l2.6-2.4 4.7 3.5c.7.5 1.7.1 1.9-.8l3-15.3c.2-1.1-.9-2-1.9-1.5zM9.6 14.3l-.4 3.6-1.3-4.3 10-6.2-8.3 6.9z" /></svg>
        {busy ? 'Секунду…' : joining ? 'Присоединиться к паре' : 'Начать'}
      </button>
      {server && <button className="btn ghost" onClick={() => setJoining(!joining)}>{joining ? 'Создать новую пару' : 'У меня есть код пары'}</button>}
    </Screen>
  );
}

export function Invite() {
  const { s, me, partner, actions, server, bot } = useStore();
  const { go } = useNav();
  const toast = useToast();
  const [pname, setPname] = useState('');
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const joinUrl = bot ? `https://t.me/${bot}?start=${s.code}` : '';
  const link = `https://t.me/share/url?url=${encodeURIComponent(joinUrl || s.code)}&text=${encodeURIComponent('Заходи в нашу игру для пары «Вдвоём»! Код пары: ' + s.code)}`;

  return (
    <Screen>
      <div className="col" style={{ gap: 6, marginTop: 20 }}>
        <span className="cap">{partner ? 'Шаг 3 из 3' : 'Шаг 2 из 3'}</span>
        <h1 className="large">{partner ? 'Когда вы вместе?' : 'Позови свою половинку'}</h1>
        <span style={{ fontSize: 17, color: '#3A3A3C', lineHeight: 1.35 }}>
          {partner ? 'С этой даты пойдёт счётчик дней и секретные ачивки.' : 'Игра работает, когда вас двое. Отправь приглашение, и ваши профили свяжутся.'}
        </span>
      </div>

      {!partner && <>
        <div className="card" style={{ borderRadius: 24, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <span className="cap">Код вашей пары</span>
          <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: 4 }}>{s.code}</span>
          <a className="btn tg" href={link} target="_blank" rel="noreferrer" style={{ height: 50, textDecoration: 'none' }}>Отправить в Telegram</a>
          <button className="btn gray" style={{ height: 44 }} onClick={() => { navigator.clipboard?.writeText(s.code).then(() => toast('Код скопирован')).catch(() => toast('Код: ' + s.code)); }}>Копировать код</button>
        </div>
        <div className="group">
          <div className="cell"><Avatar name={me.name} color={me.color} /><span className="cell-title" style={{ flex: 1 }}>{me.name}</span><span style={{ color: '#34C759', fontWeight: 600, fontSize: 15 }}>В игре</span></div>
          <div className="cell"><div className="avatar" style={{ width: 40, height: 40, border: '2px dashed #C7C7CC', color: '#8E8E93' }}>?</div><span className="cell-title muted">Ждём вторую половинку</span></div>
        </div>
        {server ? <div className="demo">Как только партнёр нажмёт на ссылку и введёт имя, он появится здесь сам.</div> : <><div className="demo">Демо-режим: пока нет сервера, партнёр не может зайти со своего телефона. Впиши его имя, и вы будете по очереди играть с одного телефона через переключатель в настройках.</div>
        <div className="row">
          <input className="field" placeholder="Имя партнёра" value={pname} onChange={e => setPname(e.target.value)} aria-label="Имя партнёра" />
          <button className="pill" style={{ height: 50, borderRadius: 14 }} disabled={!pname.trim()} onClick={() => actions.addPartner(pname.trim())}>Добавить</button>
        </div></>}
        <button className="btn ghost" onClick={() => go('quiz')}>Пока заполнить анкету</button>
      </>}

      {partner && <>
        <div className="group">
          <div className="cell"><Avatar name={me.name} color={me.color} /><span className="cell-title" style={{ flex: 1 }}>{me.name}</span><Icon name="check" color="#34C759" width={3} /></div>
          <div className="cell"><Avatar name={partner.name} color={partner.color} /><span className="cell-title" style={{ flex: 1 }}>{partner.name}</span><Icon name="check" color="#34C759" width={3} /></div>
        </div>
        <div className="col">
          <label className="lbl" htmlFor="start">Дата начала отношений</label>
          <input id="start" type="date" className="field" value={start} max={new Date().toISOString().slice(0, 10)} onChange={e => setStart(e.target.value)} />
        </div>
        <button className="btn primary" onClick={() => actions.setStart(new Date(start + 'T12:00:00').toISOString())}>Начать игру</button>
      </>}
    </Screen>
  );
}
