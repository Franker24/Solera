import * as THREE from 'three';

/**
 * Deterministic organic Maldivian atoll heightmap.
 * Returns elevation Y relative to water level (water = 0).
 * Negative values form the shallow turquoise lagoon floor & outer reef slope.
 */
export function islandHeightAt(x: number, z: number): number {
  const nx = (x - 0.3) / 9.2;
  const nz = (z - 0.2) / 5.4;
  const r2 = nx * nx + nz * nz;
  const r = Math.sqrt(r2);
  const angle = Math.atan2(nz, nx);

  const coastWarp =
    0.16 * Math.sin(angle * 2.0 + 0.5) +
    0.1 * Math.cos(angle * 3.0 - 0.8) +
    0.06 * Math.sin(angle * 5.0 + 1.4);

  const effectiveR = r / (1 + coastWarp);
  const lagoonRadius = Math.sqrt((x / 18.5) ** 2 + (z / 12.8) ** 2);

  if (effectiveR < 1.0) {
    const t = 1 - effectiveR;
    const dome = Math.pow(t, 0.72) * 1.65;
    const microRelief =
      0.08 * Math.sin(x * 0.55 + 0.4) * Math.cos(z * 0.65 - 0.2);
    return dome + microRelief * t - 0.08;
  }

  if (lagoonRadius < 1.0) {
    const shoreDist = effectiveR - 1.0;
    const shallowDip = -0.18 - Math.min(0.65, shoreDist * 0.72);
    return shallowDip;
  }

  const reefDrop = Math.min(3.4, (lagoonRadius - 1.0) * 4.5);
  return -0.83 - reefDrop;
}

/**
 * Generates the sculpted island terrain + lagoon seabed BufferGeometry
 * with realistic vertex colors blending deep reef, turquoise lagoon bed,
 * wet shoreline sand, sunlit coral beach, and lush island flora.
 */
export function createIslandTerrainGeometry(): THREE.BufferGeometry {
  const size = 48;
  const segments = 144;
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const deepReef = new THREE.Color('#195863');
  const lagoonBed = new THREE.Color('#7fc8c5');
  const wetSand = new THREE.Color('#dfd0b6');
  const drySand = new THREE.Color('#f4ede0');
  const coastalGrass = new THREE.Color('#3e7757');
  const innerPalm = new THREE.Color('#234f38');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = islandHeightAt(x, z);
    pos.setY(i, y);

    const organicNoise =
      Math.sin(x * 2.1 + z * 1.4) * 0.03 + Math.cos(x * 4.3 - z * 3.1) * 0.02;

    if (y < -0.75) {
      const t = THREE.MathUtils.clamp((y + 3.5) / 2.75, 0, 1);
      tmpColor.copy(deepReef).lerp(lagoonBed, t);
    } else if (y < -0.05) {
      const t = THREE.MathUtils.clamp((y + 0.75) / 0.7, 0, 1);
      tmpColor.copy(lagoonBed).lerp(wetSand, t);
    } else if (y < 0.34) {
      const t = THREE.MathUtils.clamp((y + 0.05) / 0.39, 0, 1);
      tmpColor.copy(wetSand).lerp(drySand, t);
    } else if (y < 0.78) {
      const t = THREE.MathUtils.clamp((y - 0.34) / 0.44 + organicNoise, 0, 1);
      tmpColor.copy(drySand).lerp(coastalGrass, t);
    } else {
      const t = THREE.MathUtils.clamp((y - 0.78) / 0.85 + organicNoise, 0, 1);
      tmpColor.copy(coastalGrass).lerp(innerPalm, t);
    }

    tmpColor.offsetHSL(0, 0, organicNoise * 0.35);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organic weathered teak plank CanvasTexture (SRGBColorSpace).
 */
export function createTimberTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#c0a37d';
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 32;
    for (let y = 0; y < 512; y += plankH) {
      const idx = y / plankH;
      const base = 172 + ((idx * 17) % 28);
      ctx.fillStyle = `rgb(${base + 8}, ${base - 14}, ${base - 44})`;
      ctx.fillRect(0, y, 512, plankH - 3);

      // Subtle wood grain fibers
      ctx.fillStyle = 'rgba(92, 66, 38, 0.14)';
      for (let g = 0; g < 6; g++) {
        const gy = y + 3 + ((idx * 5 + g * 9) % (plankH - 7));
        ctx.fillRect(0, gy, 512, 1.5);
      }

      // Plank bevel seam
      ctx.fillStyle = 'rgba(48, 34, 20, 0.38)';
      ctx.fillRect(0, y + plankH - 3, 512, 3);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * Generates a realistic Maldivian woven palm-thatch roof texture (SRGBColorSpace).
 */
export function createThatchTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#b99f76';
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(130,104,68,0.28)' : 'rgba(218,198,162,0.2)';
      ctx.fillRect(0, y, 256, 12);
      ctx.fillStyle = 'rgba(84,64,40,0.3)';
      ctx.fillRect(0, y + 12, 256, 2);
    }

    for (let x = 0; x < 256; x += 3) {
      const shade = 148 + ((x * 23) % 52);
      ctx.fillStyle = `rgba(${shade}, ${shade - 22}, ${shade - 52}, 0.45)`;
      ctx.fillRect(x, 0, 1.5, 256);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * Generates a subtle sand & ground micro-detail bump map (linear NoColorSpace).
 */
export function createSandBumpTexture(anisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic wave ripples + coral grain
    for (let y = 0; y < 256; y++) {
      const ripple = Math.floor(128 + Math.sin(y * 0.25) * 18);
      ctx.fillStyle = `rgb(${ripple},${ripple},${ripple})`;
      ctx.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 1800; i++) {
      const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const ry = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = Math.abs(rx) * 256;
      const py = Math.abs(ry) * 256;
      const v = i % 2 === 0 ? 158 : 102;
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(14, 14);
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * Creates a natural curved arched coconut palm frond geometry with tapered tip.
 */
export function createPalmFrondGeometry(): THREE.BufferGeometry {
  const segments = 7;
  const length = 1.25;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = t * length;
    const archY = Math.sin(t * Math.PI * 0.72) * 0.26 - t * t * 0.56;
    const halfWidth = Math.sin(Math.pow(t, 0.7) * Math.PI) * 0.22 * (1 - t * 0.25);

    // Left blade edge, center midrib (slightly raised), right blade edge
    positions.push(-halfWidth, archY - 0.035, z);
    positions.push(0, archY + 0.02, z);
    positions.push(halfWidth, archY - 0.035, z);

    uvs.push(0, t, 0.5, t, 1, t);

    if (i < segments) {
      const row = i * 3;
      const next = (i + 1) * 3;
      indices.push(row, next, row + 1);
      indices.push(row + 1, next, next + 1);
      indices.push(row + 1, next + 1, row + 2);
      indices.push(row + 2, next + 1, next + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sleek sculpted pointed-bow luxury tender / yacht hull using ExtrudeGeometry.
 */
export function createYachtHullGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.62, -0.17);
  shape.lineTo(0.25, -0.2);
  shape.quadraticCurveTo(0.62, -0.15, 0.76, 0);
  shape.quadraticCurveTo(0.62, 0.15, 0.25, 0.2);
  shape.lineTo(-0.62, 0.17);
  shape.quadraticCurveTo(-0.68, 0, -0.62, -0.17);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 12,
  });

  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -0.06, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a scalloped resort linen beach parasol canopy using LatheGeometry.
 */
export function createParasolCanopyGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.08, 0.12),
    new THREE.Vector2(0.22, 0.06),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.33, -0.03),
  ];
  const geo = new THREE.LatheGeometry(pts, 10);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a delicate arched gull silhouette for soaring lagoon seabirds.
 */
export function createSeabirdGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    // Left wing inner
    0, 0, 0.06,
    -0.22, 0.07, -0.02,
    0, 0, -0.06,
    // Left wing outer tip
    -0.22, 0.07, -0.02,
    -0.44, -0.02, -0.1,
    -0.14, 0.02, -0.08,
    // Right wing inner
    0, 0, 0.06,
    0, 0, -0.06,
    0.22, 0.07, -0.02,
    // Right wing outer tip
    0.22, 0.07, -0.02,
    0.14, 0.02, -0.08,
    0.44, -0.02, -0.1,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

