export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export const OVERVIEW_CAMERA: CameraPreset = {
  position: [0, 14.5, 22.5],
  target: [0, 0.5, 0],
};

export const MOBILE_OVERVIEW_CAMERA: CameraPreset = {
  position: [0, 17.5, 26.5],
  target: [0, 0.5, 0],
};

export const CAMERA_BOUNDS = {
  minDistance: 6,
  maxDistance: 44,
  minPolarAngle: 0.25,
  maxPolarAngle: Math.PI / 2 - 0.12,
  dampingFactor: 0.06,
  transitionLambda: 3.6,
} as const;
