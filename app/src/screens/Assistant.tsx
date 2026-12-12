import { useEffect, useRef, useState } from 'react';
import { api, useStore } from '../store';
import { BackLink, Icon, Screen } from '../ui';

type Msg = { role: 'user' | 'assistant'; text: string };
type Hint = { id: number; text: string };

export function Assistant() {
  const { server, partner } = useStore();
  const [enabled, setEnabled] = useState<boolean | null>(server ? null : false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [hints, setHints] = useState<Hint[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const end = useRef<HTMLDivElement>(null);

  const take = (r: any) => { setEnabled(r.enabled); setMsgs(r.messages); setHints(r.hints); };
  useEffect(() => { if (server) api('/api/ai').then(take).catch(e => setErr(e.message)); }, [server]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length, busy]);

  const send = async () => {
    const t = text.trim(); if (!t || busy) return;
    setText(''); setErr(''); setBusy(true); setMsgs(m => [...m, { role: 'user', text: t }]);
    try { take(await api('/api/ai', { text: t })); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <Screen>
      <BackLink label="Назад" />
      <div className="col" style={{ gap: 4 }}>
        <h1 className="large">Помощник</h1>
        <span className="sub">Личный разговор. {partner ? `${partner.name} его не увидит.` : 'Партнёр его не увидит.'}</span>
      </div>

      {hints.length > 0 && (
        <div className="card col" style={{ gap: 8, background: '#FFF4E5' }}>
          <span className="cap" style={{ color: '#8A4B00' }}>Подсказка для тебя</span>
          <span style={{ fontSize: 16, lineHeight: 1.4 }}>{hints[0].text}</span>
        </div>
      )}

      {enabled === false && (
        <div className="card col" style={{ gap: 8 }}>
          <span className="h3">Скоро здесь</span>
          <span style={{ fontSize: 15, color: '#3A3A3C', lineHeight: 1.4 }}>Помощник знает ваши анкеты и историю свиданий. С ним можно поговорить о том, что волнует, наедине. Он подскажет, как поддержать друг друга, и мягко намекнёт партнёру, не раскрывая твоих слов.</span>
        </div>
      )}

      {enabled && (
        <>
          <div className="col" style={{ gap: 10 }}>
            {!msgs.length && <div className="card sub">Расскажи, что происходит у вас, или спроси, как порадовать {partner?.name ?? 'партнёра'} на этой неделе.</div>}
            {msgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', background: m.role === 'user' ? '#007AFF' : '#fff', color: m.role === 'user' ? '#fff' : '#000', padding: '10px 14px', borderRadius: 18, fontSize: 16, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{m.text}</div>
            ))}
            {busy && <div className="sub">Помощник думает…</div>}
            <div ref={end} />
          </div>
          {err && <div className="sub" style={{ color: '#FF3B30' }}>{err}</div>}
          <div className="row" style={{ gap: 8, position: 'sticky', bottom: 12 }}>
            <input className="field" placeholder="Сообщение" value={text} maxLength={2000} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} />
            <button className="pill" style={{ height: 50, width: 50, borderRadius: 25, padding: 0 }} aria-label="Отправить" disabled={!text.trim() || busy} onClick={send}><Icon name="mail" size={20} color="#fff" /></button>
          </div>
          <span className="sub" style={{ textAlign: 'center' }}>Помощник не заменяет психолога. В опасной ситуации звони в экстренные службы.</span>
        </>
      )}
    </Screen>
  );
}
