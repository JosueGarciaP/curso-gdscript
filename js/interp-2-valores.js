// Intérprete de GDScript, parte 2: valores, operadores, textos y métodos de los tipos básicos.
// int = BigInt, float = number, String = string, null = null. Lo demás son las clases de abajo.
(function (root) {
  const GD = root.GD, { GDError } = GD;
  const G = GD.G = { rt: null };
  const err = GD.err = (m, en) => { throw new GDError(m, G.rt ? G.rt.line : 0, en, 'ejecución'); };
  const f32 = Math.fround, I = n => BigInt.asIntN(64, BigInt(Math.trunc(n))), W = b => BigInt.asIntN(64, b);

  class V2 { constructor(x, y) { this.x = f32(x); this.y = f32(y); } }
  class V2i { constructor(x, y) { this.x = Math.trunc(x) | 0; this.y = Math.trunc(y) | 0; } }
  class Color { constructor(r, g, b, a = 1) { this.r = f32(r); this.g = f32(g); this.b = f32(b); this.a = f32(a); } }
  class R2 { constructor(p, s) { this.p = p; this.s = s; } }
  class Arr { constructor(a, ty) { this.a = a || []; this.ty = ty || null; } }
  class Dict {
    constructor(ty) { this.m = new Map(); this.ty = ty || null; }
    static key(k) { return k !== null && typeof k === 'object' ? (k instanceof Inst ? k : '\u0000' + str(k)) : k; }
    get(k) { const e = this.m.get(Dict.key(k)); return e ? e[1] : undefined; }
    has(k) { return this.m.has(Dict.key(k)); }
    set(k, v, sn) { const q = Dict.key(k), e = this.m.get(q); if (this.ro) err('Este diccionario es constante: no se puede modificar.', 'Dictionary is in read-only state.'); if (e) e[1] = v; else this.m.set(q, [k, v, sn]); }
    del(k) { return this.m.delete(Dict.key(k)); }
    ents() { return [...this.m.values()]; }
  }
  class Callable { constructor(fn, self, name) { this.fn = fn; this.self = self; this.name = name; this.b = []; } }
  class Signal { constructor(o, n) { this.o = o; this.n = n; } }
  class Inst { constructor(cls, nat) { this.cls = cls; this.nat = nat; this.f = {}; this.p = {}; this.sig = null; this.id = ++Inst.n; } }
  Inst.n = 26000000000;
  class ClassRef { constructor(c, nat) { this.c = c; this.nat = nat; } }
  class Coro { constructor() { this.done = false; this.v = null; this.cb = []; } }

  // ---------- texto ----------
  const strip = s => s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '.0') : s + '.0';
  function fnum(n) {
    if (Number.isNaN(n)) return 'nan'; if (!Number.isFinite(n)) return n > 0 ? 'inf' : '-inf';
    if (n === 0) return Object.is(n, -0) ? '-0.0' : '0.0';
    let d = 14; const a = Math.abs(n); if (a > 10) d = Math.max(0, 14 - Math.floor(Math.log10(a)));
    return strip(n.toFixed(d));
  }
  function f32s(n) {
    if (!Number.isFinite(n) || Number.isNaN(n)) return fnum(n);
    let d = 6; const a = Math.abs(n); if (a > 10) d = Math.max(0, 6 - Math.floor(Math.log10(a)));
    const s = strip(n.toFixed(d)); return Object.is(n, -0) ? '-0.0' : s;
  }
  function str(v, q, dep = 0) {
    switch (typeof v) {
      case 'string': return q ? '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + '"' : v;
      case 'bigint': return v.toString(); case 'number': return fnum(v); case 'boolean': return v ? 'true' : 'false';
    }
    if (v === null || v === undefined) return '<null>';
    if (dep > 8) return '...';
    if (v instanceof V2) return '(' + f32s(v.x) + ', ' + f32s(v.y) + ')';
    if (v instanceof V2i) return '(' + v.x + ', ' + v.y + ')';
    if (v instanceof Color) return '(' + [v.r, v.g, v.b, v.a].map(f32s).join(', ') + ')';
    if (v instanceof R2) return '[P: ' + str(v.p) + ', S: ' + str(v.s) + ']';
    if (v instanceof Arr) return '[' + v.a.map(x => str(x, true, dep + 1)).join(', ') + ']';
    if (v instanceof Dict) return v.m.size ? '{ ' + v.ents().map(e => (e[2] ? '&' : '') + str(e[0], true, dep + 1) + ': ' + str(e[1], true, dep + 1)).join(', ') + ' }' : '{  }';
    if (v instanceof Callable) return v.name ? (v.self ? str(v.self) + '::' : '') + v.name : '<anonymous lambda>(lambda)';
    if (v instanceof Signal) return str(v.o) + '::[signal]' + v.n;
    if (v instanceof Inst) {
      if (v.freed) return '<Freed Object>';
      const m = v.cls && v.cls.find('_to_string'); if (m && m.k === 'func') return str(G.rt.callFn(m.fn, v, []));
      return (v.p.name ? v.p.name + ':' : '') + '<' + v.nat.name + '#' + (v.nat.isNode ? '' : '-') + v.id + '>';
    }
    if (v instanceof ClassRef) return v.c ? '<GDScript#' + (v.c.name || '') + '>' : '<GDScriptNativeClass#' + v.nat.name + '>';
    return '<' + (v.constructor && v.constructor.name) + '>';
  }
  const TN = v => {
    switch (typeof v) { case 'string': return 'String'; case 'bigint': return 'int'; case 'number': return 'float'; case 'boolean': return 'bool'; }
    if (v === null || v === undefined) return 'Nil';
    if (v instanceof V2) return 'Vector2'; if (v instanceof V2i) return 'Vector2i'; if (v instanceof Color) return 'Color'; if (v instanceof R2) return 'Rect2';
    if (v instanceof Arr) return 'Array'; if (v instanceof Dict) return 'Dictionary'; if (v instanceof Callable) return 'Callable'; if (v instanceof Signal) return 'Signal';
    if (v instanceof Inst) return v.cls && v.cls.name || v.nat.name; if (v instanceof ClassRef) return 'GDScript'; return 'Object';
  };
  const TID = { Nil: 0, bool: 1, int: 2, float: 3, String: 4, Vector2: 5, Vector2i: 6, Rect2: 7, Color: 20, Callable: 25, Signal: 26, Dictionary: 27, Array: 28 };
  const tid = v => { const t = TID[TN(v)]; return BigInt(t === undefined || v instanceof Inst || v instanceof ClassRef ? 24 : t); };

  function truthy(v) {
    if (v === true) return true; if (v === false || v === null || v === undefined) return false;
    switch (typeof v) { case 'bigint': return v !== 0n; case 'number': return v !== 0; case 'string': return v !== ''; }
    if (v instanceof Arr) return v.a.length > 0; if (v instanceof Dict) return v.m.size > 0; if (v instanceof V2 || v instanceof V2i) return v.x !== 0 || v.y !== 0;
    if (v instanceof Inst) return !v.freed; return true;
  }
  function eq(a, b, strict) {
    const ta = typeof a, tb = typeof b;
    if (a === b) return true;
    if ((ta === 'bigint' || ta === 'number') && (tb === 'bigint' || tb === 'number')) return Number(a) === Number(b);
    if (a === null || b === null || a === undefined || b === undefined) { const o = a ?? b; return o === null || o === undefined || (o instanceof Inst && !!o.freed); }
    if (ta !== 'object' || tb !== 'object') {
      if (ta === tb) return false;
      if (strict) err('No se puede comparar un ' + TN(a) + ' con un ' + TN(b) + '. Convierte uno de los dos con str(), int() o float().', `Invalid operands '${TN(a)}' and '${TN(b)}' in operator '=='.`);
      return false;
    }
    if (a instanceof V2 && b instanceof V2 || a instanceof V2i && b instanceof V2i) return a.x === b.x && a.y === b.y;
    if (a instanceof Color && b instanceof Color) return a.r === b.r && a.g === b.g && a.b === b.b && a.a === b.a;
    if (a instanceof Arr && b instanceof Arr) return a.a.length === b.a.length && a.a.every((x, i) => eq(x, b.a[i]));
    if (a instanceof Dict && b instanceof Dict) return a.m.size === b.m.size && a.ents().every(e => b.has(e[0]) && eq(e[1], b.get(e[0])));
    if (a instanceof Callable && b instanceof Callable) return a.fn === b.fn && a.self === b.self && a.b.length === b.b.length && !a.cap;
    if (a instanceof Signal && b instanceof Signal) return a.o === b.o && a.n === b.n;
    if (a instanceof ClassRef && b instanceof ClassRef) return a.c === b.c && a.nat === b.nat;
    return false;
  }
  const isN = v => typeof v === 'bigint' || typeof v === 'number';
  const bad = (op, a, b) => {
    const ta = TN(a), tb = TN(b); let tip = '';
    if (op === '+' && (ta === 'String' || tb === 'String')) tip = ' Convierte el otro valor en texto con str().';
    if (ta === 'Nil' || tb === 'Nil') tip = ' Uno de los valores es null: esa variable todavía no tiene valor, o la función no devolvió nada.';
    if (op === '%' && ta === 'float') tip = ' Para el resto de decimales usa fmod().';
    err(`No se puede usar «${op}» entre ${ta} y ${tb}.` + tip, `Invalid operands '${ta}' and '${tb}' in operator '${op}'.`);
  };
  function ipow(a, b) { if (b < 0n) return I(Math.pow(Number(a), Number(b))); let r = 1n; while (b > 0n) { if (b & 1n) r = W(r * a); a = W(a * a); b >>= 1n; } return r; }
  function bin(op, a, b) {
    const ta = typeof a, tb = typeof b;
    if (ta === 'bigint' && tb === 'bigint') switch (op) {
      case '+': return W(a + b); case '-': return W(a - b); case '*': return W(a * b);
      case '/': if (b === 0n) err('División entre cero. Comprueba el divisor antes de dividir.', "Division by zero error in operator '/'."); return a / b;
      case '%': if (b === 0n) err('Resto de una división entre cero.', "Modulo by zero error in operator '%'."); return a % b;
      case '**': return ipow(a, b);
      case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
      case '&': return a & b; case '|': return a | b; case '^': return a ^ b; case '<<': return W(a << b); case '>>': return a >> b;
    }
    if (isN(a) && isN(b)) {
      const x = Number(a), y = Number(b);
      switch (op) {
        case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': return x / y; case '**': return x ** y;
        case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y;
      }
      bad(op, a, b);
    }
    if (ta === 'string') {
      if (op === '%') return format(a, b);
      if (tb === 'string') switch (op) { case '+': return a + b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; }
      bad(op, a, b);
    }
    if (a instanceof V2 || b instanceof V2) {
      const n = isN(b) ? new V2(Number(b), Number(b)) : b, m = isN(a) ? new V2(Number(a), Number(a)) : a;
      if (m instanceof V2 && n instanceof V2) {
        const both = a instanceof V2 && b instanceof V2;
        switch (op) { case '+': if (both) return new V2(a.x + b.x, a.y + b.y); break; case '-': if (both) return new V2(a.x - b.x, a.y - b.y); break; case '*': return new V2(m.x * n.x, m.y * n.y); case '/': if (a instanceof V2) return new V2(m.x / n.x, m.y / n.y); break; case '<': if (both) return a.x < b.x || (a.x === b.x && a.y < b.y); break; case '>': if (both) return a.x > b.x || (a.x === b.x && a.y > b.y); }
      }
      if ((op === '+' || op === '-') && (isN(a) || isN(b))) err(`No se puede usar «${op}» entre un Vector2 y un número. Suma otro vector, por ejemplo Vector2(5, 0), o cambia solo .x o .y.`, `Invalid operands '${TN(a)}' and '${TN(b)}' in operator '${op}'.`);
      bad(op, a, b);
    }
    if (a instanceof V2i) {
      if (b instanceof V2i) switch (op) { case '+': return new V2i(a.x + b.x, a.y + b.y); case '-': return new V2i(a.x - b.x, a.y - b.y); case '*': return new V2i(a.x * b.x, a.y * b.y); case '/': return new V2i(a.x / b.x, a.y / b.y); }
      if (tb === 'bigint') switch (op) { case '*': return new V2i(a.x * Number(b), a.y * Number(b)); case '/': return new V2i(a.x / Number(b), a.y / Number(b)); }
      if (tb === 'number' && op === '*') return new V2(a.x * b, a.y * b);
    }
    if (a instanceof Color) {
      if (b instanceof Color) switch (op) { case '+': return new Color(a.r + b.r, a.g + b.g, a.b + b.b, a.a + b.a); case '*': return new Color(a.r * b.r, a.g * b.g, a.b * b.b, a.a * b.a); }
      if (isN(b) && op === '*') { const n = Number(b); return new Color(a.r * n, a.g * n, a.b * n, a.a * n); }
    }
    if (op === '+' && a instanceof Arr && b instanceof Arr) return new Arr(a.a.concat(b.a), a.ty && b.ty && a.ty.n === b.ty.n ? a.ty : null);
    bad(op, a, b);
  }
  function has(a, b) {
    if (typeof b === 'string') { if (typeof a !== 'string') bad('in', a, b); return b.includes(a); }
    if (b instanceof Arr) return b.a.some(x => eq(x, a)); if (b instanceof Dict) return b.has(a);
    if (b instanceof Inst) return G.rt.hasMember(b, a);
    bad('in', a, b);
  }
  function neg(a) { if (typeof a === 'bigint') return W(-a); if (typeof a === 'number') return -a; if (a instanceof V2) return new V2(-a.x, -a.y); if (a instanceof V2i) return new V2i(-a.x, -a.y); err('No se puede poner un signo menos delante de un ' + TN(a) + '.', `Invalid operand of type "${TN(a)}" for unary operator "-".`); }

  function format(f, v) {
    const vals = v instanceof Arr ? v.a.slice() : [v]; let n = 0;
    const next = () => { if (n >= vals.length) err('Al texto con % le faltan valores: hay más marcas que datos en la lista.', "String formatting error: not enough arguments for format string."); return vals[n++]; };
    const out = f.replace(/%([-+0 ]*)(\*|\d+)?(?:\.(\*|\d+))?([a-zA-Z%])|%/g, (m, fl, w, pr, c) => {
      if (c === undefined) err('Hay un % suelto en el texto. Para mostrar el signo escribe %%.', 'String formatting error: incomplete format.');
      if (c === '%') return '%';
      if (w === '*') w = Number(next()); if (pr === '*') pr = Number(next()); w = w === undefined ? 0 : Number(w);
      let s, num = false; const x = next();
      const need = () => { if (!isN(x)) err(`La marca %${c} espera un número y recibió un ${TN(x)}.`, "String formatting error: a number is required."); num = true; return Number(x); };
      switch (c) {
        case 's': s = str(x); break;
        case 'd': need(); s = str(typeof x === 'bigint' ? x : I(x)); break;
        case 'f': s = need().toFixed(pr === undefined ? 6 : Number(pr)); break;
        case 'x': case 'X': need(); s = I(Number(x)).toString(16); if (c === 'X') s = s.toUpperCase(); break;
        case 'o': need(); s = I(Number(x)).toString(8); break;
        case 'c': s = typeof x === 'string' ? x : String.fromCodePoint(Number(x)); break;
        case 'v': { const p = pr === undefined ? 6 : Number(pr); if (x instanceof V2) s = '(' + x.x.toFixed(p) + ', ' + x.y.toFixed(p) + ')'; else s = str(x); break; }
        default: err('La marca %' + c + ' no existe. Las más usadas son %s, %d y %.2f.', 'String formatting error: unsupported format character.');
      }
      if (num && fl.includes('+') && !s.startsWith('-')) s = '+' + s;
      if (s.length < w) { if (fl.includes('-')) s = s.padEnd(w); else if (fl.includes('0') && num) { const sg = /^[-+]/.test(s) ? s[0] : ''; s = sg + s.slice(sg.length).padStart(w - sg.length, '0'); } else s = s.padStart(w); }
      return s;
    });
    if (n < vals.length && v instanceof Arr) err('Al texto con % le sobran valores: hay más datos en la lista que marcas.', 'String formatting error: not all arguments converted during string formatting.');
    return out;
  }

  // ---------- métodos ----------
  // Cada método: [mínimo de argumentos, máximo, función(objeto, ...args)]
  const N = Number, S = (v, w) => typeof v === 'string' ? v : err(`${w} espera un texto y recibió un ${TN(v)}.`, `Cannot convert argument from ${TN(v)} to String.`);
  const num = (v, w = 'Esta función') => isN(v) ? N(v) : v === true ? 1 : v === false ? 0 : err(`${w} espera un número y recibió un ${TN(v)}.`, `Cannot convert argument from ${TN(v)} to float.`);
  const call = (c, a) => { if (!(c instanceof Callable)) err('Aquí se espera una función (Callable) y llegó un ' + TN(c) + '.'); return G.rt.callC(c, a); };
  const cmp = (a, b) => isN(a) && isN(b) ? (a < b ? -1 : a > b ? 1 : 0) : typeof a === 'string' && typeof b === 'string' ? (a < b ? -1 : a > b ? 1 : 0) : bin('<', a, b) ? -1 : bin('<', b, a) ? 1 : 0;
  const cap = s => s.replace(/([a-zñáéíóú\d])([A-ZÑ])/g, '$1 $2').replace(/_/g, ' ').toLowerCase().trim().split(/\s+/).map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ');
  const toI = s => { const m = /^[^0-9\-+.]*([-+]?\d+)/.exec(s.trim()) || /([-+]?\d+)/.exec(s); if (!m) return 0n; return BigInt((s.split('.')[0].match(/[-]?\d/g) ? (s.split('.')[0].includes('-') ? '-' : '') + s.split('.')[0].replace(/\D/g, '') : '0') || '0'); };
  const toF = s => { const r = parseFloat(s); return Number.isNaN(r) ? 0 : r; };
  const ix = (i, n) => { i = N(i); return i < 0 ? i + n : i; };
  const M = GD.M = {
    String: {
      length: [0, 0, s => I([...s].length)], to_upper: [0, 0, s => s.toUpperCase()], to_lower: [0, 0, s => s.toLowerCase()], capitalize: [0, 0, cap],
      to_pascal_case: [0, 0, s => cap(s).replace(/ /g, '')], to_camel_case: [0, 0, s => { const c = cap(s).replace(/ /g, ''); return c[0].toLowerCase() + c.slice(1); }], to_snake_case: [0, 0, s => s.replace(/([a-z\d])([A-Z])/g, '$1_$2').replace(/ /g, '_').toLowerCase()],
      strip_edges: [0, 2, (s, l = true, r = true) => { if (l) s = s.replace(/^\s+/, ''); if (r) s = s.replace(/\s+$/, ''); return s; }],
      split: [0, 3, (s, d = '', al = true, mx = 0n) => { let a = d === '' ? [...s] : s.split(d); if (mx > 0n && a.length > N(mx) + 1) a = [...a.slice(0, N(mx)), a.slice(N(mx)).join(d)]; if (!al) a = a.filter(x => x); return new Arr(a, { n: 'String' }); }],
      join: [1, 1, (s, a) => a.a.map(x => typeof x === 'string' ? x : err('join() solo une textos. Convierte los elementos con str().', 'Cannot convert argument 1 from Array to PackedStringArray.')).join(s)],
      find: [1, 2, (s, x, f = 0n) => I(s.indexOf(x, N(f)))], rfind: [1, 1, (s, x) => I(s.lastIndexOf(x))], contains: [1, 1, (s, x) => s.includes(S(x, 'contains()'))], begins_with: [1, 1, (s, x) => s.startsWith(S(x, 'begins_with()'))], ends_with: [1, 1, (s, x) => s.endsWith(S(x, 'ends_with()'))],
      replace: [2, 2, (s, a, b) => s.split(S(a, 'replace()')).join(S(b, 'replace()'))], repeat: [1, 1, (s, n) => s.repeat(Math.max(0, N(n)))], reverse: [0, 0, s => [...s].reverse().join('')],
      substr: [1, 2, (s, a, n = -1n) => n < 0n ? s.slice(N(a)) : s.substr(N(a), N(n))], left: [1, 1, (s, n) => n < 0n ? s.slice(0, N(n)) : s.slice(0, N(n))], right: [1, 1, (s, n) => n <= 0n ? (n === 0n ? '' : s.slice(-N(n))) : s.slice(-N(n))],
      count: [1, 1, (s, x) => I(x ? s.split(x).length - 1 : 0)], is_empty: [0, 0, s => s === ''], pad_zeros: [1, 1, (s, n) => { const g = s[0] === '-' ? '-' : ''; const [a, b] = s.slice(g.length).split('.'); return g + a.padStart(N(n), '0') + (b !== undefined ? '.' + b : ''); }], pad_decimals: [1, 1, (s, n) => { const [a, b = ''] = s.split('.'); return N(n) ? a + '.' + b.slice(0, N(n)).padEnd(N(n), '0') : a; }],
      lpad: [1, 2, (s, n, c = ' ') => s.padStart(N(n), c)], rpad: [1, 2, (s, n, c = ' ') => s.padEnd(N(n), c)], insert: [2, 2, (s, i, x) => s.slice(0, N(i)) + x + s.slice(N(i))],
      to_int: [0, 0, toI], to_float: [0, 0, toF], is_valid_int: [0, 0, s => /^[+-]?\d+$/.test(s)], is_valid_float: [0, 0, s => /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)], unicode_at: [1, 1, (s, i) => I(s.charCodeAt(N(i)))],
      format: [1, 2, (s, v) => { const r = (k, x) => { s = s.split('{' + str(k) + '}').join(str(x)); }; if (v instanceof Dict) v.ents().forEach(e => r(e[0], e[1])); else if (v instanceof Arr) v.a.forEach((x, i) => r(I(i), x)); return s; }],
      trim_prefix: [1, 1, (s, x) => s.startsWith(x) ? s.slice(x.length) : s], trim_suffix: [1, 1, (s, x) => s.endsWith(x) ? s.slice(0, -x.length) : s], get_slice: [2, 2, (s, d, i) => s.split(d)[N(i)] ?? ''], to_utf8_buffer: [0, 0, s => new Arr([...new TextEncoder().encode(s)].map(BigInt))], get_file: [0, 0, s => s.split('/').pop()], get_extension: [0, 0, s => s.split('.').pop()], similarity: [1, 1, (a, b) => a === b ? 1 : 0], nocasecmp_to: [1, 1, (a, b) => I(cmp(a.toLowerCase(), b.toLowerCase()))], casecmp_to: [1, 1, (a, b) => I(cmp(a, b))], hash: [0, 0, s => { let h = 5381n; for (const c of s) h = (h * 33n + BigInt(c.codePointAt(0))) & 0xffffffffn; return h; }],
    },
    Array: {
      size: [0, 0, a => I(a.a.length)], is_empty: [0, 0, a => !a.a.length], append: [1, 1, (a, x) => { rw(a).push(ety(a, x)); return null; }], push_back: [1, 1, (a, x) => { rw(a).push(ety(a, x)); return null; }], push_front: [1, 1, (a, x) => { rw(a).unshift(ety(a, x)); return null; }],
      append_array: [1, 1, (a, b) => { rw(a).push(...b.a.map(x => ety(a, x))); return null; }], pop_back: [0, 0, a => rw(a).pop() ?? null], pop_front: [0, 0, a => rw(a).shift() ?? null], pop_at: [1, 1, (a, i) => rw(a).splice(ix(i, a.a.length), 1)[0] ?? null],
      insert: [2, 2, (a, i, x) => { rw(a).splice(ix(i, a.a.length), 0, ety(a, x)); return 0n; }], remove_at: [1, 1, (a, i) => { const k = ix(i, a.a.length); if (k < 0 || k >= a.a.length) err(`No existe la posición ${i}: la lista tiene ${a.a.length} elementos.`, `Index p_pos = ${i} is out of bounds (size() = ${a.a.length}).`); rw(a).splice(k, 1); return null; }],
      erase: [1, 1, (a, x) => { const i = a.a.findIndex(y => eq(y, x)); if (i >= 0) rw(a).splice(i, 1); return null; }], clear: [0, 0, a => { rw(a).length = 0; return null; }], resize: [1, 1, (a, n) => { const l = rw(a), d = a.ty ? GD.defv(a.ty) : null; while (l.length < N(n)) l.push(d); l.length = N(n); return 0n; }], fill: [1, 1, (a, x) => { rw(a).fill(x); return null; }],
      has: [1, 1, (a, x) => a.a.some(y => eq(y, x))], find: [1, 2, (a, x, f = 0n) => I(a.a.findIndex((y, i) => i >= N(f) && eq(y, x)))], rfind: [1, 1, (a, x) => I(a.a.findLastIndex(y => eq(y, x)))], count: [1, 1, (a, x) => I(a.a.filter(y => eq(y, x)).length)], find_custom: [1, 2, (a, f) => I(a.a.findIndex(x => truthy(call(f, [x]))))],
      front: [0, 0, a => a.a.length ? a.a[0] : err('La lista está vacía: no tiene primer elemento.', "Can't take value from empty array.")], back: [0, 0, a => a.a.length ? a.a[a.a.length - 1] : err('La lista está vacía: no tiene último elemento.', "Can't take value from empty array.")], get: [1, 1, (a, i) => GD.idx(a, i)], set: [2, 2, (a, i, v) => { GD.setIdx(a, i, v); return null; }],
      sort: [0, 0, a => { rw(a).sort(cmp); return null; }], sort_custom: [1, 1, (a, f) => { rw(a).sort((x, y) => truthy(call(f, [x, y])) ? -1 : truthy(call(f, [y, x])) ? 1 : 0); return null; }], reverse: [0, 0, a => { rw(a).reverse(); return null; }],
      shuffle: [0, 0, a => { const l = rw(a); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(G.rt.rand() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return null; }], pick_random: [0, 0, a => a.a.length ? a.a[Math.floor(G.rt.rand() * a.a.length)] : null],
      max: [0, 0, a => a.a.length ? a.a.reduce((x, y) => cmp(y, x) > 0 ? y : x) : null], min: [0, 0, a => a.a.length ? a.a.reduce((x, y) => cmp(y, x) < 0 ? y : x) : null],
      slice: [1, 4, (a, b, e, s = 1n) => { const n = a.a.length, st = N(s); let x = ix(b, n), y = e === undefined ? n : ix(e, n); const o = []; if (st > 0) { x = Math.max(0, x); y = Math.min(n, y); for (let i = x; i < y; i += st) o.push(a.a[i]); } else for (let i = Math.min(x, n - 1); i > y; i += st) o.push(a.a[i]); return new Arr(o, a.ty); }],
      duplicate: [0, 1, (a, d = false) => new Arr(d ? a.a.map(deep) : a.a.slice(), a.ty)], duplicate_deep: [0, 1, a => deep(a)],
      map: [1, 1, (a, f) => new Arr(a.a.map(x => call(f, [x])))], filter: [1, 1, (a, f) => new Arr(a.a.filter(x => truthy(call(f, [x]))), a.ty)], reduce: [1, 2, (a, f, i) => { const l = a.a.slice(); let r = i === undefined || i === null ? l.shift() ?? null : i; for (const x of l) r = call(f, [r, x]); return r; }],
      any: [1, 1, (a, f) => a.a.some(x => truthy(call(f, [x])))], all: [1, 1, (a, f) => a.a.every(x => truthy(call(f, [x])))], make_read_only: [0, 0, a => { a.ro = true; return null; }], is_read_only: [0, 0, a => !!a.ro], is_typed: [0, 0, a => !!a.ty], hash: [0, 0, a => M.String.hash[2](str(a))], bsearch: [1, 1, (a, x) => { let i = 0; while (i < a.a.length && cmp(a.a[i], x) < 0) i++; return I(i); }],
    },
    Dictionary: {
      size: [0, 0, d => I(d.m.size)], is_empty: [0, 0, d => !d.m.size], keys: [0, 0, d => new Arr(d.ents().map(e => e[0]))], values: [0, 0, d => new Arr(d.ents().map(e => e[1]))], has: [1, 1, (d, k) => d.has(k)], has_all: [1, 1, (d, a) => a.a.every(k => d.has(k))],
      get: [1, 2, (d, k, x = null) => d.has(k) ? d.get(k) : x], get_or_add: [1, 2, (d, k, x = null) => { if (!d.has(k)) d.set(k, x); return d.get(k); }], set: [2, 2, (d, k, v) => { GD.setIdx(d, k, v); return true; }], erase: [1, 1, (d, k) => { if (d.ro) d.set(k); return d.del(k); }], clear: [0, 0, d => { d.m.clear(); return null; }],
      find_key: [1, 1, (d, v) => { const e = d.ents().find(e => eq(e[1], v)); return e ? e[0] : null; }], duplicate: [0, 1, (d, x = false) => { const r = new Dict(d.ty); d.ents().forEach(e => r.set(e[0], x ? deep(e[1]) : e[1], e[2])); return r; }], duplicate_deep: [0, 1, d => deep(d)],
      merge: [1, 2, (d, o, w = false) => { o.ents().forEach(e => { if (w || !d.has(e[0])) d.set(e[0], e[1], e[2]); }); return null; }], merged: [1, 2, (d, o, w = false) => { const r = M.Dictionary.duplicate[2](d); M.Dictionary.merge[2](r, o, w); return r; }], sort: [0, 0, d => { const e = d.ents().sort((a, b) => cmp(a[0], b[0])); d.m.clear(); e.forEach(x => d.set(x[0], x[1], x[2])); return null; }], make_read_only: [0, 0, d => { d.ro = true; return null; }], is_read_only: [0, 0, d => !!d.ro], hash: [0, 0, d => M.String.hash[2](str(d))],
    },
    Vector2: {
      length: [0, 0, v => f32(Math.hypot(v.x, v.y))], length_squared: [0, 0, v => f32(v.x * v.x + v.y * v.y)], normalized: [0, 0, v => { const l = Math.hypot(v.x, v.y); return l ? new V2(v.x / l, v.y / l) : new V2(0, 0); }], is_normalized: [0, 0, v => Math.abs(v.x * v.x + v.y * v.y - 1) < 0.001],
      distance_to: [1, 1, (a, b) => f32(Math.hypot(a.x - b.x, a.y - b.y))], distance_squared_to: [1, 1, (a, b) => f32((a.x - b.x) ** 2 + (a.y - b.y) ** 2)], direction_to: [1, 1, (a, b) => M.Vector2.normalized[2](new V2(b.x - a.x, b.y - a.y))], angle: [0, 0, v => f32(Math.atan2(v.y, v.x))], angle_to: [1, 1, (a, b) => f32(Math.atan2(a.x * b.y - a.y * b.x, a.x * b.x + a.y * b.y))], angle_to_point: [1, 1, (a, b) => f32(Math.atan2(b.y - a.y, b.x - a.x))],
      dot: [1, 1, (a, b) => f32(a.x * b.x + a.y * b.y)], cross: [1, 1, (a, b) => f32(a.x * b.y - a.y * b.x)], rotated: [1, 1, (v, r) => { const q = f32(N(r)), c = f32(Math.cos(q)), s = f32(Math.sin(q)); return new V2(v.x * c - v.y * s, v.x * s + v.y * c); }], lerp: [2, 2, (a, b, t) => new V2(a.x + (b.x - a.x) * N(t), a.y + (b.y - a.y) * N(t))],
      move_toward: [2, 2, (a, b, d) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); d = N(d); return l <= d || l < 1e-5 ? b : new V2(a.x + dx / l * d, a.y + dy / l * d); }], limit_length: [0, 1, (v, m = 1) => { const l = Math.hypot(v.x, v.y); m = N(m); return l > 0 && m < l ? new V2(v.x / l * m, v.y / l * m) : v; }],
      abs: [0, 0, v => new V2(Math.abs(v.x), Math.abs(v.y))], floor: [0, 0, v => new V2(Math.floor(v.x), Math.floor(v.y))], round: [0, 0, v => new V2(Math.round(v.x), Math.round(v.y))], sign: [0, 0, v => new V2(Math.sign(v.x), Math.sign(v.y))], clamp: [2, 2, (v, a, b) => new V2(Math.min(b.x, Math.max(a.x, v.x)), Math.min(b.y, Math.max(a.y, v.y)))], bounce: [1, 1, (v, n) => { const d = 2 * (v.x * n.x + v.y * n.y); return new V2(v.x - d * n.x, v.y - d * n.y); }], slide: [1, 1, (v, n) => { const d = v.x * n.x + v.y * n.y; return new V2(v.x - d * n.x, v.y - d * n.y); }], snapped: [1, 1, (v, s) => new V2(s.x ? Math.floor(v.x / s.x + .5) * s.x : v.x, s.y ? Math.floor(v.y / s.y + .5) * s.y : v.y)], orthogonal: [0, 0, v => new V2(v.y, -v.x)], is_equal_approx: [1, 1, (a, b) => Math.abs(a.x - b.x) < 1e-4 && Math.abs(a.y - b.y) < 1e-4], is_zero_approx: [0, 0, a => Math.abs(a.x) < 1e-5 && Math.abs(a.y) < 1e-5], aspect: [0, 0, v => v.x / v.y],
    },
    Vector2i: { length: [0, 0, v => Math.hypot(v.x, v.y)], abs: [0, 0, v => new V2i(Math.abs(v.x), Math.abs(v.y))], distance_to: [1, 1, (a, b) => Math.hypot(a.x - b.x, a.y - b.y)], sign: [0, 0, v => new V2i(Math.sign(v.x), Math.sign(v.y))] },
    Color: { lerp: [2, 2, (a, b, t) => { t = N(t); return new Color(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t, a.a + (b.a - a.a) * t); }], lightened: [1, 1, (c, t) => { t = N(t); return new Color(c.r + (1 - c.r) * t, c.g + (1 - c.g) * t, c.b + (1 - c.b) * t, c.a); }], darkened: [1, 1, (c, t) => { t = 1 - N(t); return new Color(c.r * t, c.g * t, c.b * t, c.a); }], inverted: [0, 0, c => new Color(1 - c.r, 1 - c.g, 1 - c.b, c.a)], to_html: [0, 1, (c, al = true) => [c.r, c.g, c.b, ...(al ? [c.a] : [])].map(x => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('')] },
    Rect2: { has_point: [1, 1, (r, p) => p.x >= r.p.x && p.y >= r.p.y && p.x < r.p.x + r.s.x && p.y < r.p.y + r.s.y], intersects: [1, 2, (a, b) => a.p.x < b.p.x + b.s.x && b.p.x < a.p.x + a.s.x && a.p.y < b.p.y + b.s.y && b.p.y < a.p.y + a.s.y], get_center: [0, 0, r => new V2(r.p.x + r.s.x / 2, r.p.y + r.s.y / 2)], get_area: [0, 0, r => r.s.x * r.s.y] },
    Callable: {
      call: [0, 99, (c, ...a) => call(c, a)], callv: [1, 1, (c, a) => call(c, a.a)], bind: [0, 99, (c, ...a) => { const n = Object.assign(new Callable(c.fn, c.self, c.name), { cap: c.cap, nat: c.nat }); n.b = a.concat(c.b); return n; }], unbind: [1, 1, (c, n) => Object.assign(new Callable(c.fn, c.self, c.name), { cap: c.cap, nat: c.nat, b: c.b, un: N(n) })], call_deferred: [0, 99, (c, ...a) => { G.rt.deferred.push(() => call(c, a)); return null; }],
      is_valid: [0, 0, c => !!(c.fn || c.nat) && !(c.self && c.self.freed)], is_null: [0, 0, c => !c.fn && !c.nat], get_method: [0, 0, c => c.name || '<anonymous lambda>'], get_object: [0, 0, c => c.self || null], get_argument_count: [0, 0, c => I(c.fn ? c.fn.params.length : 0)],
    },
    Signal: {
      connect: [1, 2, (s, c, f = 0n) => G.rt.connect(s.o, s.n, c, N(f))], emit: [0, 99, (s, ...a) => { G.rt.emit(s.o, s.n, a); return null; }], disconnect: [1, 1, (s, c) => { const l = s.o.sig?.[s.n] || []; const i = l.findIndex(x => eq(x.c, c)); if (i < 0) err('Esa función no estaba conectada a la señal.', 'Attempt to disconnect a nonexistent connection.'); l.splice(i, 1); return null; }], is_connected: [1, 1, (s, c) => (s.o.sig?.[s.n] || []).some(x => eq(x.c, c))], get_name: [0, 0, s => s.n], has_connections: [0, 0, s => (s.o.sig?.[s.n] || []).length > 0], get_connections: [0, 0, s => new Arr((s.o.sig?.[s.n] || []).map(x => x.c))],
    },
  };
  const rw = a => { if (a.ro) err('Esta lista es constante: no se puede modificar.', 'Array is in read-only state.'); return a.a; };
  const ety = (a, x) => { if (!a.ty) return x; try { return GD.conv(a.ty, x, 'guardar en la lista'); } catch (e) { e.en = `Attempted to push_back a variable of type '${TN(x)}' into a TypedArray of type '${a.ty.n}'.`; throw e; } };
  const deep = v => v instanceof Arr ? new Arr(v.a.map(deep), v.ty) : v instanceof Dict ? M.Dictionary.duplicate[2](v, true) : v;

  // ---------- funciones globales ----------
  const mm = f => (...a) => a.reduce((x, y) => { if (!isN(y)) num(y, 'min()/max()'); return f(x, y) ? y : x; });
  const same = (f, v) => typeof v === 'bigint' ? v : v instanceof V2 ? new V2(f(v.x), f(v.y)) : f(num(v));
  const rnd = x => Math.sign(x) * Math.floor(Math.abs(x) + .5);
  const snap = (v, s) => s ? Math.floor(v / s + .5) * s : v;
  const out = (k, sep) => (...a) => { G.rt.out(a.map(x => str(x)).join(sep), k); return null; };
  const wrap = (v, a, b) => { const r = b - a; return r ? v - r * Math.floor((v - a) / r) : a; };
  const deepLerp = (a, b, t) => a instanceof V2 ? M.Vector2.lerp[2](a, b, t) : a instanceof Color ? M.Color.lerp[2](a, b, t) : num(a, 'lerp()') + (num(b, 'lerp()') - num(a)) * num(t, 'lerp()');
  const F = GD.F = {
    print: [0, 99, out('', '')], prints: [0, 99, out('', ' ')], printt: [0, 99, out('', '\t')], printraw: [0, 99, out('', '')], print_rich: [0, 99, (...a) => { G.rt.out(a.map(x => str(x)).join(''), 'rich'); return null; }], printerr: [0, 99, out('err', '')], push_error: [0, 99, (...a) => { G.rt.out('ERROR: ' + a.map(x => str(x)).join(''), 'err'); return null; }], push_warning: [0, 99, (...a) => { G.rt.out('WARNING: ' + a.map(x => str(x)).join(''), 'warn'); return null; }],
    str: [1, 99, (...a) => a.map(x => str(x)).join('')], len: [1, 1, v => typeof v === 'string' ? I([...v].length) : v instanceof Arr ? I(v.a.length) : v instanceof Dict ? I(v.m.size) : err('len() mide textos, listas o diccionarios, y recibió un ' + TN(v) + '.', `Value of type '${TN(v)}' can't provide a length.`)],
    range: [1, 3, (a, b, c = 1n) => { let x = b === undefined ? 0 : num(a, 'range()'), y = num(b === undefined ? a : b, 'range()'), s = num(c, 'range()'); if (!s) err('El paso de range() no puede ser 0.', 'Step argument is zero!'); const o = []; if (Math.abs((y - x) / s) > 5e6) err('Ese range() es demasiado grande para esta página.'); for (let i = x; s > 0 ? i < y : i > y; i += s) o.push(I(i)); return new Arr(o); }],
    typeof: [1, 1, tid], type_string: [1, 1, n => Object.keys(TID).find(k => TID[k] === N(n)) || 'Object'], int: [1, 1, v => typeof v === 'string' ? toI(v) : isN(v) ? I(N(v)) : typeof v === 'boolean' ? I(v ? 1 : 0) : err('No se puede convertir un ' + TN(v) + ' en int.', `No constructor of "int" matches the signature "int(${TN(v)})".`)], float: [1, 1, v => typeof v === 'string' ? toF(v) : isN(v) ? N(v) : typeof v === 'boolean' ? (v ? 1 : 0) : err('No se puede convertir un ' + TN(v) + ' en float.', `No constructor of "float" matches the signature "float(${TN(v)})".`)], bool: [1, 1, truthy], String: [0, 1, (v = '') => str(v)], StringName: [0, 1, (v = '') => str(v)], NodePath: [0, 1, (v = '') => v],
    Array: [0, 4, a => a ? new Arr(a.a.slice()) : new Arr()], Dictionary: [0, 1, d => d || new Dict()], PackedStringArray: [0, 1, a => new Arr(a ? a.a.slice() : [], { n: 'String' })], PackedInt32Array: [0, 1, a => new Arr(a ? a.a.map(x => I(num(x))) : [], { n: 'int' })], PackedInt64Array: [0, 1, a => new Arr(a ? a.a.map(x => I(num(x))) : [], { n: 'int' })], PackedFloat32Array: [0, 1, a => new Arr(a ? a.a.map(x => f32(num(x))) : [], { n: 'float' })], PackedVector2Array: [0, 1, a => new Arr(a ? a.a.slice() : [], { n: 'Vector2' })],
    Vector2: [0, 2, (x = 0, y) => x instanceof V2 || x instanceof V2i ? new V2(x.x, x.y) : new V2(num(x, 'Vector2()'), num(y ?? 0, 'Vector2()'))], Vector2i: [0, 2, (x = 0, y) => x instanceof V2 || x instanceof V2i ? new V2i(x.x, x.y) : new V2i(num(x, 'Vector2i()'), num(y ?? 0, 'Vector2i()'))], Rect2: [0, 4, (a, b, c, d) => a === undefined ? new R2(new V2(0, 0), new V2(0, 0)) : a instanceof V2 ? new R2(a, b) : new R2(new V2(num(a), num(b)), new V2(num(c), num(d)))],
    Color: [0, 4, (r = 0, g = 0n, b = 0n, a = 1) => { if (r instanceof Color) return new Color(r.r, r.g, r.b, N(g)); if (typeof r === 'string') { const n = GD.C.Color[r.toUpperCase()]; if (n) return n; const h = r.replace('#', ''); const q = h.length < 6 ? [...h].map(c => c + c).join('') : h; const p = i => parseInt(q.substr(i, 2), 16) / 255; return new Color(p(0), p(2), p(4), q.length > 6 ? p(6) : 1); } return new Color(num(r), num(g), num(b), num(a)); }], Callable: [0, 2, (o, n) => { const c = o ? GD.member(o, n) : new Callable(null, null, ''); return c; }], Signal: [0, 2, (o, n) => new Signal(o, n)],
    abs: [1, 1, v => typeof v === 'bigint' ? (v < 0n ? -v : v) : v instanceof V2 ? M.Vector2.abs[2](v) : Math.abs(num(v, 'abs()'))], absi: [1, 1, v => { v = I(num(v)); return v < 0n ? -v : v; }], absf: [1, 1, v => Math.abs(num(v))], sign: [1, 1, v => typeof v === 'bigint' ? I(Math.sign(N(v))) : v instanceof V2 ? M.Vector2.sign[2](v) : Math.sign(num(v, 'sign()'))], signi: [1, 1, v => I(Math.sign(num(v)))], signf: [1, 1, v => Math.sign(num(v))],
    min: [2, 99, mm((x, y) => y < x)], max: [2, 99, mm((x, y) => y > x)], mini: [2, 2, (a, b) => I(Math.min(num(a), num(b)))], maxi: [2, 2, (a, b) => I(Math.max(num(a), num(b)))], minf: [2, 2, (a, b) => Math.min(num(a), num(b))], maxf: [2, 2, (a, b) => Math.max(num(a), num(b))], clamp: [3, 3, (v, a, b) => v instanceof V2 ? M.Vector2.clamp[2](v, a, b) : (num(v, 'clamp()'), v < a ? a : v > b ? b : v)], clampi: [3, 3, (v, a, b) => I(Math.min(num(b), Math.max(num(a), num(v))))], clampf: [3, 3, (v, a, b) => Math.min(num(b), Math.max(num(a), num(v)))],
    floor: [1, 1, v => same(Math.floor, v)], ceil: [1, 1, v => same(Math.ceil, v)], round: [1, 1, v => same(rnd, v)], floori: [1, 1, v => I(Math.floor(num(v)))], ceili: [1, 1, v => I(Math.ceil(num(v)))], roundi: [1, 1, v => I(rnd(num(v)))], floorf: [1, 1, v => Math.floor(num(v))], ceilf: [1, 1, v => Math.ceil(num(v))], roundf: [1, 1, v => rnd(num(v))],
    sqrt: [1, 1, v => Math.sqrt(num(v, 'sqrt()'))], pow: [2, 2, (a, b) => Math.pow(num(a, 'pow()'), num(b, 'pow()'))], exp: [1, 1, v => Math.exp(num(v))], log: [1, 1, v => Math.log(num(v))], sin: [1, 1, v => Math.sin(num(v, 'sin()'))], cos: [1, 1, v => Math.cos(num(v, 'cos()'))], tan: [1, 1, v => Math.tan(num(v))], asin: [1, 1, v => Math.asin(num(v))], acos: [1, 1, v => Math.acos(num(v))], atan: [1, 1, v => Math.atan(num(v))], atan2: [2, 2, (a, b) => Math.atan2(num(a), num(b))],
    lerp: [3, 3, deepLerp], lerpf: [3, 3, deepLerp], lerp_angle: [3, 3, (a, b, t) => { a = num(a); const d = (num(b) - a) % (2 * Math.PI); return a + ((2 * d) % (2 * Math.PI) - d) * num(t); }], move_toward: [3, 3, (a, b, d) => { a = num(a, 'move_toward()'); b = num(b, 'move_toward()'); d = num(d, 'move_toward()'); return Math.abs(b - a) <= d ? b : a + Math.sign(b - a) * d; }], inverse_lerp: [3, 3, (a, b, v) => (num(v) - num(a)) / (num(b) - num(a))], remap: [5, 5, (v, a, b, c, d) => num(c) + (num(v) - num(a)) / (num(b) - num(a)) * (num(d) - num(c))], smoothstep: [3, 3, (a, b, x) => { const t = Math.min(1, Math.max(0, (num(x) - num(a)) / (num(b) - num(a)))); return t * t * (3 - 2 * t); }], ease: [2, 2, (x, c) => { x = Math.min(1, Math.max(0, num(x))); c = num(c); return c > 0 ? (c < 1 ? 1 - Math.pow(1 - x, 1 / c) : Math.pow(x, c)) : c < 0 ? (x < .5 ? Math.pow(x * 2, -c) * .5 : (1 - Math.pow(1 - (x - .5) * 2, -c)) * .5 + .5) : 0; }], pingpong: [2, 2, (v, l) => { v = num(v); l = num(l); return l ? Math.abs((((v - l) / (l * 2)) - Math.floor((v - l) / (l * 2))) * l * 2 - l) : 0; }],
    deg_to_rad: [1, 1, v => num(v) * Math.PI / 180], rad_to_deg: [1, 1, v => num(v) * 180 / Math.PI], fmod: [2, 2, (a, b) => num(a) % num(b)], fposmod: [2, 2, (a, b) => { b = num(b); const r = num(a) % b; return r && (r < 0) !== (b < 0) ? r + b : r; }], posmod: [2, 2, (a, b) => { const r = I(num(a)) % I(num(b)); return r < 0n ? r + I(num(b)) : r; }], wrapi: [3, 3, (v, a, b) => I(wrap(num(v), num(a), num(b)))], wrapf: [3, 3, (v, a, b) => wrap(num(v), num(a), num(b))], wrap: [3, 3, (v, a, b) => typeof v === 'bigint' ? I(wrap(N(v), num(a), num(b))) : wrap(num(v), num(a), num(b))],
    snapped: [2, 2, (v, s) => v instanceof V2 ? M.Vector2.snapped[2](v, s) : typeof v === 'bigint' && typeof s === 'bigint' ? I(snap(N(v), N(s))) : snap(num(v), num(s))], snappedf: [2, 2, (v, s) => snap(num(v), num(s))], snappedi: [2, 2, (v, s) => I(snap(num(v), num(s)))], step_decimals: [1, 1, v => I((String(num(v)).split('.')[1] || '').length)], is_equal_approx: [2, 2, (a, b) => a instanceof V2 ? M.Vector2.is_equal_approx[2](a, b) : (a = num(a), b = num(b), a === b || Math.abs(a - b) < Math.max(1e-5 * Math.abs(a), 1e-5))], is_zero_approx: [1, 1, a => Math.abs(num(a)) < 1e-5], is_nan: [1, 1, a => Number.isNaN(num(a))], is_inf: [1, 1, a => Math.abs(num(a)) === Infinity], is_finite: [1, 1, a => Number.isFinite(num(a))], nearest_po2: [1, 1, a => I(2 ** Math.ceil(Math.log2(num(a))))],
    randi: [0, 0, () => I(Math.floor(G.rt.rand() * 4294967296))], randf: [0, 0, () => G.rt.rand()], randi_range: [2, 2, (a, b) => { a = num(a, 'randi_range()'); b = num(b, 'randi_range()'); return I(a + Math.floor(G.rt.rand() * (b - a + 1))); }], randf_range: [2, 2, (a, b) => num(a) + G.rt.rand() * (num(b) - num(a))], randomize: [0, 0, () => { G.rt.seed = (Math.random() * 4294967296) >>> 0; return null; }], seed: [1, 1, n => { G.rt.seed = N(BigInt.asUintN(32, I(num(n)))); return null; }],
    is_instance_valid: [1, 1, v => v instanceof Inst && !v.freed], is_same: [2, 2, (a, b) => a === b || (typeof a !== 'object' && eq(a, b))], assert: [1, 2, (c, m = '') => { if (!truthy(c)) err('Falló un assert' + (m ? ': ' + m : '. La condición es falsa.'), 'Assertion failed' + (m ? ': ' + m : '.')); return null; }], hash: [1, 1, v => M.String.hash[2](str(v))], var_to_str: [1, 1, v => v instanceof V2 ? 'Vector2' + str(v).replace(/\.0(?=[,)])/g, '') : str(v, true)], str_to_var: [1, 1, s => { try { return G.rt.evalConst(GD.parseExpr(s)); } catch (e) { return null; } }],
    load: [1, 1, p => G.rt.load(p)], preload: [1, 1, p => G.rt.load(p)], weakref: [1, 1, v => v], get_stack: [0, 0, () => new Arr()], print_stack: [0, 0, () => null], instance_from_id: [1, 1, () => null],
  };
  const v = (x, y) => new V2(x, y), c = (h) => { const p = i => parseInt(h.substr(i, 2), 16) / 255; return new Color(p(0), p(2), p(4), h.length > 6 ? p(6) : 1); };
  GD.C = {
    _: { PI: Math.PI, TAU: Math.PI * 2, INF: Infinity, NAN: NaN, TYPE_NIL: 0n, TYPE_BOOL: 1n, TYPE_INT: 2n, TYPE_FLOAT: 3n, TYPE_STRING: 4n, TYPE_VECTOR2: 5n, TYPE_VECTOR2I: 6n, TYPE_COLOR: 20n, TYPE_OBJECT: 24n, TYPE_CALLABLE: 25n, TYPE_DICTIONARY: 27n, TYPE_ARRAY: 28n, OK: 0n, FAILED: 1n, ERR_FILE_NOT_FOUND: 7n, ERR_PARSE_ERROR: 43n, CONNECT_DEFERRED: 1n, CONNECT_ONE_SHOT: 4n, KEY_SPACE: 32n, KEY_ESCAPE: 4194305n, KEY_ENTER: 4194309n },
    Vector2: { ZERO: v(0, 0), ONE: v(1, 1), UP: v(0, -1), DOWN: v(0, 1), LEFT: v(-1, 0), RIGHT: v(1, 0), INF: v(Infinity, Infinity) },
    Vector2i: { ZERO: new V2i(0, 0), ONE: new V2i(1, 1), UP: new V2i(0, -1), DOWN: new V2i(0, 1), LEFT: new V2i(-1, 0), RIGHT: new V2i(1, 0) },
    Color: { RED: c('ff0000'), GREEN: c('00ff00'), BLUE: c('0000ff'), WHITE: c('ffffff'), BLACK: c('000000'), YELLOW: c('ffff00'), ORANGE: c('ffa500'), PURPLE: c('a020f0'), PINK: c('ffc0cb'), CYAN: c('00ffff'), MAGENTA: c('ff00ff'), GRAY: c('bebebe'), GOLD: c('ffd700'), TRANSPARENT: c('ffffff00'), TOMATO: c('ff6347'), CORAL: c('ff7f50'), SKY_BLUE: c('87ceeb'), LIME_GREEN: c('32cd32'), CRIMSON: c('dc143c'), TEAL: c('008080'), NAVY_BLUE: c('000080'), BROWN: c('a52a2a'), VIOLET: c('ee82ee'), DARK_GREEN: c('006400'), LIGHT_BLUE: c('add8e6'), DARK_RED: c('8b0000'), SILVER: c('c0c0c0') },
    int: {}, float: {}, String: {}, Array: {}, Dictionary: {},
  };

  // ---------- índices ----------
  GD.idx = (a, i) => {
    if (a instanceof Arr) {
      if (!isN(i)) err('La posición de una lista es un número entero, y llegó un ' + TN(i) + '.', `Invalid access to property or key '${str(i)}' on a base object of type 'Array'.`);
      const k = ix(typeof i === 'number' ? Math.trunc(i) : i, a.a.length);
      if (k < 0 || k >= a.a.length) err(`No existe la posición ${str(i)}: la lista tiene ${a.a.length} elemento${a.a.length === 1 ? '' : 's'}` + (a.a.length ? ` (posiciones 0 a ${a.a.length - 1}).` : '.'), `Out of bounds get index '${str(i)}' (on base: 'Array').`);
      return a.a[k];
    }
    if (a instanceof Dict) { if (!a.has(i)) err(`El diccionario no tiene la clave ${str(i, true)}. Usa .get() con un valor por defecto, o comprueba con .has().`, `Invalid access to property or key '${str(i)}' on a base object of type 'Dictionary'.`); return a.get(i); }
    if (typeof a === 'string') { const l = [...a], k = ix(i, l.length); if (k < 0 || k >= l.length) err(`El texto no tiene la posición ${str(i)}: mide ${l.length}.`, `Out of bounds get index '${str(i)}' (on base: 'String').`); return l[k]; }
    if (a instanceof Inst || a instanceof ClassRef) return GD.member(a, str(i));
    if (a instanceof V2 || a instanceof V2i || a instanceof Color) return GD.member(a, typeof i === 'string' ? i : (a instanceof Color ? 'rgba' : 'xy')[N(i)]);
    err('No se puede usar [ ] sobre un ' + TN(a) + '.' + (a === null ? ' El valor es null.' : ''), `Invalid access to property or key '${str(i)}' on a base object of type '${TN(a)}'.`);
  };
  GD.setIdx = (a, i, v) => {
    if (a instanceof Arr) { rw(a); if (!isN(i)) return GD.idx(a, i); const k = ix(i, a.a.length); if (k < 0 || k >= a.a.length) err(`No existe la posición ${str(i)}: la lista tiene ${a.a.length} elementos. Para añadir uno nuevo usa .append().`, `Out of bounds set index '${str(i)}' (on base: 'Array').`); a.a[k] = ety(a, v); return; }
    if (a instanceof Dict) { if (a.ty) { i = GD.conv(a.ty[0], i, 'usar como clave'); v = GD.conv(a.ty[1], v, 'guardar en el diccionario'); } a.set(i, v); return; }
    if (a instanceof Inst) return GD.setMember(a, str(i), v);
    err('No se puede asignar con [ ] sobre un ' + TN(a) + '.', `Invalid assignment of property or key '${str(i)}' on a base object of type '${TN(a)}'.`);
  };
  Object.assign(GD, { V2, V2i, Color, R2, Arr, Dict, Callable, Signal, Inst, ClassRef, Coro, str, TN, truthy, eq, bin, has, neg, isN, I, num, cmp, f32, deepLerp });
})(typeof window !== 'undefined' ? window : globalThis);
