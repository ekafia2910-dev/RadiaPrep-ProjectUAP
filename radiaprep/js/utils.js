// Utilitas dasar: semua citra diproses sebagai array 1 kanal (grayscale) 0-255.
const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;

// Grayscale luminance: Y = 0.299R + 0.587G + 0.114B
function toGray(imgData) {
  const d = imgData.data, g = new Uint8ClampedArray(d.length / 4);
  for (let i = 0, p = 0; i < d.length; i += 4, p++)
    g[p] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  return g;
}

// Gray -> RGBA untuk ditampilkan di canvas
function grayToImageData(g, w, h) {
  const img = new ImageData(w, h), d = img.data;
  for (let p = 0; p < g.length; p++) {
    const i = p * 4;
    d[i] = d[i + 1] = d[i + 2] = g[p]; d[i + 3] = 255;
  }
  return img;
}

// Konvolusi umum, tepi ditangani dengan replikasi piksel tepi
function convolve(g, w, h, k) {
  const r = k.length >> 1, out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let j = -r; j <= r; j++) {
      const yy = Math.min(h - 1, Math.max(0, y + j));
      for (let i = -r; i <= r; i++) {
        const xx = Math.min(w - 1, Math.max(0, x + i));
        s += g[yy * w + xx] * k[j + r][i + r];
      }
    }
    out[y * w + x] = s;
  }
  return out;
}

function histogram(g) {
  const h = new Array(256).fill(0);
  for (let i = 0; i < g.length; i++) h[g[i]]++;
  return h;
}

function drawHistogram(canvas, g) {
  const c = canvas.getContext('2d'), h = histogram(g), m = Math.max(...h);
  c.fillStyle = '#000'; c.fillRect(0, 0, 256, 120);
  c.fillStyle = '#6cc4d9';
  for (let i = 0; i < 256; i++) { const bh = h[i] / m * 118; c.fillRect(i, 120 - bh, 1, bh); }
}

function stats(g) {
  let s = 0, mn = 255, mx = 0;
  for (const v of g) { s += v; if (v < mn) mn = v; if (v > mx) mx = v; }
  const mean = s / g.length; let q = 0;
  for (const v of g) q += (v - mean) ** 2;
  return { mean, std: Math.sqrt(q / g.length), min: mn, max: mx };
}
