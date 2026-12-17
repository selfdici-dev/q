# Cap — notes pour Claude

Appli personnelle de discipline (PWA) : habitudes minimum/complet, chaîne
« jamais deux fois de suite », sprints de 7 jours, focus, séances guidées,
suivi, argent. HTML + CSS + JavaScript (modules ES), sans dépendance ni build.
L'utilisateur est débutant : explique simplement, en français.

## Fichiers

Refonte de décembre 2026 : 4 onglets (Aujourd'hui, Séance, Manger, Progrès),
réglages derrière la roue dentée (`#reglages`). Les anciennes adresses
(`#jour`, `#sport`, `#moi`, `#argent`…) mènent au bon onglet.

- `js/app.js` : vues et événements (DOM). `js/money.js` : la partie Argent (dans Progrès).
- `js/logic.js` : logique pure (dates, chaîne, sprints, XP, finance).
- `js/summary.js`, `js/backup.js` : bilans à copier, sauvegarde (logique pure).
- `js/sport.js` : la séance du jour `S` : exercices par catégorie et étapes, rotation,
  progression (`state.sport = { n, used, prog }`, `days[jour].sport`), 15 ou 20 min
  (`state.settings.sportMin`), course (`days[jour].run`), tour de taille de la semaine (`days[jour].waist`).
- `js/kitchen.js` : recettes de l'onglet Manger (étapes détaillées, quantités en cuillères,
  jamais en ml) ; « J'ai mangé ça » note l'aliment de `FOODS` (data.js) ou la recette (`k-…`).
- `js/picto.js` : pictogrammes au trait des exercices, en boucle (SMIL) ; le mouvement vient
  des poses de `js/poses.js` jouées par le moteur de `js/figures.js` (son ancien dessin
  des bonshommes n'est plus affiché).
- `js/routines.js` : gardé pour les bilans (`summary.js`) et le réveil à 8 h.
- `js/icons.js` : icônes au trait. `js/seance-fx.js` : anneau, chiffres qui défilent, nombres qui montent.
- `js/data.js`, `js/finance-data.js` : contenu (séances, aliments, leçons…).
- `css/cap.css` : le système de design, seule feuille : jetons (couleurs sombres, un seul accent
  cuivre, 3 tailles de texte 13/17/40 px, espacements multiples de 8 px, rayons 12 et 24 px,
  ressort), puis les composants (carte, bouton, liste, onglets, contrôle segmenté, fiche du bas).
- Retirés de l'écran (déc. 2026), données gardées et toujours comptées (XP, chaîne) : ton double,
  rival, défis, trophées, boussole, Vrai ou bullshit, livres, programme, photo de la semaine
  (photos toujours dans IndexedDB `cap-photos`), jeux, décors, focus, révisions, routines,
  sommeil, leçons sur le corps, déficit. Leurs modules et images sont supprimés.
- `tests/*.test.js` : tests `node --test`. `sw.js` : cache hors ligne.

## Règles

1. **Ne pas réécrire l'appli** : modifications ciblées, dans le style existant.
2. **Ne pas changer la structure des données** (objet `state` dans
   `localStorage['cap-v1']`) : pas de champ renommé, déplacé ou supprimé.
   Les IDs de séances (`S` ; `A`, `B`, `M`, `C` et `P`, retirées, restent dans l'historique : `RETIRED`
   et `workoutById` de `js/data.js`) et d'habitudes (les « quêtes du jour ») sont stockés : ne pas les changer.
   Les champs des parties retirées (`compass`, `games`, `challenges`, `books`, `srs`…) restent.
3. **Un test pour chaque nouvelle logique** : la mettre dans un module sans DOM
   et la tester dans `tests/`.
4. **`npm test` après chaque étape**, tout doit passer.
5. **Incrémenter `VERSION` dans `sw.js`** à chaque modification des fichiers
   servis ; ajouter tout nouveau fichier à `FILES`.
6. **Un commit par modification**, message clair en français.
7. **Aucune donnée ne quitte l'appareil** : pas de requête réseau avec des
   données, pas d'analytics, pas de CDN ni de police externe. Copier, exporter
   et importer restent locaux (presse-papiers, fichier).
8. Respecter `prefers-reduced-motion` pour toute animation.

## Commandes

```bash
npm test    # tests de la logique
npm start   # http://localhost:8080
```
