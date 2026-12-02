export type DayImpact = { percentOfGoal: number; remainingKcal: number };

/**
 * Quanto uma refeição pesa na meta do dia. `dayKcal` é o total do dia JÁ com
 * a refeição (o resumo diário é trigger-based e inclui refeições em revisão).
 * Sem meta não há o que comparar.
 */
export function dayImpact(
  mealKcal: number,
  dayKcal: number,
  goalKcal: number | null,
): DayImpact | null {
  if (!goalKcal || goalKcal <= 0) return null;
  return {
    percentOfGoal: Math.round((mealKcal / goalKcal) * 100),
    remainingKcal: Math.round(goalKcal - dayKcal),
  };
}
