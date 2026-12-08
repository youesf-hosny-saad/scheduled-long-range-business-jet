import * as THREE from 'three';
import { RenderMode } from '../../state/aircraftStore';

export interface AircraftMaterialSet {
  fuselage: THREE.MeshPhysicalMaterial;
  fuselageCutaway: THREE.MeshPhysicalMaterial;
  wing: THREE.MeshStandardMaterial;
  winglet: THREE.MeshStandardMaterial;
  canard: THREE.MeshStandardMaterial;
  horizontalTail: THREE.MeshStandardMaterial;
  verticalFin: THREE.MeshStandardMaterial;
  controlSurface: THREE.MeshStandardMaterial;
  nacelleOuter: THREE.MeshPhysicalMaterial;
  nacelleInlet: THREE.MeshStandardMaterial;
  nacelleExhaust: THREE.MeshStandardMaterial;
  cockpitGlass: THREE.MeshPhysicalMaterial;
  cabinWindow: THREE.MeshStandardMaterial;
  landingGearStrut: THREE.MeshStandardMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  fuelTank: THREE.MeshStandardMaterial;
  cabinFloor: THREE.MeshStandardMaterial;
  cabinSeat: THREE.MeshStandardMaterial;
  cabinService: THREE.MeshStandardMaterial;
  wireframeLine: THREE.LineBasicMaterial;
  technicalEdge: THREE.LineBasicMaterial;
  dispose: () => void;
}

/**
 * Generates a subtle procedural brushed-metal / panel-seam roughness CanvasTexture.
 */
function createPanelRoughnessTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#555555';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#7c7c7c';
    ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function createAircraftMaterialSet(
  renderMode: RenderMode,
  isSoftwareGl: boolean,
  showFuelTanks = false
): AircraftMaterialSet {
  const isWire = renderMode === 'wireframe';
  const isTech = renderMode === 'technical';
  const panelTex = createPanelRoughnessTexture();

  const fuselage = new THREE.MeshPhysicalMaterial({
    color: isTech ? 0x1e293b : 0xf1f5f9,
    metalness: isTech ? 0.2 : 0.15,
    roughness: isTech ? 0.65 : 0.28,
    roughnessMap: isTech ? null : panelTex,
    clearcoat: isTech || isWire ? 0 : 0.65,
    clearcoatRoughness: 0.15,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const fuselageCutaway = new THREE.MeshPhysicalMaterial({
    color: isTech ? 0x1e293b : 0xdbeafe,
    metalness: 0.15,
    roughness: 0.35,
    transparent: false,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const wing = new THREE.MeshStandardMaterial({
    color: isTech ? 0x2563eb : 0xe2e8f0,
    metalness: isTech ? 0.25 : 0.32,
    roughness: isTech ? 0.55 : 0.34,
    roughnessMap: isTech || showFuelTanks ? null : panelTex,
    transparent: showFuelTanks,
    opacity: showFuelTanks ? 0.34 : 1.0,
    depthWrite: !showFuelTanks,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const winglet = new THREE.MeshStandardMaterial({
    color: isTech ? 0x3b82f6 : 0x1d4ed8,
    metalness: 0.2,
    roughness: 0.35,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const canard = new THREE.MeshStandardMaterial({
    color: isTech ? 0x10b981 : 0xe2e8f0,
    metalness: isTech ? 0.25 : 0.3,
    roughness: 0.38,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const horizontalTail = new THREE.MeshStandardMaterial({
    color: isTech ? 0xf59e0b : 0xe2e8f0,
    metalness: isTech ? 0.25 : 0.3,
    roughness: 0.38,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const verticalFin = new THREE.MeshStandardMaterial({
    color: isTech ? 0x8b5cf6 : 0x1e3a8a,
    metalness: 0.2,
    roughness: 0.4,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const controlSurface = new THREE.MeshStandardMaterial({
    color: isTech ? 0x38bdf8 : 0x94a3b8,
    metalness: 0.35,
    roughness: 0.45,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const nacelleOuter = new THREE.MeshPhysicalMaterial({
    color: isTech ? 0x334155 : 0xf8fafc,
    metalness: 0.25,
    roughness: 0.25,
    clearcoat: isTech ? 0 : 0.5,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const nacelleInlet = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.88,
    roughness: 0.18,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const nacelleExhaust = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.85,
    roughness: 0.28,
    wireframe: isWire,
    side: THREE.DoubleSide,
  });

  const cockpitGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: isSoftwareGl ? 0 : 1.0,
    opacity: 0.92,
    transparent: true,
    wireframe: isWire,
  });

  const cabinWindow = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    metalness: 0.2,
    roughness: 0.15,
    wireframe: isWire,
  });

  const landingGearStrut = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.85,
    roughness: 0.24,
    wireframe: isWire,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.05,
    roughness: 0.88,
    wireframe: isWire,
  });

  const fuelTank = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x78350f,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    roughness: 0.3,
    side: THREE.DoubleSide,
  });

  const cabinFloor = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.1,
    roughness: 0.75,
  });

  const cabinSeat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    metalness: 0.1,
    roughness: 0.65,
  });

  const cabinService = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.3,
    roughness: 0.5,
  });

  const wireframeLine = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.75,
  });

  const technicalEdge = new THREE.LineBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.5,
  });

  return {
    fuselage,
    fuselageCutaway,
    wing,
    winglet,
    canard,
    horizontalTail,
    verticalFin,
    controlSurface,
    nacelleOuter,
    nacelleInlet,
    nacelleExhaust,
    cockpitGlass,
    cabinWindow,
    landingGearStrut,
    tireRubber,
    fuelTank,
    cabinFloor,
    cabinSeat,
    cabinService,
    wireframeLine,
    technicalEdge,
    dispose: () => {
      panelTex.dispose();
      fuselage.dispose();
      fuselageCutaway.dispose();
      wing.dispose();
      winglet.dispose();
      canard.dispose();
      horizontalTail.dispose();
      verticalFin.dispose();
      controlSurface.dispose();
      nacelleOuter.dispose();
      nacelleInlet.dispose();
      nacelleExhaust.dispose();
      cockpitGlass.dispose();
      cabinWindow.dispose();
      landingGearStrut.dispose();
      tireRubber.dispose();
      fuelTank.dispose();
      cabinFloor.dispose();
      cabinSeat.dispose();
      cabinService.dispose();
      wireframeLine.dispose();
      technicalEdge.dispose();
    },
  };
}
