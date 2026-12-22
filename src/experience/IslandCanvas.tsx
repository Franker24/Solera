import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { IslandZone } from '@/src/data/islandZones';
import type { CameraPreset } from '@/src/animations/cameraAnimations';
import { IslandLighting } from './IslandLighting';
import { IslandModel } from './IslandModel';
import { IslandHotspots } from './IslandHotspots';
import { CameraRig } from './CameraRig';
import { IslandFallback } from './IslandFallback';
import { detectWebGLCapabilities } from '@/src/utils/media';

interface IslandCanvasProps {
  zones: IslandZone[];
  activeIndex: number;
  onSelectZone: (index: number) => void;
  cameraPreset: CameraPreset;
  transitionTrigger: number;
  isOverview: boolean;
  onResetOverview: () => void;
  onUserOrbit: () => void;
  isInView: boolean;
  reducedMotion: boolean;
}

const UPLOADED_GLB_URL =
  '/assets/aistudio/kauai_island_hawaii_-_pacific_ocean.glb';
const UPLOADED_GLB_LABEL = 'Kauai Island · Pacific Ocean';

export function IslandCanvas({
  zones,
  activeIndex,
  onSelectZone,
  cameraPreset,
  transitionTrigger,
  isOverview,
  onResetOverview,
  onUserOrbit,
  isInView,
  reducedMotion,
}: IslandCanvasProps) {
  const [{ supported, isSoftwareGl }] = useState(() => detectWebGLCapabilities());
  const [contextLost, setContextLost] = useState(false);
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [customGlbName, setCustomGlbName] = useState<string | null>(null);
  const [glbLoading, setGlbLoading] = useState(false);
  const [glbError, setGlbError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hotspotLabelRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Ensure mouse wheel scrolling over the 3D island strictly zooms the model instead of scrolling the page
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [supported, contextLost]);

  useEffect(() => {
    return () => {
      if (customGlbUrl && customGlbUrl.startsWith('blob:')) {
        URL.revokeObjectURL(customGlbUrl);
      }
    };
  }, [customGlbUrl]);

  const handleGlbFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setGlbError(null);

    if (customGlbUrl && customGlbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customGlbUrl);
    }

    const blobUrl = URL.createObjectURL(file);
    setCustomGlbUrl(blobUrl);
    setCustomGlbName(file.name);
    e.target.value = '';
  };

  const handleToggleUploadedGlb = () => {
    setGlbError(null);
    if (customGlbUrl === UPLOADED_GLB_URL) {
      setCustomGlbUrl(null);
      setCustomGlbName(null);
      return;
    }

    if (customGlbUrl && customGlbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customGlbUrl);
    }
    setCustomGlbUrl(UPLOADED_GLB_URL);
    setCustomGlbName(UPLOADED_GLB_LABEL);
  };

  const handleClearGlb = () => {
    if (customGlbUrl && customGlbUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customGlbUrl);
    }
    setCustomGlbUrl(null);
    setCustomGlbName(null);
    setGlbError(null);
  };

  if (!supported || contextLost) {
    return (
      <IslandFallback
        activeIndex={activeIndex}
        onSelect={onSelectZone}
        reason={
          contextLost
            ? 'CONTEXTO WEBGL PAUSADO · MAPA 2D ACTIVO'
            : 'WEBGL NO DISPONIBLE · MAPA 2D ACTIVO'
        }
      />
    );
  }

  const isUploadedGlbActive = customGlbUrl === UPLOADED_GLB_URL;

  return (
    <div
      ref={wrapperRef}
      data-lenis-prevent="true"
      className="relative h-full w-full overflow-hidden rounded-xl bg-[#dbecef] border border-[#183D35]/12 select-none"
    >
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 1.75]}
        frameloop={isInView ? 'always' : 'demand'}
        camera={{
          position: cameraPreset.position,
          fov: 40,
          near: 0.3,
          far: 160,
        }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const onLost = (ev: Event) => {
            ev.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => {
            setContextLost(false);
          };
          canvas.addEventListener('webglcontextlost', onLost, false);
          canvas.addEventListener('webglcontextrestored', onRestored, false);
        }}
      >
        <IslandLighting isSoftwareGl={isSoftwareGl} />
        <IslandModel
          activeZone={zones[activeIndex]}
          reducedMotion={reducedMotion}
          isSoftwareGl={isSoftwareGl}
          customGlbUrl={customGlbUrl}
          onGlbError={(msg) => setGlbError(msg)}
          onGlbLoadingChange={setGlbLoading}
        />
        <IslandHotspots
          zones={zones}
          activeIndex={activeIndex}
          onSelect={onSelectZone}
          reducedMotion={reducedMotion}
          labelRefs={hotspotLabelRefs}
        />
        <CameraRig
          preset={cameraPreset}
          transitionTrigger={transitionTrigger}
          isSoftwareGl={isSoftwareGl}
          reducedMotion={reducedMotion}
          onUserInteract={onUserOrbit}
        />
      </Canvas>

      {/* Semantic Accessible 2D Projected Hotspot Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {zones.map((zone, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={zone.id}
              ref={(el) => {
                hotspotLabelRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectZone(idx)}
              aria-pressed={isSelected}
              aria-label={`${zone.name} — ${zone.eyebrow}`}
              style={{ opacity: 0, left: 0, top: 0 }}
              className={`absolute flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[10px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap cursor-pointer transition-colors duration-200 shadow-sm focus-visible:outline-2 focus-visible:outline-[#9A835E] ${
                isSelected
                  ? 'bg-[#9A835E] text-[#FFFFFF] border-[#FFFFFF]/80 z-20'
                  : 'bg-[#153630]/88 text-[#F5F2EA] border-[#FFFFFF]/30 hover:bg-[#F5F2EA] hover:text-[#153630]'
              }`}
            >
              <span>{zone.name}</span>
            </button>
          );
        })}
      </div>

      {/* Discreet bottom architectural HUD bar */}
      <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex flex-wrap items-center justify-between gap-2 z-20">
        <span className="px-3.5 py-1.5 rounded-full bg-[#F5F2EA]/92 border border-[#183D35]/12 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#183D35]">
          {glbError
            ? glbError
            : glbLoading
              ? 'Cargando modelo GLB…'
              : customGlbName
                ? `GLB: ${customGlbName}`
                : 'Arrastra para rotar · Scroll para zoom · Elige una zona'}
        </span>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {!isOverview ? (
            <button
              type="button"
              onClick={onResetOverview}
              className="px-3.5 py-1.5 rounded-full bg-[#F5F2EA]/95 border border-[#183D35]/18 text-[#183D35] text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer hover:bg-[#183D35] hover:text-[#F5F2EA] transition-colors whitespace-nowrap"
            >
              Vista general
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleToggleUploadedGlb}
            className={`px-3.5 py-1.5 rounded-full border text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer transition-colors whitespace-nowrap ${
              isUploadedGlbActive
                ? 'bg-[#9A835E] border-[#FFFFFF]/70 text-[#FFFFFF] hover:bg-[#183D35]'
                : 'bg-[#153630]/92 border-[#153630] text-[#F5F2EA] hover:bg-[#F5F2EA] hover:text-[#153630]'
            }`}
            title="Alternar entre la isla SOLÉRA y el modelo 3D GLB cargado"
          >
            {isUploadedGlbActive ? 'Isla SOLÉRA' : 'Isla GLB'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".glb,.gltf"
            onChange={handleGlbFileChange}
            className="hidden"
            aria-label="Cargar modelo 3D GLB"
          />

          {customGlbUrl && !isUploadedGlbActive ? (
            <button
              type="button"
              onClick={handleClearGlb}
              className="px-3.5 py-1.5 rounded-full bg-[#9A835E] border border-[#9A835E] text-[#FFFFFF] text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer hover:bg-[#183D35] transition-colors whitespace-nowrap"
            >
              Restaurar isla SOLÉRA
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-full bg-[#F5F2EA]/95 border border-[#183D35]/18 text-[#183D35] text-[10px] font-semibold tracking-[0.16em] uppercase cursor-pointer hover:bg-[#183D35] hover:text-[#F5F2EA] transition-colors whitespace-nowrap"
              title="Carga tu archivo .glb local para visualizarlo sobre la laguna"
            >
              Cargar .glb
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
