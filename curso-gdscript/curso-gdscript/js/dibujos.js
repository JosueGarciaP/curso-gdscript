// Personajes y objetos del escenario. Cada dibujo se hace centrado en (0, 0) con el tamaño pedido.
(function (root) {
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const D = {
    robot(c, w, h) {
      c.save(); c.scale(w / 32, h / 32);
      c.fillStyle = '#0c3a47'; rr(c, -10, 9, 8, 7, 2); c.fill(); rr(c, 2, 9, 8, 7, 2); c.fill();
      c.fillStyle = '#2f86b8'; rr(c, -13, -11, 26, 22, 7); c.fill(); c.fillStyle = '#256d97'; rr(c, -13, 3, 26, 8, [0, 0, 7, 7]); c.fill();
      c.fillStyle = '#5fb1dc'; rr(c, -11, -10, 22, 4, 3); c.fill(); c.strokeStyle = '#0c3a47'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -11); c.lineTo(0, -15); c.stroke(); c.fillStyle = '#ffcf56'; c.beginPath(); c.arc(0, -15, 2.4, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-5.5, -1, 4.6, 0, 7); c.arc(5.5, -1, 4.6, 0, 7); c.fill(); c.fillStyle = '#10222b'; c.beginPath(); c.arc(-4.7, -.6, 2.3, 0, 7); c.arc(6.3, -.6, 2.3, 0, 7); c.fill(); c.fillStyle = '#10222b'; rr(c, -3, 5.5, 6, 2, 1); c.fill(); c.restore();
    },
    enemigo(c, w, h) {
      c.save(); c.scale(w / 32, h / 32); c.fillStyle = '#c8402f'; c.beginPath(); c.moveTo(-14, 14); c.bezierCurveTo(-17, -8, -9, -14, 0, -14); c.bezierCurveTo(9, -14, 17, -8, 14, 14); for (let i = 0; i < 4; i++) c.quadraticCurveTo(10.5 - i * 7, 7, 7 - i * 7, 14); c.fill();
      c.fillStyle = '#e8705c'; c.beginPath(); c.ellipse(-5, -8, 5, 2.4, -.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -1, 4, 0, 7); c.arc(5, -1, 4, 0, 7); c.fill(); c.fillStyle = '#2b0d0a'; c.beginPath(); c.arc(-4, 0, 2, 0, 7); c.arc(4, 0, 2, 0, 7); c.fill(); c.strokeStyle = '#2b0d0a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -7); c.lineTo(-2.5, -4); c.moveTo(10, -7); c.lineTo(2.5, -4); c.stroke(); c.restore();
    },
    moneda(c, w, h) { c.save(); c.scale(w / 22, h / 22); c.fillStyle = '#b9770e'; c.beginPath(); c.arc(0, 1.2, 10, 0, 7); c.fill(); c.fillStyle = '#ffc53d'; c.beginPath(); c.arc(0, -.4, 10, 0, 7); c.fill(); c.fillStyle = '#e59f1c'; c.beginPath(); c.arc(0, -.4, 7, 0, 7); c.fill(); c.fillStyle = '#ffe08a'; rr(c, -1.8, -5, 3.6, 9, 1.6); c.fill(); c.restore(); },
    estrella(c, w, h) { c.save(); c.scale(w / 24, h / 24); c.fillStyle = '#e59f1c'; const s = (d, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q + d); } c.closePath(); c.fill(); }; s(1.4, 12); c.fillStyle = '#ffcf56'; s(0, 11.6); c.restore(); },
    nave(c, w, h) { c.save(); c.scale(w / 32, h / 32); if (w >= 30 && this.dir) c.rotate(Math.PI / 2); c.fillStyle = '#ff9b3d'; c.beginPath(); c.moveTo(-4, 11); c.lineTo(0, 19); c.lineTo(4, 11); c.fill(); c.fillStyle = '#d93a2b'; c.beginPath(); c.moveTo(-14, 13); c.lineTo(-5, 0); c.lineTo(5, 0); c.lineTo(14, 13); c.lineTo(4, 10); c.lineTo(-4, 10); c.fill(); c.fillStyle = '#eef3f5'; c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(8, -7, 7, 5, 5, 12); c.lineTo(-5, 12); c.bezierCurveTo(-7, 5, -8, -7, 0, -16); c.fill(); c.fillStyle = '#c4d0d6'; c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(8, -7, 7, 5, 5, 12); c.lineTo(1, 12); c.bezierCurveTo(4, 4, 4, -7, 0, -16); c.fill(); c.fillStyle = '#2f86b8'; c.beginPath(); c.arc(0, -3, 3.6, 0, 7); c.fill(); c.restore(); },
    bala(c, w, h) { c.fillStyle = '#ff9b3d'; rr(c, -w / 2, -h / 2, w, h, w / 2); c.fill(); c.fillStyle = '#ffe08a'; rr(c, -w / 4, -h / 2 + 2, w / 2, h / 2, w / 4); c.fill(); },
    meteoro(c, w, h) { c.save(); c.scale(w / 28, h / 28); c.fillStyle = '#7b5a4c'; c.beginPath(); [[14, 1], [9, 10], [-1, 14], [-11, 9], [-14, -2], [-7, -12], [4, -13], [12, -8]].forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.fillStyle = '#a37a66'; c.beginPath(); [[8, -7], [2, -10], [-6, -9], [-10, -1], [-4, 3], [6, 0]].forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.fillStyle = '#5c4137'; c.beginPath(); c.arc(-3, 7, 3, 0, 7); c.arc(8, 4, 2, 0, 7); c.fill(); c.restore(); },
    cofre(c, w, h) { c.save(); c.scale(w / 48, h / 40); c.fillStyle = '#7a4522'; rr(c, -22, -4, 44, 22, 3); c.fill(); c.fillStyle = '#a5632f'; rr(c, -24, -18, 48, 17, [10, 10, 2, 2]); c.fill(); c.fillStyle = '#ffc53d'; c.fillRect(-24, -5, 48, 4); c.fillRect(-15, -18, 5, 36); c.fillRect(10, -18, 5, 36); rr(c, -5, -8, 10, 11, 2); c.fill(); c.fillStyle = '#5c3216'; c.fillRect(-1.2, -4, 2.4, 4); c.restore(); },
    suelo(c, w, h) { c.fillStyle = '#8a5a3b'; rr(c, -w / 2, -h / 2, w, h, 4); c.fill(); c.fillStyle = '#4e9c5b'; rr(c, -w / 2, -h / 2, w, Math.min(8, h / 2), [4, 4, 0, 0]); c.fill(); c.fillStyle = '#6fbb77'; c.fillRect(-w / 2 + 3, -h / 2 + 1, w - 6, 2); },
    caja(c, w, h) { c.fillStyle = '#7f98a3'; rr(c, -w / 2, -h / 2, w, h, 4); c.fill(); },
  };
  const css = q => `rgba(${[q.r, q.g, q.b].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255)).join()},${q.a})`;
  let tmp = null;
  // Dibuja la escena completa del intérprete en un canvas de 480 × 270 unidades.
  root.PINTAR = function (cv, rt, noche) {
    const s = cv.width / 480, c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0);
    if (noche) { c.fillStyle = '#152a33'; c.fillRect(0, 0, 480, 270); c.fillStyle = '#e8eef0'; for (let i = 0; i < 46; i++) { const y = (i * 97 + (rt ? rt.time * (8 + i % 4 * 9) : 0)) % 270; c.globalAlpha = .25 + (i % 4) * .18; c.fillRect((i * 173) % 480, y, 1.6, 1.6); } c.globalAlpha = 1; }
    else {
      c.fillStyle = '#dff0f6'; c.fillRect(0, 0, 480, 270); c.strokeStyle = '#c5e0ea'; c.lineWidth = .7; c.beginPath(); for (let x = 60; x < 480; x += 60) { c.moveTo(x, 0); c.lineTo(x, 270); } for (let y = 60; y < 270; y += 60) { c.moveTo(0, y); c.lineTo(480, y); } c.stroke();
      c.fillStyle = '#55808f'; c.font = '500 8.5px Rubik, sans-serif'; c.textBaseline = 'top'; c.textAlign = 'left'; for (let x = 120; x < 480; x += 120) c.fillText(x, x + 2, 2); for (let y = 60; y < 270; y += 60) c.fillText(y, 2, y + 2); c.fillText('0,0', 2, 2);
    }
    if (!rt || !rt.root) return;
    const list = []; rt.walk(n => { if (n.p.position && n.p.visible !== undefined) list.push(n); }); list.sort((a, b) => Number(a.p.z_index - b.p.z_index));
    const GD = root.GD;
    for (const n of list) {
      let vis = true, al = 1, m = { r: 1, g: 1, b: 1 }, sx = 1, sy = 1; for (let q = n; q; q = q.par) { if (q.p.visible === false) vis = false; if (q.p.modulate) { al *= q.p.modulate.a; m = { r: m.r * q.p.modulate.r, g: m.g * q.p.modulate.g, b: m.b * q.p.modulate.b }; } if (q.p.scale) { sx *= q.p.scale.x; sy *= q.p.scale.y; } }
      if (!vis || al <= 0) continue; const g = GD.gpos(n), tint = m.r < .995 || m.g < .995 || m.b < .995;
      if (n.nat.name === 'Label' || n.nat.name === 'Button' || n.nat.name === 'RichTextLabel') { if (n.p.text === '') continue; c.save(); c.translate(g.x, g.y); c.scale(sx, sy); c.globalAlpha = al; c.font = '600 16px Rubik, sans-serif'; c.textBaseline = 'top'; c.textAlign = 'left'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.strokeStyle = noche ? '#152a33' : '#ffffff'; c.fillStyle = tint ? css({ ...m, a: 1 }) : noche ? '#ffffff' : '#10222b'; n.p.text.split('\n').forEach((t, i) => { c.strokeText(t, 0, i * 19); c.fillText(t, 0, i * 19); }); c.restore(); continue; }
      const drawable = n.look || ['Sprite2D', 'AnimatedSprite2D', 'CharacterBody2D', 'Area2D', 'StaticBody2D'].includes(n.nat.name); if (!drawable) continue;
      const [w, h] = n.size || [32, 32], f = D[n.look] || D.caja, pad = 14, W = Math.ceil((w + pad * 2) * s * Math.max(1, Math.abs(sx))), H = Math.ceil((h + pad * 2) * s * Math.max(1, Math.abs(sy)));
      c.save(); c.translate(g.x, g.y); c.rotate(GD.grot(n)); c.scale(sx * (n.p.flip_h ? -1 : 1), sy); c.globalAlpha = al; D.dir = n.look === 'nave' && usaMira(rt);
      if (!tint) f.call(D, c, w, h);
      else { tmp = tmp || document.createElement('canvas'); tmp.width = W; tmp.height = H; const t = tmp.getContext('2d'), kx = W / (w + pad * 2), ky = H / (h + pad * 2); t.setTransform(kx, 0, 0, ky, W / 2, H / 2); f.call(D, t, w, h); t.globalCompositeOperation = 'source-atop'; t.globalAlpha = .62; t.fillStyle = css({ ...m, a: 1 }); t.fillRect(-w, -h, w * 2, h * 2); c.drawImage(tmp, -(w / 2 + pad), -(h / 2 + pad), w + pad * 2, h + pad * 2); }
      c.restore();
    }
  };
  const usaMira = rt => rt.mira ??= /look_at/.test(rt.fuente || '');
  root.DIBUJO = function (cv, look, w = 32, h = 32) { const c = cv.getContext('2d'), s = Math.min(cv.width / (w + 4), cv.height / (h + 8)); c.setTransform(s, 0, 0, s, cv.width / 2, cv.height / 2 + s * 1.5); D.dir = false; D[look].call(D, c, w, h); };
})(window);
