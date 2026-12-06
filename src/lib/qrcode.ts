/**
 * Pure TypeScript ISO/IEC 18004 QR Code matrix generator (Versions 1–6, EC Level M, Byte mode).
 * Generates a real, scannable boolean matrix suitable for crisp SVG rendering.
 */

interface VersionSpec {
  version: number;
  size: number;
  dataCodewordsPerBlock: number;
  ecCodewordsPerBlock: number;
  blocks: number;
  remainderBits: number;
  alignmentCenters: number[];
}

// ISO/IEC 18004 Table 9 specs for Error Correction Level M (Versions 1–6)
const VERSION_SPECS: VersionSpec[] = [
  { version: 1, size: 21, dataCodewordsPerBlock: 16, ecCodewordsPerBlock: 10, blocks: 1, remainderBits: 0, alignmentCenters: [] },
  { version: 2, size: 25, dataCodewordsPerBlock: 28, ecCodewordsPerBlock: 16, blocks: 1, remainderBits: 7, alignmentCenters: [6, 18] },
  { version: 3, size: 29, dataCodewordsPerBlock: 44, ecCodewordsPerBlock: 26, blocks: 1, remainderBits: 7, alignmentCenters: [6, 22] },
  { version: 4, size: 33, dataCodewordsPerBlock: 32, ecCodewordsPerBlock: 18, blocks: 2, remainderBits: 7, alignmentCenters: [6, 26] },
  { version: 5, size: 37, dataCodewordsPerBlock: 43, ecCodewordsPerBlock: 24, blocks: 2, remainderBits: 7, alignmentCenters: [6, 30] },
  { version: 6, size: 41, dataCodewordsPerBlock: 27, ecCodewordsPerBlock: 16, blocks: 4, remainderBits: 7, alignmentCenters: [6, 34] },
];

// GF(256) log/antilog tables with primitive polynomial 0x11d (285)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEC(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Array<number>(data.length + ecCount).fill(0);
  for (let i = 0; i < data.length; i++) res[i] = data[i];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function getFormatBits(maskPattern: number): number {
  // EC level M = 00
  const data = (0b00 << 3) | (maskPattern & 0b111);
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if (rem & (1 << (i + 10))) {
      rem ^= 0x537 << i;
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function encodeDataBits(bytes: Uint8Array, totalDataCodewords: number): number[] {
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  // Mode: Byte (0100), Length: 8 bits (for Versions 1–9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i], 8);
  }

  const maxBits = totalDataCodewords * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(0, terminator);

  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }

  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < totalDataCodewords) {
    codewords.push(pads[padIdx % 2]);
    padIdx++;
  }
  return codewords;
}

function buildCodewordStream(dataCodewords: number[], spec: VersionSpec): number[] {
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (let b = 0; b < spec.blocks; b++) {
    const block = dataCodewords.slice(offset, offset + spec.dataCodewordsPerBlock);
    offset += spec.dataCodewordsPerBlock;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEC(block, spec.ecCodewordsPerBlock));
  }

  const stream: number[] = [];
  for (let i = 0; i < spec.dataCodewordsPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) {
      stream.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < spec.ecCodewordsPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) {
      stream.push(ecBlocks[b][i]);
    }
  }
  return stream;
}

function isMaskMatched(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function scorePenalty(grid: boolean[][]): number {
  const n = grid.length;
  let penalty = 0;

  // Rule 1: 5+ consecutive same-color modules in row/col
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (grid[r][c] === grid[r][c - 1]) {
        run++;
      } else {
        if (run >= 5) penalty += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) penalty += 3 + (run - 5);
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (grid[r][c] === grid[r - 1][c]) {
        run++;
      } else {
        if (run >= 5) penalty += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) penalty += 3 + (run - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 3: Finder-like pattern 1:1:3:1:1 with 4 light modules on either side
  const p1 = [true, false, true, true, true, false, true, false, false, false, false];
  const p2 = [false, false, false, false, true, false, true, true, true, false, true];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c <= n - 11; c++) {
      let m1 = true;
      let m2 = true;
      for (let k = 0; k < 11; k++) {
        if (grid[r][c + k] !== p1[k]) m1 = false;
        if (grid[r][c + k] !== p2[k]) m2 = false;
      }
      if (m1 || m2) penalty += 40;
    }
  }
  for (let c = 0; c < n; c++) {
    for (let r = 0; r <= n - 11; r++) {
      let m1 = true;
      let m2 = true;
      for (let k = 0; k < 11; k++) {
        if (grid[r + k][c] !== p1[k]) m1 = false;
        if (grid[r + k][c] !== p2[k]) m2 = false;
      }
      if (m1 || m2) penalty += 40;
    }
  }

  // Rule 4: Dark ratio
  let dark = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c]) dark++;
    }
  }
  const pct = (dark * 100) / (n * n);
  const prev5 = Math.floor(pct / 5) * 5;
  const next5 = Math.ceil(pct / 5) * 5;
  penalty += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;

  return penalty;
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const spec = VERSION_SPECS.find(
    (v) => v.blocks * v.dataCodewordsPerBlock * 8 >= 4 + 8 + bytes.length * 8
  );
  if (!spec) {
    throw new Error(`QR payload exceeds supported Version 6-M capacity (${bytes.length} bytes).`);
  }

  const totalData = spec.blocks * spec.dataCodewordsPerBlock;
  const dataCodewords = encodeDataBits(bytes, totalData);
  const stream = buildCodewordStream(dataCodewords, spec);

  const bitStream: number[] = [];
  for (const cw of stream) {
    for (let i = 7; i >= 0; i--) bitStream.push((cw >> i) & 1);
  }
  for (let i = 0; i < spec.remainderBits; i++) bitStream.push(0);

  const n = spec.size;
  const reserved: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false));
  const baseGrid: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false));

  const setModule = (r: number, c: number, dark: boolean) => {
    baseGrid[r][c] = dark;
    reserved[r][c] = true;
  };

  // Finder patterns + separators
  const placeFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
          setModule(r, c, false);
        } else {
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setModule(r, c, border || inner);
        }
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Alignment patterns
  const centers = spec.alignmentCenters;
  for (const cr of centers) {
    for (const cc of centers) {
      // Skip corners occupied by finder patterns
      if ((cr === 6 && cc === 6) || (cr === 6 && cc === n - 7) || (cr === n - 7 && cc === 6)) {
        continue;
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(cr + dr, cc + dc, dark);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  // Dark module
  setModule(4 * spec.version + 9, 8, true);

  // Reserve format info zones
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = n - 8; i < n; i++) {
    reserved[8][i] = true;
  }
  for (let i = n - 7; i < n; i++) {
    reserved[i][8] = true;
  }

  // Place data bits in zig-zag
  let bitIdx = 0;
  let upward = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < n; step++) {
      const r = upward ? n - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          baseGrid[r][c] = bitIdx < bitStream.length ? bitStream[bitIdx] === 1 : false;
          bitIdx++;
        }
      }
    }
    upward = !upward;
  }

  // Evaluate all 8 masks and pick lowest penalty
  let bestGrid = baseGrid;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (reserved[r][c] ? val : isMaskMatched(mask, r, c) ? !val : val))
    );

    const fmt = getFormatBits(mask);
    // Write format info bits (bit 14 is MSB, bit 0 is LSB)
    for (let i = 0; i < 6; i++) {
      const bit = ((fmt >> (14 - i)) & 1) === 1;
      candidate[8][i] = bit;
      candidate[n - 1 - i][8] = bit;
    }
    // Bit 6..8 around timing pattern
    candidate[8][7] = ((fmt >> 8) & 1) === 1;
    candidate[8][8] = ((fmt >> 7) & 1) === 1;
    candidate[7][8] = ((fmt >> 6) & 1) === 1;
    candidate[n - 7][8] = ((fmt >> 8) & 1) === 1;
    candidate[8][n - 8] = ((fmt >> 7) & 1) === 1;
    candidate[8][n - 7] = ((fmt >> 6) & 1) === 1;

    for (let i = 0; i < 6; i++) {
      const bit = ((fmt >> (5 - i)) & 1) === 1;
      candidate[5 - i][8] = bit;
      candidate[8][n - 6 + i] = bit;
    }

    const score = scorePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestGrid = candidate;
    }
  }

  return bestGrid;
}
