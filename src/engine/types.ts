import type { FC } from 'react';

export type Lang = 'fr' | 'ar' | 'en';
export type Subject = 'math' | 'fr' | 'ar';
export type Grade = 'CP' | 'CE1';
export type Tier = 'CP' | 'CE1' | 'defi';
export type Gender = 'f' | 'm';

export interface Choice {
  label: string;
  value: string;
  lang?: Lang;
  /** render label large (emoji / symbol) */
  big?: boolean;
}

export interface Q {
  prompt: string;
  lang: Lang;
  speak?: string;
  autoSpeak?: boolean;
  input: 'choice' | 'number' | 'custom';
  choices?: Choice[];
  answer: string;
  explain?: string;
  data?: any;
  passage?: { text: string; lang: Lang; title?: string };
  /** columns for choice grid */
  cols?: 1 | 2 | 3 | 4;
  key?: string;
}

export interface GenCtx {
  lang: Lang;
  name: string;
  nameAr: string;
  gender: Gender;
  seen: Set<string>;
}

export interface VisualProps {
  q: Q;
  revealed: boolean;
}
export interface InteractiveProps {
  q: Q;
  onSubmit: (v: string) => void;
  disabled: boolean;
}

export interface SkillDef {
  id: string;
  subject: Subject;
  title: { fr: string; ar: string };
  icon: string;
  /** tier for each level (level n = levels[n-1]) */
  levels: Tier[];
  /** maths skills: language follows the maths-language setting */
  bilingual?: boolean;
  make?: (level: number, ctx: GenCtx) => Q;
  session?: (level: number, ctx: GenCtx) => Q[];
  Visual?: FC<VisualProps>;
  Interactive?: FC<InteractiveProps>;
  check?: (q: Q, v: string) => boolean;
  questions?: number;
  why: string;
  /** not included in automatic missions */
  noMission?: boolean;
}
