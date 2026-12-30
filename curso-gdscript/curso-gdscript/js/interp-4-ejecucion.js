// Intérprete de GDScript, parte 4: comprobación de nombres y tipos, compilación a funciones de JavaScript y bucle del juego.
(function (root) {
  const GD = root.GD, { G, GDError, err, V2, Arr, Dict, Callable, Signal, Inst, ClassRef, Coro, str, TN, truthy, eq, bin, I, NAT, F, C, M } = GD;
  const BRK = 1, CNT = 2, RET = 3;
  const BT = new Set(['int', 'float', 'String', 'bool', 'Array', 'Dictionary', 'Vector2', 'Vector2i', 'Color', 'Rect2', 'Callable', 'Signal', 'StringName', 'NodePath', 'Variant', 'void', 'PackedStringArray', 'PackedInt32Array', 'PackedInt64Array', 'PackedFloat32Array', 'PackedVector2Array']);
  const PK = { PackedStringArray: 'String', PackedInt32Array: 'int', PackedInt64Array: 'int', PackedFloat32Array: 'float', PackedVector2Array: 'Vector2' };
  const VIRT = { _ready: 0, _process: 1, _physics_process: 1, _input: 1, _unhandled_input: 1, _enter_tree: 0, _exit_tree: 0, _to_string: 0, _draw: 0 };
  const tname = t => t.a ? t.n + '[' + t.a.map(tname).join(', ') + ']' : t.n;

  GD.defv = t => { switch (t.n) { case 'int': return 0n; case 'float': return 0; case 'String': case 'StringName': case 'NodePath': return ''; case 'bool': return false; case 'Array': return new Arr([], t.a && t.a[0].n !== 'Variant' ? t.a[0] : null); case 'Dictionary': return new Dict(t.a || null); case 'Vector2': return C.Vector2.ZERO; case 'Vector2i': return C.Vector2i.ZERO; case 'Color': return new GD.Color(0, 0, 0, 1); } if (PK[t.n]) return new Arr([], { n: PK[t.n] }); return t.en ? 0n : null; };
  const isA = (v, t) => {
    if (t.c) { for (let c = v instanceof Inst ? v.cls : null; c; c = c.base) if (c === t.c) return true; return false; }
    if (t.nat) return v instanceof Inst && GD.natIs(v.nat, t.nat);
    if (t.n === 'Variant') return true; if (t.en) return typeof v === 'bigint'; const n = TN(v);
    if (t.n === 'Array' || PK[t.n]) return v instanceof Arr && (!t.a || t.a[0].n === 'Variant' || !!v.ty && v.ty.n === t.a[0].n); if (t.n === 'Dictionary') return v instanceof Dict; if (t.n === 'StringName' || t.n === 'NodePath') return n === 'String'; return n === t.n;
  };
  GD.conv = (t, v, w) => {
    switch (t.n) {
      case 'Variant': return v;
      case 'int': if (typeof v === 'bigint') return v; if (typeof v === 'number') return I(v); break;
      case 'float': if (typeof v === 'number') return v; if (typeof v === 'bigint') return Number(v); break;
      case 'String': case 'StringName': case 'NodePath': if (typeof v === 'string') return v; break;
      case 'bool': if (typeof v === 'boolean') return v; break;
      case 'Vector2': if (v instanceof V2) return v; if (v instanceof GD.V2i) return new V2(v.x, v.y); break;
      case 'Array': if (v instanceof Arr) { if (!t.a || t.a[0].n === 'Variant') return v; if (v.ty && tname(v.ty) === tname(t.a[0])) return v; if (v.ty || (v.a.length && !v.lit)) err(`Se esperaba una lista de tipo Array[${tname(t.a[0])}] y llegó una ${v.ty ? 'Array[' + tname(v.ty) + ']' : 'lista sin tipo'}. Convierte con .assign() o declara la original con el mismo tipo.`, `Trying to assign an array of type "Array${v.ty ? '[' + tname(v.ty) + ']' : ''}" to a variable of type "Array[${tname(t.a[0])}]".`); v.a = v.a.map(x => GD.conv(t.a[0], x, 'guardar en la lista')); v.ty = t.a[0]; return v; } break;
      case 'Dictionary': if (v instanceof Dict) { if (t.a && !v.ty) { const e = v.ents(); v.m.clear(); v.ty = t.a; e.forEach(x => GD.setIdx(v, x[0], x[1])); } return v; } break;
      default:
        if (PK[t.n]) { if (v instanceof Arr) return new Arr(v.a.map(x => GD.conv({ n: PK[t.n] }, x, w)), { n: PK[t.n] }); break; }
        if (t.en) { if (typeof v === 'bigint') return v; break; }
        if (v === null || v === undefined) { if (!BT.has(t.n)) return null; break; }
        if (isA(v, t)) return v;
    }
    const tv = TN(v); err(`No se puede ${w || 'usar aquí'}: se esperaba ${t.n} y llegó ${tv === 'Nil' ? 'null' : tv}.` + (t.n === 'String' && GD.isN(v) ? ' Conviértelo con str().' : (t.n === 'int' || t.n === 'float') && tv === 'String' ? ` Conviértelo con ${t.n}().` : ''), `Trying to assign value of type '${tv}' to a variable of type '${t.n}'.`);
  };
  // Tipos conocidos antes de ejecutar: evita correr un script que Godot rechazaría.
  const okStat = (a, b) => !a || !b || a === b || a === 'Variant' || b === 'Variant' || (a === 'int' && b === 'float') || (a === 'float' && b === 'int') || (a.startsWith('Vector2') && b.startsWith('Vector2')) || !BT.has(a) || !BT.has(b) || (a === 'StringName' || a === 'NodePath') && b === 'String' || (a === 'String' && b === 'StringName') || PK[a] && b === 'Array' || PK[b] && a === 'Array';

  class SClass {
    constructor(ast, outer, rt) { this.ast = ast; this.name = ast.name; this.outer = outer; this.base = null; this.nat = null; this.mem = new Map(); this.vars = []; this.statics = {}; this.abs = ast.abs; this.rt = rt; this.subs = []; }
    find(n) { for (let c = this; c; c = c.base) { const m = c.mem.get(n); if (m) return m; } return undefined; }
    is(b) { for (let c = this; c; c = c.base) if (c === b) return true; return false; }
  }

  class Compiler {
    constructor(rt) { this.rt = rt; this.classes = []; }
    fail(m, line, en) { throw new GDError(m, line, en); }
    // 1) registrar nombres  2) resolver herencia  3) compilar cuerpos
    script(ast) {
      const top = this.decl(ast, null); this.top = top; for (const c of this.classes) this.link(c, []);
      for (const c of this.classes) this.members(c); for (const c of this.classes) this.bodies(c); for (const c of this.classes) this.absCheck(c);
      for (const c of this.classes) for (const v of c.vars.filter(v => v.stat)) { const fr = { s: null, v: [], ret: null }; this.rt.line = v.line; c.statics[v.name] = v.init ? v.init(fr) : v.ty ? GD.defv(v.ty) : null; if (v.ty && v.init) c.statics[v.name] = GD.conv(v.ty, c.statics[v.name], `asignar a «${v.name}»`); }
      return top;
    }
    decl(ast, outer) {
      const c = new SClass(ast, outer, this.rt); this.classes.push(c);
      for (const m of ast.mem) {
        const add = (n, o) => { if (c.mem.has(n)) this.fail(`Ya existe «${n}» en esta clase. Cada nombre se usa una sola vez.`, m.line, `${{ func: 'Function', var: 'Variable', const: 'Constant', signal: 'Signal', class: 'Class' }[o.k] || 'Member'} "${n}" has the same name as a previously declared member.`); o.c = o.c || c; o.name = n; o.line = m.line; c.mem.set(n, o); return o; };
        if (m.k === 'var') { const o = add(m.name, { k: 'var', ast: m, stat: m.stat, onready: m.onready, exp: m.exp }); c.vars.push(o); }
        else if (m.k === 'func') add(m.name, { k: 'func', ast: m, stat: m.stat, abs: m.abs, fn: { name: m.name, params: m.params, ast: m, cls: c, stat: m.stat } });
        else if (m.k === 'const') add(m.name, { k: 'const', ast: m }); else if (m.k === 'signal') add(m.name, { k: 'signal', params: m.params });
        else if (m.k === 'class') { const s = this.decl(m, c); add(m.name, { k: 'class', c: s }); }
        else if (m.k === 'enum') {
          let memo = null; const all = () => { if (memo) return memo; memo = new Dict(); let n = 0n; for (const [k, e] of m.items) { if (e) n = this.konst(e, c); memo.set(k, n); n += 1n; } return memo; };
          if (m.name) add(m.name, { k: 'const', en: true, val: () => { const d = all(); d.ro = true; return d; } }); else for (const [k] of m.items) add(k, { k: 'const', val: () => all().get(k), ty: 'int' });
        }
      }
      return c;
    }
    konst(e, c) { return this.x(e, this.ctx(c, null, { stat: true }))({ s: null, v: [], ret: null }); }
    lookClass(n, c) { for (let k = c; k; k = k.outer) { if (k.name === n) return k; const m = k.find(n); if (m && m.k === 'class') return m.c; } return null; }
    link(c, seen) {
      if (c.nat) return; if (seen.includes(c)) this.fail('Esta clase termina heredando de sí misma.', c.ast.line, 'Cyclic inheritance.');
      const e = c.ast.ext;
      if (!e) { c.nat = NAT.RefCounted; return; }
      const b = c.outer && this.lookClass(e, c.outer); if (b) { this.link(b, [...seen, c]); c.base = b; c.nat = b.nat; return; }
      if (NAT[e]) { c.nat = NAT[e]; return; }
      this.fail(`No existe la clase «${e}».` + GD.hint(e, [...Object.keys(NAT), ...this.classes.map(k => k.name).filter(Boolean)]), c.ast.mem[0]?.line ? Math.max(1, c.ast.line) : 1, `Could not find base class "${e}".`);
    }
    type(t, c) {
      if (!t || t.ok) return t; if (t.a) t.a.forEach(x => this.type(x, c)); t.ok = true;
      if (BT.has(t.n)) return t;
      const p = t.n.split('.'); let k = this.lookClass(p[0], c), i = 1;
      if (!k) { for (let q = c; q; q = q.outer) { const m = q.find(p[0]); if (m && m.en) { t.en = true; return t; } } }
      for (; k && i < p.length; i++) { const m = k.find(p[i]); if (m && m.en) { t.en = true; return t; } k = m && m.k === 'class' ? m.c : null; }
      if (k) { t.c = k; return t; } if (NAT[p[0]]) { if (p[1]) { t.en = true; return t; } t.nat = NAT[t.n]; return t; }
      this.fail(`No existe el tipo «${t.n}».` + GD.hint(t.n, [...BT, ...Object.keys(NAT), ...this.classes.map(k => k.name).filter(Boolean)]), t.line, `Could not find type "${t.n}" in the current scope.`);
    }
    ctx(cls, parent, o = {}) { return { cls, parent, n: 0, scopes: [new Map()], caps: [], aw: null, loop: 0, stat: false, ...o }; }
    slot(c, name, ty, line) {
      if (line !== undefined && name) { for (const s of c.scopes) if (s.has(name)) this.fail(`Ya hay una variable «${name}» en esta función. Si quieres cambiar su valor, escribe ${name} = … sin var.`, line, `There is already a variable named "${name}" declared in this scope.`); }
      const s = { i: c.n++, ty }; if (name) c.scopes[c.scopes.length - 1].set(name, s); return s;
    }
    local(c, name) {
      for (let i = c.scopes.length - 1; i >= 0; i--) { const s = c.scopes[i].get(name); if (s) return s; }
      if (c.parent) { const o = this.local(c.parent, name); if (o) { const s = { i: c.n++, ty: o.ty, konst: o.konst }; c.scopes[0].set(name, s); c.caps.push([o.i, s.i]); return s; } }
      return null;
    }
    members(c) {
      for (const m of c.mem.values()) {
        if (m.k === 'var' && m.ast) { m.ty = this.type(m.ast.type, c); if (m.ast.setName) m.set = 1; }
        if (m.k === 'const' && m.ast) { let done = false, v; this.type(m.ast.type, c); m.val = () => { if (!done) { v = this.konst(m.ast.init, c); if (m.ast.type) v = GD.conv(m.ast.type, v, `asignar a «${m.name}»`); if (v instanceof Arr || v instanceof Dict) v.ro = true; done = true; } return v; }; const l = m.ast.init; m.ty = l.k === 'lit' ? TN(l.v) : m.ast.type?.n; }
        if (m.k === 'func') { m.ast.params.forEach(p => this.type(p.type, c)); this.type(m.ast.ret, c); m.fn.async = hasAw(m.ast.body); m.fn.ret = m.ast.ret; if (m.name in VIRT && NAT.Node && GD.natIs(c.nat, NAT.Node) && m.ast.params.length !== VIRT[m.name]) this.fail(`${m.name}() ${VIRT[m.name] ? 'lleva un parámetro: ' + m.name + (m.name.includes('process') ? '(delta)' : '(event)') : 'no lleva parámetros'}.`, m.line, `The function signature doesn't match the parent.`); }
      }
    }
    absCheck(c) {
      if (c.abs) return; for (let k = c; k; k = k.base) for (const m of k.mem.values()) if (m.k === 'func' && m.abs) { const f = c.find(m.name); if (f.abs) this.fail(c === k ? `«${m.name}» es abstracta, así que la clase también debe llevar @abstract.` : `La clase ${c.name || 'principal'} debe escribir su propia versión de «${m.name}()», porque en ${k.name} es abstracta.`, c.ast.line, c === k ? `Class "${c.name}" is not abstract but contains abstract methods. Mark the class as "@abstract".` : `Class "${c.name}" must implement "${k.name}.${m.name}()" and other inherited abstract methods or be marked as "@abstract".`); }
    }
    bodies(c) {
      for (const m of c.mem.values()) {
        if (m.k === 'var') {
          const a = m.ast, k = this.ctx(c, null, { stat: m.stat });
          if (a.init) { m.init = this.x(a.init, k); m.n = k.n; if (a.infer) { if (m.init.ty === 'null') this.fail(`Con := Godot deduce el tipo, y null no tiene uno. Escribe el tipo tú mismo.`, m.line, `Cannot infer the type of "${m.name}" variable because the value is "null".`); m.ty = this.rty(m.init) || null; } else this.chk(m.ty, m.init, m.line, m.name); }
          if (a.set) { m.set = this.fn(a.set, c, null, { acc: m.name }); if (m.ty) m.set.params[0].type = m.ty; } if (a.get) m.get = this.fn(a.get, c, null, { acc: m.name });
          for (const w of ['set', 'get']) if (a[w + 'Name']) { const f = c.find(a[w + 'Name']); if (!f) this.fail(`No existe la función «${a[w + 'Name']}».`, m.line); m[w] = f.fn; f.fn.accOf = m.name; }
        }
      }
      for (const m of c.mem.values()) if (m.k === 'func') { const v = [...c.mem.values()].find(v => v.k === 'var' && (v.ast.setName === m.name || v.ast.getName === m.name)); Object.assign(m.fn, this.fn(m.ast, c, null, { stat: m.stat, acc: v && v.name })); }
      for (const m of c.mem.values()) if (m.k === 'const') m.val();
    }
    rty(f) { return f.rt2 || (f.ty && f.ty !== 'null' && f.ty !== 'Variant' && BT.has(f.ty) ? { n: f.ty, ok: true } : null); }
    chk(t, f, line, name) {
      if (!t || !f.ty) return;
      if (f.ty === 'null') { if (BT.has(t.n) && t.n !== 'Variant') this.fail(`«${name}» es de tipo ${t.n}, así que no puede valer null.`, line, `Cannot assign a value of type "null" to variable "${name}" with specified type ${t.n}.`); return; }
      if (f.ty === 'void') this.fail('Esa función no devuelve nada (es void), así que no hay valor que guardar.', line, 'Cannot get return value of call because it returns "void".');
      if (!okStat(t.n, f.ty)) this.fail(`«${name}» es de tipo ${t.n} y le estás dando un ${f.ty}.` + (t.n === 'String' ? ' Conviértelo con str().' : ''), line, `Cannot assign a value of type ${f.ty} to variable "${name}" with specified type ${t.n}.`);
    }
    fn(a, cls, parent, o) {
      const c = this.ctx(cls, parent, o), f = { name: a.name || null, params: [], cls, line: a.line, ret: a.ret, stat: o && o.stat, lambda: a.lambda };
      c.fn = f; c.ret = a.ret; if (a.ret) this.type(a.ret, cls);
      for (const p of a.params) { const ty = this.type(p.type, cls); let d = null; if (p.def) { d = this.x(p.def, c); if (ty) this.chk(ty, d, a.line, p.name); } const s = this.slot(c, p.name, ty || (p.infer ? this.rty(d) : null), a.line); f.params.push({ name: p.name, type: s.ty, d, i: s.i }); }
      if (a.rest) f.rest = this.slot(c, a.rest, null, a.line).i;
      f.async = hasAw(a.body); c.async = f.async; const b = this.block(a.body, c, true); f.code = b.f; f.gen = b.g; f.caps = c.caps; Object.defineProperty(f, 'n', { get: () => c.n }); f.ctx = c;
      if (a.ret && a.ret.n !== 'void' && !a.abs && !ends(a.body)) this.fail(`${a.name ? 'La función ' + a.name + '()' : 'La función'} promete devolver ${a.ret.n}, pero hay un camino que termina sin return.`, a.line, 'Not all code paths return a value.');
      return f;
    }

    // ---------- sentencias ----------
    block(b, c, own) {
      if (!own) c.scopes.push(new Map()); const l = b.map(s => this.st(s, c)); if (!own) c.scopes.pop();
      const fs = l.map(s => s.f), n = fs.length, out = {};
      out.f = n === 1 ? fs[0] : fr => { for (let i = 0; i < n; i++) { const r = fs[i](fr); if (r) return r; } return 0; };
      if (l.some(s => s.g)) out.g = function* (fr) { for (const s of l) { const r = s.g ? yield* s.g(fr) : s.f(fr); if (r) return r; } return 0; };
      return out;
    }
    // Compila una expresión y separa los await que contenga.
    xa(e, c) { const sv = c.aw; c.aw = []; const f = this.x(e, c), aw = c.aw; c.aw = sv; f.aw = aw.length ? aw : null; return f; }
    st(s, c) {
      const rt = this.rt, L = s.line; let e;
      const wrap = (f, g) => ({ f: fr => { rt.line = L; return f(fr); }, g: g && function* (fr) { rt.line = L; return yield* g(fr); } });
      const simple = (x, f) => wrap(f, x && x.aw ? function* (fr) { yield* doAw(rt, x.aw, fr); return f(fr); } : null);
      switch (s.k) {
        case 'pass': return { f: () => 0 };
        case 'break': if (!c.loop) this.fail('break solo se usa dentro de un bucle.', L, 'Cannot use "break" outside of a loop.'); return { f: () => BRK };
        case 'continue': if (!c.loop) this.fail('continue solo se usa dentro de un bucle.', L, 'Cannot use "continue" outside of a loop.'); return { f: () => CNT };
        case 'const': { const v = this.konst(s.init, c.cls), sl = this.slot(c, s.name, null, L); sl.konst = true; if (s.init.k === 'lit') sl.sty = TN(v); return wrap(fr => { fr.v[sl.i] = v; return 0; }); }
        case 'var': {
          const ty = this.type(s.type, c.cls); e = s.init ? this.xa(s.init, c) : null; if (e) { if (s.infer) { if (e.ty === 'null') this.fail('Con := Godot deduce el tipo, y null no tiene uno. Escribe el tipo tú mismo.', L, `Cannot infer the type of "${s.name}" variable because the value is "null".`); } else if (ty) this.chk(ty, e, L, s.name); else if (e.ty === 'void') this.chk({ n: 'Variant' }, e, L, s.name); }
          const t = ty || (s.infer ? this.rty(e) : null), sl = this.slot(c, s.name, t, L), i = sl.i, w = `asignar a «${s.name}»`;
          if (!e) return wrap(fr => { fr.v[i] = t ? GD.defv(t) : null; return 0; });
          return simple(e, t ? fr => { fr.v[i] = GD.conv(t, e(fr), w); return 0; } : fr => { fr.v[i] = e(fr); return 0; });
        }
        case 'return': {
          const t = c.ret; if (!s.e) { if (t && t.n !== 'void') this.fail(`Este return no devuelve nada, y la función promete ${t.n}.`, L, 'Cannot return without a value.'); return wrap(fr => { fr.ret = null; return RET; }); }
          if (t && t.n === 'void') this.fail('La función está marcada como void, así que no puede devolver un valor. Quita -> void o cambia el tipo.', L, 'A void function cannot return a value.');
          e = this.xa(s.e, c); if (t && e.ty && e.ty !== 'null' && !okStat(t.n, e.ty)) this.fail(`La función promete devolver ${t.n} y este return da un ${e.ty}.`, L, `Cannot return value of type "${e.ty}" because the function return type is "${t.n}".`);
          return simple(e, t ? fr => { fr.ret = GD.conv(t, e(fr), 'devolver ese valor'); return RET; } : fr => { fr.ret = e(fr); return RET; });
        }
        case 'expr': {
          const k = s.e.k; if (k === 'id' && !this.local(c, s.e.n) && !this.find(s.e.n, c) && !F[s.e.n] && !NAT[s.e.n] && !(s.e.n in C._) && !(s.e.n in C)) this.fail(this.undef(s.e.n, c), L, `Identifier "${s.e.n}" not declared in the current scope.`);
          if (!['call', 'await', 'super', 'tern', 'lambda'].includes(k)) rt.out(`Aviso, línea ${L}: ` + (k === 'bin' && s.e.op === '==' ? 'aquí se compara con == y no se guarda nada. Para asignar usa un solo =.' : k === 'lit' ? 'este valor está suelto y no hace nada. ¿Falta un print()?' : 'aquí se calcula un valor y no se usa. ¿Falta un =, un print() o unos paréntesis?'), 'warn');
          c.asSt = s.e; e = this.xa(s.e, c); return simple(e, fr => { e(fr); return 0; });
        }
        case 'asg': return this.asg(s, c, simple);
        case 'if': {
          const arms = s.arms.map(([q, b]) => { const x = this.xa(q, c); return [x, this.block(b, c)]; }), el = s.els && this.block(s.els, c), n = arms.length;
          const f = n === 1 ? (([q, b]) => fr => truthy(q(fr)) ? b.f(fr) : el ? el.f(fr) : 0)(arms[0]) : fr => { for (const [q, b] of arms) if (truthy(q(fr))) return b.f(fr); return el ? el.f(fr) : 0; };
          return wrap(f, arms.some(([q, b]) => q.aw || b.g) || el?.g ? function* (fr) { for (const [q, b] of arms) { if (q.aw) yield* doAw(rt, q.aw, fr); if (truthy(q(fr))) return b.g ? yield* b.g(fr) : b.f(fr); } return el ? el.g ? yield* el.g(fr) : el.f(fr) : 0; } : null);
        }
        case 'while': {
          e = this.xa(s.e, c); c.loop++; const b = this.block(s.b, c); c.loop--;
          return wrap(fr => { while (truthy(e(fr))) { rt.tick(); const r = b.f(fr); if (r === BRK) break; if (r === RET) return r; rt.line = L; } return 0; },
            e.aw || b.g ? function* (fr) { for (;;) { if (e.aw) yield* doAw(rt, e.aw, fr); if (!truthy(e(fr))) break; rt.tick(); const r = b.g ? yield* b.g(fr) : b.f(fr); if (r === BRK) break; if (r === RET) return r; } return 0; } : null);
        }
        case 'for': {
          e = this.xa(s.e, c); const t = this.type(s.ty, c.cls); c.scopes.push(new Map()); const sl = this.slot(c, s.n, t || (e.ty === 'int' || (s.e.k === 'call' && s.e.f.n === 'range') ? { n: 'int', ok: true, soft: true } : null), L), i = sl.i; c.loop++; const b = this.block(s.b, c); c.loop--; c.scopes.pop();
          const it = fr => iter(e(fr)), put = t ? (fr, v) => { fr.v[i] = GD.conv(t, v, `asignar a «${s.n}»`); } : (fr, v) => { fr.v[i] = v; };
          return wrap(fr => { const nx = it(fr); for (let v; (v = nx()) !== undefined;) { rt.tick(); put(fr, v); const r = b.f(fr); if (r === BRK) break; if (r === RET) return r; } return 0; },
            e.aw || b.g ? function* (fr) { if (e.aw) yield* doAw(rt, e.aw, fr); const nx = it(fr); for (let v; (v = nx()) !== undefined;) { rt.tick(); put(fr, v); const r = b.g ? yield* b.g(fr) : b.f(fr); if (r === BRK) break; if (r === RET) return r; } return 0; } : null);
        }
        case 'match': {
          e = this.xa(s.e, c);
          const arms = s.arms.map(a => { c.scopes.push(new Map()); const ps = a.pats.map(p => this.pat(p, c, a.line)), g = a.g ? this.x(a.g, c) : null, b = this.block(a.b, c); c.scopes.pop(); return { ps, g, b }; });
          const pick = fr => { const v = e(fr); return arms.find(a => a.ps.some(p => p(v, fr)) && (!a.g || truthy(a.g(fr)))); };
          return wrap(fr => { const a = pick(fr); return a ? a.b.f(fr) : 0; }, e.aw || arms.some(a => a.b.g) ? function* (fr) { if (e.aw) yield* doAw(rt, e.aw, fr); const a = pick(fr); return a ? a.b.g ? yield* a.b.g(fr) : a.b.f(fr) : 0; } : null);
        }
      }
      this.fail('No entiendo esta línea.', L);
    }
    pat(p, c, line) {
      switch (p.k) {
        case 'any': return () => true;
        case 'bind': { const s = this.slot(c, p.n, null, line); return (v, fr) => { fr.v[s.i] = v; return true; }; }
        case 'arr': { const rest = p.a.length && p.a[p.a.length - 1].k === 'rest', a = (rest ? p.a.slice(0, -1) : p.a).map(q => this.pat(q, c, line)); return (v, fr) => v instanceof Arr && (rest ? v.a.length >= a.length : v.a.length === a.length) && a.every((q, i) => q(v.a[i], fr)); }
        case 'dict': { const a = p.a.map(([k, q]) => [this.x(k, c), q ? this.pat(q, c, line) : null]); return (v, fr) => v instanceof Dict && (p.rest || v.m.size === a.length) && a.every(([k, q]) => { const x = k(fr); return v.has(x) && (!q || q(v.get(x), fr)); }); }
        case 'val': { const x = this.x(p.e, c); return (v, fr) => { const w = x(fr); return (TN(v) === TN(w) || (GD.isN(v) && GD.isN(w))) && eq(v, w); }; }
      }
      this.fail('Ese patrón solo se puede usar al final de una lista.', line);
    }
    // Destino de una asignación. Los vectores y colores son valores: cambiar .x crea uno nuevo y lo vuelve a guardar.
    lv(e, c) {
      const rt = this.rt;
      if (e.k === 'id') {
        const l = this.local(c, e.n); if (l) { if (l.konst) this.fail(`«${e.n}» es una constante: su valor no puede cambiar.`, e.line, 'Cannot assign a new value to a constant.'); const i = l.i, t = l.ty && !l.ty.soft ? l.ty : null, w = `asignar a «${e.n}»`; return { t, n: e.n, p: () => null, g: fr => fr.v[i], s: t ? (fr, q, v) => { fr.v[i] = GD.conv(t, v, w); } : (fr, q, v) => { fr.v[i] = v; } }; }
        const m = this.find(e.n, c);
        if (!m) this.fail(this.undef(e.n, c, true), e.line, `Identifier "${e.n}" not declared in the current scope.`);
        if (m.k === 'const') this.fail(`«${e.n}» es una constante: su valor no puede cambiar.`, e.line, 'Cannot assign a new value to a constant.');
        if (m.k === 'func' || m.k === 'class' || m.k === 'signal') this.fail(`«${e.n}» no es una variable, no se le puede asignar un valor.`, e.line);
        if (m.k === 'var') {
          const n = e.n, w = `asignar a «${n}»`, t = m.ty;
          if (m.stat) return { t, n, p: () => null, g: () => m.c.statics[n], s: (fr, q, v) => { m.c.statics[n] = m.ty ? GD.conv(m.ty, v, w) : v; } };
          this.needSelf(c, n, e.line); const get = this.x(e, c); if (m.set && c.acc !== n) return { t, n, p: () => null, g: get, s: (fr, q, v) => { rt.callFn(m.set, fr.s, [m.ty ? GD.conv(m.ty, v, w) : v]); } };
          return { t, n, p: () => null, g: get, s: (fr, q, v) => { fr.s.f[n] = m.ty ? GD.conv(m.ty, v, w) : v; } };
        }
        this.needSelf(c, e.n, e.line); if (m.k !== 'prop') this.fail(`«${e.n}» no es una variable, no se le puede asignar un valor.`, e.line);
        return { t: { n: TN(m.p.d) === 'Nil' ? 'Variant' : TN(m.p.d) }, n: e.n, p: () => null, g: fr => GD.member(fr.s, e.n), s: (fr, q, v) => GD.setMember(fr.s, e.n, v) };
      }
      if (e.k === 'mem' || e.k === 'idx') {
        if (e.k === 'mem' && e.a.k === 'self') { const m = this.find(e.n, c); if (m && m.k === 'var' && m.set && c.acc === e.n) return this.lv({ k: 'id', n: e.n, line: e.line }, c); }
        const b = this.lv(e.a, c), key = e.k === 'mem' ? () => e.n : this.x(e.i, c), mem = e.k === 'mem';
        return { t: null, n: e.n, p: fr => { const bp = b.p(fr), bv = b.g(fr, bp); return [bp, bv, key(fr)]; }, g: (fr, q) => mem ? GD.member(q[1], q[2]) : GD.idx(q[1], q[2]), s: (fr, q, v) => { if (GD.isVal(q[1])) b.s(fr, q[0], GD.withM(q[1], mem ? q[2] : typeof q[2] === 'string' ? q[2] : 'xy'[Number(q[2])], v)); else if (mem) GD.setMember(q[1], q[2], v); else GD.setIdx(q[1], q[2], v); } };
      }
      const f = this.x(e, c); return { p: () => null, g: f, s: () => { } };
    }
    asg(s, c, simple) {
      const l = this.lv(s.l, c), r = this.xa(s.r, c), rt = this.rt, L = s.line; void rt; void L;
      if (r.ty === 'void') this.fail('Esa función no devuelve nada (es void), así que no hay valor que guardar.', L, 'Cannot get return value of call because it returns "void".');
      if (s.op === '=') { if (l.t) this.chk(l.t, r, L, l.n); return simple(r, fr => { const p = l.p(fr); l.s(fr, p, r(fr)); return 0; }); }
      const op = s.op.slice(0, -1); if (l.t) this.binChk(op, l.t.n, r.ty, L); return simple(r, fr => { const p = l.p(fr); l.s(fr, p, bin(op, l.g(fr, p), r(fr))); return 0; });
    }
    needSelf(c, n, line) { if (c.stat) this.fail(`Una función static no pertenece a ningún objeto, así que no puede usar «${n}».`, line, `Cannot access non-static "${n}" from a static function.`); }
    // Busca un nombre en la clase, sus bases, la clase nativa y las clases externas.
    find(n, c) {
      const k = c.cls, m = k.find(n); if (m) return m; const p = GD.natFind(k.nat, 'props', n); if (p) return { k: 'prop', p }; if (GD.natFind(k.nat, 'methods', n)) return { k: 'nm', f: GD.natFind(k.nat, 'methods', n) }; if (GD.natFind(k.nat, 'signals', n)) return { k: 'ns' };
      const q = GD.natFind(k.nat, 'consts', n); if (q !== undefined) return { k: 'const', val: () => q };
      for (let o = k.outer; o; o = o.outer) { const m = o.find(n); if (m && (m.k === 'const' || m.k === 'class' || m.stat)) return m; if (m) return { k: 'outer', m, o }; }
      return null;
    }
    undef(n, c, set) {
      const all = []; for (let q = c; q; q = q.parent) q.scopes.forEach(s => all.push(...s.keys())); for (let k = c.cls; k; k = k.base) all.push(...k.mem.keys()); for (let k = c.cls.nat; k; k = k.base) all.push(...Object.keys(k.props), ...Object.keys(k.methods)); const near = GD.hint(n, all) || GD.hint(n, [...Object.keys(F), ...Object.keys(NAT)]);
      for (const k of ['Node2D', 'CharacterBody2D', 'Node']) if (GD.natFind(NAT[k], 'props', n) || GD.natFind(NAT[k], 'methods', n)) return `«${n}» existe en ${k}, pero tu script hereda de ${c.cls.nat.name}. Cambia la primera línea a extends ${k}.`;
      const py = { True: 'true', False: 'false', None: 'null', this: 'self', len: 'len' }[n]; if (py) return `En GDScript se escribe ${py}, no ${n}.`; if (n === 'def' || n === 'function') return 'En GDScript las funciones empiezan con func.'; if (n === 'elseif') return 'En GDScript se escribe elif.'; if (n === 'let') return 'En GDScript las variables empiezan con var.';
      return `No existe nada llamado «${n}» aquí.` + (near || (set ? ` Si es una variable nueva, empieza con var ${n} = …` : ' Revisa si lo declaraste con var, o si le faltan comillas porque es un texto.'));
    }
    outer(m, n, line) { this.fail(`«${n}» pertenece a la clase de afuera. Una clase interna no ve las variables ni funciones de la externa: pásalas como parámetro.`, line, `Identifier "${n}" not declared in the current scope.`); }
    binChk(op, a, b, line) {
      if (!a || !b) return; const n = t => t === 'int' || t === 'float', B = t => ['int', 'float', 'String', 'bool', 'null'].includes(t); if (!B(a) || !B(b)) return;
      if (op === 'and' || op === 'or' || op === 'in' || (op === '%' && a === 'String')) return; if ((op === '==' || op === '!=') && (a === b || (n(a) && n(b)) || a === 'null' || b === 'null')) return;
      if (n(a) && n(b)) { if (op === '%' && (a === 'float' || b === 'float')) this.fail('El operador % solo funciona con enteros. Para decimales usa fmod().', line, `Invalid operands "${a}" and "${b}" for "%" operator.`); return; }
      if (a === 'String' && b === 'String' && ['+', '<', '>', '<=', '>='].includes(op)) return;
      this.fail(`No se puede usar «${op}» entre ${a} y ${b}.` + (op === '+' && (a === 'String' || b === 'String') ? ' Convierte el otro valor en texto con str().' : ''), line, `Invalid operands "${a}" and "${b}" for "${op}" operator.`);
    }

    // ---------- expresiones ----------
    x(e, c) {
      const rt = this.rt, L = e.line;
      switch (e.k) {
        case 'lit': { const v = e.v, f = () => v; f.ty = v === null ? 'null' : TN(v); return f; }
        case 'self': { this.needSelf(c, 'self', L); return fr => fr.s; }
        case 'node': { this.needSelf(c, '$', L); if (!GD.natIs(c.cls.nat, NAT.Node)) this.fail('$ busca nodos hijos, y este script no hereda de Node.', L, 'Cannot use shorthand "get_node()" notation ("$") on a class that isn\'t a node.'); return fr => rt.node(fr.s, e.p); }
        case 'id': return this.ident(e, c);
        case 'arr': { const a = e.a.map(x => this.x(x, c)), f = fr => { const r = new Arr(a.map(x => x(fr))); r.lit = true; return r; }; f.ty = 'Array'; return f; }
        case 'dict': { const a = e.a.map(([k, v]) => [this.x(k, c), this.x(v, c)]), f = fr => { const d = new Dict(); for (const [k, v] of a) d.set(k(fr), v(fr)); return d; }; f.ty = 'Dictionary'; return f; }
        case 'tern': { const q = this.x(e.c, c), a = this.x(e.a, c), b = this.x(e.b, c), f = fr => truthy(q(fr)) ? a(fr) : b(fr); if (a.ty === b.ty) f.ty = a.ty; return f; }
        case 'un': { const a = this.x(e.a, c); let f; if (e.op === 'not') { f = fr => !truthy(a(fr)); f.ty = 'bool'; } else if (e.op === '-') { if (a.ty === 'String') this.fail('No se puede poner un signo menos delante de un texto.', L, 'Invalid operand of type "String" for unary operator "-".'); f = fr => GD.neg(a(fr)); f.ty = a.ty; f.rt2 = a.rt2; } else if (e.op === '~') { f = fr => { const v = a(fr); return typeof v === 'bigint' ? ~v : bin('~', v, v); }; f.ty = 'int'; } else f = a; return f; }
        case 'bin': return this.binx(e, c);
        case 'is': { const a = this.x(e.a, c), t = this.type(e.ty, c.cls), f = fr => { const v = a(fr); return v !== null && isA(v, t); }; f.ty = 'bool'; return f; }
        case 'as': { const a = this.x(e.a, c), t = this.type(e.ty, c.cls), f = fr => { const v = a(fr); if (t.c || t.nat) return v instanceof Inst && isA(v, t) ? v : null; if (isA(v, t)) return v; if (F[t.n]) return F[t.n][2](v); return v; }; if (BT.has(t.n)) f.ty = t.n; f.rt2 = t; return f; }
        case 'idx': { const a = this.x(e.a, c), i = this.x(e.i, c); const f = fr => GD.idx(a(fr), i(fr)); if (a.rt2?.a) { const t = a.rt2.a[a.rt2.a.length - 1]; f.rt2 = t; if (BT.has(t.n)) f.ty = t.n; } if (a.ty === 'String') f.ty = 'String'; return f; }
        case 'mem': return this.memx(e, c);
        case 'call': return this.call(e, c);
        case 'super': {
          const n = e.n || c.fn?.name, args = e.args.map(a => this.x(a, c)); this.needSelf(c, 'super', L); const m = c.cls.base && c.cls.base.find(n);
          if (!m) { if (n === '_init' || n in VIRT) return () => null; const f = GD.natFind(c.cls.nat, 'methods', n); if (f) return fr => f[2](fr.s, ...args.map(a => a(fr))); this.fail(`La clase base no tiene la función «${n}()».`, L, `Function "${n}()" not found in base ${c.cls.base?.name || c.cls.nat.name}.`); }
          if (m.abs) this.fail(`No se puede llamar a super.${n}(), porque en la clase base es abstracta.`, L, `Cannot call the parent class' abstract function "${n}()" because it hasn't been defined.`); this.argN(m.fn.ast, args.length, n, L); if (n === '_init' && c.fn) c.fn.sup = true;
          const f = fr => { const r = rt.callFn(m.fn, fr.s, args.map(a => a(fr))); rt.line = L; return r; }; f.ty = m.ast.ret?.n; return f;
        }
        case 'await': {
          if (!c.aw) this.fail('await solo se usa dentro de una función.', L); const sv = c.asSt; c.asSt = e.e; const x = this.x(e.e, c); c.asSt = sv; const s = this.slot(c, null).i; c.aw.push({ x, s, L }); const f = fr => fr.v[s]; f.ty = x.ty; f.rt2 = x.rt2; return f;
        }
        case 'lambda': {
          const l = this.fn(e.f, c.cls, c, { stat: c.stat }); const f = fr => { const k = new Callable(l, fr.s, l.name); k.cap = l.caps.map(([o, n]) => [n, fr.v[o]]); return k; }; f.ty = 'Callable'; return f;
        }
      }
      this.fail('No entiendo esta expresión.', L);
    }
    ident(e, c) {
      const n = e.n, L = e.line, rt = this.rt, l = this.local(c, n); let f;
      if (l) { const i = l.i; f = fr => fr.v[i]; if (l.ty) { f.ty = l.ty.n; f.rt2 = l.ty; } if (l.sty) f.ty = l.sty; if (f.ty && !BT.has(f.ty)) delete f.ty; return f; }
      const m = this.find(n, c);
      if (m) switch (m.k) {
        case 'var':
          if (m.stat) { f = () => m.c.statics[n]; } else { this.needSelf(c, n, L); if (m.ast.get || m.ast.getName) f = c.acc === n ? fr => fr.s.f[n] : fr => rt.callFn(m.get, fr.s, []); else f = fr => fr.s.f[n]; }
          if (m.ty) { f.rt2 = m.ty; if (BT.has(m.ty.n)) f.ty = m.ty.n; } return f;
        case 'const': f = () => m.val(); if (m.ty) f.ty = m.ty; if (m.en) f.en = true; return f;
        case 'class': { const r = new ClassRef(m.c, m.c.nat); return () => r; }
        case 'func': if (!m.stat) this.needSelf(c, n, L); f = fr => new Callable(m.fn, m.stat ? null : fr.s, n); f.ty = 'Callable'; return f;
        case 'signal': case 'ns': this.needSelf(c, n, L); f = fr => new Signal(fr.s, n); f.ty = 'Signal'; return f;
        case 'prop': this.needSelf(c, n, L); f = fr => GD.member(fr.s, n); { const t = TN(m.p.d); if (t !== 'Nil') { f.ty = t; f.rt2 = { n: t, ok: true }; } } return f;
        case 'nm': this.needSelf(c, n, L); return fr => GD.member(fr.s, n);
        case 'outer': this.outer(m, n, L);
      }
      for (let k = c.cls; k; k = k.outer) if (k.name === n) { const r = new ClassRef(k, k.nat); return () => r; }
      if (n in C._) { const v = C._[n]; f = () => v; f.ty = TN(v); return f; }
      if (NAT[n]) { const r = new ClassRef(null, NAT[n]); return () => r; }
      if (F[n]) return () => Object.assign(new Callable(null, null, n), { nat: F[n], st: true });
      if (n in C) return () => new ClassRef(null, { name: n, statics: GD.STAT[n] || {}, consts: C[n], props: {}, methods: {}, signals: [] });
      this.fail(this.undef(n, c), L, `Identifier "${n}" not declared in the current scope.`);
    }
    memx(e, c) {
      const L = e.line, n = e.n;
      if (e.a.k === 'id' && !this.local(c, e.a.n) && !this.find(e.a.n, c)) {
        const t = e.a.n; if (C[t] && t !== '_') { if (n in C[t]) { const v = C[t][n], f = () => v; f.ty = TN(v); return f; } if (GD.STAT[t]?.[n]) return () => Object.assign(new Callable(null, null, n), { nat: GD.STAT[t][n], st: true }); this.fail(`${t} no tiene la constante «${n}».` + GD.hint(n, Object.keys(C[t])), L, `Cannot find member "${n}" in base "${t}".`); }
      }
      if (e.a.k === 'self') { const m = this.find(n, c); if (!m) this.fail(this.undef(n, c), L, `Cannot find member "${n}" in base "self".`); if (m.k === 'var' && c.acc === n) return this.ident({ k: 'id', n, line: L }, c); }
      const a = this.x(e.a, c);
      if (a.en) { const d = a(); if (!d.has(n) && !M.Dictionary[n]) this.fail(`El enum «${e.a.n}» no tiene el valor «${n}».` + GD.hint(n, d.ents().map(x => x[0])), L, `Cannot find member "${n}" in base "${e.a.n}".`); if (d.has(n)) { const v = d.get(n), f = () => v; f.ty = 'int'; return f; } }
      const f = fr => { const v = a(fr); return GD.member(v, n); }; const tc = a.rt2; if (tc?.c) { const m = tc.c.find(n); if (m?.k === 'var' && m.ty) { f.rt2 = m.ty; if (BT.has(m.ty.n)) f.ty = m.ty.n; } else if (!m && !GD.natFind(tc.c.nat, 'props', n) && !GD.natFind(tc.c.nat, 'methods', n) && !GD.natFind(tc.c.nat, 'signals', n)) this.fail(`La clase ${tc.c.name} no tiene «${n}».` + GD.hint(n, [...tc.c.mem.keys()]), L, `Cannot find member "${n}" in base "${tc.c.name}".`); }
      if (a.ty === 'Vector2' && (n === 'x' || n === 'y')) f.ty = 'float'; return f;
    }
    binx(e, c) {
      const op = e.op, a = this.x(e.a, c), b = this.x(e.b, c), L = e.line, rt = this.rt; let f;
      if (op === 'and') { f = fr => truthy(a(fr)) && truthy(b(fr)); f.ty = 'bool'; return f; } if (op === 'or') { f = fr => truthy(a(fr)) || truthy(b(fr)); f.ty = 'bool'; return f; }
      this.binChk(op, a.ty, b.ty, L);
      if (op === '==') f = fr => eq(a(fr), b(fr), true); else if (op === '!=') f = fr => !eq(a(fr), b(fr), true); else if (op === 'in') f = fr => GD.has(a(fr), b(fr));
      else f = fr => { const x = a(fr), y = b(fr); if (rt.line !== L && L) rt.line = L; return bin(op, x, y); };
      if (['==', '!=', '<', '>', '<=', '>=', 'in'].includes(op)) f.ty = 'bool'; else if (a.ty === 'String' && (op === '%' || b.ty === 'String')) f.ty = 'String'; else if (a.ty === 'int' && b.ty === 'int') f.ty = 'int'; else if ((a.ty === 'float' || b.ty === 'float') && ['int', 'float'].includes(a.ty) && ['int', 'float'].includes(b.ty)) f.ty = 'float'; else if (a.ty === 'Vector2' && ['Vector2', 'float', 'int'].includes(b.ty) || b.ty === 'Vector2' && ['float', 'int'].includes(a.ty)) f.ty = 'Vector2';
      return f;
    }
    argN(a, n, name, line) {
      const mn = a.params.filter(p => !p.def).length, mx = a.rest ? 99 : a.params.length;
      if (n < mn || n > mx) this.fail(`${name}() necesita ${mn === mx ? mn : mx === 99 ? 'al menos ' + mn : 'entre ' + mn + ' y ' + mx} argumento${mx === 1 ? '' : 's'}${a.params.length ? ' (' + a.params.map(p => p.name).join(', ') + ')' : ''} y recibió ${n}.`, line, n < mn ? `Too few arguments for "${name}()" call. Expected at least ${mn} but received ${n}.` : `Too many arguments for "${name}()" call. Expected at most ${mx} but received ${n}.`);
    }
    natN(f, n, name, line) { if (n < f[0] || n > f[1]) this.fail(`${name}() necesita ${f[0] === f[1] ? f[0] : f[1] === 99 ? 'al menos ' + f[0] : 'entre ' + f[0] + ' y ' + f[1]} argumento${f[1] === 1 ? '' : 's'} y recibió ${n}.`, line, n < f[0] ? `Too few arguments for "${name}()" call. Expected at least ${f[0]} but received ${n}.` : `Too many arguments for "${name}()" call. Expected at most ${f[1]} but received ${n}.`); }
    call(e, c) {
      const rt = this.rt, L = e.line, args = e.args.map(a => this.x(a, c)), n = args.length, ev = fr => { const r = new Array(n); for (let i = 0; i < n; i++) r[i] = args[i](fr); return r; };
      args.forEach(a => { if (a.ty === 'void') this.fail('Esa función no devuelve nada (es void), así que no se puede usar como valor.', L, 'Cannot get return value of call because it returns "void".'); });
      const RT = { str: 'String', int: 'int', float: 'float', String: 'String', len: 'int', Vector2: 'Vector2', Color: 'Color', randi_range: 'int', randf_range: 'float', randf: 'float', bool: 'bool', sqrt: 'float', floori: 'int', roundi: 'int', ceili: 'int', maxi: 'int', mini: 'int', clampi: 'int', clampf: 'float', maxf: 'float', minf: 'float', range: 'Array', print: 'void' };
      const isStmt = c.asSt === e;
      if (e.f.k === 'id') {
        const name = e.f.n, l = this.local(c, name); if (l) this.fail(`«${name}» es una variable, no una función. Si guarda una función, llámala con ${name}.call(…).`, L, `Function "${name}()" not found in base self. Did you mean to use "${name}.call()"?`);
        const m = this.find(name, c);
        if (m) {
          if (m.k === 'func') {
            if (!m.stat) this.needSelf(c, name, L); this.argN(m.ast, n, name, L); m.ast.params.forEach((p, i) => { if (p.type && args[i]?.ty && args[i].ty !== 'null' && !okStat(p.type.n, args[i].ty)) this.fail(`El parámetro «${p.name}» de ${name}() espera ${p.type.n} y recibe un ${args[i].ty}.`, L, `Invalid argument for "${name}()" function: argument ${i + 1} should be "${p.type.n}" but is "${args[i].ty}".`); });
            if (m.fn.async && !isStmt) this.fail(`${name}() usa await por dentro, así que para obtener su resultado escribe await ${name}(…).`, L, `Function "${name}()" is a coroutine, so it must be called with "await".`);
            const f = fr => { const fn = m.stat ? m.fn : (fr.s.cls === m.c ? m.fn : fr.s.cls.find(name).fn), r = rt.callFn(fn, m.stat ? null : fr.s, ev(fr)); rt.line = L; return r; }; if (m.ast.ret) { f.rt2 = m.ast.ret; if (BT.has(m.ast.ret.n)) f.ty = m.ast.ret.n; } if (f.ty === 'void' && isStmt) delete f.ty; return f;
          }
          if (m.k === 'nm') { this.needSelf(c, name, L); this.natN(m.f, n, name, L); return fr => { const a = ev(fr); rt.line = L; return m.f[2](fr.s, ...a); }; }
          if (m.k === 'outer') this.outer(m, name, L);
          if (m.k === 'class') this.fail(`Para crear un objeto de ${name} escribe ${name}.new(…).`, L, `Class "${name}" cannot be called directly. Use "${name}.new()" instead.`);
          this.fail(`«${name}» no es una función.` + (m.k === 'var' ? ` Si guarda una función, llámala con ${name}.call(…).` : ''), L, `Name "${name}" called as a function but is a "${m.k}".`);
        }
        const g = F[name]; if (!g) { if (NAT[name] || this.lookClass(name, c.cls)) this.fail(`Para crear un ${name} escribe ${name}.new().`, L); this.fail(name === 'input' ? 'GDScript no tiene input(). Los datos del jugador llegan por la clase Input o por nodos de interfaz.' : /^(is_on_floor|move_and_slide|add_child|get_tree|queue_free|get_node)$/.test(name) ? this.undef(name, c) : `No existe la función ${name}().` + GD.hint(name, [...c.cls.mem.keys(), ...Object.keys(F)]), L, `Function "${name}()" not found in base self.`); }
        this.natN(g, n, name, L); const f = fr => { const a = ev(fr); rt.line = L; return g[2](...a); }; if (RT[name] && !(name === 'print' && isStmt)) f.ty = RT[name]; return f;
      }
      if (e.f.k === 'mem') {
        const name = e.f.n;
        if (e.f.a.k === 'id' && !this.local(c, e.f.a.n) && !this.find(e.f.a.n, c)) { const t = e.f.a.n, s = GD.STAT[t]?.[name] || NAT[t]?.statics[name]; if (s) { this.natN(s, n, t + '.' + name, L); return fr => { const a = ev(fr); rt.line = L; return s[2](...a); }; } if (NAT[t] && name !== 'new' && !this.lookClass(t, c.cls)) this.fail(`${t} no tiene la función ${name}().` + GD.hint(name, Object.keys(NAT[t].statics)), L, `Static function "${name}()" not found in base "${t}".`); }
        if (e.f.a.k === 'self' && !this.find(name, c)) this.fail(this.undef(name, c), L, `Function "${name}()" not found in base self.`);
        const a = this.x(e.f.a, c); let f;
        if (name === 'new') { f = fr => { const k = a(fr), v = ev(fr); rt.line = L; const r = k instanceof ClassRef ? rt.make(k, v) : GD.nil(k, 'new', 'call'); rt.line = L; return r; }; if (e.f.a.k === 'id') { const k = this.lookClass(e.f.a.n, c.cls); if (k) { f.rt2 = { n: k.name, c: k, ok: true }; if (k.abs) this.fail(`${k.name} es abstracta: no se pueden crear objetos de ella. Crea uno de una clase hija.`, L, `Cannot construct abstract class "${k.name}".`); const i = k.find('_init'); if (i) this.argN(i.ast, n, k.name + '.new', L); else if (n) this.argN({ params: [] }, n, k.name + '.new', L); } else if (NAT[e.f.a.n]) f.rt2 = { n: e.f.a.n, nat: NAT[e.f.a.n], ok: true }; } return f; }
        const tb = a.ty && M[a.ty]; if (tb) { const d = tb[name]; if (!d) { this.fail(`Un ${a.ty} no tiene el método ${name}().` + GD.hint(name, Object.keys(tb)) + (name === 'length' || name === 'len' ? ' Para saber cuántos elementos hay usa .size().' : name === 'push' || name === 'add' ? ' Para añadir usa .append().' : ''), L, `Function "${name}()" not found in base ${a.ty}.`); } this.natN(d, n, name, L); f = fr => { const o = a(fr), v = ev(fr); rt.line = L; return o === null ? rt.callM(o, name, v) : d[2](o, ...v); }; const R = { size: 'int', length: a.ty === 'String' ? 'int' : 'float', to_upper: 'String', to_lower: 'String', capitalize: 'String', has: 'bool', is_empty: 'bool', keys: 'Array', values: 'Array', normalized: 'Vector2', distance_to: 'float', direction_to: 'Vector2', map: 'Array', filter: 'Array', to_int: 'int', to_float: 'float', join: 'String', replace: 'String', strip_edges: 'String' }[name]; if (R) f.ty = R; if (name === 'filter' || name === 'slice' || name === 'duplicate') f.rt2 = a.rt2; return f; }
        const k = a.rt2?.c, m = k && k.find(name); if (k && !m && !GD.natFind(k.nat, 'methods', name)) this.fail(`La clase ${k.name} no tiene la función ${name}().` + GD.hint(name, [...k.mem.keys()]), L, `Function "${name}()" not found in base ${k.name}.`); if (m && m.k === 'func') { this.argN(m.ast, n, name, L); if (m.fn.async && !isStmt) this.fail(`${name}() usa await por dentro, así que para obtener su resultado escribe await delante.`, L, `Function "${name}()" is a coroutine, so it must be called with "await".`); }
        f = fr => { const o = a(fr), v = ev(fr); rt.line = L; const r = rt.callM(o, name, v); rt.line = L; return r; }; if (m && m.k === 'func' && m.ast.ret) { f.rt2 = m.ast.ret; if (BT.has(m.ast.ret.n) && !(isStmt && m.ast.ret.n === 'void')) f.ty = m.ast.ret.n; } return f;
      }
      if (e.f.k === 'lambda' || e.f.k === 'call' || e.f.k === 'idx') this.fail('Para llamar a una función guardada usa .call(…).', L, 'Cannot call on an expression. Use ".call()" if it\'s a Callable.');
      this.fail('Aquí se intenta llamar a algo que no es una función.', L, 'Cannot call on an expression.');
    }
  }
  const walkAw = (o, top) => { if (!o || typeof o !== 'object') return false; if (Array.isArray(o)) return o.some(x => walkAw(x)); if (o.k === 'lambda' && !top) return false; if (o.k === 'await') return true; for (const k in o) if (k !== 'ty' && k !== 'type' && k !== 'ret' && typeof o[k] === 'object' && walkAw(o[k])) return true; return false; };
  const hasAw = b => walkAw(b);
  const ends = b => b.some(s => s.k === 'return' || (s.k === 'if' && s.els && s.arms.every(a => ends(a[1])) && ends(s.els)) || (s.k === 'while' && s.e.k === 'lit' && s.e.v === true) || (s.k === 'match' && s.arms.some(a => !a.g && a.pats.some(p => p.k === 'any' || p.k === 'bind')) && s.arms.every(a => ends(a.b))));
  function* awaitV(rt, v) { if (v instanceof Signal || (v instanceof Coro && !v.done)) return yield v; return v instanceof Coro ? v.v : v; }
  function* doAw(rt, l, fr) { for (const a of l) { rt.line = a.L; fr.v[a.s] = yield* awaitV(rt, a.x(fr)); } }
  function iter(v) {
    let i = 0;
    if (typeof v === 'bigint') { let k = 0n; return () => k < v ? k++ : undefined; } if (typeof v === 'number') return () => i < v ? i++ : undefined;
    if (v instanceof Arr) return () => i < v.a.length ? v.a[i++] : undefined; if (v instanceof Dict) { const k = v.ents().map(e => e[0]); return () => i < k.length ? k[i++] : undefined; } if (typeof v === 'string') { const s = [...v]; return () => i < s.length ? s[i++] : undefined; }
    if (v instanceof Inst && v.cls?.find('_iter_init')) { const st = new Arr([null]); let ok = null; return () => { ok = ok === null ? G.rt.callM(v, '_iter_init', [st]) : G.rt.callM(v, '_iter_next', [st]); return truthy(ok) ? G.rt.callM(v, '_iter_get', [st.a[0]]) : undefined; }; }
    err(`No se puede recorrer un ${TN(v)} con for.` + (v === null ? ' El valor es null.' : ''), `Unable to iterate on object of type '${TN(v)}'.`);
  }

  // ==================== motor en marcha ====================
  class Runtime {
    constructor(o = {}) {
      Object.assign(this, { onOut: o.out || (() => { }), onErr: o.error || (() => { }), size: o.size || [480, 270], fs: o.fs || {}, res: o.res || {}, seed: (o.seed ?? (Math.random() * 4294967296)) >>> 0, line: 0, steps: 0, depth: 0, t0: Date.now(), p0: performance.now(), time: 0, fr: 0, dt: 1 / 60, all: [], stt: [], tweens: [], deferred: [], dying: [], wait: 0, keys: new Set(), jp: new Set(), jr: new Set(), acts: new Set(['ui_left', 'ui_right', 'ui_up', 'ui_down', 'ui_accept', 'ui_cancel']), mouse: new V2(0, 0), nout: 0, limit: o.limit || 2500 });
    }
    rand() { this.seed = (this.seed + 0x6D2B79F5) >>> 0; let t = this.seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    out(t, k) { if (this.mute) return; if (++this.nout > 3000) err('Se imprimieron más de 3000 líneas. Revisa si hay un print dentro de _process o un bucle que no termina.'); this.onOut(t, k || ''); }
    tick() { if ((++this.steps & 2047) === 0 && Date.now() - this.t0 > this.limit) err('El código lleva demasiado tiempo sin terminar. Casi siempre es un bucle infinito: revisa que la condición del while llegue a ser falsa.'); }
    guard(f) {
      if (this.halt) return undefined; const sv = G.rt; G.rt = this; this.t0 = Date.now(); this.depth = 0;
      try { return f(); } catch (e) {
        let x = e; if (e instanceof RangeError) x = new GDError('Demasiadas llamadas encadenadas: una función se llama a sí misma sin parar. Revisa la condición que la detiene.', this.line, 'Stack overflow.', 'ejecución'); else if (!(e instanceof GDError)) { x = new GDError('Este código usa algo que la página no sabe ejecutar. En Godot podría funcionar.', this.line, String(e && e.message), 'interno'); x.js = e; }
        this.halt = true; this.err = x; this.onErr(x); return undefined;
      } finally { G.rt = sv; }
    }
    // ---------- funciones ----------
    callFn(fn, self, args, cap) {
      const n = args.length, ps = fn.params;
      if (n > ps.length && fn.rest === undefined) err(`${fn.name || 'La función'}() acepta ${ps.length} argumento${ps.length === 1 ? '' : 's'} y recibió ${n}.`, `Invalid call to function '${fn.name || '<anonymous lambda>'}'. Expected ${ps.length} argument(s).`);
      if (!fn.code && !fn.gen) { if (fn.ast?.abs) err('Esa función es abstracta.'); err('Función sin código.'); }
      if (++this.depth > 900) err('Demasiadas llamadas encadenadas: una función se llama a sí misma sin parar. Revisa la condición que la detiene.', 'Stack overflow.'); this.tick();
      const fr = { s: self, v: new Array(fn.n), ret: null };
      if (cap) for (const [i, v] of cap) fr.v[i] = v;
      for (let i = 0; i < ps.length; i++) { const p = ps[i]; let v; if (i < n) v = args[i]; else if (p.d) v = p.d(fr); else err(`A ${fn.name || 'la función'}() le falta el argumento «${p.name}».`, `Invalid call to function '${fn.name || '<anonymous lambda>'}'. Expected ${ps.length} argument(s).`); fr.v[p.i] = p.type ? GD.conv(p.type, v, `pasar «${p.name}» a ${fn.name || 'la función'}()`) : v; }
      if (fn.rest !== undefined) fr.v[fn.rest] = new Arr(args.slice(ps.length));
      if (fn.gen) { const co = new Coro(), g = fn.gen(fr); this.drive(g, fr, co); this.depth--; return co.done ? co.v : co; }
      fn.code(fr); this.depth--; return fr.ret;
    }
    drive(g, fr, co, input) {
      const r = g.next(input); if (r.done) { co.done = true; co.v = fr.ret; const cb = co.cb; co.cb = []; cb.forEach(f => f(co.v)); return; }
      const w = r.value, line = this.line; this.wait++; const go = v => { this.wait--; if (fr.s && fr.s.freed) return; this.line = line; this.drive(g, fr, co, v); };
      if (w instanceof Coro) w.cb.push(go); else { if (!this.hasSignal(w.o, w.n)) err(`No existe la señal «${w.n}».`); ((w.o.sig ??= {})[w.n] ??= []).push({ aw: a => go(a.length === 0 ? null : a.length === 1 ? a[0] : new Arr(a)), f: 4 }); }
    }
    callC(c, args) {
      if (!(c instanceof Callable)) err(`Se esperaba una función y llegó ${TN(c)}.`); if (c.self instanceof Inst && c.self.freed) err('La función pertenece a un objeto que ya fue eliminado.', "Attempt to call function on a null instance.");
      if (c.un) args = args.slice(0, -c.un); if (c.b.length) args = args.concat(c.b);
      if (c.nat) { if (args.length < c.nat[0] || args.length > c.nat[1]) err(`${c.name}() recibió ${args.length} argumentos y no es la cantidad que espera.`); return c.st ? c.nat[2](...args) : c.nat[2](c.self, ...args); }
      if (!c.fn) err('Este Callable está vacío.', 'Attempt to call a null Callable.'); const l = this.line, r = this.callFn(c.fn, c.self, args, c.cap); this.line = l; return r;
    }
    callM(o, n, args) {
      if (o instanceof Inst) {
        if (o.freed) err(`Llamas a ${n}() en un objeto que ya fue eliminado. Comprueba antes con is_instance_valid().`, `Attempt to call function '${n}' in base 'previously freed' on a null instance.`);
        const m = o.cls && o.cls.find(n); if (m && m.k === 'func') { const l = this.line, r = this.callFn(m.fn, m.stat ? null : o, args); this.line = l; return r; }
        const f = GD.natFind(o.nat, 'methods', n) || GD.natFind(o.nat, 'statics', n); if (f) { cnt(f, args, n); return GD.natFind(o.nat, 'methods', n) ? f[2](o, ...args) : f[2](...args); }
        if (m && m.k === 'var') err(`«${n}» es una variable. Si guarda una función, llámala con ${n}.call(…).`);
        err(`${o.cls && o.cls.name || o.nat.name} no tiene la función ${n}().` + GD.hint(n, GD.names(o)), `Invalid call. Nonexistent function '${n}' in base '${TN(o)}'.`);
      }
      if (o instanceof ClassRef) { if (n === 'new') return this.make(o, args); const m = o.c && o.c.find(n); if (m && m.k === 'func') { if (!m.stat) err(`${n}() no es static: hay que llamarla en un objeto, no en la clase ${o.c.name}.`, `Cannot call non-static function "${n}()" on the class "${o.c.name}" directly. Make an instance instead.`); return this.callFn(m.fn, null, args); } if (o.nat.statics[n]) { cnt(o.nat.statics[n], args, n); return o.nat.statics[n][2](...args); } if (m && m.k === 'var' && m.stat) return this.callM(o.c.statics[n], 'call', args); err(`${o.c && o.c.name || o.nat.name} no tiene la función ${n}().`); }
      const t = TN(o), f = M[t]?.[n]; if (!f) { if (o === null || o === undefined) err(`Llamas a ${n}() sobre algo que es null. Esa variable no tiene ningún objeto: revisa que le diste un valor, o que el nodo existe.`, `Attempt to call function '${n}' in base 'null instance' on a null instance.`); err(`Un ${t} no tiene el método ${n}().` + GD.hint(n, Object.keys(M[t] || {})), `Invalid call. Nonexistent function '${n}' in base '${t}'.`); }
      cnt(f, args, n); return f[2](o, ...args);
    }
    hasMethod(o, n) { return NAT.Object.methods.has_method[2](o, n); }
    hasSignal(o, n) { return !!(o.cls && o.cls.find(n)?.k === 'signal') || !!GD.natFind(o.nat, 'signals', n); }
    hasMember(o, n) { return !!(o.cls && o.cls.find(n)) || !!GD.natFind(o.nat, 'props', n) || this.hasSignal(o, n); }
    connect(o, n, c, f) {
      if (!(c instanceof Callable)) err('connect() necesita el nombre de una función, sin paréntesis. Escribe señal.connect(mi_funcion).', `Cannot convert argument 1 from ${TN(c)} to Callable.`); if (!this.hasSignal(o, n)) err(`No existe la señal «${n}» en ${TN(o)}.`, `In Object of type '${TN(o)}': Attempt to connect nonexistent signal '${n}'.`);
      const l = (o.sig ??= {})[n] ??= []; if (l.some(x => x.c && eq(x.c, c))) { this.out(`ERROR: la señal «${n}» ya estaba conectada a esa función.`, 'err'); return 31n; } l.push({ c, f }); return 0n;
    }
    emit(o, n, args) {
      if (!this.hasSignal(o, n)) err(`No existe la señal «${n}» en ${TN(o)}.`, `Error calling from signal '${n}': signal not found.`); const l = o.sig?.[n]; if (!l) return;
      for (const x of l.slice()) { if (x.f & 4) { const i = l.indexOf(x); if (i < 0) continue; l.splice(i, 1); } if (x.aw) { x.aw(args); continue; } if (x.c.self instanceof Inst && x.c.self.freed) continue; const go = () => { const k = x.c, need = k.fn ? k.fn.params.length : 99, tot = args.length + k.b.length - (k.un || 0); if (k.fn && k.fn.rest === undefined && (tot > need || tot < k.fn.params.filter(p => !p.d).length)) err(`La señal «${n}» envía ${args.length} dato${args.length === 1 ? '' : 's'} y ${k.name || 'la función conectada'}() espera ${need} parámetro${need === 1 ? '' : 's'}.`, `Error calling from signal '${n}' to callable '${k.name}': Method expected ${need} argument(s), but called with ${tot}.`); this.callC(k, args); }; if (x.f & 1) this.deferred.push(go); else go(); }
    }
    // ---------- objetos ----------
    native(n) { const o = new Inst(null, NAT[n]); this.initNat(o); return o; }
    initNat(o) { for (let n = o.nat; n; n = n.base) for (const k in n.props) if (!n.props[k].get && !(k in o.p)) o.p[k] = n.props[k].d; if (o.nat.isNode) { o.kids = []; o.par = null; this.all.push(o); } }
    make(k, args, nat) {
      if (!k.nat || k.nat.abs || (!k.c && !NAT[k.nat.name])) err(`No se puede crear un ${k.nat?.name} con new().`); if (k.c?.abs) err(`${k.c.name} es abstracta: crea un objeto de una clase hija.`, `Cannot construct abstract class "${k.c.name}".`);
      const o = new Inst(k.c, nat || k.nat); this.initNat(o); if (k.c) this.initS(o, k.c, args || []); return o;
    }
    initS(o, cls, args) {
      const chain = []; for (let c = cls; c; c = c.base) chain.unshift(c); const l = this.line; let top = null;
      for (const c of chain) { for (const v of c.vars) if (!v.stat) o.f[v.name] = v.ty ? GD.defv(v.ty) : null; } for (const c of chain) if (c.mem.get('_init')) top = c;
      const lines = c => { for (const v of c.vars) if (!v.stat && v.init && !v.onready) { this.line = v.line; const x = v.init({ s: o, v: [], ret: null }); o.f[v.name] = v.ty ? GD.conv(v.ty, x, `asignar a «${v.name}»`) : x; } };
      chain.forEach(lines); this.line = l;
      if (args === null) return; const run = (c, a) => { const m = c.mem.get('_init'); if (!m) { if (c.base) run(c.base, a); return; } this.callFn(m.fn, o, a); };
      if (top) run(cls, args); else if (args.length) err(`${cls.name}.new() no recibe datos, porque la clase no tiene _init().`); this.line = l;
    }
    free(o) { if (o.freed) return; if (o.nat.isNode) { for (const k of o.kids.slice()) this.free(k); this.detach(o); this.all.splice(this.all.indexOf(o), 1); } o.freed = true; }
    attach(p, c) {
      let n = c.p.name || c.nat.name; if (!c.p.name || p.kids.some(k => k.p.name === n)) { const b = n.replace(/\d+$/, ''); let i = 2; while (p.kids.some(k => k.p.name === n)) n = b + i++; } c.p.name = n; c.par = p; p.kids.push(c); if (p.tree) { this.enter(c); this.ready(c); }
    }
    detach(c) { if (!c.par) return; const f = k => { if (k.tree) { this.virt(k, '_exit_tree', []); k.tree = false; this.emit(k, 'tree_exited', []); } k.kids.forEach(f); }; f(c); c.par.kids.splice(c.par.kids.indexOf(c), 1); c.par = null; }
    virt(o, n, a) { const m = o.cls && o.cls.find(n); if (m && m.k === 'func') { const chain = []; for (let c = o.cls; c; c = c.base) { const q = c.mem.get(n); if (q) { chain.push(q.fn); break; } } for (const f of chain) this.callFn(f, o, a); } }
    enter(c) { c.tree = true; this.virt(c, '_enter_tree', []); this.emit(c, 'tree_entered', []); c.kids.slice().forEach(k => this.enter(k)); }
    ready(c) {
      c.kids.slice().forEach(k => k.rdy || this.ready(k)); if (c.rdy) return; c.rdy = true;
      const ch = []; for (let k = c.cls; k; k = k.base) ch.unshift(k); for (const k of ch) for (const v of k.vars) if (v.onready && v.init) { this.line = v.line; const x = v.init({ s: c, v: [], ret: null }); c.f[v.name] = v.ty ? GD.conv(v.ty, x, `asignar a «${v.name}»`) : x; }
      if (c.nat === NAT.Timer && c.p.autostart) { c.left = c.p.wait_time; c.run = true; } this.virt(c, '_ready', []); this.emit(c, 'ready', []);
    }
    node(o, p, soft) {
      let n = o; if (p.startsWith('/root')) { n = this.root; p = p.slice(5).replace(/^\//, ''); if (!p) return n; }
      for (const s of p.split('/')) { if (!n) break; if (s === '..') n = n.par; else if (s === '.' || s === '') continue; else if (s[0] === '%') { const f = k => { if (k.p.name === s.slice(1)) return k; for (const c of k.kids) { const r = f(c); if (r) return r; } return null; }; let t = n; while (t.par && t.par !== this.root) t = t.par; n = f(t); } else n = n.kids.find(k => k.p.name === s) || null; }
      if (!n && !soft) { if (!o.rdy && !o.kids?.length && !o.tree) err(`Buscas el nodo «${p}» antes de que exista el árbol. Usa @onready en la variable, o búscalo dentro de _ready().`, `Node not found: "${p}".`); const l = o.kids.map(k => k.p.name); this.out(`ERROR: Node not found: "${p}". ${l.length ? 'Los hijos de ' + o.p.name + ' son: ' + l.join(', ') + '.' : o.p.name + ' no tiene hijos.'}`, 'err'); } return n || null;
    }
    tween(o) { const t = this.native('Tween'); Object.assign(t, { steps: [], i: 0, node: o, tr: 0, es: 2 }); this.tweens.push(t); return t; }
    load(p) { if (typeof p !== 'string') err('load() necesita la ruta del recurso, por ejemplo "res://moneda.tscn".'); const s = this.res[p]; if (!s) err(`No existe el archivo ${p}.` + (Object.keys(this.res).length ? ' Aquí tienes: ' + Object.keys(this.res).join(', ') + '.' : ' En esta lección no hay archivos que cargar.'), `Preload file "${p}" does not exist.`); const r = this.native('PackedScene'); r.spec = s; return r; }
    // Crea un nodo a partir de una descripción {t, n, pos, size, look, text, groups, kids, src}
    spawn(s) {
      let o; if (s.src) { const c = new Compiler(this).script(GD.parse(s.src)); o = this.make(new ClassRef(c, c.nat), [], GD.natIs(NAT[s.t || 'Node2D'], c.nat) ? NAT[s.t || 'Node2D'] : c.nat); } else o = this.native(s.t || 'Node2D');
      this.dress(o, s); return o;
    }
    dress(o, s) { o.p.name = s.n || o.p.name || o.nat.name; if (s.pos && o.p.position) o.p.position = new V2(...s.pos); if (s.text !== undefined) o.p.text = s.text; if (s.props) for (const k in s.props) GD.setMember(o, k, s.props[k]); o.look = s.look; o.size = s.size; if (s.col) o.col = s.col; for (const g of s.groups || []) (o.gr ??= new Set()).add(g); for (const k of s.kids || []) this.attach(o, this.spawn(k)); }
    // Compila y pone en marcha el código del alumno. scene = {main, world:[...]}
    start(src, scene) {
      return this.guard(() => {
        const c = new Compiler(this).script(GD.parse(src)); this.cls = c; this.tree = this.native('SceneTree'); this.root = this.native('Window'); this.root.p.name = 'root'; this.root.tree = true; this.root.rdy = true; this.tree.p.root = this.root;
        const m = scene && scene.main || {}, want = NAT[m.t || c.nat.name]; if (!GD.natIs(want, c.nat)) err(`En esta escena el script va en un ${want.name}, y el tuyo hereda de ${c.nat.name}. Cambia la primera línea a extends ${want.name}.`, `Script inherits from native type '${c.nat.name}', so it can't be assigned to an object of type: '${want.name}'.`);
        if (c.abs) err('El script principal es abstracto, así que no se puede ejecutar.'); if (!c.nat.isNode) { this.out('Este script no hereda de Node, así que Godot no lo ejecuta solo. Escribe extends Node y usa _ready().', 'warn'); return true; }
        const o = this.make(new ClassRef(c, c.nat), [], want); this.main = o; this.dress(o, { n: m.n || 'Main', ...m });
        if (scene && scene.world) { const w = this.native('Node2D'); w.p.name = 'Mundo'; for (const s of scene.world) if (!s.after) this.attach(w, this.spawn(s)); this.attach(w, o); for (const s of scene.world) if (s.after) this.attach(w, this.spawn(s)); this.tree.p.current_scene = w; this.attach(this.root, w); } else { this.tree.p.current_scene = o; this.attach(this.root, o); }
        this.flush(); return true;
      });
    }
    flush() { let g = 0; while ((this.deferred.length || this.dying.length) && g++ < 100) { const d = this.deferred; this.deferred = []; d.forEach(f => f()); const k = this.dying; this.dying = []; k.forEach(o => this.free(o)); } }
    walk(f) { const go = n => { if (n.freed) return; f(n); n.kids.slice().forEach(go); }; go(this.root); }
    press(a, down) { const had = this.keys.has(a); if (down) { this.keys.add(a); if (!had) this.jp.add(a); } else { this.keys.delete(a); if (had) this.jr.add(a); } if (had !== down && this.root) this.guard(() => { const e = this.native('InputEventKey'); e.act = a; e.down = down; this.walk(n => { this.virt(n, '_input', [e]); if (!n.freed) this.virt(n, '_unhandled_input', [e]); }); this.flush(); }); }
    frame(dt) {
      if (this.halt || !this.root) return; this.guard(() => {
        this.dt = dt; this.time += dt; this.fr++; const pz = this.tree.p.paused, on = n => !pz || n.p.process_mode === 3n;
        this.inPhys = true; this.emit(this.tree, 'physics_frame', []); this.walk(n => { if (n.cls && !n.noPP && on(n)) this.virt(n, '_physics_process', [dt]); }); this.inPhys = false; this.areas();
        this.emit(this.tree, 'process_frame', []); this.walk(n => { if (n.nat === NAT.Timer && n.run && !n.p.paused && on(n)) { n.left -= dt; if (n.left <= 1e-9) { if (n.p.one_shot) { n.run = false; n.left = 0; } else n.left += n.p.wait_time; this.emit(n, 'timeout', []); } } if (!n.freed && n.cls && !n.noP && on(n)) this.virt(n, '_process', [dt]); });
        for (const t of this.stt.slice()) { t.p.time_left -= dt; if (t.p.time_left <= 1e-9) { this.stt.splice(this.stt.indexOf(t), 1); t.p.time_left = 0; this.emit(t, 'timeout', []); } }
        if (!pz) for (const t of this.tweens.slice()) { GD.stepTween(t, dt); if (t.fin) { const i = this.tweens.indexOf(t); if (i >= 0) this.tweens.splice(i, 1); } }
        this.flush(); this.jp.clear(); this.jr.clear();
      });
    }
    areas() {
      const ar = this.all.filter(n => n.tree && n.nat === NAT.Area2D && n.p.monitoring && !n.dying); if (!ar.length) return; const ob = this.all.filter(n => n.tree && !n.dying && (n.nat === NAT.Area2D || GD.natIs(n.nat, NAT.PhysicsBody2D)));
      for (const a of ar) { const A = GD.box(a), old = a.ov || new Set(), now = new Set(); for (const b of ob) if (b !== a) { const B = GD.box(b); if (A[0] < B[2] && A[2] > B[0] && A[1] < B[3] && A[3] > B[1]) now.add(b); } a.ov = now; const k = b => b.nat === NAT.Area2D ? 'area' : 'body'; for (const b of now) if (!old.has(b) && !a.freed && !b.freed) this.emit(a, k(b) + '_entered', [b]); for (const b of old) if (!now.has(b) && !b.freed && !a.freed) this.emit(a, k(b) + '_exited', [b]); }
    }
    // ¿Queda algo pendiente? La consola sigue viva mientras haya procesos, temporizadores o awaits.
    busy() { if (this.halt || this.quit || !this.root) return false; return this.stt.length > 0 || this.tweens.length > 0 || this.deferred.length > 0 || this.all.some(n => n.tree && ((n.nat === NAT.Timer && n.run) || (n.cls && ((n.cls.find('_process') && !n.noP) || (n.cls.find('_physics_process') && !n.noPP))))) || (this.wait > 0 && this.all.some(n => n.tree && n.cls) && this.pend()); }
    pend() { return !!(this.tree.sig?.process_frame?.length || this.tree.sig?.physics_frame?.length); }
    evalConst(e) { const k = new Compiler(this), c = new SClass({ name: '', mem: [] }, null, this); c.nat = NAT.RefCounted; return k.konst(e, c); }
    // Evalúa una expresión de GDScript dentro del script del alumno (para corregir los retos).
    evalIn(src) { return this.guard(() => { const k = new Compiler(this); k.classes = [this.cls]; const a = GD.parse('func _():\n\treturn ' + src).mem[0]; const f = k.fn(a, this.cls, null, {}); this.nout = 0; return this.callFn(f, this.main || null, []); }); }
    has(n) { return !!this.cls && !!this.cls.find(n); }
    stop() { this.halt = true; }
  }
  const cnt = (f, a, n) => { if (a.length < f[0] || a.length > f[1]) err(`${n}() necesita ${f[0] === f[1] ? f[0] : f[1] === 99 ? 'al menos ' + f[0] : 'entre ' + f[0] + ' y ' + f[1]} argumento${f[1] === 1 ? '' : 's'} y recibió ${a.length}.`, `Invalid call to function '${n}'. Expected ${f[0]} argument(s).`); };
  GD.Runtime = Runtime; GD.Compiler = Compiler;
  // Ejecuta sin pantalla: devuelve la salida como texto. Lo usan los retos y las pruebas.
  GD.runText = (src, o = {}) => { const lines = []; let error = null; const rt = new Runtime({ seed: 7, ...o, out: (t, k) => k !== 'warn' && lines.push(k === 'rich' ? t.replace(/\[\/?[a-z_]+(=[^\]]*)?\]/g, '') : t), error: e => { error = e; } }); rt.start(src, o.scene); let f = 0; const max = o.frames ?? 1200; while (rt.busy() && f < max) { if (o.input) o.input(rt, f); rt.frame(1 / 60); f++; } return { rt, out: lines.join('\n'), lines, error }; };
})(typeof window !== 'undefined' ? window : globalThis);
