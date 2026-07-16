/* =========================================================================
   qrcode.js — tiny, dependency-free QR Code encoder (byte mode, EC level L)
   Supports versions 1–10 (up to 213 bytes of text), which comfortably
   covers URLs, emails, wifi strings and short messages.
   Exposes: window.QRCodeGen.generate(text) -> { size, modules: boolean[][] }
   ========================================================================= */
(function (global) {
  "use strict";

  /* ---------------- Galois Field GF(256) tables ---------------- */
  const GF_EXP = new Array(512);
  const GF_LOG = new Array(256);
  (function buildGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d; // primitive polynomial x^8+x^4+x^3+x^2+1
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  // Compute EC codewords for a list of data codewords using polynomial division
  function rsEncode(dataBytes, ecCount) {
    // Build generator via the standard iterative multiplication (root = 2^i)
    let generator = [1];
    for (let i = 0; i < ecCount; i++) {
      const term = [1, GF_EXP[i]];
      const result = new Array(generator.length + 1).fill(0);
      for (let a = 0; a < generator.length; a++) {
        for (let b = 0; b < term.length; b++) {
          result[a + b] ^= gfMul(generator[a], term[b]);
        }
      }
      generator = result;
    }
    // Polynomial long division in GF(256): pad data with ecCount zeros, then divide by generator
    const msg = dataBytes.concat(new Array(ecCount).fill(0));
    for (let i = 0; i < dataBytes.length; i++) {
      const coeff = msg[i];
      if (coeff === 0) continue;
      for (let j = 0; j < generator.length; j++) {
        msg[i + j] ^= gfMul(generator[j], coeff);
      }
    }
    return msg.slice(dataBytes.length);
  }

  /* ---------------- Capacity tables (EC level L, versions 1–10) ---------------- */
  const TOTAL_CODEWORDS = [null, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  const EC_PER_BLOCK    = [null, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18];
  const NUM_BLOCKS      = [null, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4];
  const REMAINDER_BITS  = [null, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
  const ALIGNMENT_POS = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
  ];

  function dataCodewordCount(version) {
    return TOTAL_CODEWORDS[version] - EC_PER_BLOCK[version] * NUM_BLOCKS[version];
  }

  function charCountBits(version) {
    return version <= 9 ? 8 : 16;
  }

  /* ---------------- Choose smallest version that fits the text ---------------- */
  function pickVersion(byteLength) {
    for (let v = 1; v <= 10; v++) {
      const capacityBits = dataCodewordCount(v) * 8;
      const headerBits = 4 + charCountBits(v);
      const usableBits = capacityBits - headerBits;
      if (byteLength * 8 <= usableBits) return v;
    }
    return null; // too long
  }

  /* ---------------- Bitstream builder ---------------- */
  function BitBuffer() {
    this.bits = [];
  }
  BitBuffer.prototype.put = function (val, len) {
    for (let i = len - 1; i >= 0; i--) this.bits.push((val >>> i) & 1);
  };
  BitBuffer.prototype.toBytes = function () {
    const bytes = [];
    for (let i = 0; i < this.bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | (this.bits[i + j] || 0);
      bytes.push(b);
    }
    return bytes;
  };

  function utf8Bytes(str) {
    return Array.from(new TextEncoder().encode(str));
  }

  function buildDataCodewords(text, version) {
    const bytes = utf8Bytes(text);
    const bb = new BitBuffer();
    bb.put(0b0100, 4); // byte mode indicator
    bb.put(bytes.length, charCountBits(version));
    for (const byte of bytes) bb.put(byte, 8);

    const capacityBits = dataCodewordCount(version) * 8;
    // terminator (up to 4 bits)
    const termLen = Math.min(4, capacityBits - bb.bits.length);
    if (termLen > 0) bb.put(0, termLen);
    // pad to byte boundary
    while (bb.bits.length % 8 !== 0) bb.bits.push(0);
    // pad bytes
    const padBytes = [0xec, 0x11];
    let p = 0;
    while (bb.bits.length < capacityBits) {
      bb.put(padBytes[p % 2], 8);
      p++;
    }
    return bb.toBytes();
  }

  /* ---------------- Interleave data + EC codewords across blocks ---------------- */
  function interleave(dataCodewords, version) {
    const numBlocks = NUM_BLOCKS[version];
    const ecPerBlock = EC_PER_BLOCK[version];
    const totalData = dataCodewords.length;
    const baseLen = Math.floor(totalData / numBlocks);
    const extra = totalData % numBlocks; // some blocks get 1 extra data codeword

    const blocks = [];
    let offset = 0;
    for (let i = 0; i < numBlocks; i++) {
      const len = baseLen + (i < extra ? 1 : 0);
      const block = dataCodewords.slice(offset, offset + len);
      offset += len;
      const ec = rsEncode(block, ecPerBlock);
      blocks.push({ data: block, ec });
    }

    const result = [];
    const maxDataLen = Math.max(...blocks.map((b) => b.data.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const b of blocks) if (i < b.data.length) result.push(b.data[i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (const b of blocks) result.push(b.ec[i]);
    }
    return result;
  }

  /* ---------------- Matrix construction ---------------- */
  function createMatrix(version) {
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunction = Array.from({ length: size }, () => new Array(size).fill(false));

    function set(r, c, val) {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      modules[r][c] = val;
      isFunction[r][c] = true;
    }

    function drawFinder(r, c) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const isBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
          const inner = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isRing = inner && (dr === 0 || dr === 6 || dc === 0 || dc === 6);
          const isCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          let val = false;
          if (isBorder) val = false;
          else if (isRing) val = true;
          else if (isCore) val = true;
          set(rr, cc, val);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // timing patterns
    for (let i = 8; i < size - 8; i++) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }

    // alignment patterns
    const pos = ALIGNMENT_POS[version];
    for (const r of pos) {
      for (const c of pos) {
        // skip if overlapping finder pattern corners
        if ((r === 6 && c === 6) || (r === 6 && c === size - 7 - 6 + 6) ) {}
        const overlapsFinder =
          (r <= 8 && c <= 8) ||
          (r <= 8 && c >= size - 9) ||
          (r >= size - 9 && c <= 8);
        if (overlapsFinder) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            set(r + dr, c + dc, dist !== 1);
          }
        }
      }
    }

    // dark module
    set(4 * version + 9, 8, true);

    // reserve format info areas (value filled in later)
    for (let i = 0; i < 9; i++) {
      if (!isFunction[8][i]) set(8, i, false);
      if (!isFunction[i][8]) set(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      set(8, size - 1 - i, false);
      set(size - 1 - i, 8, false);
    }
    set(size - 8, 8, true); // permanently dark module already set above; harmless

    // reserve version info areas (version >= 7)
    if (version >= 7) {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 3; c++) {
          set(r, size - 11 + c, false);
          set(size - 11 + c, r, false);
        }
      }
    }

    return { size, modules, isFunction };
  }

  function placeData(matrix, codewords) {
    const { size, modules, isFunction } = matrix;
    const bits = [];
    for (const byte of codewords) for (let i = 7; i >= 0; i--) bits.push((byte >> i) & 1);
    let bitIndex = 0;

    let col = size - 1;
    let dir = -1; // upward
    while (col > 0) {
      if (col === 6) col--; // skip timing column
      for (let i = 0; i < size; i++) {
        const row = dir === -1 ? size - 1 - i : i;
        for (const c of [col, col - 1]) {
          if (isFunction[row][c]) continue;
          const bit = bitIndex < bits.length ? bits[bitIndex] : 0;
          bitIndex++;
          modules[row][c] = !!bit;
        }
      }
      col -= 2;
      dir = -dir;
    }
    return matrix;
  }

  /* ---------------- Masking ---------------- */
  const MASK_FUNCS = [
    (r, c) => (r + c) % 2 === 0,
    (r, c) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  function applyMask(matrix, maskIndex) {
    const { size, modules, isFunction } = matrix;
    const out = modules.map((row) => row.slice());
    const fn = MASK_FUNCS[maskIndex];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFunction[r][c]) continue;
        if (fn(r, c)) out[r][c] = !out[r][c];
      }
    }
    return out;
  }

  function penalty(size, m) {
    let score = 0;
    // Rule 1: runs of 5+ same color in a row/col
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (m[r][c] === m[r][c - 1]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (m[r][c] === m[r - 1][c]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // Rule 2: 2x2 blocks of same color
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    // Rule 3: finder-like patterns
    const pattern1 = [true, false, true, true, true, false, true, false, false, false, false];
    const pattern2 = [false, false, false, false, true, false, true, true, true, false, true];
    function matchesAt(arr, start, pat) {
      for (let i = 0; i < pat.length; i++) if (arr[start + i] !== pat[i]) return false;
      return true;
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - 11; c++) {
        const row = m[r].slice(c, c + 11);
        if (matchesAt(row, 0, pattern1) || matchesAt(row, 0, pattern2)) score += 40;
      }
    }
    for (let c = 0; c < size; c++) {
      const col = [];
      for (let r = 0; r < size; r++) col.push(m[r][c]);
      for (let r = 0; r <= size - 11; r++) {
        const seg = col.slice(r, r + 11);
        if (matchesAt(seg, 0, pattern1) || matchesAt(seg, 0, pattern2)) score += 40;
      }
    }
    // Rule 4: dark module ratio
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (m[r][c]) dark++;
    const percent = (dark / (size * size)) * 100;
    const deviation = Math.abs(Math.floor(percent / 5) * 5 - 50) / 5;
    score += deviation * 10;
    return score;
  }

  /* ---------------- Format / version info ---------------- */
  function bchFormat(data) {
    // data: 5 bits (2 bits EC level + 3 bits mask)
    let g = data << 10;
    const poly = 0b10100110111;
    for (let i = 14; i >= 10; i--) {
      if ((g >> i) & 1) g ^= poly << (i - 10);
    }
    return ((data << 10) | g) ^ 0b101010000010010;
  }

  function bchVersion(version) {
    let g = version << 12;
    const poly = 0b1111100100101;
    for (let i = 17; i >= 12; i--) {
      if ((g >> i) & 1) g ^= poly << (i - 12);
    }
    return (version << 12) | g;
  }

  function drawFormatInfo(matrix, maskIndex) {
    const { size, modules } = matrix;
    const ecLevelBits = 0b01; // L
    const data = (ecLevelBits << 3) | maskIndex;
    const bits15 = bchFormat(data);
    const get = (i) => ((bits15 >> i) & 1) === 1;

    // around top-left finder
    const col6 = [0, 1, 2, 3, 4, 5, 7, 8];
    for (let i = 0; i < 6; i++) modules[i][8] = get(i);
    modules[7][8] = get(6);
    modules[8][8] = get(7);
    modules[8][7] = get(8);
    for (let i = 9; i < 15; i++) modules[8][14 - i] = get(i);

    // bottom-left and top-right
    for (let i = 0; i < 8; i++) modules[size - 1 - i][8] = get(i);
    for (let i = 8; i < 15; i++) modules[8][size - 15 + i] = get(i);
  }

  function drawVersionInfo(matrix, version) {
    if (version < 7) return;
    const { size, modules } = matrix;
    const bits18 = bchVersion(version);
    const get = (i) => ((bits18 >> i) & 1) === 1;
    for (let i = 0; i < 18; i++) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      modules[row][size - 11 + col] = get(i);
      modules[size - 11 + col][row] = get(i);
    }
  }

  /* ---------------- Public API ---------------- */
  function generate(text) {
    if (!text) text = " ";
    const byteLength = utf8Bytes(text).length;
    const version = pickVersion(byteLength);
    if (!version) throw new Error("Text too long for supported QR versions (max ~213 bytes).");

    const dataCodewords = buildDataCodewords(text, version);
    const allCodewords = interleave(dataCodewords, version);

    let best = null;
    for (let maskIndex = 0; maskIndex < 8; maskIndex++) {
      const base = createMatrix(version);
      placeData(base, allCodewords);
      const masked = applyMask(base, maskIndex);
      const score = penalty(base.size, masked);
      if (!best || score < best.score) best = { score, maskIndex, base, masked };
    }

    const finalMatrix = { size: best.base.size, modules: best.masked, isFunction: best.base.isFunction };
    drawFormatInfo(finalMatrix, best.maskIndex);
    drawVersionInfo(finalMatrix, version);

    return { size: finalMatrix.size, modules: finalMatrix.modules.map((row) => row.map((v) => !!v)) };
  }

  global.QRCodeGen = { generate };
})(typeof window !== "undefined" ? window : globalThis);
