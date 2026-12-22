import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandZone } from '@/src/data/islandZones';

interface IslandHotspotsProps {
  zones: IslandZone[];
  activeIndex: number;
  onSelect: (index: number) => void;
  reducedMotion: boolean;
  labelRefs: RefObject<(HTMLButtonElement | null)[]>;
}

interface HotspotBeaconProps {
  zone: IslandZone;
  index: number;
  isSelected: boolean;
  onSelect: (index: number) => void;
  reducedMotion: boolean;
}

const _projVec = new THREE.Vector3();

function HotspotBeacon({
  zone,
  index,
  isSelected,
  onSelect,
  reducedMotion,
}: HotspotBeaconProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const pulse = isSelected
        ? 1.15 + Math.sin(t * 2.6) * 0.14
        : 1.0 + Math.sin(t * 1.8 + index) * 0.08;
      ringRef.current.scale.setScalar(pulse);
    }
    if (orbRef.current) {
      orbRef.current.position.y =
        1.15 + Math.sin(t * 1.6 + index * 0.9) * (isSelected ? 0.12 : 0.06);
    }
  });

  return (
    <group position={zone.position3D}>
      {/* Architectural vertical hairline stem */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 1.1, 8]} />
        <meshStandardMaterial
          color={isSelected ? '#9A835E' : '#13343B'}
          metalness={0.55}
          roughness={0.32}
          emissive={isSelected ? '#9A835E' : '#000000'}
          emissiveIntensity={isSelected ? 0.35 : 0}
        />
      </mesh>

      {/* Base beacon ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.24, 0.36, 24]} />
        <meshBasicMaterial
          color={isSelected ? '#9A835E' : '#FFFFFF'}
          transparent
          opacity={isSelected ? 0.95 : 0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating beacon orb (clickable in 3D as well) */}
      <mesh
        ref={orbRef}
        position={[0, 1.15, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[isSelected ? 0.21 : 0.15, 16, 16]} />
        <meshStandardMaterial
          color={isSelected ? '#9A835E' : '#13343B'}
          emissive={isSelected ? '#c6a46f' : '#2a6f7f'}
          emissiveIntensity={isSelected ? 0.65 : 0.2}
          metalness={0.45}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

export function IslandHotspots({
  zones,
  activeIndex,
  onSelect,
  reducedMotion,
  labelRefs,
}: IslandHotspotsProps) {
  // Project 3D beacon coordinates directly to sibling DOM label buttons (no Drei Html createRoot portals)
  useFrame(({ camera, size }) => {
    const buttons = labelRefs.current;
    if (!buttons) return;

    for (let i = 0; i < zones.length; i++) {
      const btn = buttons[i];
      if (!btn) continue;

      const [wx, wy, wz] = zones[i].position3D;
      _projVec.set(wx, wy + 1.65, wz);
      _projVec.project(camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const px = (_projVec.x * 0.5 + 0.5) * size.width;
      const py = (-_projVec.y * 0.5 + 0.5) * size.height;

      const inBounds =
        inFront &&
        px >= 32 &&
        px <= size.width - 32 &&
        py >= 28 &&
        py <= size.height - 44;

      if (inBounds) {
        btn.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
      } else {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
      }
    }
  });

  return (
    <group>
      {zones.map((zone, idx) => (
        <HotspotBeacon
          key={zone.id}
          zone={zone}
          index={idx}
          isSelected={idx === activeIndex}
          onSelect={onSelect}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}
