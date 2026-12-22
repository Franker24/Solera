export interface ResortExperience {
  number: string;
  title: string;
  description: string;
  fullDescription: string;
  detailLabel: string;
  imageId: string;
}

export interface RhythmMoment {
  id: string;
  label: string;
  description: string;
  imageId: string;
  tint: string;
}

export interface PhilosophyPillar {
  id: string;
  title: string;
  description: string;
  imageId: string;
}

export const RESORT_EXPERIENCES: ResortExperience[] = [
  {
    number: '01',
    title: 'Ocean Discoveries',
    description: 'Snorkel en el arrecife, inmersiones guiadas y salidas al amanecer.',
    fullDescription:
      'Snorkel en el arrecife, inmersiones guiadas y salidas al amanecer junto a biólogos marinos locales. Recorremos canales de agua cristalina, jardines de coral intactos y bancos de arena solo accesibles en lancha privada antes de que despierte la laguna.',
    detailLabel: 'Arrecife y navegación',
    imageId: '1544551763-46a013bb70d5',
  },
  {
    number: '02',
    title: 'Culinary Journeys',
    description: 'Cenas en la arena, mesas sobre el agua y producto del día.',
    fullDescription:
      'Cenas en la arena, mesas sobre el agua y producto del día seleccionado con pescadores del atolón. Cada menú se diseña a medida según la pesca fresca, las especias locales y el horario de mareas, servido en rincones privados bajo las estrellas.',
    detailLabel: 'Gastronomía del atolón',
    imageId: '1414235077428-338989a2e8c0',
  },
  {
    number: '03',
    title: 'Wellness Rituals',
    description: 'Masajes, yoga al aire libre y silencio entre palmeras.',
    fullDescription:
      'Masajes, yoga al aire libre y silencio entre palmeras con el sonido constante de la marea como único fondo. Sesiones de respiración al alba, tratamientos con aceites botánicos tibios y pausas de descanso diseñadas para recuperar el ritmo natural.',
    detailLabel: 'Bienestar y calma',
    imageId: '1544161515-4ab6ce6db874',
  },
  {
    number: '04',
    title: 'Private Adventures',
    description: 'Navegación privada, islotes desiertos y picnics a medida.',
    fullDescription:
      'Navegación privada, islotes desiertos y picnics a medida en bancos de arena rodeados de celeste infinito. Preparamos travesías al atardecer, escapadas de medio día y encuentros íntimos en lugares donde no hay nada más que mar y horizonte.',
    detailLabel: 'Travesías a medida',
    imageId: '1439066615861-d1af74d74000',
  },
];

export const RHYTHM_MOMENTS: RhythmMoment[] = [
  {
    id: 'morning',
    label: 'Morning',
    description: 'Luz fría sobre la laguna. Café en la terraza y el primer baño sin nadie.',
    imageId: '1507525428034-b723cf961d3e',
    tint: 'rgba(120, 156, 145, 0.28)',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    description: 'Sol alto, agua clara. Snorkel, siesta y almuerzo largo a la sombra.',
    imageId: '1573843981267-be1999ff37cd',
    tint: 'rgba(24, 61, 53, 0.12)',
  },
  {
    id: 'golden-hour',
    label: 'Golden Hour',
    description: 'El horizonte se vuelve cobre. La hora de la lancha y del primer vaso.',
    imageId: '1506929562872-bb421503ef21',
    tint: 'rgba(154, 131, 94, 0.38)',
  },
  {
    id: 'night',
    label: 'Night',
    description: 'Cena a la luz de las velas, estrellas sin ciudad y el sonido del arrecife.',
    imageId: '1519046904884-53103b34b206',
    tint: 'rgba(10, 30, 26, 0.70)',
  },
];

export const PHILOSOPHY_PILLARS: PhilosophyPillar[] = [
  {
    id: 'architecture',
    title: 'Arquitectura integrada',
    description:
      'Construimos bajo y con materiales locales, siguiendo la línea de la palmera y no al revés.',
    imageId: '1520250497591-112f2f40a3f4',
  },
  {
    id: 'ocean-care',
    title: 'Cuidado del mar',
    description:
      'Guiamos cada salida con la idea de dejar el arrecife como estaba.',
    imageId: '1544551763-46a013bb70d5',
  },
  {
    id: 'local-cuisine',
    title: 'Cocina local',
    description:
      'El menú parte de lo que se pesca y se cultiva cerca.',
    imageId: '1414235077428-338989a2e8c0',
  },
  {
    id: 'measured-travel',
    title: 'Viajar con medida',
    description:
      'Pocos huéspedes, estancias largas y experiencias pensadas para no abrumar el lugar.',
    imageId: '1506929562872-bb421503ef21',
  },
];
