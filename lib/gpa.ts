export const LETTER_GRADES = [
  "A+", "A", "A-",
  "B+", "B", "B-",
  "C+", "C", "C-",
  "D+", "D",
  "F", "W",
] as const;

export type Letter = (typeof LETTER_GRADES)[number];

const POINTS: Record<Letter, number> = {
  "A+": 4.0, "A": 4.0, "A-": 3.7,
  "B+": 3.3, "B": 3.0, "B-": 2.7,
  "C+": 2.3, "C": 2.0, "C-": 1.7,
  "D+": 1.3, "D": 1.0,
  "F": 0.0,
  "W": 0.0,
};

export function letterToPoints(letter: Letter): number {
  return POINTS[letter];
}

export function isPassing(letter: Letter): boolean {
  return letter !== "F" && letter !== "W";
}

export function isCountedInGPA(letter: Letter): boolean {
  return letter !== "W";
}

export type GPAItem = { creditHours: number; grade: Letter };

export function computeGPA(items: GPAItem[]): number {
  let weightedSum = 0;
  let credits = 0;
  for (const it of items) {
    if (!isCountedInGPA(it.grade)) continue;
    weightedSum += POINTS[it.grade] * it.creditHours;
    credits += it.creditHours;
  }
  if (credits === 0) return 0;
  return Math.round((weightedSum / credits) * 100) / 100;
}

export function sumEarnedCredits(items: GPAItem[]): number {
  let total = 0;
  for (const it of items) if (isPassing(it.grade)) total += it.creditHours;
  return total;
}
