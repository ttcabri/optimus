import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { autoDue, useStore } from './store';
import { Nav, Spark } from './ui';
import { Welcome, Invite } from './screens/Onboarding';
import { Quiz, QuizResults } from './screens/Quiz';
import { Main, Quest, Search, DateScreen, AwardsScreen } from './screens/Game';
import { Wishlist } from './screens/Wishes';
import { Wallet, Shop, MyShop } from './screens/Sparks';
import { Settings } from './screens/Settings';
import { Assistant } from './screens/Assistant';
import { Together } from './screens/Together';
import { Album } from './screens/Album';
import { LogDate } from './screens/LogDate';
import { SheetScreen } from './screens/Sheet';
import { Book, ChapterScreen } from './screens/Book';
import { RoadScreen, NodeScreen, RecapScreen, ExamScreen, EventScreen, WrappedScreen } from './screens/Road';

const ToastC = createContext<(t: string) => void>(() => {});
export const useToast = () => useContext(ToastC);

export default function App() {
  const { s, actions, ready, registered, server, error } = useStore();
  const [stack, setStack] = useState<string[]>(() => { const g = new URLSearchParams(location.search).get('go'); return g === 'log' ? ['main', 'log'] : g === 'ideas' ? ['main', 'ideas'] : ['main']; });
  const [toast, setToast] = useState<string | null>(null);
  const route = stack[stack.length - 1];

  useEffect(() => { if (registered && s.users.a && autoDue(s).length) actions.checkAuto(); }, [s, registered]); // eslint-disable-line
  useEffect(() => { window.scrollTo(0, 0); }, [route]);

  const nav = {
    route,
    go: (r: string) => setStack(st => [...st, r]),
    back: () => setStack(st => (st.length > 1 ? st.slice(0, -1) : ['main'])),
    replace: (r: string) => setStack([r]),
  };
  const timer = useRef<number | undefined>(undefined);
  const showToast = (t: string) => { setToast(t); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(null), 2200); };

  let screen;
  const onboarded = s.users.a && s.users.b && s.startDate;
  if (!ready) screen = <div className="screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: '#8E8E93' }}>Загрузка…</div>;
  else if (server ? !registered : !s.users.a) screen = <Welcome />;
  else if (!onboarded && !route.startsWith('quiz')) screen = <Invite />;
  else {
    const [name, arg] = route.split(':');
    switch (name) {
      case 'road': screen = <RoadScreen />; break;
      case 'node': screen = <NodeScreen key={arg} id={arg} />; break;
      case 'recap': screen = <RecapScreen id={arg} />; break;
      case 'exam': screen = <ExamScreen key={route + stack.length} id={arg} />; break;
      case 'event': screen = <EventScreen />; break;
      case 'wrapped': screen = <WrappedScreen />; break;
      case 'ach': screen = <Book />; break;
      case 'chapter': screen = <ChapterScreen id={arg} />; break;
      case 'awards': screen = <AwardsScreen />; break;
      case 'quest': screen = <Quest id={arg} />; break;
      case 'search': screen = <Search id={arg} />; break;
      case 'date': screen = <DateScreen id={arg} />; break;
      case 'wish': screen = <Wishlist />; break;
      case 'sheet': screen = <SheetScreen />; break;
      case 'ideas': screen = <Wishlist key="ideas" start="ideas" />; break;
      case 'wallet': screen = <Wallet />; break;
      case 'shop': screen = <Shop />; break;
      case 'myshop': screen = <MyShop />; break;
      case 'quiz': screen = <Quiz />; break;
      case 'quizres': screen = <QuizResults />; break;
      case 'settings': screen = <Settings />; break;
      case 'ai': screen = <Assistant />; break;
      case 'together': screen = <Together />; break;
      case 'album': screen = <Album />; break;
      case 'log': screen = <LogDate key={route} preset={arg} />; break;
      default: screen = <Main />;
    }
  }

  return (
    <Nav.Provider value={nav}>
      <ToastC.Provider value={showToast}>
        {screen}
        {toast && <div className="toast"><Spark size={18} />{toast}</div>}
        {error && <div className="toast" style={{ background: '#FF3B30', top: 'auto', bottom: 110 }}>{error}</div>}
      </ToastC.Provider>
    </Nav.Provider>
  );
}
