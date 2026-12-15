// UI dan pipeline: Grayscale -> Median/Mean -> Gamma -> Kontras -> Tepi
const $ = id => document.getElementById(id);
const cOrig = $('cOrig'), cOut = $('cOut');
let W = 0, H = 0, original = null, base = null; // original: citra asli, base: asli + noise (jika ditambah)

function loadImage(img) {
  const s = Math.min(1, 800 / Math.max(img.width, img.height));
  W = Math.round(img.width * s); H = Math.round(img.height * s);
  cOrig.width = cOut.width = W; cOrig.height = cOut.height = H;
  const c = cOrig.getContext('2d');
  c.drawImage(img, 0, 0, W, H);
  original = toGray(c.getImageData(0, 0, W, H));
  base = original.slice();
  render();
}

function render() {
  if (!original) return;
  let g = base.slice();
  const dn = $('denoise').value;
  if ($('onMedian').checked) g = dn === 'median' ? medianFilter(g, W, H) : meanFilter(g, W, H);
  if ($('onGamma').checked) g = gammaCorrect(g, +$('gamma').value);
  const enh = document.querySelector('input[name=enh]:checked').value;
  if (enh === 'stretch') g = contrastStretch(g);
  if (enh === 'eq') g = equalize(g);

  const mode = $('edge').value;
  let out, kernelText = 'Kernel aktif: tidak ada konvolusi tepi';
  if (mode === 'none') out = grayToImageData(g, W, H);
  else {
    const e = mode === 'sobel' ? sobel(g, W, H) : laplacian(g, W, H);
    const t = +$('edgeT').value;
    out = $('overlay').checked ? edgeOverlay(g, e, W, H, t) : grayToImageData(e, W, H);
    kernelText = mode === 'sobel'
      ? 'Sobel Gx:\n' + fmt(SOBEL_X) + '\nSobel Gy:\n' + fmt(SOBEL_Y) + '\nG = sqrt(Gx^2 + Gy^2)'
      : 'Laplacian:\n' + fmt(LAPLACIAN);
  }
  if ($('onMedian').checked && dn === 'mean') kernelText += '\n\nMean 3x3: semua elemen 1/9';
  cOut.getContext('2d').putImageData(out, 0, 0);

  drawHistogram($('hOrig'), base); drawHistogram($('hOut'), g);
  const a = stats(base), b = stats(g), f = s => `rata-rata ${s.mean.toFixed(1)} | std ${s.std.toFixed(1)} | min ${s.min} | max ${s.max}`;
  $('stats').textContent = `Asli : ${f(a)}\nHasil: ${f(b)}\nGamma: ${(+$('gamma').value).toFixed(2)}\nStd naik = kontras naik.`;
  $('kernel').textContent = kernelText;
}
const fmt = k => k.map(r => r.map(v => String(v).padStart(3)).join(' ')).join('\n');

// Citra contoh sintetis (tulang gelap berkontras rendah) agar bisa langsung dicoba
function makeSample() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 360;
  const x = c.getContext('2d');
  x.fillStyle = '#2a2a2a'; x.fillRect(0, 0, 480, 360);
  x.fillStyle = '#3c3c3c'; x.beginPath(); x.ellipse(240, 180, 190, 140, 0, 0, 7); x.fill();
  x.fillStyle = '#585858'; x.fillRect(120, 150, 240, 36);
  x.beginPath(); x.arc(120, 168, 26, 0, 7); x.arc(360, 168, 26, 0, 7); x.fill();
  const d = x.getImageData(0, 0, 480, 360);
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (Math.random() - .5) * 16;
    d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n;
  }
  x.putImageData(d, 0, 0);
  loadImage(c);
}

$('file').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  if (!/^image\/(png|jpe?g)$/.test(f.type)) { alert('Format tidak didukung. Pilih file PNG, JPG, atau JPEG.'); return; }
  const img = new Image();
  img.onload = () => { loadImage(img); URL.revokeObjectURL(img.src); };
  img.src = URL.createObjectURL(f);
});
$('sample').onclick = makeSample;
$('samples').addEventListener('change', e => {
  if (!e.target.value) return;
  const img = new Image();
  img.onload = () => {
    try { loadImage(img); }
    catch (err) { alert('Gagal membaca piksel citra. Jalankan aplikasi lewat Live Server (http://), bukan dengan membuka file langsung.'); }
  };
  img.onerror = () => alert('Citra contoh tidak ditemukan di folder samples/.');
  img.src = 'samples/' + e.target.value;
});
$('noise').onclick = () => { if (base) { base = addSaltPepper(base); render(); } };
$('download').onclick = () => { if (!original) return; const a = document.createElement('a'); a.download = 'hasil.png'; a.href = cOut.toDataURL(); a.click(); };
$('reset').onclick = () => {
  $('onMedian').checked = $('onGamma').checked = true;
  $('denoise').value = 'median'; $('gamma').value = 0.7; $('edge').value = 'none';
  $('overlay').checked = true; $('edgeT').value = 60;
  document.querySelector('input[name=enh][value=eq]').checked = true;
  syncLabels();
  if (original) { base = original.slice(); render(); }
};

let pending = false;
function schedule() { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; render(); }); }
function syncLabels() { $('gammaV').textContent = (+$('gamma').value).toFixed(2); $('edgeTV').textContent = $('edgeT').value; }
document.querySelectorAll('#panel input:not(#file), #panel select').forEach(el => el.addEventListener('input', () => { syncLabels(); schedule(); }));
syncLabels();
