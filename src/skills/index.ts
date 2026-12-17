import type { SkillDef } from '../engine/types';
import { blocksBuild, blocksRead, placeValue } from './math/blocks';
import { compare, numberLine, mental } from './math/numbers';
import { money, clock } from './math/world';
import { problems, logic, multiplication } from './math/reasoning';
import { FR_SKILLS } from './fr';
import { AR_SKILLS } from './ar';

export const MATH_SKILLS: SkillDef[] = [blocksBuild, blocksRead, placeValue, mental, compare, numberLine, problems, money, clock, multiplication, logic];
export const SKILLS: SkillDef[] = [...MATH_SKILLS, ...FR_SKILLS, ...AR_SKILLS];
export const SKILL_MAP: Record<string, SkillDef> = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
