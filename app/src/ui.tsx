import { createContext, useContext, type ReactNode, type CSSProperties } from 'react';
import { type Achievement, catColor } from './data/achievements';

const P: Record<string, string> = {
  film: 'M4 5h16v14H4zM4 9h16M9 5v4M15 5v4',
  snow: 'M12 2v20M2 12h20M5 5l14 14M19 5L5 19',
  bowling: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM10 8v.01M14 8v.01M12 11v.01',
  key: 'M8 14a5 5 0 1 1 3.5-1.5L20 21M16 17l2-2',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0zM20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0z',
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  candle: 'M12 3c2 2 2 4 0 5c-2-1-2-3 0-5zM8 10h8v11H8z',
  coffee: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M8 2v3M12 2v3',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  pan: 'M3 11h14a7 7 0 0 1-14 0zM17 12h4M8 4c0 2 2 2 2 4M12 4c0 2 2 2 2 4',
  ghost: 'M12 3a7 7 0 0 0-7 7v11l3-2 2 2 2-2 2 2 2-2 3 2V10a7 7 0 0 0-7-7zM9.5 10v.01M14.5 10v.01',
  home: 'M3 10l9-7 9 7v10H3zM9 20v-6h6v6',
  puzzle: 'M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4z',
  dice: 'M5 5h14v14H5zM9 9v.01M15 15v.01M15 9v.01M9 15v.01M12 12v.01',
  city: 'M3 21h18M5 21V8l6-4v17M11 21V10h8v11M8 10v.01M8 14v.01M15 14v.01',
  wave: 'M2 10c3-3 5 3 8 0s5 3 8 0 4 0 4 0M2 16c3-3 5 3 8 0s5 3 8 0 4 0 4 0',
  bike: 'M5.5 17.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM18.5 17.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM5.5 14L9 7h5l4.5 7M9 7l3 7',
  museum: 'M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8',
  plane: 'M2 16l20-8-6 12-3-5-5 3z',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  game: 'M6 9h12a4 4 0 0 1 0 8c-2 0-3-2-6-2s-4 2-6 2a4 4 0 0 1 0-8zM8 11v4M6 13h4M16 12v.01M18 14v.01',
  phone: 'M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
  'phone-off': 'M7 2h10v20H7zM11 18h2M3 3l18 18',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7L12 3z',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
  check: 'M5 12l5 5 9-10',
  users: 'M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 11a3 3 0 1 0 0-6M21 20c0-2-1.5-4-4-4.7',
  tree: 'M12 2l5 8h-3l4 6H6l4-6H7zM12 16v6',
  flower: 'M12 12a3 3 0 1 0 0-6a3 3 0 1 0 0 6zM12 12v9M8 17c2 0 4 1 4 4M16 17c-2 0-4 1-4 4',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z',
  bed: 'M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6',
  flame: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z',
  heart: 'M12 21s-7.5-4.6-9.5-9.2C1 8.1 3.4 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.6 0 6 3.6 4.5 7.3C19.5 16.4 12 21 12 21z',
  peace: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 3v18M12 12l-6.4 6.4M12 12l6.4 6.4',
  car: 'M3 13l2-6h14l2 6v5H3zM3 13h18M7 18v2M17 18v2',
  lock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM16.5 16.5L21 21',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  shop: 'M4 9l1.5-5h13L20 9M4 9h16v11H4z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  ticket: 'M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM14 7v12',
  medal: 'M12 3a6 6 0 1 0 0 12a6 6 0 1 0 0-12zM8.5 14L7 22l5-3 5 3-1.5-8',
  list: 'M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01',
  swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  euro: 'M18 6a7 7 0 1 0 0 12M4 10h9M4 14h9',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7z',
  settings: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
};

export function Icon({ name, size = 22, color = 'currentColor', width = 2, fill, style }: { name: string; size?: number; color?: string; width?: number; fill?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ?? 'none'} stroke={fill ? 'none' : color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
      <path d={P[name] ?? P.star} />
    </svg>
  );
}

export function Spark({ size = 16, color = '#FF9F0A' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path transform="translate(0 3) scale(0.85)" d={P.heart} />
      <path d="M20.5 0.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" />
    </svg>
  );
}

export function Medal({ a, done, size = 64 }: { a: Achievement; done: boolean; size?: number }) {
  return (
    <div className="medal" style={{ width: size, height: size, background: done ? catColor(a.cat) : '#E5E5EA', boxShadow: done ? 'inset 0 0 0 ' + Math.round(size / 18) + 'px rgba(255,255,255,0.35)' : 'none' }}>
      <Icon name={done ? a.icon : 'lock'} size={Math.round(size * 0.44)} color={done ? '#fff' : '#8E8E93'} />
    </div>
  );
}

export function Avatar({ name, color, size = 40, ring }: { name: string; color: string; size?: number; ring?: boolean }) {
  return <div className="avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.4, border: ring ? '2px solid #F2F2F7' : 'none' }}>{(name || '?').slice(0, 1).toUpperCase()}</div>;
}

// --- navigation ---
type NavCtx = { route: string; go: (r: string) => void; back: () => void; replace: (r: string) => void };
export const Nav = createContext<NavCtx | null>(null);
export const useNav = () => useContext(Nav)!;

export function BackLink({ label }: { label: string }) {
  const { back } = useNav();
  return (
    <button className="back" onClick={back}>
      <svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="#007AFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 2L2 10l8 8" /></svg>
      {label}
    </button>
  );
}

const TABS = [
  { r: 'main', label: 'Мы', icon: 'heart' },
  { r: 'album', label: 'Альбом', icon: 'camera' },
  { r: 'wish', label: 'Хотелки', icon: 'gift' },
  { r: 'wallet', label: 'Искры', icon: 'spark' },
];

export function TabBar() {
  const { route, replace } = useNav();
  const top = route.split(':')[0];
  return (
    <nav className="tabbar">
      {TABS.map(t => {
        const on = top === t.r;
        const c = on ? '#FF2D55' : '#8E8E93';
        return (
          <button key={t.r} className="tab" style={{ color: c }} onClick={() => replace(t.r)}>
            {t.icon === 'spark' ? <Spark size={26} color={c} /> : <Icon name={t.icon} size={26} color={c} width={on ? 2.3 : 2} />}
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}

export function Screen({ children, tabs, dark }: { children: ReactNode; tabs?: boolean; dark?: boolean }) {
  return (
    <div className={'screen' + (dark ? ' dark' : '')}>
      <div className="content" style={{ paddingBottom: tabs ? 110 : 32 }}>{children}</div>
      {tabs && <TabBar />}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="sheet-bg" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <span className="h3">{title}</span>
          <button className="icon-btn" aria-label="Закрыть" onClick={onClose}><Icon name="x" size={16} width={3} color="#3A3A3C" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Tile({ icon, color, size = 44 }: { icon: string; color: string; size?: number }) {
  return <div className="tile" style={{ width: size, height: size, background: color, borderRadius: size * 0.28 }}><Icon name={icon} size={size * 0.52} color="#fff" /></div>;
}

export const plural = (n: number, one: string, few: string, many: string) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
};
