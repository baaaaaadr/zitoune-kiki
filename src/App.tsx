import { useEffect } from 'react';
import { useStore } from './store';
import { useNav, installBackHandler } from './nav';
import { setSoundEnabled } from './lib/sfx';
import Home from './screens/Home';
import Subject from './screens/Subject';
import Activity from './screens/Activity';
import Lab from './screens/Lab';
import Atelier from './screens/Atelier';
import Color from './screens/Color';
import Garden from './screens/Garden';
import Parent from './screens/Parent';
import MissionDone from './screens/MissionDone';
import Onboarding from './screens/Onboarding';
import Photo from './screens/Photo';
import Lessons from './screens/Lessons';
import LessonScreen from './screens/Lesson';
import { SKILLS } from './skills';
import { maxLevel } from './store';
import { LESSONS } from './lessons';

if (import.meta.env.DEV) Object.assign(window, { __store: useStore, __nav: useNav, __skills: SKILLS, __maxLevel: maxLevel, __lessons: LESSONS });

export default function App() {
  const onboarded = useStore((s) => s.profile.onboarded);
  const sound = useStore((s) => s.profile.sound);
  const stack = useNav((s) => s.stack);
  const route = stack[stack.length - 1];

  useEffect(() => {
    installBackHandler();
    useStore.getState().ensureDaily();
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') {
        const st = useStore.getState();
        st.ensureDaily();
        st.addSeconds(5);
      }
    }, 5000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => setSoundEnabled(sound), [sound]);

  if (!onboarded) return <Onboarding />;

  const key = stack.length + route.name;
  switch (route.name) {
    case 'subject':
      return <Subject key={key} subject={route.subject} />;
    case 'activity':
      return <Activity key={key + route.skill + (route.mission ?? '')} skillId={route.skill} mission={route.mission} />;
    case 'photo':
      return <Photo key={key} id={route.id} />;
    case 'lab':
      return <Lab key={key} />;
    case 'atelier':
      return <Atelier key={key} />;
    case 'color':
      return <Color key={key} page={route.page} />;
    case 'garden':
      return <Garden key={key} />;
    case 'parent':
      return <Parent key={key} />;
    case 'missionDone':
      return <MissionDone key={key} />;
    case 'lessons':
      return <Lessons key={key} subject={route.subject} />;
    case 'lesson':
      return <LessonScreen key={key + route.id} id={route.id} />;
    default:
      return <Home key={key} />;
  }
}
