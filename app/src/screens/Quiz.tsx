import { useState } from 'react';
import { other, useStore } from '../store';
import { QUESTIONS, QUIZ_BLOCKS, blockColor } from '../data/quiz';
import { BackLink, Icon, Screen, useNav } from '../ui';

export function Quiz() {
  const { s, actions, partner } = useStore();
  const { back, replace, go } = useNav();
  const mine = s.quiz[s.me];
  const firstOpen = QUESTIONS.findIndex(q => !mine[q.id]);
  const [i, setI] = useState(firstOpen === -1 ? QUESTIONS.length : firstOpen);
  const q = QUESTIONS[i];
  const [sel, setSel] = useState<number[]>(q ? mine[q.id] ?? [] : []);

  const goTo = (n: number) => { setI(n); setSel(QUESTIONS[n] ? s.quiz[s.me][QUESTIONS[n].id] ?? [] : []); };

  if (!q) {
    return (
      <Screen>
        <div style={{ marginTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
          <div className="medal" style={{ width: 120, height: 120, background: '#34C759', boxShadow: 'inset 0 0 0 6px rgba(255,255,255,.35)' }}><Icon name="check" size={56} color="#fff" width={3} /></div>
          <h1 className="large">Анкета готова</h1>
          <span style={{ fontSize: 17, color: '#3A3A3C' }}>Все 40 ответов сохранены. {partner ? `Совпадения откроются по мере того, как ответит ${partner.name}.` : 'Совпадения появятся, когда партнёр тоже ответит.'}</span>
        </div>
        <button className="btn primary" style={{ marginTop: 20 }} onClick={() => replace('quizres')}>Смотреть совпадения</button>
        <button className="btn ghost" onClick={() => { goTo(0); }}>Изменить ответы</button>
        <button className="btn ghost" onClick={back}>Закрыть</button>
      </Screen>
    );
  }

  const toggle = (k: number) => setSel(prev => q.multi ? (prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k]) : [k]);
  const next = () => { actions.answer(q.id, sel); goTo(i + 1); };

  return (
    <Screen>
      <div className="row" style={{ gap: 14 }}>
        <button className="icon-btn" style={{ width: 44, height: 44, borderRadius: 22 }} aria-label="Закрыть анкету" onClick={back}><Icon name="x" size={16} width={3} color="#3A3A3C" /></button>
        <div className="bar" style={{ flex: 1 }}><div style={{ width: `${((i + 1) / QUESTIONS.length) * 100}%`, background: '#007AFF' }} /></div>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#8E8E93' }}>{i + 1}/{QUESTIONS.length}</span>
      </div>
      <div className="col" style={{ gap: 10 }}>
        <span className="tag" style={{ alignSelf: 'flex-start', background: blockColor(q.block) + '22', color: blockColor(q.block) }}>{q.block}</span>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1.15 }}>{q.text}</h1>
        <span className="sub">{q.multi ? 'Можно выбрать несколько' : 'Выбери один вариант'}</span>
      </div>
      <div className="col" style={{ gap: 10 }}>
        {q.options.map((o, k) => {
          const on = sel.includes(k);
          return (
            <button key={k} className={'opt' + (on ? ' on' : '')} onClick={() => toggle(k)} aria-pressed={on}>
              <span style={{ flex: 1 }}>{o}</span>
              <span className="check" style={{ background: on ? '#007AFF' : '#fff', border: on ? 'none' : '2px solid #C7C7CC' }}><Icon name="check" size={14} color="#fff" width={3.5} /></span>
            </button>
          );
        })}
      </div>
      <div className="row" style={{ gap: 10, color: '#6C6C70', fontSize: 14 }}>
        <Icon name="lock" size={18} color="#8E8E93" />
        <span>Партнёр увидит твой ответ, только когда ответит сам</span>
      </div>
      <button className="btn primary" disabled={!sel.length} onClick={next}>Дальше</button>
      <div className="row-between">
        <button className="btn ghost" style={{ width: 'auto' }} disabled={i === 0} onClick={() => goTo(i - 1)}>Назад</button>
        <button className="btn ghost" style={{ width: 'auto' }} onClick={() => go('quizres')}>Совпадения</button>
      </div>
    </Screen>
  );
}

export function QuizResults() {
  const { s, partner, me } = useStore();
  const { go } = useNav();
  const mine = s.quiz[s.me];
  const theirs = s.quiz[other(s.me)];
  const both = QUESTIONS.filter(q => mine[q.id] && theirs[q.id]);
  const matched = both.filter(q => mine[q.id].some(x => theirs[q.id].includes(x)));
  const pct = both.length ? Math.round((matched.length / both.length) * 100) : 0;
  const answered = QUESTIONS.filter(q => mine[q.id]).length;

  return (
    <Screen>
      <BackLink label="Назад" />
      <h1 className="large">Совпадения</h1>
      <div className="card dark" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 48, fontWeight: 800 }}>{pct}%</span>
        <div className="col" style={{ gap: 4 }}>
          <span className="h3">{matched.length} из {both.length} совпали</span>
          <span style={{ color: '#AEAEB2', fontSize: 15 }}>Ты ответил(а) на {answered} из 40{partner ? `, открыто ${both.length}` : ''}</span>
        </div>
      </div>
      {answered < 40 && <button className="btn primary" onClick={() => go('quiz')}>Продолжить анкету</button>}
      {!both.length && <div className="card sub">Здесь появятся вопросы, на которые ответили вы оба. Ответы партнёра скрыты, пока ты не ответишь сам.</div>}
      {QUIZ_BLOCKS.map(b => {
        const qs = both.filter(q => q.block === b.name);
        if (!qs.length) return null;
        return (
          <div className="col" key={b.name}>
            <span className="cap" style={{ paddingLeft: 16, color: b.color }}>{b.name}</span>
            <div className="group">
              {qs.map(q => {
                const m = mine[q.id], t = theirs[q.id];
                const ok = m.some(x => t.includes(x));
                return (
                  <div className="cell" key={q.id} style={{ alignItems: 'flex-start' }}>
                    <div className="cell-main" style={{ gap: 6 }}>
                      <span style={{ fontSize: 16, fontWeight: 600 }}>{q.text}</span>
                      <span style={{ fontSize: 14 }}><b style={{ color: me.color }}>{me.name}:</b> {m.map(k => q.options[k]).join(', ')}</span>
                      <span style={{ fontSize: 14 }}><b style={{ color: partner?.color }}>{partner?.name}:</b> {t.map(k => q.options[k]).join(', ')}</span>
                    </div>
                    {ok && <span className="tag" style={{ background: '#E3F6E8', color: '#1A7F37', flexShrink: 0 }}>Совпало</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </Screen>
  );
}
