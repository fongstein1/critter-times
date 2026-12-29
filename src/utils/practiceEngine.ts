import type {
  MasteryLevel,
  MathMode,
  PracticeQuestion,
  SkillProgress,
} from '../types';
import { createDefaultSkillProgress } from '../data/catalog';

export const QUESTIONS_PER_ROUND = 6;

export function skillProgressKey(mode: MathMode, tableNumber: number): string {
  return `${mode}_t${tableNumber}`;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateChoices(
  mode: MathMode,
  a: number,
  b: number,
  level: MasteryLevel
): number[] {
  const answer = mode === 'add' ? a + b : a * b;
  const candidates = new Set<number>();

  const offsets =
    mode === 'add'
      ? level === 1
        ? [1, -1, 2, -2, 3, -3, 4, 5]
        : [1, -1, 2, -2, 3, -3, 10, -10]
      : level === 1
        ? [a, -a, a * 2, b, -b, 2, -2, 3, -3]
        : [a, -a, b, -b, 1, -1, 2, -2, a + 1, -(a - 1)];

  const maxCap = mode === 'add' ? 30 : 156;

  for (const delta of shuffle(offsets)) {
    const val = answer + delta;
    if (val > 0 && val !== answer && val <= maxCap) {
      candidates.add(val);
    }
    if (candidates.size >= 3) break;
  }

  let fallback = Math.max(1, answer - 3);
  while (candidates.size < 3) {
    if (fallback !== answer && fallback > 0) {
      candidates.add(fallback);
    }
    fallback += 1;
  }

  return shuffle([answer, ...Array.from(candidates).slice(0, 3)]);
}

/**
 * Generates an adaptive 6-question round for either Multiplication ('mul') or Addition ('add').
 * Level 1 starts small (partner numbers 1..6 first), then naturally expands to 1..9 and 1..12.
 */
export function buildPracticeRound(
  mode: MathMode,
  tableNumber: number,
  progressMap: Record<string, SkillProgress>,
  effectiveLevel: MasteryLevel
): PracticeQuestion[] {
  const questions: PracticeQuestion[] = [];

  if (tableNumber === 0) {
    const allPairs: Array<{ a: number; b: number; weight: number }> = [];
    for (let t = 1; t <= 12; t += 1) {
      const prog =
        progressMap[skillProgressKey(mode, t)] ||
        createDefaultSkillProgress(mode, t);
      for (let m = 1; m <= 12; m += 1) {
        const score = prog.factScores[String(m)] ?? 0;
        allPairs.push({ a: t, b: m, weight: Math.max(1, 6 - score) });
      }
    }
    const picked = shuffle(allPairs)
      .sort((x, y) => y.weight - x.weight + (Math.random() - 0.5) * 4)
      .slice(0, QUESTIONS_PER_ROUND);

    picked.forEach((pair, idx) => {
      const swap = Math.random() > 0.5;
      const a = swap ? pair.b : pair.a;
      const b = swap ? pair.a : pair.b;
      questions.push({
        id: `${mode}-mix-${idx}-${a}-${b}-${Date.now()}`,
        mode,
        a,
        b,
        answer: mode === 'add' ? a + b : a * b,
        choices: generateChoices(mode, a, b, effectiveLevel),
        tableNumber: pair.a,
      });
    });
    return questions;
  }

  const prog =
    progressMap[skillProgressKey(mode, tableNumber)] ||
    createDefaultSkillProgress(mode, tableNumber);

  let maxPartner = 12;
  if (effectiveLevel === 1) {
    if (prog.correctCount < 4) {
      maxPartner = 6;
    } else if (prog.correctCount < 8) {
      maxPartner = 9;
    }
  }

  const pool: Array<{ m: number; score: number }> = [];
  for (let m = 1; m <= maxPartner; m += 1) {
    pool.push({ m, score: prog.factScores[String(m)] ?? 0 });
  }

  const prioritized = shuffle(pool).sort(
    (x, y) => x.score - y.score + (Math.random() - 0.5) * 1.6
  );

  const chosenPartners = prioritized
    .slice(0, QUESTIONS_PER_ROUND)
    .map((item) => item.m);

  if (effectiveLevel === 1) {
    chosenPartners.sort((x, y) => x - y);
  }

  chosenPartners.forEach((m, idx) => {
    const flipOrder = effectiveLevel >= 3 && Math.random() > 0.65;
    const a = flipOrder ? m : tableNumber;
    const b = flipOrder ? tableNumber : m;
    questions.push({
      id: `${mode}-t${tableNumber}-${idx}-${a}-${b}-${Date.now()}`,
      mode,
      a,
      b,
      answer: mode === 'add' ? a + b : a * b,
      choices: generateChoices(mode, a, b, effectiveLevel),
      tableNumber,
    });
  });

  return questions;
}

/**
 * Applies ONE answered question immediately to SkillProgress so progress persists
 * on every single answer — even if the child switches tabs or tables mid-round!
 */
export function applySingleAnswerToProgress(
  current: SkillProgress,
  partnerNumber: number,
  correctFirstTry: boolean,
  usedHint: boolean
): { updated: SkillProgress; leveledUp: boolean } {
  const nextFactScores: Record<string, number> = { ...current.factScores };
  for (let m = 1; m <= 12; m += 1) {
    if (typeof nextFactScores[String(m)] !== 'number') {
      nextFactScores[String(m)] = 0;
    }
  }

  const key = String(Math.min(12, Math.max(1, partnerNumber)));
  const prevScore = nextFactScores[key] ?? 0;

  let correctCount = current.correctCount;
  const attemptCount = current.attemptCount + 1;
  let cleanStreak = current.cleanStreak;

  if (correctFirstTry) {
    correctCount += 1;
    if (!usedHint) {
      cleanStreak += 1;
      nextFactScores[key] = Math.min(5, prevScore + 2);
    } else {
      nextFactScores[key] = Math.min(5, prevScore + 1);
    }
  } else {
    cleanStreak = 0;
    nextFactScores[key] = Math.max(0, prevScore - 1);
  }

  let nextLevel: MasteryLevel = current.masteryLevel;
  const strongFacts = Object.values(nextFactScores).filter((s) => s >= 2).length;

  if (nextLevel === 1 && correctCount >= 5) {
    nextLevel = 2;
  } else if (
    nextLevel === 2 &&
    (cleanStreak >= 5 || (correctCount >= 11 && cleanStreak >= 3))
  ) {
    nextLevel = 3;
  } else if (nextLevel === 3 && cleanStreak >= 6 && strongFacts >= 8) {
    nextLevel = 4;
  }

  return {
    leveledUp: nextLevel > current.masteryLevel,
    updated: {
      ...current,
      masteryLevel: nextLevel,
      correctCount,
      attemptCount,
      cleanStreak,
      factScores: nextFactScores,
    },
  };
}

export function getTableProgressPercent(progress: SkillProgress): number {
  if (progress.masteryLevel === 4) return 100;
  if (progress.masteryLevel === 1) {
    return Math.min(95, Math.round((progress.correctCount / 5) * 100));
  }
  if (progress.masteryLevel === 2) {
    return Math.min(95, Math.round((progress.cleanStreak / 5) * 100));
  }
  const strongFacts = Object.values(progress.factScores).filter(
    (s) => s >= 2
  ).length;
  const streakPart = Math.min(1, progress.cleanStreak / 6) * 50;
  const factsPart = Math.min(1, strongFacts / 8) * 50;
  return Math.min(95, Math.round(streakPart + factsPart));
}

export function getNextCrutchGoalText(progress: SkillProgress): string {
  if (progress.masteryLevel === 1) {
    const left = Math.max(1, 5 - progress.correctCount);
    return `${left} more right answer${left === 1 ? '' : 's'} to unlock Peek Hints!`;
  }
  if (progress.masteryLevel === 2) {
    const left = Math.max(1, 5 - progress.cleanStreak);
    return `${left} no-hint answer${left === 1 ? '' : 's'} in a row to unlock the Number Pad!`;
  }
  if (progress.masteryLevel === 3) {
    const strongFacts = Object.values(progress.factScores).filter(
      (s) => s >= 2
    ).length;
    const factsLeft = Math.max(0, 8 - strongFacts);
    const streakLeft = Math.max(0, 6 - progress.cleanStreak);
    if (streakLeft > 0) {
      return `${streakLeft} clean answer${streakLeft === 1 ? '' : 's'} in a row toward Star Master!`;
    }
    return `Master ${factsLeft} more fact${factsLeft === 1 ? '' : 's'} to earn the Gold Crown!`;
  }
  return 'Gold Crown earned! Pure memory mastery!';
}

export const TIME_TRIAL_QUESTIONS = 10;

export function buildTimeTrialRound(mode: MathMode): PracticeQuestion[] {
  const allPairs: Array<{ a: number; b: number }> = [];
  for (let a = 1; a <= 12; a += 1) {
    for (let b = 1; b <= 12; b += 1) {
      allPairs.push({ a, b });
    }
  }
  const picked = shuffle(allPairs).slice(0, TIME_TRIAL_QUESTIONS);
  return picked.map((pair, idx) => ({
    id: `tt-${mode}-${idx}-${pair.a}-${pair.b}-${Date.now()}`,
    mode,
    a: pair.a,
    b: pair.b,
    answer: mode === 'add' ? pair.a + pair.b : pair.a * pair.b,
    choices: [],
    tableNumber: pair.a,
  }));
}
