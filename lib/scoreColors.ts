export interface ScoreColor {
  text: string;
  bg: string;
  dot: string;
}

const GREEN: ScoreColor = { text: 'text-green-600', bg: 'bg-green-100', dot: 'bg-green-500' };
const YELLOW: ScoreColor = { text: 'text-yellow-600', bg: 'bg-yellow-100', dot: 'bg-yellow-500' };
const RED: ScoreColor = { text: 'text-red-600', bg: 'bg-red-100', dot: 'bg-red-500' };
const GRAY: ScoreColor = { text: 'text-gray-500', bg: 'bg-gray-100', dot: 'bg-gray-400' };

/** completion / satisfaction / likelihood_to_adopt: >7=green, ≥5=yellow, <5=red */
export function scoreColor(value: number): ScoreColor {
  if (value > 7) return GREEN;
  if (value >= 5) return YELLOW;
  return RED;
}

/** efficiency_ratio: lower is better; <1.5=green, ≤2.5=yellow, >2.5=red */
export function efficiencyColor(ratio: number): ScoreColor {
  if (ratio < 1.5) return GREEN;
  if (ratio <= 2.5) return YELLOW;
  return RED;
}

/** cognitive_load_avg: lower is better; <3=green, ≤4=yellow, >4=red */
export function cognitiveLoadColor(load: number): ScoreColor {
  if (load < 3) return GREEN;
  if (load <= 4) return YELLOW;
  return RED;
}

/** nps: >50=green, ≥0=yellow, <0=red */
export function npsColor(nps: number): ScoreColor {
  if (nps > 50) return GREEN;
  if (nps >= 0) return YELLOW;
  return RED;
}

/** time_to_value_seconds: always neutral gray */
export function timeColor(): ScoreColor {
  return GRAY;
}
