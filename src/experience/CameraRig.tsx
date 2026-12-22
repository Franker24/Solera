import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAMERA_BOUNDS, type CameraPreset } from '@/src/animations/cameraAnimations';

interface CameraRigProps {
  preset: CameraPreset;
  transitionTrigger: number;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  onUserInteract?: () => void;
}

const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();

export function CameraRig({
  preset,
  transitionTrigger,
  isSoftwareGl,
  reducedMotion,
  onUserInteract,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const animatingRef = useRef(false);

  useEffect(() => {
    _goalPos.set(...preset.position);
    _goalTarget.set(...preset.target);

    if (reducedMotion) {
      camera.position.copy(_goalPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(_goalTarget);
        controlsRef.current.update();
      }
      animatingRef.current = false;
      return;
    }

    animatingRef.current = true;
  }, [preset, transitionTrigger, camera, reducedMotion]);

  const { gl } = useThree();
  useEffect(() => {
    const dom = gl.domElement;
    const cancelTransition = () => {
      animatingRef.current = false;
      onUserInteract?.();
    };
    dom.addEventListener('wheel', cancelTransition, { passive: true });
    return () => {
      dom.removeEventListener('wheel', cancelTransition);
    };
  }, [gl, onUserInteract]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const step = Math.min(delta, 0.05);
      const lambda = CAMERA_BOUNDS.transitionLambda;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, lambda, step);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, lambda, step);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, lambda, step);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalTarget.x, lambda, step);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalTarget.y, lambda, step);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalTarget.z, lambda, step);

      if (
        camera.position.distanceTo(_goalPos) < 0.06 &&
        controls.target.distanceTo(_goalTarget) < 0.04
      ) {
        camera.position.copy(_goalPos);
        controls.target.copy(_goalTarget);
        animatingRef.current = false;
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!isSoftwareGl && !reducedMotion}
      dampingFactor={CAMERA_BOUNDS.dampingFactor}
      enablePan={false}
      enableZoom
      enableRotate
      minDistance={CAMERA_BOUNDS.minDistance}
      maxDistance={CAMERA_BOUNDS.maxDistance}
      minPolarAngle={CAMERA_BOUNDS.minPolarAngle}
      maxPolarAngle={CAMERA_BOUNDS.maxPolarAngle}
      rotateSpeed={0.68}
      zoomSpeed={1.1}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
      onStart={() => {
        animatingRef.current = false;
        onUserInteract?.();
      }}
    />
  );
}
