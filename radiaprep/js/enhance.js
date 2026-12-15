// Perbaikan citra: gamma, contrast stretching, histogram equalization

// out = 255 * (in/255)^gamma  (lookup table 256 elemen)
function gammaCorrect(g, gamma) {
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) lut[i] = 255 * Math.pow(i / 255, gamma);
  return g.map(v => lut[v]);
}

// out = (in - min) / (max - min) * 255
function contrastStretch(g) {
  const s = stats(g), range = s.max - s.min || 1;
  return g.map(v => (v - s.min) / range * 255);
}

// h(v) = round((cdf(v) - cdfMin) / (N - cdfMin) * 255)
function equalize(g) {
  const h = histogram(g), N = g.length, cdf = new Array(256);
  let sum = 0;
  for (let i = 0; i < 256; i++) { sum += h[i]; cdf[i] = sum; }
  const cdfMin = cdf.find(v => v > 0), den = (N - cdfMin) || 1;
  return g.map(v => Math.round((cdf[v] - cdfMin) / den * 255));
}
