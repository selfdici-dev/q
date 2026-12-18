# Cap

Appli personnelle pour **tenir le cap**, un jour à la fois : ta séance de 15 minutes, tes 3 quêtes du jour, ta journée en orbite et ton argent. Tout reste sur ton téléphone.

## Les 3 onglets

| Onglet | Ce qu’il y a |
| --- | --- |
| Aujourd’hui | Bonjour et la date, un grand anneau qui montre ta journée : la séance, la course et tes 3 quêtes sont des points de lumière en orbite qui s’allument quand tu les termines. Tout est fait : l’anneau brille et c’est la fête. En dessous, la séance du jour, tes quêtes (une touche : minimum, deux : complet) et ta course. |
| Séance | La séance de 15 min (ou 20) que Cap compose à chaque fois : 3 min de posture, un circuit de 3 exercices qui changent d’une séance à l’autre, 2 min de retour au calme. Toutes tes répétitions réussies : la suivante est un peu plus dure. Chaque exercice a son personnage en silhouette pleine, qui bouge au bon rythme, avec le muscle travaillé allumé et ton matériel dessiné (tapis, parallettes, élastique). Touche un exercice : sa fiche montre la carte des muscles, de face et de dos (principaux en rouge, secondaires en jaune), et la consigne. Pendant la pause, le minuteur montre la carte de l’exercice suivant. Lecteur plein écran : le nom de l’exercice en grand, une consigne courte, le personnage au centre du minuteur en orbite (un point blanc lumineux avec sa traînée), l’exercice suivant, bips 3-2-1, vibrations, coach vocal (facultatif), médaille et fête à la fin. |
| Progrès | Moi : ton niveau en orbite qui se remplit, ton grade, tes séances passées en étoiles, ta régularité. Argent : le parcours finance. |

Les réglages (sauvegarde, bilan à copier pour Claude, durée de la séance, coach vocal, quêtes) sont derrière la roue dentée, en haut à droite.

## Principes

- **Minimum / Complet.** Chaque quête a une version de 2 minutes. La journée est validée dès que tous les minimums sont faits.
- **Jamais deux fois de suite.** Un jour raté isolé ne casse pas la chaîne, avec une seule reprise par fenêtre de 7 jours.
- **L’historique ne bouge pas.** Chaque jour garde la liste de quêtes en vigueur ce jour-là.
- **Sprints de 7 jours.** 12 sprints, soit 12 semaines. Un sprint est réussi à 5 jours validés sur 7.
- **La journée se termine à 4 h.** Un coucher à 1 h compte pour la veille.
- **XP et niveaux.** Calculés à partir de tes données, jamais stockés.

## Design

Un seul système de design (`css/cap.css`), « Orbite », ambiance « Glacier » : bleu nuit profond, poussière d’étoiles très discrète qui bouge lentement, panneaux en verre légèrement flouté, une seule couleur d’accent bleu clair lumineuse, du blanc qui brille, une typographie fine avec de grands chiffres. Les zones de l’encoche et de la barre du bas de l’iPhone sont respectées. Animations : transitions entre onglets, boutons à ressort, vibrations légères, fiches qui s’ouvrent depuis l’endroit touché, chiffres qui défilent, minuteur en orbite à 60 images par seconde ; tout s’arrête si le téléphone demande de réduire les animations.

## Ce qui a été retiré de l’écran (décembre 2026)

Ton double, le rival, les défis de la semaine, le mur des records, les livres, la boussole et Vrai ou bullshit, l’écran programme, la photo de la semaine, les jeux et les décors, le focus 25 min, les révisions, les routines matin et soir, le sommeil, les trophées, les leçons sur le corps ; puis l’onglet Manger et ses recettes, la créatine, le tour de taille, « envie de scroller », les jours de chaîne, le sprint, les records et courses de Progrès. **Leurs données sont gardées** sur le téléphone et dans la sauvegarde, et tout ce qui a été fait compte toujours pour l’XP et la chaîne. Les photos déjà prises restent dans le stockage du navigateur.

## Installer sur le téléphone

1. Héberge le dossier en HTTPS (voir ci-dessous).
2. Ouvre l’URL dans Chrome (Android) ou Safari (iPhone).
3. Android : menu ⋮ > *Ajouter à l’écran d’accueil*. iPhone : bouton Partager > *Sur l’écran d’accueil*.
4. Appui long sur l’icône de Cap (Android) : des raccourcis vers la séance et Progrès.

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
- Exercices de la séance : `js/sport.js` ; semaine type : `js/data.js` ; orbites : `js/orbit.js`.
- Après une modification des fichiers, incrémente `VERSION` dans `sw.js` pour que le téléphone récupère la nouvelle version.
