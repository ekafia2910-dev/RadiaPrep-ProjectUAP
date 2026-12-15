// Deteksi tepi
const SOBEL_X = [[-1,0,1],[-2,0,2],[-1,0,1]];
const SOBEL_Y = [[-1,-2,-1],[0,0,0],[1,2,1]];
const LAPLACIAN = [[0,1,0],[1,-4,1],[0,1,0]];

function normalize(f) {
  let m = 0;
  for (const v of f) if (v > m) m = v;
  const o = new Uint8ClampedArray(f.length);
  for (let i = 0; i < f.length; i++) o[i] = f[i] / (m || 1) * 255;
  return o;
}

// G = sqrt(Gx^2 + Gy^2)
function sobel(g, w, h) {
  const gx = convolve(g, w, h, SOBEL_X), gy = convolve(g, w, h, SOBEL_Y);
  const m = new Float32Array(g.length);
  for (let i = 0; i < m.length; i++) m[i] = Math.hypot(gx[i], gy[i]);
  return normalize(m);
}

function laplacian(g, w, h) {
  return normalize(convolve(g, w, h, LAPLACIAN).map(Math.abs));
}

// Tumpuk tepi (> ambang) berwarna hijau di atas citra gray -> ImageData RGBA
function edgeOverlay(g, edges, w, h, t) {
  const img = grayToImageData(g, w, h), d = img.data;
  for (let p = 0; p < edges.length; p++) if (edges[p] > t) {
    d[p*4] = 0; d[p*4+1] = 255; d[p*4+2] = 80;
  }
  return img;
}
