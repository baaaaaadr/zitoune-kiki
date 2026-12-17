import { SKILLS } from '../skills';
import { useStore, newSkillState, maxLevel } from '../store';
import type { Subject } from './types';
import type { MissionItem } from '../store';

const DAY = 86400000;

export function buildMission(): MissionItem[] {
  const st = useStore.getState();
  const p = st.profile;
  const now = Date.now();
  const recentSkills = new Set(st.history.slice(-6).map((h) => h.skill));
  const subjects: Subject[] = ['math', 'fr', 'ar'];
  const items: MissionItem[] = [];
  // Toute première mission : les activités « vitrines » (3D, lecture, lecture arabe).
  if (!st.history.length) {
    const starter = ['blocks-build', 'fr-comprehension', 'ar-reading'].filter((id) => SKILLS.some((s) => s.id === id));
    if (starter.length === 3) return starter.map((skill) => ({ skill, done: false }));
  }
  for (const subj of subjects) {
    const cands = SKILLS.filter((s) => s.subject === subj && !s.noMission);
    let best = cands[0];
    let bestScore = -Infinity;
    for (const sk of cands) {
      const ss = st.skills[sk.id] || newSkillState(sk, p);
      let score = Math.random() * 25;
      if (ss.attempts === 0) score += 55;
      else {
        if (now > ss.due) score += 50 + Math.min(30, ((now - ss.due) / DAY) * 5);
        score += (1 - ss.mastery) * 30;
        if (ss.level >= maxLevel(sk, p) && ss.mastery > 0.85) score -= 25;
      }
      if (recentSkills.has(sk.id)) score -= 35;
      if (score > bestScore) {
        bestScore = score;
        best = sk;
      }
    }
    items.push({ skill: best.id, done: false });
  }
  return items;
}

export function ensureMission() {
  const st = useStore.getState();
  st.ensureDaily();
  const d = useStore.getState().daily;
  if (!d.mission.length) useStore.getState().setMission(buildMission());
}

export function timeLeftSec(): number {
  const s = useStore.getState();
  return (s.profile.dailyMin + s.daily.bonusMin) * 60 - s.daily.seconds;
}
