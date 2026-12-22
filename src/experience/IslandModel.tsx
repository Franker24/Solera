import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  createIslandTerrainGeometry,
  createPalmFrondGeometry,
  createParasolCanopyGeometry,
  createSandBumpTexture,
  createSeabirdGeometry,
  createThatchTexture,
  createTimberTexture,
  createYachtHullGeometry,
  islandHeightAt,
} from './islandGeometry';
import type { IslandZone } from '@/src/data/islandZones';

interface IslandModelProps {
  activeZone: IslandZone;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  customGlbUrl?: string | null;
  onGlbError?: (message: string) => void;
  onGlbLoadingChange?: (loading: boolean) => void;
}

const OVERWATER_VILLA_COORDS: Array<{ x: number; z: number; rot: number }> = [
  { x: -10.8, z: -4.2, rot: 0.45 },
  { x: -9.5, z: -2.2, rot: 0.25 },
  { x: -11.4, z: -1.2, rot: -0.15 },
  { x: -8.6, z: -4.8, rot: 0.65 },
  { x: -7.6, z: -2.9, rot: 0.35 },
];

const BEACH_VILLA_COORDS: Array<{ x: number; z: number; rot: number }> = [
  { x: -5.2, z: 4.5, rot: -0.35 },
  { x: -3.0, z: 5.0, rot: -0.12 },
  { x: -0.7, z: 5.1, rot: 0.12 },
];

const FRONDS_PER_PALM = 8;

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => m.dispose());
    } else if (mat) {
      mat.dispose();
    }
  });
}

function CustomGlbIsland({
  url,
  isSoftwareGl,
  onError,
  onLoadingChange,
}: {
  url: string;
  isSoftwareGl: boolean;
  onError?: (msg: string) => void;
  onLoadingChange?: (loading: boolean) => void;
}) {
  const [modelGroup, setModelGroup] = useState<THREE.Group | null>(null);
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const onErrorRef = useRef(onError);
  const onLoadingChangeRef = useRef(onLoadingChange);

  onErrorRef.current = onError;
  onLoadingChangeRef.current = onLoadingChange;

  useEffect(() => {
    let cancelled = false;
    onLoadingChangeRef.current?.(true);

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      'https://www.gstatic.com/draco/versioned/decoders/1.5.6/',
    );
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      url,
      (gltf) => {
        if (cancelled) {
          disposeObjectTree(gltf.scene);
          return;
        }
        const root = gltf.scene;
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = !isSoftwareGl;
            mesh.receiveShadow = true;
          }
        });

        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxHorizontal = Math.max(size.x, size.z, 0.001);
        const scale = 22 / maxHorizontal;

        root.scale.setScalar(scale);
        root.position.set(
          -center.x * scale,
          -box.min.y * scale - 0.38,
          -center.z * scale,
        );
        root.updateMatrixWorld(true);

        if (activeGroupRef.current && activeGroupRef.current !== root) {
          disposeObjectTree(activeGroupRef.current);
        }
        activeGroupRef.current = root;
        setModelGroup(root);
        onLoadingChangeRef.current?.(false);
      },
      undefined,
      () => {
        if (!cancelled) {
          onLoadingChangeRef.current?.(false);
          onErrorRef.current?.('No se pudo cargar el archivo GLB seleccionado.');
        }
      },
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
      if (activeGroupRef.current) {
        disposeObjectTree(activeGroupRef.current);
        activeGroupRef.current = null;
      }
      onLoadingChangeRef.current?.(false);
    };
  }, [url, isSoftwareGl]);

  if (!modelGroup) return null;
  return <primitive object={modelGroup} />;
}

export function IslandModel({
  activeZone,
  reducedMotion,
  isSoftwareGl,
  customGlbUrl,
  onGlbError,
  onGlbLoadingChange,
}: IslandModelProps) {
  const { gl } = useThree();
  const boat1Ref = useRef<THREE.Group>(null);
  const boat2Ref = useRef<THREE.Group>(null);
  const highlightRef = useRef<THREE.Mesh>(null);
  const palmCanopyGroupRef = useRef<THREE.Group>(null);
  const birdGroupRef = useRef<THREE.Group>(null);
  const cloudGroupRef = useRef<THREE.Group>(null);
  const waterUniformsRef = useRef<{ uTime: { value: number } }>({
    uTime: { value: 0 },
  });

  const terrainGeo = useMemo(() => createIslandTerrainGeometry(), []);
  const frondGeo = useMemo(() => createPalmFrondGeometry(), []);
  const yachtHullGeo = useMemo(() => createYachtHullGeometry(), []);
  const parasolGeo = useMemo(() => createParasolCanopyGeometry(), []);
  const seabirdGeo = useMemo(() => createSeabirdGeometry(), []);

  const maxAniso = useMemo(
    () => Math.min(8, gl.capabilities.getMaxAnisotropy()),
    [gl],
  );
  const timberTexture = useMemo(() => createTimberTexture(maxAniso), [maxAniso]);
  const thatchTexture = useMemo(() => createThatchTexture(maxAniso), [maxAniso]);
  const sandBumpTexture = useMemo(() => createSandBumpTexture(maxAniso), [maxAniso]);

  // Shared PBR architectural materials
  const materials = useMemo(() => {
    return {
      timber: new THREE.MeshStandardMaterial({
        color: '#c4aa82',
        map: timberTexture,
        roughness: 0.72,
        metalness: 0.03,
      }),
      darkTimber: new THREE.MeshStandardMaterial({
        color: '#533c26',
        roughness: 0.84,
        metalness: 0.04,
      }),
      plaster: new THREE.MeshStandardMaterial({
        color: '#f6f3ec',
        roughness: 0.86,
        metalness: 0.01,
      }),
      thatch: new THREE.MeshStandardMaterial({
        color: '#cbb591',
        map: thatchTexture,
        roughness: 0.94,
        metalness: 0.0,
      }),
      ridgeCap: new THREE.MeshStandardMaterial({
        color: '#7c6240',
        roughness: 0.82,
        metalness: 0.05,
      }),
      stone: new THREE.MeshStandardMaterial({
        color: '#dcd2c0',
        roughness: 0.88,
        metalness: 0.03,
      }),
      cushion: new THREE.MeshStandardMaterial({
        color: '#f1ede3',
        roughness: 0.92,
        metalness: 0.0,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#9ecbc3',
        roughness: 0.08,
        metalness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.68,
        transparent: true,
        opacity: isSoftwareGl ? 0.56 : 0.9,
        ior: 1.5,
        clearcoat: 1,
      }),
      glassRail: new THREE.MeshPhysicalMaterial({
        color: '#cbe7e2',
        roughness: 0.08,
        metalness: 0.06,
        transparent: true,
        opacity: 0.44,
        side: THREE.DoubleSide,
      }),
      poolWater: new THREE.MeshPhysicalMaterial({
        color: '#5ccad0',
        roughness: 0.08,
        metalness: 0.04,
        clearcoat: 0.95,
      }),
      lantern: new THREE.MeshStandardMaterial({
        color: '#ffe3b0',
        emissive: '#e3a552',
        emissiveIntensity: 1.25,
        roughness: 0.42,
      }),
      yachtHull: new THREE.MeshStandardMaterial({
        color: '#f7f4ee',
        roughness: 0.22,
        metalness: 0.16,
      }),
      yachtStripe: new THREE.MeshStandardMaterial({
        color: '#183D35',
        roughness: 0.35,
        metalness: 0.2,
      }),
      bronzeTrim: new THREE.MeshStandardMaterial({
        color: '#9A835E',
        roughness: 0.28,
        metalness: 0.85,
      }),
      coconut: new THREE.MeshStandardMaterial({
        color: '#634828',
        roughness: 0.9,
        metalness: 0.0,
      }),
      terrain: new THREE.MeshStandardMaterial({
        vertexColors: true,
        bumpMap: sandBumpTexture,
        bumpScale: 0.045,
        roughness: 0.91,
        metalness: 0.01,
      }),
      palmFrond: new THREE.MeshStandardMaterial({
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
      shrub: new THREE.MeshStandardMaterial({
        roughness: 0.88,
        metalness: 0.01,
      }),
      coralPatch: new THREE.MeshStandardMaterial({
        roughness: 0.94,
        metalness: 0.0,
      }),
      parasolLinen: new THREE.MeshStandardMaterial({
        color: '#f7f3ea',
        roughness: 0.85,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
      fireEmber: new THREE.MeshStandardMaterial({
        color: '#ffb668',
        emissive: '#e87a2e',
        emissiveIntensity: 1.9,
        roughness: 0.4,
      }),
      seabird: new THREE.MeshStandardMaterial({
        color: '#f8f6f2',
        roughness: 0.7,
        side: THREE.DoubleSide,
      }),
      cloud: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 1,
        metalness: 0,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
      pathStone: new THREE.MeshStandardMaterial({
        color: '#ebe4d6',
        roughness: 0.88,
        metalness: 0.01,
      }),
    };
  }, [timberTexture, thatchTexture, sandBumpTexture, isSoftwareGl]);

  // Custom animated ocean & crystal verde-agua lagoon surface shader
  const waterMaterial = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: '#58b8bd',
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 0.94,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.84,
      side: THREE.FrontSide,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = waterUniformsRef.current.uTime;

      shader.vertexShader = `
        uniform float uTime;
        varying vec3 vWorldPos;
        ${shader.vertexShader}
      `.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 wPos = modelMatrix * vec4(transformed, 1.0);
        float waveA = sin(wPos.x * 0.44 + uTime * 1.1) * cos(wPos.z * 0.36 + uTime * 0.82);
        float waveB = sin((wPos.x + wPos.z) * 0.78 - uTime * 1.45);
        float waveC = cos((wPos.x - wPos.z * 0.8) * 1.35 + uTime * 1.85);
        transformed.y += (waveA * 0.042 + waveB * 0.02 + waveC * 0.008);
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `,
      );

      shader.fragmentShader = `
        uniform float uTime;
        varying vec3 vWorldPos;
        ${shader.fragmentShader}
      `.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        float lx = (vWorldPos.x - 0.3) / 17.5;
        float lz = (vWorldPos.z - 0.2) / 12.2;
        float lagoonDist = length(vec2(lx, lz));
        float ix = (vWorldPos.x - 0.3) / 9.2;
        float iz = (vWorldPos.z - 0.2) / 5.4;
        float shoreDist = length(vec2(ix, iz));

        // Crystal verde-agua turquoise palette harmonized with island & ivory theme
        vec3 shallowTurquoise = vec3(0.46, 0.85, 0.82);
        vec3 midLagoon = vec3(0.24, 0.65, 0.68);
        vec3 deepOcean = vec3(0.11, 0.39, 0.46);

        float lagoonMask = smoothstep(0.42, 1.06, lagoonDist);
        vec3 waterCol = mix(shallowTurquoise, midLagoon, smoothstep(0.50, 0.88, shoreDist));
        waterCol = mix(waterCol, deepOcean, lagoonMask);

        // Subtle animated shoreline foam wash around the sandy beach edge
        float shoreWave = sin(vWorldPos.x * 1.4 + vWorldPos.z * 1.2 - uTime * 1.65) * 0.025;
        float shoreFoam = exp(-pow((shoreDist - (0.98 + shoreWave)) * 16.0, 2.0));
        waterCol = mix(waterCol, vec3(0.94, 0.97, 0.96), shoreFoam * 0.62);

        // Subtle sunlit outer reef break foam ring
        float reefRing = exp(-pow((lagoonDist - 0.98) * 14.0, 2.0));
        float shimmer = 0.5 + 0.5 * sin(vWorldPos.x * 1.6 + vWorldPos.z * 1.15 - uTime * 1.5);
        waterCol += vec3(0.26, 0.33, 0.32) * reefRing * (0.42 + 0.32 * shimmer);

        // Soft caustic specular sparkle inside shallow lagoon
        float glint = pow(max(0.0, sin(vWorldPos.x * 3.1 + uTime * 1.3) * cos(vWorldPos.z * 2.9 - uTime * 1.1)), 6.0);
        waterCol += vec3(0.14, 0.18, 0.17) * glint * (1.0 - lagoonMask);

        diffuseColor.rgb = waterCol;
        diffuseColor.a = mix(0.68, 0.92, lagoonMask);
        `,
      );
    };

    return mat;
  }, []);

  // Instanced palm trunks, arched frond blades, coconuts, and coastal coral boulders
  const palmInstances = useMemo(() => {
    const trunkList: Array<{
      pos: THREE.Vector3;
      rot: THREE.Euler;
      scale: number;
      seed: number;
    }> = [];
    const rockList: Array<{
      pos: THREE.Vector3;
      rot: THREE.Euler;
      scale: number;
      color: THREE.Color;
    }> = [];

    const exclusions: Array<[number, number, number]> = [
      [0.2, -0.3, 2.45], // The Sanctuary
      [-3.2, 4.9, 2.05], // Beach Villas
      [6.8, -3.2, 2.75], // Grand Residences
      [3.6, 4.2, 2.3], // Dining Pavilion
    ];

    for (let i = 0; i < 260 && trunkList.length < 58; i++) {
      const rx = (deterministicRand(i * 3 + 1) - 0.5) * 18.0;
      const rz = (deterministicRand(i * 3 + 2) - 0.5) * 10.6;
      const h = islandHeightAt(rx, rz);

      if (h < 0.36 || h > 1.56) continue;

      const tooClose = exclusions.some(
        ([ex, ez, rad]) => Math.hypot(rx - ex, rz - ez) < rad,
      );
      if (tooClose) continue;

      const scale = 0.86 + deterministicRand(i * 3 + 3) * 0.38;
      const leanX = (deterministicRand(i * 5 + 7) - 0.5) * 0.24;
      const leanZ = (deterministicRand(i * 5 + 8) - 0.5) * 0.24;
      const yaw = deterministicRand(i * 5 + 9) * Math.PI * 2;

      trunkList.push({
        pos: new THREE.Vector3(rx, h - 0.05, rz),
        rot: new THREE.Euler(leanX, yaw, leanZ),
        scale,
        seed: i,
      });
    }

    for (let i = 0; i < 150 && rockList.length < 34; i++) {
      const rx = (deterministicRand(i * 7 + 41) - 0.5) * 24.0;
      const rz = (deterministicRand(i * 7 + 42) - 0.5) * 14.0;
      const h = islandHeightAt(rx, rz);
      if (h < -0.15 || h > 0.44) continue;

      const scale = 0.2 + deterministicRand(i * 7 + 43) * 0.35;
      const shade = 0.72 + deterministicRand(i * 7 + 44) * 0.24;
      rockList.push({
        pos: new THREE.Vector3(rx, h - 0.04, rz),
        rot: new THREE.Euler(
          deterministicRand(i + 1) * 1.2,
          deterministicRand(i + 2) * 3.1,
          deterministicRand(i + 3) * 1.2,
        ),
        scale,
        color: new THREE.Color(shade * 0.85, shade * 0.81, shade * 0.75),
      });
    }

    const shrubList: Array<{
      pos: THREE.Vector3;
      rot: THREE.Euler;
      scale: THREE.Vector3;
      color: THREE.Color;
    }> = [];
    const coralList: Array<{
      pos: THREE.Vector3;
      rot: THREE.Euler;
      scale: THREE.Vector3;
      color: THREE.Color;
    }> = [];

    for (let i = 0; i < 320 && shrubList.length < 96; i++) {
      const rx = (deterministicRand(i * 11 + 73) - 0.5) * 18.2;
      const rz = (deterministicRand(i * 11 + 74) - 0.5) * 10.6;
      const h = islandHeightAt(rx, rz);
      if (h < 0.34 || h > 1.48) continue;

      const tooClose = exclusions.some(
        ([ex, ez, rad]) => Math.hypot(rx - ex, rz - ez) < rad * 0.85,
      );
      if (tooClose) continue;

      const sBase = 0.16 + deterministicRand(i * 11 + 75) * 0.24;
      const hue = 0.32 + (deterministicRand(i * 11 + 76) - 0.5) * 0.08;
      const sat = 0.36 + deterministicRand(i * 11 + 77) * 0.18;
      const light = 0.24 + deterministicRand(i * 11 + 78) * 0.14;
      const c = new THREE.Color().setHSL(hue, sat, light);

      shrubList.push({
        pos: new THREE.Vector3(rx, h + sBase * 0.18, rz),
        rot: new THREE.Euler(0, deterministicRand(i * 13 + 79) * Math.PI * 2, 0),
        scale: new THREE.Vector3(
          sBase * (1.05 + deterministicRand(i + 20) * 0.5),
          sBase * (0.55 + deterministicRand(i + 21) * 0.3),
          sBase * (0.95 + deterministicRand(i + 22) * 0.5),
        ),
        color: c,
      });
    }

    const coralPalette = ['#d8b996', '#72aea6', '#c9937e', '#99c4b8', '#b9a88e'];
    for (let i = 0; i < 220 && coralList.length < 48; i++) {
      const rx = (deterministicRand(i * 17 + 101) - 0.5) * 28.0;
      const rz = (deterministicRand(i * 17 + 102) - 0.5) * 18.0;
      const h = islandHeightAt(rx, rz);
      if (h > -0.22 || h < -0.95) continue;

      const sx = 0.28 + deterministicRand(i * 17 + 103) * 0.52;
      const sy = 0.09 + deterministicRand(i * 17 + 104) * 0.14;
      const sz = 0.24 + deterministicRand(i * 17 + 105) * 0.45;
      coralList.push({
        pos: new THREE.Vector3(rx, h + sy * 0.2, rz),
        rot: new THREE.Euler(0, deterministicRand(i * 19 + 106) * Math.PI * 2, 0),
        scale: new THREE.Vector3(sx, sy, sz),
        color: new THREE.Color(coralPalette[i % coralPalette.length]),
      });
    }

    return { trunkList, rockList, shrubList, coralList };
  }, []);

  const trunkMeshRef = useRef<THREE.InstancedMesh>(null);
  const frondMeshRef = useRef<THREE.InstancedMesh>(null);
  const coconutMeshRef = useRef<THREE.InstancedMesh>(null);
  const rockMeshRef = useRef<THREE.InstancedMesh>(null);
  const shrubMeshRef = useRef<THREE.InstancedMesh>(null);
  const coralMeshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const frondGreen = new THREE.Color();
    const topPos = new THREE.Vector3();

    if (
      trunkMeshRef.current &&
      frondMeshRef.current &&
      coconutMeshRef.current
    ) {
      let frondIdx = 0;
      let coconutIdx = 0;

      palmInstances.trunkList.forEach((item, idx) => {
        const trunkH = 1.65 * item.scale;
        dummy.position.set(item.pos.x, item.pos.y + trunkH * 0.49, item.pos.z);
        dummy.rotation.copy(item.rot);
        dummy.scale.set(item.scale, item.scale, item.scale);
        dummy.updateMatrix();
        trunkMeshRef.current!.setMatrixAt(idx, dummy.matrix);

        // Compute top of leaning trunk
        topPos
          .set(0, trunkH * 0.96, 0)
          .applyEuler(item.rot)
          .add(item.pos);

        // 8 gracefully arched palm fronds per coconut palm
        for (let f = 0; f < FRONDS_PER_PALM; f++) {
          const baseYaw =
            item.rot.y +
            (f / FRONDS_PER_PALM) * Math.PI * 2 +
            (deterministicRand(item.seed * 13 + f) - 0.5) * 0.25;
          const isUpperTier = f % 2 === 0;
          const pitch = isUpperTier
            ? -0.28 + deterministicRand(item.seed * 17 + f) * 0.16
            : 0.08 + deterministicRand(item.seed * 19 + f) * 0.22;
          const fScale =
            item.scale * (isUpperTier ? 0.82 : 1.02) * (0.9 + deterministicRand(item.seed + f * 3) * 0.22);

          dummy.position.copy(topPos);
          dummy.position.y += isUpperTier ? 0.07 * item.scale : 0.0;
          dummy.rotation.order = 'YXZ';
          dummy.rotation.set(pitch, baseYaw, (deterministicRand(item.seed + f * 7) - 0.5) * 0.12);
          dummy.scale.set(fScale, fScale, fScale);
          dummy.updateMatrix();
          frondMeshRef.current!.setMatrixAt(frondIdx, dummy.matrix);

          const hueShift = (deterministicRand(item.seed * 23 + f) - 0.5) * 0.04;
          const lum = isUpperTier ? 1.12 : 0.86;
          frondGreen.setRGB(
            THREE.MathUtils.clamp((0.2 + hueShift) * lum, 0.1, 0.45),
            THREE.MathUtils.clamp((0.46 + hueShift * 0.5) * lum, 0.28, 0.68),
            THREE.MathUtils.clamp((0.27 - hueShift * 0.5) * lum, 0.16, 0.45),
          );
          frondMeshRef.current!.setColorAt(frondIdx, frondGreen);
          frondIdx++;
        }

        // Cluster of 3 coconuts tucked beneath the fronds
        for (let c = 0; c < 3; c++) {
          const ca = item.rot.y + (c / 3) * Math.PI * 2;
          dummy.position.set(
            topPos.x + Math.cos(ca) * 0.09 * item.scale,
            topPos.y - 0.07 * item.scale,
            topPos.z + Math.sin(ca) * 0.09 * item.scale,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(item.scale * 0.85);
          dummy.updateMatrix();
          coconutMeshRef.current!.setMatrixAt(coconutIdx, dummy.matrix);
          coconutIdx++;
        }
      });

      trunkMeshRef.current.instanceMatrix.needsUpdate = true;
      frondMeshRef.current.instanceMatrix.needsUpdate = true;
      coconutMeshRef.current.instanceMatrix.needsUpdate = true;
      if (frondMeshRef.current.instanceColor) {
        frondMeshRef.current.instanceColor.needsUpdate = true;
      }
      trunkMeshRef.current.computeBoundingSphere();
      frondMeshRef.current.computeBoundingSphere();
      coconutMeshRef.current.computeBoundingSphere();
    }

    if (rockMeshRef.current) {
      palmInstances.rockList.forEach((rock, idx) => {
        dummy.position.copy(rock.pos);
        dummy.rotation.copy(rock.rot);
        dummy.scale.set(rock.scale * 1.25, rock.scale * 0.68, rock.scale);
        dummy.updateMatrix();
        rockMeshRef.current!.setMatrixAt(idx, dummy.matrix);
        rockMeshRef.current!.setColorAt(idx, rock.color);
      });
      rockMeshRef.current.instanceMatrix.needsUpdate = true;
      if (rockMeshRef.current.instanceColor) {
        rockMeshRef.current.instanceColor.needsUpdate = true;
      }
      rockMeshRef.current.computeBoundingSphere();
    }
    if (shrubMeshRef.current) {
      palmInstances.shrubList.forEach((shrub, idx) => {
        dummy.position.copy(shrub.pos);
        dummy.rotation.copy(shrub.rot);
        dummy.scale.copy(shrub.scale);
        dummy.updateMatrix();
        shrubMeshRef.current!.setMatrixAt(idx, dummy.matrix);
        shrubMeshRef.current!.setColorAt(idx, shrub.color);
      });
      shrubMeshRef.current.instanceMatrix.needsUpdate = true;
      if (shrubMeshRef.current.instanceColor) {
        shrubMeshRef.current.instanceColor.needsUpdate = true;
      }
      shrubMeshRef.current.computeBoundingSphere();
    }

    if (coralMeshRef.current) {
      palmInstances.coralList.forEach((coral, idx) => {
        dummy.position.copy(coral.pos);
        dummy.rotation.copy(coral.rot);
        dummy.scale.copy(coral.scale);
        dummy.updateMatrix();
        coralMeshRef.current!.setMatrixAt(idx, dummy.matrix);
        coralMeshRef.current!.setColorAt(idx, coral.color);
      });
      coralMeshRef.current.instanceMatrix.needsUpdate = true;
      if (coralMeshRef.current.instanceColor) {
        coralMeshRef.current.instanceColor.needsUpdate = true;
      }
      coralMeshRef.current.computeBoundingSphere();
    }
  }, [palmInstances]);

  // Cleanup all procedural geometries, textures, and materials on unmount
  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      frondGeo.dispose();
      yachtHullGeo.dispose();
      parasolGeo.dispose();
      seabirdGeo.dispose();
      timberTexture.dispose();
      thatchTexture.dispose();
      sandBumpTexture.dispose();
      waterMaterial.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [
    terrainGeo,
    frondGeo,
    yachtHullGeo,
    parasolGeo,
    seabirdGeo,
    timberTexture,
    thatchTexture,
    sandBumpTexture,
    waterMaterial,
    materials,
  ]);

  // Gentle water ripples, soft palm breeze, yacht bobbing, soaring birds, drifting clouds, and ring pulse
  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    waterUniformsRef.current.uTime.value = t;

    if (palmCanopyGroupRef.current) {
      palmCanopyGroupRef.current.rotation.z = Math.sin(t * 0.65) * 0.008;
      palmCanopyGroupRef.current.rotation.x = Math.cos(t * 0.5) * 0.006;
    }

    if (birdGroupRef.current) {
      birdGroupRef.current.children.forEach((bird, i) => {
        const speed = 0.22 + (i % 3) * 0.04;
        const phase = i * 1.15;
        const rx = 9.5 + (i % 2) * 3.8;
        const rz = 6.2 + (i % 3) * 1.6;
        const angle = t * speed + phase;
        const x = Math.cos(angle) * rx;
        const z = Math.sin(angle) * rz;
        bird.position.set(x, 4.9 + (i % 3) * 0.55 + Math.sin(t * 1.4 + phase) * 0.2, z);
        bird.rotation.y = -angle;
        bird.rotation.z = Math.sin(t * 4.5 + phase) * 0.14;
      });
    }

    if (cloudGroupRef.current) {
      cloudGroupRef.current.position.x = Math.sin(t * 0.03) * 5.5;
    }

    if (boat1Ref.current) {
      boat1Ref.current.position.y = 0.06 + Math.sin(t * 1.35) * 0.03;
      boat1Ref.current.rotation.z = Math.sin(t * 1.05) * 0.024;
      boat1Ref.current.rotation.x = Math.cos(t * 0.9) * 0.015;
    }
    if (boat2Ref.current) {
      boat2Ref.current.position.y = 0.06 + Math.sin(t * 1.25 + 1.4) * 0.028;
      boat2Ref.current.rotation.z = Math.cos(t * 0.98) * 0.024;
      boat2Ref.current.rotation.x = Math.sin(t * 0.85) * 0.015;
    }
    if (highlightRef.current) {
      const s = 1 + Math.sin(t * 2.1) * 0.055;
      highlightRef.current.scale.set(s, s, 1);
    }
  });

  const jettyCurvePoints = useMemo(
    () => [
      new THREE.Vector3(-6.4, 0.28, -1.6),
      new THREE.Vector3(-8.2, 0.3, -2.5),
      new THREE.Vector3(-9.7, 0.3, -3.1),
      new THREE.Vector3(-11.2, 0.3, -2.2),
    ],
    [],
  );

  const sanctuaryGroundY = islandHeightAt(0.2, -0.3);
  const grandResGroundY = islandHeightAt(6.8, -3.2);
  const diningGroundY = islandHeightAt(3.6, 4.2);
  const totalFronds = palmInstances.trunkList.length * FRONDS_PER_PALM;
  const totalCoconuts = palmInstances.trunkList.length * 3;

  return (
    <group>
      {/* Animated Lagoon & Deep Ocean Water Surface */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={waterMaterial}
      >
        <planeGeometry args={[104, 104, 88, 88]} />
      </mesh>

      {/* Active Zone Subtle Architectural Ground Ring */}
      <mesh
        ref={highlightRef}
        position={[activeZone.position3D[0], 0.08, activeZone.position3D[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[1.45, 1.6, 48]} />
        <meshBasicMaterial
          color="#9A835E"
          transparent
          opacity={0.78}
          side={THREE.DoubleSide}
        />
      </mesh>

      {customGlbUrl ? (
        <CustomGlbIsland
          url={customGlbUrl}
          isSoftwareGl={isSoftwareGl}
          onError={onGlbError}
          onLoadingChange={onGlbLoadingChange}
        />
      ) : (
        <group>
          {/* Sculpted Maldivian Atoll Terrain & Lagoon Seabed with sand bump grain */}
          <mesh
            geometry={terrainGeo}
            material={materials.terrain}
            receiveShadow
            castShadow={!isSoftwareGl}
          />

          {/* Instanced Coconut Palms with Arched Multi-Frond Canopies & Coconuts */}
          <group ref={palmCanopyGroupRef}>
            <instancedMesh
              ref={trunkMeshRef}
              args={[undefined, undefined, palmInstances.trunkList.length]}
              castShadow={!isSoftwareGl}
              receiveShadow
            >
              <cylinderGeometry args={[0.048, 0.095, 1.65, 8]} />
              <meshStandardMaterial color="#6e563d" roughness={0.94} />
            </instancedMesh>

            <instancedMesh
              ref={frondMeshRef}
              args={[frondGeo, materials.palmFrond, totalFronds]}
              castShadow={!isSoftwareGl}
              receiveShadow
            />

            <instancedMesh
              ref={coconutMeshRef}
              args={[undefined, materials.coconut, totalCoconuts]}
            >
              <sphereGeometry args={[0.068, 7, 7]} />
            </instancedMesh>
          </group>

          {/* Instanced Coastal Coral Boulders */}
          <instancedMesh
            ref={rockMeshRef}
            args={[undefined, undefined, palmInstances.rockList.length]}
            castShadow={!isSoftwareGl}
            receiveShadow
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial roughness={0.94} metalness={0.01} />
          </instancedMesh>

          {/* 1. OCEAN VILLAS — West Lagoon Jetty & Overwater Villas */}
          <group name="ocean-villas">
            {jettyCurvePoints.slice(0, -1).map((pt, i) => {
              const next = jettyCurvePoints[i + 1];
              const mid = pt.clone().lerp(next, 0.5);
              const len = pt.distanceTo(next);
              const angle = Math.atan2(next.x - pt.x, next.z - pt.z);
              return (
                <group key={i} position={[mid.x, 0.28, mid.z]} rotation={[0, angle, 0]}>
                  <mesh material={materials.timber} castShadow={!isSoftwareGl} receiveShadow>
                    <boxGeometry args={[0.44, 0.06, len + 0.14]} />
                  </mesh>
                  {/* Side edge trim rails */}
                  <mesh position={[-0.2, 0.06, 0]} material={materials.darkTimber}>
                    <boxGeometry args={[0.03, 0.05, len + 0.12]} />
                  </mesh>
                  <mesh position={[0.2, 0.06, 0]} material={materials.darkTimber}>
                    <boxGeometry args={[0.03, 0.05, len + 0.12]} />
                  </mesh>
                  <mesh position={[-0.17, -0.35, 0]} material={materials.darkTimber}>
                    <cylinderGeometry args={[0.04, 0.04, 0.72, 6]} />
                  </mesh>
                  <mesh position={[0.17, -0.35, 0]} material={materials.darkTimber}>
                    <cylinderGeometry args={[0.04, 0.04, 0.72, 6]} />
                  </mesh>
                </group>
              );
            })}

            {OVERWATER_VILLA_COORDS.map((villa, idx) => (
              <group
                key={idx}
                position={[villa.x, 0.34, villa.z]}
                rotation={[0, villa.rot, 0]}
              >
                {/* Stilts into lagoon */}
                {[
                  [-0.48, -0.38],
                  [0.48, -0.38],
                  [-0.48, 0.38],
                  [0.48, 0.38],
                ].map(([sx, sz], sIdx) => (
                  <mesh
                    key={sIdx}
                    position={[sx, -0.42, sz]}
                    material={materials.darkTimber}
                  >
                    <cylinderGeometry args={[0.04, 0.045, 0.84, 6]} />
                  </mesh>
                ))}
                {/* Timber overwater deck */}
                <mesh material={materials.timber} castShadow={!isSoftwareGl} receiveShadow>
                  <boxGeometry args={[1.24, 0.08, 1.0]} />
                </mesh>
                {/* Glass balustrade on pool corner */}
                <mesh position={[0.58, 0.13, 0.15]} material={materials.glassRail}>
                  <boxGeometry args={[0.02, 0.16, 0.62]} />
                </mesh>
                {/* Sun loungers with crisp linen cushions */}
                <mesh position={[0.26, 0.06, -0.26]} material={materials.darkTimber}>
                  <boxGeometry args={[0.28, 0.04, 0.12]} />
                </mesh>
                <mesh position={[0.26, 0.09, -0.26]} material={materials.cushion}>
                  <boxGeometry args={[0.24, 0.025, 0.1]} />
                </mesh>
                {/* Lagoon swim steps descending into water */}
                <mesh position={[0.64, -0.06, 0.25]} material={materials.timber}>
                  <boxGeometry args={[0.16, 0.03, 0.22]} />
                </mesh>
                <mesh position={[0.72, -0.18, 0.25]} material={materials.timber}>
                  <boxGeometry args={[0.16, 0.03, 0.22]} />
                </mesh>
                {/* Plunge pool inset */}
                <mesh position={[0.34, 0.045, 0.22]} material={materials.poolWater}>
                  <boxGeometry args={[0.38, 0.03, 0.36]} />
                </mesh>
                {/* Villa pavilion body */}
                <mesh
                  position={[-0.16, 0.24, -0.05]}
                  material={materials.plaster}
                  castShadow={!isSoftwareGl}
                >
                  <boxGeometry args={[0.66, 0.38, 0.56]} />
                </mesh>
                {/* Glass sliding facade */}
                <mesh position={[0.18, 0.22, -0.05]} material={materials.glass}>
                  <boxGeometry args={[0.04, 0.32, 0.44]} />
                </mesh>
                {/* Warm interior glow behind glazing */}
                <mesh position={[0.15, 0.22, -0.05]} material={materials.lantern}>
                  <boxGeometry args={[0.02, 0.24, 0.36]} />
                </mesh>
                {/* Pitched woven thatch roof */}
                <mesh
                  position={[-0.16, 0.56, -0.05]}
                  rotation={[0, Math.PI / 4, 0]}
                  material={materials.thatch}
                  castShadow={!isSoftwareGl}
                >
                  <coneGeometry args={[0.66, 0.34, 4]} />
                </mesh>
                {/* Roof ridge finial */}
                <mesh position={[-0.16, 0.74, -0.05]} material={materials.ridgeCap}>
                  <sphereGeometry args={[0.04, 8, 8]} />
                </mesh>
              </group>
            ))}
          </group>

          {/* 2. BEACH VILLAS — South Palm Shore */}
          <group name="beach-villas">
            {BEACH_VILLA_COORDS.map((villa, idx) => {
              const gy = islandHeightAt(villa.x, villa.z);
              return (
                <group
                  key={idx}
                  position={[villa.x, gy + 0.05, villa.z]}
                  rotation={[0, villa.rot, 0]}
                >
                  {/* Stone plinth */}
                  <mesh material={materials.stone} receiveShadow>
                    <boxGeometry args={[1.32, 0.14, 1.08]} />
                  </mesh>
                  {/* Timber deck */}
                  <mesh position={[0, 0.08, 0.24]} material={materials.timber} receiveShadow>
                    <boxGeometry args={[1.18, 0.05, 0.54]} />
                  </mesh>
                  {/* Beach loungers */}
                  <mesh position={[-0.32, 0.125, 0.3]} material={materials.cushion}>
                    <boxGeometry args={[0.16, 0.03, 0.28]} />
                  </mesh>
                  <mesh position={[0.32, 0.125, 0.3]} material={materials.cushion}>
                    <boxGeometry args={[0.16, 0.03, 0.28]} />
                  </mesh>
                  {/* Main plaster suite */}
                  <mesh
                    position={[0, 0.28, -0.14]}
                    material={materials.plaster}
                    castShadow={!isSoftwareGl}
                  >
                    <boxGeometry args={[0.92, 0.36, 0.54]} />
                  </mesh>
                  {/* Timber louver columns flanking entry */}
                  {[-0.38, 0.38].map((lx, lIdx) => (
                    <mesh key={lIdx} position={[lx, 0.26, 0.18]} material={materials.darkTimber}>
                      <cylinderGeometry args={[0.025, 0.025, 0.34, 6]} />
                    </mesh>
                  ))}
                  {/* Warm interior window glow */}
                  <mesh position={[0, 0.26, 0.14]} material={materials.lantern}>
                    <boxGeometry args={[0.62, 0.22, 0.03]} />
                  </mesh>
                  {/* Hipped woven thatch roof */}
                  <mesh
                    position={[0, 0.59, -0.14]}
                    rotation={[0, Math.PI / 4, 0]}
                    material={materials.thatch}
                    castShadow={!isSoftwareGl}
                  >
                    <coneGeometry args={[0.82, 0.34, 4]} />
                  </mesh>
                  <mesh position={[0, 0.77, -0.14]} material={materials.ridgeCap}>
                    <sphereGeometry args={[0.045, 8, 8]} />
                  </mesh>
                </group>
              );
            })}
          </group>

          {/* 3. GRAND RESIDENCES — Northeast Peninsula */}
          <group
            name="grand-residences"
            position={[6.8, grandResGroundY + 0.06, -3.2]}
            rotation={[0, -0.5, 0]}
          >
            {/* Courtyard terrace */}
            <mesh material={materials.stone} receiveShadow castShadow={!isSoftwareGl}>
              <boxGeometry args={[2.55, 0.16, 1.85]} />
            </mesh>
            {/* Infinity pool */}
            <mesh position={[0.45, 0.09, 0.55]} material={materials.poolWater}>
              <boxGeometry args={[1.32, 0.05, 0.54]} />
            </mesh>
            {/* Poolside teak loungers */}
            {[-0.45, -0.18].map((px, pIdx) => (
              <mesh key={pIdx} position={[px, 0.11, 0.55]} material={materials.cushion}>
                <boxGeometry args={[0.16, 0.035, 0.34]} />
              </mesh>
            ))}
            {/* Main residence pavilion */}
            <mesh
              position={[-0.35, 0.36, -0.28]}
              material={materials.plaster}
              castShadow={!isSoftwareGl}
            >
              <boxGeometry args={[1.45, 0.52, 0.84]} />
            </mesh>
            <mesh position={[-0.35, 0.32, 0.15]} material={materials.lantern}>
              <boxGeometry args={[0.92, 0.28, 0.03]} />
            </mesh>
            <mesh
              position={[-0.35, 0.8, -0.28]}
              rotation={[0, Math.PI / 4, 0]}
              material={materials.thatch}
              castShadow={!isSoftwareGl}
            >
              <coneGeometry args={[1.18, 0.44, 4]} />
            </mesh>
            <mesh position={[-0.35, 1.03, -0.28]} material={materials.ridgeCap}>
              <sphereGeometry args={[0.055, 10, 10]} />
            </mesh>
            {/* Guest wing */}
            <mesh
              position={[0.75, 0.3, -0.35]}
              material={materials.plaster}
              castShadow={!isSoftwareGl}
            >
              <boxGeometry args={[0.7, 0.4, 0.65]} />
            </mesh>
            <mesh
              position={[0.75, 0.65, -0.35]}
              rotation={[0, Math.PI / 4, 0]}
              material={materials.thatch}
              castShadow={!isSoftwareGl}
            >
              <coneGeometry args={[0.65, 0.32, 4]} />
            </mesh>
            {/* Private tender pier */}
            <mesh position={[1.45, -0.1, 0.4]} material={materials.timber}>
              <boxGeometry args={[1.25, 0.06, 0.32]} />
            </mesh>
          </group>

          {/* 4. THE SANCTUARY — Circular Spa in Island Heart */}
          <group name="the-sanctuary" position={[0.2, sanctuaryGroundY + 0.05, -0.3]}>
            {/* Outer reflecting pond */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={materials.poolWater}>
              <circleGeometry args={[1.48, 36]} />
            </mesh>
            {/* Elevated stone plinth */}
            <mesh position={[0, 0.14, 0]} material={materials.stone} receiveShadow castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[1.05, 1.15, 0.24, 28]} />
            </mesh>
            {/* Open timber columns */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(a) * 0.78, 0.48, Math.sin(a) * 0.78]}
                  material={materials.darkTimber}
                >
                  <cylinderGeometry args={[0.036, 0.04, 0.5, 8]} />
                </mesh>
              );
            })}
            {/* Warm sanctuary core */}
            <mesh position={[0, 0.42, 0]} material={materials.lantern}>
              <cylinderGeometry args={[0.38, 0.42, 0.34, 18]} />
            </mesh>
            {/* Conical woven thatch spa pavilion roof */}
            <mesh position={[0, 0.94, 0]} material={materials.thatch} castShadow={!isSoftwareGl}>
              <coneGeometry args={[1.32, 0.58, 22]} />
            </mesh>
            <mesh position={[0, 1.26, 0]} material={materials.bronzeTrim}>
              <sphereGeometry args={[0.08, 12, 12]} />
            </mesh>
          </group>

          {/* 5. DINING PAVILION — Southeast Lagoon Cove */}
          <group
            name="dining-pavilion"
            position={[3.6, Math.max(0.18, diningGroundY + 0.05), 4.2]}
            rotation={[0, 0.25, 0]}
          >
            {/* Cantilevered timber deck over shore */}
            <mesh material={materials.timber} receiveShadow castShadow={!isSoftwareGl}>
              <boxGeometry args={[1.9, 0.12, 1.5]} />
            </mesh>
            {/* Support stilts & corner columns */}
            {[
              [-0.78, 0.58],
              [0.78, 0.58],
              [-0.78, -0.58],
              [0.78, -0.58],
            ].map(([cx, cz], cIdx) => (
              <group key={cIdx}>
                <mesh position={[cx, -0.35, cz]} material={materials.darkTimber}>
                  <cylinderGeometry args={[0.045, 0.05, 0.7, 6]} />
                </mesh>
                <mesh position={[cx, 0.3, cz]} material={materials.darkTimber}>
                  <cylinderGeometry args={[0.032, 0.032, 0.48, 6]} />
                </mesh>
              </group>
            ))}
            {/* Warm lantern ambiance */}
            <mesh position={[0, 0.32, 0]} material={materials.lantern}>
              <boxGeometry args={[1.05, 0.32, 0.75]} />
            </mesh>
            {/* Open woven thatch canopy */}
            <mesh
              position={[0, 0.7, 0]}
              rotation={[0, Math.PI / 4, 0]}
              material={materials.thatch}
              castShadow={!isSoftwareGl}
            >
              <coneGeometry args={[1.5, 0.44, 4]} />
            </mesh>
            <mesh position={[0, 0.93, 0]} material={materials.bronzeTrim}>
              <sphereGeometry args={[0.05, 10, 10]} />
            </mesh>
          </group>

          {/* 6. PRIVATE MARINA — East Deep Channel with Sculpted Yachts */}
          <group name="private-marina" position={[7.8, 0.22, 3.8]} rotation={[0, -0.35, 0]}>
            {/* Main stone & timber arrival pier */}
            <mesh position={[0.8, 0, 0]} material={materials.timber} castShadow={!isSoftwareGl} receiveShadow>
              <boxGeometry args={[3.2, 0.1, 0.56]} />
            </mesh>
            {/* Cross finger jetty */}
            <mesh position={[2.2, 0, 0.65]} material={materials.timber} castShadow={!isSoftwareGl}>
              <boxGeometry args={[0.55, 0.1, 1.85]} />
            </mesh>
            {/* Mooring bollards */}
            {[0.4, 1.4, 2.2].map((bx, i) => (
              <mesh key={i} position={[bx, 0.14, -0.22]} material={materials.bronzeTrim}>
                <cylinderGeometry args={[0.04, 0.05, 0.18, 8]} />
              </mesh>
            ))}

            {/* Sculpted Luxury Tender 1 */}
            <group ref={boat1Ref} position={[1.38, 0.06, 0.8]} rotation={[0, 0.35, 0]}>
              <mesh geometry={yachtHullGeo} material={materials.yachtHull} castShadow={!isSoftwareGl} />
              <mesh position={[0, 0.02, 0]} scale={[1.01, 0.32, 1.01]} geometry={yachtHullGeo} material={materials.yachtStripe} />
              <mesh position={[0.14, 0.13, 0]} material={materials.timber}>
                <boxGeometry args={[0.68, 0.03, 0.28]} />
              </mesh>
              <mesh position={[-0.14, 0.21, 0]} material={materials.glass}>
                <boxGeometry args={[0.42, 0.14, 0.26]} />
              </mesh>
              <mesh position={[-0.14, 0.29, 0]} material={materials.yachtHull}>
                <boxGeometry args={[0.38, 0.035, 0.28]} />
              </mesh>
            </group>

            {/* Sculpted Luxury Tender 2 */}
            <group ref={boat2Ref} position={[2.75, 0.06, -0.45]} rotation={[0, -0.65, 0]} scale={[0.84, 0.86, 0.84]}>
              <mesh geometry={yachtHullGeo} material={materials.yachtHull} castShadow={!isSoftwareGl} />
              <mesh position={[0, 0.02, 0]} scale={[1.01, 0.3, 1.01]} geometry={yachtHullGeo} material={materials.bronzeTrim} />
              <mesh position={[0.12, 0.13, 0]} material={materials.timber}>
                <boxGeometry args={[0.64, 0.03, 0.26]} />
              </mesh>
              <mesh position={[-0.12, 0.2, 0]} material={materials.glass}>
                <boxGeometry args={[0.36, 0.13, 0.24]} />
              </mesh>
            </group>

            {/* Marina Jetty Arrival Lanterns */}
            {[-0.4, 0.8, 2.2].map((lx, idx) => (
              <group key={idx} position={[lx, 0.12, 0.24]}>
                <mesh material={materials.darkTimber}>
                  <cylinderGeometry args={[0.018, 0.024, 0.24, 6]} />
                </mesh>
                <mesh position={[0, 0.14, 0]} material={materials.lantern}>
                  <sphereGeometry args={[0.032, 8, 8]} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Lush Coastal Tropical Understory Shrubs */}
          <instancedMesh
            ref={shrubMeshRef}
            args={[undefined, materials.shrub, palmInstances.shrubList.length]}
            castShadow={!isSoftwareGl}
            receiveShadow
          >
            <dodecahedronGeometry args={[1, 1]} />
          </instancedMesh>

          {/* Submerged Turquoise Lagoon Coral Patches & Bommies */}
          <instancedMesh
            ref={coralMeshRef}
            args={[undefined, materials.coralPatch, palmInstances.coralList.length]}
            receiveShadow
          >
            <dodecahedronGeometry args={[1, 0]} />
          </instancedMesh>

          {/* Organic White Coral Stepping-Stone Pathways */}
          <group name="coral-pathways">
            {[
              [-5.7, -1.2], [-4.8, -0.9], [-3.9, -0.7], [-2.9, -0.5], [-1.9, -0.4], [-1.0, -0.35],
              [0.3, 1.1], [0.0, 2.0], [-0.4, 2.9], [-0.8, 3.8],
              [1.2, 0.9], [1.9, 1.7], [2.5, 2.6], [3.1, 3.4],
              [4.9, 3.9], [6.0, 3.8], [7.0, 3.8],
            ].map(([px, pz], idx) => {
              const py = Math.max(0.06, islandHeightAt(px, pz)) + 0.03;
              return (
                <mesh
                  key={idx}
                  position={[px, py, pz]}
                  rotation={[-Math.PI / 2, 0, idx * 0.7]}
                  material={materials.pathStone}
                  receiveShadow
                >
                  <cylinderGeometry args={[0.2, 0.22, 0.04, 7]} />
                </mesh>
              );
            })}
          </group>

          {/* West Lagoon Jetty Warm Bollard Lanterns */}
          <group name="jetty-lanterns">
            {jettyCurvePoints.map((pt, idx) => (
              <group key={idx} position={[pt.x + 0.16, pt.y + 0.11, pt.z - 0.12]}>
                <mesh material={materials.darkTimber}>
                  <cylinderGeometry args={[0.016, 0.02, 0.2, 6]} />
                </mesh>
                <mesh position={[0, 0.12, 0]} material={materials.lantern}>
                  <sphereGeometry args={[0.028, 7, 7]} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Scalloped Linen Beach Parasols Across Lagoon & Shore */}
          <group name="resort-parasols">
            {([
              [-5.5, 5.1, null],
              [-2.5, 5.5, null],
              [1.9, 4.9, null],
              [6.2, -2.1, null],
              [-10.3, -3.7, 0.38],
              [-8.9, -1.7, 0.38],
            ] as Array<[number, number, number | null]>).map(([ux, uz, fixedY], idx) => {
              const uy =
                fixedY !== null
                  ? fixedY
                  : Math.max(0.28, islandHeightAt(ux, uz) + 0.08);
              return (
                <group key={idx} position={[ux, uy, uz]}>
                  <mesh position={[0, 0.26, 0]} material={materials.darkTimber}>
                    <cylinderGeometry args={[0.016, 0.02, 0.52, 6]} />
                  </mesh>
                  <mesh
                    position={[0, 0.48, 0]}
                    geometry={parasolGeo}
                    material={materials.parasolLinen}
                    castShadow={!isSoftwareGl}
                  />
                </group>
              );
            })}
          </group>

          {/* South Cove Sunset Firepit & Curved Teak Lounge */}
          <group
            name="sunset-firepit"
            position={[1.8, Math.max(0.22, islandHeightAt(1.8, 4.8) + 0.04), 4.8]}
          >
            <mesh material={materials.stone} receiveShadow>
              <cylinderGeometry args={[0.62, 0.68, 0.08, 16]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={materials.stone}>
              <cylinderGeometry args={[0.24, 0.28, 0.1, 12]} />
            </mesh>
            <mesh position={[0, 0.11, 0]} material={materials.fireEmber}>
              <sphereGeometry args={[0.14, 10, 8]} />
            </mesh>
            {[0, 1, 2, 3].map((i) => {
              const a = (i / 4) * Math.PI * 2 + 0.35;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(a) * 0.48, 0.09, Math.sin(a) * 0.48]}
                  rotation={[0, -a, 0]}
                  material={materials.darkTimber}
                >
                  <boxGeometry args={[0.12, 0.08, 0.28]} />
                </mesh>
              );
            })}
          </group>

          {/* Soaring Coastal Seabirds Above the Lagoon */}
          <group ref={birdGroupRef} name="lagoon-seabirds">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                geometry={seabirdGeo}
                material={materials.seabird}
                scale={0.78 + (i % 3) * 0.14}
              />
            ))}
          </group>

          {/* Subtle Drifting Tropical Horizon Clouds */}
          <group ref={cloudGroupRef} name="horizon-clouds" position={[0, 11.5, -24]}>
            {[
              [-14, 0, -2, 2.2],
              [-11.8, 0.4, -2, 1.6],
              [12, 1.1, -5, 2.6],
              [14.6, 0.7, -4.6, 1.8],
              [1.5, 2.4, -10, 2.9],
            ].map(([cx, cy, cz, cs], i) => (
              <mesh
                key={i}
                position={[cx, cy, cz]}
                scale={[cs * 1.45, cs * 0.48, cs]}
                material={materials.cloud}
              >
                <sphereGeometry args={[1, 12, 10]} />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}

