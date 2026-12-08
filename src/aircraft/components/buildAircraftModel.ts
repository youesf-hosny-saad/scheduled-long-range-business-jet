import * as THREE from 'three';
import { AircraftParameters } from '../../data/referenceDesign';
import { AircraftAnalysisResults } from '../../calculations/formulas/aircraftEngine';
import {
  AircraftComponentId,
  ComponentVisibility,
  RenderMode,
} from '../../state/aircraftStore';
import {
  buildFuselageLoft,
  buildLoftedAirfoilSurface,
  FuselageStation,
  WingStation,
} from '../geometry/airfoilLoft';
import { AircraftMaterialSet } from '../materials/aircraftMaterials';

export interface BuiltAircraftResult {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  componentGroups: Record<AircraftComponentId, THREE.Group>;
  disposeGeometries: () => void;
}

/**
 * Tag every mesh inside a component group with componentId for raycasting & isolation.
 */
function registerComponentGroup(
  group: THREE.Group,
  componentId: AircraftComponentId,
  interactables: THREE.Object3D[]
) {
  group.userData.componentId = componentId;
  group.traverse((child) => {
    child.userData.componentId = componentId;
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      interactables.push(child);
    }
  });
}

export function buildParametricAircraft(
  params: AircraftParameters,
  analysis: AircraftAnalysisResults,
  materials: AircraftMaterialSet,
  options: {
    renderMode: RenderMode;
    visibility: ComponentVisibility;
    isolatedComponent: AircraftComponentId | null;
    selectedComponent: AircraftComponentId | null;
    showCgAndMac: boolean;
    showFuelTanks: boolean;
    showCabinCutaway: boolean;
  }
): BuiltAircraftResult {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const createdGeometries: THREE.BufferGeometry[] = [];
  const createdMaterials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    createdGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    createdMaterials.push(m);
    return m;
  };

  const { geometry: g, stability: stab, cabin } = analysis;
  const fusLen = g.fuselageLengthM;
  const fusRad = g.fuselageDiameterM / 2;
  const fusCenterY = 2.65; // Fuselage centerline height above runway (y = 0)
  // Nose tip at +fusLen/2, tail at -fusLen/2
  const zFromNose = (distFromNoseM: number) => fusLen / 2 - distFromNoseM;

  const isVisible = (id: AircraftComponentId): boolean => {
    if (options.isolatedComponent && options.isolatedComponent !== id) {
      return false;
    }
    return options.visibility[id];
  };

  const addTechEdges = (mesh: THREE.Mesh, thresholdDeg = 22) => {
    if (options.renderMode === 'technical') {
      const edges = trackGeo(new THREE.EdgesGeometry(mesh.geometry, thresholdDeg));
      const lines = new THREE.LineSegments(edges, materials.technicalEdge);
      mesh.add(lines);
    }
  };

  // ---------------------------------------------------------------------------
  // 1. FUSELAGE (Aerodynamic Nose, Cockpit Step, Cabin Tube, Upswept Tailcone)
  // ---------------------------------------------------------------------------
  const fuselageGroup = new THREE.Group();
  const noseLen = fusLen * 0.16;
  const tailLen = fusLen * 0.24;
  const midStart = noseLen;
  const midEnd = fusLen - tailLen;

  const fusStations: FuselageStation[] = [
    { z: zFromNose(0), yCenter: fusCenterY - fusRad * 0.35, rx: 0.04, ryTop: 0.04, ryBottom: 0.04 },
    { z: zFromNose(noseLen * 0.14), yCenter: fusCenterY - fusRad * 0.26, rx: fusRad * 0.38, ryTop: fusRad * 0.36, ryBottom: fusRad * 0.35 },
    { z: zFromNose(noseLen * 0.36), yCenter: fusCenterY - fusRad * 0.16, rx: fusRad * 0.68, ryTop: fusRad * 0.62, ryBottom: fusRad * 0.64 },
    { z: zFromNose(noseLen * 0.64), yCenter: fusCenterY - fusRad * 0.06, rx: fusRad * 0.90, ryTop: fusRad * 0.85, ryBottom: fusRad * 0.88 },
    { z: zFromNose(noseLen * 0.88), yCenter: fusCenterY - fusRad * 0.01, rx: fusRad * 0.98, ryTop: fusRad * 0.97, ryBottom: fusRad * 0.98 },
    { z: zFromNose(midStart), yCenter: fusCenterY, rx: fusRad, ryTop: fusRad, ryBottom: fusRad * 1.03 },
    { z: zFromNose((midStart + midEnd) * 0.5), yCenter: fusCenterY, rx: fusRad, ryTop: fusRad, ryBottom: fusRad * 1.03 },
    { z: zFromNose(midEnd), yCenter: fusCenterY, rx: fusRad, ryTop: fusRad, ryBottom: fusRad * 1.03 },
    { z: zFromNose(midEnd + tailLen * 0.32), yCenter: fusCenterY + fusRad * 0.12, rx: fusRad * 0.84, ryTop: fusRad * 0.84, ryBottom: fusRad * 0.82 },
    { z: zFromNose(midEnd + tailLen * 0.65), yCenter: fusCenterY + fusRad * 0.34, rx: fusRad * 0.52, ryTop: fusRad * 0.52, ryBottom: fusRad * 0.48 },
    { z: zFromNose(midEnd + tailLen * 0.90), yCenter: fusCenterY + fusRad * 0.52, rx: fusRad * 0.22, ryTop: fusRad * 0.24, ryBottom: fusRad * 0.22 },
    { z: zFromNose(fusLen), yCenter: fusCenterY + fusRad * 0.58, rx: 0.06, ryTop: 0.07, ryBottom: 0.07 },
  ];

  const fusGeo = trackGeo(buildFuselageLoft(fusStations, options.showCabinCutaway, 36));
  const fusMesh = new THREE.Mesh(
    fusGeo,
    options.showCabinCutaway ? materials.fuselageCutaway : materials.fuselage
  );
  addTechEdges(fusMesh, 28);
  fuselageGroup.add(fusMesh);

  // Wing-body belly fairing
  const fairingGeo = trackGeo(new THREE.BoxGeometry(fusRad * 1.85, fusRad * 0.48, g.rootChordM * 1.18));
  const fairingMesh = new THREE.Mesh(fairingGeo, materials.fuselage);
  fairingMesh.position.set(0, fusCenterY - fusRad * 0.88, zFromNose(stab.wingAcPosM + 0.1 * g.rootChordM));
  fairingMesh.scale.set(1, 0.72, 1);
  fuselageGroup.add(fairingMesh);

  // Cockpit Windscreen (6-pane wrap-around flight deck glazing)
  const cockpitZ = zFromNose(noseLen * 0.52);
  const cockpitY = fusCenterY + fusRad * 0.48;
  for (const side of [-1, 1]) {
    const paneCenter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(fusRad * 0.48, 0.46, 0.92)),
      materials.cockpitGlass
    );
    paneCenter.position.set(side * fusRad * 0.28, cockpitY, cockpitZ);
    paneCenter.rotation.set(0.42, side * 0.32, -side * 0.18);
    fuselageGroup.add(paneCenter);

    const paneSide = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.40, 0.86)),
      materials.cockpitGlass
    );
    paneSide.position.set(side * fusRad * 0.74, cockpitY - 0.06, cockpitZ - 0.65);
    paneSide.rotation.set(0.12, side * 0.52, -side * 0.24);
    fuselageGroup.add(paneSide);
  }

  // Passenger Windows along Cabin (InstancedMesh for optimal draw-call performance)
  const windowCountPerSide = Math.max(8, Math.min(24, Math.round(params.cabinLengthM / 1.1)));
  const sidesToRender = options.showCabinCutaway ? [-1] : [-1, 1];
  const winGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.34, 0.24));
  const winInst = new THREE.InstancedMesh(
    winGeo,
    materials.cabinWindow,
    windowCountPerSide * sidesToRender.length
  );
  const dummy = new THREE.Object3D();
  let winIdx = 0;
  for (let i = 0; i < windowCountPerSide; i++) {
    const t = i / Math.max(1, windowCountPerSide - 1);
    const zPos = zFromNose(midStart + 1.4 + t * (params.cabinLengthM - 1.2));
    for (const side of sidesToRender) {
      dummy.position.set(side * (fusRad * 0.985), fusCenterY + fusRad * 0.16, zPos);
      dummy.rotation.set(0, 0, -side * 0.12);
      dummy.updateMatrix();
      winInst.setMatrixAt(winIdx++, dummy.matrix);
    }
  }
  winInst.instanceMatrix.needsUpdate = true;
  winInst.computeBoundingSphere();
  fuselageGroup.add(winInst);

  registerComponentGroup(fuselageGroup, 'fuselage', interactables);
  fuselageGroup.visible = isVisible('fuselage');
  root.add(fuselageGroup);

  // ---------------------------------------------------------------------------
  // 2. MAIN SWEPT WING + WINGLETS + HIGH-LIFT & CONTROL SURFACES
  // ---------------------------------------------------------------------------
  const mainWingGroup = new THREE.Group();
  const wingletsGroup = new THREE.Group();
  const controlSurfacesGroup = new THREE.Group();

  const halfSpan = g.wingspanM / 2;
  const wingLeAtRootZ = zFromNose(stab.macLeadingEdgePosM - 0.15 * g.rootChordM);
  const sweepTan = Math.tan((params.wingSweepDeg * Math.PI) / 180);
  const dihedralTan = Math.tan((params.wingDihedralDeg * Math.PI) / 180);
  const wingRootY = fusCenterY - fusRad * 0.62;

  const wingSpanBreakX = Math.max(fusRad + 1.5, halfSpan * 0.34);

  for (const side of [-1, 1]) {
    // Cranked trailing edge inboard (matches PDF Fig 4.7a & Fig 4.11)
    const rootChordLocal = g.rootChordM * 1.12;
    const breakChord = g.rootChordM * (1 - 0.28 * (wingSpanBreakX / halfSpan));
    const tipChord = g.tipChordM;

    const stations: WingStation[] = [
      {
        spanCoord: 0,
        leZ: wingLeAtRootZ,
        yOffset: wingRootY,
        chord: rootChordLocal,
        thicknessRatio: Math.min(0.18, params.wingThicknessRatio * 1.32),
        twistDeg: params.wingIncidenceDeg,
      },
      {
        spanCoord: side * (fusRad * 0.92),
        leZ: wingLeAtRootZ - sweepTan * fusRad * 0.92,
        yOffset: wingRootY + dihedralTan * fusRad * 0.92,
        chord: rootChordLocal * 0.96,
        thicknessRatio: Math.min(0.17, params.wingThicknessRatio * 1.25),
        twistDeg: params.wingIncidenceDeg,
      },
      {
        spanCoord: side * wingSpanBreakX,
        leZ: wingLeAtRootZ - sweepTan * wingSpanBreakX,
        yOffset: wingRootY + dihedralTan * wingSpanBreakX,
        chord: breakChord,
        thicknessRatio: params.wingThicknessRatio * 1.08,
        twistDeg: params.wingIncidenceDeg - 0.8,
      },
      {
        spanCoord: side * halfSpan * 0.96,
        leZ: wingLeAtRootZ - sweepTan * (halfSpan * 0.96),
        yOffset: wingRootY + dihedralTan * (halfSpan * 0.96),
        chord: tipChord,
        thicknessRatio: Math.max(0.06, params.wingThicknessRatio * 0.88),
        twistDeg: params.wingIncidenceDeg - 2.2,
      },
    ];

    const orderedStations = side > 0 ? stations : [...stations].reverse();
    const wingGeo = trackGeo(buildLoftedAirfoilSurface(orderedStations, 0.02, false));
    const wingMesh = new THREE.Mesh(wingGeo, materials.wing);
    addTechEdges(wingMesh, 24);
    mainWingGroup.add(wingMesh);

    // Blended Winglet at wingtip
    const tipX = side * halfSpan * 0.96;
    const tipY = wingRootY + dihedralTan * (halfSpan * 0.96);
    const tipZ = wingLeAtRootZ - sweepTan * (halfSpan * 0.96);
    const wlHeight = Math.max(1.4, g.wingspanM * 0.042);

    const wlStations: WingStation[] = [
      { spanCoord: 0, leZ: tipZ, yOffset: tipX, chord: tipChord * 0.92, thicknessRatio: 0.09 },
      { spanCoord: wlHeight * 0.45, leZ: tipZ - wlHeight * 0.35, yOffset: tipX + side * wlHeight * 0.14, chord: tipChord * 0.65, thicknessRatio: 0.08 },
      { spanCoord: wlHeight, leZ: tipZ - wlHeight * 0.78, yOffset: tipX + side * wlHeight * 0.28, chord: tipChord * 0.38, thicknessRatio: 0.07 },
    ];
    // Build winglet using vertical loft shifted to wingtip
    const wlGeo = trackGeo(buildLoftedAirfoilSurface(wlStations, 0.005, true));
    wlGeo.translate(0, tipY - 0.03, 0);
    const wlMesh = new THREE.Mesh(wlGeo, materials.winglet);
    addTechEdges(wlMesh, 24);
    wingletsGroup.add(wlMesh);

    // Trailing-edge Flaps & Aileron accents (Control Surfaces group)
    const flapGeo = trackGeo(new THREE.BoxGeometry((wingSpanBreakX - fusRad) * 0.85, 0.09, breakChord * 0.24));
    const innerFlap = new THREE.Mesh(flapGeo, materials.controlSurface);
    const midFlapX = side * (fusRad + (wingSpanBreakX - fusRad) * 0.5);
    innerFlap.position.set(
      midFlapX,
      wingRootY + dihedralTan * Math.abs(midFlapX) - 0.06,
      wingLeAtRootZ - sweepTan * Math.abs(midFlapX) - breakChord * 0.86
    );
    innerFlap.rotation.y = -side * (params.wingSweepDeg * 0.35 * Math.PI) / 180;
    controlSurfacesGroup.add(innerFlap);

    const aileronSpan = (halfSpan * 0.95 - wingSpanBreakX) * 0.42;
    const aileronX = side * (halfSpan * 0.76);
    const aileronChord = tipChord * 1.4;
    const aileronGeo = trackGeo(new THREE.BoxGeometry(aileronSpan, 0.06, aileronChord * 0.26));
    const aileronMesh = new THREE.Mesh(aileronGeo, materials.controlSurface);
    aileronMesh.position.set(
      aileronX,
      wingRootY + dihedralTan * Math.abs(aileronX) - 0.03,
      wingLeAtRootZ - sweepTan * Math.abs(aileronX) - aileronChord * 0.86
    );
    aileronMesh.rotation.y = -side * sweepTan * 0.85;
    controlSurfacesGroup.add(aileronMesh);
  }

  registerComponentGroup(mainWingGroup, 'mainWing', interactables);
  mainWingGroup.visible = isVisible('mainWing');
  root.add(mainWingGroup);

  registerComponentGroup(wingletsGroup, 'winglets', interactables);
  wingletsGroup.visible = isVisible('winglets');
  root.add(wingletsGroup);

  // ---------------------------------------------------------------------------
  // 3. FORWARD CANARD (Three-Surface & Braced-Canard configurations)
  // ---------------------------------------------------------------------------
  const canardGroup = new THREE.Group();
  if (g.canardSpanM > 0.5) {
    const canHalf = g.canardSpanM / 2;
    const canLeZ = zFromNose(stab.canardAcPosM - 0.25 * g.canardRootChordM);
    const canY = fusCenterY + fusRad * 0.05;
    const canSweepTan = Math.tan((16 * Math.PI) / 180);

    for (const side of [-1, 1]) {
      const st: WingStation[] = [
        {
          spanCoord: 0,
          leZ: canLeZ,
          yOffset: canY,
          chord: g.canardRootChordM,
          thicknessRatio: 0.10,
          twistDeg: params.canardIncidenceDeg,
        },
        {
          spanCoord: side * canHalf,
          leZ: canLeZ - canSweepTan * canHalf,
          yOffset: canY + 0.08,
          chord: g.canardTipChordM,
          thicknessRatio: 0.085,
          twistDeg: params.canardIncidenceDeg,
        },
      ];
      const ordered = side > 0 ? st : [...st].reverse();
      const cGeo = trackGeo(buildLoftedAirfoilSurface(ordered, 0.015, false));
      const cMesh = new THREE.Mesh(cGeo, materials.canard);
      addTechEdges(cMesh, 24);
      canardGroup.add(cMesh);
    }
  }
  registerComponentGroup(canardGroup, 'canard', interactables);
  canardGroup.visible = isVisible('canard') && g.canardSpanM > 0.5;
  root.add(canardGroup);

  // ---------------------------------------------------------------------------
  // 4. VERTICAL TAIL FIN & RUDDER
  // ---------------------------------------------------------------------------
  const verticalFinGroup = new THREE.Group();
  const vFinBaseY = fusCenterY + fusRad * 0.55;
  const vFinLeZ = zFromNose(fusLen * 0.84);
  const vFinSweepTan = Math.tan((34 * Math.PI) / 180);

  const vStations: WingStation[] = [
    {
      spanCoord: vFinBaseY,
      leZ: vFinLeZ,
      yOffset: 0,
      chord: g.vFinRootChordM,
      thicknessRatio: 0.10,
    },
    {
      spanCoord: vFinBaseY + g.vFinHeightM,
      leZ: vFinLeZ - vFinSweepTan * g.vFinHeightM,
      yOffset: 0,
      chord: g.vFinTipChordM,
      thicknessRatio: 0.09,
    },
  ];
  const vGeo = trackGeo(buildLoftedAirfoilSurface(vStations, 0, true));
  const vMesh = new THREE.Mesh(vGeo, materials.verticalFin);
  addTechEdges(vMesh, 24);
  verticalFinGroup.add(vMesh);

  // Dorsal fin fillet
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.lineTo(g.vFinRootChordM * 0.8, 0);
  dorsalShape.lineTo(g.vFinRootChordM * 0.15, g.vFinHeightM * 0.25);
  dorsalShape.closePath();
  const dorsalGeo = trackGeo(
    new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 })
  );
  dorsalGeo.rotateY(Math.PI / 2);
  const dorsalMesh = new THREE.Mesh(dorsalGeo, materials.verticalFin);
  dorsalMesh.position.set(-0.07, vFinBaseY, vFinLeZ + g.vFinRootChordM * 0.45);
  verticalFinGroup.add(dorsalMesh);

  // Rudder strip (control surfaces)
  const rudderGeo = trackGeo(new THREE.BoxGeometry(0.11, g.vFinHeightM * 0.85, g.vFinTipChordM * 0.38));
  const rudderMesh = new THREE.Mesh(rudderGeo, materials.controlSurface);
  rudderMesh.position.set(
    0,
    vFinBaseY + g.vFinHeightM * 0.5,
    vFinLeZ - vFinSweepTan * g.vFinHeightM * 0.5 - g.vFinRootChordM * 0.72
  );
  rudderMesh.rotation.x = 0.45;
  controlSurfacesGroup.add(rudderMesh);

  registerComponentGroup(verticalFinGroup, 'verticalFin', interactables);
  verticalFinGroup.visible = isVisible('verticalFin');
  root.add(verticalFinGroup);

  // ---------------------------------------------------------------------------
  // 5. HORIZONTAL TAIL STABILIZER (T-Tail / Cruciform) & ELEVATORS
  // ---------------------------------------------------------------------------
  const hTailGroup = new THREE.Group();
  if (g.hTailSpanM > 0.5) {
    const htHalf = g.hTailSpanM / 2;
    const htY = vFinBaseY + g.vFinHeightM * 0.96; // T-tail arrangement as in Fig 4.11
    const htLeZ = vFinLeZ - vFinSweepTan * g.vFinHeightM * 0.92;
    const htSweepTan = Math.tan((26 * Math.PI) / 180);

    for (const side of [-1, 1]) {
      const st: WingStation[] = [
        {
          spanCoord: 0,
          leZ: htLeZ,
          yOffset: htY,
          chord: g.hTailRootChordM,
          thicknessRatio: 0.095,
          twistDeg: params.horizontalTailIncidenceDeg,
        },
        {
          spanCoord: side * htHalf,
          leZ: htLeZ - htSweepTan * htHalf,
          yOffset: htY - 0.12, // slight anhedral typical on T-tails
          chord: g.hTailTipChordM,
          thicknessRatio: 0.085,
          twistDeg: params.horizontalTailIncidenceDeg,
        },
      ];
      const ordered = side > 0 ? st : [...st].reverse();
      const htGeo = trackGeo(buildLoftedAirfoilSurface(ordered, -0.01, false));
      const htMesh = new THREE.Mesh(htGeo, materials.horizontalTail);
      addTechEdges(htMesh, 24);
      hTailGroup.add(htMesh);

      // Elevator accent
      const elevGeo = trackGeo(new THREE.BoxGeometry(htHalf * 0.78, 0.06, g.hTailTipChordM * 0.34));
      const elevMesh = new THREE.Mesh(elevGeo, materials.controlSurface);
      elevMesh.position.set(
        side * htHalf * 0.5,
        htY - 0.06,
        htLeZ - htSweepTan * htHalf * 0.5 - g.hTailRootChordM * 0.74
      );
      elevMesh.rotation.y = -side * 0.4;
      controlSurfacesGroup.add(elevMesh);
    }
  }
  registerComponentGroup(hTailGroup, 'horizontalTail', interactables);
  hTailGroup.visible = isVisible('horizontalTail') && g.hTailSpanM > 0.5;
  root.add(hTailGroup);

  registerComponentGroup(controlSurfacesGroup, 'controlSurfaces', interactables);
  controlSurfacesGroup.visible = isVisible('controlSurfaces');
  root.add(controlSurfacesGroup);

  // ---------------------------------------------------------------------------
  // 6. TWIN REAR-MOUNTED TURBOFAN ENGINES (Lathe Nacelle, Pylons, Fans, Exhaust)
  // ---------------------------------------------------------------------------
  const enginesGroup = new THREE.Group();
  const engR = params.engineDiameterM / 2;
  const engL = params.engineLengthM * 1.45; // Visual full nacelle length including cowl + nozzle
  const engCenterZ = zFromNose(params.engineLongitudinalPosFrac * fusLen);

  // Lathe profile for smooth turbofan cowl
  const cowlPts = [
    new THREE.Vector2(engR * 0.72, engL * 0.5),
    new THREE.Vector2(engR * 0.88, engL * 0.48),
    new THREE.Vector2(engR * 1.0, engL * 0.30),
    new THREE.Vector2(engR * 1.02, 0),
    new THREE.Vector2(engR * 0.92, -engL * 0.34),
    new THREE.Vector2(engR * 0.74, -engL * 0.50),
    new THREE.Vector2(engR * 0.68, -engL * 0.50),
    new THREE.Vector2(engR * 0.72, engL * 0.44),
  ];
  const cowlGeo = trackGeo(new THREE.LatheGeometry(cowlPts, 28));
  cowlGeo.rotateX(Math.PI / 2);

  const lipGeo = trackGeo(new THREE.TorusGeometry(engR * 0.81, engR * 0.11, 12, 28));
  const corePlugGeo = trackGeo(new THREE.ConeGeometry(engR * 0.42, engL * 0.42, 20));
  corePlugGeo.rotateX(-Math.PI / 2);
  const spinnerGeo = trackGeo(new THREE.ConeGeometry(engR * 0.25, engR * 0.45, 16));
  spinnerGeo.rotateX(Math.PI / 2);
  const fanBackGeo = trackGeo(new THREE.CircleGeometry(engR * 0.75, 24));
  const bladeGeo = trackGeo(new THREE.BoxGeometry(engR * 0.55, 0.03, 0.14));

  const engineOffsets =
    params.numEngines === 1
      ? [{ x: 0, y: fusCenterY + fusRad + engR * 1.15 }]
      : params.configuration === 'conventional-wing'
        ? [
            { x: -halfSpan * 0.34, y: wingRootY - engR * 0.55 },
            { x: halfSpan * 0.34, y: wingRootY - engR * 0.55 },
          ]
        : [
            { x: -(fusRad + engR * 1.15), y: fusCenterY + fusRad * 0.55 },
            { x: fusRad + engR * 1.15, y: fusCenterY + fusRad * 0.55 },
          ];

  const engineActualZ =
    params.configuration === 'conventional-wing'
      ? wingLeAtRootZ - sweepTan * (halfSpan * 0.34)
      : engCenterZ;

  for (const offset of engineOffsets) {
    const nac = new THREE.Group();
    nac.position.set(offset.x, offset.y, engineActualZ);

    const cowlMesh = new THREE.Mesh(cowlGeo, materials.nacelleOuter);
    addTechEdges(cowlMesh, 26);
    nac.add(cowlMesh);

    const lipMesh = new THREE.Mesh(lipGeo, materials.nacelleInlet);
    lipMesh.position.z = engL * 0.46;
    nac.add(lipMesh);

    const plugMesh = new THREE.Mesh(corePlugGeo, materials.nacelleExhaust);
    plugMesh.position.z = -engL * 0.54;
    nac.add(plugMesh);

    const fanBack = new THREE.Mesh(fanBackGeo, materials.nacelleExhaust);
    fanBack.position.z = engL * 0.24;
    nac.add(fanBack);

    const spinner = new THREE.Mesh(spinnerGeo, materials.nacelleInlet);
    spinner.position.z = engL * 0.32;
    nac.add(spinner);

    // 18 fan blades
    for (let b = 0; b < 18; b++) {
      const ang = (b / 18) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, materials.nacelleInlet);
      blade.position.set(
        Math.cos(ang) * engR * 0.48,
        Math.sin(ang) * engR * 0.48,
        engL * 0.27
      );
      blade.rotation.z = ang;
      blade.rotation.y = 0.35;
      nac.add(blade);
    }

    // Pylon connecting engine to fuselage or wing
    if (params.configuration !== 'conventional-wing' && offset.x !== 0) {
      const side = Math.sign(offset.x);
      const pylonGeo = trackGeo(new THREE.BoxGeometry(engR * 1.0, 0.22, engL * 0.62));
      const pylon = new THREE.Mesh(pylonGeo, materials.fuselage);
      pylon.position.set(-side * (engR * 0.85), -engR * 0.22, 0);
      pylon.rotation.z = side * 0.28;
      nac.add(pylon);
    } else if (params.configuration === 'conventional-wing') {
      const pylonGeo = trackGeo(new THREE.BoxGeometry(0.24, engR * 0.9, engL * 0.55));
      const pylon = new THREE.Mesh(pylonGeo, materials.wing);
      pylon.position.set(0, engR * 0.72, -engL * 0.1);
      nac.add(pylon);
    }

    enginesGroup.add(nac);
  }
  registerComponentGroup(enginesGroup, 'engines', interactables);
  enginesGroup.visible = isVisible('engines');
  root.add(enginesGroup);

  // ---------------------------------------------------------------------------
  // 7. RETRACTABLE TRICYCLE LANDING GEAR (Grounded at y = 0)
  // ---------------------------------------------------------------------------
  const gearGroup = new THREE.Group();
  const noseGearZ = zFromNose(fusLen * 0.14);
  const mainGearZ = noseGearZ - g.wheelbaseM;
  const halfTrack = g.trackM / 2;

  const buildBogie = (x: number, z: number, topY: number, wheelR: number, isNose: boolean) => {
    const bogie = new THREE.Group();
    const strutHeight = Math.max(0.5, topY - wheelR);
    const strutGeo = trackGeo(new THREE.CylinderGeometry(isNose ? 0.09 : 0.13, isNose ? 0.08 : 0.11, strutHeight, 12));
    const strut = new THREE.Mesh(strutGeo, materials.landingGearStrut);
    strut.position.set(x, wheelR + strutHeight / 2, z);
    bogie.add(strut);

    // Drag brace
    const braceGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.04, strutHeight * 0.85, 8));
    const brace = new THREE.Mesh(braceGeo, materials.landingGearStrut);
    brace.position.set(x, wheelR + strutHeight * 0.55, z + (isNose ? -0.35 : 0.42));
    brace.rotation.x = isNose ? 0.42 : -0.42;
    bogie.add(brace);

    // Axle
    const axleGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, isNose ? 0.55 : 0.82, 10));
    axleGeo.rotateZ(Math.PI / 2);
    const axle = new THREE.Mesh(axleGeo, materials.landingGearStrut);
    axle.position.set(x, wheelR, z);
    bogie.add(axle);

    const tireGeo = trackGeo(new THREE.CylinderGeometry(wheelR, wheelR, isNose ? 0.18 : 0.28, 20));
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = trackGeo(new THREE.CylinderGeometry(wheelR * 0.52, wheelR * 0.52, isNose ? 0.20 : 0.30, 16));
    hubGeo.rotateZ(Math.PI / 2);

    const offsetsX = isNose ? [-0.20, 0.20] : [-0.30, 0.30];
    for (const wx of offsetsX) {
      const tire = new THREE.Mesh(tireGeo, materials.tireRubber);
      tire.position.set(x + wx, wheelR, z);
      bogie.add(tire);

      const hub = new THREE.Mesh(hubGeo, materials.landingGearStrut);
      hub.position.set(x + wx, wheelR, z);
      bogie.add(hub);
    }

    return bogie;
  };

  gearGroup.add(buildBogie(0, noseGearZ, fusCenterY - fusRad * 0.78, 0.36, true));
  gearGroup.add(buildBogie(-halfTrack, mainGearZ, wingRootY + dihedralTan * halfTrack, 0.52, false));
  gearGroup.add(buildBogie(halfTrack, mainGearZ, wingRootY + dihedralTan * halfTrack, 0.52, false));

  registerComponentGroup(gearGroup, 'landingGear', interactables);
  gearGroup.visible = isVisible('landingGear');
  root.add(gearGroup);

  // ---------------------------------------------------------------------------
  // 8. WING INTEGRAL FUEL TANKS VISUALIZATION
  // ---------------------------------------------------------------------------
  const fuelTanksGroup = new THREE.Group();
  for (const side of [-1, 1]) {
    const tankStart = fusRad * 1.05;
    const tankEnd = halfSpan * 0.74;
    const tStations: WingStation[] = [
      {
        spanCoord: side * tankStart,
        leZ: wingLeAtRootZ - sweepTan * tankStart - g.rootChordM * 0.18,
        yOffset: wingRootY + dihedralTan * tankStart,
        chord: g.rootChordM * 0.52,
        thicknessRatio: params.wingThicknessRatio * 0.78,
      },
      {
        spanCoord: side * tankEnd,
        leZ: wingLeAtRootZ - sweepTan * tankEnd - g.tipChordM * 0.24,
        yOffset: wingRootY + dihedralTan * tankEnd,
        chord: (g.rootChordM * 0.48 + g.tipChordM) * 0.42,
        thicknessRatio: params.wingThicknessRatio * 0.65,
      },
    ];
    const ordered = side > 0 ? tStations : [...tStations].reverse();
    const tankGeo = trackGeo(buildLoftedAirfoilSurface(ordered, 0.01, false));
    const tankMesh = new THREE.Mesh(tankGeo, materials.fuelTank);
    fuelTanksGroup.add(tankMesh);
  }
  registerComponentGroup(fuelTanksGroup, 'fuelTanks', interactables);
  fuelTanksGroup.visible = options.showFuelTanks || options.isolatedComponent === 'fuelTanks' || options.visibility.fuelTanks;
  root.add(fuelTanksGroup);

  // ---------------------------------------------------------------------------
  // 9. INTERNAL CABIN CUTAWAY (Seats, Floor, Galleys, Cargo Hold)
  // ---------------------------------------------------------------------------
  const cabinGroup = new THREE.Group();
  const floorGeo = trackGeo(new THREE.BoxGeometry(fusRad * 1.82, 0.12, params.cabinLengthM + 3.5));
  const floorMesh = new THREE.Mesh(floorGeo, materials.cabinFloor);
  floorMesh.position.set(0, fusCenterY - fusRad * 0.22, zFromNose(midStart + params.cabinLengthM * 0.5));
  cabinGroup.add(floorMesh);

  // Seat rows (InstancedMesh)
  const seatRows = Math.max(8, Math.min(28, cabin.computedSeatRows));
  const seatsPerRow = cabin.seatsAbreast;
  const totalSeats = seatRows * seatsPerRow;
  const seatGeo = trackGeo(new THREE.BoxGeometry(cabin.seatWidthM * 0.85, 0.72, 0.58));
  const seatInst = new THREE.InstancedMesh(seatGeo, materials.cabinSeat, totalSeats);

  const halfCabin = (cabin.cabinInternalWidthM - 0.2) / 2;
  const aisleHalf = cabin.aisleWidthM / 2;
  const leftSeats = Math.floor(seatsPerRow / 2);
  const rightSeats = seatsPerRow - leftSeats;

  let sIdx = 0;
  for (let r = 0; r < seatRows; r++) {
    const zPos = zFromNose(midStart + 1.2 + r * params.seatPitchM);
    for (let l = 0; l < leftSeats; l++) {
      const xPos = -aisleHalf - cabin.seatWidthM * (0.5 + l);
      dummy.position.set(Math.max(-halfCabin + 0.3, xPos), fusCenterY + 0.22, zPos);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      seatInst.setMatrixAt(sIdx++, dummy.matrix);
    }
    for (let rt = 0; rt < rightSeats; rt++) {
      const xPos = aisleHalf + cabin.seatWidthM * (0.5 + rt);
      dummy.position.set(Math.min(halfCabin - 0.3, xPos), fusCenterY + 0.22, zPos);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      seatInst.setMatrixAt(sIdx++, dummy.matrix);
    }
  }
  seatInst.instanceMatrix.needsUpdate = true;
  seatInst.computeBoundingSphere();
  cabinGroup.add(seatInst);

  // Galley / Lavatory Service Monuments
  const svcGeo = trackGeo(new THREE.BoxGeometry(fusRad * 0.72, 1.45, 1.1));
  for (const zSvc of [zFromNose(midStart + 0.2), zFromNose(midStart + params.cabinLengthM + 1.5)]) {
    const svc = new THREE.Mesh(svcGeo, materials.cabinService);
    svc.position.set(-fusRad * 0.48, fusCenterY + 0.55, zSvc);
    cabinGroup.add(svc);
  }

  registerComponentGroup(cabinGroup, 'cabinInterior', interactables);
  cabinGroup.visible =
    options.showCabinCutaway ||
    options.isolatedComponent === 'cabinInterior' ||
    options.visibility.cabinInterior;
  root.add(cabinGroup);

  // ---------------------------------------------------------------------------
  // 10. CG MARKER & MEAN AERODYNAMIC CHORD (MAC) OVERLAYS
  // ---------------------------------------------------------------------------
  if (options.showCgAndMac) {
    const overlayGroup = new THREE.Group();
    const cgZ = zFromNose(stab.cgPosM);
    const cgGeo = trackGeo(new THREE.OctahedronGeometry(0.55, 0));
    const cgMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: false })
    );
    const cgMarker = new THREE.Mesh(cgGeo, cgMat);
    cgMarker.position.set(0, fusCenterY + fusRad + 0.9, cgZ);
    overlayGroup.add(cgMarker);

    // Vertical drop stem from marker to fuselage CG
    const stemGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.04, fusRad + 0.9, 8));
    const stemMesh = new THREE.Mesh(stemGeo, cgMat);
    stemMesh.position.set(0, fusCenterY + (fusRad + 0.9) * 0.5, cgZ);
    overlayGroup.add(stemMesh);

    // MAC Bar along starboard wing at y = macSpanPosM
    const macX = g.macSpanPosM;
    const macLeZ = wingLeAtRootZ - sweepTan * macX;
    const macY = wingRootY + dihedralTan * macX + 0.45;
    const macLinePts = [
      new THREE.Vector3(macX, macY, macLeZ),
      new THREE.Vector3(macX, macY, macLeZ - g.macM),
    ];
    const macLineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(macLinePts));
    const macMat = trackMat(new THREE.LineBasicMaterial({ color: 0x10b981 }));
    overlayGroup.add(new THREE.Line(macLineGeo, macMat));

    // 25% MAC cross tick
    const qcZ = macLeZ - 0.25 * g.macM;
    const qcPts = [
      new THREE.Vector3(0, macY, qcZ),
      new THREE.Vector3(macX + 1.2, macY, qcZ),
    ];
    const qcGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(qcPts));
    const qcMat = trackMat(new THREE.LineBasicMaterial({ color: 0x38bdf8 }));
    overlayGroup.add(new THREE.Line(qcGeo, qcMat));

    root.add(overlayGroup);
  }

  // Highlight selected component subtly
  if (options.selectedComponent) {
    const groups: Record<AircraftComponentId, THREE.Group> = {
      fuselage: fuselageGroup,
      mainWing: mainWingGroup,
      winglets: wingletsGroup,
      canard: canardGroup,
      horizontalTail: hTailGroup,
      verticalFin: verticalFinGroup,
      engines: enginesGroup,
      landingGear: gearGroup,
      controlSurfaces: controlSurfacesGroup,
      fuelTanks: fuelTanksGroup,
      cabinInterior: cabinGroup,
    };
    const selGroup = groups[options.selectedComponent];
    if (selGroup && selGroup.visible) {
      const box = new THREE.Box3().setFromObject(selGroup);
      if (!box.isEmpty()) {
        const helper = new THREE.Box3Helper(box, new THREE.Color(0x60a5fa));
        root.add(helper);
      }
    }
  }

  return {
    root,
    interactables,
    componentGroups: {
      fuselage: fuselageGroup,
      mainWing: mainWingGroup,
      winglets: wingletsGroup,
      canard: canardGroup,
      horizontalTail: hTailGroup,
      verticalFin: verticalFinGroup,
      engines: enginesGroup,
      landingGear: gearGroup,
      controlSurfaces: controlSurfacesGroup,
      fuelTanks: fuelTanksGroup,
      cabinInterior: cabinGroup,
    },
    disposeGeometries: () => {
      createdGeometries.forEach((geo) => geo.dispose());
      createdMaterials.forEach((mat) => mat.dispose());
    },
  };
}
