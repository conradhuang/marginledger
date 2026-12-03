/**
 * MarginLedger — 100% Client-Side Binary & ASCII STL Mesh Parser
 * Zero server uploads, zero external dependencies.
 * Computes exact signed-tetrahedron volume (cm³), surface area (cm²),
 * bounding box dimensions (mm), and realistic shell + infill filament weight (g).
 */

export const STL_MATERIALS = {
  pla: { name: 'PLA', density: 1.24 },
  petg: { name: 'PETG', density: 1.27 },
  abs: { name: 'ABS', density: 1.04 },
  tpu: { name: 'TPU', density: 1.21 },
  resin: { name: 'Standard Resin', density: 1.15 },
};

/**
 * Determine whether an ArrayBuffer is Binary STL or ASCII STL.
 * Note: Some binary STLs start with "solid" in their 80-byte header, so we check
 * exact binary byte length (84 + triangleCount * 50) first!
 */
export function isBinaryStl(buffer) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < 84) {
    return false;
  }
  const view = new DataView(buffer);
  const triCount = view.getUint32(80, true);
  const expectedLength = 84 + triCount * 50;
  if (expectedLength === buffer.byteLength) {
    return true;
  }
  // Fallback heuristic: decode header and inspect for ASCII STL keywords
  const headerBytes = new Uint8Array(buffer, 0, Math.min(256, buffer.byteLength));
  let headerText = '';
  for (let i = 0; i < headerBytes.length; i++) {
    headerText += String.fromCharCode(headerBytes[i]);
  }
  if (/^\s*solid\b/i.test(headerText) && /facet\s+normal/i.test(headerText)) {
    return false;
  }
  return expectedLength <= buffer.byteLength && triCount > 0;
}

function accumulateTriangle(state, x1, y1, z1, x2, y2, z2, x3, y3, z3) {
  // Signed volume of tetrahedron (0, v1, v2, v3) = (v1 · (v2 × v3)) / 6
  const cx = y2 * z3 - z2 * y3;
  const cy = z2 * x3 - x2 * z3;
  const cz = x2 * y3 - y2 * x3;
  state.signedVol6 += x1 * cx + y1 * cy + z1 * cz;

  // Surface area = 0.5 * ||(v2 - v1) × (v3 - v1)||
  const ux = x2 - x1;
  const uy = y2 - y1;
  const uz = z2 - z1;
  const vx = x3 - x1;
  const vy = y3 - y1;
  const vz = z3 - z1;
  const ax = uy * vz - uz * vy;
  const ay = uz * vx - ux * vz;
  const az = ux * vy - uy * vx;
  state.surfaceAreaMm2 += 0.5 * Math.sqrt(ax * ax + ay * ay + az * az);

  // Bounding box
  const xs = [x1, x2, x3];
  const ys = [y1, y2, y3];
  const zs = [z1, z2, z3];
  for (let i = 0; i < 3; i++) {
    if (xs[i] < state.minX) state.minX = xs[i];
    if (xs[i] > state.maxX) state.maxX = xs[i];
    if (ys[i] < state.minY) state.minY = ys[i];
    if (ys[i] > state.maxY) state.maxY = ys[i];
    if (zs[i] < state.minZ) state.minZ = zs[i];
    if (zs[i] > state.maxZ) state.maxZ = zs[i];
  }
  state.triangles += 1;
}

function finalizeState(state, format) {
  if (state.triangles === 0) {
    throw new Error('No valid triangles found in STL file.');
  }
  const volumeMm3 = Math.abs(state.signedVol6) / 6;
  const volumeCm3 = volumeMm3 / 1000;
  const surfaceAreaCm2 = state.surfaceAreaMm2 / 100;
  const dimX = state.maxX - state.minX;
  const dimY = state.maxY - state.minY;
  const dimZ = state.maxZ - state.minZ;

  return {
    format,
    triangles: state.triangles,
    volumeMm3: Math.round(volumeMm3 * 100) / 100,
    volumeCm3: Math.round(volumeCm3 * 1000) / 1000,
    surfaceAreaCm2: Math.round(surfaceAreaCm2 * 100) / 100,
    dimensionsMm: {
      x: Math.round(dimX * 100) / 100,
      y: Math.round(dimY * 100) / 100,
      z: Math.round(dimZ * 100) / 100,
    },
  };
}

/**
 * Parse a Binary or ASCII STL ArrayBuffer.
 */
export function parseStl(buffer) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength === 0) {
    throw new Error('Empty or invalid STL buffer.');
  }

  const state = {
    signedVol6: 0,
    surfaceAreaMm2: 0,
    triangles: 0,
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity,
  };

  if (isBinaryStl(buffer)) {
    const view = new DataView(buffer);
    const triCount = view.getUint32(80, true);
    const maxReadable = Math.floor((buffer.byteLength - 84) / 50);
    const count = Math.min(triCount, maxReadable);

    let offset = 84;
    for (let i = 0; i < count; i++) {
      // Skip 12 bytes of normal vector
      const vOff = offset + 12;
      const x1 = view.getFloat32(vOff, true);
      const y1 = view.getFloat32(vOff + 4, true);
      const z1 = view.getFloat32(vOff + 8, true);
      const x2 = view.getFloat32(vOff + 12, true);
      const y2 = view.getFloat32(vOff + 16, true);
      const z2 = view.getFloat32(vOff + 20, true);
      const x3 = view.getFloat32(vOff + 24, true);
      const y3 = view.getFloat32(vOff + 28, true);
      const z3 = view.getFloat32(vOff + 32, true);

      accumulateTriangle(state, x1, y1, z1, x2, y2, z2, x3, y3, z3);
      offset += 50;
    }
    return finalizeState(state, 'Binary STL');
  }

  // ASCII STL parsing
  const decoder = new TextDecoder('utf-8');
  const text = decoder.decode(buffer);
  const vertexRegex = /vertex\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)/g;

  const verts = [];
  let match;
  while ((match = vertexRegex.exec(text)) !== null) {
    verts.push(parseFloat(match[1]), parseFloat(match[2]), parseFloat(match[3]));
    if (verts.length === 9) {
      accumulateTriangle(
        state,
        verts[0],
        verts[1],
        verts[2],
        verts[3],
        verts[4],
        verts[5],
        verts[6],
        verts[7],
        verts[8],
      );
      verts.length = 0;
    }
  }
  return finalizeState(state, 'ASCII STL');
}

/**
 * Estimate filament/resin grams from parsed STL geometry + slicer settings.
 * Uses a physical shell + interior infill model:
 *   shellVolume = min(meshVolume, surfaceArea * wallThicknessCm)
 *   interiorVolume = max(0, meshVolume - shellVolume)
 *   effectiveVolume = shellVolume + interiorVolume * (infillPct / 100)
 */
export function estimateFilamentGrams(mesh, options = {}) {
  const materialKey = options.material || 'pla';
  const density = STL_MATERIALS[materialKey]?.density ?? 1.24;
  const infillPct = Math.min(100, Math.max(0, Number(options.infillPct ?? 20)));
  const wallThicknessMm = Math.min(10, Math.max(0.4, Number(options.wallThicknessMm ?? 1.2)));
  const supportOverheadPct = Math.min(60, Math.max(0, Number(options.supportOverheadPct ?? 5)));

  const volCm3 = Math.max(0, Number(mesh.volumeCm3 || 0));
  const areaCm2 = Math.max(0, Number(mesh.surfaceAreaCm2 || 0));
  const wallThicknessCm = wallThicknessMm / 10;

  const shellVolCm3 = Math.min(volCm3, areaCm2 * wallThicknessCm);
  const interiorVolCm3 = Math.max(0, volCm3 - shellVolCm3);
  const effectiveVolCm3 = shellVolCm3 + interiorVolCm3 * (infillPct / 100);
  const finalVolCm3 = effectiveVolCm3 * (1 + supportOverheadPct / 100);
  const estimatedGrams = finalVolCm3 * density;

  return {
    material: STL_MATERIALS[materialKey]?.name ?? 'PLA',
    density,
    shellVolCm3: Math.round(shellVolCm3 * 100) / 100,
    effectiveVolCm3: Math.round(finalVolCm3 * 100) / 100,
    solidGrams: Math.round(volCm3 * density * 10) / 10,
    estimatedGrams: Math.round(estimatedGrams * 10) / 10,
  };
}

/**
 * Generate a valid Binary STL buffer for a box of dimensions (w, d, h) in mm.
 * Useful for both the interactive "Load Sample STL" button and automated unit tests!
 */
export function createSampleBoxBinaryStl(w = 50, d = 50, h = 40) {
  const tris = [
    // Bottom (z=0)
    [[0, 0, 0], [w, d, 0], [w, 0, 0]],
    [[0, 0, 0], [0, d, 0], [w, d, 0]],
    // Top (z=h)
    [[0, 0, h], [w, 0, h], [w, d, h]],
    [[0, 0, h], [w, d, h], [0, d, h]],
    // Front (y=0)
    [[0, 0, 0], [w, 0, 0], [w, 0, h]],
    [[0, 0, 0], [w, 0, h], [0, 0, h]],
    // Back (y=d)
    [[0, d, 0], [w, d, h], [w, d, 0]],
    [[0, d, 0], [0, d, h], [w, d, h]],
    // Left (x=0)
    [[0, 0, 0], [0, 0, h], [0, d, h]],
    [[0, 0, 0], [0, d, h], [0, d, 0]],
    // Right (x=w)
    [[w, 0, 0], [w, d, h], [w, 0, h]],
    [[w, 0, 0], [w, d, 0], [w, d, h]],
  ];

  const buffer = new ArrayBuffer(84 + tris.length * 50);
  const view = new DataView(buffer);
  const header = 'MarginLedger Sample Box STL';
  for (let i = 0; i < header.length; i++) {
    view.setUint8(i, header.charCodeAt(i));
  }
  view.setUint32(80, tris.length, true);

  let offset = 84;
  for (const [v1, v2, v3] of tris) {
    // Normal (0,0,0) - parser computes exact geometry from vertices
    view.setFloat32(offset + 12, v1[0], true);
    view.setFloat32(offset + 16, v1[1], true);
    view.setFloat32(offset + 20, v1[2], true);
    view.setFloat32(offset + 24, v2[0], true);
    view.setFloat32(offset + 28, v2[1], true);
    view.setFloat32(offset + 32, v2[2], true);
    view.setFloat32(offset + 36, v3[0], true);
    view.setFloat32(offset + 40, v3[1], true);
    view.setFloat32(offset + 44, v3[2], true);
    offset += 50;
  }
  return buffer;
}
