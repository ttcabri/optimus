import { useState } from 'react';
import { other, useStore } from '../store';
import { QUIZ_BLOCKS, blockColor, questionsFor, SCALE, type Question } from '../data/quiz';
import { coupleInsights, computeProfile, LL_NAME } from '../profile';
import { BackLink, Icon, Screen, useNav } from '../ui';

const isAnswered = (q: Question, opts: Record<string, number[]>, text: Record<string, string>) =>
  q.kind === 'text' || q.kind === 'year' ? !!text[q.key!] : !!opts[q.id]?.length;

export function Quiz() {
  const { s, actions, partner } = useStore();
  const { back, replace, go } = useNav();
  const QS = questionsFor(s.adultOn);
  const mine = s.quiz[s.me] ?? {};
  const myText = s.quizText?.[s.me] ?? {};
  const firstOpen = QS.findIndex(q => !isAnswered(q, mine, myText));
  const [i, setI] = useState(firstOpen === -1 ? QS.length : firstOpen);
  const q = QS[i];
  const initSel = (n: number) => (QS[n] ? s.quiz[s.me]?.[QS[n].id] ?? [] : []);
  const initText = (n: number) => (QS[n]?.key ? s.quizText?.[s.me]?.[QS[n].key!] ?? '' : '');
  const [sel, setSel] = useState<number[]>(initSel(i));
  const [txt, setTxt] = useState(initText(i));

  const goTo = (n: number) => { setI(n); setSel(initSel(n)); setTxt(initText(n)); };

  if (!q) {
    return (
      <Screen>
        <div style={{ marginTop: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
          <div className="medal" style={{ width: 120, height: 120, background: '#34C759', boxShadow: 'inset 0 0 0 6px rgba(255,255,255,.35)' }}><Icon name="check" size={56} color="#fff" width={3} /></div>
          <h1 className="large">Анкета готова</h1>
          <span style={{ fontSize: 17, color: '#3A3A3C' }}>Ответы сохранены. По ним игра подбирает ачивки и подсказки. {partner ? `Совпадения откроются, когда ответит ${partner.name}.` : 'Совпадения появятся, когда партнёр тоже ответит.'}</span>
        </div>
        <button className="btn primary" style={{ marginTop: 20 }} onClick={() => replace('quizres')}>Смотреть, что получилось</button>
        <button className="btn ghost" onClick={() => goTo(0)}>Изменить ответы</button>
        <button className="btn ghost" onClick={back}>Закрыть</button>
      </Screen>
    );
  }

  const free = q.kind === 'text' || q.kind === 'year';
  const toggle = (k: number) => setSel(prev => {
    if (q.kind !== 'multi') return [k];
    if (prev.includes(k)) return prev.filter(x => x !== k);
    if (q.only !== undefined && k === q.only) return [k];
    const base = q.only !== undefined ? prev.filter(x => x !== q.only) : prev;
    if (q.max && base.length >= q.max) return base;
    return [...base, k];
  });
  const yearOk = q.kind !== 'year' || (/^\d{4}$/.test(txt.trim()) && +txt >= 1930 && +txt <= new Date().getFullYear() - 16);
  const canNext = free ? !!txt.trim() && yearOk : sel.length > 0;
  const next = () => {
    if (free) actions.answerText(q.key!, txt.trim()); else actions.answer(q.id, sel);
    goTo(i + 1);
  };
  const sub = q.kind === 'multi' ? `Можно выбрать до ${q.max}` : q.kind === 'scale' ? 'Насколько это про тебя?' : q.kind === 'pair' ? q.hint : free ? q.hint ?? '' : 'Выбери один вариант';
  const color = blockColor(q.block);

  return (
    <Screen>
      <div className="row" style={{ gap: 14 }}>
        <button className="icon-btn" style={{ width: 44, height: 44, borderRadius: 22 }} aria-label="Закрыть анкету" onClick={back}><Icon name="x" size={16} width={3} color="#3A3A3C" /></button>
        <div className="bar" style={{ flex: 1 }}><div style={{ width: `${((i + 1) / QS.length) * 100}%`, background: '#007AFF' }} /></div>
        <span style={{ fontSize: 15, fontWeight: 600, color: '#8E8E93' }}>{i + 1}/{QS.length}</span>
      </div>
      <div className="col" style={{ gap: 10 }}>
        <span className="tag" style={{ alignSelf: 'flex-start', background: color + '22', color: q.block === 'Близость' ? '#000' : color }}>{q.block}</span>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1.15 }}>{q.text}</h1>
        {sub && <span className="sub">{sub}</span>}
        {q.hint && q.kind !== 'pair' && !free && <span className="sub" style={{ color: '#6C6C70' }}>{q.hint}</span>}
      </div>
      {free ? (
        <input className="field" autoFocus inputMode={q.kind === 'year' ? 'numeric' : 'text'} maxLength={q.kind === 'year' ? 4 : 120} placeholder={q.placeholder} value={txt}
          onChange={e => setTxt(q.kind === 'year' ? e.target.value.replace(/\D/g, '') : e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && canNext) next(); }} />
      ) : (
        <div className="col" style={{ gap: 10 }}>
          {q.options.map((o, k) => {
            const on = sel.includes(k);
            return (
              <button key={k} className={'opt' + (on ? ' on' : '')} onClick={() => toggle(k)} aria-pressed={on}>
                {q.kind === 'scale' && <span style={{ width: 26, fontWeight: 700, color: on ? '#007AFF' : '#8E8E93' }}>{k + 1}</span>}
                <span style={{ flex: 1 }}>{o}</span>
                <span className="check" style={{ background: on ? '#007AFF' : '#fff', border: on ? 'none' : '2px solid #C7C7CC' }}><Icon name="check" size={14} color="#fff" width={3.5} /></span>
              </button>
            );
          })}
        </div>
      )}
      <div className="row" style={{ gap: 10, color: '#6C6C70', fontSize: 14 }}>
        <Icon name="lock" size={18} color="#8E8E93" />
        <span>Партнёр увидит твой ответ, только когда ответит сам</span>
      </div>
      <button className="btn primary" disabled={!canNext} onClick={next}>Дальше</button>
      <div className="row-between">
        <button className="btn ghost" style={{ width: 'auto' }} disabled={i === 0} onClick={() => goTo(i - 1)}>Назад</button>
        <button className="btn ghost" style={{ width: 'auto' }} onClick={() => goTo(i + 1)}>Пропустить</button>
        <button className="btn ghost" style={{ width: 'auto' }} onClick={() => go('quizres')}>Итоги</button>
      </div>
    </Screen>
  );
}

const show = (q: Question, opts?: number[], text?: string) =>
  q.kind === 'text' || q.kind === 'year' ? text ?? '' : q.kind === 'scale' ? `${(opts?.[0] ?? 0) + 1} из 5 · ${SCALE[opts?.[0] ?? 0].toLowerCase()}` : (opts ?? []).map(k => q.options[k]).join(', ');

export function QuizResults() {
  const { s, partner, me } = useStore();
  const { go } = useNav();
  const QS = questionsFor(s.adultOn);
  const mine = s.quiz[s.me] ?? {}, theirs = s.quiz[other(s.me)] ?? {};
  const myT = s.quizText?.[s.me] ?? {}, theirT = s.quizText?.[other(s.me)] ?? {};
  const both = QS.filter(q => isAnswered(q, mine, myT) && isAnswered(q, theirs, theirT));
  const comparable = both.filter(q => q.kind !== 'text' && q.kind !== 'year');
  const same = (q: Question) => q.kind === 'scale' ? Math.abs(mine[q.id][0] - theirs[q.id][0]) <= 1 : mine[q.id].some(x => theirs[q.id].includes(x));
  const matched = comparable.filter(same);
  const pct = comparable.length ? Math.round((matched.length / comparable.length) * 100) : 0;
  const answered = QS.filter(q => isAnswered(q, mine, myT)).length;
  const pm = computeProfile(s, s.me);
  const pp = partner ? computeProfile(s, other(s.me)) : undefined;
  const insights = pp && pp.answered > 10 && pm.answered > 10 ? coupleInsights(pm, pp, me.name, partner!.name) : [];

  return (
    <Screen>
      <BackLink label="Назад" />
      <h1 className="large">Итоги анкеты</h1>
      <div className="card dark" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 48, fontWeight: 800 }}>{pct}%</span>
        <div className="col" style={{ gap: 4 }}>
          <span className="h3">{matched.length} из {comparable.length} совпали</span>
          <span style={{ color: '#AEAEB2', fontSize: 15 }}>Ты ответил(а) на {answered} из {QS.length}</span>
        </div>
      </div>
      {answered < QS.length && <button className="btn primary" onClick={() => go('quiz')}>Продолжить анкету</button>}

      {pm.loveLangs.length > 0 && (
        <div className="card col" style={{ gap: 10 }}>
          <span className="cap">Твой язык любви</span>
          {pm.loveLangs.map(l => (
            <div key={l} className="row" style={{ gap: 10 }}>
              <span style={{ width: 120, fontSize: 15, fontWeight: 600 }}>{LL_NAME[l]}</span>
              <div className="bar" style={{ flex: 1 }}><div style={{ width: `${(pm.llScore[l] / 4) * 100}%`, background: '#FF2D55' }} /></div>
            </div>
          ))}
        </div>
      )}

      {insights.length > 0 && (
        <div className="col">
          <span className="cap" style={{ paddingLeft: 16 }}>Что это значит для вас</span>
          <div className="group">
            {insights.map(x => (
              <div className="cell" key={x.title} style={{ alignItems: 'flex-start' }}>
                <div className="cell-main" style={{ gap: 4 }}><span style={{ fontSize: 16, fontWeight: 600 }}>{x.title}</span><span style={{ fontSize: 15, color: '#3A3A3C' }}>{x.text}</span></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!both.length && <div className="card sub">Здесь появятся вопросы, на которые ответили вы оба. Ответы партнёра скрыты, пока ты не ответишь сам.</div>}
      {QUIZ_BLOCKS.map(b => {
        const qs = both.filter(q => q.block === b.name);
        if (!qs.length) return null;
        return (
          <div className="col" key={b.name}>
            <span className="cap" style={{ paddingLeft: 16, color: b.name === 'Близость' ? '#000' : b.color }}>{b.name}</span>
            <div className="group">
              {qs.map(q => {
                const free = q.kind === 'text' || q.kind === 'year';
                const ok = !free && same(q);
                return (
                  <div className="cell" key={q.id} style={{ alignItems: 'flex-start' }}>
                    <div className="cell-main" style={{ gap: 6 }}>
                      <span style={{ fontSize: 16, fontWeight: 600 }}>{q.kind === 'pair' ? q.options.join(' или ') : q.text}</span>
                      <span style={{ fontSize: 14 }}><b style={{ color: me.color }}>{me.name}:</b> {show(q, mine[q.id], myT[q.key ?? ''])}</span>
                      <span style={{ fontSize: 14 }}><b style={{ color: partner?.color }}>{partner?.name}:</b> {show(q, theirs[q.id], theirT[q.key ?? ''])}</span>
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
