export type DayImpact = { percentOfGoal: number; remainingKcal: number };

/**
 * Quanto uma refeição em revisão pesa na meta do dia. `dayKcal` é o total do
 * resumo diário, que NÃO conta refeições em revisão (FEATURES §3.3) — então o
 * restante é o do dia depois de confirmar esta. Sem meta não há o que comparar.
 */
export function dayImpact(
  mealKcal: number,
  dayKcal: number,
  goalKcal: number | null,
): DayImpact | null {
  if (!goalKcal || goalKcal <= 0) return null;
  return {
    percentOfGoal: Math.round((mealKcal / goalKcal) * 100),
    remainingKcal: Math.round(goalKcal - dayKcal - mealKcal),
  };
}

export function dayImpactText({ percentOfGoal, remainingKcal }: DayImpact): string {
  const rest =
    remainingKcal >= 0
      ? `restam ${remainingKcal.toLocaleString("pt-BR")} kcal`
      : `passa ${Math.abs(remainingKcal).toLocaleString("pt-BR")} kcal da meta`;
  return `${percentOfGoal}% da meta do dia · ${rest}`;
}
