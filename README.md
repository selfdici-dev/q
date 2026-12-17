# Cap

Appli personnelle pour **tenir le cap**, un jour à la fois : ta séance de 15 minutes, tes 3 quêtes du jour, ta chaîne « jamais deux fois de suite », tes repas et ton argent. Tout reste sur ton téléphone.

## Les 4 onglets

| Onglet | Ce qu’il y a |
| --- | --- |
| Aujourd’hui | Bonjour et la date, la séance du jour en gros bouton, « Noter une course », tes 3 quêtes du jour à cocher (une touche : minimum, deux : complet), le minuteur anti-TikTok (10 minutes d’attente), ta chaîne et ta semaine en 7 points. |
| Séance | La séance de 15 min (ou 20) que Cap compose à chaque fois : 3 min de posture, un circuit de 3 exercices (poussée, tirage ou épaules, abdos ou gainage) qui changent d’une séance à l’autre, 2 min de retour au calme. Chaque exercice a son pictogramme animé. Toutes tes répétitions réussies : la suivante est un peu plus dure. Lecteur plein écran : minuteur en cercle, bips 3-2-1, vibrations, coach vocal (facultatif), médaille et fête à la fin. |
| Manger | Tes repas du jour (calories et protéines, objectif qui suit tes pas), « Ajouter un repas » en une touche, et des recettes de débutant aux étapes très détaillées, quantités en cuillères. |
| Progrès | Bilan (niveau, XP, chaîne, sprint, 12 semaines de régularité, bilan à copier pour Claude), Sport (tour de taille une fois par semaine, courses, records) et Argent (le parcours finance). |

Les réglages (sauvegarde, durée de la séance, coach vocal, quêtes) sont derrière la roue dentée, en haut à droite.

## Principes

- **Minimum / Complet.** Chaque quête a une version de 2 minutes. La journée est validée dès que tous les minimums sont faits.
- **Jamais deux fois de suite.** Un jour raté isolé ne casse pas la chaîne, avec une seule reprise par fenêtre de 7 jours.
- **L’historique ne bouge pas.** Chaque jour garde la liste de quêtes en vigueur ce jour-là.
- **Sprints de 7 jours.** 12 sprints, soit 12 semaines. Un sprint est réussi à 5 jours validés sur 7.
- **La journée se termine à 4 h.** Un coucher à 1 h compte pour la veille.
- **XP et niveaux.** Calculés à partir de tes données, jamais stockés.

## Design

Un seul système de design (`css/cap.css`) : fond noir chaud, une seule couleur d’accent (le cuivre), la police du téléphone en 3 tailles, des espacements en multiples de 8 px, deux arrondis. Les zones de l’encoche et de la barre du bas de l’iPhone sont respectées. Animations : transitions entre onglets, boutons à ressort, chiffres qui défilent, minuteur en cercle, confettis, halos qui bougent lentement en fond ; tout s’arrête si le téléphone demande de réduire les animations.

## Ce qui a été retiré de l’écran (décembre 2026)

Ton double, le rival, les défis de la semaine, le mur des records (les records sont dans Progrès), les livres, la boussole et Vrai ou bullshit, l’écran programme, la photo de la semaine, les jeux et les décors, le focus 25 min, les révisions, les routines matin et soir, le sommeil, les trophées et les leçons sur le corps. **Leurs données sont gardées** sur le téléphone et dans la sauvegarde, et tout ce qui a été fait compte toujours pour l’XP et la chaîne. Les photos déjà prises restent dans le stockage du navigateur.

## Installer sur le téléphone

1. Héberge le dossier en HTTPS (voir ci-dessous).
2. Ouvre l’URL dans Chrome (Android) ou Safari (iPhone).
3. Android : menu ⋮ > *Ajouter à l’écran d’accueil*. iPhone : bouton Partager > *Sur l’écran d’accueil*.
4. Appui long sur l’icône de Cap (Android) : des raccourcis vers la séance et Manger.

Les données sont propres à chaque appareil. Pour passer du téléphone à l’ordi, utilise *Réglages (roue dentée) > Exporter*, puis *Importer* sur l’autre appareil. **Exporte chaque semaine** : c’est ta seule sauvegarde. Au-delà de 7 jours sans export, un rappel sur l’écran Aujourd’hui te le dit, avec un bouton d’export direct. À l’import, le fichier est entièrement vérifié (format, dates, valeurs) et son contenu t’est montré avant de remplacer quoi que ce soit.

## Hébergement gratuit

- **GitHub Pages** : le workflow `.github/workflows/pages.yml` déploie la branche `main`. Active-le dans *Settings > Pages > Source : GitHub Actions*. GitHub Pages sur un dépôt privé demande un compte payant ; sinon, rends le dépôt public (il ne contient aucune donnée personnelle) ou utilise l’option suivante.
- **Netlify Drop** (app.netlify.com/drop) : glisse-dépose le dossier, tu obtiens une URL en HTTPS.

## En local

```bash
npm start   # http://localhost:8080
npm test    # tests de la logique (chaîne, reprise, sprints, sommeil)
```

Aucune dépendance et aucune étape de build : HTML, CSS et JavaScript (modules ES).

## Modifier

- Quêtes du jour (tes habitudes) : dans les Réglages (roue dentée).
- Exercices de la séance : `js/sport.js` ; semaine type : `js/data.js` ; recettes : `js/kitchen.js`.
- Après une modification des fichiers, incrémente `VERSION` dans `sw.js` pour que le téléphone récupère la nouvelle version.
