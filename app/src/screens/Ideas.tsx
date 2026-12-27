import { useMemo, useState } from 'react';
import { api, other, SERVER, useStore } from '../store';
import { uid, type Idea, type Shelf } from '../logic';
import { matchMoments } from '../match';
import { useNav } from '../ui';
import { useToast } from '../App';

export const SHELVES: { id: Shelf; name: string; short: string; sub: string }[] = [
  { id: 'near', name: 'Рядом с нами', short: 'Рядом', sub: 'Кафе, бары, прогулки в вашем городе' },
  { id: 'trip', name: 'Съездить', short: 'Съездить', sub: 'Другие города и страны' },
  { id: 'try', name: 'Попробовать', short: 'Попробовать', sub: 'Активности, мастер-классы, рецепты' },
  { id: 'film', name: 'Хотим снять', short: 'Снять', sub: 'Ролики, которые хотите повторить сами' },
];
// Открыть ролик или сайт: внутри Telegram открывается в приложении Инстаграма, Тиктока или браузере.
export const openLink = (u: string) => {
  const tg = (window as any).Telegram?.WebApp;
  if (tg?.openLink) tg.openLink(u, { try_instant_view: false }); else window.open(u, '_blank', 'noopener');
};
const PCOLOR: Record<string, string> = { Instagram: '#C13584', TikTok: '#111111', YouTube: '#FF0000', 'Карты': '#34A853' };

function Thumb({ i, style }: { i: Idea; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(false);
  return (
    <div style={{ background: PCOLOR[i.platform] ?? '#8E8E93', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', ...style }}>
      {i.thumb && !bad ? <img src={i.thumb} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>{i.platform}</span>}
      <span aria-hidden="true" style={{ position: 'absolute', width: 34, height: 34, borderRadius: 17, background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="12" height="14" viewBox="0 0 12 14"><path d="M1 1l10 6-10 6z" fill="#fff" /></svg>
      </span>
    </div>
  );
}

function IdeaSheet({ i, onClose }: { i: Idea; onClose: () => void }) {
  const { s, actions } = useStore();
  const { go } = useNav();
  const moments = useMemo(() => matchMoments(i.title, s.adultOn, 2), [i.title, s.adultOn]);
  const mine = !!i.likes[s.me], theirs = !!i.likes[other(s.me)];
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 60, display: 'flex', alignItems: 'flex-end' }}>
      <div onClick={e => e.stopPropagation()} className="col" style={{ background: '#F2F2F7', width: '100%', borderRadius: '20px 20px 0 0', padding: 16, gap: 12, maxHeight: '88vh', overflowY: 'auto' }}>
        <button className="row" style={{ gap: 12, alignItems: 'flex-start', textAlign: 'left' }} onClick={() => openLink(i.url)}>
          <Thumb i={i} style={{ width: 90, height: 120, borderRadius: 12, flexShrink: 0 }} />
          <div className="col" style={{ gap: 4, flex: 1 }}>
            <span className="cap">{i.platform}{i.author ? ` · ${i.author}` : ''}</span>
            <span style={{ fontSize: 15, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{i.title || 'Без описания'}</span>
          </div>
        </button>
        <button className="btn primary" onClick={() => openLink(i.url)}>{i.platform === 'Карты' ? 'Открыть на карте' : /Instagram|TikTok|YouTube/.test(i.platform) ? 'Смотреть ролик' : 'Открыть ссылку'}</button>
        {i.dateId
          ? <button className="card row-between" style={{ background: '#E3F6E8' }} onClick={() => { onClose(); go('date:' + i.dateId); }}><span style={{ fontWeight: 700, color: '#1A7F37' }}>✓ Сделали</span><span className="sub">Открыть страницу ›</span></button>
          : <button className="btn" style={{ background: '#34C759', color: '#fff' }} onClick={() => { onClose(); go('log:idea-' + i.id); }}>Сделали! Отметить свидание</button>}
        <button className="card row-between" onClick={() => actions.likeIdea(i.id)}>
          <span style={{ fontWeight: 600, color: mine ? '#FF2D55' : '#000' }}>{mine ? '♥ Я хочу' : '♡ Тоже хочу'}</span>
          <span className="sub">{theirs ? `${s.users[other(s.me)]?.name ?? 'Партнёр'} хочет` : 'Партнёр пока не отметил'}</span>
        </button>
        <div className="col" style={{ gap: 6 }}>
          <span className="cap" style={{ paddingLeft: 4 }}>Полка</span>
          <div className="seg" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))' }}>
            {SHELVES.map(sh => <button key={sh.id} className={i.shelf === sh.id ? 'on' : ''} onClick={() => actions.setIdeaShelf(i.id, sh.id)}>{sh.short}</button>)}
          </div>
        </div>
        {moments.length > 0 && (
          <div className="col" style={{ gap: 6 }}>
            <span className="cap" style={{ paddingLeft: 4 }}>Похоже на страницу в книге</span>
            {moments.map(a => (
              <button key={a.id} className="card col" style={{ textAlign: 'left', gap: 2 }} onClick={() => { onClose(); go('quest:' + a.id); }}>
                <span style={{ fontWeight: 600 }}>{a.name}</span><span className="sub">{a.desc}</span>
              </button>
            ))}
          </div>
        )}
        <span className="sub" style={{ textAlign: 'center' }}>Добавил(а) {s.users[i.by]?.name} · {new Date(i.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span>
        <button className="btn ghost" style={{ color: '#FF3B30' }} onClick={() => { actions.removeIdea(i.id); onClose(); }}>Удалить</button>
      </div>
    </div>
  );
}

function Row({ title, sub, list, onOpen }: { title: string; sub: string; list: Idea[]; onOpen: (i: Idea) => void }) {
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="col" style={{ gap: 2 }}>
        <span className="h2">{title} <span style={{ color: '#8E8E93', fontWeight: 600 }}>{list.length}</span></span>
        <span className="sub">{sub}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8 }}>
        {list.map(i => (
          <button key={i.id} onClick={() => onOpen(i)} className="col" style={{ textAlign: 'left', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
            <div style={{ position: 'relative' }}>
              <Thumb i={i} style={{ aspectRatio: '3 / 4', width: '100%' }} />
              {i.likes.a && i.likes.b && <span style={{ position: 'absolute', top: 6, right: 6, background: '#FF2D55', color: '#fff', borderRadius: 10, fontSize: 11, fontWeight: 700, padding: '2px 6px' }}>оба ♥</span>}
            </div>
            <span style={{ padding: '6px 8px 8px', fontSize: 12, fontWeight: 600, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{i.title || i.platform}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// Доска «Хотим вместе»: рилсы и ссылки по полкам. Тап по карточке открывает ролик или сайт.
export function IdeasBoard() {
  const { s, actions, bot } = useStore();
  const toast = useToast();
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const ideas = s.ideas ?? [];
  const doneIdeas = ideas.filter(i => i.dateId);
  const both = ideas.filter(i => i.likes.a && i.likes.b && !i.dateId);
  const current = openId ? ideas.find(i => i.id === openId) ?? null : null;

  const add = async () => {
    const url = (link.match(/https?:\/\/\S+/) || [])[0];
    if (!url) { toast('Вставь ссылку'); return; }
    setBusy(true);
    try {
      if (SERVER) await api('/api/idea', { url: link });
      else actions.addIdea({ id: uid(), url, platform: 'Ссылка', title: link.replace(url, '').trim(), author: '', thumb: '', shelf: 'try' });
      setLink(''); toast('Добавлено в идеи');
      if (SERVER) setTimeout(() => location.reload(), 400);
    } catch (e: any) { toast(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="col" style={{ gap: 18 }}>
      <div className="card col" style={{ gap: 8 }}>
        <span style={{ fontWeight: 700 }}>Увидел классное место в рилсе?</span>
        <span className="sub">В Инстаграме или Тиктоке нажми «Поделиться», выбери Telegram и чат с ботом{bot ? ` @${bot}` : ''}. Он сам разложит ролик по полкам. Или вставь ссылку сюда.</span>
        <div className="row" style={{ gap: 8 }}>
          <input className="field gray" inputMode="url" placeholder="Ссылка на рилс, сайт или место" value={link} onChange={e => setLink(e.target.value)} />
          <button className="pill" style={{ height: 50, borderRadius: 14 }} disabled={busy || !link.trim()} onClick={add}>{busy ? '…' : 'Ок'}</button>
        </div>
      </div>
      {!ideas.length && <span className="sub" style={{ textAlign: 'center' }}>Здесь появятся ваши идеи: кафе, места, поездки и ролики, которые хотите снять.</span>}
      {both.length > 0 && <Row title="Оба хотим ♥" sub="Вы оба отметили эти идеи" list={both} onOpen={i => setOpenId(i.id)} />}
      {SHELVES.map(sh => { const l = ideas.filter(i => i.shelf === sh.id && !i.dateId); return l.length ? <Row key={sh.id} title={sh.name} sub={sh.sub} list={l} onOpen={i => setOpenId(i.id)} /> : null; })}
      {doneIdeas.length > 0 && <Row title="Сделали ✓" sub="Идеи, которые вы уже прожили" list={doneIdeas} onOpen={i => setOpenId(i.id)} />}
      {current && <IdeaSheet i={current} onClose={() => setOpenId(null)} />}
    </div>
  );
}
