// Texturas generadas en el teléfono (sin descargar fotos):
//   --papel-tex  : papel de algodón con grano en relieve
(() => {
  // Ruido suave (value noise) con semilla, para que siempre salga igual
  function ruido(semilla) {
    const p = new Uint8Array(512);
    let s = semilla;
    const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const base = [...Array(256).keys()].sort(() => azar() - 0.5);
    for (let i = 0; i < 512; i++) p[i] = base[i & 255];
    const val = (x, y) => p[(p[x & 255] + y) & 511] / 255;
    const suave = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi);
      const a = val(xi, yi), b = val(xi + 1, yi), c = val(xi, yi + 1), d = val(xi + 1, yi + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    };
  }
  const fbm = (n, x, y, oct) => { let v = 0, a = 0.5, f = 1, t = 0; for (let i = 0; i < oct; i++) { v += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2; } return v / t; };
  const lienzo = (W, H, pintar, calidad) => {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(W, H);
    pintar(img.data, W, H);
    ctx.putImageData(img, 0, 0);
    return c.toDataURL("image/jpeg", calidad);
  };

  // ---------- Papel de algodón ----------
  const p1 = ruido(5), p2 = ruido(61);
  const papel = lienzo(300, 300, (d, W, H) => {
    const alto = (x, y) => fbm(p1, x * 0.11, y * 0.11, 3) * 0.7 + p2(x * 0.45, y * 0.45) * 0.3;
    let i = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const luz = (alto(x - 1, y - 1) - alto(x + 1, y + 1)) * 2.4;    // relieve iluminado desde arriba a la izquierda
      const k = 1 + luz * 0.07 + (Math.random() - 0.5) * 0.025;
      d[i++] = Math.min(255, 247 * k); d[i++] = Math.min(255, 241 * k); d[i++] = Math.min(255, 229 * k); d[i++] = 255;
    }
  }, 0.88);

  const raiz = document.documentElement.style;
  raiz.setProperty("--papel-tex", `url(${papel})`);
})();
