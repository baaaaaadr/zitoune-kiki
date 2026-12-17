import type { FC } from 'react';
import type { Lang, Subject } from '../engine/types';

export interface LText {
  fr: string;
  ar?: string;
}

export interface LStep extends LText {
  /** étape interactive : « Suivant » reste grisé tant que l'enfant n'a pas fait l'action (indice affiché) */
  wait?: LText;
}

export interface StageProps {
  step: number;
  lang: Lang;
  /** à appeler quand l'action d'une étape interactive est faite */
  done: () => void;
  /** incrémenté quand on appuie sur « Montre-moi » : la scène fait l'action toute seule */
  demo: number;
  name: string;
}

export interface QuizQ {
  prompt: string;
  choices: string[];
  answer: string;
  explain?: string;
}

export interface Lesson {
  id: string;
  subject: Subject;
  title: { fr: string; ar: string };
  icon: string;
  /** compétences (exercices) liées à cette leçon */
  skills: string[];
  /** leçon de maths disponible en français et en arabe */
  bilingual?: boolean;
  steps: LStep[];
  Stage: FC<StageProps>;
  quiz: (lang: Lang) => QuizQ[];
}
