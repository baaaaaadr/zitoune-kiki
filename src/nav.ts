import { create } from 'zustand';
import type { Subject } from './engine/types';

export type Route =
  | { name: 'home' }
  | { name: 'subject'; subject: Subject }
  | { name: 'activity'; skill: string; mission?: number }
  | { name: 'photo'; id: string }
  | { name: 'lab' }
  | { name: 'atelier' }
  | { name: 'color'; page: string }
  | { name: 'garden' }
  | { name: 'parent' }
  | { name: 'missionDone' }
  | { name: 'lessons'; subject?: Subject }
  | { name: 'lesson'; id: string };

interface Nav {
  stack: Route[];
  go: (r: Route) => void;
  replace: (r: Route) => void;
  back: () => void;
  home: () => void;
  _pop: () => void;
}

export const useNav = create<Nav>()((set, get) => ({
  stack: [{ name: 'home' }],
  go: (r) => {
    history.pushState({ d: get().stack.length + 1 }, '');
    set((s) => ({ stack: [...s.stack, r] }));
  },
  replace: (r) => set((s) => ({ stack: [...s.stack.slice(0, -1), r] })),
  back: () => {
    if (get().stack.length > 1) history.back();
  },
  home: () => {
    const n = get().stack.length - 1;
    if (n > 0) history.go(-n);
  },
  _pop: () => set((s) => (s.stack.length > 1 ? { stack: s.stack.slice(0, -1) } : s)),
}));

let installed = false;
export function installBackHandler() {
  if (installed) return;
  installed = true;
  history.replaceState({ d: 1 }, '');
  window.addEventListener('popstate', (e) => {
    const depth = (e.state && e.state.d) || 1;
    const st = useNav.getState();
    // pop until stack length matches history depth
    const target = Math.max(1, depth);
    if (st.stack.length > target) useNav.setState({ stack: st.stack.slice(0, target) });
  });
}

export const current = () => {
  const s = useNav.getState().stack;
  return s[s.length - 1];
};
