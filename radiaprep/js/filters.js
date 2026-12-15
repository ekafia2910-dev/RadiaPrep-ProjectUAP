// Penyaringan spasial
const MEAN3 = [[1/9,1/9,1/9],[1/9,1/9,1/9],[1/9,1/9,1/9]];

function meanFilter(g, w, h) {
  return Uint8ClampedArray.from(convolve(g, w, h, MEAN3));
}

// Median 3x3: urutkan 9 tetangga, ambil elemen tengah
function medianFilter(g, w, h) {
  const out = new Uint8ClampedArray(w * h), win = new Array(9);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let n = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const yy = Math.min(h - 1, Math.max(0, y + j)), xx = Math.min(w - 1, Math.max(0, x + i));
      win[n++] = g[yy * w + xx];
    }
    win.sort((a, b) => a - b);
    out[y * w + x] = win[4];
  }
  return out;
}

// Noise salt & pepper (5% piksel) untuk demonstrasi
function addSaltPepper(g, prob = 0.05) {
  const o = g.slice();
  for (let i = 0; i < o.length; i++) {
    const r = Math.random();
    if (r < prob / 2) o[i] = 0; else if (r < prob) o[i] = 255;
  }
  return o;
}
