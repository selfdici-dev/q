# Cap — notes pour Claude

Appli personnelle de discipline (PWA) : habitudes minimum/complet, chaîne
« jamais deux fois de suite », sprints de 7 jours, focus, séances guidées,
suivi, argent. HTML + CSS + JavaScript (modules ES), sans dépendance ni build.
L'utilisateur est débutant : explique simplement, en français.

## Fichiers

- `js/app.js` : vues et événements (DOM). `js/money.js` : onglet Argent.
- `js/logic.js` : logique pure (dates, chaîne, sprints, XP, finance).
- `js/summary.js`, `js/backup.js` : bilans à copier, sauvegarde (logique pure).
- `js/challenges.js` : défis de la semaine (2 par lundi depuis le 21/12/2026, 3 avant avec l'arcade ; XP en plus) ; réussis dans `state.challenges[lundi]`.
- Jeux et échecs retirés (déc. 2026) : `state.games` reste stocké mais n'est plus lu (sauf défis d'arcade d'avant) ; leurs trophées (et ceux des décors) sont `retired` dans `js/trophies.js`.
- `js/sport.js` : la séance du jour `S` (déc. 2026, remplace A, B, M) : exercices par catégorie et étapes,
  rotation, progression (`state.sport = { n, used, prog }`, `days[jour].sport`), 15 ou 20 min
  (`state.settings.sportMin`), course (`days[jour].run`), photo et tour de taille de la semaine
  (`days[jour].photo`, `days[jour].waist`) ; `js/photos.js` : les photos, seulement dans IndexedDB
  (`cap-photos`), jamais dans localStorage ni la sauvegarde.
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
  par séance, son personnage façon jeu vidéo : `js/heroes.js`, à l'échelle par `CAST`) ; `js/iso.js` : sa projection et ses formes de base ; `js/decors.js` : son
  décor (un seul, la salle ; les autres décors sont retirés, `state.settings.decor` n'est plus lu) ;
  `js/daylight.js` : sa lumière qui suit l'heure (matin, soir, nuit étoilée ; calculée, jamais stockée) ;
  `js/seasons.js` : les saisons (Halloween, Noël, printemps, été : dates, trophées ; leurs décors sont retirés) ;
  `js/icons.js` : icônes au trait.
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
  (verre, cartes, jetons de couleur), chargé après ; `css/neon.css` : couleurs
  « Énergie néon » (noir, vert lime, corail, bleu glacé ; gros chiffres en Avenir
  Next Condensed), fait à partir de `css/cuivre.css` (l'ancien look, gardé mais plus chargé) ;
  `css/motion.css` : animations (appuis, minuteur, confettis) et rangement de Moi, chargé en dernier.
- `js/me.js` : l'écran Moi rangé par thème (l'essentiel en 4 tuiles, sous-onglets groupés), calculé.
- `tests/*.test.js` : tests `node --test`. `sw.js` : cache hors ligne.

## Règles

1. **Ne pas réécrire l'appli** : modifications ciblées, dans le style existant.
2. **Ne pas changer la structure des données** (objet `state` dans
   `localStorage['cap-v1']`) : pas de champ renommé, déplacé ou supprimé.
   Les IDs de séances (`S` ; `A`, `B`, `M`, `C` et `P`, retirées, restent dans l'historique : `RETIRED`
   et `workoutById` de `js/data.js`) et d'habitudes sont stockés : ne pas les changer.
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
