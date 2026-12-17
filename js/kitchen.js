// Recettes de l'onglet Manger : des étapes très détaillées, pour quelqu'un
// qui débute en cuisine, et des quantités en cuillères ou en pièces (jamais en
// ml : pas besoin de verre doseur ni de balance). Chaque recette « à toi » a son
// bouton dans tes repas (meal : l'id de l'aliment dans FOODS de data.js, mêmes
// calories et protéines). Logique pure (sans DOM), testée par tests/kitchen.test.js.

// cs = cuillère à soupe, cc = cuillère à café (rase)
export const SPOONS = 'c. à s. = cuillère à soupe · c. à c. = cuillère à café';

export const KITCHEN = [
  {
    id: 'patates-steaks',
    name: 'Patates paprika au four et steaks',
    meal: 'r-patates-steaks',
    time: 35,
    kcal: 770,
    p: 48,
    tools: 'Le four, une plaque, une poêle, un couteau, une planche',
    ingredients: [
      '4 pommes de terre moyennes (de la taille d’un poing)',
      '2 carottes',
      '2 steaks hachés surgelés (12 %)',
      '1 c. à s. d’huile (ou 3 pulvérisations)',
      '1 c. à c. de paprika',
      '½ c. à c. de sel',
    ],
    steps: [
      'Allume le four à 200 °C (chaleur tournante si tu as le choix). Il chauffe pendant que tu coupes.',
      'Lave les pommes de terre sous l’eau en frottant avec les doigts. Garde la peau : c’est là que sont les fibres.',
      'Coupe chaque pomme de terre en cubes de la taille d’un dé à jouer. Épluche les carottes et coupe-les en bâtons de la taille d’un doigt.',
      'Pose tout sur la plaque. Ajoute la cuillère d’huile, le paprika et le sel, puis mélange avec les mains pour que chaque morceau soit brillant.',
      'Étale bien les morceaux sans qu’ils se touchent (sinon ils cuisent à la vapeur et restent mous). Enfourne au milieu du four pour 30 minutes.',
      'À 15 minutes, sors la plaque et retourne les morceaux avec une spatule, puis remets au four.',
      '5 minutes avant la fin, chauffe la poêle à feu moyen, sans matière grasse. Pose les steaks encore surgelés.',
      'Laisse 4 à 5 minutes sans y toucher, retourne, encore 4 à 5 minutes. Coupe-en un au milieu : il ne doit plus être rouge.',
      'Les patates sont prêtes quand la pointe du couteau rentre toute seule et qu’elles sont dorées. Sers tout de suite.',
    ],
    tip: 'Steaks à 5 % au lieu de 12 % : environ 60 kcal de moins chacun, autant de protéines.',
  },
  {
    id: 'omelette-thon',
    name: 'Omelette au thon',
    meal: 'r-omelette-thon',
    time: 10,
    kcal: 370,
    p: 46,
    tools: 'Une poêle, un bol, une fourchette, une spatule',
    ingredients: [
      '3 œufs',
      '1 boîte de thon au naturel',
      '2 c. à s. de maïs',
      '1 c. à c. d’huile (ou 1 pulvérisation)',
      '1 pincée de sel, de poivre et de paprika',
    ],
    steps: [
      'Ouvre la boîte de thon et presse le couvercle dessus au-dessus de l’évier pour faire sortir toute l’eau.',
      'Casse les 3 œufs dans un bol (retire les bouts de coquille avec une cuillère). Ajoute le sel, le poivre et le paprika.',
      'Bats avec la fourchette pendant 30 secondes, jusqu’à ce que le jaune et le blanc soient bien mélangés.',
      'Ajoute le thon émietté et les 2 cuillères de maïs, et mélange.',
      'Mets l’huile dans la poêle et chauffe à feu moyen 1 minute : une goutte d’eau doit grésiller.',
      'Verse le mélange et étale-le avec la spatule. Ne touche plus pendant 3 minutes.',
      'Quand le dessus ne bouge presque plus, glisse la spatule dessous et plie l’omelette en deux. Encore 1 minute, puis dans l’assiette.',
    ],
    tip: 'Presque pas de légumes : ajoute 1 carotte râpée à côté.',
  },
  {
    id: 'salade-pois-chiches',
    name: 'Salade pois chiches, thon et œufs',
    meal: 'r-salade-pois-chiches',
    time: 15,
    kcal: 580,
    p: 50,
    tools: 'Une casserole, une passoire, un saladier, une râpe',
    ingredients: [
      '2 œufs',
      '½ boîte de pois chiches',
      '1 boîte de thon au naturel',
      '3 c. à s. de maïs',
      '2 carottes',
      '1 c. à c. d’huile d’olive',
      '1 c. à s. de vinaigre ou de jus de citron',
      '1 pincée de sel et de poivre',
    ],
    steps: [
      'Remplis la casserole d’eau à moitié et porte-la à ébullition (de grosses bulles).',
      'Pose les œufs dans l’eau avec une cuillère, doucement pour ne pas les casser. Compte 10 minutes.',
      'Pendant ce temps, verse les pois chiches dans la passoire et rince-les sous l’eau froide 20 secondes.',
      'Épluche les carottes et râpe-les au-dessus du saladier. Ajoute les pois chiches, le thon égoutté et le maïs.',
      'Au bout des 10 minutes, passe les œufs sous l’eau froide 1 minute, tape-les sur le plan de travail et retire la coquille.',
      'Coupe les œufs en quatre et pose-les sur la salade.',
      'Dans un petit verre, mélange l’huile, le vinaigre, le sel et le poivre avec une fourchette. Verse sur la salade et mélange.',
    ],
    tip: 'La vinaigrette du commerce est très grasse : 1 cuillère à café d’huile suffit.',
  },
  {
    id: 'poulet-patates',
    name: 'Poulet et patates au four',
    meal: 'r-poulet-patates',
    time: 35,
    kcal: 520,
    p: 47,
    tools: 'Le four, une plaque, une poêle, un couteau, une planche',
    ingredients: [
      '3 pommes de terre moyennes',
      '2 carottes',
      '½ barquette de blanc de poulet (1 gros filet)',
      '1 c. à s. d’huile (ou 3 pulvérisations)',
      '1 c. à c. de paprika',
      '½ c. à c. de sel',
    ],
    steps: [
      'Fais les patates et les carottes comme pour la recette au steak : four à 200 °C, cubes et bâtons, huile, paprika, sel, 30 minutes en retournant à mi-cuisson.',
      '10 minutes avant la fin, coupe le poulet en morceaux de la taille d’une bouchée, sur une planche à part.',
      'Lave-toi les mains et la planche à l’eau chaude et au savon : le poulet cru ne doit toucher rien d’autre.',
      'Chauffe la poêle à feu vif avec 1 pulvérisation d’huile. Mets le poulet en une seule couche.',
      'Laisse dorer 3 minutes sans toucher, puis remue et compte encore 4 à 5 minutes.',
      'Coupe le plus gros morceau : il doit être blanc jusqu’au milieu, sans rose. Sinon, encore 2 minutes.',
      'Sers avec les patates et les carottes.',
    ],
    tip: 'Encore faim ? Ajoute une pomme de terre plutôt que de grignoter après.',
  },
  {
    id: 'pates-thon',
    name: 'Pâtes thon-tomate',
    time: 15,
    kcal: 460,
    p: 38,
    tools: 'Une casserole, une passoire',
    ingredients: [
      '8 c. à s. de pâtes crues (une bonne poignée)',
      '1 poignée de haricots verts surgelés',
      '1 boîte de thon au naturel',
      '5 c. à s. de sauce tomate',
      '1 pincée de sel',
    ],
    steps: [
      'Remplis la casserole d’eau aux trois quarts, ajoute le sel et porte à ébullition.',
      'Verse les pâtes et les haricots verts ensemble. Remue tout de suite pour que les pâtes ne collent pas.',
      'Regarde le temps de cuisson sur le paquet (souvent 9 à 11 minutes). Remue de temps en temps.',
      'Goûte une pâte : elle doit être tendre mais encore un peu ferme. Égoutte dans la passoire.',
      'Remets les pâtes dans la casserole sur feu doux. Ajoute la sauce tomate et le thon égoutté.',
      'Mélange 1 minute pour tout réchauffer, puis sers.',
    ],
    tip: 'Le thon apporte presque toutes les protéines : ne le saute pas.',
  },
  {
    id: 'bol-skyr',
    name: 'Bol skyr du matin',
    time: 2,
    kcal: 320,
    p: 22,
    tools: 'Un bol, une cuillère',
    ingredients: [
      '5 c. à s. bombées de skyr ou de fromage blanc',
      '1 banane (ou 4 c. à s. de fruits rouges surgelés)',
      '3 c. à s. de flocons d’avoine',
    ],
    steps: [
      'Mets le skyr dans le bol.',
      'Coupe la banane en rondelles au-dessus du bol (ou ajoute les fruits rouges encore surgelés : ils dégèlent en 5 minutes).',
      'Saupoudre les flocons d’avoine par-dessus.',
      'Mélange un peu ou pas du tout, comme tu préfères. C’est prêt.',
    ],
    tip: 'Le petit-déjeuner anti-grignotage le plus simple : protéines et fibres calent jusqu’à midi.',
  },
];

// L'aliment noté d'une touche par « J'ai mangé ça » : celui de tes repas
// (FOODS) quand la recette en a un, sinon la recette elle-même (id « k-… »),
// avec ses calories et protéines. null sans recette.
export function recipeFood(recipe, foods = []) {
  if (!recipe) return null;
  const mine = recipe.meal && foods.find((f) => f.id === recipe.meal);
  if (mine) return mine;
  return { id: `k-${recipe.id}`, cat: 'recette', emoji: '🍽️', name: recipe.name, portion: '1 assiette', kcal: recipe.kcal, p: recipe.p };
}

// Un aliment noté (dans days[jour].meals) par son id : FOODS d'abord, puis
// les recettes (« k-… »). null si inconnu.
export function foodById(id, foods = []) {
  const f = foods.find((x) => x.id === id);
  if (f) return f;
  const r = typeof id === 'string' && id.startsWith('k-') ? recipeById(id.slice(2)) : null;
  return r ? recipeFood(r, []) : null;
}

// Une recette par son id, ou null.
export const recipeById = (id) => KITCHEN.find((r) => r.id === id) ?? null;
