// Intérprete de GDScript, parte 3: clases nativas de Godot en miniatura (nodos, señales, temporizadores, tweens, archivos).
(function (root) {
  const GD = root.GD, { G, err, V2, Color, R2, Arr, Dict, Callable, Signal, Inst, ClassRef, str, TN, truthy, I, num, C } = GD;
  const N = Number, z = () => new V2(0, 0), rt = () => G.rt;
  const NAT = GD.NAT = {};
  const def = (name, base, o = {}) => { const b = NAT[base]; NAT[name] = { name, base: b || null, props: {}, methods: {}, signals: [], statics: {}, consts: {}, ...o, isNode: !!(b && b.isNode) || name === 'Node' }; };
  GD.natFind = (n, kind, name) => { for (; n; n = n.base) { const t = n[kind]; if (Array.isArray(t) ? t.includes(name) : Object.prototype.hasOwnProperty.call(t, name)) return Array.isArray(t) ? name : t[name]; } return undefined; };
  GD.natIs = (n, m) => { for (; n; n = n.base) if (n === m) return true; return false; };
  const P = (d, x) => ({ d, ...x });
  const dirty = 0; void dirty;

  def('Object', null, {
    signals: ['script_changed'],
    methods: {
      get_class: [0, 0, o => o.nat.name], is_class: [1, 1, (o, n) => { for (let c = o.nat; c; c = c.base) if (c.name === n) return true; return false; }], get_instance_id: [0, 0, o => I(o.id)], to_string: [0, 0, o => str(o)], free: [0, 0, o => { rt().free(o); return null; }],
      has_method: [1, 1, (o, n) => !!(o.cls && o.cls.find(n)?.k === 'func') || !!GD.natFind(o.nat, 'methods', n)], has_signal: [1, 1, (o, n) => rt().hasSignal(o, n)], call: [1, 99, (o, n, ...a) => rt().callM(o, n, a)], callv: [2, 2, (o, n, a) => rt().callM(o, n, a.a)], call_deferred: [1, 99, (o, n, ...a) => { rt().deferred.push(() => o.freed || rt().callM(o, n, a)); return null; }], set_deferred: [2, 2, (o, n, v) => { rt().deferred.push(() => GD.setMember(o, n, v)); return null; }],
      get: [1, 1, (o, n) => rt().hasMember(o, n) ? GD.member(o, n) : null], set: [2, 2, (o, n, v) => { if (rt().hasMember(o, n)) GD.setMember(o, n, v); return null; }], emit_signal: [1, 99, (o, n, ...a) => { rt().emit(o, n, a); return 0n; }], connect: [2, 3, (o, n, c, f = 0n) => rt().connect(o, n, c, N(f))], disconnect: [2, 2, (o, n, c) => GD.M.Signal.disconnect[2](new Signal(o, n), c)], is_connected: [2, 2, (o, n, c) => GD.M.Signal.is_connected[2](new Signal(o, n), c)],
      set_meta: [2, 2, (o, n, v) => { (o.meta ??= {})[n] = v; return null; }], get_meta: [1, 2, (o, n, d = null) => o.meta && n in o.meta ? o.meta[n] : d], has_meta: [1, 1, (o, n) => !!o.meta && n in o.meta], is_queued_for_deletion: [0, 0, o => !!o.dying], get_script: [0, 0, o => o.cls ? new ClassRef(o.cls, o.nat) : null], get_property_list: [0, 0, o => { const a = []; for (let c = o.cls; c; c = c.base) for (const v of c.vars) { const d = new Dict(); d.set('name', v.name); a.push(d); } return new Arr(a); }],
    },
  });
  def('RefCounted', 'Object');
  def('Resource', 'RefCounted', { props: { resource_name: P(''), resource_path: P('') }, signals: ['changed'], methods: { duplicate: [0, 1, o => { const n = rt().make(new ClassRef(o.cls, o.nat), null); Object.assign(n.f, o.f); return n; }], emit_changed: [0, 0, o => { rt().emit(o, 'changed', []); return null; }] } });
  def('PackedScene', 'Resource', { methods: { instantiate: [0, 1, o => rt().spawn(o.spec)] } });
  def('Node', 'Object', {
    signals: ['ready', 'tree_entered', 'tree_exiting', 'tree_exited', 'renamed', 'child_entered_tree'],
    props: { name: P(''), process_mode: P(0n), owner: P(null), unique_name_in_owner: P(false) },
    consts: { PROCESS_MODE_INHERIT: 0n, PROCESS_MODE_PAUSABLE: 1n, PROCESS_MODE_ALWAYS: 3n, PROCESS_MODE_DISABLED: 4n },
    methods: {
      add_child: [1, 3, (o, c) => { if (!(c instanceof Inst) || !c.nat.isNode) err('add_child() necesita un nodo y recibió ' + TN(c) + '.', 'Cannot convert argument 1 to Node.'); if (c.par) err(`«${c.p.name}» ya tiene un padre. Quítalo primero con remove_child().`, `Can't add child '${c.p.name}' to '${o.p.name}', already has a parent.`); rt().attach(o, c); return null; }],
      remove_child: [1, 1, (o, c) => { rt().detach(c); return null; }], get_children: [0, 1, o => new Arr(o.kids.slice())], get_child: [1, 2, (o, i) => o.kids[N(i) < 0 ? N(i) + o.kids.length : N(i)] ?? null], get_child_count: [0, 1, o => I(o.kids.length)], get_parent: [0, 0, o => o.par || null], get_index: [0, 1, o => I(o.par ? o.par.kids.indexOf(o) : 0)],
      get_node: [1, 1, (o, p) => rt().node(o, p)], get_node_or_null: [1, 1, (o, p) => rt().node(o, p, true)], has_node: [1, 1, (o, p) => !!rt().node(o, p, true)], find_child: [1, 3, (o, n) => { const f = k => { for (const c of k.kids) { if (c.p.name === n) return c; const r = f(c); if (r) return r; } return null; }; return f(o); }], get_path: [0, 0, o => { let s = ''; for (let c = o; c; c = c.par) s = '/' + c.p.name + s; return s; }], is_inside_tree: [0, 0, o => !!o.tree], is_node_ready: [0, 0, o => !!o.rdy], is_ancestor_of: [1, 1, (o, c) => { for (c = c.par; c; c = c.par) if (c === o) return true; return false; }],
      queue_free: [0, 0, o => { if (!o.dying) { o.dying = true; rt().dying.push(o); } return null; }], reparent: [1, 2, (o, p) => { rt().detach(o); rt().attach(p, o); return null; }], get_tree: [0, 0, o => o.tree ? rt().tree : err('Este nodo aún no está en el árbol: get_tree() solo funciona después de add_child().', "Can't use get_tree() when not inside tree.")], get_viewport: [0, 0, () => rt().root],
      add_to_group: [1, 2, (o, g) => { (o.gr ??= new Set()).add(g); return null; }], remove_from_group: [1, 1, (o, g) => { o.gr?.delete(g); return null; }], is_in_group: [1, 1, (o, g) => !!o.gr?.has(g)], get_groups: [0, 0, o => new Arr([...(o.gr || [])])], set_process: [1, 1, (o, b) => { o.noP = !b; return null; }], set_physics_process: [1, 1, (o, b) => { o.noPP = !b; return null; }], is_processing: [0, 0, o => !o.noP],
      get_process_delta_time: [0, 0, () => rt().dt], get_physics_process_delta_time: [0, 0, () => 1 / 60], create_tween: [0, 0, o => rt().tween(o)], move_child: [2, 2, (o, c, i) => { o.kids.splice(o.kids.indexOf(c), 1); o.kids.splice(N(i), 0, c); return null; }], print_tree_pretty: [0, 0, o => { const f = (k, s, l) => { rt().out(s + (l ? ' ┖╴' : ' ┠╴') + k.p.name); k.kids.forEach((c, i) => f(c, s + (l ? '   ' : ' ┃ '), i === k.kids.length - 1)); }; f(o, '', true); return null; }], set_name: [1, 1, (o, n) => { o.p.name = n; return null; }], get_name: [0, 0, o => o.p.name],
    },
  });
  def('CanvasItem', 'Node', { props: { visible: P(true), modulate: P(C.Color.WHITE), self_modulate: P(C.Color.WHITE), z_index: P(0n) }, signals: ['visibility_changed', 'draw'], methods: { show: [0, 0, o => { o.p.visible = true; return null; }], hide: [0, 0, o => { o.p.visible = false; return null; }], is_visible: [0, 0, o => o.p.visible], is_visible_in_tree: [0, 0, o => { for (let c = o; c; c = c.par) if (c.p.visible === false) return false; return true; }], queue_redraw: [0, 0, () => null], get_viewport_rect: [0, 0, () => new R2(z(), new V2(...rt().size))], get_global_mouse_position: [0, 0, () => rt().mouse], get_local_mouse_position: [0, 0, () => rt().mouse] } });
  const gpos = GD.gpos = o => { let x = o.p.position.x, y = o.p.position.y; for (let q = o.par; q; q = q.par) { if (!q.p.position || !q.p.scale) continue; const c = Math.cos(q.p.rotation || 0), s = Math.sin(q.p.rotation || 0); x *= q.p.scale.x; y *= q.p.scale.y; [x, y] = [x * c - y * s + q.p.position.x, x * s + y * c + q.p.position.y]; } return new V2(x, y); };
  const grot = GD.grot = o => { let r = 0; for (; o; o = o.par) r += o.p.rotation || 0; return r; };
  const setG = (o, v) => { const ch = []; for (let q = o.par; q; q = q.par) if (q.p.position && q.p.scale) ch.unshift(q); let { x, y } = v; for (const q of ch) { x -= q.p.position.x; y -= q.p.position.y; const c = Math.cos(-(q.p.rotation || 0)), s = Math.sin(-(q.p.rotation || 0)); [x, y] = [(x * c - y * s) / q.p.scale.x, (x * s + y * c) / q.p.scale.y]; } o.p.position = new V2(x, y); };
  def('Node2D', 'CanvasItem', {
    props: { position: P(z()), rotation: P(0), scale: P(new V2(1, 1)), skew: P(0), rotation_degrees: P(0, { get: o => o.p.rotation * 180 / Math.PI, set: (o, v) => { o.p.rotation = num(v) * Math.PI / 180; } }), global_position: P(z(), { get: gpos, set: setG }), global_rotation: P(0, { get: grot, set: (o, v) => { o.p.rotation = num(v) - (o.par ? grot(o.par) : 0); } }), global_scale: P(z(), { get: o => o.p.scale }) },
    methods: { translate: [1, 1, (o, v) => { o.p.position = GD.bin('+', o.p.position, v); return null; }], rotate: [1, 1, (o, r) => { o.p.rotation += num(r); return null; }], look_at: [1, 1, (o, t) => { const g = gpos(o); o.p.rotation = Math.atan2(t.y - g.y, t.x - g.x) - (o.par ? grot(o.par) : 0); return null; }], get_angle_to: [1, 1, (o, t) => { const g = gpos(o); return Math.atan2(t.y - g.y, t.x - g.x) - grot(o); }], move_local_x: [1, 2, (o, d) => { o.p.position = new V2(o.p.position.x + Math.cos(o.p.rotation) * num(d), o.p.position.y + Math.sin(o.p.rotation) * num(d)); return null; }], to_global: [1, 1, (o, v) => GD.bin('+', gpos(o), v)], to_local: [1, 1, (o, v) => GD.bin('-', v, gpos(o))], apply_scale: [1, 1, (o, v) => { o.p.scale = GD.bin('*', o.p.scale, v); return null; }] },
  });
  def('Sprite2D', 'Node2D', { props: { texture: P(null), flip_h: P(false), flip_v: P(false), offset: P(z()), centered: P(true), frame: P(0n), hframes: P(1n), vframes: P(1n) } });
  def('AnimatedSprite2D', 'Node2D', { props: { flip_h: P(false), flip_v: P(false), animation: P('default'), speed_scale: P(1) }, methods: { play: [0, 3, (o, n) => { if (n !== undefined) o.p.animation = n; return null; }], stop: [0, 0, () => null] }, signals: ['animation_finished'] });
  def('Marker2D', 'Node2D'); def('CollisionShape2D', 'Node2D', { props: { disabled: P(false), shape: P(null) } }); def('Camera2D', 'Node2D', { props: { zoom: P(new V2(1, 1)), enabled: P(true) } });
  def('CollisionObject2D', 'Node2D', { signals: ['input_event', 'mouse_entered', 'mouse_exited'] });
  def('Area2D', 'CollisionObject2D', { props: { monitoring: P(true), monitorable: P(true) }, signals: ['body_entered', 'body_exited', 'area_entered', 'area_exited'], methods: { get_overlapping_bodies: [0, 0, o => new Arr([...(o.ov || [])].filter(b => GD.natIs(b.nat, NAT.PhysicsBody2D)))], get_overlapping_areas: [0, 0, o => new Arr([...(o.ov || [])].filter(b => b.nat === NAT.Area2D))], has_overlapping_bodies: [0, 0, o => [...(o.ov || [])].some(b => GD.natIs(b.nat, NAT.PhysicsBody2D))], overlaps_body: [1, 1, (o, b) => !!o.ov?.has(b)] } });
  def('PhysicsBody2D', 'CollisionObject2D'); def('StaticBody2D', 'PhysicsBody2D'); def('RigidBody2D', 'PhysicsBody2D', { props: { gravity_scale: P(1), linear_velocity: P(z()), mass: P(1) } });
  def('CharacterBody2D', 'PhysicsBody2D', {
    props: { velocity: P(z()), up_direction: P(new V2(0, -1)), motion_mode: P(0n) },
    methods: { move_and_slide: [0, 0, o => slide(o)], is_on_floor: [0, 0, o => !!o.fl], is_on_wall: [0, 0, o => !!o.wl], is_on_ceiling: [0, 0, o => !!o.ce], get_gravity: [0, 0, () => new V2(0, 980)], get_real_velocity: [0, 0, o => o.p.velocity] },
  });
  const box = GD.box = o => { const g = gpos(o), s = o.size || [32, 32], w = s[0] * Math.abs(o.p.scale.x) / 2, h = s[1] * Math.abs(o.p.scale.y) / 2; return [g.x - w, g.y - h, g.x + w, g.y + h]; };
  const hit = (a, b, e = 0) => a[0] < b[2] - e && a[2] > b[0] + e && a[1] < b[3] - e && a[3] > b[1] + e;
  function slide(o) {
    const d = rt().inPhys ? 1 / 60 : rt().dt, v = o.p.velocity; let vx = v.x, vy = v.y, p = gpos(o);
    const solids = rt().all.filter(n => n !== o && n.nat === NAT.StaticBody2D && n.tree && !n.dying).map(box);
    const s = o.size || [32, 32], hw = s[0] / 2 * Math.abs(o.p.scale.x), hh = s[1] / 2 * Math.abs(o.p.scale.y); let x = p.x, y = p.y; o.fl = o.wl = o.ce = false;
    const at = (x, y) => [x - hw, y - hh, x + hw, y + hh];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(vx), Math.abs(vy)) * d / 12));
    for (let i = 0; i < n; i++) {
      if (vx) { x += vx * d / n; const b = solids.find(b => hit(at(x, y), b, 0.01)); if (b) { x = vx > 0 ? b[0] - hw : b[2] + hw; vx = 0; o.wl = true; } }
      if (vy) { y += vy * d / n; const b = solids.find(b => hit(at(x, y), b, 0.01)); if (b) { if (vy > 0) { y = b[1] - hh; o.fl = true; } else { y = b[3] + hh; o.ce = true; } vy = 0; } }
    }
    if (vy >= 0 && solids.some(b => hit(at(x, y + 0.5), b, 0.01))) o.fl = true;
    o.p.velocity = new V2(vx, vy); setG(o, { x, y }); return o.fl || o.wl || o.ce;
  }
  def('Control', 'CanvasItem', { props: { position: P(z()), size: P(z()), scale: P(new V2(1, 1)), rotation: P(0), tooltip_text: P(''), global_position: P(z(), { get: gpos, set: setG }) }, signals: ['focus_entered', 'mouse_entered', 'mouse_exited', 'gui_input'] });
  def('Label', 'Control', { props: { text: P(''), horizontal_alignment: P(0n) } }); def('RichTextLabel', 'Control', { props: { text: P(''), bbcode_enabled: P(false) } });
  def('Button', 'Control', { props: { text: P(''), disabled: P(false) }, signals: ['pressed', 'button_down', 'button_up'] }); def('ProgressBar', 'Control', { props: { value: P(0), min_value: P(0), max_value: P(100) }, signals: ['value_changed'] }); def('ColorRect', 'Control', { props: { color: P(C.Color.WHITE) } }); def('Panel', 'Control');
  def('CanvasLayer', 'Node', { props: { layer: P(1n), visible: P(true) } }); def('AudioStreamPlayer', 'Node', { props: { volume_db: P(0), stream: P(null), pitch_scale: P(1) }, methods: { play: [0, 1, () => null], stop: [0, 0, () => null] }, signals: ['finished'] }); NAT.AudioStreamPlayer2D = { ...NAT.AudioStreamPlayer, name: 'AudioStreamPlayer2D' };
  def('Timer', 'Node', { props: { wait_time: P(1), one_shot: P(false), autostart: P(false), paused: P(false), time_left: P(0, { get: o => Math.max(0, o.left || 0), set: () => err('time_left es de solo lectura.') }) }, signals: ['timeout'], methods: { start: [0, 1, (o, t = -1) => { if (!o.tree) err('El Timer debe estar en el árbol antes de start(). Añádelo con add_child().', 'Unable to start the timer because it\'s not inside the scene tree.'); if (num(t) > 0) o.p.wait_time = num(t); o.left = o.p.wait_time; o.run = true; return null; }], stop: [0, 0, o => { o.run = false; o.left = 0; return null; }], is_stopped: [0, 0, o => !o.run] } });
  def('Window', 'Node', { props: { title: P('') } });
  def('SceneTreeTimer', 'RefCounted', { props: { time_left: P(0) }, signals: ['timeout'] });
  def('SceneTree', 'Object', { props: { paused: P(false), current_scene: P(null), root: P(null) }, signals: ['process_frame', 'physics_frame', 'node_added'], methods: {
    create_timer: [1, 4, (o, t) => { const r = rt().native('SceneTreeTimer'); r.p.time_left = num(t, 'create_timer()'); rt().stt.push(r); return r; }], quit: [0, 1, () => { rt().quit = true; return null; }], create_tween: [0, 0, () => rt().tween(null)], reload_current_scene: [0, 0, () => { rt().reload = true; return 0n; }], change_scene_to_file: [1, 1, () => 0n],
    get_nodes_in_group: [1, 1, (o, g) => new Arr(rt().all.filter(n => n.tree && n.gr?.has(g)))], get_first_node_in_group: [1, 1, (o, g) => rt().all.find(n => n.tree && n.gr?.has(g)) || null], get_node_count_in_group: [1, 1, (o, g) => I(rt().all.filter(n => n.tree && n.gr?.has(g)).length)], call_group: [2, 99, (o, g, m, ...a) => { rt().all.filter(n => n.tree && n.gr?.has(g)).forEach(n => rt().hasMethod(n, m) && rt().callM(n, m, a)); return null; }], has_group: [1, 1, (o, g) => rt().all.some(n => n.gr?.has(g))], set_group: [3, 3, (o, g, p, v) => { rt().all.filter(n => n.tree && n.gr?.has(g)).forEach(n => GD.setMember(n, p, v)); return null; }], get_node_count: [0, 0, () => I(rt().all.length)],
  } });
  def('InputEvent', 'Resource', { methods: { is_action_pressed: [1, 3, (o, a) => o.act === a && o.down], is_action_released: [1, 2, (o, a) => o.act === a && !o.down], is_action: [1, 2, (o, a) => o.act === a], is_pressed: [0, 0, o => o.down] } });
  for (const n of ['InputEventKey', 'InputEventMouseButton', 'InputEventMouseMotion', 'InputEventAction']) def(n, 'InputEvent');

  // Tweens
  const TR = 'LINEAR SINE QUINT QUART QUAD EXPO ELASTIC CUBIC CIRC BOUNCE BACK SPRING'.split(' '), tc = {}; TR.forEach((n, i) => { tc['TRANS_' + n] = BigInt(i); }); ['IN', 'OUT', 'IN_OUT', 'OUT_IN'].forEach((n, i) => { tc['EASE_' + n] = BigInt(i); });
  const outB = t => t < 1 / 2.75 ? 7.5625 * t * t : t < 2 / 2.75 ? 7.5625 * (t -= 1.5 / 2.75) * t + .75 : t < 2.5 / 2.75 ? 7.5625 * (t -= 2.25 / 2.75) * t + .9375 : 7.5625 * (t -= 2.625 / 2.75) * t + .984375;
  const EIN = [t => t, t => 1 - Math.cos(t * Math.PI / 2), t => t ** 5, t => t ** 4, t => t * t, t => t ? 2 ** (10 * t - 10) : 0, t => t === 0 || t === 1 ? t : -(2 ** (10 * t - 10)) * Math.sin((t * 10 - 10.75) * 2 * Math.PI / 3), t => t ** 3, t => 1 - Math.sqrt(1 - t * t), t => 1 - outB(1 - t), t => 2.70158 * t * t * t - 1.70158 * t * t, t => t];
  const easeT = (tr, es, t) => { const f = EIN[tr]; return es === 0 ? f(t) : es === 1 ? 1 - f(1 - t) : es === 2 ? (t < .5 ? f(t * 2) / 2 : 1 - f(2 - t * 2) / 2) : (t < .5 ? (1 - f(1 - 2 * t)) / 2 : .5 + f(2 * t - 1) / 2); };
  const chain = f => (o, ...a) => { f(o, ...a); return o; };
  def('Tweener', 'RefCounted', { signals: ['finished'], methods: { set_trans: [1, 1, chain((o, v) => { o.tr = N(v); })], set_ease: [1, 1, chain((o, v) => { o.es = N(v); })], set_delay: [1, 1, chain((o, v) => { o.delay = num(v); })], from: [1, 1, chain((o, v) => { o.from = v; })], from_current: [0, 0, chain(o => { o.from = getP(o.obj, o.prop); })], as_relative: [0, 0, chain(o => { o.rel = true; })] } });
  const getP = (o, p) => p.split(':').reduce((v, k) => GD.member(v, k), o);
  const setP = (o, p, v) => { const [a, b] = p.split(':'); GD.setMember(o, a, b ? GD.withM(GD.member(o, a), b, v) : v); };
  const addT = (t, w) => { if (t.fin) err('Este tween ya terminó. Crea otro con create_tween().', "Tween (invalid): can't append Tweener."); w.tr ??= t.tr; w.es ??= t.es; if ((t.par || t.nextPar) && t.steps.length) t.steps[t.steps.length - 1].push(w); else t.steps.push([w]); t.nextPar = false; return w; };
  def('Tween', 'RefCounted', { consts: tc, signals: ['finished', 'step_finished', 'loop_finished'], methods: {
    tween_property: [4, 4, (t, o, p, v, d) => { if (!(o instanceof Inst)) err('tween_property() necesita un nodo como primer argumento.'); getP(o, p); return addT(t, Object.assign(rt().native('Tweener'), { obj: o, prop: p, to: v, dur: num(d, 'tween_property()'), delay: 0 })); }],
    tween_callback: [1, 1, (t, c) => addT(t, Object.assign(rt().native('Tweener'), { cb: c, dur: 0, delay: 0 }))], tween_interval: [1, 1, (t, d) => addT(t, Object.assign(rt().native('Tweener'), { dur: num(d), delay: 0 }))], tween_method: [4, 4, (t, c, a, b, d) => addT(t, Object.assign(rt().native('Tweener'), { meth: c, from: a, to: b, dur: num(d), delay: 0 }))],
    set_parallel: [0, 1, chain((t, v = true) => { t.par = v; })], parallel: [0, 0, chain(t => { t.nextPar = true; })], chain: [0, 0, chain(t => { t.par = false; })], set_loops: [0, 1, chain((t, n = 0n) => { t.loops = N(n); })], set_trans: [1, 1, chain((t, v) => { t.tr = N(v); })], set_ease: [1, 1, chain((t, v) => { t.es = N(v); })], kill: [0, 0, t => { t.fin = true; return null; }], stop: [0, 0, t => { t.pau = true; return null; }], pause: [0, 0, t => { t.pau = true; return null; }], play: [0, 0, t => { t.pau = false; return null; }], is_running: [0, 0, t => !t.fin && !t.pau], is_valid: [0, 0, t => !t.fin], set_speed_scale: [1, 1, chain((t, v) => { t.spd = num(v); })], set_process_mode: [1, 1, chain(() => { })],
  } });
  GD.stepTween = (t, dt) => {
    if (t.fin || t.pau) return; if (t.node && t.node.freed) { t.fin = true; return; } dt *= t.spd || 1;
    let g = 0;
    while (dt >= 0 && !t.fin && g++ < 50) {
      const st = t.steps[t.i]; if (!st) { t.fin = true; if (!t.steps.length) err('Este tween se creó y no se le dio nada que animar.', 'Tween started with no Tweeners.'); break; }
      if (!t.on) { t.on = true; t.el = 0; st.forEach(w => { w.did = false; w.st = undefined; }); }
      t.el += dt; let left = Infinity, all = true;
      for (const w of st) {
        if (w.did) continue; const e = t.el - w.delay; if (e < 0) { all = false; continue; }
        const k = w.dur ? Math.min(1, e / w.dur) : 1;
        if (w.obj) { if (w.obj.freed) { w.did = true; continue; } if (w.st === undefined) { w.st = w.from ?? getP(w.obj, w.prop); w.en = w.rel ? GD.bin('+', w.st, w.to) : w.to; if (typeof w.st === 'number' && typeof w.en === 'bigint') w.en = N(w.en); } const q = easeT(w.tr || 0, w.es ?? 2, k); setP(w.obj, w.prop, k === 1 ? w.en : typeof w.st === 'bigint' ? I(GD.deepLerp(w.st, w.en, q)) : GD.deepLerp(w.st, w.en, q)); }
        else if (w.meth) rt().callC(w.meth, [k === 1 ? w.to : GD.deepLerp(w.from, w.to, easeT(w.tr || 0, w.es ?? 2, k))]);
        else if (w.cb && k === 1) { w.did = true; rt().callC(w.cb, []); }
        if (k === 1) { w.did = true; left = Math.min(left, e - w.dur); rt().emit(w, 'finished', []); } else all = false;
      }
      if (!all) break;
      t.on = false; t.i++; dt = left === Infinity ? 0 : left; rt().emit(t, 'step_finished', [I(t.i - 1)]);
      if (t.i >= t.steps.length) { t.lp = (t.lp || 0) + 1; if (t.loops === 0 || (t.loops && t.lp < t.loops)) { t.i = 0; rt().emit(t, 'loop_finished', [I(t.lp)]); if (dt === 0) break; } else { t.fin = true; rt().emit(t, 'finished', []); } }
      if (dt === 0 && !t.fin && t.steps[t.i]?.[0].dur) break;
    }
  };

  // Archivos en memoria, JSON, Input y otros servicios globales
  const js2 = v => v === null ? null : typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' ? v : Array.isArray(v) ? new Arr(v.map(js2)) : (() => { const d = new Dict(); for (const k in v) d.set(k, js2(v[k])); return d; })();
  const toJ = (v, ind, sort, cur = '') => { const nl = ind ? '\n' + cur + ind : '', en = ind ? '\n' + cur : ''; if (v instanceof Arr) return v.a.length ? '[' + v.a.map(x => nl + toJ(x, ind, sort, cur + ind)).join(',') + en + ']' : '[]'; if (v instanceof Dict) { let e = v.ents(); if (sort) e = e.slice().sort((a, b) => str(a[0]) < str(b[0]) ? -1 : 1); return e.length ? '{' + e.map(x => nl + JSON.stringify(str(x[0])) + ':' + (ind ? ' ' : '') + toJ(x[1], ind, sort, cur + ind)).join(',') + en + '}' : '{}'; } if (v === null) return 'null'; if (typeof v === 'string') return JSON.stringify(v); if (GD.isN(v) || typeof v === 'boolean') return str(v); return JSON.stringify(str(v)); };
  def('JSON', 'Resource', { props: { data: P(null) }, statics: { stringify: [1, 4, (v, ind = '', s = true) => toJ(v, ind, s)], parse_string: [1, 1, s => { try { return js2(JSON.parse(s)); } catch (e) { rt().out('ERROR: Parse JSON failed. Ese texto no es un JSON válido.', 'err'); return null; } }] }, methods: { parse: [1, 2, (o, s) => { try { o.p.data = js2(JSON.parse(s)); return 0n; } catch (e) { o.msg = e.message; return 43n; } }], get_error_message: [0, 0, o => o.msg || ''], get_error_line: [0, 0, () => 0n] } });
  def('FileAccess', 'RefCounted', { abs: true, consts: { READ: 1n, WRITE: 2n, READ_WRITE: 3n, WRITE_READ: 7n }, statics: { open: [2, 2, (p, m) => { const fs = rt().fs; if (!/^(user|res):\/\//.test(p)) err('Las rutas en Godot empiezan con user:// o res://.'); if (m === 1n || m === 3n) { if (!(p in fs)) return null; } else { if (p.startsWith('res://')) return null; fs[p] = ''; } const f = rt().native('FileAccess'); f.path = p; f.pos = 0; f.mode = m; return f; }], file_exists: [1, 1, p => p in rt().fs], get_file_as_string: [1, 1, p => rt().fs[p] ?? ''], get_open_error: [0, 0, () => 7n] },
    methods: { store_string: [1, 1, (o, s) => { chk(o, 2); rt().fs[o.path] += str(s); return true; }], store_line: [1, 1, (o, s) => { chk(o, 2); rt().fs[o.path] += str(s) + '\n'; return true; }], get_as_text: [0, 1, o => { chk(o, 1); return rt().fs[o.path]; }], get_line: [0, 0, o => { chk(o, 1); const t = rt().fs[o.path]; let e = t.indexOf('\n', o.pos); if (e < 0) e = t.length; const l = t.slice(o.pos, e); o.pos = e + 1; return l; }], eof_reached: [0, 0, o => o.pos > rt().fs[o.path].length], store_var: [1, 2, (o, v) => { chk(o, 2); (rt().fsv ??= {})[o.path] = v; return true; }], get_var: [0, 1, o => (rt().fsv ??= {})[o.path] ?? null], close: [0, 0, o => { o.closed = true; return null; }], get_length: [0, 0, o => I(rt().fs[o.path].length)] } });
  const chk = (o, m) => { if (o.closed) err('El archivo ya está cerrado.', 'File must be opened before use.'); if (!(N(o.mode) & m)) err(m === 2 ? 'Este archivo se abrió solo para leer.' : 'Este archivo se abrió solo para escribir.', 'File not opened for ' + (m === 2 ? 'writing.' : 'reading.')); };
  def('DirAccess', 'RefCounted', { abs: true, statics: { remove_absolute: [1, 1, p => { delete rt().fs[p]; return 0n; }], dir_exists_absolute: [1, 1, () => true], make_dir_absolute: [1, 1, () => 0n] } });
  def('ResourceLoader', 'Object', { statics: { exists: [1, 2, p => p in rt().res], load: [1, 3, p => rt().load(p)] } });
  def('RandomNumberGenerator', 'RefCounted', { props: { seed: P(0n) }, methods: { randomize: [0, 0, () => null], randi_range: [2, 2, (o, a, b) => GD.F.randi_range[2](a, b)], randf_range: [2, 2, (o, a, b) => GD.F.randf_range[2](a, b)], randf: [0, 0, () => rt().rand()], randi: [0, 0, () => GD.F.randi[2]()] } });
  const K = a => { if (!rt().acts.has(a)) err(`No existe la acción «${a}» en el mapa de entrada. Aquí puedes usar ui_left, ui_right, ui_up, ui_down y ui_accept.`, `The InputMap action "${a}" doesn't exist.`); return rt().keys.has(a); };
  const ax = (a, b) => (K(b) ? 1 : 0) - (K(a) ? 1 : 0);
  def('Input', 'Object', { statics: { is_action_pressed: [1, 2, a => K(a)], is_action_just_pressed: [1, 2, a => (K(a), rt().jp.has(a))], is_action_just_released: [1, 2, a => (K(a), rt().jr.has(a))], get_axis: [2, 2, ax], get_action_strength: [1, 2, a => K(a) ? 1 : 0], get_vector: [4, 5, (l, r, u, d) => { const v = new V2(ax(l, r), ax(u, d)); return v.x && v.y ? GD.M.Vector2.normalized[2](v) : v; }], is_key_pressed: [1, 1, k => k === 32n && rt().keys.has('ui_accept')], is_anything_pressed: [0, 0, () => rt().keys.size > 0] } });
  def('Time', 'Object', { statics: { get_ticks_msec: [0, 0, () => I(rt().time * 1000 + (Date.now() - rt().t0))], get_ticks_usec: [0, 0, () => I(rt().time * 1e6 + (performance.now() - rt().p0) * 1000)], get_unix_time_from_system: [0, 0, () => Date.now() / 1000] } });
  def('Engine', 'Object', { statics: { get_frames_per_second: [0, 0, () => 60], get_process_frames: [0, 0, () => I(rt().fr)], get_version_info: [0, 0, () => js2({ string: '4.7 (curso)' })], is_editor_hint: [0, 0, () => false] } });
  def('OS', 'Object', { statics: { get_name: [0, 0, () => 'Web'], delay_msec: [1, 1, () => null], is_debug_build: [0, 0, () => true] } });
  GD.C.String.num = null; delete GD.C.String.num;
  GD.STAT = { Color: { from_hsv: [3, 4, (h, s, v, a = 1) => { h = num(h) * 6; s = num(s); v = num(v); const f = n => { const k = (n + h) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return new Color(f(5), f(3), f(1), num(a)); }], html: [1, 1, h => GD.F.Color[2](h)] }, String: { num: [1, 2, (v, d = -1n) => d < 0n ? str(v) : String(+num(v).toFixed(N(d)))], chr: [1, 1, v => String.fromCodePoint(N(v))] }, Vector2: { from_angle: [1, 1, a => new V2(Math.cos(num(a)), Math.sin(num(a)))] } };

  // ---------- acceso a miembros ----------
  const nil = (v, n, w) => err(v === null || v === undefined ? `Intentas usar «${n}» sobre algo que es null. Esa variable no tiene ningún objeto: revisa que le diste un valor, o que el nodo existe.` : `Un ${TN(v)} no tiene «${n}».`, w === 'call' ? `Invalid call. Nonexistent function '${n}' in base '${TN(v)}'.` : `Invalid access to property or key '${n}' on a base object of type '${TN(v)}'.`);
  GD.nil = nil;
  const alive = (o, n) => { if (o.freed) err(`Usas «${n}» de un objeto que ya fue eliminado. Comprueba antes con is_instance_valid().`, `Invalid access to property or key '${n}' on a base object of type 'previously freed'.`); };
  GD.member = (v, n) => {
    if (v instanceof V2 || v instanceof GD.V2i) { if (n === 'x' || n === 'y') return v instanceof V2 ? v[n] : I(v[n]); }
    else if (v instanceof Color) { if ('rgba'.includes(n) && n.length === 1) return v[n]; }
    else if (v instanceof R2) { if (n === 'position') return v.p; if (n === 'size') return v.s; if (n === 'end') return GD.bin('+', v.p, v.s); }
    else if (v instanceof Dict) return GD.idx(v, n);
    else if (v instanceof Inst) {
      alive(v, n); const m = v.cls && v.cls.find(n);
      if (m) switch (m.k) { case 'var': return m.stat ? m.c.statics[n] : m.get ? rt().callFn(m.get, v, []) : v.f[n]; case 'func': return new Callable(m.fn, m.stat ? null : v, n); case 'const': return m.val(); case 'signal': return new Signal(v, n); case 'class': return new ClassRef(m.c, m.c.nat); }
      const p = GD.natFind(v.nat, 'props', n); if (p) return p.get ? p.get(v) : v.p[n];
      if (GD.natFind(v.nat, 'signals', n)) return new Signal(v, n);
      const f = GD.natFind(v.nat, 'methods', n); if (f) return Object.assign(new Callable(null, v, n), { nat: f }); const k = GD.natFind(v.nat, 'consts', n); if (k !== undefined) return k;
      err(`${v.cls && v.cls.name || v.nat.name} no tiene ninguna propiedad «${n}».` + GD.hint(n, GD.names(v)), `Invalid access to property or key '${n}' on a base object of type '${TN(v)}'.`);
    } else if (v instanceof ClassRef) {
      if (v.c) { const m = v.c.find(n); if (m) { if (m.k === 'const') return m.val(); if (m.k === 'class') return new ClassRef(m.c, m.c.nat); if (m.k === 'var' && m.stat) return m.c.statics[n]; if (m.k === 'func' && m.stat) return new Callable(m.fn, null, n); if (m.k === 'var') err(`«${n}» pertenece a cada objeto, no a la clase ${v.c.name}. Crea uno con ${v.c.name}.new().`, `Cannot find member "${n}" in base "${v.c.name}".`); } }
      const k = v.nat && GD.natFind(v.nat, 'consts', n); if (k !== undefined && k !== null) return k; if (v.nat?.statics[n]) return Object.assign(new Callable(null, null, n), { nat: v.nat.statics[n], st: true });
    } else if (GD.M[TN(v)]?.[n]) return Object.assign(new Callable(null, v, n), { nat: GD.M[TN(v)][n] });
    nil(v, n);
  };
  GD.withM = (v, n, x) => {
    if (v instanceof V2 && 'xy'.includes(n)) return n === 'x' ? new V2(num(x, 'x'), v.y) : new V2(v.x, num(x, 'y'));
    if (v instanceof GD.V2i && 'xy'.includes(n)) return n === 'x' ? new GD.V2i(num(x), v.y) : new GD.V2i(v.x, num(x));
    if (v instanceof Color && 'rgba'.includes(n)) { const c = new Color(v.r, v.g, v.b, v.a); c[n] = GD.f32(num(x)); return c; }
    if (v instanceof R2) return n === 'position' ? new R2(x, v.s) : new R2(v.p, x); nil(v, n);
  };
  GD.isVal = v => v instanceof V2 || v instanceof GD.V2i || v instanceof Color || v instanceof R2;
  GD.setMember = (v, n, x) => {
    if (v instanceof Dict) { if (!v.has(n)) { if (v.ty) x = GD.conv(v.ty[1], x, 'guardar en el diccionario'); v.set(n, x, true); } else GD.setIdx(v, n, x); return; }
    if (v instanceof ClassRef && v.c) { const m = v.c.find(n); if (m && m.k === 'var' && m.stat) { m.c.statics[n] = m.ty ? GD.conv(m.ty, x, `asignar a «${n}»`) : x; return; } }
    if (!(v instanceof Inst)) { err(v === null || v === undefined ? `Intentas cambiar «${n}» sobre algo que es null. Esa variable no tiene ningún objeto.` : `No se puede asignar «${n}» en un ${TN(v)}.`, `Invalid assignment of property or key '${n}' with value of type '${TN(x)}' on a base object of type '${TN(v)}'.`); }
    alive(v, n); const m = v.cls && v.cls.find(n);
    if (m) {
      if (m.k === 'var') { if (m.ty) x = GD.conv(m.ty, x, `asignar a «${n}»`); if (m.stat) m.c.statics[n] = x; else if (m.set) rt().callFn(m.set, v, [x]); else v.f[n] = x; return; }
      err(`«${n}» no es una variable, así que no se puede cambiar.`, `Cannot assign a new value to a constant.`);
    }
    const p = GD.natFind(v.nat, 'props', n); if (!p) err(`${v.cls && v.cls.name || v.nat.name} no tiene ninguna propiedad «${n}».` + GD.hint(n, GD.names(v)), `Invalid assignment of property or key '${n}' with value of type '${TN(x)}' on a base object of type '${TN(v)}'.`);
    if (p.d !== null) { const a = TN(p.d), b = TN(x); if (a !== b) { if (a === 'float' && b === 'int') x = N(x); else if (a === 'int' && b === 'float') x = I(x); else if (a === 'Vector2' && b === 'Vector2i') x = new V2(x.x, x.y); else err(`«${n}» espera un ${a} y le diste un ${b}.` + (a === 'String' ? ' Conviértelo con str().' : ''), `Invalid assignment of property or key '${n}' with value of type '${b}' on a base object of type '${TN(v)}'.`); } }
    if (p.set) p.set(v, x); else if (p.get) err(`«${n}» es de solo lectura.`); else v.p[n] = x;
  };
  GD.names = v => { const a = []; for (let c = v.cls; c; c = c.base) a.push(...c.mem.keys()); for (let n = v.nat; n; n = n.base) a.push(...Object.keys(n.props), ...Object.keys(n.methods), ...n.signals); return a; };
  const lev = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
  GD.hint = (n, list) => { let best = null, bd = 9; for (const x of new Set(list)) { if (x === n || x[0] === '@') continue; const d = x.toLowerCase() === n.toLowerCase() ? 0.5 : lev(n.toLowerCase(), x.toLowerCase()); if (d < bd) { bd = d; best = x; } } return best && bd <= Math.max(1, Math.floor(n.length / 3)) ? ` ¿Quisiste decir «${best}»?` : ''; };
})(typeof window !== 'undefined' ? window : globalThis);
