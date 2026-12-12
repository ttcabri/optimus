import { useState } from 'react';
import { useStore } from '../store';
import { Avatar, BackLink, Icon, Screen } from '../ui';
import { useToast } from '../App';

export function Settings() {
  const { s, me, partner, actions, server } = useStore();
  const toast = useToast();
  const [armed, setArmed] = useState(false);
  return (
    <Screen>
      <BackLink label="Мы" />
      <h1 className="large">Профиль</h1>
      <div className="group">
        <div className="cell"><Avatar name={me.name} color={me.color} /><div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{me.name}</span><span className="cell-sub">Это ты сейчас</span></div></div>
        {partner && <div className="cell"><Avatar name={partner.name} color={partner.color} /><div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{partner.name}</span><span className="cell-sub">Пара · код {s.code}</span></div></div>}
      </div>

      {partner && !server && (
        <div className="col">
          <div className="demo">Демо-режим: пока нет сервера, вы играете с одного телефона. Переключайся, чтобы отвечать и подтверждать моменты за второго.</div>
          <button className="btn primary" onClick={() => { actions.switchUser(); toast(`Сейчас играет: ${partner.name}`); }}>
            <Icon name="swap" size={20} color="#fff" width={2.4} />Переключиться на: {partner.name}
          </button>
        </div>
      )}

      <div className="group">
        <button className="cell" onClick={actions.toggleAdult} aria-pressed={s.adultOn}>
          <div className="cell-main"><span className="cell-title">Ачивки 18+</span><span className="cell-sub">Скрытая категория, включается по согласию обоих</span></div>
          <span style={{ width: 51, height: 31, borderRadius: 16, background: s.adultOn ? '#34C759' : '#E5E5EA', position: 'relative', flexShrink: 0, transition: 'background .2s' }}>
            <span style={{ position: 'absolute', top: 2, left: s.adultOn ? 22 : 2, width: 27, height: 27, borderRadius: 14, background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,.2)', transition: 'left .2s' }} />
          </span>
        </button>
      </div>

      {!server && <button className="btn danger" onClick={() => (armed ? actions.reset() : setArmed(true))}>{armed ? 'Точно? Нажми ещё раз' : 'Сбросить всё и начать заново'}</button>}
    </Screen>
  );
}
