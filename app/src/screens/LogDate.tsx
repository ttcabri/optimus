import { useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { ACH_BY_ID, catColor, TIERS } from '../data/achievements';
import { matchMoments } from '../match';
import { usePhotos } from '../photos';
import { BackLink, Icon, Screen, Tile, useNav } from '../ui';
import { useToast } from '../App';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// «Отметить свидание»: рассказываешь, что было, приложение находит подходящие моменты.
export function LogDate({ preset: presetArg }: { preset?: string }) {
  const { s, me, actions } = useStore();
  const ideaId = presetArg?.startsWith('idea-') ? presetArg.slice(5) : undefined;
  const idea = ideaId ? s.ideas?.find(i => i.id === ideaId) : undefined;
  const preset = ideaId ? (idea ? matchMoments(idea.title, s.adultOn, 1)[0]?.id : undefined) : presetArg;
  const { replace } = useNav();
  const toast = useToast();
  const { add } = usePhotos();
  const [text, setText] = useState(idea ? `Сделали идею из рилса: ${idea.title}`.slice(0, 300) : '');
  const [day, setDay] = useState(today());
  const [picked, setPicked] = useState<string[]>(preset ? [preset] : []);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const found = useMemo(() => { const m = matchMoments(text, s.adultOn); return preset && !m.some(a => a.id === preset) ? [ACH_BY_ID[preset], ...m] : m; }, [text, s.adultOn, preset]);
  const toggle = (id: string) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));

  const save = async () => {
    setSaving(true);
    const { id, done } = actions.logDate(day, text, picked, ideaId);
    await done;
    for (const f of files) await add(f, { dateId: id, place: s.quizText?.[s.me]?.city, by: me.id });
    const fresh = picked.filter(id => !s.achDone[id]);
    toast(fresh.length ? `Открыт новый момент: ${ACH_BY_ID[fresh[0]].name}${fresh.length > 1 ? ` и ещё ${fresh.length - 1}` : ''}` : picked.length ? 'Свидание засчитано' : 'Свидание отмечено');
    replace('main');
  };

  return (
    <Screen>
      <BackLink label="Назад" />
      <h1 className="large">Отметить свидание</h1>
      {idea && (
        <div className="card row" style={{ gap: 12 }}>
          <div style={{ width: 54, height: 72, borderRadius: 10, flexShrink: 0, background: idea.thumb ? `#E5E5EA url(${idea.thumb}) center/cover` : '#C13584' }} />
          <div className="cell-main"><span className="cap">Идея из рилса · +20 XP сверху</span><span style={{ fontSize: 15, fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{idea.title || idea.platform}</span></div>
        </div>
      )}
      <div className="col">
        <label className="lbl" htmlFor="story">Что было?</label>
        <textarea id="story" className="field" rows={4} value={text} maxLength={2000} onChange={e => setText(e.target.value)}
          placeholder="Гуляли в парке, пили кофе, потом смотрели закат" style={{ height: 'auto', padding: '12px 16px', resize: 'none', fontFamily: 'inherit', fontSize: 17, lineHeight: 1.4 }} />
        <span className="sub">Можно надиктовать: нажми микрофон на клавиатуре.</span>
      </div>

      {found.length > 0 && (
        <div className="col">
          <span className="cap" style={{ paddingLeft: 16 }}>Похоже, вы открыли эти моменты</span>
          <div className="group">
            {found.map(a => {
              const on = picked.includes(a.id); const got = !!s.achDone[a.id];
              return (
                <button key={a.id} className="cell" onClick={() => toggle(a.id)} aria-pressed={on}>
                  <Tile icon={a.icon} color={catColor(a.cat)} size={36} />
                  <div className="cell-main"><span className="cell-title" style={{ fontWeight: 600 }}>{a.name}</span><span className="cell-sub">{got ? 'Уже собран, повтор даёт половину' : `${TIERS[a.tier].name} · +${a.xp} XP`}</span></div>
                  <span className="check" style={{ background: on ? '#34C759' : '#fff', border: on ? 'none' : '2px solid #C7C7CC' }}><Icon name="check" size={14} color="#fff" width={3.5} /></span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {text.trim().length > 8 && !found.length && <div className="card sub">Подходящих моментов не нашлось. Сохраним как свидание, это тоже засчитается.</div>}

      <div className="grid2">
        <div className="card col" style={{ gap: 4 }}>
          <label className="cap" htmlFor="day">Когда</label>
          <input id="day" type="date" value={day} max={today()} onChange={e => setDay(e.target.value || today())} style={{ border: 'none', outline: 'none', fontSize: 16, padding: 0, background: 'transparent' }} />
        </div>
        <button className="card col" style={{ gap: 4, textAlign: 'left' }} onClick={() => input.current?.click()}>
          <span className="cap">Фото</span>
          <span style={{ fontSize: 16 }}>{files.length ? `Выбрано: ${files.length}` : 'Добавить'}</span>
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={e => { setFiles(Array.from(e.target.files ?? []).slice(0, 10)); e.target.value = ''; }} />

      <button className="btn primary" disabled={saving} onClick={save}>{saving ? 'Сохраняю…' : picked.length ? `Засчитать (+${30 + picked.reduce((n, id) => n + (found.find(a => a.id === id)?.xp ?? 0), 0)} XP)` : 'Отметить свидание (+30 XP)'}</button>
    </Screen>
  );
}
