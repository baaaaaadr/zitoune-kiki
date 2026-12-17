import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Gender, Grade, SkillDef, Subject, Tier } from './engine/types';
import { todayStr } from './lib/random';

export interface SkillState {
  level: number;
  recent: boolean[];
  attempts: number;
  correct: number;
  mastery: number;
  last: number;
  box: number;
  due: number;
}

export interface Profile {
  name: string;
  nameAr: string;
  gender: Gender;
  grade: Grade;
  challenge: boolean;
  mathLang: 'fr' | 'ar' | 'mix';
  autoSpeak: boolean;
  sound: boolean;
  dailyMin: number;
  onboarded: boolean;
}

export interface MissionItem {
  skill: string;
  done: boolean;
  score?: number;
  total?: number;
}

export interface Daily {
  date: string;
  seconds: number;
  bonusMin: number;
  mission: MissionItem[];
  missionDone: boolean;
  missionRewarded: boolean;
}

export interface GenStory {
  id: string;
  lang: 'fr' | 'ar';
  level: number;
  title: string;
  text: string;
  questions: { q: string; choices: string[]; answer: number }[];
  used: number;
}

export interface PhotoExercise {
  type: 'qcm' | 'number';
  question: string;
  choices?: string[];
  answer: string;
  explanation?: string;
}
export interface PhotoMission {
  id: string;
  created: number;
  title: string;
  subject: string;
  lang: 'fr' | 'ar' | 'en';
  exercises: PhotoExercise[];
  done: boolean;
  best?: number;
}

export interface HistoryItem {
  t: number;
  skill: string;
  score: number;
  total: number;
  level: number;
}

interface State {
  profile: Profile;
  skills: Record<string, SkillState>;
  berries: number;
  totalBerries: number;
  hearts: { zitoune: number; kiki: number };
  garden: string[];
  coloring: { unlocked: string[]; fills: Record<string, Record<string, string>> };
  daily: Daily;
  gemini: { key: string; model: string };
  stories: GenStory[];
  photoMissions: PhotoMission[];
  history: HistoryItem[];
  /** leçons terminées : id → date */
  lessons: Record<string, number>;

  finishLesson: (id: string) => boolean;
  setProfile: (p: Partial<Profile>) => void;
  ensureDaily: () => void;
  addSeconds: (s: number) => void;
  setMission: (m: MissionItem[]) => void;
  completeMissionItem: (idx: number, score: number, total: number) => void;
  rewardMission: () => void;
  addBonusMinutes: (m: number) => void;
  addBerries: (n: number) => void;
  spendBerries: (n: number) => boolean;
  feed: (who: 'zitoune' | 'kiki') => boolean;
  buyGarden: (id: string, price: number) => boolean;
  unlockColoring: (id: string, price: number) => boolean;
  setFill: (page: string, region: string, color: string) => void;
  clearFills: (page: string) => void;
  recordAnswer: (skill: SkillDef, correct: boolean) => { levelUp: boolean; levelDown: boolean };
  finishActivity: (skill: SkillDef, score: number, total: number) => void;
  setGemini: (g: Partial<State['gemini']>) => void;
  addStories: (s: GenStory[]) => void;
  markStoryUsed: (id: string) => void;
  addPhotoMission: (m: PhotoMission) => void;
  updatePhotoMission: (id: string, p: Partial<PhotoMission>) => void;
  deletePhotoMission: (id: string) => void;
  resetProgress: () => void;
}

export function allowedTiers(grade: Grade, challenge: boolean): Tier[] {
  if (grade === 'CP') return challenge ? ['CP', 'CE1'] : ['CP'];
  return challenge ? ['CP', 'CE1', 'defi'] : ['CP', 'CE1'];
}
export function maxLevel(skill: SkillDef, p: Profile): number {
  const tiers = allowedTiers(p.grade, p.challenge);
  let m = 1;
  skill.levels.forEach((t, i) => {
    if (tiers.includes(t)) m = i + 1;
  });
  return m;
}
export function startLevel(skill: SkillDef, p: Profile): number {
  if (p.grade === 'CE1') {
    const i = skill.levels.indexOf('CE1');
    if (i > 0) return i; // one level of warm-up below the first CE1 level
  }
  return 1;
}
export function newSkillState(skill: SkillDef, p: Profile): SkillState {
  return { level: startLevel(skill, p), recent: [], attempts: 0, correct: 0, mastery: 0.5, last: 0, box: 0, due: 0 };
}

const DAY = 86400000;
const INTERVALS = [0.5, 1, 2, 4, 7, 14];

const defaultProfile: Profile = {
  name: '',
  nameAr: '',
  gender: 'f',
  grade: 'CP',
  challenge: true,
  mathLang: 'fr',
  autoSpeak: false,
  sound: true,
  dailyMin: 15,
  onboarded: false,
};

const emptyDaily = (): Daily => ({ date: todayStr(), seconds: 0, bonusMin: 0, mission: [], missionDone: false, missionRewarded: false });

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      skills: {},
      berries: 0,
      totalBerries: 0,
      hearts: { zitoune: 0, kiki: 0 },
      garden: [],
      coloring: { unlocked: ['zitoune', 'papillon'], fills: {} },
      daily: emptyDaily(),
      gemini: { key: '', model: 'gemini-flash-latest' },
      stories: [],
      photoMissions: [],
      history: [],
      lessons: {},

      finishLesson: (id) => {
        const first = !get().lessons[id];
        set((s) => ({ lessons: { ...s.lessons, [id]: Date.now() } }));
        if (first) get().addBerries(2);
        return first;
      },
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      ensureDaily: () => {
        if (get().daily.date !== todayStr()) set({ daily: emptyDaily() });
      },
      addSeconds: (sec) => set((s) => ({ daily: { ...s.daily, seconds: s.daily.seconds + sec } })),
      setMission: (m) => set((s) => ({ daily: { ...s.daily, mission: m, missionDone: false } })),
      completeMissionItem: (idx, score, total) =>
        set((s) => {
          const mission = s.daily.mission.map((it, i) => (i === idx ? { ...it, done: true, score, total } : it));
          return { daily: { ...s.daily, mission, missionDone: mission.every((m) => m.done) } };
        }),
      rewardMission: () => set((s) => ({ daily: { ...s.daily, missionRewarded: true } })),
      addBonusMinutes: (m) => set((s) => ({ daily: { ...s.daily, bonusMin: s.daily.bonusMin + m } })),
      addBerries: (n) => set((s) => ({ berries: s.berries + n, totalBerries: s.totalBerries + Math.max(0, n) })),
      spendBerries: (n) => {
        if (get().berries < n) return false;
        set((s) => ({ berries: s.berries - n }));
        return true;
      },
      feed: (who) => {
        if (!get().spendBerries(2)) return false;
        set((s) => ({ hearts: { ...s.hearts, [who]: s.hearts[who] + 1 } }));
        return true;
      },
      buyGarden: (id, price) => {
        if (get().garden.includes(id)) return true;
        if (!get().spendBerries(price)) return false;
        set((s) => ({ garden: [...s.garden, id] }));
        return true;
      },
      unlockColoring: (id, price) => {
        if (get().coloring.unlocked.includes(id)) return true;
        if (!get().spendBerries(price)) return false;
        set((s) => ({ coloring: { ...s.coloring, unlocked: [...s.coloring.unlocked, id] } }));
        return true;
      },
      setFill: (page, region, color) =>
        set((s) => ({
          coloring: { ...s.coloring, fills: { ...s.coloring.fills, [page]: { ...(s.coloring.fills[page] || {}), [region]: color } } },
        })),
      clearFills: (page) => set((s) => ({ coloring: { ...s.coloring, fills: { ...s.coloring.fills, [page]: {} } } })),

      recordAnswer: (skill, correct) => {
        const p = get().profile;
        const cur = get().skills[skill.id] || newSkillState(skill, p);
        const st: SkillState = { ...cur, recent: [...cur.recent, correct].slice(-6) };
        st.attempts += 1;
        if (correct) st.correct += 1;
        st.mastery = st.mastery * 0.75 + (correct ? 0.25 : 0);
        st.last = Date.now();
        let levelUp = false;
        let levelDown = false;
        const max = maxLevel(skill, p);
        const last5 = st.recent.slice(-5);
        const last4 = st.recent.slice(-4);
        if (last5.length >= 4 && last5.filter(Boolean).length >= 4 && last5.slice(-1)[0] && st.level < max) {
          st.level += 1;
          st.recent = [];
          levelUp = true;
        } else if (last4.length >= 3 && last4.filter((x) => !x).length >= 3 && st.level > 1) {
          st.level -= 1;
          st.recent = [];
          levelDown = true;
        }
        if (st.level > max) st.level = max;
        set((s) => ({ skills: { ...s.skills, [skill.id]: st } }));
        return { levelUp, levelDown };
      },
      finishActivity: (skill, score, total) => {
        const p = get().profile;
        const cur = get().skills[skill.id] || newSkillState(skill, p);
        const acc = total ? score / total : 0;
        const box = acc >= 0.8 ? Math.min(cur.box + 1, INTERVALS.length - 1) : Math.max(cur.box - 1, 0);
        const st = { ...cur, box, due: Date.now() + INTERVALS[box] * DAY, last: Date.now() };
        set((s) => ({
          skills: { ...s.skills, [skill.id]: st },
          history: [...s.history, { t: Date.now(), skill: skill.id, score, total, level: st.level }].slice(-300),
        }));
      },
      setGemini: (g) => set((s) => ({ gemini: { ...s.gemini, ...g } })),
      addStories: (st) => set((s) => ({ stories: [...s.stories, ...st].slice(-40) })),
      markStoryUsed: (id) => set((s) => ({ stories: s.stories.map((x) => (x.id === id ? { ...x, used: x.used + 1 } : x)) })),
      addPhotoMission: (m) => set((s) => ({ photoMissions: [m, ...s.photoMissions].slice(0, 20) })),
      updatePhotoMission: (id, p) => set((s) => ({ photoMissions: s.photoMissions.map((m) => (m.id === id ? { ...m, ...p } : m)) })),
      deletePhotoMission: (id) => set((s) => ({ photoMissions: s.photoMissions.filter((m) => m.id !== id) })),
      resetProgress: () =>
        set({ skills: {}, lessons: {}, berries: 0, totalBerries: 0, hearts: { zitoune: 0, kiki: 0 }, garden: [], history: [], daily: emptyDaily(), coloring: { unlocked: ['zitoune', 'papillon'], fills: {} } }),
    }),
    { name: 'zitoune-kiki-v1' },
  ),
);

export function skillLevel(skill: SkillDef): number {
  const s = useStore.getState();
  return (s.skills[skill.id] || newSkillState(skill, s.profile)).level;
}

export function subjectOf(s: SkillDef): Subject {
  return s.subject;
}
