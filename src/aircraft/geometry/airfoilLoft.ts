import * as THREE from 'three';

/**
 * Generates a NACA-like supercritical / natural laminar flow airfoil profile
 * normalized to chord c = 1 (x in [0, 1], LE at 0, TE at 1).
 */
export function generateAirfoilProfile(
  thicknessRatio: number,
  camber = 0.018,
  pointsPerSide = 18
): { x: number; y: number }[] {
  const tc = Math.max(0.04, Math.min(0.22, thicknessRatio));
  const upper: { x: number; y: number }[] = [];
  const lower: { x: number; y: number }[] = [];

  for (let i = 0; i <= pointsPerSide; i++) {
    // Cosine clustering for smooth leading edge resolution
    const beta = (i / pointsPerSide) * Math.PI;
    const xc = 0.5 * (1 - Math.cos(beta));

    // NACA 4-digit thickness distribution (blunt LE, crisp TE)
    const yt =
      5 *
      tc *
      (0.2969 * Math.sqrt(xc) -
        0.126 * xc -
        0.3516 * xc * xc +
        0.2843 * xc * xc * xc -
        0.1036 * xc * xc * xc * xc);

    // Subtle supercritical camber (peak near 45% chord, slight reflex aft)
    const yc = camber * 4 * xc * (1 - xc) * (0.85 + 0.3 * xc);

    upper.push({ x: xc, y: yc + yt });
    lower.push({ x: xc, y: yc - yt });
  }

  // Loop around airfoil: TE -> upper -> LE -> lower -> TE
  const ring: { x: number; y: number }[] = [];
  for (let i = pointsPerSide; i >= 0; i--) {
    ring.push(upper[i]);
  }
  for (let i = 1; i <= pointsPerSide; i++) {
    ring.push(lower[i]);
  }
  return ring;
}

export interface WingStation {
  spanCoord: number; // X coordinate (m) for horizontal surface, or Y for vertical
  leZ: number; // Z coordinate of leading edge (m, +Z is forward)
  yOffset: number; // Vertical offset (dihedral/height, m)
  chord: number; // Local chord (m)
  thicknessRatio: number; // t/c
  twistDeg?: number; // Local incidence/washout
}

/**
 * Builds a smooth lofted BufferGeometry between spanwise airfoil stations.
 * Aircraft convention: +Z = forward (nose), +Y = up, +X = starboard.
 */
export function buildLoftedAirfoilSurface(
  stations: WingStation[],
  camber = 0.018,
  isVertical = false
): THREE.BufferGeometry {
  const ptsPerSide = 16;
  const profileTemplate = generateAirfoilProfile(0.11, camber, ptsPerSide);
  const ringLen = profileTemplate.length; // 2 * ptsPerSide + 1

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < stations.length; s++) {
    const st = stations[s];
    const prof = generateAirfoilProfile(st.thicknessRatio, camber, ptsPerSide);
    const twistRad = ((st.twistDeg ?? 0) * Math.PI) / 180;
    const cosT = Math.cos(twistRad);
    const sinT = Math.sin(twistRad);
    const uSpan = s / Math.max(1, stations.length - 1);

    for (let p = 0; p < ringLen; p++) {
      // Airfoil local coords: cx from 0 (LE) to chord (TE), cy vertical thickness
      const cx = prof[p].x * st.chord;
      const cy = prof[p].y * st.chord;

      // Rotate by twist around 25% chord
      const pivot = 0.25 * st.chord;
      const dx = cx - pivot;
      const rotZ = pivot + dx * cosT - cy * sinT;
      const rotY = dx * sinT + cy * cosT;

      if (isVertical) {
        // Vertical fin: spanCoord is Y (up), thickness along X, chord along Z (LE forward at leZ)
        positions.push(rotY + st.yOffset, st.spanCoord, st.leZ - rotZ);
      } else {
        // Horizontal surface: spanCoord is X, chord along Z (LE forward at leZ, TE aft)
        positions.push(st.spanCoord, st.yOffset + rotY, st.leZ - rotZ);
      }

      uvs.push(uSpan, p / (ringLen - 1));
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    const rowA = s * ringLen;
    const rowB = (s + 1) * ringLen;
    for (let p = 0; p < ringLen - 1; p++) {
      const a0 = rowA + p;
      const a1 = rowA + p + 1;
      const b0 = rowB + p;
      const b1 = rowB + p + 1;
      indices.push(a0, b0, a1);
      indices.push(a1, b0, b1);
    }
  }

  // Cap root and tip ends
  const addCap = (stationIdx: number, flip: boolean) => {
    const base = stationIdx * ringLen;
    const centerIdx = positions.length / 3;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let p = 0; p < ringLen - 1; p++) {
      cx += positions[(base + p) * 3];
      cy += positions[(base + p) * 3 + 1];
      cz += positions[(base + p) * 3 + 2];
    }
    const n = ringLen - 1;
    positions.push(cx / n, cy / n, cz / n);
    uvs.push(stationIdx === 0 ? 0 : 1, 0.5);

    for (let p = 0; p < ringLen - 1; p++) {
      const a = base + p;
      const b = base + p + 1;
      if (flip) {
        indices.push(centerIdx, b, a);
      } else {
        indices.push(centerIdx, a, b);
      }
    }
  };

  addCap(0, true);
  addCap(stations.length - 1, false);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface FuselageStation {
  z: number; // Longitudinal position (m, +Z is forward)
  yCenter: number; // Vertical center offset (m)
  rx: number; // Horizontal semi-axis (m)
  ryTop: number; // Upper vertical semi-axis (m)
  ryBottom: number; // Lower vertical semi-axis (m)
}

/**
 * Builds a lofted aerodynamic fuselage BufferGeometry with optional upper-deck
 * cutaway (when cutaway=true, leaves upper-right arc open to show cabin interior).
 */
export function buildFuselageLoft(
  stations: FuselageStation[],
  cutaway = false,
  radialSegments = 36
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // If cutaway is enabled, sweep theta from -15deg to 205deg? Wait:
  // Angle 0 is +X (starboard), PI/2 is +Y (top), PI is -X (port), 3PI/2 is -Y (bottom).
  // Cutaway opens the cabin starboard-top arc (0 to PI/2) along the cabin mid-section.
  const thetaStart = 0;
  const thetaEnd = cutaway ? Math.PI * 1.48 : Math.PI * 2;
  const segs = cutaway ? Math.round(radialSegments * 0.75) : radialSegments;

  for (let s = 0; s < stations.length; s++) {
    const st = stations[s];
    const u = s / (stations.length - 1);
    for (let r = 0; r <= segs; r++) {
      const v = r / segs;
      // Rotate start angle so cutaway opens the starboard upper wall (from top +Y/2 down to +X)
      const theta = cutaway
        ? Math.PI * 0.52 + v * thetaEnd
        : thetaStart + v * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const x = st.rx * cosT;
      const ry = sinT >= 0 ? st.ryTop : st.ryBottom;
      const y = st.yCenter + ry * sinT;
      positions.push(x, y, st.z);
      uvs.push(u, v);
    }
  }

  const rowStride = segs + 1;
  for (let s = 0; s < stations.length - 1; s++) {
    const rowA = s * rowStride;
    const rowB = (s + 1) * rowStride;
    for (let r = 0; r < segs; r++) {
      const a0 = rowA + r;
      const a1 = rowA + r + 1;
      const b0 = rowB + r;
      const b1 = rowB + r + 1;
      indices.push(a0, a1, b0);
      indices.push(a1, b1, b0);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
