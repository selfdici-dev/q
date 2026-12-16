// Poses des bonshommes animés, une entrée par exercice (nom sans parenthèses).
// Format et conventions : voir js/figures.js. Vue de profil, tête à droite,
// sol à y = 70. Dessinées puis vérifiées une à une (rendu + contrôle auto).
export const POSES = {
  // Exemples de référence
  Pompes: {
    dur: 2.4,
    frames: [
      { anchor: 'footN', at: [20, 70], torso: -27, armN: { to: [65.5, 70] }, armF: { to: [65.5, 70] }, legN: [153, 153], legF: [153, 153] },
      { anchor: 'footN', at: [20, 70], torso: -9, armN: { to: [65.5, 70] }, armF: { to: [65.5, 70] }, legN: [171, 171], legF: [171, 171] },
    ],
  },
  'Dead bug': {
    face: -1,
    dur: 4, loop: 'cycle',
    frames: [
      { at: [45, 68.5], torso: 0, armN: [-90, -90], armF: [-90, -90], legN: [-90, 180], legF: [-90, 180] },
      { at: [45, 68.5], torso: 0, armN: [-12, -8], armF: [-90, -90], legN: [-90, 180], legF: [186, 184] },
      { at: [45, 68.5], torso: 0, armN: [-90, -90], armF: [-90, -90], legN: [-90, 180], legF: [-90, 180] },
      { at: [45, 68.5], torso: 0, armN: [-90, -90], armF: [-12, -8], legN: [186, 184], legF: [-90, 180] },
    ],
  },

  // Sur le dos et sur le côté
  'Crunch inversé': {
    // séance A : les genoux montent en 1 s, les jambes redescendent lentement (2 à 3 s)
    face: -1,
    tempo: [1, 2.5], pause: [0.3, 0.3],
    frames: [
      { anchor: 'shoulder', at: [76, 68.5], torso: 0, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: [-130, 140], legF: [-134, 136] },
      { anchor: 'shoulder', at: [76, 68.5], torso: 10, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: [-50, -140], legF: [-54, -144] },
    ],
  },
  'Levées de jambes': {
    // A, version flemme : jambes tendues, elles montent à la verticale en 1,5 s
    // et redescendent en 3 s sans que les talons touchent le tapis
    face: -1,
    tempo: [1.5, 3], pause: [0.3, 0.3],
    frames: [
      { anchor: 'shoulder', at: [76, 68.5], torso: 0, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: [-172, -170], legF: [-174, -172] },
      { anchor: 'shoulder', at: [76, 68.5], torso: 0, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: [-96, -95], legF: [-98, -97] },
    ],
  },
  'Hollow hold genoux pliés': {
    // seules les épaules et la tête décollent : le bas du dos reste sur le tapis
    face: -1,
    dur: 3.5, hold: 0.3,
    frames: [
      { at: [52, 68.5], torso: -10, neck: -26, armN: [192, 192], armF: [188, 188], legN: [-128, 172], legF: [-132, 168] },
      { at: [52, 68.5], torso: -11, neck: -27.5, armN: [193, 193], armF: [189, 189], legN: [-129, 171], legF: [-133, 167] },
    ],
  },
  'Renforcement du cou': {
    face: -1,
    dur: 6, loop: 'cycle',
    frames: [
      { at: [54, 68.5], torso: 0, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
      { at: [54, 68.5], torso: 0, neck: -24, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
      { at: [54, 68.5], torso: 0, neck: -25, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
      { at: [54, 68.5], torso: 0, neck: -1, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
    ],
  },
  'Respiration 4-6': {
    face: -1,
    dur: 6, loop: 'cycle', hold: 0.05,
    frames: [
      { at: [54, 68.5], torso: 0, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
      { at: [54, 68.5], torso: -2.5, neck: -1.5, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
      { at: [54, 68.5], torso: -1.25, neck: -0.75, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [33, 70], bend: 1 }, legF: { to: [35.5, 70], bend: 1 } },
    ],
  },
  'Livre ouvert': {
    dur: 6, hold: 0.2,
    frames: [
      { at: [42, 64.5], torso: -8, neck: 25, armN: [21, 21], armF: { to: [84.5, 70], bend: 1 }, legN: [20, 180], legF: [15, 176] },
      { at: [42, 64.5], torso: -7, neck: 5, armN: [-90, -90], armF: { to: [84.5, 70], bend: 1 }, legN: [20, 180], legF: [15, 176] },
      { at: [42, 64.5], torso: -5, neck: -10, armN: [200, 200], armF: { to: [84.5, 70], bend: 1 }, legN: [20, 180], legF: [15, 176] },
    ],
  },

  // Planches et pompes
  'Roue abdominale à genoux': {
    // séance A : on roule vers l'avant lentement (2 à 3 s), on revient plus vite
    tempo: [2.5, 1.5], pause: [0.4, 0.4], wheel: true,
    frames: [
      { anchor: 'kneeN', at: [24, 69], torso: -29, neck: 6, armN: { to: [48.2, 66.5] }, armF: { to: [49.7, 66.5] }, legN: [90, 180], legF: [92, 182] },
      { anchor: 'kneeN', at: [24, 69], torso: -18, neck: -4, armN: { to: [76.15, 66.5] }, armF: { to: [77.65, 66.5] }, legN: [140, 180], legF: [142, 182] },
    ],
  },
  'Planche sur avant-bras': {
    dur: 3.5, hold: 0.3,
    frames: [
      { anchor: 'footN', at: [16, 70], torso: -15.4, neck: -10, armN: { to: [76.5, 68.5] }, armF: { to: [78.5, 68.5] }, legN: [164.6, 164.6], legF: [167, 167] },
      { anchor: 'footN', at: [16, 70], torso: -16, neck: -13, armN: { to: [76.5, 68.5] }, armF: { to: [78.5, 68.5] }, legN: [164, 164], legF: [166.4, 166.4] },
    ],
  },
  'Planche latérale': {
    // bassin haut, bras libre vers le plafond (la tenue, gardée 1,6 s), puis
    // la version plus dure de la consigne : la main passe sous le torse et
    // remonte, en boucle
    tempo: [1.4, 1.4], pause: [1.6, 0.3], front: true,
    // aide : le trajet de la main libre, du plafond jusque sous le torse
    explain: [{ from: 0, to: 1, joint: 'handF' }],
    frames: [
      { anchor: 'footN', at: [16, 70], torso: -15.4, armN: { to: [76.5, 68.5] }, armF: [-90, -90], legN: [164.6, 164.6], legF: [167.4, 167.4] },
      { anchor: 'footN', at: [16, 70], torso: -15, armN: { to: [76.5, 68.5] }, armF: [150, 148], legN: [165, 165], legF: [167.8, 167.8] },
    ],
  },
  'Pompes pike': {
    // rythme de la consigne (étape 1, négatives) : la tête descend en 3 s
    tempo: [3, 1.2], pause: [0.3, 0.3],
    frames: [
      { anchor: 'footN', at: [44, 70], torso: 17.31, neck: 55, armN: { to: [80, 70] }, armF: { to: [81.5, 70] }, legN: [104, 104], legF: [106.5, 106.5] },
      { anchor: 'footN', at: [44, 70], torso: 24, neck: 45, armN: { to: [80, 70] }, armF: { to: [81.5, 70] }, legN: [123, 123], legF: [125.5, 125.5] },
    ],
  },
  'Pompes serrées': {
    // rythme de la consigne : descente 2 s, montée 1 s
    tempo: [2, 1], pause: [0.3, 0.3],
    frames: [
      { anchor: 'footN', at: [18, 70], torso: -26.8, armN: { to: [62.5, 70] }, armF: { to: [64, 70] }, legN: [153.2, 153.2], legF: [155.6, 155.6] },
      { anchor: 'footN', at: [18, 70], torso: -9, armN: { to: [62.5, 70] }, armF: { to: [64, 70] }, legN: [171, 171], legF: [173.4, 173.4] },
    ],
  },
  'Pompes sur les genoux': {
    dur: 2.4,
    frames: [
      { anchor: 'kneeN', at: [32, 69], torso: -36.4, armN: { to: [61.5, 70] }, armF: { to: [63.2, 70] }, legN: [143.6, 200], legF: [143.6, 207] },
      { anchor: 'kneeN', at: [32, 69], torso: -9, armN: { to: [61.5, 70] }, armF: { to: [63.2, 70] }, legN: [171, 200], legF: [171, 207] },
    ],
  },
  'Mountain climbers lents': {
    dur: 4.8, loop: 'cycle', hold: 0.08,
    frames: [
      { at: [43.71, 56.62], torso: -25.93, neck: -13.93, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [21.86, 61.82], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.41, 53.25], torso: -16.5, neck: -4.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [41.26, 63.15], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [21.86, 61.82], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [43.71, 56.62], torso: -25.93, neck: -13.93, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [21.64, 61.68], bend: -1 } },
      { at: [42.41, 53.25], torso: -16.5, neck: -4.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [41.12, 63.37], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [21.64, 61.68], bend: -1 } },
    ],
  },
  // Même mouvement, deux fois plus vite (séance C dense)
  'Mountain climbers rapides': {
    dur: 2.4, loop: 'cycle', hold: 0.08,
    frames: [
      { at: [43.71, 56.62], torso: -25.93, neck: -13.93, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [21.86, 61.82], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.41, 53.25], torso: -16.5, neck: -4.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [41.26, 63.15], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [21.86, 61.82], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [43.71, 56.62], torso: -25.93, neck: -13.93, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [16.8, 70], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [21.64, 61.68], bend: -1 } },
      { at: [42.41, 53.25], torso: -16.5, neck: -4.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [41.12, 63.37], bend: -1 } },
      { at: [42.52, 53.62], torso: -17.5, neck: -5.5, armN: { to: [63.4, 70] }, armF: { to: [64.9, 70] }, legN: { to: [18, 70], bend: -1 }, legF: { to: [21.64, 61.68], bend: -1 } },
    ],
  },

  // Sur le ventre, à quatre pattes, à genoux
  'Tirage superman': {
    dur: 5, loop: 'cycle', hold: 0.15,
    frames: [
      { at: [49, 68.5], torso: -10, neck: -6, armN: { to: [93.3, 59.9], bend: -1 }, armF: { to: [93.6, 61.5], bend: -1 }, legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -10.5, neck: -6.5, armN: { to: [69.3, 58.6], bend: -1 }, armF: { to: [69.3, 60.2], bend: -1 }, legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -11, neck: -7, armN: { to: [69.2, 58], bend: -1 }, armF: { to: [69.3, 59.6], bend: -1 }, legN: [179, 179], legF: [181, 180.5] },
    ],
  },
  'Superman Y': {
    dur: 6, loop: 'cycle', hold: 0.2,
    frames: [
      { at: [49, 68.5], torso: 0, neck: 0, armN: [4, 4], armF: [2, 2], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -10, neck: -6, armN: [-13, -13], armF: [-9, -9], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -10.5, neck: -6.5, armN: [-13.5, -13.5], armF: [-9.5, -9.5], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -0.5, neck: 0, armN: [4, 4], armF: [2, 2], legN: [179, 179], legF: [181, 180.5] },
    ],
  },
  'Superman W': {
    dur: 6, loop: 'cycle', hold: 0.2,
    frames: [
      { at: [49, 68.5], torso: 0, neck: 0, armN: [176, -3], armF: [178, -2], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -10, neck: -6, armN: [192, -22], armF: [188, -18], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -10.5, neck: -6.5, armN: [194, -23], armF: [190, -19], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -0.5, neck: 0, armN: [176, -3], armF: [178, -2], legN: [179, 179], legF: [181, 180.5] },
    ],
  },
  'Chat-vache': {
    // le buste est d'une pièce : le dos arrondi (chat) garde les épaules hautes ;
    // creusé (vache), la poitrine descend vers le tapis et la tête se lève
    dur: 6, hold: 0.25,
    frames: [
      { anchor: 'kneeN', at: [50, 68.5], torso: -17.2, neck: 97, armN: { to: [71, 70], bend: 1 }, armF: { to: [72.2, 70], bend: 1 }, legN: [90, 178], legF: [93, 177] },
      { anchor: 'kneeN', at: [50, 68.5], torso: -13.5, neck: -45, armN: { to: [71, 70], bend: 1 }, armF: { to: [72.2, 70], bend: 1 }, legN: [90, 178], legF: [93, 177] },
    ],
  },
  'Vacuum abdominal': {
    dur: 4, hold: 0.3,
    frames: [
      { anchor: 'kneeN', at: [50, 68.5], torso: -17.2, neck: 10, armN: { to: [71, 70], bend: 1 }, armF: { to: [72.2, 70], bend: 1 }, legN: [90, 178], legF: [93, 177] },
      { anchor: 'kneeN', at: [50, 68.5], torso: -17.2, neck: 13, armN: { to: [71, 70], bend: 1 }, armF: { to: [72.2, 70], bend: 1 }, legN: [90, 178], legF: [93, 177] },
    ],
  },
  'Posture de l’enfant': {
    dur: 6, hold: 0.4,
    frames: [
      { at: [38, 61], torso: -90, neck: -90, armN: [84, 75], armF: [88, 78], legN: [30, 178], legF: [32, 177] },
      { at: [38, 61], torso: 14.5, neck: 14.5, armN: [8.75, 8.75], armF: [7, 7], legN: [30, 178], legF: [32, 177] },
    ],
  },
  'Fente basse': {
    dur: 4, hold: 0.3,
    frames: [
      { anchor: 'kneeF', at: [55, 68.5], torso: -90, neck: -90, armN: [112, 58], armF: [116, 60], legN: { to: [78.3, 70], bend: -1 }, legF: [123.6, 179] },
      { anchor: 'kneeF', at: [55, 68.5], torso: -90, neck: -90, armN: [112, 58], armF: [116, 60], legN: { to: [78.3, 70], bend: -1 }, legF: [138, 179] },
    ],
  },

  // Debout
  'Shadow boxing': {
    dur: 2, loop: 'cycle', hold: 0.12,
    frames: [
      { anchor: 'footN', at: [66, 70], torso: -84, neck: -78, armN: { to: [69.5, 18], bend: 1 }, armF: { to: [67.5, 18.5], bend: 1 }, legN: [65, 88], legF: { to: [52, 70], bend: -1 } },
      { anchor: 'footN', at: [66, 70], torso: -81, neck: -78, armN: { to: [84.5, 19.5], bend: 1 }, armF: { to: [68.5, 18.5], bend: 1 }, legN: [65, 88], legF: { to: [52, 70], bend: -1 } },
      { anchor: 'footN', at: [66, 70], torso: -84, neck: -78, armN: { to: [69.5, 18], bend: 1 }, armF: { to: [67.5, 18.5], bend: 1 }, legN: [65, 88], legF: { to: [52, 70], bend: -1 } },
      { anchor: 'footN', at: [66, 70], torso: -78, neck: -78, armN: { to: [70.5, 18.5], bend: 1 }, armF: { to: [85, 20.5], bend: 1 }, legN: [62, 86], legF: { to: [52, 70], bend: -1 } },
    ],
  },
  'Shadow boxing rapide': {
    dur: 1.2, loop: 'cycle', hold: 0.08,
    // aide : le direct du bras proche, puis celui du bras éloigné
    explain: [{ from: 0, to: 1, joint: 'handN' }, { from: 1, to: 2, joint: 'handF' }],
    frames: [
      { anchor: 'footN', at: [66, 70], torso: -84, neck: -78, armN: { to: [69.5, 18], bend: 1 }, armF: { to: [67.5, 18.5], bend: 1 }, legN: [67, 89], legF: { to: [52, 70], bend: -1 } },
      { anchor: 'footN', at: [66, 70], torso: -82, neck: -78, armN: { to: [80, 19.5], bend: 1 }, armF: { to: [68.5, 18.5], bend: 1 }, legN: [65, 88], legF: { to: [52, 70], bend: -1 } },
      { anchor: 'footN', at: [66, 70], torso: -80, neck: -78, armN: { to: [70.5, 18.5], bend: 1 }, armF: { to: [80.5, 20.5], bend: 1 }, legN: [62, 86], legF: { to: [52, 70], bend: -1 } },
    ],
  },
  'Montées de genoux sur place': {
    dur: 1.4, loop: 'cycle', hold: 0.05,
    // aide : depuis la position debout, le genou qui monte (un côté puis l'autre)
    explain: [{ from: 3, to: 0, joint: 'kneeN' }, { from: 1, to: 2, joint: 'kneeF' }],
    frames: [
      { at: [60, 41], torso: -89, neck: -88, armN: [128, 60], armF: [45, -45], legN: [-2, 100], legF: [90, 90] },
      { at: [60, 41], torso: -89, neck: -88, armN: [88, 8], armF: [92, 12], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -89, neck: -88, armN: [45, -45], armF: [128, 60], legN: [90, 90], legF: [-6, 100] },
      { at: [60, 41], torso: -89, neck: -88, armN: [92, 12], armF: [88, 8], legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Montées de genoux lentes': {
    dur: 3.2, loop: 'cycle', hold: 0.12,
    // aide : depuis la position debout, le genou qui monte (un côté puis l'autre)
    explain: [{ from: 3, to: 0, joint: 'kneeN' }, { from: 1, to: 2, joint: 'kneeF' }],
    frames: [
      { at: [60, 41], torso: -89, neck: -88, armN: [118, 70], armF: [55, -25], legN: [8, 100], legF: [90, 90] },
      { at: [60, 41], torso: -89, neck: -88, armN: [88, 20], armF: [92, 24], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -89, neck: -88, armN: [55, -25], armF: [118, 70], legN: [90, 90], legF: [4, 100] },
      { at: [60, 41], torso: -89, neck: -88, armN: [92, 24], armF: [88, 20], legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Jumping jacks sans saut': {
    dur: 2.4, loop: 'cycle', front: true, hold: 0.04,
    frames: [
      { at: [60, 41.2], torso: -90, neck: -90, armN: [78, 86], armF: [102, 94], legN: { to: [62.5, 70], bend: -1 }, legF: { to: [57.5, 70], bend: 1 } },
      { at: [59, 41.1], torso: -90, neck: -90, armN: [-2, -4], armF: [-178, -176], legN: { to: [66.5, 68], bend: -1 }, legF: { to: [57.5, 70], bend: 1 } },
      { at: [64.25, 41.9], torso: -90, neck: -90, armN: [-40, -56], armF: [-140, -124], legN: { to: [71, 70], bend: -1 }, legF: { to: [57.5, 70], bend: 1 } },
      { at: [59, 41.1], torso: -90, neck: -90, armN: [-2, -4], armF: [-178, -176], legN: { to: [66.5, 68], bend: -1 }, legF: { to: [57.5, 70], bend: 1 } },
      { at: [60, 41.2], torso: -90, neck: -90, armN: [78, 86], armF: [102, 94], legN: { to: [62.5, 70], bend: -1 }, legF: { to: [57.5, 70], bend: 1 } },
      { at: [61, 41.1], torso: -90, neck: -90, armN: [-2, -4], armF: [-178, -176], legN: { to: [62.5, 70], bend: -1 }, legF: { to: [53.5, 68], bend: 1 } },
      { at: [55.75, 41.9], torso: -90, neck: -90, armN: [-40, -56], armF: [-140, -124], legN: { to: [62.5, 70], bend: -1 }, legF: { to: [49, 70], bend: 1 } },
      { at: [61, 41.1], torso: -90, neck: -90, armN: [-2, -4], armF: [-178, -176], legN: { to: [62.5, 70], bend: -1 }, legF: { to: [53.5, 68], bend: 1 } },
    ],
  },
  'Rotations des épaules et des bras': {
    dur: 4.4, loop: 'cycle', hold: 0,
    frames: [
      { at: [56, 53.5], torso: -90, neck: -90, armN: [-45, -45], armF: [-53, -53], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [45, 45], armF: [37, 37], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [135, 135], armF: [127, 127], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [225, 225], armF: [217, 217], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [315, 315], armF: [307, 307], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [225, 225], armF: [217, 217], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [135, 135], armF: [127, 127], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [45, 45], armF: [37, 37], legN: [90, 180], legF: [92, 180.5] },
    ],
  },
  'Chin tucks': {
    // la tête recule à l'horizontale sans tourner (tilt fixe) : regard droit devant
    dur: 6, loop: 'cycle', hold: 0.2, guide: [44, 31, 44, 47],
    frames: [
      { at: [50, 68.5], torso: -90, neck: -69, tilt: -90, armN: [78, 32], armF: [82, 34], legN: [-15, 168], legF: [-19, 164] },
      { at: [50, 68.5], torso: -90, neck: -96, tilt: -90, armN: [78, 32], armF: [82, 34], legN: [-15, 168], legF: [-19, 164] },
      { at: [50, 68.5], torso: -90, neck: -96.5, tilt: -90, armN: [78, 32], armF: [82, 34], legN: [-15, 168], legF: [-19, 164] },
      { at: [50, 68.5], torso: -90, neck: -96, tilt: -90, armN: [78, 32], armF: [82, 34], legN: [-15, 168], legF: [-19, 164] },
      { at: [50, 68.5], torso: -90, neck: -70, tilt: -90, armN: [78, 32], armF: [82, 34], legN: [-15, 168], legF: [-19, 164] },
    ],
  },
  'Langue au palais': {
    dur: 4, hold: 0.3,
    frames: [
      { anchor: 'footN', at: [60, 70], torso: -90, neck: -90, armN: [93, 86], armF: [90, 85], legN: [90, 90], legF: [88, 92] },
      { anchor: 'footN', at: [60, 70], torso: -90.5, neck: -90, armN: [94, 86], armF: [91, 85], legN: [90, 90], legF: [88, 92] },
    ],
  },

  // Ronde 4 : crunch et Russian twist (A), planche inversée et touchers d’épaules (B)
  Crunch: {
    face: -1,
    dur: 3, loop: 'cycle', hold: 0.1,
    frames: [
      { at: [52, 68.5], torso: 0, neck: -2, armN: [201, -12], armF: [197, -8], legN: { to: [31, 70], bend: 1 }, legF: { to: [33.5, 70], bend: 1 } },
      { at: [52, 68.5], torso: -22, neck: -30, armN: [179, -34], armF: [175, -30], legN: { to: [31, 70], bend: 1 }, legF: { to: [33.5, 70], bend: 1 } },
      { at: [52, 68.5], torso: -23, neck: -31, armN: [178, -35], armF: [174, -31], legN: { to: [31, 70], bend: 1 }, legF: { to: [33.5, 70], bend: 1 } },
    ],
  },
  'Russian twist': {
    // De face, pour que la rotation se voie : genoux relevés devant le buste,
    // chevilles croisées et pieds décollés pendant toute la série ; les mains
    // jointes passent devant la poitrine puis descendent à côté du bassin, d'un
    // côté puis de l'autre, et la tête suit les mains. Mains visées : de face,
    // chaque épaule est écartée du milieu (3,9), d'où des cibles décalées
    // d'autant pour que les deux mains se rejoignent.
    front: true, loop: 'cycle',
    // ≈ 11 rotations par côté en 30 s : 0,6 s pour chaque mouvement, arrêt bref sur les côtés
    tempo: [0.6, 0.6, 0.6, 0.6], pause: [0, 0.25, 0, 0.25],
    frames: [
      { at: [60, 68.5], torso: -90, neck: -90, armN: { to: [57.5, 53], bend: -1 }, armF: { to: [62.5, 53], bend: 1 }, legN: { to: [56.5, 64], bend: 1 }, legF: { to: [63.5, 64], bend: -1 } },
      { at: [60, 68.5], torso: -78, neck: -66, armN: { to: [71.2, 63.2], bend: -1 }, armF: { to: [78.8, 64.8], bend: 1 }, legN: { to: [56.5, 64], bend: 1 }, legF: { to: [63.5, 64], bend: -1 } },
      { at: [60, 68.5], torso: -90, neck: -90, armN: { to: [57.5, 53], bend: -1 }, armF: { to: [62.5, 53], bend: 1 }, legN: { to: [56.5, 64], bend: 1 }, legF: { to: [63.5, 64], bend: -1 } },
      { at: [60, 68.5], torso: -102, neck: -114, armN: { to: [41.2, 64.8], bend: -1 }, armF: { to: [48.8, 63.2], bend: 1 }, legN: { to: [56.5, 64], bend: 1 }, legF: { to: [63.5, 64], bend: -1 } },
    ],
  },
  'Planche inversée': {
    face: -1,
    dur: 3.5, hold: 0.3,
    frames: [
      { anchor: 'handN', at: [90, 70], torso: -61.83, neck: -74, armN: [65.29, 65.29], armF: { to: [91.5, 70] }, legN: { to: [51.7, 70], bend: 1 }, legF: { to: [53.7, 70], bend: 1 } },
      { anchor: 'handN', at: [90, 70], torso: -13.88, neck: -18, armN: [84, 84], armF: { to: [91.5, 70] }, legN: { to: [51.7, 70], bend: 1 }, legF: { to: [53.7, 70], bend: 1 } },
    ],
  },
  'Toucher d’épaules en planche': {
    dur: 3, loop: 'cycle', hold: 0.2,
    frames: [
      { anchor: 'footN', at: [20, 70], torso: -26.81, neck: -17, armN: [90, 90], armF: [86.3, 86.3], legN: [153.19, 153.19], legF: [154.5, 154.5] },
      { anchor: 'footN', at: [20, 70], torso: -26.81, neck: -17, armN: [132, -36], armF: [86.3, 86.3], legN: [153.19, 153.19], legF: [154.5, 154.5] },
      { anchor: 'footN', at: [20, 70], torso: -26.81, neck: -17, armN: [90, 90], armF: [86.3, 86.3], legN: [153.19, 153.19], legF: [154.5, 154.5] },
      { anchor: 'footN', at: [20, 70], torso: -26.81, neck: -17, armN: [90, 90], armF: [115, -54], legN: [153.19, 153.19], legF: [154.5, 154.5] },
    ],
  },

  // Ronde 5 : crunch vélo (A), pont fessier, superman, extension du cou (M)
  'Crunch vélo': {
    // La rotation se voit aux coudes : à chaque touche, un coude vient contre
    // le genou opposé (le genou monte vers la poitrine) pendant que l'autre
    // coude reste ouvert, main derrière la tête ; l'autre jambe s'allonge au
    // ras du sol. Coude « en avant » : bras vers le genou, main revenue à la tête.
    face: -1, loop: 'cycle',
    // rythme de la consigne : touches lentes, ≈ 10 par côté en 30 s
    tempo: [1.2, 1.2], pause: [0.3, 0.3],
    // aide : le trajet du coude qui vient vers le genou opposé, à chaque côté
    explain: [{ from: 0, to: 1, joint: 'elbowN', ghost: false }, { from: 1, to: 0, joint: 'elbowF', ghost: false }],
    frames: [
      { at: [52, 68.5], torso: -33, neck: -44, armN: [-100, 46], armF: [-172, -22], legN: [-55, 176], legF: [188, 184] },
      { at: [52, 68.5], torso: -33, neck: -44, armN: [-172, -22], armF: [-100, 46], legN: [188, 184], legF: [-55, 176] },
    ],
  },
  'Pont fessier': {
    // bras tendus, posés le long du corps
    face: -1,
    dur: 5, hold: 0.4,
    frames: [
      { anchor: 'shoulder', at: [76, 68.5], torso: 0, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [40, 70], bend: 1 }, legF: { to: [42, 70], bend: 1 } },
      { anchor: 'shoulder', at: [76, 68.5], torso: 27, neck: 0, armN: { to: [53, 70], bend: 1 }, armF: { to: [53.5, 70], bend: 1 }, legN: { to: [40, 70], bend: 1 }, legF: { to: [42, 70], bend: 1 } },
    ],
  },
  Superman: {
    dur: 4, loop: 'cycle', hold: 0.2,
    frames: [
      { at: [49, 68.5], torso: 0, neck: 0, armN: [4, 4], armF: [2, 2], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: -10, neck: -6, armN: [-13, -13], armF: [-9, -9], legN: [190, 190], legF: [188, 188] },
      { at: [49, 68.5], torso: -10.5, neck: -6.5, armN: [-13.5, -13.5], armF: [-9.5, -9.5], legN: [190.5, 190.5], legF: [188.5, 188.5] },
      { at: [49, 68.5], torso: -0.5, neck: 0, armN: [4, 4], armF: [2, 2], legN: [179, 179], legF: [181, 180.5] },
    ],
  },
  'Extension du cou': {
    dur: 5, loop: 'cycle', hold: 0.25,
    frames: [
      { at: [49, 68.5], torso: 0, neck: 10, armN: [176, -3], armF: [178, -2], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: 0, neck: -24, armN: [176, -3], armF: [178, -2], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: 0, neck: -25, armN: [176, -3], armF: [178, -2], legN: [179, 179], legF: [181, 180.5] },
      { at: [49, 68.5], torso: 0, neck: 9, armN: [176, -3], armF: [178, -2], legN: [179, 179], legF: [181, 180.5] },
    ],
  },

  // Ronde 6 : cardio sans saut (C)
  'Genou-coude croisé debout': {
    dur: 1.6, loop: 'cycle', hold: 0.05,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [-40, 200], armF: [-44, 204], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -76, neck: -70, armN: [-40, 200], armF: [72, -118], legN: [-14, 96], legF: [90, 90] },
      { at: [60, 41], torso: -90, neck: -90, armN: [-40, 200], armF: [-44, 204], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -76, neck: -70, armN: [72, -118], armF: [-44, 204], legN: [90, 90], legF: [-14, 96] },
    ],
  },
  // Ronde 7 : anges au sol et étirement des pectoraux (M), burpees sans saut (C)
  'Anges au sol': {
    face: -1,
    dur: 5, hold: 0.25,
    frames: [
      { anchor: 'shoulder', at: [76, 68.5], torso: 0, neck: 0, armN: [178, -2], armF: [180, -1], legN: { to: [40, 70], bend: 1 }, legF: { to: [42, 70], bend: 1 } },
      { anchor: 'shoulder', at: [76, 68.5], torso: 0, neck: 0, armN: [-6, -6], armF: [-4, -4], legN: { to: [40, 70], bend: 1 }, legF: { to: [42, 70], bend: 1 } },
    ],
  },
  'Étirement des pectoraux au sol': {
    dur: 6, hold: 0.3,
    frames: [
      { at: [49, 68.5], torso: 0, neck: 0, armN: { to: [64, 70], bend: 1 }, armF: [8, -8], legN: { to: [20.1, 69.8], bend: 1 }, legF: [181, 180.5] },
      { at: [49, 68.5], torso: -8, neck: -20, armN: { to: [66, 70], bend: 1 }, armF: [8, -8], legN: { to: [36, 70], bend: 1 }, legF: [181, 180.5] },
    ],
  },
  // Debout → accroupi, mains au sol → un pied puis l'autre en arrière → planche,
  // puis un pied puis l'autre ramenés près des mains (genou toujours plié du bon côté).
  'Burpees sans saut': {
    dur: 4.4, loop: 'cycle', hold: 0.1,
    // aide en quatre temps : mains au sol, pieds en arrière, pieds ramenés, debout
    explain: [{ from: 0, to: 1, joint: 'handN' }, { from: 1, to: 5, joint: 'footN' }, { from: 5, to: 9, joint: 'footN' }, { from: 9, to: 0, joint: 'head' }],
    // Une fois posées (#1 à #9), les mains ne bougent plus ; chaque pied se lève
    // en route (bassin un peu plus haut) : il ne glisse pas et le genou ne touche
    // pas le tapis.
    frames: [
      { at: [60, 41], torso: -90, neck: -88, armN: [-25, -25], armF: [-28, -28], legN: { to: [60, 70], bend: -1 }, legF: { to: [61.5, 70], bend: -1 } },
      { at: [52, 59], torso: -32, neck: -40, armN: [102.1, 83.2], armF: [98.7, 79], legN: { to: [60, 70], bend: -1 }, legF: { to: [61.5, 70], bend: -1 } },
      { at: [50, 49.5], torso: -3, neck: -12, armN: [114.4, 77.2], armF: [111.4, 72.3], legN: { to: [31, 61], bend: -1 }, legF: { to: [61.5, 70], bend: -1 } },
      { at: [48.5, 55], torso: -20, neck: -16, armN: [100.4, 77.1], armF: [95.8, 74.2], legN: { to: [24, 70], bend: -1 }, legF: { to: [61.5, 70], bend: -1 } },
      { at: [46.5, 51.5], torso: -5, neck: -12, armN: [113.1, 58.5], armF: [108.3, 55.1], legN: { to: [24, 70], bend: -1 }, legF: { to: [31.5, 61], bend: -1 } },
      { at: [49.84, 56.83], torso: -27, neck: -17, armN: [91.6, 88.2], armF: [87.9, 84.5], legN: { to: [24, 70], bend: -1 }, legF: { to: [24.5, 70], bend: -1 } },
      { at: [46.5, 51.5], torso: -5, neck: -12, armN: [113.1, 58.5], armF: [108.3, 55.1], legN: { to: [31, 61], bend: -1 }, legF: { to: [24.5, 70], bend: -1 } },
      { at: [48.5, 55], torso: -20, neck: -16, armN: [100.4, 77.1], armF: [95.8, 74.2], legN: { to: [60, 70], bend: -1 }, legF: { to: [24.5, 70], bend: -1 } },
      { at: [50, 49.5], torso: -3, neck: -12, armN: [114.4, 77.2], armF: [111.4, 72.3], legN: { to: [60, 70], bend: -1 }, legF: { to: [31.5, 61], bend: -1 } },
      { at: [52, 59], torso: -32, neck: -40, armN: [102.1, 83.2], armF: [98.7, 79], legN: { to: [60, 70], bend: -1 }, legF: { to: [61.5, 70], bend: -1 } },
    ],
  },
  // Ronde 8 : séance B bras, avant-bras et épaules
  'Pompes sphinx': {
    dur: 3, hold: 0.2,
    frames: [
      { anchor: 'kneeN', at: [32, 69], torso: -5.5, neck: -2, armN: { to: [77, 70], bend: 1 }, armF: { to: [78.5, 70], bend: 1 }, legN: [143.6, 200], legF: [143.6, 207] },
      { anchor: 'kneeN', at: [32, 69], torso: -24.4, neck: -16.4, armN: { to: [77, 70], bend: 1 }, armF: { to: [78.5, 70], bend: 1 }, legN: [143.6, 200], legF: [143.6, 207] },
    ],
  },
  'Curl contre la cuisse': {
    dur: 3.5, hold: 0.3,
    frames: [
      { at: [48, 68.5], torso: -100, neck: -95, armN: { to: [56, 63.1], bend: 1 }, armF: { to: [57, 63.1], bend: 1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [67.5, 70], bend: -1 } },
      { at: [48, 68.5], torso: -106, neck: -101, armN: { to: [51.7, 60.4], bend: 1 }, armF: { to: [52.7, 60.4], bend: 1 }, legN: { to: [63, 64], bend: -1 }, legF: { to: [67.5, 70], bend: -1 } },
    ],
  },
  'Cercles de bras': {
    dur: 1.2, loop: 'cycle', hold: 0,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [-6, -6], armF: [-10, -10], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [0, 0], armF: [-4, -4], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [6, 6], armF: [2, 2], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [0, 0], armF: [-4, -4], legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Poings serrés-ouverts': {
    dur: 0.8, hold: 0.1,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [0, -12], armF: [-4, -16], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [0, 10], armF: [-4, 6], legN: [90, 90], legF: [88, 92] },
    ],
  },
  // Ronde 9 : séance B au tapis seulement (curl résisté, planche vers chien, poignets)
  'Curl résisté': {
    dur: 4, hold: 0.15,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [84, 86], armF: { to: [62.8, 41.3], bend: 1 }, legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [84, -55], armF: { to: [68.4, 21.3], bend: 1 }, legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Planche vers chien tête en bas': {
    dur: 3.5, hold: 0.2,
    frames: [
      { anchor: 'footN', at: [20, 70], torso: -27, neck: -17, armN: { to: [65.5, 70] }, armF: { to: [67, 70] }, legN: [153, 153], legF: [155, 155] },
      { anchor: 'footN', at: [20, 70], torso: 37.4, neck: 60, armN: { to: [65.5, 70] }, armF: { to: [67, 70] }, legN: [109.6, 109.6], legF: [111.5, 111.5] },
    ],
  },
  'Poignets en bras de fer': {
    dur: 3, hold: 0.1,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [70, -70], armF: [74, -95], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [70, -95], armF: [74, -70], legN: [90, 90], legF: [88, 92] },
    ],
  },
  // Ronde 10 : pectoraux fermes (presse des paumes) et avant-bras (bout des doigts)
  'Presse des paumes': {
    dur: 3, hold: 0.3,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [70, -78], armF: [74, -82], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [66, -74], armF: [70, -78], legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Planche sur le bout des doigts': {
    dur: 3, hold: 0.3,
    frames: [
      { anchor: 'kneeN', at: [32, 69], torso: -36.4, neck: -30, armN: { to: [61.5, 69.5] }, armF: { to: [63.2, 69.5] }, legN: [143.6, 200], legF: [143.6, 207] },
      { anchor: 'kneeN', at: [32, 69], torso: -37.2, neck: -31, armN: { to: [61.5, 69.5] }, armF: { to: [63.2, 69.5] }, legN: [142.8, 200], legF: [142.8, 207] },
    ],
  },
  // Ronde 11 : séance B à l'élastique (rowing, triceps, curls, tirage assis, écarté arrière)
  'Rowing penché à l’élastique': {
    // rythme de la consigne : tirage 1 s, serré 1 s en haut, retour 2 s
    tempo: [1, 2], pause: [0.4, 1], band: [['footN', 'handN']],
    frames: [
      { at: [52, 42], torso: -38, neck: -28, armN: [95, 95], armF: [98, 98], legN: { to: [55.5, 70], bend: -1 }, legF: { to: [57, 70], bend: -1 } },
      { at: [52, 42], torso: -38, neck: -28, armN: [160, 95], armF: [163, 98], legN: { to: [55.5, 70], bend: -1 }, legF: { to: [57, 70], bend: -1 } },
    ],
  },
  'Extension triceps au-dessus de la tête': {
    dur: 3, hold: 0.25,
    frames: [
      { at: [56, 53.5], torso: -90, neck: -90, armN: [-100, 80], armF: [-104, 84], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -90, armN: [-96, -96], armF: [-100, -100], legN: [90, 180], legF: [92, 180.5] },
    ],
  },
  'Curl biceps à l’élastique': {
    // rythme de la consigne : montée 1 s, descente 2 s
    tempo: [1, 2], pause: [0.3, 0.3], band: [['footN', 'handN']],
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [86, 86], armF: [88, 88], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [86, -60], armF: [88, -58], legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Curl marteau à l’élastique': {
    dur: 3, hold: 0.2,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [84, 88], armF: [88, 90], legN: [90, 90], legF: [88, 92] },
      { at: [60, 41], torso: -90, neck: -90, armN: [84, -64], armF: [88, -62], legN: [90, 90], legF: [88, 92] },
    ],
  },
  'Tirage assis à l’élastique': {
    // mains visées (et non angles) : elles reculent en ligne droite, à hauteur de
    // poitrine, jusqu'aux côtes (pas de trajet en cuillère le long des cuisses)
    // rythme de la consigne : tirage 1 s, serré 1 s, retour 2 s
    tempo: [1, 2], pause: [0.4, 1], band: [['footN', 'handN']],
    frames: [
      { at: [40, 68.5], torso: -88, neck: -88, armN: { to: [59.4, 60], bend: 1 }, armF: { to: [58.6, 61], bend: 1 }, legN: [-14, 12], legF: [-12, 10] },
      { at: [40, 68.5], torso: -94, neck: -90, armN: { to: [42, 56], bend: 1 }, armF: { to: [41.5, 56], bend: 1 }, legN: [-14, 12], legF: [-12, 10] },
    ],
  },
  'Écarté arrière à l’élastique': {
    // mains visées (et non angles) : elles s'écartent en ligne droite à hauteur
    // de poitrine, l'élastique ne descend plus vers le nombril
    dur: 4, hold: 0.25, front: true, band: [['handN', 'handF']],
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: { to: [61, 25], bend: -1 }, armF: { to: [59, 25], bend: 1 }, legN: { to: [63, 70], bend: -1 }, legF: { to: [57, 70], bend: 1 } },
      { at: [60, 41], torso: -90, neck: -90, armN: { to: [83, 19.5], bend: -1 }, armF: { to: [37, 19.5], bend: 1 }, legN: { to: [63, 70], bend: -1 }, legF: { to: [57, 70], bend: 1 } },
    ],
  },
  'Élévations latérales à l’élastique': {
    // De face, debout sur le milieu de l'élastique, une boucle dans chaque main :
    // les bras montent sur les côtés jusqu'à hauteur d'épaules (coudes à peine
    // pliés, mains un peu sous les coudes), puis redescendent lentement.
    // Rythme de la consigne : montée 1 s, descente 2 s. Mains visées depuis le
    // milieu des épaules (chaque épaule est écartée de 3,9 au dessin).
    front: true, tempo: [1, 2], pause: [0.3, 0.3], band: [['footN', 'handN'], ['footF', 'handF']],
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: { to: [62.4, 41.2], bend: -1 }, armF: { to: [57.6, 41.2], bend: 1 }, legN: { to: [63, 70], bend: -1 }, legF: { to: [57, 70], bend: 1 } },
      { at: [60, 41], torso: -90, neck: -90, armN: { to: [82.2, 21.5], bend: -1 }, armF: { to: [37.8, 21.5], bend: 1 }, legN: { to: [63, 70], bend: -1 }, legF: { to: [57, 70], bend: 1 } },
    ],
  },
  // Ronde 12 : séance B calisthénie (planche penchée, L-sit)
  'Planche penchée': {
    dur: 4, hold: 0.35,
    frames: [
      { anchor: 'footN', at: [20, 70], torso: -27, neck: -17, armN: { to: [65.5, 70] }, armF: { to: [67, 70] }, legN: [153, 153], legF: [155, 155] },
      { anchor: 'footN', at: [25, 70], torso: -22, neck: -12, armN: { to: [65.5, 70] }, armF: { to: [67, 70] }, legN: [158, 158], legF: [160, 160] },
    ],
  },
  'L-sit': {
    // Assis entre les poignées, puis les étapes de la consigne : bras tendus et
    // verrouillés (épaules basses), fesses décollées talons au sol (étape 1),
    // puis les deux pieds en l'air, genoux vers la poitrine (étape 3), tenu.
    // Mains un peu devant les épaules : le bras tendu se détache du buste.
    parallettes: true,
    tempo: [0.8, 0.8, 0.8, 0.8], pause: [0.6, 0.3, 2.2, 0.3],
    // aide : le bassin qui décolle (pousse dans les mains, pas les coudes), puis les genoux qui montent
    explain: [{ from: 0, to: 1, joint: 'hip' }, { from: 1, to: 2, joint: 'kneeN' }],
    frames: [
      { at: [50.5, 68.3], torso: -80, neck: -78, armN: { to: [58, 65.5] }, armF: { to: [59.5, 65.5] }, legN: { to: [69, 70], bend: -1 }, legF: { to: [70.5, 70], bend: -1 } },
      { at: [51, 64.6], torso: -80, neck: -78, armN: { to: [58, 65.5] }, armF: { to: [59.5, 65.5] }, legN: { to: [69, 70], bend: -1 }, legF: { to: [70.5, 70], bend: -1 } },
      { at: [51, 64.6], torso: -82, neck: -76, armN: { to: [58, 65.5] }, armF: { to: [59.5, 65.5] }, legN: { to: [68, 63], bend: -1 }, legF: { to: [69.6, 62.4], bend: -1 } },
    ],
  },
  // Ronde 13 : séance M en petit espace (rotation à quatre pattes, élastique, pectoraux debout)
  'Rotation du haut du dos à quatre pattes': {
    dur: 5, hold: 0.3,
    frames: [
      { anchor: 'kneeN', at: [50, 68.5], torso: -17.2, neck: 97, armN: [95, 165], armF: { to: [72.2, 70], bend: 1 }, legN: [90, 178], legF: [93, 177] },
      { anchor: 'kneeN', at: [50, 68.5], torso: -17.2, neck: -60, armN: [-95, 80], armF: { to: [72.2, 70], bend: 1 }, legN: [90, 178], legF: [93, 177] },
    ],
  },
  'Passage d’épaules à l’élastique': {
    // De profil et à genoux : de face, « derrière la tête » ne se voit pas.
    dur: 5, hold: 0.2,
    frames: [
      { at: [56, 53.5], torso: -90, neck: -86, armN: [70, 70], armF: [73, 73], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -86, armN: [-90, -90], armF: [-92, -92], legN: [90, 180], legF: [92, 180.5] },
      { at: [56, 53.5], torso: -90, neck: -86, armN: [122, 122], armF: [125, 125], legN: [90, 180], legF: [92, 180.5] },
    ],
  },
  'Étirement des pectoraux mains dans le dos': {
    dur: 5, hold: 0.35,
    frames: [
      { at: [60, 41], torso: -90, neck: -90, armN: [105, 105], armF: [107, 107], legN: [90, 90], legF: [92, 88] },
      { at: [60, 41], torso: -86, neck: -78, armN: [140, 140], armF: [142, 142], legN: [90, 90], legF: [92, 88] },
    ],
  },
  // Ronde 14 : programme v3 (pompes sur parallettes, esquives de face, fentes arrière)
  'Pompes (sur parallettes)': {
    // en bas, la poitrine descend au niveau des poignées (plus bas que les mains) ;
    // rythme de la consigne : descente 2 s, montée 1 s
    tempo: [2, 1], pause: [0.3, 0.3], parallettes: true,
    frames: [
      { anchor: 'footN', at: [23, 67], torso: -28, neck: -20, armN: { to: [65.5, 65.5] }, armF: { to: [67, 65.5] }, legN: [152, 152], legF: [154, 154] },
      { anchor: 'footN', at: [23, 67], torso: -7, neck: -6, armN: { to: [65.5, 65.5] }, armF: { to: [67, 65.5] }, legN: [173, 173], legF: [175, 175] },
    ],
  },
  'Shadow boxing (esquives et crochets)': {
    // De face : son côté gauche (bras et jambe N) est à droite de l'écran.
    dur: 5, loop: 'cycle', hold: 0.12, front: true,
    // aide : l'esquive (la tête passe d'un côté, puis de l'autre) ; pas de fantôme de face
    explain: [{ from: 0, to: 1, joint: 'head' }, { from: 3, to: 4, joint: 'head' }],
    frames: [
      { at: [60, 43], torso: -90, neck: -90, armN: { to: [64.5, 19], bend: 1 }, armF: { to: [55.5, 19], bend: -1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [54, 70], bend: 1 } },
      { at: [62, 48.5], torso: -73, neck: -76, armN: { to: [74.9, 25.7], bend: 1 }, armF: { to: [65.9, 25.7], bend: -1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [54, 70], bend: 1 } },
      { at: [60.5, 44], torso: -84, neck: -86, armN: { to: [64.2, 19.4], bend: 1 }, armF: { to: [58.3, 19.4], bend: -1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [54, 70], bend: 1 } },
      { at: [60, 43], torso: -90, neck: -90, armN: { to: [64.5, 19], bend: 1 }, armF: { to: [55.5, 19], bend: -1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [54, 70], bend: 1 } },
      { at: [58, 48.5], torso: -107, neck: -104, armN: { to: [54.1, 25.7], bend: 1 }, armF: { to: [45.1, 25.7], bend: -1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [54, 70], bend: 1 } },
      { at: [59.5, 44], torso: -96, neck: -94, armN: { to: [61.7, 19.4], bend: 1 }, armF: { to: [55.8, 19.4], bend: -1 }, legN: { to: [66, 70], bend: -1 }, legF: { to: [54, 70], bend: 1 } },
    ],
  },
  'Fentes arrière alternées': {
    // Le pied arrière se lève et se pose (il ne glisse pas), une jambe puis l'autre.
    // Le pied d'appui reste à sa place ; en bas, le pied arrière est sur la pointe
    // (cheville à 3 du sol) et le genou arrière reste au-dessus du tapis.
    dur: 5, loop: 'cycle', hold: 0.1,
    frames: [
      { at: [60.2, 41.2], torso: -89, neck: -86, armN: { to: [63.2, 42], bend: -1 }, armF: { to: [62.2, 42], bend: -1 }, legN: { to: [61, 70], bend: -1 }, legF: { to: [59.5, 70], bend: -1 } },
      { at: [56.5, 44.5], torso: -89, neck: -86, armN: { to: [59.5, 45.5], bend: -1 }, armF: { to: [58.5, 45.5], bend: -1 }, legN: { to: [43.5, 63.5], bend: -1 }, legF: { to: [59.5, 70], bend: -1 } },
      { at: [48, 55.5], torso: -88, neck: -86, armN: { to: [51, 56.5], bend: -1 }, armF: { to: [50, 56.5], bend: -1 }, legN: { to: [25, 67], bend: -1 }, legF: { to: [59.5, 70], bend: -1 } },
      { at: [56.5, 44.5], torso: -89, neck: -86, armN: { to: [59.5, 45.5], bend: -1 }, armF: { to: [58.5, 45.5], bend: -1 }, legN: { to: [43.5, 63.5], bend: -1 }, legF: { to: [59.5, 70], bend: -1 } },
      { at: [60.2, 41.2], torso: -89, neck: -86, armN: { to: [63.2, 42], bend: -1 }, armF: { to: [62.2, 42], bend: -1 }, legN: { to: [61, 70], bend: -1 }, legF: { to: [59.5, 70], bend: -1 } },
      { at: [58, 44.5], torso: -89, neck: -86, armN: { to: [61, 45.5], bend: -1 }, armF: { to: [60, 45.5], bend: -1 }, legN: { to: [61, 70], bend: -1 }, legF: { to: [45, 63.5], bend: -1 } },
      { at: [49.5, 55.5], torso: -88, neck: -86, armN: { to: [52.5, 56.5], bend: -1 }, armF: { to: [51.5, 56.5], bend: -1 }, legN: { to: [61, 70], bend: -1 }, legF: { to: [26.5, 67], bend: -1 } },
      { at: [58, 44.5], torso: -89, neck: -86, armN: { to: [61, 45.5], bend: -1 }, armF: { to: [60, 45.5], bend: -1 }, legN: { to: [61, 70], bend: -1 }, legF: { to: [45, 63.5], bend: -1 } },
    ],
  },
  // Ronde 15 : séance P au parc, à la barre de traction (bar: true). Mains fixes
  // sur la barre ; le poing du fond est un peu en haut à gauche (barre vue de
  // biais). Suspendu, le cadre est petit pour un corps tendu : genoux pliés,
  // pieds derrière, comme on le fait souvent aux tractions.
  'Suspension à la barre': {
    dur: 4, hold: 0.4, bar: true,
    frames: [
      { at: [62.5, 53.85], torso: -94, neck: -73, armN: { to: [62, 9], bend: 1 }, armF: { to: [60.3, 8.4], bend: 1 }, legN: [52, 192], legF: [56, 195] },
      { at: [62.5, 53.85], torso: -94.5, neck: -74, armN: { to: [62, 9], bend: 1 }, armF: { to: [60.3, 8.4], bend: 1 }, legN: [53, 193], legF: [57, 196] },
    ],
  },
  Tractions: {
    // en haut, le menton passe au-dessus de la barre, les coudes descendent devant
    dur: 3, hold: 0.2, bar: true,
    explain: [{ from: 0, to: 1, joint: 'head' }],
    frames: [
      { at: [62.5, 53.85], torso: -94, neck: -73, armN: { to: [62, 9], bend: 1 }, armF: { to: [60.3, 8.4], bend: 1 }, legN: [52, 192], legF: [56, 195] },
      { at: [58.8, 32.7], torso: -100, neck: -100, armN: { to: [62, 9], bend: 1 }, armF: { to: [60.3, 8.4], bend: 1 }, legN: [58, 190], legF: [62, 193] },
    ],
  },
  'Relevés de genoux suspendu': {
    // les genoux montent jusqu'aux hanches, pieds rentrés, le bassin s'enroule
    dur: 3.5, hold: 0.2, bar: true,
    explain: [{ from: 0, to: 1, joint: 'kneeN' }],
    frames: [
      { at: [62.5, 53.85], torso: -94, neck: -73, armN: { to: [62, 9], bend: 1 }, armF: { to: [60.3, 8.4], bend: 1 }, legN: [52, 192], legF: [56, 195] },
      { at: [65, 53], torso: -100, neck: -80, armN: { to: [62, 9], bend: 1 }, armF: { to: [60.3, 8.4], bend: 1 }, legN: [-12, 128], legF: [-8, 132] },
    ],
  },
  'Tractions australiennes': {
    // version débutant (sa première étape) : sous une barre basse, pieds à plat et
    // genoux pliés ; le corps reste gainé et pivote autour des genoux jusqu'à ce
    // que la poitrine touche la barre, les coudes partent vers le sol
    face: -1,
    dur: 3, hold: 0.2, bar: true,
    frames: [
      { anchor: 'footN', at: [30, 70], torso: -12, neck: -18, armN: { to: [54.9, 30.1], bend: -1 }, armF: { to: [53.7, 29.7], bend: -1 }, legN: [168, 100], legF: [170, 102] },
      { anchor: 'footN', at: [30, 70], torso: -40, neck: -50, armN: { to: [54.9, 30.1], bend: -1 }, armF: { to: [53.7, 29.7], bend: -1 }, legN: [140, 100], legF: [142, 102] },
    ],
  },
};

// Séance du jour (sport.js, décembre 2026) : les exercices sans pose à eux
// prennent celle du geste le plus proche (même position, même muscle).
for (const [name, like] of [
  ['Pompes déclinées', 'Pompes'],
  ['Face pull assis à l’élastique', 'Tirage assis à l’élastique'],
  ['Développé épaules à l’élastique', 'Élévations latérales à l’élastique'],
  ['Y penché à l’élastique', 'Rowing penché à l’élastique'],
  ['Hollow hold', 'Hollow hold genoux pliés'],
  ['Étirement de la nuque', 'Chin tucks'],
]) POSES[name] ??= POSES[like];
