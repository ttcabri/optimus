import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { StoreProvider } from './store';

// Ошибки клиента уходят на сервер в лог, чтобы их можно было найти.
const report = (msg: string) => { try { fetch('/api/clientlog', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ msg: msg.slice(0, 2000), ua: navigator.userAgent }) }); } catch { /* */ } };
window.addEventListener('error', e => report('error: ' + (e.error?.stack || e.message)));
window.addEventListener('unhandledrejection', e => report('rejection: ' + String((e.reason && e.reason.stack) || e.reason)));

class Guard extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: Error) { return { err: e.message }; }
  componentDidCatch(e: Error) { report('render: ' + (e.stack || e.message)); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div style={{ padding: 24, fontFamily: '-apple-system, sans-serif' }}>
        <h2>Что-то сломалось</h2>
        <p style={{ color: '#6C6C70' }}>Ошибка уже отправлена разработчику.</p>
        <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, background: '#F2F2F7', padding: 12, borderRadius: 12 }}>{this.state.err}</pre>
        <button style={{ marginTop: 12, padding: '12px 20px', borderRadius: 12, background: '#007AFF', color: '#fff', border: 0, fontSize: 16 }} onClick={() => location.reload()}>Перезагрузить</button>
      </div>
    );
  }
}

createRoot(document.getElementById('root')!).render(
  <Guard>
    <StoreProvider>
      <App />
    </StoreProvider>
  </Guard>
);
