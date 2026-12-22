import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface IslandLightingProps {
  isSoftwareGl: boolean;
}

function CoastalSkyDome() {
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#6faec4') },
        uMidColor: { value: new THREE.Color('#c2e0e8') },
        uHorizonColor: { value: new THREE.Color('#edf4f2') },
        uSunDir: { value: new THREE.Vector3(18, 28, 15).normalize() },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(worldPos.xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
          col = mix(col, uTopColor, smoothstep(0.28, 0.85, h));
          float sunDot = max(dot(normalize(vWorldDir), uSunDir), 0.0);
          col += vec3(1.0, 0.96, 0.88) * pow(sunDot, 24.0) * 0.35;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  return (
    <mesh material={skyMaterial} scale={92}>
      <sphereGeometry args={[1, 32, 20]} />
    </mesh>
  );
}

export function IslandLighting({ isSoftwareGl }: IslandLightingProps) {
  const { gl, scene } = useThree();

  // Procedural studio/horizon IBL via RoomEnvironment (zero external HDR assets)
  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmremGenerator.fromScene(roomEnv, 0.04);

    scene.environment = renderTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      if (scene.environment === renderTarget.texture) {
        scene.environment = null;
      }
      renderTarget.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <color attach="background" args={['#dbecef']} />
      <fogExp2 attach="fog" args={['#dbecef', 0.0115]} />
      <CoastalSkyDome />

      {/* Bright tropical sky / warm coral sand bounce fill */}
      <hemisphereLight args={['#eef8fa', '#d8cab2', 1.02]} />

      {/* Warm tropical afternoon sun key light */}
      <directionalLight
        position={[18, 28, 15]}
        intensity={2.3}
        color="#fff6e3"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={72}
        shadow-camera-left={-19}
        shadow-camera-right={19}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />

      {/* Soft sea-foam aqua rim backlight */}
      <directionalLight
        position={[-16, 12, -18]}
        intensity={0.65}
        color="#a4d3cc"
      />
    </>
  );
}
