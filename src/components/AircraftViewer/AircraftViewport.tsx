import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  RotateCcw,
  Eye,
  ChevronDown,
  ChevronUp,
  Layers,
} from 'lucide-react';
import {
  AircraftComponentId,
  CameraPreset,
  RenderMode,
  useAircraftStore,
} from '../../state/aircraftStore';
import { createAircraftMaterialSet } from '../../aircraft/materials/aircraftMaterials';
import { buildParametricAircraft } from '../../aircraft/components/buildAircraftModel';
import { ComponentInspector, COMPONENT_METADATA } from './ComponentInspector';

// Reusable scratch vectors (zero allocation in render loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();

function getPresetCameraCoords(preset: CameraPreset): {
  pos: [number, number, number];
  look: [number, number, number];
} {
  switch (preset) {
    case 'front':
      return { pos: [0, 4.5, 58], look: [0, 3.0, 0] };
    case 'side':
      return { pos: [62, 5.0, 0], look: [0, 3.0, 0] };
    case 'top':
      return { pos: [0, 72, 0.01], look: [0, 3.0, 0] };
    case 'bottom':
      return { pos: [0, -66, 0.01], look: [0, 3.0, 0] };
    case 'rear':
      return { pos: [0, 6.0, -58], look: [0, 3.0, 0] };
    case 'isometric':
    default:
      return { pos: [46, 26, 44], look: [0, 2.8, 0] };
  }
}

interface ProjectedLabel {
  id: string;
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

export const AircraftViewport: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [layersMenuOpen, setLayersMenuOpen] = useState(false);
  const [dimLabels, setDimLabels] = useState<ProjectedLabel[]>([]);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const {
    params,
    analysis,
    cameraPreset,
    cameraResetCounter,
    renderMode,
    selectedComponent,
    isolatedComponent,
    visibility,
    showGridAndAxes,
    showMeasurements,
    showCgAndMac,
    showFuelTanks,
    showCabinCutaway,
    setCameraPreset,
    triggerCameraReset,
    setRenderMode,
    setSelectedComponent,
    setIsolatedComponent,
    toggleComponentVisibility,
    setViewerToggle,
    setLast3DScreenshotDataUrl,
  } = useAircraftStore();

  // Refs for Three.js imperative objects & latest React state
  const stateRef = useRef({
    params,
    analysis,
    renderMode,
    visibility,
    isolatedComponent,
    selectedComponent,
    showGridAndAxes,
    showMeasurements,
    showCgAndMac,
    showFuelTanks,
    showCabinCutaway,
  });
  stateRef.current = {
    params,
    analysis,
    renderMode,
    visibility,
    isolatedComponent,
    selectedComponent,
    showGridAndAxes,
    showMeasurements,
    showCgAndMac,
    showFuelTanks,
    showCabinCutaway,
  };

  const sceneRefs = useRef<{
    renderer?: THREE.WebGLRenderer;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    aircraftHolder?: THREE.Group;
    envHelpersGroup?: THREE.Group;
    measurementGroup?: THREE.Group;
    interactables: THREE.Object3D[];
    disposeCurrentAircraft?: () => void;
    disposeCurrentMaterials?: () => void;
    isSoftwareGl: boolean;
    requestRender: () => void;
    transitionActive: boolean;
    transitionTargetPos: THREE.Vector3;
    transitionTargetLook: THREE.Vector3;
    updateProjectedLabels: () => void;
  }>({
    interactables: [],
    isSoftwareGl: false,
    requestRender: () => {},
    transitionActive: false,
    transitionTargetPos: new THREE.Vector3(38, 22, 34),
    transitionTargetLook: new THREE.Vector3(0, 3.0, 0),
    updateProjectedLabels: () => {},
  });

  // 1. Initialize WebGL Scene Once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 540);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070c16);
    scene.fog = new THREE.FogExp2(0x070c16, 0.0045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    pmremGenerator.dispose();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.3, 450);
    const initCoords = getPresetCameraCoords('isometric');
    camera.position.set(...initCoords.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initCoords.look);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 8;
    controls.maxDistance = 140;
    controls.maxPolarAngle = Math.PI * 0.92;

    // 3-Point Aerospace Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xbcd4ff, 0x162238, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3e2, 1.85);
    keyLight.position.set(34, 48, 28);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 5;
      keyLight.shadow.camera.far = 140;
      keyLight.shadow.camera.left = -36;
      keyLight.shadow.camera.right = 36;
      keyLight.shadow.camera.top = 36;
      keyLight.shadow.camera.bottom = -36;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.78);
    rimLight.position.set(-36, 18, -32);
    scene.add(rimLight);

    // Contact shadow plane on runway floor (y = 0.015)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0,0,0,0.65)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const contactTex = new THREE.CanvasTexture(shadowCanvas);
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(58, 52),
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.015;
    scene.add(contactPlane);

    // Grid & Coordinate Axes Helper Group
    const envHelpersGroup = new THREE.Group();
    const gridHelper = new THREE.GridHelper(100, 40, 0x263a5e, 0x131d31);
    gridHelper.position.y = 0.0;
    envHelpersGroup.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(12);
    axesHelper.position.set(-28, 0.05, -24);
    envHelpersGroup.add(axesHelper);
    scene.add(envHelpersGroup);

    const aircraftHolder = new THREE.Group();
    scene.add(aircraftHolder);

    const measurementGroup = new THREE.Group();
    scene.add(measurementGroup);

    // On-demand render scheduler with SwiftShader afterDraw fence sync
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastClockMs = performance.now();

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const updateProjectedLabels = () => {
      if (!stateRef.current.showMeasurements || !mountRef.current) {
        setDimLabels([]);
        return;
      }
      const w = mountRef.current.clientWidth || 1;
      const h = mountRef.current.clientHeight || 1;
      const { geometry } = stateRef.current.analysis;

      const anchors = [
        {
          id: 'span',
          text: `Span: ${geometry.wingspanM.toFixed(1)} m`,
          pos: new THREE.Vector3(0, 3.0, -geometry.fuselageLengthM * 0.1 - 12),
        },
        {
          id: 'len',
          text: `Length: ${geometry.overallLengthM.toFixed(1)} m`,
          pos: new THREE.Vector3(geometry.fuselageDiameterM * 2.2, 1.4, 0),
        },
        {
          id: 'ht',
          text: `Height: ${geometry.overallHeightM.toFixed(1)} m`,
          pos: new THREE.Vector3(2.8, geometry.overallHeightM * 0.55, -geometry.fuselageLengthM * 0.45),
        },
      ];

      const projected: ProjectedLabel[] = anchors.map((a) => {
        _projVec.copy(a.pos).project(camera);
        const visible = _projVec.z > -1 && _projVec.z < 1;
        return {
          id: a.id,
          text: a.text,
          x: ((_projVec.x + 1) / 2) * w,
          y: ((-_projVec.y + 1) / 2) * h,
          visible,
        };
      });
      setDimLabels(projected);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastClockMs) / 1000));
        lastClockMs = now;

        const refs = sceneRefs.current;
        if (refs.transitionActive) {
          if (isSoftwareGl) {
            camera.position.copy(refs.transitionTargetPos);
            controls.target.copy(refs.transitionTargetLook);
            refs.transitionActive = false;
          } else {
            const alpha = 1 - Math.exp(-10 * dt);
            camera.position.lerp(refs.transitionTargetPos, alpha);
            controls.target.lerp(refs.transitionTargetLook, alpha);
            if (
              camera.position.distanceTo(refs.transitionTargetPos) < 0.08 &&
              controls.target.distanceTo(refs.transitionTargetLook) < 0.05
            ) {
              camera.position.copy(refs.transitionTargetPos);
              controls.target.copy(refs.transitionTargetLook);
              refs.transitionActive = false;
            } else {
              renderDirty = true;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);
        updateProjectedLabels();

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    sceneRefs.current.renderer = renderer;
    sceneRefs.current.scene = scene;
    sceneRefs.current.camera = camera;
    sceneRefs.current.controls = controls;
    sceneRefs.current.aircraftHolder = aircraftHolder;
    sceneRefs.current.envHelpersGroup = envHelpersGroup;
    sceneRefs.current.measurementGroup = measurementGroup;
    sceneRefs.current.isSoftwareGl = isSoftwareGl;
    sceneRefs.current.requestRender = requestRender;
    sceneRefs.current.updateProjectedLabels = updateProjectedLabels;

    controls.addEventListener('start', () => {
      sceneRefs.current.transitionActive = false;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    // Raycasting for component click & hover
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverMs = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 5) return; // Ignore orbit drag
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(sceneRefs.current.interactables, false);
      if (hits.length > 0) {
        const compId = hits[0].object.userData.componentId as AircraftComponentId | undefined;
        if (compId) {
          useAircraftStore.getState().setSelectedComponent(compId);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isSoftwareGl) return; // Skip continuous hover raycast on software WebGL
      const now = performance.now();
      if (now - lastHoverMs < 60) return;
      lastHoverMs = now;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(sceneRefs.current.interactables, false);
      if (hits.length > 0) {
        const compId = hits[0].object.userData.componentId as AircraftComponentId | undefined;
        if (compId && COMPONENT_METADATA[compId]) {
          renderer.domElement.style.cursor = 'pointer';
          setHoveredName(COMPONENT_METADATA[compId].name);
          return;
        }
      }
      renderer.domElement.style.cursor = 'grab';
      setHoveredName(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const handleResize = () => {
      if (!mountRef.current || disposed) return;
      const w = mountRef.current.clientWidth || 800;
      const h = mountRef.current.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      controls.update();
      renderer.render(scene, camera);
      updateProjectedLabels();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Expose screenshot capture globally for Report Export
    (window as unknown as Record<string, unknown>).__captureAeroScreenshot = () => {
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      useAircraftStore.getState().setLast3DScreenshotDataUrl(dataUrl);
      return dataUrl;
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      if (!useAircraftStore.getState().last3DScreenshotDataUrl) {
        try {
          renderer.render(scene, camera);
          const dataUrl = renderer.domElement.toDataURL('image/png');
          if (dataUrl && dataUrl.startsWith('data:image/png')) {
            useAircraftStore.getState().setLast3DScreenshotDataUrl(dataUrl);
          }
        } catch {
          // ignore if context lost
        }
      }
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      sceneRefs.current.disposeCurrentAircraft?.();
      sceneRefs.current.disposeCurrentMaterials?.();
      contactTex.dispose();
      contactPlane.geometry.dispose();
      (contactPlane.material as THREE.Material).dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 2. Rebuild Parametric 3D Aircraft Geometry when Parameters / Modes / Visibility Change
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs.aircraftHolder || !refs.envHelpersGroup || !refs.measurementGroup) return;

    // Clean up previous aircraft & measurement geometries
    refs.disposeCurrentAircraft?.();
    refs.disposeCurrentMaterials?.();
    refs.aircraftHolder.clear();
    refs.measurementGroup.clear();

    const materials = createAircraftMaterialSet(
      renderMode,
      refs.isSoftwareGl,
      showFuelTanks
    );
    const built = buildParametricAircraft(params, analysis, materials, {
      renderMode,
      visibility,
      isolatedComponent,
      selectedComponent,
      showCgAndMac,
      showFuelTanks,
      showCabinCutaway,
    });

    refs.aircraftHolder.add(built.root);
    refs.interactables = built.interactables;
    refs.disposeCurrentAircraft = built.disposeGeometries;
    refs.disposeCurrentMaterials = materials.dispose;

    refs.envHelpersGroup.visible = showGridAndAxes;

    // Build CAD Measurement Dimension Lines
    if (showMeasurements) {
      const { geometry } = analysis;
      const halfSpan = geometry.wingspanM / 2;
      const halfLen = geometry.fuselageLengthM / 2;
      const dimMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.7,
      });

      const addDimLine = (p1: THREE.Vector3, p2: THREE.Vector3) => {
        const g = new THREE.BufferGeometry().setFromPoints([p1, p2]);
        const line = new THREE.Line(g, dimMat);
        refs.measurementGroup!.add(line);
      };

      // Wingspan dimension bar behind wings
      const spanZ = -halfLen * 0.45 - 8;
      addDimLine(new THREE.Vector3(-halfSpan, 0.2, spanZ), new THREE.Vector3(halfSpan, 0.2, spanZ));
      addDimLine(new THREE.Vector3(-halfSpan, 0.2, spanZ - 0.8), new THREE.Vector3(-halfSpan, 0.2, spanZ + 0.8));
      addDimLine(new THREE.Vector3(halfSpan, 0.2, spanZ - 0.8), new THREE.Vector3(halfSpan, 0.2, spanZ + 0.8));

      // Length dimension bar beside fuselage
      const lenX = geometry.fuselageDiameterM * 2.1;
      addDimLine(new THREE.Vector3(lenX, 0.2, halfLen), new THREE.Vector3(lenX, 0.2, -halfLen - 3.0));
      addDimLine(new THREE.Vector3(lenX - 0.7, 0.2, halfLen), new THREE.Vector3(lenX + 0.7, 0.2, halfLen));
      addDimLine(new THREE.Vector3(lenX - 0.7, 0.2, -halfLen - 3.0), new THREE.Vector3(lenX + 0.7, 0.2, -halfLen - 3.0));

      // Height dimension bar at tail
      addDimLine(
        new THREE.Vector3(2.2, 0, -halfLen * 0.85),
        new THREE.Vector3(2.2, geometry.overallHeightM, -halfLen * 0.85)
      );
    }

    if (refs.renderer && refs.scene && refs.camera && !refs.transitionActive) {
      refs.controls?.update();
      refs.renderer.render(refs.scene, refs.camera);
      refs.updateProjectedLabels();
    } else {
      refs.requestRender();
    }
  }, [
    params,
    analysis,
    renderMode,
    visibility,
    isolatedComponent,
    selectedComponent,
    showGridAndAxes,
    showMeasurements,
    showCgAndMac,
    showFuelTanks,
    showCabinCutaway,
  ]);

  // 3. Smooth Camera Preset Transitions
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs.camera || !refs.controls) return;
    const { pos, look } = getPresetCameraCoords(cameraPreset);
    _targetPos.set(...pos);
    _targetLook.set(...look);
    refs.transitionTargetPos.copy(_targetPos);
    refs.transitionTargetLook.copy(_targetLook);
    refs.transitionActive = true;
    refs.requestRender();
  }, [cameraPreset, cameraResetCounter]);

  const handleCaptureScreenshot = () => {
    const fn = (window as unknown as Record<string, () => string>).__captureAeroScreenshot;
    if (fn) {
      fn();
    }
  };

  const presets: { id: CameraPreset; label: string }[] = [
    { id: 'isometric', label: 'Iso' },
    { id: 'front', label: 'Front' },
    { id: 'side', label: 'Side' },
    { id: 'top', label: 'Top' },
    { id: 'bottom', label: 'Bottom' },
    { id: 'rear', label: 'Rear' },
  ];

  const renderModes: { id: RenderMode; label: string }[] = [
    { id: 'solid', label: 'Solid PBR' },
    { id: 'wireframe', label: 'Wireframe' },
    { id: 'technical', label: 'Technical CAD' },
  ];

  const componentKeys = Object.keys(COMPONENT_METADATA) as AircraftComponentId[];

  return (
    <div
      className={`relative w-full overflow-hidden rounded-lg border border-slate-800 bg-[#070c16] ${
        compact ? 'h-[440px]' : 'h-[calc(100vh-140px)] min-h-[540px]'
      }`}
      data-testid="aircraft-3d-viewport"
    >
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Projected 3D Measurement Labels */}
      {showMeasurements &&
        dimLabels.map(
          (lbl) =>
            lbl.visible && (
              <div
                key={lbl.id}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded bg-[#0a1222]/90 px-2 py-0.5 font-mono-tabular text-[11px] font-medium text-sky-300 border border-sky-500/30 whitespace-nowrap"
                style={{ left: `${lbl.x}px`, top: `${lbl.y}px` }}
              >
                {lbl.text}
              </div>
            )
        )}

      {/* Top-Left Minimal Spec Bar (never occludes center) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-1">
        <div className="pointer-events-auto inline-flex items-center gap-3 rounded-md border border-slate-800 bg-[#0a1120]/90 px-3 py-1.5 text-xs">
          <span className="font-semibold text-slate-100">
            {params.configuration === 'three-surface'
              ? 'Three-Surface Configuration'
              : params.configuration === 'conventional-rear'
                ? 'Conventional Rear-Engine'
                : params.configuration === 'conventional-wing'
                  ? 'Conventional Wing-Engine'
                  : 'Braced-Canard Concept'}
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-mono-tabular text-slate-300">
            b {analysis.geometry.wingspanM.toFixed(1)} m
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-mono-tabular text-slate-300">
            S {analysis.geometry.wingAreaM2.toFixed(0)} m²
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-mono-tabular text-blue-400">
            MTOM {Math.round(analysis.mass.mtomKg).toLocaleString()} kg
          </span>
        </div>

        {hoveredName && (
          <div className="inline-flex w-fit rounded bg-[#0d1729]/95 px-2.5 py-1 text-[11px] text-sky-300 border border-slate-700">
            Click to inspect: {hoveredName}
          </div>
        )}
      </div>

      {/* Top-Right Selected Component Inspector (only appears on click) */}
      {selectedComponent && (
        <div className="absolute top-3 right-3 z-20">
          <ComponentInspector />
        </div>
      )}

      {/* Component Visibility Popover (anchored above bottom dock when toggled) */}
      {layersMenuOpen && !dockCollapsed && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 w-[min(640px,92vw)] rounded-lg border border-slate-700 bg-[#0b1322]/95 p-3 shadow-2xl">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
            <span className="text-xs font-semibold text-slate-100">
              Component Visibility & Isolation
            </span>
            {isolatedComponent && (
              <button
                type="button"
                onClick={() => setIsolatedComponent(null)}
                className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Clear Isolation
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
            {componentKeys.map((key) => {
              const isShown = visibility[key];
              const isIso = isolatedComponent === key;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded bg-[#070c16] px-2 py-1 border border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedComponent(key)}
                    className="truncate text-left text-slate-200 hover:text-blue-300 cursor-pointer"
                  >
                    {COMPONENT_METADATA[key].name.split(' ')[0]}{' '}
                    {COMPONENT_METADATA[key].name.split(' ')[1] || ''}
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsolatedComponent(isIso ? null : key)}
                      title="Isolate component"
                      aria-label={`Isolate ${COMPONENT_METADATA[key].name}`}
                      className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer ${
                        isIso
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Iso
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleComponentVisibility(key)}
                      title={isShown ? 'Hide' : 'Show'}
                      aria-label={`Toggle ${COMPONENT_METADATA[key].name} visibility`}
                      className="p-0.5 text-slate-400 hover:text-slate-100 cursor-pointer"
                    >
                      <Eye
                        className={`h-3.5 w-3.5 ${
                          isShown ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom CAD Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96vw]">
        <button
          type="button"
          onClick={() => setDockCollapsed((p) => !p)}
          className="mb-1 inline-flex items-center gap-1 rounded-t-md border border-b-0 border-slate-700 bg-[#0b1322]/95 px-3 py-0.5 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3" /> Show Viewport Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" /> Hide Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-slate-700/90 bg-[#0b1322]/95 px-3 py-2 shadow-xl">
            {/* Camera Views */}
            <div className="flex items-center gap-1 rounded bg-[#070c16] p-0.5 border border-slate-800">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCameraPreset(p.id)}
                  className={`rounded px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    cameraPreset === p.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={triggerCameraReset}
                title="Reset Camera"
                aria-label="Reset camera view"
                className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Render Modes */}
            <div className="flex items-center gap-1 rounded bg-[#070c16] p-0.5 border border-slate-800">
              {renderModes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRenderMode(m.id)}
                  className={`rounded px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    renderMode === m.id
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Engineering Overlays */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewerToggle('showGridAndAxes', !showGridAndAxes)}
                className={`rounded px-2 py-1 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                  showGridAndAxes
                    ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                    : 'border-slate-800 bg-[#070c16] text-slate-400'
                }`}
              >
                Grid & Axes
              </button>
              <button
                type="button"
                onClick={() => setViewerToggle('showMeasurements', !showMeasurements)}
                className={`rounded px-2 py-1 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                  showMeasurements
                    ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                    : 'border-slate-800 bg-[#070c16] text-slate-400'
                }`}
              >
                Dimensions
              </button>
              <button
                type="button"
                onClick={() => setViewerToggle('showCgAndMac', !showCgAndMac)}
                className={`rounded px-2 py-1 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                  showCgAndMac
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-slate-800 bg-[#070c16] text-slate-400'
                }`}
              >
                CG / MAC
              </button>
              <button
                type="button"
                onClick={() => setViewerToggle('showFuelTanks', !showFuelTanks)}
                className={`rounded px-2 py-1 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                  showFuelTanks
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-slate-800 bg-[#070c16] text-slate-400'
                }`}
              >
                Fuel Tanks
              </button>
              <button
                type="button"
                onClick={() => setViewerToggle('showCabinCutaway', !showCabinCutaway)}
                className={`rounded px-2 py-1 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                  showCabinCutaway
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-[#070c16] text-slate-400'
                }`}
              >
                Cabin Cutaway
              </button>
              <button
                type="button"
                onClick={() => setLayersMenuOpen((p) => !p)}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                  layersMenuOpen
                    ? 'border-blue-500 bg-blue-600 text-white'
                    : 'border-slate-800 bg-[#070c16] text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" /> Parts
              </button>
              <button
                type="button"
                onClick={handleCaptureScreenshot}
                title="Capture 3D Screenshot for Report"
                aria-label="Capture 3D screenshot"
                className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" /> Snap
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
