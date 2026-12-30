// Navegación, mapa, lecciones, progreso guardado, laboratorio, chuleta y glosario.
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], esc = ESC;
  const NIV = ['', 'Básico', 'Intermedio', 'Avanzado'], porId = Object.fromEntries(CURSO.map(l => [l.id, l])), KEY = 'curso-gdscript-v1';
  CURSO.forEach((l, i) => { l.i = i; l.n = CURSO.filter(x => x.nivel === l.nivel).indexOf(l) + 1; });

  // ---------- progreso: navegador + nube privada de cada persona ----------
  // hechas: retos superados. vis: lecciones abiertas. ult y ultT: dónde quedó el robot y cuándo.
  let S = { hechas: {}, vis: {}, quiz: {}, cod: {}, ult: null, ultT: 0 }, doc = null, enc = false, pend = false, tm = 0;
  const une = (a, b) => { if (!b) return a; const r = { hechas: { ...b.hechas, ...a.hechas }, vis: { ...b.vis, ...a.vis }, quiz: { ...b.quiz, ...a.quiz }, cod: { ...b.cod } }, m = a.ult && (a.ultT || 0) >= (b.ultT || 0) || !b.ult ? a : b; r.ult = m.ult || null; r.ultT = m.ultT || 0; for (const k in a.cod) if (!r.cod[k] || a.cod[k].t >= r.cod[k].t) r.cod[k] = a.cod[k];
    for (const k of [...Object.keys(r.hechas), ...Object.keys(r.cod), ...Object.keys(r.quiz).map(k => k.replace(/-\d+$/, '')), r.ult]) if (porId[k] && !r.vis[k]) r.vis[k] = 1; return r; };
  try { S = une(S, JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
  const plano = () => JSON.parse(JSON.stringify(S));
  const sube = async () => {
    if (!doc) return; if (enc) { pend = true; return; } enc = true;
    try { const s = await doc.get(); if (s.exists) S = une(S, s.data()); await doc.set(plano()); nube(true); } catch (e) { nube(false); }
    enc = false; if (pend) { pend = false; sube(); }
  };
  const guarda = ya => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } clearTimeout(tm); tm = setTimeout(sube, ya ? 50 : 2500); };
  const nube = ok => { $('#guardado').textContent = ok ? 'Tu avance se guarda en tu cuenta y te sigue en otros dispositivos.' : 'Tu avance se guarda en este navegador.'; };
  (async () => {
    try {
      if (!window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
      const d = db.doc('data/users/' + id + '/progreso'), s = await d.get(), antes = JSON.stringify(S); if (s.exists) S = une(S, s.data()); doc = d; nube(true);
      if (JSON.stringify(S) !== antes) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (vista === 'inicio') inicio(); else if (vista === 'leccion') indice(porId[actual]); }
      if (!s.exists && (Object.keys(S.hechas).length || Object.keys(S.cod).length)) sube();
    } catch (e) { nube(false); }
  })();
  const codigo = (id, base) => S.cod[id]?.s ?? base;
  const anota = (id, s, base) => { if (s === base) delete S.cod[id]; if (s !== base) S.cod[id] = { s, t: Date.now() }; else S.cod[id] = { s: base, t: Date.now() }; guarda(); };

  // ---------- texto con formato ----------
  const enl = t => t.split(/(~[^~]+~)/).map(x => x.length > 2 && x[0] === '~' ? `<code>${esc(x.slice(1, -1))}</code>` : esc(x.replace(/\\\*/g, '\u0001')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*(?!\s)(.+?)\*/g, '$1<em>$2</em>').replace(/\u0001/g, '*')).join('');
  const texto = t => t.split(/\n\n+/).map(p => { const L = p.split('\n'), k = L.findIndex(l => l.startsWith('- ')); if (k < 0) return `<p>${enl(p)}</p>`; return (k ? `<p>${enl(L.slice(0, k).join(' '))}</p>` : '') + '<ul>' + L.slice(k).map(l => `<li>${enl(l.replace(/^- /, ''))}</li>`).join('') + '</ul>'; }).join('');

  const tabla = b => `<div class="tb"><table><thead><tr>${b.tabla.map(c => `<th scope="col">${enl(c)}</th>`).join('')}</tr></thead><tbody>${b.filas.map(f => `<tr>${f.map(c => `<td>${enl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const cajas = a => `<div class="cajas" role="img" aria-label="${esc(a.map((x, i) => `posición ${i}: ${x}`).join(', '))}">${a.map((x, i) => `<div><i>${i}</i><b>${esc(x)}</b><i>${i - a.length}</i></div>`).join('')}</div>`;

  // ---------- mapa ----------
  const cielo = [null,
    `<svg viewBox="0 0 1200 600" preserveAspectRatio="none"><path d="M0 330Q180 250 380 330T760 310T1200 340V600H0Z" fill="light-dark(#8fcf9a,#1f5a45)"/><path d="M0 430Q240 350 520 440T1200 400V600H0Z" fill="light-dark(#5fb36a,#19493a)"/><path d="M0 545Q300 480 640 550T1200 520V600H0Z" fill="light-dark(#3f9457,#123a2f)"/></svg>`,
    `<svg viewBox="0 0 1200 600" preserveAspectRatio="none"><path d="M0 360L90 360L120 250L300 250L330 370L560 370L590 300L720 300L745 380L900 380L930 220L1090 220L1120 350L1200 350V600H0Z" fill="light-dark(#f4b06f,#6b4127)"/><path d="M0 470L150 460L190 390L340 390L380 480L700 470L740 410L880 410L920 480L1200 460V600H0Z" fill="light-dark(#dd8148,#55301d)"/><path d="M0 550Q320 500 640 548T1200 530V600H0Z" fill="light-dark(#b95f31,#3d2114)"/></svg>`,
    `<svg viewBox="0 0 1200 600" preserveAspectRatio="none"><path d="M0 520Q300 430 640 510T1200 470V600H0Z" fill="#d9e4e6"/><path d="M0 560Q360 500 700 562T1200 530V600H0Z" fill="#aebfc4"/></svg>`];
  const adorno = [null, '', '', `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice"><g fill="#fff">${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 197) % 1200}" cy="${(i * 83) % 460}" r="${1.2 + i % 3 * .6}" opacity="${.3 + i % 4 * .18}"/>`).join('')}</g></svg>`];
  const CORTO = { process: '_process y delta', export: '@export', abstractas: 'static y clases abstractas', dinamico: 'Código flexible', rutas: 'Encontrar el camino' };
  const siguiente = () => CURSO.find(l => !S.hechas[l.id]) || null;
  // El robot espera en la última lección abierta. Si ya está superada, avanza a la próxima pendiente.
  const donde = () => { const l = porId[S.ult]; if (!l) return siguiente(); return S.hechas[l.id] ? CURSO.slice(l.i + 1).find(x => !S.hechas[x.id]) || siguiente() || l : l; };
  const mapa = () => {
    const sig = donde();
    for (const z of $$('.zona')) {
      const nv = +z.dataset.n, L = CURSO.filter(l => l.nivel === nv), r = $('.ruta', z), W = r.clientWidth; if (!W) continue; if (!$('.fondo', z).firstChild) $('.fondo', z).innerHTML = adorno[nv] + cielo[nv];
      const col = Math.max(3, Math.min(7, Math.floor(W / 128))), cw = W / col, rh = 138, y0 = 78;
      const P = L.map((l, i) => { const f = Math.floor(i / col), c = f % 2 ? col - 1 - i % col : i % col; return [cw * (c + .5), y0 + f * rh + (c % 2 ? 14 : 0)]; });
      let d = ''; P.forEach(([x, y], i) => { if (!i) { d = `M${x} ${y}`; return; } const [a, b] = P[i - 1]; if (Math.floor(i / col) !== Math.floor((i - 1) / col)) { const s = Math.floor((i - 1) / col) % 2 ? -1 : 1; d += `C${a + s * cw * .5} ${b + 30} ${x + s * cw * .5} ${y - 30} ${x} ${y}`; } else d += `Q${(a + x) / 2} ${(b + y) / 2 + (i % 2 ? 10 : -10)} ${x} ${y}`; });
      r.style.height = y0 + (Math.ceil(L.length / col) - 1) * rh + 92 + 'px';
      r.innerHTML = `<svg aria-hidden="true"><path d="${d}" stroke="${nv === 3 ? '#0b2128' : '#0f4c5c'}" stroke-width="15" opacity="${nv === 3 ? 1 : .28}"/><path d="${d}" stroke="${nv === 3 ? '#8fb2bc' : '#fffaf0'}" stroke-width="7" stroke-dasharray="1 15"/></svg>` + L.map((l, i) => { const ok = S.hechas[l.id], aq = sig === l, vi = !ok && S.vis[l.id]; return `<a class="p${ok ? ' ok' : ''}${vi ? ' vi' : ''}${aq ? ' aqui' : ''}${l.proyecto ? ' pr' : ''}" href="#l-${l.id}" style="left:${P[i][0]}px;top:${P[i][1] - 27}px"${aq ? ' aria-current="step"' : ''}>${aq ? '<canvas width="104" height="116" aria-hidden="true"></canvas>' : ''}<b>${ok ? '✓' : l.i + 1}</b><span>${esc(CORTO[l.id] || l.t)}</span>${ok ? '<em class="oc">Superada</em>' : vi ? '<em class="oc">Abierta</em>' : ''}</a>`; }).join('');
      const c = $('canvas', r); if (c) DIBUJO(c, 'robot');
    }
  };
  const inicio = () => {
    const t = Object.keys(S.hechas).filter(k => porId[k]).length, s = donde(), b = $('#seguir'), v = Object.keys(S.vis).length;
    b.textContent = t === CURSO.length ? 'Repasar desde el principio' : !t && !v ? 'Empezar por la primera lección' : 'Continuar: ' + s.t; $('#ver').hidden = !t && !v; b.href = '#l-' + (t === CURSO.length ? CURSO[0] : s || CURSO[0]).id;
    $('#avance').innerHTML = [1, 2, 3].map(n => {
      const L = CURSO.filter(l => l.nivel === n), h = L.filter(l => S.hechas[l.id]).length, a = L.filter(l => S.vis[l.id] || S.hechas[l.id]).length, pc = x => x / L.length * 100 + '%';
      return `<div><span>${NIV[n]}</span><span>${a} de ${L.length} abiertas, ${h} superada${h === 1 ? '' : 's'}</span><i><u style="width:${pc(a)}"></u><b style="width:${pc(h)}"></b></i></div>`;
    }).join('') + '<p><i class="ce"></i>Lección abierta <i class="am"></i>Reto superado</p>'; mapa();
  };
  const alRobot = b => $('.p.aqui')?.scrollIntoView({ block: 'center', behavior: b }); $('#ver').onclick = () => alRobot('smooth');
  const roM = new ResizeObserver(() => { if (vista === 'inicio') mapa(); }); roM.observe($('#v-inicio'));

  // ---------- lección ----------
  const indice = l => { $('#indice').innerHTML = `<h2>${NIV[l.nivel]}</h2>` + CURSO.filter(x => x.nivel === l.nivel).map(x => `<a href="#l-${x.id}" class="${x === l ? 'on' : ''}${S.hechas[x.id] ? ' ok' : ''}"${x === l ? ' aria-current="page"' : ''}><i>${S.hechas[x.id] ? '✓' : x.i + 1}</i>${esc(x.t)}</a>`).join(''); };
  const copia = (b, s) => navigator.clipboard?.writeText(s).then(() => { b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 1500); }, () => { b.textContent = 'No se pudo copiar'; });
  const fijo = (host, src, cab) => { const e = document.createElement('div'); e.className = 'ed'; e.innerHTML = `<div class="cabeza"><span>${cab}</span><button type="button">Copiar</button></div><div class="code" tabindex="0"><div class="num" aria-hidden="true">${src.split('\n').map((_, i) => i + 1).join('\n')}</div><div class="caja"><pre>${COLOREAR(src)}</pre></div></div>`; host.append(e); $('button', e).onclick = ev => copia(ev.target, src); return e; };
  const baraja = (n, s) => { const a = [...Array(n).keys()]; let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; for (let i = n - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const leccion = l => {
    const A = $('#leccion'); A.innerHTML = `<p class="donde">${NIV[l.nivel]}, lección ${l.i + 1} de ${CURSO.length}. Unos ${l.min} minutos</p><h1>${esc(l.t)}</h1><p class="meta">${esc(l.meta)}</p>`; S.ult = l.id; S.ultT = Date.now(); S.vis[l.id] ??= Date.now(); indice(l);
    const caja = () => { const d = document.createElement('div'); A.append(d); return d; };
    for (const b of l.cuerpo) { if (typeof b === 'string') { const d = caja(); d.innerHTML = texto(b); } else if (b.tabla) caja().innerHTML = tabla(b); else if (b.cajas) caja().innerHTML = cajas(b.cajas); else if (b.ojo) { const d = caja(); d.className = 'ojo'; d.innerHTML = '<b>Cuidado</b>' + texto(b.ojo); } else if (b.g) fijo(caja(), b.g, 'Para el editor de Godot'); else Editor(caja(), { codigo: b.c, original: b.c, escena: b.escena, res: b.res }); }
    // preguntas
    const q = caja(); q.innerHTML = `<h2>${l.quiz.length > 1 ? 'Comprueba lo que entendiste' : 'Una pregunta rápida'}</h2>`;
    l.quiz.forEach((x, n) => {
      const f = document.createElement('fieldset'), k = l.id + '-' + n; f.className = 'q'; f.innerHTML = `<legend>${esc(x.q)}</legend>` + baraja(x.o.length, k).map(i => `<button type="button" data-i="${i}">${esc(x.o[i])}</button>`).join('') + '<p role="status"></p>'; q.append(f);
      const ok = () => { $$('button', f).forEach(b => { b.disabled = true; b.classList.toggle('si', +b.dataset.i === x.a); b.classList.remove('no'); }); $('p', f).innerHTML = `<b>Correcto.</b> ${esc(x.e)}`; };
      f.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (+b.dataset.i === x.a) { S.quiz[k] = 1; guarda(); ok(); } else { b.classList.add('no'); b.disabled = true; $('p', f).innerHTML = '<b class="no">Esa no es.</b> Prueba con otra respuesta.'; } }; if (S.quiz[k]) ok();
    });
    // reto
    const t = l.reto, R = document.createElement('section'); R.id = 'reto'; A.append(R); let pis = 0;
    R.innerHTML = `<h2>${l.proyecto ? 'El proyecto' : 'Reto'}: ${esc(t.t)}</h2><div>${texto(t.txt)}</div><div id="taller"></div><div id="res" aria-live="polite"></div><div id="ayuda"></div><div class="fila"><button type="button" class="sec" id="pista">Ver una pista</button><button type="button" class="sec" id="sol">Ver una solución</button></div>`;
    const lista = r => `<ul class="pru">${r.map(x => `<li class="${x.ok ? 'si' : 'no'}"><i>${x.ok ? '✓' : '✗'}</i><div>${enl(x.m || '')}${!x.ok && x.det ? `<small>${esc(x.det)}</small>` : ''}</div></li>`).join('')}</ul>`;
    const comprobar = (src, E, solo) => {
      const r = CORREGIR(t, src), z = $('#res'); if (solo && !r.ok) return; if (r.error) { z.innerHTML = '<p class="nota">Hay un error que impide revisar el reto. Corrígelo y vuelve a comprobar.</p>'; E.error(r.error); return; }
      if (r.ok) {
        const prim = !S.hechas[l.id]; if (prim) S.hechas[l.id] = Date.now(); guarda(true); indice(l); const sg = CURSO[l.i + 1], todo = CURSO.every(x => S.hechas[x.id]);
        z.innerHTML = `<div class="logro"><canvas width="104" height="116" aria-hidden="true"></canvas><p>${todo && !sg ? '¡Terminaste el curso completo! Ya puedes crear tu propio juego.' : l.proyecto ? `¡Proyecto terminado! Completaste ${NIV[l.nivel].toLowerCase()}.` : 'Reto superado.'}</p><a class="boton" href="${sg ? '#l-' + sg.id : '#inicio'}">${sg ? 'Siguiente lección' : 'Volver al mapa'}</a></div>` + lista(r.res); DIBUJO($('canvas', z), l.proyecto ? 'estrella' : 'robot', l.proyecto ? 24 : 32, l.proyecto ? 24 : 32);
      } else z.innerHTML = lista(r.res); if (!solo) z.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    Editor($('#taller'), { codigo: codigo(l.id, t.base), original: t.base, escena: t.escena, res: t.res, etiqueta: 'Tu solución', texto: s => anota(l.id, s, t.base), comprobar, alCorrer: (s, E) => { if (!S.hechas[l.id]) comprobar(s, E, true); } });
    $('#pista').onclick = e => { const d = document.createElement('div'); d.className = 'pista'; d.innerHTML = `<b>Pista ${pis + 1}.</b>${enl(t.pistas[pis])}`; $('#ayuda').append(d); if (++pis >= t.pistas.length) { e.target.disabled = true; e.target.textContent = 'No hay más pistas'; } };
    $('#sol').onclick = e => { e.target.disabled = true; fijo($('#ayuda'), t.sol, 'Una solución posible'); };
    const pv = CURSO[l.i - 1], nx = CURSO[l.i + 1], p = document.createElement('nav'); p.className = 'paso'; p.setAttribute('aria-label', 'Lecciones vecinas'); p.innerHTML = (pv ? `<a href="#l-${pv.id}">Anterior: ${esc(pv.t)}</a>` : '<a href="#inicio">Volver al mapa</a>') + (nx ? `<a href="#l-${nx.id}">Siguiente: ${esc(nx.t)}</a>` : '<a href="#inicio">Volver al mapa</a>'); A.append(p);
  };

  // ---------- laboratorio ----------
  const pl = { t: 'CharacterBody2D', n: 'Jugador', pos: [60, 200], size: [32, 32], look: 'robot' }, tierra = (x, y, w, h) => ({ t: 'StaticBody2D', n: 'Suelo', pos: [x, y], size: [w, h], look: 'suelo' }), mon = (x, y) => ({ t: 'Area2D', n: 'Moneda', pos: [x, y], size: [22, 22], look: 'moneda', groups: ['monedas'] });
  const LAB = {
    consola: { t: 'Consola', c: 'extends Node\n\nfunc _ready():\n\tprint("Prueba lo que quieras")\n' },
    dados: { t: 'Dados al azar', c: 'extends Node\n\nfunc _ready():\n\tvar conteo := {}\n\tfor i in 600:\n\t\tvar suma := randi_range(1, 6) + randi_range(1, 6)\n\t\tconteo[suma] = conteo.get(suma, 0) + 1\n\n\tfor suma in range(2, 13):\n\t\tprint("%2d %s" % [suma, "#".repeat(conteo.get(suma, 0) / 4)])\n' },
    libre: { t: 'Movimiento libre', c: 'extends Node2D\n\nvar velocidad := 200.0\n\nfunc _process(delta):\n\tposition += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * velocidad * delta\n', e: { controles: true, main: { t: 'Node2D', n: 'Jugador', pos: [240, 135], size: [32, 32], look: 'robot' } } },
    saltos: { t: 'Plataformas con monedas', c: 'extends CharacterBody2D\n\nconst VELOCIDAD := 170.0\nconst SALTO := -400.0\nconst GRAVEDAD := 900.0\n\nvar monedas := 0\n\nfunc _ready():\n\tfor moneda in get_tree().get_nodes_in_group("monedas"):\n\t\tmoneda.body_entered.connect(_on_moneda_tocada.bind(moneda))\n\nfunc _physics_process(delta):\n\tif not is_on_floor():\n\t\tvelocity.y += GRAVEDAD * delta\n\tif Input.is_action_just_pressed("ui_accept") and is_on_floor():\n\t\tvelocity.y = SALTO\n\tvar objetivo := Input.get_axis("ui_left", "ui_right") * VELOCIDAD\n\tvelocity.x = move_toward(velocity.x, objetivo, 900 * delta)\n\tmove_and_slide()\n\nfunc _on_moneda_tocada(_cuerpo, moneda) -> void:\n\tmonedas += 1\n\tprint("Monedas: ", monedas)\n\tmoneda.queue_free()\n', e: { controles: true, main: { ...pl, after: false }, world: [tierra(240, 255, 480, 30), tierra(180, 185, 90, 14), tierra(320, 120, 90, 14), tierra(440, 190, 70, 14), mon(180, 160), mon(320, 95), mon(440, 165)] } },
    guardian: { t: 'Persecución', c: 'extends Node2D\n\nvar velocidad := 95.0\n\nfunc _process(delta):\n\tvar jugador = $"../Jugador"\n\tposition = position.move_toward(jugador.position, velocidad * delta)\n\tif position.distance_to(jugador.position) < 26:\n\t\tprint("¡Te atrapé!")\n\t\tposition = Vector2(randf_range(20, 460), 30)\n', e: { controles: true, main: { t: 'Node2D', n: 'Enemigo', pos: [60, 40], size: [32, 32], look: 'enemigo' }, world: [{ t: 'Node2D', n: 'Jugador', pos: [240, 180], size: [32, 32], look: 'robot', src: 'extends Node2D\nfunc _process(d):\n\tposition += Input.get_vector("ui_left","ui_right","ui_up","ui_down") * 170 * d\n\tposition = position.clamp(Vector2(16,16), Vector2(464,254))\n' }] } },
  };
  $('#plantilla').innerHTML = Object.entries(LAB).map(([k, v]) => `<option value="${k}">${v.t}</option>`).join('');
  const lab = (k, src) => { PARAR(); const v = LAB[k]; $('#lab').innerHTML = ''; Editor($('#lab'), { codigo: src ?? v.c, original: v.c, escena: v.e, etiqueta: 'Laboratorio', texto: s => { S.cod.lab = { s, t: Date.now(), k }; guarda(); } }); $('#plantilla').value = k; };
  $('#usar').onclick = () => { const a = S.cod.lab, k = $('#plantilla').value, n = $('#aviso-lab'); lab(k); S.cod.lab = { s: LAB[k].c, t: Date.now(), k }; guarda(); n.hidden = !(a && a.s !== LAB[a.k]?.c); if (!n.hidden) { n.innerHTML = 'Se cargó la plantilla y se reemplazó tu código. <button type="button" class="sec">Recuperar mi código</button>'; $('button', n).onclick = () => { S.cod.lab = { ...a, t: Date.now() }; guarda(); lab(LAB[a.k] ? a.k : 'consola', a.s); n.hidden = true; }; } };

  // ---------- chuleta ----------
  const sin = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const chuleta = () => { const b = sin($('#buscar').value.trim()); const h = CHULETA.map(g => { const e = g.n.filter(([c, x]) => !b || sin(g.t + ' ' + c + ' ' + x).includes(b)); return e.length ? `<section class="ficha"><h2>${esc(g.t)}</h2><dl>${e.map(([c, x]) => `<div><dt>${esc(c)}</dt><dd>${enl(x)}</dd></div>`).join('')}</dl></section>` : ''; }).join(''); $('#fichas').innerHTML = h || '<p>No hay resultados. Prueba con otra palabra, como «array» o «texto».</p>'; };
  $('#buscar').oninput = chuleta;

  // ---------- glosario ----------
  const glosario = () => {
    const b = sin($('#buscarg').value.trim()), va = t => !b || sin(t).includes(b);
    const g = SIGNOS.map(g => { const f = g.n.filter(x => va(g.t + ' ' + x.join(' '))); return f.length ? `<section class="ficha"><h2>${esc(g.t)}</h2><dl>${f.map(([s, l, q, e]) => `<div class="sg"><dt>${esc(s)}</dt><dd><b>${esc(l)}</b>${esc(q)}<code>${esc(e.trim())}</code></dd></div>`).join('')}</dl></section>` : ''; }).join('');
    const w = PALABRAS.filter(x => va(x[0] + ' ' + x[1]));
    $('#signos').innerHTML = g; $('#palabras').innerHTML = w.map(([p, d, l]) => `<div><dt>${esc(p)}</dt><dd>${esc(d)} <a href="#l-${l}">Lección ${porId[l].i + 1}</a></dd></div>`).join('');
    $('#hs').hidden = !g; $('#hp').hidden = !w.length; $('#nada').hidden = !!(g || w.length);
  };
  $('#buscarg').oninput = glosario;

  // ---------- rutas ----------
  let vista = '', actual = '';
  const ir = () => {
    PARAR(); const de = vista, h = decodeURIComponent(location.hash.slice(1)), l = h.startsWith('l-') && porId[h.slice(2)]; vista = l ? 'leccion' : ['laboratorio', 'chuleta', 'glosario'].includes(h) ? h : 'inicio'; actual = l ? l.id : '';
    for (const v of ['inicio', 'leccion', 'laboratorio', 'chuleta', 'glosario']) $('#v-' + v).hidden = v !== vista; $$('#barra nav a').forEach(a => { const on = a.dataset.v === vista || (l && a.dataset.v === 'inicio'); a.classList.toggle('on', !!on); });
    if (l) { leccion(l); guarda(); } else if (vista === 'inicio') inicio(); else if (vista === 'chuleta') chuleta(); else if (vista === 'glosario') glosario(); else if (!$('#lab').firstChild) { const s = S.cod.lab; lab(s && LAB[s.k] ? s.k : 'consola', s?.s); }
    scrollTo(0, 0); if (vista === 'inicio' && de === 'leccion') alRobot('auto');
  };
  DIBUJO($('#logo'), 'robot'); addEventListener('hashchange', ir); addEventListener('pagehide', () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } });
  window.claude?.hot?.snapshot(() => ({ S: plano(), y: scrollY })); const arranca = d => { if (d && d.S) S = une(d.S, S); ir(); if (d && d.y) setTimeout(() => scrollTo(0, d.y), 60); };
  if (window.claude?.hot?.ready) window.claude.hot.ready(arranca); else arranca(window.claude?.hot?.data ?? {});
}
