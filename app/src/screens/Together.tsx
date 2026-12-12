import { useState } from 'react';
import { daysTogether, levelOf, other, useStore } from '../store';
import { computeProfile } from '../profile';
import { BackLink, Screen } from '../ui';

// Питомец пары растёт от общего опыта и грустит, если вы давно ничего не делали вместе.
export function petOf(s: ReturnType<typeof useStore>['s']) {
  const last = [...s.dates.filter(d => d.status === 'done').map(d => d.doneAt ?? d.createdAt), ...Object.values(s.achDone)].sort().pop();
  const idle = last ? (Date.now() - new Date(last).getTime()) / 86400000 : daysTogether(s);
  const stage = Math.min(4, Math.floor(levelOf(s.xp).lvl / 3));
  const look = ['🥚', '🐣', '🐥', '🐤', '🦚'][stage];
  const name = ['Яйцо', 'Птенец', 'Цыплёнок', 'Подросток', 'Павлин'][stage];
  const mood = idle < 4 ? 'Счастлив' : idle < 10 ? 'Скучает' : 'Грустит';
  const hint = idle < 4 ? 'Вы молодцы. Так держать.' : idle < 10 ? 'Сходите на свидание, и он повеселеет.' : 'Давно ничего не было вместе. Возьмите любую обычную ачивку сегодня.';
  return { look, name, mood, hint, stage };
}

const REPAIR: Record<string, string> = {
  words: 'ему(ей) важно услышать извинение и объяснение',
  touch: 'лучше просто обнять без лишних слов',
  acts: 'помогает приятное дело для него(неё)',
  humor: 'снимет напряжение хорошая шутка',
};

export function Together() {
  const { s, actions, me, partner } = useStore();
  const pet = petOf(s);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [put, setPut] = useState<Record<string, string>>({});
  const pp = partner ? computeProfile(s, other(s.me)) : undefined;
  const repair = pp ? [...pp.tags].find(t => t.startsWith('repair:'))?.slice(7) : undefined;
  const p = s.peace;

  return (
    <Screen>
      <BackLink label="Назад" />
      <h1 className="large">Вместе</h1>

      <div className="card col" style={{ alignItems: 'center', gap: 6, textAlign: 'center' }}>
        <span style={{ fontSize: 72, lineHeight: 1 }}>{pet.look}</span>
        <span className="h3">Питомец пары · {pet.name}</span>
        <span className="tag" style={{ background: pet.mood === 'Счастлив' ? '#E3F6E8' : '#FFF1DC', color: pet.mood === 'Счастлив' ? '#1A7F37' : '#8A4B00' }}>{pet.mood}</span>
        <span className="sub">{pet.hint} Растёт каждые 3 уровня пары.</span>
      </div>

      <div className="card col" style={{ gap: 10 }}>
        <span className="cap">Мирилка</span>
        {p && !p.done ? (
          p.from === s.me
            ? <span style={{ fontSize: 16 }}>Ты предложил(а) мир. Ждём, что ответит {partner?.name ?? 'партнёр'}.</span>
            : <>
                <span style={{ fontSize: 16 }}>{s.users[p.from]?.name} предлагает помириться.</span>
                <button className="btn primary" onClick={actions.peaceAccept}>Мир</button>
              </>
        ) : (
          <>
            <span style={{ fontSize: 15, color: '#3A3A3C', lineHeight: 1.4 }}>Поссорились? Нажми, и {partner?.name ?? 'партнёр'} увидит, что ты готов(а) мириться.{repair ? ` Подсказка: ${REPAIR[repair]}.` : ''}</span>
            <button className="btn gray" onClick={actions.peaceOffer}>Предложить мир</button>
          </>
        )}
      </div>

      <div className="col" style={{ gap: 10 }}>
        <span className="h2">Копилка мечты</span>
        {s.jars.map(j => {
          const sum = (j.saved.a ?? 0) + (j.saved.b ?? 0);
          return (
            <div className="card col" key={j.id} style={{ gap: 8 }}>
              <div className="row-between"><span className="h3">{j.title}</span>{j.done && <span className="tag" style={{ background: '#E3F6E8', color: '#1A7F37' }}>Собрано</span>}</div>
              <div className="bar"><div style={{ width: `${Math.min(100, (sum / j.target) * 100)}%`, background: '#34C759' }} /></div>
              <span className="sub">{sum} из {j.target} · {me.name}: {j.saved[s.me] ?? 0} · {partner?.name ?? 'партнёр'}: {j.saved[other(s.me)] ?? 0}</span>
              {!j.done && (
                <div className="row" style={{ gap: 8 }}>
                  <input className="field gray" inputMode="numeric" placeholder="Сколько отложили" value={put[j.id] ?? ''} onChange={e => setPut({ ...put, [j.id]: e.target.value.replace(/[^\d]/g, '') })} />
                  <button className="pill" style={{ height: 50, borderRadius: 14 }} disabled={!put[j.id]} onClick={() => { actions.putJar(j.id, Number(put[j.id])); setPut({ ...put, [j.id]: '' }); }}>+</button>
                </div>
              )}
              <button className="btn ghost" style={{ height: 32 }} onClick={() => actions.removeJar(j.id)}>Удалить</button>
            </div>
          );
        })}
        <div className="card col" style={{ gap: 8 }}>
          <span className="sub">Новая цель: поездка, техника, свадьба. Сумма в вашей валюте.</span>
          <input className="field gray" placeholder="На что копим" value={title} maxLength={60} onChange={e => setTitle(e.target.value)} />
          <input className="field gray" inputMode="numeric" placeholder="Сколько нужно" value={target} onChange={e => setTarget(e.target.value.replace(/[^\d]/g, ''))} />
          <button className="btn primary" disabled={!title.trim() || !Number(target)} onClick={() => { actions.addJar(title, Number(target)); setTitle(''); setTarget(''); }}>Создать копилку</button>
        </div>
      </div>
    </Screen>
  );
}
