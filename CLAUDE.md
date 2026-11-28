# Cap — notes pour Claude

Appli personnelle de discipline (PWA) : habitudes minimum/complet, chaîne
« jamais deux fois de suite », sprints de 7 jours, focus, séances guidées,
suivi, argent. HTML + CSS + JavaScript (modules ES), sans dépendance ni build.
L'utilisateur est débutant : explique simplement, en français.

## Fichiers

- `js/app.js` : vues et événements (DOM). `js/money.js` : onglet Argent.
- `js/logic.js` : logique pure (dates, chaîne, sprints, XP, finance).
- `js/summary.js`, `js/backup.js` : bilans à copier, sauvegarde (logique pure).
- `js/challenges.js` : défis de la semaine (3 par lundi, XP en plus) ; réussis dans `state.challenges[lundi]`.
- `js/routines.js` : routines du matin et du soir (gestes cochés dans `days[jour].routine`, hors chaîne).
- `js/trophies.js` : trophées (bronze, argent, or), calculés depuis les données ; ceux annoncés
  (`state.settings.trophiesSeen`) restent gagnés.
- `js/figures.js` : moteur des bonshommes animés (poses en angles → SVG animé) ;
  `js/poses.js` : une pose par exercice (vue de profil, tête à droite, sol à y = 70).
- `js/avatar.js` : « ton double », personnage qui évolue avec le niveau (calculé, jamais stocké) ;
  `js/outfit.js` : ses accessoires gagnés avec les trophées (portés : `state.settings.outfit`).
- `js/tree.js` : arbre du focus qui pousse pendant la session (unique par session, calculé).
- `js/room.js` : décor de la salle vue de face (lecteur de séance, entrée) ; `js/gym.js` :
  la salle de l'onglet Salle, en maquette vue de dessus façon jeu vidéo (une plateforme
  par séance, son personnage façon jeu vidéo : `js/heroes.js`, à l'échelle par `CAST`) ; `js/iso.js` : sa projection et ses formes de base ; `js/decors.js` : ses
  décors à débloquer (salle, temple grec, grand hall…), choix dans `state.settings.decor` ;
  `js/daylight.js` : sa lumière qui suit l'heure (matin, soir, nuit étoilée ; calculée, jamais stockée) ;
  `js/seasons.js` : les décors de saison (Halloween, Noël, printemps, été : dates, trophées) ;
  `js/icons.js` : icônes au trait.
- `js/games.js` : règles des jeux de la borne d'arcade (Blocs, Calcul éclair), logique pure ;
  `js/gems.js` (Cristaux), `js/sudoku.js` (Sudoku), `js/snake.js` (Serpent), `js/pairs.js` (Paires),
  `js/code.js` (Code secret), `js/bricks.js` (Casse-briques), `js/taquin.js` (Taquin), `js/echo.js` (Écho),
  `js/sprint.js` (Sprint), `js/pixels.js` (Pixels cachés, avec un solveur qui vérifie chaque dessin) :
  les autres jeux, logique pure ;
  `js/arcade.js` : leur écran (`#jeux`, ouvert depuis la borne de la Salle), records dans `state.games`.
- `js/chess.js` : les échecs, logique pure (règles complètes vérifiées par perft, notation
  française R D T F C, Cap : alpha-bêta en 3 niveaux) ; `js/chess-school.js` : l'école
  (16 leçons et leurs exercices, 12 problèmes, chacun résolu par le moteur dans les tests) ;
  `js/chess-view.js` : leur écran dans l'arcade, gardé dans `state.games.echecs` ;
  `js/chess-review.js` (revoir ta partie), `js/chess-openings.js` (4 ouvertures),
  `js/chess-daily.js` (problème du jour ; son stock `js/chess-daily-data.js` est
  fabriqué par `outils/echecs/problemes.mjs`, voir son README).
- `js/compass.js` : la Boussole (Moi) : bilan de vie de la semaine en 10 domaines (gardé
  par lundi dans `state.compass.checks`), levier et action, journée type calée sur le réveil,
  qui tu veux devenir (`state.compass.vision`) et le texte à copier pour Claude ;
  `js/maxing.js` : Vrai ou bullshit, 36 idées vérifiées (réponses dans `state.compass.myths`).
- `js/rival.js` : toi contre toi la semaine dernière ; `js/binder.js` : le classeur
  des exercices (découverts à leur première séance). Calculés, jamais stockés.
- `js/clins.js` : clins d'œil à Game of Thrones (une réplique certains jours, Fantôme
  le loup blanc qui dort dans la Salle la nuit). Calculés depuis la date, jamais stockés.
- `js/drawings.js` : dessins au crayon des exercices (corps en 3D, muscles travaillés
  en rouge), joués au rythme du bonhomme ; sans dessin, le bonhomme reste.
  `js/drawings-data.js` (leur manifeste) et `img/ex/*.webp` (leurs images) sont
  fabriqués par `outils/dessins/` (Python + Blender, pas servi par l'appli, voir son README).
  `js/heroes.js` : les persos de la Salle, même moteur, rendus en « toon » par
  `outils/dessins/jeu.py` (`img/jeu/*.webp`, `js/heroes-data.js`, liste `GAME` de `sw.js`).
- `js/data.js`, `js/finance-data.js`, `js/quotes.js` : contenu (séances, leçons…).
- `css/styles.css` : styles de base ; `css/luxe.css` : structure du design
  (verre, cartes, jetons de couleur), chargé après ; `css/cuivre.css` : couleurs
  « Cuivre » (noir chaud, cuivre, crème, bois, bleu glacé), chargé en dernier.
- `tests/*.test.js` : tests `node --test`. `sw.js` : cache hors ligne.

## Règles

1. **Ne pas réécrire l'appli** : modifications ciblées, dans le style existant.
2. **Ne pas changer la structure des données** (objet `state` dans
   `localStorage['cap-v1']`) : pas de champ renommé, déplacé ou supprimé.
   Les IDs de séances (`A`, `B`, `C`, `M`) et d'habitudes sont stockés : ne pas les changer.
3. **Un test pour chaque nouvelle logique** : la mettre dans un module sans DOM
   et la tester dans `tests/`.
4. **`npm test` après chaque étape**, tout doit passer.
5. **Incrémenter `VERSION` dans `sw.js`** à chaque modification des fichiers
   servis ; ajouter tout nouveau fichier à `FILES`. Les images des dessins vont
   dans `DRAWN` (écrit par `outils/dessins/images.py`), celles des persos dans
   `GAME` (écrit par `outils/dessins/jeu.py`) ; si des images changent sous le
   même nom, changer aussi `IMG`.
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
