export interface IslandZone {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  imageId: string;
  svgX: number;
  svgY: number;
  /** 3D hotspot anchor on the island scene */
  position3D: [number, number, number];
  /** Ideal camera position when focusing on this zone */
  cameraPosition: [number, number, number];
  /** OrbitControls target when focusing on this zone */
  cameraTarget: [number, number, number];
}

export const ISLAND_ZONES: IslandZone[] = [
  {
    id: 'ocean-villas',
    name: 'Ocean Villas',
    eyebrow: 'West Lagoon',
    description:
      'Villas sobre pilotes en el borde oeste de la laguna, con terraza directa al agua y acceso por pasarela.',
    imageId: '1514282401047-d79a71a590e8',
    svgX: 150,
    svgY: 162,
    position3D: [-8.6, 1.35, -3.4],
    cameraPosition: [-15.2, 5.4, -7.8],
    cameraTarget: [-8.2, 0.7, -3.2],
  },
  {
    id: 'beach-villas',
    name: 'Beach Villas',
    eyebrow: 'South Palm Shore',
    description:
      'Casas bajas entre palmeras con jardín privado y playa propia. Silencio y sombra todo el día.',
    imageId: '1573843981267-be1999ff37cd',
    svgX: 300,
    svgY: 420,
    position3D: [-3.2, 1.4, 4.9],
    cameraPosition: [-6.8, 5.6, 12.2],
    cameraTarget: [-3.0, 0.8, 4.4],
  },
  {
    id: 'grand-residences',
    name: 'Grand Residences',
    eyebrow: 'Northeast Peninsula',
    description:
      'Residencias de varios dormitorios con piscina y personal dedicado, pensadas para familias o grupos.',
    imageId: '1520250497591-112f2f40a3f4',
    svgX: 590,
    svgY: 205,
    position3D: [6.8, 1.7, -3.2],
    cameraPosition: [13.5, 6.2, -8.5],
    cameraTarget: [6.4, 0.9, -2.8],
  },
  {
    id: 'the-sanctuary',
    name: 'The Sanctuary',
    eyebrow: 'Heart of the Island',
    description:
      'Spa y espacio de bienestar en el corazón de la isla, rodeado de vegetación.',
    imageId: '1544161515-4ab6ce6db874',
    svgX: 400,
    svgY: 262,
    position3D: [0.2, 2.25, -0.3],
    cameraPosition: [3.8, 7.6, 7.4],
    cameraTarget: [0.2, 1.3, -0.3],
  },
  {
    id: 'dining-pavilion',
    name: 'Dining Pavilion',
    eyebrow: 'Southeast Cove',
    description:
      'Pabellón abierto al mar con cocina de producto local y mesas bajo cielo abierto.',
    imageId: '1414235077428-338989a2e8c0',
    svgX: 495,
    svgY: 365,
    position3D: [3.6, 1.5, 4.2],
    cameraPosition: [8.4, 5.2, 11.4],
    cameraTarget: [3.4, 0.7, 3.8],
  },
  {
    id: 'private-marina',
    name: 'Private Marina',
    eyebrow: 'East Deep Channel',
    description:
      'Embarcadero privado para salidas en lancha, snorkel y cenas en el agua.',
    imageId: '1439066615861-d1af74d74000',
    svgX: 655,
    svgY: 408,
    position3D: [9.2, 1.35, 4.5],
    cameraPosition: [15.4, 5.2, 10.6],
    cameraTarget: [8.5, 0.6, 4.2],
  },
];
