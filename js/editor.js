// Editor con colores, consola y escenario. Un solo programa corre a la vez en toda la página.
(function (root) {
  const GD = root.GD, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const TIPOS = /^(int|float|bool|String|Array|Dictionary|Vector2i?|Color|Callable|Signal|Variant|void|Rect2|StringName|NodePath|Packed\w+|[A-ZÁÉÍÓÚÑ]\w*[a-záéíóúñ]\w*)$/;
  root.COLOREAR = function (src) {
    const re = /(#.*)|("""[\s\S]*?(?:"""|$)|&?"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(@\w+)|(\$"[^"\n]*"?|[$%](?=[A-Za-zÁ-ú_])[\w\/Á-ú]+)|(\b(?:0x[\da-f_]+|0b[01_]+|\d[\d_]*(?:\.\d*)?(?:e[+-]?\d+)?)\b)|([\p{L}_][\p{L}\p{N}_]*)/giu;
    let out = '', i = 0;
    for (const m of src.matchAll(re)) {
      out += esc(src.slice(i, m.index)); const w = m[0]; i = m.index + w.length;
      const cl = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'a' : m[4] ? 'd' : m[5] ? 'n' : GD.KW.has(w) ? 'k' : src[i] === '(' ? 'f' : TIPOS.test(w) ? 't' : '';
      if (w[0] === '%' && /[\w)\]"']\s*$/.test(src.slice(0, m.index))) { out += '%' + esc(w.slice(1)); continue; }
      out += cl ? `<span class="${cl}">${esc(w)}</span>` : esc(w);
    }
    return out + esc(src.slice(i));
  };
  const TK = { ArrowLeft: 'ui_left', ArrowRight: 'ui_right', ArrowUp: 'ui_up', ArrowDown: 'ui_down', ' ': 'ui_accept', Enter: 'ui_accept' };
  let vivo = null;
  root.PARAR = () => { if (vivo) vivo.parar(); };

  // o = {codigo, escena, res, texto(src): aviso al escribir, comprobar(src), alCorrer(src): tras ejecutar sin errores, original, falla, etiqueta}
  root.Editor = function (host, o) {
    const d = document.createElement('div'); d.className = 'ed'; const E = { src: o.codigo, el: d };
    d.innerHTML = `<div class="code"><div class="num" aria-hidden="true"></div><div class="caja"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(o.etiqueta || 'Código de ejemplo')}. Tab agrega sangría; pulsa Escape y luego Tab para salir."></textarea></div></div>
<div class="her"><button type="button" class="ej">Ejecutar</button>${o.comprobar ? '<button type="button" class="co">Comprobar</button>' : ''}<button type="button" class="re">Restablecer</button><button type="button" class="toque in">Sangría</button><button type="button" class="toque de">Quitar sangría</button><span></span></div>
<div class="escena" hidden><canvas width="960" height="540" tabindex="0" role="img" aria-label="Escenario del juego"></canvas><div class="teclas" hidden></div></div><div class="sal" role="log" hidden></div><div class="fallo" role="alert" hidden></div>`;
    host.append(d); const $ = q => d.querySelector(q), ta = $('textarea'), pre = $('pre'), num = $('.num'), sal = $('.sal'), fa = $('.fallo'), cv = $('canvas'), es = $('.escena'), tec = $('.teclas'), ej = $('.ej'), est = $('.her span');
    let bad = 0, rt = null, raf = 0, last = 0, fuera = false;
    const pinta = () => {
      const n = E.src.split('\n').length; num.innerHTML = Array.from({ length: n }, (_, i) => i + 1 === bad ? `<b>${i + 1}</b>` : i + 1).join('\n');
      const h = COLOREAR(E.src); pre.innerHTML = (bad && !/"""/.test(E.src) ? h.split('\n').map((l, i) => i + 1 === bad ? `<span class="err">${l || ' '}</span>` : l).join('\n') : h) + '\n';
    };
    const pon = (s, quiet) => { E.src = s; ta.value = s; bad = 0; pinta(); if (!quiet && o.texto) o.texto(s); };
    E.poner = pon; ta.value = E.src; pinta();
    ta.addEventListener('input', () => { E.src = ta.value; bad = 0; pinta(); if (o.texto) o.texto(E.src); });
    const mete = t => { if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
    const sangra = quitar => {
      const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value; ta.focus();
      if (!quitar && s === e) return mete('\t');
      const a = v.lastIndexOf('\n', s - 1) + 1; let b = v.indexOf('\n', e > s && v[e - 1] === '\n' ? e - 1 : e); if (b < 0) b = v.length; const t = v.slice(a, b), r = quitar ? t.replace(/^(\t| {1,4})/gm, '') : t.replace(/^(?=.)/gm, '\t'); if (r === t) return;
      ta.setSelectionRange(a, b); mete(r); ta.setSelectionRange(s === e ? Math.max(a, s - 1) : a, s === e ? Math.max(a, s - 1) : a + r.length);
    };
    const comenta = () => { const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, a = v.lastIndexOf('\n', s - 1) + 1; let b = v.indexOf('\n', e); if (b < 0) b = v.length; const t = v.slice(a, b), on = t.split('\n').every(l => !l.trim() || /^\s*#/.test(l)); const r = on ? t.replace(/^(\s*)# ?/gm, '$1') : t.replace(/^(\s*)(?=\S)/gm, '$1# '); ta.setSelectionRange(a, b); mete(r); };
    ta.addEventListener('keydown', e => {
      if (e.key === 'Escape') { fuera = true; return; }
      if (e.key === 'Tab' && !fuera) { e.preventDefault(); sangra(e.shiftKey); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (e.shiftKey && o.comprobar) $('.co').click(); else E.correr(); }
      else if (e.key === '/' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); comenta(); }
      else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const v = ta.value.slice(0, ta.selectionStart), l = v.slice(v.lastIndexOf('\n') + 1); mete('\n' + /^\s*/.exec(l)[0] + (/:\s*(#.*)?$/.test(l) && l.trim()[0] !== '#' ? '\t' : '')); }
      if (e.key !== 'Escape') fuera = false;
    });
    $('.in').onclick = () => sangra(false); $('.de').onclick = () => sangra(true);
    $('.re').onclick = () => { if (E.src === o.original) return; const antes = E.src; E.parar(); limpia(); pon(o.original); est.innerHTML = '<button type="button">Deshacer</button>'; est.firstChild.onclick = () => { pon(antes); est.textContent = ''; }; };
    const limpia = () => { sal.innerHTML = ''; sal.hidden = true; fa.hidden = true; bad = 0; est.textContent = ''; pinta(); };
    const rico = t => esc(t).replace(/\[(\/?)(b|i|u)\]/g, '<$1$2>').replace(/\[color=([#\w]+)\]/g, '<span style="color:$1">').replace(/\[\/color\]/g, '</span>');
    E.error = x => { bad = x.line; pinta(); fa.hidden = false; fa.innerHTML = `<b>${x.line ? 'Línea ' + x.line + '. ' : ''}</b>${esc(x.message)}${x.en ? `<small>En Godot: ${esc(x.en)}</small>` : ''}`; };
    const cuadro = () => { if (es.hidden) return; PINTAR(cv, rt, o.escena && o.escena.noche); };
    E.parar = () => { cancelAnimationFrame(raf); if (rt) rt.stop(); ej.textContent = 'Ejecutar'; est.textContent = ''; if (vivo === E) vivo = null; };
    E.correr = () => {
      PARAR(); limpia(); const lineas = []; let sucio = false; sal.hidden = false;
      const vuelca = () => { if (!sucio) return; sucio = false; sal.innerHTML = lineas.slice(-400).join('\n'); sal.scrollTop = sal.scrollHeight; };
      rt = new GD.Runtime({ out: (t, k) => { lineas.push(k === 'err' ? `<span class="er">${esc(t)}</span>` : k === 'warn' ? `<span class="wa">${esc(t)}</span>` : k === 'rich' ? rico(t) : esc(t)); sucio = true; }, error: x => { vuelca(); E.error(x); }, res: o.res, fs: root.ARCHIVOS });
      rt.fuente = E.src; vivo = E; rt.start(E.src, o.escena); if (o.escena) { es.hidden = false; if (o.escena.controles) { controles(); cv.focus({ preventScroll: true }); } es.scrollIntoView({ block: 'nearest' }); } vuelca(); cuadro(); if (o.alCorrer && !rt.err) o.alCorrer(E.src, E);
      const fin = () => { vuelca(); cuadro(); if (!lineas.length && !rt.err) { sal.innerHTML = '<span class="no">' + (o.escena ? 'Mira el escenario. No se imprimió nada.' : 'El código terminó sin mostrar nada en la consola.') + '</span>'; } E.parar(); if (o.escena && !rt.err && o.escena.controles) est.textContent = ''; };
      if (!rt.busy() && !(o.escena && o.escena.controles && !rt.err)) return fin(); ej.textContent = 'Detener'; est.textContent = 'En marcha'; if (o.escena) sal.hidden = !lineas.length; last = performance.now(); let ac = 0;
      const paso = t => {
        if (vivo !== E) return; ac += Math.min(.1, (t - last) / 1000); last = t;
        while (ac >= 1 / 60 - .002) { ac = Math.max(0, ac - 1 / 60); rt.frame(1 / 60); if (rt.halt || rt.quit) break; }
        if (lineas.length) sal.hidden = false; vuelca(); cuadro();
        if (rt.halt || rt.quit || !(rt.busy() || (o.escena && o.escena.controles) || Object.keys(rt.all.find(n => n.sig && Object.values(n.sig).some(l => l.some(x => x.aw))) || {}).length && o.escena)) return fin(); raf = requestAnimationFrame(paso);
      };
      raf = requestAnimationFrame(paso);
    };
    const controles = () => {
      if (tec.childElementCount) { tec.hidden = false; return; } tec.hidden = false;
      tec.innerHTML = [['ui_left', '◀', 'Izquierda'], ['ui_up', '▲', 'Arriba'], ['ui_down', '▼', 'Abajo'], ['ui_right', '▶', 'Derecha'], ['ui_accept', 'Espacio', 'Espacio']].map(([a, t, l]) => `<button type="button" data-a="${a}" aria-label="${l}"${a === 'ui_accept' ? ' class="esp"' : ''}>${t}</button>`).join('');
      tec.querySelectorAll('button').forEach(b => { const s = v => ev => { ev.preventDefault(); b.classList.toggle('on', v); if (rt) rt.press(b.dataset.a, v); }; b.onpointerdown = s(true); b.onpointerup = b.onpointerleave = b.onpointercancel = s(false); b.oncontextmenu = e => e.preventDefault(); });
    };
    const tecla = v => e => { const a = TK[e.key]; if (!a || !rt || vivo !== E) return; e.preventDefault(); if (e.repeat) return; rt.press(a, v); tec.querySelector(`[data-a=${a}]`)?.classList.toggle('on', v); };
    cv.addEventListener('keydown', tecla(true)); cv.addEventListener('keyup', tecla(false)); cv.addEventListener('blur', () => { if (rt) [...rt.keys].forEach(k => rt.press(k, false)); tec.querySelectorAll('.on').forEach(b => b.classList.remove('on')); }); cv.onclick = () => cv.focus();
    cv.addEventListener('pointermove', e => { if (!rt) return; const r = cv.getBoundingClientRect(); rt.mouse = new GD.V2((e.clientX - r.left) / r.width * 480, (e.clientY - r.top) / r.height * 270); });
    ej.onclick = () => { if (vivo === E) { E.parar(); if (!sal.innerHTML) sal.hidden = true; } else E.correr(); };
    if (o.comprobar) $('.co').onclick = () => { PARAR(); limpia(); o.comprobar(E.src, E); };
    if (o.escena) { es.hidden = false; const muestra = new GD.Runtime({ res: o.res }); muestra.start('extends ' + (o.escena.main.t || 'Node2D') + '\n', o.escena); rt = muestra; muestra.halt = true; const p = () => { if (rt === muestra) cuadro(); }; p(); document.fonts?.ready.then(p); }
    return E;
  };
  root.ARCHIVOS = {};
  root.ESC = esc;
})(window);
