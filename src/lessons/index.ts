import type { Lesson } from './types';
import { mBlocks, mAdd, mSub } from './math3d';
import { mValue, mCompare, mLine, mMake10, mBars, mMult, mShare, mMoney, mClock, mLogic } from './math';
import { fRead, fNature, fConj, fHomo, fAccords, fVocab, fOrtho } from './french';
import { aHarakat, aSunMoon, aGender, aNumber } from './arabic';

export const LESSONS: Lesson[] = [mBlocks, mValue, mCompare, mLine, mAdd, mSub, mMake10, mBars, mMult, mShare, mMoney, mClock, mLogic, fRead, fNature, fConj, fHomo, fAccords, fVocab, fOrtho, aHarakat, aSunMoon, aGender, aNumber];

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

/** leçons liées à une compétence (la première est la leçon « principale ») */
export const lessonsForSkill = (skillId: string) => LESSONS.filter((l) => l.skills.includes(skillId));
