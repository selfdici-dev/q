# Cap — notes pour Claude

Appli personnelle de discipline (PWA) : habitudes minimum/complet, chaîne
« jamais deux fois de suite », sprints de 7 jours, focus, séances guidées,
suivi, argent. HTML + CSS + JavaScript (modules ES), sans dépendance ni build.
L'utilisateur est débutant : explique simplement, en français.

## Fichiers

Refonte de décembre 2026 (« Orbite ») : 3 onglets (Aujourd'hui, Séance, Progrès),
réglages derrière la roue dentée (`#reglages`). Les anciennes adresses
(`#jour`, `#sport`, `#moi`, `#argent`, `#manger`…) mènent au bon onglet.
Le symbole de l'app est l'anneau d'orbite lumineux : la journée (accueil),
le minuteur (séance, point blanc + traînée), le niveau (Progrès).

- `js/app.js` : vues et événements (DOM). `js/money.js` : la partie Argent (dans Progrès).
- `js/logic.js` : logique pure (dates, chaîne, sprints, XP, finance).
- `js/summary.js`, `js/backup.js` : bilans à copier (dans les réglages), sauvegarde (logique pure).
- `js/sport.js` : la séance du jour `S` : exercices par catégorie et étapes, rotation,
  progression (`state.sport = { n, used, prog }`, `days[jour].sport`), 15 ou 20 min
  (`state.settings.sportMin`), course (`days[jour].run`).
- `js/orbit.js` : l'orbite de la journée (séance, 3 quêtes, course), le nombre de séances
  (étoiles de Progrès), la poussière d'étoiles du fond. `state.ui.orbitDay` : le jour où
  l'anneau complet a déjà été fêté.
- `js/silhouette.js` : les personnages des exercices en silhouette pleine (muscle travaillé allumé,
  tapis, parallettes, élastique). Le mouvement vient de `js/poses.js` joué par `js/figures.js`
  (son ancien dessin `figureSVG` n'est plus affiché).
- `js/muscles.js` : la carte des muscles (corps de face et de dos, 16 zones), principaux en rouge (`m1`),
  secondaires en jaune (`m2`), par id de `MOVES` ou par nom de geste (`WORKED`). Fiche d'un exercice
  (`moveSheet`), carte de l'exercice suivant pendant la pause.
- `js/routines.js` : gardé pour les bilans (`summary.js`) et le réveil à 8 h.
- `js/icons.js` : icônes au trait. `js/seance-fx.js` : anneau, chiffres qui défilent, nombres qui montent, consigne courte.
- `js/data.js`, `js/finance-data.js` : contenu (séances, aliments, leçons…).
- `css/cap.css` : le système de design, seule feuille : jetons (noir bleuté, verre flouté, un seul
  accent bleu clair « Glacier », texte fin 13/17/34 px et 64 px pour les grands chiffres, espacements multiples de
  8 px, rayons 12 et 24 px, ressorts), puis les composants (carte, bouton, liste, onglets, orbites).
- Retirés de l'écran (déc. 2026), données gardées et toujours comptées (XP, chaîne) : ton double,
  rival, défis, trophées, boussole, Vrai ou bullshit, livres, programme, photo de la semaine
  (photos toujours dans IndexedDB `cap-photos`), jeux, décors, focus, révisions, routines,
  sommeil, leçons sur le corps, déficit ; puis (2ᵉ refonte) l'onglet Manger, les recettes, la
  créatine, le tour de taille, l'anti-TikTok, la chaîne affichée, le sprint, les records et
  courses de Progrès. Leurs modules et images sont supprimés.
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
