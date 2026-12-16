// L'écran Moi, rangé par thème : l'essentiel en haut (ta semaine, ta chaîne,
// ton sprint, ton niveau, ton bilan de vie), puis les sous-onglets regroupés.
// Logique pure, sans DOM : tout est calculé depuis les données, rien n'est stocké.
import { chain, sprintInfo, totalXP, levelInfo, weekNumber, SPRINT_LENGTH, SPRINT_COUNT } from './logic.js';
import { checkFor, compassResult } from './compass.js';

// Les sous-onglets par thème (les IDs restent ceux de state.ui.meTab).
// Réglages est à part : un bouton discret, en bout de rangée.
export const ME_GROUPS = [
  { id: 'cap', label: 'Ton cap', tabs: ['boussole', 'programme', 'bilan'] },
  { id: 'ressources', label: 'Tes ressources', tabs: ['argent', 'livres'] },
];

export function meSummary(state, today) {
  const sp = sprintInfo(state, today);
  const cur = sp.current;
  const dayInSprint = cur.days.findIndex((d) => d.today) + 1 || SPRINT_LENGTH;
  const lv = levelInfo(totalXP(state));
  const check = compassResult(checkFor(state.compass, today));
  return {
    week: Math.min(weekNumber(state, today), 12),
    weeks: 12,
    chain: chain(state, today).count,
    sprint: { number: cur.number, of: SPRINT_COUNT, day: dayInSprint, valid: cur.valid },
    level: lv.level,
    rank: lv.rank,
    xp: { into: lv.into, span: lv.span },
    // bilan de vie de la semaine (Boussole) : fait ou pas encore
    compass: { done: check.done > 0, overall: check.done ? check.overall : null },
  };
}
