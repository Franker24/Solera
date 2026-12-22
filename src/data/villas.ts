export interface VillaSpec {
  label: string;
  value: string;
}

export interface VillaCategory {
  id: string;
  name: string;
  description: string;
  specs: VillaSpec[];
  images: string[];
}

export const VILLA_CATEGORIES: VillaCategory[] = [
  {
    id: 'ocean-villas',
    name: 'Ocean Villas',
    description:
      'Sobre el agua, con suelo de vidrio en la sala y escalera directa a la laguna.',
    specs: [
      { label: 'Capacity', value: '2–3 guests' },
      { label: 'Size', value: 'Por confirmar' },
      { label: 'Includes', value: 'Terraza, piscina de inmersión, desayuno flotante' },
    ],
    images: [
      '1514282401047-d79a71a590e8',
      '1540541338287-41700207dee6',
      '1559827260-dc66d52bef19',
    ],
  },
  {
    id: 'beach-villas',
    name: 'Beach Villas',
    description:
      'Frente a la arena, con jardín cerrado y ducha exterior entre palmeras.',
    specs: [
      { label: 'Capacity', value: '2–4 guests' },
      { label: 'Size', value: 'Por confirmar' },
      { label: 'Includes', value: 'Jardín privado, acceso a playa, bicicletas' },
    ],
    images: [
      '1573843981267-be1999ff37cd',
      '1506929562872-bb421503ef21',
      '1519046904884-53103b34b206',
    ],
  },
  {
    id: 'grand-residences',
    name: 'Grand Residences',
    description:
      'La opción más amplia: varios dormitorios, piscina propia y mayordomo.',
    specs: [
      { label: 'Capacity', value: '6–8 guests' },
      { label: 'Size', value: 'Por confirmar' },
      { label: 'Includes', value: 'Piscina, cocina privada, embarcación' },
    ],
    images: [
      '1520250497591-112f2f40a3f4',
      '1540541338287-41700207dee6',
      '1507525428034-b723cf961d3e',
    ],
  },
];
