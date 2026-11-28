// Vrai ou bullshit : ce que promettent le looksmaxxing, le « life maxing » et
// les vidéos sur l'argent, vérifié dans les études (src). Une carte = une idée
// qu'on entend partout, son verdict, pourquoi en deux phrases, et la source.
// Tu réponds « Vrai » ou « Bullshit » avant de voir le verdict. Tes réponses
// sont gardées dans state.compass.myths (id → 'vrai' | 'faux') pour reprendre
// où tu en étais. Logique pure (sans DOM), testée par tests/maxing.test.js.

export const VERDICTS = {
  vrai: { label: 'Vrai', tone: 'ok' },
  moitie: { label: 'À moitié vrai', tone: 'mid' },
  faux: { label: 'Bullshit', tone: 'no' },
  danger: { label: 'Bullshit, et dangereux', tone: 'danger' },
};

export const MYTH_CATS = { look: 'Look', vie: 'Vie', argent: 'Argent' };

// Dans l'ordre du jeu : les trois thèmes se mélangent.
export const MYTHS = [
  {
    id: 'mewing', cat: 'look', verdict: 'faux',
    claim: 'Le mewing (la langue collée au palais) redessine ta mâchoire.',
    why: 'Aucune étude ne le montre chez l’adulte : à 19 ans, les os de ta mâchoire ont fini de grandir. Les orthodontistes américains le disent clairement : aucune preuve.',
    src: 'Association américaine des orthodontistes ; Société britannique d’orthodontie',
  },
  {
    id: 'habitude-21', cat: 'vie', verdict: 'faux',
    claim: 'Il faut 21 jours pour prendre une habitude.',
    why: 'En vrai : 66 jours en moyenne, de 18 à 254 selon les gens. Et rater un jour ne casse rien ; c’est rater souvent qui casse. D’où la règle de Cap : jamais deux fois de suite.',
    src: 'Lally et al., European Journal of Social Psychology, 2010',
  },
  {
    id: 'investir-dabord', cat: 'argent', verdict: 'faux',
    claim: 'Pour faire de l’argent, il faut d’abord apprendre à investir.',
    why: '1 000 € placés à 8 % par an, c’est 80 € par an. Un mi-temps payé au SMIC, c’est environ 740 € par mois. D’abord un revenu, ensuite un coussin de côté, ensuite investir.',
    src: 'SMIC net ≈ 1 478 € par mois à temps plein depuis le 1er juin 2026 (info.gouv.fr)',
  },
  {
    id: 'haut-du-corps', cat: 'look', verdict: 'vrai',
    claim: 'Un haut du corps fort, c’est ce qui compte le plus dans un physique d’homme.',
    why: 'Dans une étude, la force qu’on devine sur le corps expliquait plus de 70 % de l’attirance ; avec la taille et le fait d’être sec, 80 %. Ta séance B vise exactement ça.',
    src: 'Sell et al., Proceedings of the Royal Society B, 2017',
  },
  {
    id: 'motivation', cat: 'vie', verdict: 'faux',
    claim: 'Il faut attendre d’être motivé pour s’y mettre.',
    why: 'C’est l’inverse : l’envie revient après l’action. Les psys s’en servent contre la déprime (l’activation comportementale), aussi efficace qu’une thérapie classique dans un grand essai.',
    src: 'Richards et al., The Lancet, 2016 (essai COBRA)',
  },
  {
    id: 'bone-smashing', cat: 'look', verdict: 'danger',
    claim: 'Le bone smashing (taper sur ses os pour les épaissir) sculpte le visage.',
    why: 'Aucune preuve que ça marche. Les médecins voient des fractures, des nerfs abîmés et des visages devenus asymétriques. À ne jamais faire.',
    src: 'Académie américaine de dermatologie ; hôpital Mater (Australie), 2026',
  },
  {
    id: 'manifestation', cat: 'vie', verdict: 'faux',
    claim: 'Visualiser ta réussite suffit à l’attirer (la « manifestation »).',
    why: 'Rêver en positif sans penser aux obstacles fait moins agir : les jeunes diplômés qui rêvaient le plus de leur job ont reçu moins d’offres. Ce qui marche : rêver, puis prévoir l’obstacle (le vœu de ta Boussole).',
    src: 'Oettingen et Mayer, Journal of Personality and Social Psychology, 2002',
  },
  {
    id: 'trading', cat: 'argent', verdict: 'faux',
    claim: 'Le trading, c’est le moyen rapide de devenir riche.',
    why: 'L’AMF a suivi près de 15 000 particuliers : environ 9 sur 10 ont perdu de l’argent en 4 ans (Forex et CFD). Et ceux qui tradent le plus sont ceux qui perdent le plus.',
    src: 'AMF, étude de 2014 ; Barber et Odean, Journal of Finance, 2000',
  },
  {
    id: 'gras-visage', cat: 'look', verdict: 'vrai',
    claim: 'Perdre du gras, c’est ce qui dessine le plus ta mâchoire.',
    why: 'Le gras du visage est l’un des premiers indices que les gens lisent pour juger la santé et l’attirance. Quand tu sèches, la mâchoire et les pommettes ressortent toutes seules.',
    src: 'Coetzee et al., Perception, 2009 ; de Jager et al., Frontiers in Psychology, 2018',
  },
  {
    id: 'si-alors', cat: 'vie', verdict: 'vrai',
    claim: 'Écrire ton plan en « si… alors… » aide vraiment à passer à l’action.',
    why: '« Si je rentre et que j’ai la flemme, alors je fais juste 5 pompes. » Sur 94 études, ce genre de plan aide nettement à le faire pour de vrai.',
    src: 'Gollwitzer et Sheeran, Advances in Experimental Social Psychology, 2006',
  },
  {
    id: 'mastic', cat: 'look', verdict: 'faux',
    claim: 'Mâcher un chewing-gum très dur (mastic) muscle et dessine la mâchoire.',
    why: 'Aucune preuve que ça dessine la mâchoire : au mieux, le visage s’élargit. Les dentistes voient des douleurs de mâchoire, des maux de tête et des dents fêlées.',
    src: 'Association dentaire américaine (ADA)',
  },
  {
    id: 'lever-5h', cat: 'vie', verdict: 'faux',
    claim: 'Se lever à 5 h, c’est le secret des gens qui réussissent.',
    why: 'Aucune preuve. Ce qui compte, c’est assez de sommeil, à heures régulières : la régularité prédit même mieux la santé que la durée. Debout à 8 h tous les jours bat 5 h un jour sur deux.',
    src: 'Windred et al., Sleep, 2024',
  },
  {
    id: 'choisir-actions', cat: 'argent', verdict: 'faux',
    claim: 'Pour bien investir, il faut comprendre les marchés et choisir les bonnes actions.',
    why: 'Même les pros n’y arrivent pas : sur 10 ans, 97 % des fonds actions gérés en Europe ont fait moins bien que leur indice. Un ETF monde achète tout le marché, sans rien deviner.',
    src: 'SPIVA Europe, S&P Dow Jones Indices, fin 2025',
  },
  {
    id: 'sommeil-visage', cat: 'look', verdict: 'vrai',
    claim: 'Mal dormir, ça se voit sur ton visage.',
    why: 'Après 2 nuits courtes, des inconnus ont trouvé les mêmes personnes moins attirantes et moins en forme, et ils avaient moins envie de passer du temps avec elles.',
    src: 'Sundelin et al., Royal Society Open Science, 2017',
  },
  {
    id: 'dopamine-detox', cat: 'vie', verdict: 'moitie',
    claim: 'Faire une « dopamine detox ».',
    why: 'Le nom, c’est du bullshit : on ne vide pas sa dopamine. Mais l’idée marche : couper l’internet du téléphone 2 semaines a amélioré l’attention, le moral et le bien-être dans un essai.',
    src: 'Castelo et al., PNAS Nexus, 2025',
  },
  {
    id: 'scotch-bouche', cat: 'look', verdict: 'danger',
    claim: 'Scotcher ta bouche la nuit fait mieux dormir et dessine la mâchoire.',
    why: 'Une revue de 10 études ne trouve presque aucun bénéfice, et un vrai risque d’étouffer si ton nez se bouche pendant la nuit.',
    src: 'Revue systématique, PLOS One, 2025',
  },
  {
    id: 'bouger-moral', cat: 'vie', verdict: 'vrai',
    claim: 'Bouger soigne aussi le moral.',
    why: 'Sur 218 études, la marche, le jogging et la musculation font nettement baisser la dépression. Le sport ne sert pas qu’au physique.',
    src: 'Noetel et al., BMJ, 2024',
  },
  {
    id: 'commencer-tot', cat: 'argent', verdict: 'vrai',
    claim: 'Commencer tôt compte plus que mettre beaucoup.',
    why: '100 € par mois à 7 % par an : environ 17 300 € au bout de 10 ans, 52 000 € au bout de 20 ans, 262 000 € au bout de 40 ans. Le temps fait le gros du travail (rien n’est garanti).',
    src: 'Calcul : versements chaque mois, 7 % par an, avant frais et impôts',
  },
  {
    id: 'creme-solaire', cat: 'look', verdict: 'vrai',
    claim: 'De la crème solaire tous les jours ralentit le vieillissement de ta peau.',
    why: 'Dans un essai de 4 ans et demi, ceux qui en mettaient tous les jours avaient 24 % de vieillissement de la peau en moins. Ce n’est pas que pour les filles, ni que pour l’été.',
    src: 'Hughes et al., Annals of Internal Medicine, 2013',
  },
  {
    id: 'dix-mille-pas', cat: 'vie', verdict: 'faux',
    claim: 'Moins de 10 000 pas par jour, ça ne sert à rien.',
    why: 'Le chiffre 10 000 vient d’une pub japonaise des années 60. Avec 7 000 pas par jour, le risque de mourir plus tôt baisse déjà de 47 % par rapport à 2 000. Chaque pas compte.',
    src: 'Ding et al., Lancet Public Health, 2025',
  },
  {
    id: 'vetements', cat: 'look', verdict: 'vrai',
    claim: 'Des vêtements à ta taille changent la façon dont on te voit.',
    why: 'Le même visage paraît plus compétent avec des habits qui ont l’air plus « riches ». Pas besoin de marques : propre, à ta taille et simple, ça fait déjà beaucoup.',
    src: 'Oh, Shafir et Todorov, Nature Human Behaviour, 2020',
  },
  {
    id: 'bain-glace', cat: 'vie', verdict: 'faux',
    claim: 'Un bain glacé après la muscu, c’est mieux pour tes muscles.',
    why: 'Pris après chaque séance pendant 12 semaines, il a freiné les gains de muscle et de force. Si tu aimes le froid, garde-le loin de tes séances.',
    src: 'Roberts et al., Journal of Physiology, 2015',
  },
  {
    id: 'coussin', cat: 'argent', verdict: 'vrai',
    claim: 'Avant d’investir, il faut un coussin d’argent de côté.',
    why: 'Sans coussin, la première galère (téléphone cassé, amende) te force à vendre au pire moment. D’abord ta précaution (cible dans Cap : 500 €) sur un Livret A, à 1,7 % en ce moment, retirable quand tu veux.',
    src: 'Taux du Livret A au 1er août 2026 (service-public.gouv.fr)',
  },
  {
    id: 'peptides', cat: 'look', verdict: 'danger',
    claim: 'Les injections achetées en ligne (peptides, Melanotan pour bronzer) font gagner du temps.',
    why: 'Personne ne sait vraiment ce qu’il y a dedans. L’ANSM a recensé des intoxications graves qui ont fini à l’hôpital. Pour bronzer : un autobronzant.',
    src: 'ANSM, alerte sur les peptides vendus en ligne, 2026',
  },
  {
    id: 'creatine', cat: 'vie', verdict: 'vrai',
    claim: 'La créatine aide à gagner en force, sans danger.',
    why: 'C’est le complément le plus étudié : plus de force et un peu plus de muscle, sans danger pour quelqu’un en bonne santé, à 3 à 5 g par jour. Ce n’est pas un stéroïde.',
    src: 'Kreider et al., Journal of the International Society of Sports Nutrition, 2017',
  },
  {
    id: 'power-pose', cat: 'look', verdict: 'moitie',
    claim: 'Prendre la pose du super-héros augmente ta testostérone.',
    why: 'La testostérone, non : ça n’a pas tenu quand l’étude a été refaite avec 200 personnes. Mais te tenir droit te fait te sentir plus sûr de toi.',
    src: 'Ranehill et al., Psychological Science, 2015',
  },
  {
    id: 'bosser-16h', cat: 'vie', verdict: 'faux',
    claim: 'Bosser 16 h par jour, c’est la clé du succès.',
    why: 'Au-delà d’environ 50 heures par semaine, chaque heure en plus rapporte de moins en moins : à 70 h, on ne produit presque rien de plus qu’à 56 h. Le repos fait partie du travail.',
    src: 'Pencavel, The Economic Journal, 2015',
  },
  {
    id: 'finfluenceurs', cat: 'argent', verdict: 'faux',
    claim: 'Les influenceurs qui montrent leurs gains en bourse prouvent que ça marche.',
    why: 'Tu ne vois que ceux qui gagnent, jamais les milliers qui ont perdu. Et beaucoup sont payés pour en parler : en France, la loi de 2023 sur les influenceurs encadre ces pubs.',
    src: 'Loi du 9 juin 2023 sur l’influence commerciale ; AMF',
  },
  {
    id: 'booster-testo', cat: 'look', verdict: 'faux',
    claim: 'Les compléments « booster de testostérone » marchent.',
    why: 'Sur 50 produits vendus, moins d’un quart avaient une étude montrant une hausse, et certains la font même baisser. Ce qui marche : dormir, bouger, perdre du gras.',
    src: 'Clemesha et al., World Journal of Men’s Health, 2020',
  },
  {
    id: 'bien-entoure', cat: 'vie', verdict: 'vrai',
    claim: 'Être bien entouré compte pour ta santé.',
    why: 'Sur 148 études, les gens bien entourés avaient 50 % de chances en plus d’être encore en vie à la fin du suivi : un effet comparable à celui du tabac. Tes potes ne sont pas du temps perdu.',
    src: 'Holt-Lunstad et al., PLOS Medicine, 2010',
  },
  {
    id: 'steroides', cat: 'look', verdict: 'danger',
    claim: 'Les stéroïdes et les SARMs, c’est juste un raccourci.',
    why: 'Foie, cœur, hormones qui s’arrêtent de produire : l’agence américaine du médicament a mis en garde contre les SARMs (atteintes du foie, risque d’infarctus et d’AVC).',
    src: 'FDA, 2017',
  },
  {
    id: 'douche-froide', cat: 'vie', verdict: 'moitie',
    claim: 'La douche froide le matin va changer ta vie.',
    why: 'Une revue trouve un sommeil un peu meilleur chez certains, mais pas d’effet net sur le moral. Ça réveille, c’est tout : pas obligatoire.',
    src: 'Cain et al., PLOS One, 2025',
  },
  {
    id: 'sourire', cat: 'look', verdict: 'vrai',
    claim: 'Sourire te rend plus beau.',
    why: 'Le même visage est jugé plus attirant quand il sourit, et aussi plus sincère et plus sympa. C’est gratuit.',
    src: 'Reis et al., European Journal of Social Psychology, 1990',
  },
  {
    id: 'sport-horloge', cat: 'vie', verdict: 'vrai',
    claim: 'Bouger le matin ou l’après-midi aide à recaler ton horloge.',
    why: 'Le sport à 7 h ou entre 13 h et 16 h avance l’horloge interne ; entre 19 h et 22 h, il la retarde. Pour te recaler, bouge avant le dîner.',
    src: 'Youngstedt et al., Journal of Physiology, 2019',
  },
  {
    id: 'acne-sucre', cat: 'look', verdict: 'moitie',
    claim: 'Le sucre et le grignotage peuvent aggraver l’acné.',
    why: 'Dans un essai, manger moins de sucres rapides a réduit les boutons. Ça aide, mais ça ne suffit pas toujours : le pharmacien a du peroxyde de benzoyle sans ordonnance.',
    src: 'Smith et al., American Journal of Clinical Nutrition, 2007',
  },
  {
    id: 'note-visage', cat: 'look', verdict: 'danger',
    claim: 'Te noter sur 10 et décortiquer chaque détail de ton visage t’aide à progresser.',
    why: 'Les médecins voient dans ces forums une porte vers la dysmorphophobie : ne plus voir que ses défauts. Travaille ce qui se change : le gras, les muscles, la peau, la coupe, le style.',
    src: 'Michigan Medicine, 2025 ; Cleveland Clinic',
  },
];

// Ta réponse (« vrai » ou « faux », le bouton touché) face au verdict.
// « À moitié vrai » : les deux se défendent, les deux comptent juste.
export function mythCheck(myth, pick) {
  if (!myth || !VERDICTS[myth.verdict] || !['vrai', 'faux'].includes(pick)) return null;
  const right = myth.verdict === 'moitie' || (myth.verdict === 'vrai') === (pick === 'vrai');
  return { right, ...VERDICTS[myth.verdict] };
}

// Ta réponse à une carte, ajoutée aux autres (carte ou réponse inconnue : rien ne change).
export function answerMyth(picks, id, pick) {
  const ok = picks !== null && typeof picks === 'object' && !Array.isArray(picks) ? picks : {};
  const myth = MYTHS.find((m) => m.id === id);
  return mythCheck(myth, pick) ? { ...ok, [id]: pick } : ok;
}

// Où tu en es : réponses gardées, bonnes réponses, prochaine carte (null : fini).
export function mythProgress(picks) {
  const ok = picks !== null && typeof picks === 'object' && !Array.isArray(picks) ? picks : {};
  let done = 0;
  let right = 0;
  for (const m of MYTHS) {
    const r = mythCheck(m, ok[m.id]);
    if (!r) continue;
    done++;
    if (r.right) right++;
  }
  return { done, right, total: MYTHS.length, next: MYTHS.find((m) => !mythCheck(m, ok[m.id])) ?? null };
}
