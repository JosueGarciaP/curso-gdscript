// Intérprete de GDScript, parte 1: lector de tokens y analizador sintáctico.
// Convierte el texto del alumno en un árbol. Los errores salen en español, con la frase original de Godot en `en`.
(function (root) {
  class GDError extends Error {
    constructor(msg, line, en, kind) { super(msg); this.line = line; this.en = en || ''; this.kind = kind || 'sintaxis'; }
  }
  const KW = new Set('if elif else for while match when break continue pass return class class_name extends is in as self signal func static const enum var await super and or not true false null void'.split(' '));
  const OPS = ['**=', '<<=', '>>=', '...', '**', '==', '!=', '<=', '>=', '&&', '||', '<<', '>>', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', ':=', '->', '..',
    '+', '-', '*', '/', '%', '=', '<', '>', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '&', '|', '^', '~', '!', '?'];
  const ID0 = /[\p{L}_]/u, ID = /[\p{L}\p{N}_]/u;

  function lex(src) {
    src = src.replace(/\r\n?/g, '\n');
    const out = []; let i = 0, line = 1, depth = 0, first = true, ind = 0, indCh = null;
    const E = (m, en) => { throw new GDError(m, line, en); };
    const push = (t, v, x) => { const o = { t, v, line, first, ind }; if (x) Object.assign(o, x); out.push(o); first = false; };
    const str = (q, raw) => {
      let s = ''; const l0 = line, tri = q.length === 3;
      for (;;) {
        if (i >= src.length) { line = l0; E('Este texto se abrió con comillas, pero nunca se cerró.', 'Unterminated string.'); }
        if (src.startsWith(q, i)) { i += q.length; return s; }
        const c = src[i];
        if (c === '\n') { if (!tri) E('Falta cerrar las comillas de este texto.', 'Unterminated string.'); line++; }
        if (c === '\\' && !raw) {
          const n = src[i + 1]; i += 2;
          const m = { n: '\n', t: '\t', r: '\r', '"': '"', "'": "'", '\\': '\\', a: '', b: '\b' };
          if (n === 'u') { s += String.fromCharCode(parseInt(src.substr(i, 4), 16)); i += 4; }
          else if (n === '\n') line++;
          else if (n in m) s += m[n];
          else E('La secuencia \\' + n + ' no existe en un texto. Para escribir una barra usa \\\\', 'Invalid escape in string.');
          continue;
        }
        s += c; i++;
      }
    };
    while (i < src.length) {
      if (first && (i === 0 || src[i - 1] === '\n') && depth === 0) {
        let j = i; while (src[j] === ' ' || src[j] === '\t') j++;
        const ws = src.slice(i, j);
        if (src[j] !== '\n' && src[j] !== '#' && j < src.length) {
          if (ws) {
            const ch = ws[0];
            if (ws.includes(' ') && ws.includes('\t')) E('Esta línea mezcla tabuladores y espacios para la sangría. Usa solo tabuladores.', 'Mixed use of tabs and spaces for indentation.');
            if (indCh && indCh !== ch) E('El resto del código usa ' + (indCh === '\t' ? 'tabuladores' : 'espacios') + ' para la sangría y esta línea no.', 'Used different indentation characters.');
            indCh = ch;
          }
          ind = ws.length;
        }
        i = j; if (i >= src.length) break;
      }
      const c = src[i];
      if (c === '\n') { line++; i++; if (depth === 0) first = true; continue; }
      if (c === ' ' || c === '\t') { i++; continue; }
      if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '\\') {
        let j = i + 1; while (src[j] === ' ' || src[j] === '\t') j++;
        if (src[j] === '\n') { i = j + 1; line++; while (src[i] === ' ' || src[i] === '\t') i++; continue; }
        E('Hay una barra \\ suelta en esta línea.', 'Expected new line after "\\".');
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        let m = /^0x[0-9a-f_]+|^0b[01_]+/i.exec(src.slice(i, i + 80));
        if (m) { i += m[0].length; push('int', BigInt(m[0].replace(/_/g, ''))); continue; }
        m = /^(\d[\d_]*)?(\.(?!\.)[\d_]*)?(e[+-]?\d+)?/i.exec(src.slice(i, i + 80));
        i += m[0].length;
        if (ID0.test(src[i] || '')) E('Un nombre no puede empezar con un número.', 'Invalid numeric notation.');
        const n = m[0].replace(/_/g, '');
        if (m[2] === undefined && m[3] === undefined) push('int', BigInt.asIntN(64, BigInt(n))); else push('float', parseFloat(n));
        continue;
      }
      if (c === '"' || c === "'") { const q = src.startsWith(c + c + c, i) ? c + c + c : c; i += q.length; const l0 = line; const v = str(q); push('str', v, { line: l0 }); continue; }
      if (c === 'r' && (src[i + 1] === '"' || src[i + 1] === "'")) { const q = src[i + 1]; i += 2; push('str', str(q, true)); continue; }
      if ((c === '&' || c === '^') && (src[i + 1] === '"' || src[i + 1] === "'")) { const q = src[i + 1]; i += 2; push('str', str(q), { sn: true }); continue; }
      if (c === '$') {
        i++; if (src[i] === '"' || src[i] === "'") { const q = src[i++]; push('node', str(q)); continue; }
        let m = /^[%\p{L}_][\p{L}\p{N}_]*(\/[%\p{L}_.][\p{L}\p{N}_.]*)*/u.exec(src.slice(i));
        if (!m) E('Después de $ va el nombre de un nodo, por ejemplo $Sprite2D.', 'Expected node path after "$".');
        i += m[0].length; push('node', m[0]); continue;
      }
      if (c === '@') {
        const m = /^@[a-z_]+/.exec(src.slice(i)); if (!m) E('Después de @ va el nombre de una anotación, por ejemplo @export.');
        i += m[0].length; push('ann', m[0].slice(1)); continue;
      }
      if (ID0.test(c)) {
        let j = i; while (j < src.length && ID.test(src[j])) j++;
        const w = src.slice(i, j); i = j; push(KW.has(w) ? 'kw' : 'name', w); continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (!op) E('No entiendo el carácter «' + c + '» en esta posición.', 'Invalid character "' + c + '".');
      if ('([{'.includes(op)) depth++; if (')]}'.includes(op)) depth = Math.max(0, depth - 1);
      i += op.length; push('op', op, op === '-' && /[0-9.]/.test(src[i] || '') ? { pegado: true } : null);
    }
    // Sangría y salto de línea reales de cada token, también dentro de paréntesis.
    const lines = src.split('\n'); let last = 0;
    out.forEach((k, n) => { k.nl = k.line !== last; if (k.nl) k.lind = /^[ \t]*/.exec(lines[k.line - 1])[0].length; else k.lind = out[n - 1]?.lind ?? 0; last = k.line; });
    push('eof', ''); out[out.length - 1].first = true; out[out.length - 1].ind = 0; out[out.length - 1].nl = true; out[out.length - 1].lind = 0; out[out.length - 1].line = Math.max(1, last);
    return out;
  }

  const BIN = { 'or': 2, '||': 2, 'and': 3, '&&': 3, 'in': 5, 'notin': 5, '==': 6, '!=': 6, '<': 6, '>': 6, '<=': 6, '>=': 6, '|': 7, '^': 8, '&': 9, '<<': 10, '>>': 10, '+': 11, '-': 11, '*': 12, '/': 12, '%': 12 };
  const ASG = new Set(['=', '+=', '-=', '*=', '/=', '%=', '**=', '&=', '|=', '^=', '<<=', '>>=']);

  class Parser {
    constructor(src) { this.k = lex(src); this.p = 0; this.nonl = 0; this.st = 0; }
    fail(m, en, line) { throw new GDError(m, line || this.raw().line, en); }
    raw() { return this.k[this.p]; }
    // Token actual, o un fin de línea si ya empieza otra línea.
    cur() { const t = this.k[this.p]; if (this.nonl === 0 && this.p !== this.st && (this.lam ? t.nl : t.first)) return NL; return t; }
    is(v) { const t = this.cur(); return (t.t === 'op' || t.t === 'kw') && t.v === v; }
    eat(v) { if (this.is(v)) { this.p++; return true; } return false; }
    prevLine() { return this.k[Math.max(0, this.p - 1)].line; }
    show() { const t = this.cur(); return t === NL ? 'el final de la línea' : t.t === 'eof' ? 'el final del código' : '«' + t.v + '»'; }
    need(v, why) {
      if (this.eat(v)) return;
      const en = 'Expected "' + v + '"' + (why ? ' ' + why : '') + '.';
      if (v === ':') this.fail('Faltan los dos puntos (:) en esta línea.' + (this.cur() === NL || this.cur().t === 'eof' ? ' Van al final.' : ' Encontré ' + this.show() + ' en su lugar.'), en, this.prevLine());
      if (v === ')' || v === ']' || v === '}') this.fail('Falta cerrar con «' + v + '». Encontré ' + this.show() + '.', en, this.prevLine());
      this.fail('Esperaba «' + v + '» y encontré ' + this.show() + '.', en, this.prevLine());
    }
    name(what) {
      const t = this.cur();
      if (t.t === 'name' || (t.t === 'kw' && t.v === 'when')) { this.p++; return t.v; }
      if (t.t === 'kw') this.fail('«' + t.v + '» es una palabra reservada de GDScript, así que no puede ser ' + what + '.', 'Expected identifier.');
      this.fail('Aquí falta ' + what + '. Encontré ' + this.show() + '.', 'Expected identifier.', this.prevLine());
    }
    begin() { this.st = this.p; }
    end() {
      if (this.eat(';')) { if (this.cur() !== NL) this.begin(); return; }
      const t = this.cur();
      if (t === NL || t.t === 'eof') return;
      if (this.inl && t.t === 'op' && (t.v === ')' || t.v === ',' || t.v === ']' || t.v === '}')) return;
      if (t.t === 'op' && t.v === '=') this.fail('No se puede asignar aquí. Si querías comparar, usa == con dos signos.', 'Unexpected "=".');
      this.fail('No esperaba ' + this.show() + ' en este punto. Revisa si falta un operador, una coma o un paréntesis.', 'Expected end of statement, found "' + t.v + '" instead.');
    }

    // ---------- clases ----------
    file() {
      const c = { k: 'class', name: null, ext: null, mem: [], line: 1 };
      this.body(c, 0, true); return c;
    }
    body(c, ind, top) {
      let ann = [];
      while (this.raw().t !== 'eof') {
        const t = this.raw();
        if (t.first && t.ind < ind) break;
        if (t.first && t.ind > ind) this.fail(top && !c.mem.length ? 'Esta línea no debería tener sangría.' : 'Esta línea tiene más sangría de la que corresponde.', 'Unexpected indentation.');
        this.begin();
        if (t.t === 'ann') { ann.push(this.annotation()); continue; }
        const line = t.line;
        const flag = n => ann.find(a => a.n === n);
        const add = m => { m.line = line; m.ann = ann; ann = []; c.mem.push(m); };
        let stat = false;
        if (this.is('static')) { this.p++; stat = true; if (!this.is('func') && !this.is('var')) this.fail('Después de static va func o var.', 'Expected "func" or "var" after "static".'); }
        if (this.eat('extends')) {
          if (c.mem.some(m => m.k !== 'signal') && top) this.fail('extends va al inicio del script, antes de todo lo demás.', '"extends" must be used at the top.');
          c.ext = this.cur().t === 'str' ? (this.p++, 'RefCounted') : this.dotted('la clase de la que se hereda'); this.end();
        } else if (this.eat('class_name')) {
          c.name = this.name('el nombre de la clase'); c.gname = true; if (this.eat('extends')) c.ext = this.dotted('la clase base'); this.end();
        } else if (this.eat('pass')) this.end();
        else if (this.eat('var')) { const v = this.varDecl(true); v.stat = stat; v.onready = !!flag('onready'); v.exp = ann.some(a => a.n.startsWith('export')); add(v); if (!v.block) this.end(); }
        else if (this.eat('const')) { const v = this.varDecl(false); v.k = 'const'; if (!v.init) this.fail('Una constante necesita su valor desde el principio.', 'Expected initializer after constant name.', line); add(v); this.end(); }
        else if (this.eat('func')) { const abs = !!flag('abstract'); const f = this.func(false, abs); f.stat = stat; f.abs = abs; add(f); }
        else if (this.eat('signal')) {
          const m = { k: 'signal', name: this.name('el nombre de la señal'), params: [] };
          if (this.eat('(')) { this.nonl++; while (!this.is(')')) { m.params.push(this.name('un parámetro')); if (this.eat(':')) this.type(); if (!this.eat(',')) break; } this.nonl--; this.need(')'); }
          add(m); this.end();
        } else if (this.eat('enum')) { add(this.enumDecl()); this.end(); }
        else if (this.eat('class')) {
          const n = { k: 'class', name: this.name('el nombre de la clase'), ext: null, mem: [], abs: !!flag('abstract') };
          if (this.eat('extends')) n.ext = this.dotted('la clase base');
          this.need(':', 'after class declaration'); add(n);
          if (this.cur() !== NL && this.cur().t !== 'eof') { if (!this.eat('pass')) this.fail('El cuerpo de la clase va en las líneas de abajo, con sangría.'); this.end(); }
          else { const b = this.raw(); if (b.t === 'eof' || b.ind <= ind) this.fail('La clase está vacía. Escribe su contenido con sangría, o pon pass.', 'Expected indented block after class declaration.', line); this.body(n, b.ind, false); }
        } else {
          const w = t.v, sent = ['if', 'for', 'while', 'match', 'return'].includes(w) || t.t === 'name';
          if (t.t === 'eof') break;
          if (w === 'print' || (sent && t.t !== 'kw')) this.fail('Fuera de una función solo van declaraciones (var, func, signal…). Pon esta línea dentro de una función, por ejemplo func _ready(), y con sangría.', 'Unexpected "Identifier" in class body.');
          this.fail('«' + w + '» no puede ir aquí, fuera de una función.', 'Unexpected "' + w + '" in class body.');
        }
        if (ann.length && ['class_name', 'extends'].includes(t.v)) { if (flag('abstract')) c.abs = true; ann = []; }
      }
      if (ann.length) { if (ann.every(a => ['tool', 'icon', 'export_category', 'export_group', 'export_subgroup'].includes(a.n))) return; this.fail('Después de @' + ann[0].n + ' falta la declaración a la que se aplica.'); }
    }
    dotted(w) { let n = this.name(w); while (this.eat('.')) n += '.' + this.name(w); return n; }
    annotation() {
      const t = this.raw(); this.p++; const a = { n: t.v, args: [] };
      if (!/^(export|export_(range|enum|group|category|subgroup|multiline|file|dir|flags|color_no_alpha|node_path|placeholder|storage|custom|exp_easing|global_file|tool_button)|onready|tool|icon|abstract|static_unload|rpc|warning_ignore|warning_ignore_start|warning_ignore_restore)$/.test(t.v)) this.fail('No existe la anotación @' + t.v + '.', 'Unrecognized annotation: "@' + t.v + '".', t.line);
      if (this.eat('(')) { this.nonl++; while (!this.is(')')) { a.args.push(this.expr()); if (!this.eat(',')) break; } this.nonl--; this.need(')'); }
      return a;
    }
    enumDecl() {
      const m = { k: 'enum', name: null, items: [] };
      if (!this.is('{')) m.name = this.name('el nombre del enum');
      this.need('{'); this.nonl++;
      while (!this.is('}')) { const n = this.name('un valor del enum'); let e = null; if (this.eat('=')) e = this.expr(); m.items.push([n, e]); if (!this.eat(',')) break; }
      this.nonl--; this.need('}'); return m;
    }
    varDecl(member) {
      const v = { k: 'var', name: this.name('el nombre de la variable'), type: null, init: null, line: this.prevLine() };
      if (this.eat(':=')) { v.infer = true; v.init = this.expr(); }
      else {
        if (this.is(':') && !(member && this.k[this.p + 1].first)) { this.p++; if (this.is('=')) v.infer = true; else v.type = this.type(); }
        if (this.eat('=')) v.init = this.expr();
        else if (this.is('==')) this.fail('Para dar un valor se usa un solo signo =. Los dos signos == son para comparar.', 'Expected end of statement.');
      }
      if (member && this.is(':')) this.accessors(v);
      return v;
    }
    accessors(v) {
      this.need(':'); v.block = true; const ind = this.raw().ind;
      while (this.raw().t !== 'eof' && this.raw().first && this.raw().ind === ind) {
        this.begin(); const w = this.name('set o get'); const line = this.prevLine();
        if (w === 'set') {
          if (this.eat('=')) { v.setName = this.name('el nombre de la función'); this.end(); continue; }
          this.need('('); const p = this.name('el parámetro'); if (this.eat(':')) this.type(); this.need(')'); this.need(':');
          v.set = { k: 'func', name: '@' + v.name + '_set', params: [{ name: p }], body: this.block(ind, 'set'), line, acc: v.name };
        } else if (w === 'get') {
          if (this.eat('=')) { v.getName = this.name('el nombre de la función'); this.end(); continue; }
          if (this.eat('(')) this.need(')'); this.need(':');
          v.get = { k: 'func', name: '@' + v.name + '_get', params: [], body: this.block(ind, 'get'), line, acc: v.name };
        } else this.fail('Aquí solo pueden ir set o get.', 'Expected "get" or "set".', line);
        this.eat(',');
      }
    }
    type() {
      const t = this.cur(); let n;
      if (t.t === 'kw' && t.v === 'void') { this.p++; return { n: 'void' }; }
      n = this.dotted('un tipo'); const o = { n, line: t.line };
      if (this.eat('[')) { this.nonl++; o.a = [this.type()]; if (this.eat(',')) o.a.push(this.type()); this.nonl--; this.need(']'); }
      return o;
    }
    func(lambda, abs) {
      const line = this.prevLine(), ind = this.raw().ind;
      const f = { k: 'func', name: null, params: [], ret: null, line, lambda };
      if (lambda) { if (this.cur().t === 'name') f.name = this.name(''); } else f.name = this.name('el nombre de la función');
      if (!this.is('(')) this.fail('Después del nombre de la función van paréntesis: func ' + (f.name || '') + '():', 'Expected opening "(" after function name.', line);
      this.p++; this.nonl++;
      while (!this.is(')')) {
        if (this.eat('...')) { f.rest = this.name('un parámetro'); if (this.eat(':')) this.type(); break; }
        const p = { name: this.name('un parámetro'), type: null, def: null };
        if (this.eat(':=')) { p.def = this.expr(); p.infer = true; }
        else { if (this.eat(':')) p.type = this.type(); if (this.eat('=')) p.def = this.expr(); }
        f.params.push(p); if (!this.eat(',')) break;
      }
      this.nonl--; this.need(')');
      if (this.eat('->')) f.ret = this.type();
      if (abs) { if (this.is(':')) this.fail('Una función abstracta no lleva cuerpo: termina la línea sin los dos puntos.', 'An abstract function cannot have a body.'); this.end(); f.body = []; return f; }
      this.need(':', 'after function declaration');
      f.body = lambda ? this.lambdaBody() : this.block(ind, 'función');
      return f;
    }
    lambdaBody() {
      const nx = this.raw(), base = this.k[this.p - 1].lind, sv = [this.nonl, this.inl, this.lam, this.st];
      this.nonl = 0; this.inl = true; const b = [];
      if (nx.nl) {
        this.lam = true; const ind = nx.lind;
        if (ind <= base) this.fail('El cuerpo de la función anónima necesita sangría.', 'Expected indented block after lambda declaration.', nx.line);
        while (this.raw().t !== 'eof' && this.raw().nl && this.raw().lind === ind && !(this.raw().t === 'op' && ')]}'.includes(this.raw().v))) { this.begin(); b.push(this.stmt(ind)); while (!this.raw().nl && !this.closing()) { this.begin(); b.push(this.stmt(ind)); } if (this.closing() && !this.raw().nl) break; }
      } else {
        this.begin(); b.push(this.stmt(base));
        while (this.k[this.p - 1].v === ';' && !this.raw().nl) { this.begin(); b.push(this.stmt(base)); }
      }
      [this.nonl, this.inl, this.lam, this.st] = sv; return b;
    }
    closing() { const t = this.raw(); return t.t === 'op' && [')', ',', ']', '}'].includes(t.v); }
    block(ind, what) {
      const line = this.prevLine(), t = this.cur(), b = [];
      if (t !== NL && t.t !== 'eof') {
        do { this.begin(); b.push(this.stmt(ind)); } while (this.k[this.p - 1].v === ';' && !this.brk()); return b;
      }
      const n = this.raw(), lv = k => this.lam ? k.lind : k.ind;
      if (n.t === 'eof' || lv(n) <= ind) this.fail('Falta el bloque de código con sangría debajo de esta línea. Si aún no va nada, escribe pass.', 'Expected indented block after "' + what + '".', line);
      const bi = lv(n);
      while (this.raw().t !== 'eof') {
        const r = this.raw(), l = lv(r);
        if (this.lam && this.closing()) break;
        if (l < bi) { if (l > ind) this.fail('La sangría de esta línea no coincide con ningún bloque anterior.', "Unindent doesn't match the previous indentation level."); break; }
        if (l > bi) this.fail('Esta línea tiene más sangría que las demás de su bloque.', 'Unexpected indentation.');
        this.begin(); b.push(this.stmt(bi));
        while (!this.brk() && this.k[this.p - 1].v === ';') { this.begin(); b.push(this.stmt(bi)); }
        if (!this.brk()) break;
      }
      return b;
    }
    brk() { const t = this.raw(); return t.t === 'eof' || (this.lam ? t.nl : t.first); }

    // ---------- sentencias ----------
    stmt(ind) {
      const t = this.raw(), line = t.line, S = o => (o.line = line, o);
      if (t.t === 'ann') { this.annotation(); if (this.cur() === NL) { this.begin(); } return this.stmt(ind); }
      if (t.t === 'kw') switch (t.v) {
        case 'var': { this.p++; const v = this.varDecl(false); this.end(); return S(v); }
        case 'const': { this.p++; const v = this.varDecl(false); v.k = 'const'; this.end(); return S(v); }
        case 'pass': this.p++; this.end(); return S({ k: 'pass' });
        case 'break': this.p++; this.end(); return S({ k: 'break' });
        case 'continue': this.p++; this.end(); return S({ k: 'continue' });
        case 'return': { this.p++; const c = this.cur(); const e = c === NL || c.t === 'eof' || c.v === ';' || (this.inl && this.closing()) ? null : this.expr(); this.end(); return S({ k: 'return', e }); }
        case 'if': {
          this.p++; const arms = []; let els = null;
          const cond = () => { const e = this.expr(); if (this.is('=')) this.fail('Dentro de una condición se compara con ==, con dos signos. Un solo = sirve para asignar.', 'Assignment is not allowed inside an expression.'); this.need(':', 'after "if" condition'); return e; };
          let e = cond(); arms.push([e, this.block(ind, 'if')]);
          const same = w => { const r = this.raw(); return r.t === 'kw' && r.v === w && this.brk() && (this.lam ? r.lind : r.ind) === ind; };
          while (same('elif')) { this.begin(); this.p++; e = cond(); arms.push([e, this.block(ind, 'elif')]); }
          if (same('else')) { this.begin(); this.p++; this.need(':', 'after "else"'); els = this.block(ind, 'else'); }
          return S({ k: 'if', arms, els });
        }
        case 'elif': case 'else': this.fail('Este ' + t.v + ' no tiene un if justo encima con la misma sangría.', 'Unexpected "' + t.v + '" in class body.'); break;
        case 'while': { this.p++; const e = this.expr(); this.need(':', 'after "while" condition'); return S({ k: 'while', e, b: this.block(ind, 'while') }); }
        case 'for': {
          this.p++; const n = this.name('el nombre de la variable del bucle'); let ty = null; if (this.eat(':')) ty = this.type();
          if (!this.eat('in')) this.fail('El bucle for se escribe así: for ' + n + ' in algo:', 'Expected "in" after "for" variable name.');
          const e = this.expr(); this.need(':', 'after "for" condition'); return S({ k: 'for', n, ty, e, b: this.block(ind, 'for') });
        }
        case 'match': {
          this.p++; const e = this.expr(); this.need(':', 'after "match" expression'); const arms = [];
          const n = this.raw(), lv = k => this.lam ? k.lind : k.ind, bi = lv(n);
          if (n.t === 'eof' || bi <= ind) this.fail('match necesita sus casos debajo, con sangría.', 'Expected indented block after "match" statement.', line);
          while (this.raw().t !== 'eof' && lv(this.raw()) === bi && !this.closing()) {
            this.begin(); const pl = this.raw().line, pats = [this.pattern()]; while (this.eat(',')) pats.push(this.pattern());
            let g = null; if (this.eat('when')) g = this.expr(); this.need(':', 'after "match" patterns');
            arms.push({ pats, g, b: this.block(bi, 'match pattern block'), line: pl });
          }
          return S({ k: 'match', e, arms });
        }
        case 'func': if (this.k[this.p + 1].t === 'name') this.fail('No se puede declarar una función con nombre dentro de otra. Revisa la sangría: func debe ir pegada al borde izquierdo.', 'Standalone lambdas cannot be accessed.');
      }
      if (t.t === 'name' && t.v === 'breakpoint') { this.p++; this.end(); return S({ k: 'pass' }); }
      const e = this.expr(), c = this.cur();
      if (c.t === 'op' && ASG.has(c.v)) {
        if (!['id', 'mem', 'idx', 'node'].includes(e.k)) this.fail('A la izquierda del = debe ir una variable.', 'Only identifier, attribute access, and subscription access can be used as assignment target.');
        this.p++; const v = this.expr(); this.end(); return S({ k: 'asg', op: c.v, l: e, r: v });
      }
      if (c.t === 'op' && c.v === '+' || (c.t === 'op' && c.v === ':=')) this.fail('Para crear una variable nueva empieza con var.', 'Unexpected ":=".');
      this.end(); return S({ k: 'expr', e });
    }
    pattern() {
      const t = this.cur();
      if (t.t === 'name' && t.v === '_') { this.p++; return { k: 'any' }; }
      if (this.eat('var')) return { k: 'bind', n: this.name('el nombre') };
      if (this.eat('..')) return { k: 'rest' };
      if (this.eat('[')) { this.nonl++; const a = []; while (!this.is(']')) { a.push(this.pattern()); if (!this.eat(',')) break; } this.nonl--; this.need(']'); return { k: 'arr', a }; }
      if (this.eat('{')) {
        this.nonl++; const a = []; let rest = false;
        while (!this.is('}')) { if (this.eat('..')) { rest = true; break; } const key = this.expr(); let p = null; if (this.eat(':')) p = this.pattern(); a.push([key, p]); if (!this.eat(',')) break; }
        this.nonl--; this.need('}'); return { k: 'dict', a, rest };
      }
      return { k: 'val', e: this.expr() };
    }

    // ---------- expresiones ----------
    expr() {
      const line = this.raw().line, a = this.bin(0);
      if (this.is('if')) {
        this.p++; const c = this.bin(0);
        if (!this.eat('else')) this.fail('La forma corta de if necesita else: valor if condición else otro_valor.', 'Expected "else" after ternary operator condition.');
        return { k: 'tern', c, a, b: this.expr(), line };
      }
      if (this.is('as')) { this.p++; return { k: 'as', a, ty: this.type(), line }; }
      return a;
    }
    bin(min) {
      let a;
      const line = this.raw().line;
      if (this.is('not') || this.is('!')) { this.p++; a = { k: 'un', op: 'not', a: this.bin(this.k[this.p - 1].v === '!' ? 13 : 4), line }; }
      else a = this.unary();
      for (;;) {
        const t = this.cur(); let op = t.v, n = 1;
        if (t.t !== 'op' && t.t !== 'kw') break;
        if (op === 'is' && t.t === 'kw') {
          if (min > 13) break; this.p++; const no = this.eat('not'); a = { k: 'is', a, ty: this.type(), line };
          if (no) a = { k: 'un', op: 'not', a, line }; continue;
        }
        if (op === 'not' && this.k[this.p + 1].v === 'in') { op = 'notin'; n = 2; }
        const pr = BIN[op]; if (!pr || pr < min) break;
        this.p += n;
        const c = this.cur(); if (c === NL || c.t === 'eof') this.fail('Falta un valor después de «' + op + '».', 'Expected expression after "' + op + '" operator.', this.prevLine());
        const b = this.bin(pr + 1);
        if (op === '&&') op = 'and'; if (op === '||') op = 'or';
        a = op === 'notin' ? { k: 'un', op: 'not', a: { k: 'bin', op: 'in', a, b, line }, line } : { k: 'bin', op, a, b, line };
      }
      return a;
    }
    unary() {
      const t = this.cur(), line = t.line; let a;
      if (t.t === 'op') {
        const nx = this.k[this.p + 1];
        // Como en Godot, un menos pegado a un número forma parte del número: -2 ** 2 es 4.
        if (t.v === '-' && t.pegado && (nx.t === 'int' || nx.t === 'float')) { this.p += 2; return this.pow({ k: 'lit', v: -nx.v, line }); }
        if (t.v === '-' || t.v === '+' || t.v === '~') { this.p++; return { k: 'un', op: t.v, a: this.unary(), line }; }
        if (t.v === '!') { this.p++; return { k: 'un', op: 'not', a: this.unary(), line }; }
      }
      a = this.postfix(); return this.pow(a);
    }
    // Las potencias se agrupan de izquierda a derecha: 2 ** 3 ** 2 es (2 ** 3) ** 2.
    pow(a) { while (this.is('**')) { const line = this.raw().line; this.p++; a = { k: 'bin', op: '**', a, b: this.powArg(), line }; } return a; }
    powArg() { const t = this.cur(); if (t.t === 'op' && (t.v === '-' || t.v === '+' || t.v === '~')) { this.p++; const a = this.powArg(); return t.v === '-' && a.k === 'lit' && (typeof a.v === 'bigint' || typeof a.v === 'number') ? { ...a, v: -a.v } : { k: 'un', op: t.v, a, line: t.line }; } return this.postfix(); }
    args() {
      const a = []; this.nonl++; const l0 = this.prevLine();
      while (!this.is(')')) {
        if (this.raw().t === 'eof') { this.nonl--; this.fail('Este paréntesis se abrió y nunca se cerró.', 'Expected closing ")" after call arguments.', l0); }
        a.push(this.expr()); if (!this.eat(',')) break;
      }
      this.nonl--;
      if (this.raw().v !== ')' || this.raw().t !== 'op') {
        const t = this.raw(); if (t.t === 'eof' || t.nl) this.fail('Falta cerrar el paréntesis que se abrió en esta línea.', 'Expected closing ")" after call arguments.', l0);
        this.fail('Entre los argumentos falta una coma, o falta cerrar el paréntesis. Encontré «' + t.v + '».', 'Expected closing ")" after call arguments.');
      }
      this.p++; return a;
    }
    postfix() {
      let a = this.prim();
      for (;;) {
        const line = this.raw().line;
        if (this.eat('(')) { a = { k: 'call', f: a, args: this.args(), line }; }
        else if (this.eat('[')) { this.nonl++; const i = this.expr(); this.nonl--; this.need(']'); a = { k: 'idx', a, i, line }; }
        else if (this.eat('.')) {
          const t = this.cur(); if (t.t !== 'name' && t.t !== 'kw') this.fail('Después del punto falta el nombre de una propiedad o método.', 'Expected identifier after "." for attribute access.', line);
          this.p++; a = { k: 'mem', a, n: t.v, line };
        } else break;
      }
      return a;
    }
    prim() {
      const t = this.cur(), line = t.line;
      if (t === NL || t.t === 'eof') this.fail('Falta un valor o una expresión al final de esta línea.', 'Expected expression.', this.prevLine());
      this.p++;
      switch (t.t) {
        case 'int': case 'float': case 'str': return { k: 'lit', v: t.v, line };
        case 'node': return { k: 'node', p: t.v, line };
        case 'name': return { k: 'id', n: t.v, line };
        case 'kw':
          if (t.v === 'true' || t.v === 'false') return { k: 'lit', v: t.v === 'true', line };
          if (t.v === 'null') return { k: 'lit', v: null, line };
          if (t.v === 'self') return { k: 'self', line };
          if (t.v === 'await') { const e = this.unaryAwait(); return { k: 'await', e, line }; }
          if (t.v === 'func') { const f = this.func(true); return { k: 'lambda', f, line }; }
          if (t.v === 'super') {
            if (this.eat('(')) return { k: 'super', n: null, args: this.args(), line };
            this.need('.'); const n = this.name('el método de la clase base'); this.need('('); return { k: 'super', n, args: this.args(), line };
          }
          if (t.v === 'when') return { k: 'id', n: 'when', line };
          this.p--; this.fail('No esperaba «' + t.v + '» aquí.', 'Expected expression, found "' + t.v + '" instead.'); break;
        case 'op':
          if (t.v === '(') { this.nonl++; const e = this.expr(); this.nonl--; this.need(')'); return e.k === 'lit' ? e : { ...e, par: true }; }
          if (t.v === '[') { this.nonl++; const a = []; while (!this.is(']')) { a.push(this.expr()); if (!this.eat(',')) break; } this.nonl--; if (this.raw().v !== ']') this.fail('En esta lista falta una coma entre elementos, o falta cerrar con ].', 'Expected closing "]" after array elements.', this.prevLine()); this.p++; return { k: 'arr', a, line }; }
          if (t.v === '{') {
            this.nonl++; const a = [];
            while (!this.is('}')) {
              const key = this.expr();
              if (this.eat('=')) { if (key.k !== 'id') this.fail('En este estilo de diccionario la clave es un nombre simple.'); a.push([{ k: 'lit', v: key.n, line }, this.expr()]); }
              else { if (!this.eat(':')) this.fail('En un diccionario cada clave va seguida de : y su valor.', 'Expected ":" or "=" after dictionary key.', this.prevLine()); a.push([key, this.expr()]); }
              if (!this.eat(',')) break;
            }
            this.nonl--; if (this.raw().v !== '}') this.fail('En este diccionario falta una coma entre pares, o falta cerrar con }.', 'Expected closing "}" after dictionary elements.', this.prevLine()); this.p++; return { k: 'dict', a, line };
          }
          if (t.v === '%' && this.cur().t === 'name') return { k: 'node', p: '%' + this.name('el nodo'), line };
          if (t.v === '++' ) break;
      }
      this.p--; this.fail(')]}'.includes(t.v) ? 'Aquí falta un valor antes de «' + t.v + '», o sobra ese signo.' : 'No esperaba «' + t.v + '» aquí.', 'Expected expression, found "' + t.v + '" instead.');
    }
    unaryAwait() { return this.postfix(); }
  }
  const NL = { t: 'nl', v: '\n', line: 0 };
  root.GD = { GDError, lex, KW, parse: s => new Parser(s).file(), parseExpr: s => { const p = new Parser(s); const e = p.expr(); if (p.raw().t !== 'eof') p.fail('Expresión no válida'); return e; } };
})(typeof window !== 'undefined' ? window : globalThis);
