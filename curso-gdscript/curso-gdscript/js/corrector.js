// Corrige los retos: ejecuta el código del alumno sin pantalla y comprueba cada prueba.
(function (root) {
  const GD = root.GD;
  const limpio = s => s.replace(/#.*$/gm, '');
  const mostrar = s => s === undefined ? 'nada' : s === '' ? '(línea vacía)' : '«' + s + '»';
  root.CORREGIR = function (reto, src) {
    const res = [], base = { scene: reto.escena, res: reto.res, frames: reto.cuadros ?? 1200 };
    let r = null; const correr = (o = {}) => GD.runText(src, { ...base, ...o });
    const add = (ok, m, det) => res.push({ ok, m, det });
    const lib = reto.pruebas.every(p => p.sim || p.src);
    r = correr(lib && reto.escena ? { frames: 30 } : {});
    if (r.error) return { ok: false, error: r.error, res, out: r.out };
    for (const p of reto.pruebas) {
      if (p.src) add(p.src.test(limpio(src)), p.m);
      else if (p.fn) add(r.rt.has(p.fn), p.m || `Existe ${p.fn}`);
      else if (p.salida) {
        const a = r.lines.join('\n').trimEnd().split('\n'), b = GD.runText(reto.sol, base).lines.join('\n').trimEnd().split('\n');
        const i = b.findIndex((x, j) => (a[j] ?? null) === null || a[j].trimEnd() !== x.trimEnd()), extra = a.length > b.length && i < 0;
        add(i < 0 && !extra, 'La consola muestra lo que se pide', i >= 0 ? `Línea ${i + 1}: se esperaba ${mostrar(b[i])} y salió ${mostrar(a[i] === '' && a.length === 1 ? undefined : a[i])}.` : extra ? `Sobra ${mostrar(a[b.length])}.` : '');
      } else if (p.e) {
        const v = r.rt.evalIn(p.e), got = r.rt.err ? null : GD.str(v);
        add(got === p.v, p.m || `${p.e} da ${p.v}`, r.rt.err ? r.rt.err.message : `Dio ${got}.`); if (r.rt.err) { r.rt.halt = false; r.rt.err = null; }
      } else if (p.sim) {
        const k = p.teclas || {}, s = correr({ frames: 0 }); let fallo = s.error;
        for (let f = 0; f < p.sim && !s.rt.halt; f++) { for (const a in k) { const on = k[a].some(([x, y]) => f >= x && f < y); if (on !== s.rt.keys.has(a)) s.rt.press(a, on); } s.rt.frame(1 / 60); }
        fallo = fallo || s.rt.err; const v = fallo ? null : s.rt.evalIn(p.ver); if (!fallo) fallo = s.rt.err;
        add(!fallo && v === true, p.m, fallo ? `Línea ${fallo.line}: ${fallo.message}` : p.det && !(v === true) ? p.det + ' ' + GD.str(s.rt.evalIn(p.val || p.ver)) : '');
      }
    }
    return { ok: res.every(x => x.ok), res, out: r.out };
  };
})(typeof window !== 'undefined' ? window : globalThis);
