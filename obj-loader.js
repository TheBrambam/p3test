// obj-loader.js — PROVIDED. Parse OBJ into WebGL-ready typed arrays.
export function parseOBJ(text) {
  const filePositions = [];
  const fileUVs = [];
  const fileNormals = [];
  const faces = [];
  const lines = text.split(/\r?\n/);
  for (let lineNumber = 0; lineNumber < lines.length; lineNumber++) {
    const line = lines[lineNumber].trim();
    if (line === '' || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const keyword = parts[0];
    if (keyword === 'v') {
      filePositions.push([+parts[1], +parts[2], +parts[3]]);
    } else if (keyword === 'vt') {
      fileUVs.push([+parts[1], +parts[2]]);
    } else if (keyword === 'vn') {
      fileNormals.push([+parts[1], +parts[2], +parts[3]]);
    } else if (keyword === 'f') {
      const corners = parts.slice(1).map((token) => parseCorner(token, lineNumber + 1));
      faces.push(corners);
    }
  }
  // Fan triangulation of convex faces.
  const triangles = [];
  for (const corners of faces) {
    for (let i = 1; i + 1 < corners.length; i++) {
      triangles.push([corners[0], corners[i], corners[i + 1]]);
    }
  }
  const needsComputedNormals = triangles.some((tri) => tri.some((c) => c.vn < 0));
  const computedNormals = needsComputedNormals
    ? computeSmoothNormals(filePositions, triangles)
    : null;
  const hasUVs = fileUVs.length > 0;
  if (!hasUVs) {
    console.warn('OBJ file has no texture coordinates (vt). The model will be drawn ' +
                 'with the fallback color instead of a texture.');
  }
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const vertexIdByKey = new Map();
  for (const tri of triangles) {
    for (const corner of tri) {
      const key = `${corner.v}/${corner.vt}/${corner.vn}`;
      let id = vertexIdByKey.get(key);
      if (id === undefined) {
        id = positions.length / 3;
        vertexIdByKey.set(key, id);
        const p = lookup(filePositions, corner.v, 'position');
        positions.push(p[0], p[1], p[2]);
        const n = corner.vn >= 0 ? lookup(fileNormals, corner.vn, 'normal')
                                 : computedNormals[corner.v];
        normals.push(n[0], n[1], n[2]);
        if (corner.vt >= 0) {
          const t = lookup(fileUVs, corner.vt, 'texture coordinate');
          uvs.push(t[0], 1 - t[1]);
        } else {
          uvs.push(0, 0);
        }
      }
      indices.push(id);
    }
  }
  normalizeToUnitCube(positions);
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(indices),
    hasUVs,
  };
}

function parseCorner(token, lineNumber) {
  const [v, vt, vn] = token.split('/');
  return {
    v: toIndex(v, lineNumber),
    vt: toIndex(vt, lineNumber),
    vn: toIndex(vn, lineNumber),
  };
}

function toIndex(field, lineNumber) {
  if (field === undefined || field === '') return -1;
  const i = parseInt(field, 10);
  if (i < 0) {
    throw new Error(`OBJ line ${lineNumber}: negative (relative) indices are not supported.`);
  }
  return i - 1;
}

function lookup(list, i, what) {
  const value = list[i];
  if (value === undefined) {
    throw new Error(`OBJ face refers to ${what} #${i + 1}, but the file only has ${list.length}.`);
  }
  return value;
}

function computeSmoothNormals(filePositions, triangles) {
  const sums = filePositions.map(() => [0, 0, 0]);
  for (const [a, b, c] of triangles) {
    const pa = filePositions[a.v];
    const pb = filePositions[b.v];
    const pc = filePositions[c.v];
    const e1 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
    const e2 = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]];
    const n = [
      e1[1] * e2[2] - e1[2] * e2[1],
      e1[2] * e2[0] - e1[0] * e2[2],
      e1[0] * e2[1] - e1[1] * e2[0],
    ];
    for (const corner of [a, b, c]) {
      const s = sums[corner.v];
      s[0] += n[0];
      s[1] += n[1];
      s[2] += n[2];
    }
  }
  return sums.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  });
}

function normalizeToUnitCube(positions) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], positions[i + k]);
      max[k] = Math.max(max[k], positions[i + k]);
    }
  }
  const center = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
  const longestSide = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1;
  const scale = 2 / longestSide;
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      positions[i + k] = (positions[i + k] - center[k]) * scale;
    }
  }
}
