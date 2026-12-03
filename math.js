// 마인드 그로잉 튜터 — ➗ 수학 (v17) · 고1 공통수학1 예습
// 단원 = 생각 열기 → 중3 연결 확인 → 개념 카드 → Lv1(쉬움)~Lv5(어려움) → 🧩 생각 문제
// 계산 문제는 규칙으로 끝없이 새로 만들고, 답은 숫자를 넣어 보는 방식으로 채점(쓰는 순서가 달라도 정답).
// 영역 자료(math/p1-poly.js …)는 그 영역에 들어갈 때만 받아요. 서버·AI API 없이 돌아가요.
(() => {
  "use strict";
  const M = window.MG;
  if (!M) return;
  const { routes, S, save, kid, h, on, top, toast, esc, go, fmtDate } = M;
  const $view = M.$view;

  // ---------- 무작위 ----------
  const R = { rnd: Math.random };
  const ri = (a, b) => a + Math.floor(R.rnd() * (b - a + 1));
  const nz = (a, b) => { let v; do v = ri(a, b); while (v === 0); return v; };
  const pick = a => a[Math.floor(R.rnd() * a.length)];
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

  // ---------- 다항식 (x, y) : { "i,j": 계수 } ----------
  const P = {
    c: n => (n ? { "0,0": n } : {}),
    x: (k = 1, e = 1) => ({ [`${e},0`]: k }),
    y: (k = 1, e = 1) => ({ [`0,${e}`]: k }),
    add(...ps) { const r = {}; ps.forEach(p => { for (const k in p) { r[k] = (r[k] || 0) + p[k]; if (!r[k]) delete r[k]; } }); return r; },
    scale(p, s) { const r = {}; if (s) for (const k in p) r[k] = p[k] * s; return r; },
    sub(a, b) { return P.add(a, P.scale(b, -1)); },
    mul(...ps) {
      return ps.reduce((a, b) => {
        const r = {};
        for (const ka in a) for (const kb in b) {
          const [i1, j1] = ka.split(",").map(Number), [i2, j2] = kb.split(",").map(Number);
          const k = `${i1 + i2},${j1 + j2}`; r[k] = (r[k] || 0) + a[ka] * b[kb]; if (!r[k]) delete r[k];
        }
        return r;
      }, P.c(1));
    },
    pow(p, n) { let r = P.c(1); for (let i = 0; i < n; i++) r = P.mul(r, p); return r; },
    terms: p => Object.keys(p).length,
    ev(p, x, y) { let s = 0; for (const k in p) { const [i, j] = k.split(",").map(Number); s += p[k] * Math.pow(x, i) * Math.pow(y || 0, j); } return s; },
    coef(p, i, j = 0) { return p[`${i},${j}`] || 0; },
    str(p) {
      const ts = Object.keys(p).map(k => { const [i, j] = k.split(",").map(Number); return { i, j, c: p[k] }; })
        .sort((a, b) => (b.i + b.j) - (a.i + a.j) || b.i - a.i);
      if (!ts.length) return "0";
      return ts.map((t, n) => {
        const v = (t.i ? "x" + (t.i > 1 ? "^" + t.i : "") : "") + (t.j ? "y" + (t.j > 1 ? "^" + t.j : "") : "");
        const a = Math.abs(t.c);
        const body = v ? (a === 1 ? "" : a) + v : String(a);
        return (t.c < 0 ? (n ? " - " : "-") : (n ? " + " : "")) + body;
      }).join("");
    }
  };
  const X = P.x(), Y = P.y(), C = P.c;
  const lin = (a, b) => P.add(P.x(a), C(b));                 // ax + b
  const wrap = p => (P.terms(p) === 1 && Object.values(p)[0] === 1 ? P.str(p) : `(${P.str(p)})`);
  // 곱 꼴: F([[식, 지수], …], 상수) → { s: 보이는 글, p: 전개식, n: 인수 개수(중복 포함) }
  function F(pairs, k = 1) {
    let p = C(k), n = 0, s = k === 1 ? "" : k === -1 ? "-" : String(k);
    pairs.forEach(([q, e]) => { p = P.mul(p, P.pow(q, e)); n += e; s += wrap(q) + (e > 1 ? "^" + e : ""); });
    return { s, p, n };
  }
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return { v: n / d, show: d === 1 ? String(n) : `${n}/${d}` }; };
  const xm = a => (a === 0 ? "x" : a > 0 ? `x - ${a}` : `x + ${-a}`);   // x − a 를 보기 좋게
  const sg = (c, body = "") => (c === 0 ? "" : (c < 0 ? " - " : " + ") + (Math.abs(c) === 1 && body ? "" : Math.abs(c)) + body);

  // ---------- 답 읽기 (작은 수식 해석기) ----------
  function parse(src) {
    const s = String(src).replace(/\s+/g, "").replace(/[−–—]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/")
      .replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/[XY]/g, c => c.toLowerCase());
    let i = 0;
    const pk = () => s[i];
    function expr() {
      const ts = []; let sign = 1;
      if (pk() === "+" || pk() === "-") { sign = s[i] === "-" ? -1 : 1; i++; }
      ts.push({ sign, n: term() });
      while (pk() === "+" || pk() === "-") { const g = s[i] === "-" ? -1 : 1; i++; ts.push({ sign: g, n: term() }); }
      return ts.length === 1 && ts[0].sign === 1 ? ts[0].n : { t: "add", a: ts };
    }
    function term() {
      const fs = [{ op: "*", n: power() }];
      while (i < s.length) {
        const c = pk();
        if (c === "*" || c === "/") { i++; fs.push({ op: c, n: power() }); } else if (c === "(" || c === "√" || /[a-z0-9.]/.test(c)) fs.push({ op: "*", n: power() }); else break;
      }
      return fs.length === 1 ? fs[0].n : { t: "mul", a: fs };
    }
    function power() {
      let b = atom();
      while (pk() === "!") { i++; b = { t: "fact", a: b }; }   // 5! 계승
      if (pk() === "^") { i++; let neg = false; if (pk() === "-") { neg = true; i++; } const e = atom(); return { t: "pow", b, e: neg ? { t: "add", a: [{ sign: -1, n: e }] } : e }; }
      return b;
    }
    function atom() {
      const c = pk();
      if (c === "(") { i++; const e = expr(); if (pk() !== ")") throw new Error("괄호 ')' 가 빠졌어요"); i++; return { t: "par", e }; }
      if (c === "√") { i++; return { t: "sqrt", a: atom() }; }   // √3, √(x+1) — √ 는 바로 뒤 한 덩어리에만
      if (c !== undefined && /[0-9.]/.test(c)) { const j = i; while (i < s.length && /[0-9.]/.test(s[i])) i++; const v = parseFloat(s.slice(j, i)); if (isNaN(v)) throw new Error("숫자를 읽지 못했어요"); return { t: "num", v }; }
      if (c !== undefined && /[a-z]/.test(c)) { i++; return { t: "var", n: c }; }
      throw new Error(c === undefined ? "식이 덜 끝났어요" : `'${c}' 를 읽지 못했어요`);
    }
    if (!s) throw new Error("답을 적어 주세요");
    const r = expr();
    if (i < s.length) throw new Error(`'${s[i]}' 를 읽지 못했어요`);
    return r;
  }
  function ev(n, env) {
    switch (n.t) {
      case "num": return n.v;
      case "var": if (!(n.n in env)) throw new Error(`'${n.n}' 는 이 문제에 없는 문자예요`); return env[n.n];
      case "par": return ev(n.e, env);
      case "add": return n.a.reduce((s, x) => s + x.sign * ev(x.n, env), 0);
      case "mul": return n.a.reduce((s, x) => (x.op === "/" ? s / ev(x.n, env) : s * ev(x.n, env)), 1);
      case "pow": return Math.pow(ev(n.b, env), ev(n.e, env));
      case "sqrt": return Math.sqrt(ev(n.a, env));
      case "fact": { const v = ev(n.a, env); if (!(v >= 0 && v <= 20 && Number.isInteger(v))) return NaN; let r = 1; for (let k = 2; k <= v; k++) r *= k; return r; }
    }
    return NaN;
  }
  // 복소수 계산 (i² = -1, √(음수) = √(양수)·i)
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  function evC(n, env) {
    switch (n.t) {
      case "num": return [n.v, 0];
      case "var": if (n.n === "i") return [0, 1]; if (!(n.n in env)) throw new Error(`'${n.n}' 는 이 문제에 없는 문자예요`); return [env[n.n], 0];
      case "par": return evC(n.e, env);
      case "add": return n.a.reduce((s, x) => { const v = evC(x.n, env); return [s[0] + x.sign * v[0], s[1] + x.sign * v[1]]; }, [0, 0]);
      case "mul": return n.a.reduce((s, x) => { const v = evC(x.n, env); return x.op === "/" ? cdiv(s, v) : cmul(s, v); }, [1, 0]);
      case "pow": {
        const e = evC(n.e, env), b = evC(n.b, env);
        if (Math.abs(e[1]) > 1e-12 || Math.abs(e[0] - Math.round(e[0])) > 1e-9) return [NaN, NaN];
        let k = Math.round(e[0]), r = [1, 0]; const neg = k < 0; k = Math.abs(k);
        if (k > 10000) return [NaN, NaN];
        for (let j = 0; j < k; j++) r = cmul(r, b);
        return neg ? cdiv([1, 0], r) : r;
      }
      case "fact": { const v = ev(n, env); return [v, 0]; }
      case "sqrt": { const v = evC(n.a, env); if (Math.abs(v[1]) > 1e-12) return [NaN, NaN]; return v[0] >= 0 ? [Math.sqrt(v[0]), 0] : [0, Math.sqrt(-v[0])]; }
    }
    return [NaN, NaN];
  }
  const kids = n => (n.t === "par" ? [n.e] : n.t === "add" || n.t === "mul" ? n.a.map(x => x.n) : n.t === "pow" ? [n.b, n.e] : n.t === "sqrt" || n.t === "fact" ? [n.a] : []);
  const some = (n, f) => f(n) || kids(n).some(k => some(k, f));
  const hasVar = n => some(n, x => x.t === "var");
  const hasPar = n => some(n, x => x.t === "par");
  const termCount = n => (n.t === "add" ? n.a.length : 1);
  function factorCount(n) {
    while (n.t === "par" || (n.t === "add" && n.a.length === 1)) n = n.t === "par" ? n.e : n.a[0].n;
    const one = f => {
      if (!hasVar(f)) return 0;
      if (f.t === "par") return one(f.e);
      if (f.t === "pow" && !hasVar(f.e)) { const e = ev(f.e, {}); return Number.isInteger(e) && e > 0 ? e * one(f.b) : 1; }
      if (f.t === "mul") return f.a.reduce((s, x) => s + (x.op === "/" ? 0 : one(x.n)), 0);
      return 1;
    };
    return one(n);
  }
  const close = (a, b) => isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
  const expectedFn = f => {
    if (f.p) return env => P.ev(f.p, env.x, env.y);
    if (!f._n) f._n = parse(f.e);
    return env => ev(f._n, env);
  };
  const closeC = (a, b) => close(a[0], b[0]) && close(a[1], b[1]);
  const Inf = Infinity;

  // ---------- 수 보이기 · 구간 · 근 (② 방정식과 부등식에서 같이 씀) ----------
  function numS(v) {
    if (Number.isInteger(v)) return String(v);
    for (let d = 2; d <= 12; d++) { const n = v * d; if (Math.abs(n - Math.round(n)) < 1e-9) return `${Math.round(n)}/${d}`; }
    return String(Math.round(v * 1000) / 1000);
  }
  function cxStr(re, im) {
    if (!im) return numS(re);
    const a = Math.abs(im), body = (a === 1 ? "" : numS(a)) + "i";
    return re ? `${numS(re)} ${im < 0 ? "-" : "+"} ${body}` : (im < 0 ? "-" : "") + body;
  }
  function sqrtSimp(n) { for (let k = Math.floor(Math.sqrt(n)); k >= 1; k--) if (n % (k * k) === 0) return [k, n / (k * k)]; return [1, n]; }
  // x² + 2Bx + C = 0 의 근 → { vals:[[실수,허수]…], show, kind }
  function rootsQ(B, Cc) {
    const D = B * B - Cc, c = -B;
    if (D === 0) return { vals: [[c, 0]], show: String(c), kind: "double" };
    const [k, m] = sqrtSimp(Math.abs(D)), val = k * Math.sqrt(m);
    const rt = m === 1 ? (k === 1 && D < 0 ? "" : String(k)) : `${k === 1 ? "" : k}√${m}`;
    const pre = c === 0 ? "±" : `${c} ± `;
    if (D > 0) return m === 1 ? { vals: [[c + k, 0], [c - k, 0]], show: `${c + k}, ${c - k}`, kind: "real" } : { vals: [[c + val, 0], [c - val, 0]], show: pre + rt, kind: "real" };
    return { vals: [[c, val], [c, -val]], show: pre + rt + "i", kind: "imag" };
  }
  const IV = (lo, loIn, hi, hiIn) => ({ lo, loIn: isFinite(lo) && !!loIn, hi, hiIn: isFinite(hi) && !!hiIn });
  const FLIP = { ">": "<", "<": ">", ">=": "<=", "<=": ">=", "=": "=" };
  const OPS = { ">": ">", ">=": "≥", "<": "<", "<=": "≤" };
  const half = (t, op) => (op === ">" ? IV(t, false, Inf) : op === ">=" ? IV(t, true, Inf) : op === "<" ? IV(-Inf, false, t, false) : IV(-Inf, false, t, true));
  // a(x−p)(x−q) op 0 (p < q)
  function qsol(p, q, op, a = 1) {
    if (a < 0) op = FLIP[op];
    if (op === ">") return [IV(-Inf, false, p, false), IV(q, false, Inf)];
    if (op === ">=") return [IV(-Inf, false, p, true), IV(q, true, Inf)];
    if (op === "<") return [IV(p, false, q, false)];
    return [IV(p, true, q, true)];
  }
  // a x + b op c
  const lsol = (a, b, op, c) => [half((c - b) / a, a < 0 ? FLIP[op] : op)];
  function inter(A, B) {
    const out = [];
    A.forEach(a => B.forEach(b => {
      let lo, loIn, hi, hiIn;
      if (a.lo > b.lo) { lo = a.lo; loIn = a.loIn; } else if (a.lo < b.lo) { lo = b.lo; loIn = b.loIn; } else { lo = a.lo; loIn = a.loIn && b.loIn; }
      if (a.hi < b.hi) { hi = a.hi; hiIn = a.hiIn; } else if (a.hi > b.hi) { hi = b.hi; hiIn = b.hiIn; } else { hi = a.hi; hiIn = a.hiIn && b.hiIn; }
      if (lo < hi || (lo === hi && loIn && hiIn)) out.push(IV(lo, loIn, hi, hiIn));
    }));
    return out.sort((x, y) => x.lo - y.lo);
  }
  function ineqStr(L, v = "x") {
    if (!L.length) return "해는 없다";
    if (L.length === 1 && !isFinite(L[0].lo) && !isFinite(L[0].hi)) return "모든 실수";
    if (L.length === 2 && !isFinite(L[0].lo) && !isFinite(L[1].hi) && L[0].hi === L[1].lo && !L[0].hiIn && !L[1].loIn) return `${v} ≠ ${numS(L[0].hi)} 인 모든 실수`;
    return L.map(I => {
      if (I.lo === I.hi) return `${v} = ${numS(I.lo)}`;
      if (!isFinite(I.lo)) return `${v} ${I.hiIn ? "≤" : "<"} ${numS(I.hi)}`;
      if (!isFinite(I.hi)) return `${v} ${I.loIn ? "≥" : ">"} ${numS(I.lo)}`;
      return `${numS(I.lo)} ${I.loIn ? "≤" : "<"} ${v} ${I.hiIn ? "≤" : "<"} ${numS(I.hi)}`;
    }).join(" 또는 ");
  }
  const rv = t => { const v = ev(parse(t), {}); if (!isFinite(v)) throw new Error(`'${t}' 를 수로 읽지 못했어요`); return v; };
  function parseIneq(raw, v) {
    const s = String(raw).replace(/\s+/g, "").replace(/[−–]/g, "-").replace(/≤|=</g, "<=").replace(/≥|=>/g, ">=").replace(/≠|<>/g, "!=");
    if (!s) throw new Error("답을 적어 주세요");
    if (/없/.test(s)) return [];
    const ne = s.match(/!=([-0-9.\/√()]+)/);
    if (ne) { const a = rv(ne[1]); return [IV(-Inf, false, a, false), IV(a, false, Inf)]; }
    if (/모든(실)?수/.test(s)) return [IV(-Inf, false, Inf, false)];
    return s.split(/또는|or|,|\|/).filter(Boolean).map(pt => {
      const tk = pt.split(/(<=|>=|<|>|=)/);
      if (tk.length === 3) {
        let [L, op, Rr] = tk;
        if (Rr === v && L !== v) { [L, Rr] = [Rr, L]; op = FLIP[op]; }
        if (L !== v) throw new Error(`${v} 를 넣어 써 주세요 (예: ${v} > 2)`);
        const a = rv(Rr);
        return op === "=" ? IV(a, true, a, true) : half(a, op);
      }
      if (tk.length === 5 && tk[2] === v) {
        const A = rv(tk[0]), B = rv(tk[4]), o1 = tk[1], o2 = tk[3];
        if (o1[0] === "<" && o2[0] === "<") return IV(A, o1 === "<=", B, o2 === "<=");
        if (o1[0] === ">" && o2[0] === ">") return IV(B, o2 === ">=", A, o1 === ">=");
      }
      throw new Error("부등식을 읽지 못했어요 (예: -2 < x ≤ 3)");
    }).sort((a, b) => a.lo - b.lo);
  }
  function sameIv(A, B, flags) {
    if (A.length !== B.length) return false;
    const eqv = (x, y) => (!isFinite(x) && !isFinite(y) && Math.sign(x) === Math.sign(y)) || close(x, y);
    return A.every((a, k) => { const b = B[k]; return eqv(a.lo, b.lo) && eqv(a.hi, b.hi) && (!flags || (a.loIn === b.loIn && a.hiIn === b.hiIn)); });
  }
  const dedupe = L => L.filter((v, k) => L.findIndex(w => closeC(v, w)) === k);
  const splitPM = s => { const k = s.indexOf("±"); return k < 0 ? [s] : [s.slice(0, k) + "+" + s.slice(k + 1), s.slice(0, k) + "-" + s.slice(k + 1)]; };
  function checkSet(f, raw) {
    const s = String(raw).replace(/\s+/g, "").replace(/[a-z]=/g, "").replace(/[−–]/g, "-");
    if (!s) return { ok: false, bad: true, msg: "답을 적어 주세요" };
    let got;
    try { got = dedupe(s.split(/,|또는|or|;/).filter(Boolean).flatMap(splitPM).map(t => evC(parse(t), {}))); } catch (e) { return { ok: false, bad: true, msg: e.message }; }
    if (got.some(v => !isFinite(v[0]) || !isFinite(v[1]))) return { ok: false, bad: true, msg: "수로 읽지 못한 값이 있어요" };
    const exp = dedupe(f.vals);
    const right = got.filter(v => exp.some(w => closeC(v, w))).length;
    if (right === exp.length && got.length === exp.length) return { ok: true };
    if (right === got.length && got.length < exp.length) return { ok: false, near: true, msg: `맞는 근이에요! 그런데 근이 더 있어요. 모두 ${exp.length}개예요.` };
    return { ok: false, msg: right ? `${right}개는 맞았어요. 근이 아닌 값이 섞여 있어요.` : "" };
  }
  function checkPairs(f, raw) {
    const s = String(raw).replace(/\s+/g, "").replace(/[−–]/g, "-");
    const m = [...s.matchAll(/\(([^()]*?),([^()]*?)\)/g)];
    if (!m.length) return { ok: false, bad: true, msg: "(x, y) 꼴로 적어 주세요. 여러 개면 쉼표로: (1, 2), (2, 1)" };
    let got;
    try { got = dedupe(m.map(x => [rv(x[1]), rv(x[2])])); } catch (e) { return { ok: false, bad: true, msg: e.message }; }
    const exp = dedupe(f.vals);
    const right = got.filter(v => exp.some(w => closeC(v, w))).length;
    if (right === exp.length && got.length === exp.length) return { ok: true };
    if (right === got.length && got.length < exp.length) return { ok: false, near: true, msg: `맞는 해예요! 해가 더 있어요. 모두 ${exp.length}쌍이에요.` };
    return { ok: false, msg: right ? `${right}쌍은 맞았어요.` : "" };
  }
  function checkIneq(f, raw) {
    let got;
    try { got = parseIneq(raw, f.var || "x"); } catch (e) { return { ok: false, bad: true, msg: e.message }; }
    if (sameIv(got, f.v, true)) return { ok: true };
    if (sameIv(got, f.v, false)) return { ok: false, near: true, msg: "범위는 맞아요! 경계값을 포함하는지(≤ 인지 < 인지) 다시 볼까요?" };
    return { ok: false };
  }

  function checkMat(f, raw) {
    const s = String(raw || "").replace(/\s+/g, "").replace(/^M\{|\}$/g, "").replace(/[−–]/g, "-");
    const rows = s.split(";").map(r => r.split(","));
    if (rows.length !== f.v.length || rows.some(r => r.length !== f.v[0].length) || rows.flat().some(x => x === "")) return { ok: false, bad: true, msg: "빈 칸을 모두 채워 주세요" };
    let wrong = 0;
    try { rows.forEach((r, a) => r.forEach((x, b) => { if (!close(rv(x), f.v[a][b])) wrong++; })); } catch (e) { return { ok: false, bad: true, msg: e.message }; }
    return wrong ? { ok: false, msg: `${f.v.length * f.v[0].length}칸 중 ${wrong}칸이 달라요.` } : { ok: true };
  }

  // 한 칸 채점 → { ok, near, msg }
  function check(f, raw) {
    if (f.kind === "choice") return raw ? { ok: raw === f.opts[f.v] } : { ok: false, bad: true, msg: "하나를 골라 주세요" };
    if (f.kind === "set") return checkSet(f, raw);
    if (f.kind === "pairs") return checkPairs(f, raw);
    if (f.kind === "ineq") return checkIneq(f, raw);
    if (f.kind === "mat") return checkMat(f, raw);
    let n;
    try { n = parse(raw); } catch (e) { return { ok: false, bad: true, msg: e.message }; }
    try {
      if (f.kind === "cx") {
        if (some(n, x => x.t === "var" && x.n !== "i")) return { ok: false, near: true, msg: "i 말고 다른 문자는 쓰지 않아요" };
        if (!closeC(evC(n, {}), f.v)) return { ok: false };
        if (hasPar(n) || termCount(n) > 2 || some(n, x => x.t === "pow" && some(x.b, y => y.t === "var")) || some(n, x => x.t === "sqrt" && evC(x.a, {})[0] < 0))
          return { ok: false, near: true, msg: "값은 맞아요! i^2 = -1 을 써서 a + bi 꼴로 정리해 볼까요?" };
        return { ok: true };
      }
      if (f.kind === "num") {
        if (hasVar(n)) return { ok: false, near: true, msg: "숫자로 답해 주세요" };
        const v = ev(n, {});
        if (!isFinite(v) && closeC(evC(n, {}), [f.v, 0])) return { ok: false, near: true, msg: "값은 맞아요! √(음수) 는 i 로 바꿔서 끝까지 계산해 볼까요?" };
        return { ok: close(v, f.v) };
      }
      const exp = expectedFn(f);
      for (let k = 0; k < 7; k++) {
        const env = { x: (R.rnd() * 2 + 0.31) * (k % 2 ? -1 : 1), y: (R.rnd() * 2 + 0.47) * (k % 3 ? 1 : -1) };
        if (!close(ev(n, env), exp(env))) return { ok: false };
      }
      if (f.form === "expand") {
        if (hasPar(n)) return { ok: false, near: true, msg: "값은 맞아요! 괄호를 풀어서 전개한 꼴로 써 볼까요?" };
        if (f.terms && termCount(n) > f.terms) return { ok: false, near: true, msg: "값은 맞아요! 같은 차수의 항끼리 정리해 볼까요?" };
      }
      if (f.form === "factor" && factorCount(n) < f.factors) return { ok: false, near: true, msg: "값은 맞아요! 더 인수분해할 수 있어요. 괄호 안을 다시 살펴볼까요?" };
      return { ok: true };
    } catch (e) { return { ok: false, bad: true, msg: e.message }; }
  }

  // ---------- 보이기 ----------
  const mxHtml = (body, blank) => { const rows = body.split(";").map(r => r.split(",")); const c = rows[0].length; return `<span class="mx" style="grid-template-columns:repeat(${c},auto)">${rows.flat().map(v => `<span>${blank ? "" : v.trim()}</span>`).join("")}</span>`; };
  const fmt = s => esc(s).replace(/M\{([^{}]*)\}/g, (m, b) => mxHtml(b)).replace(/(^|[^A-Za-z0-9])(\d+|n)([PC])(\d+|r)(?![A-Za-z0-9])/g, "$1<sub>$2</sub>$3<sub>$4</sub>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>").replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/\^(-?\d+)/g, "<sup>$1</sup>").replace(/\n/g, "<br>");
  const fieldShow = f => (f.show != null ? f.show : f.kind === "num" ? String(f.v) : f.p ? P.str(f.p) : f.e);
  // 정답지 풀이: 답을 되풀이하기만 하는 마지막 힌트는 빼고, 과정이 있는 것만
  const keyNote = p => {
    const t = p.sol || (p.hints && p.hints[2]) || "";
    const worth = p.sol || p.tag === "생각 문제" || /→|f\(|\d\s*[+\-×]\s*\d.*=/.test(t);
    return t && worth ? `<div class="note">${fmt(t)}</div>` : "";
  };

  window.MATHLIB = { P, X, Y, C, lin, F, frac, xm, sg, ri, nz, pick, gcd, parse, check, fmt, numS, cxStr, cmul, sqrtSimp, rootsQ, IV, qsol, lsol, inter, ineqStr, OPS, Inf };

  // ---------- 영역 (자료 파일은 들어갈 때만) ----------
  const AREAS = [
    { id: "p1", n: "①", title: "다항식", file: "math/p1-poly.js?v=1", open: true },
    { id: "p2", n: "②", title: "방정식과 부등식", file: "math/p2-eq.js?v=1", open: true },
    { id: "p3", n: "③", title: "경우의 수", file: "math/p3-count.js?v=1", open: true },
    { id: "p4", n: "④", title: "행렬", file: "math/p4-matrix.js?v=1", open: true }
  ];
  window.MATH_AREAS = window.MATH_AREAS || {};
  const areaP = {};
  function needArea(id) {
    const a = AREAS.find(x => x.id === id);
    if (!a || !a.file) return Promise.reject(new Error("area"));
    if (window.MATH_AREAS[id]) return Promise.resolve(window.MATH_AREAS[id]);
    if (!areaP[id]) areaP[id] = new Promise((ok, no) => {
      const sc = document.createElement("script"); sc.src = a.file;
      sc.onload = () => (window.MATH_AREAS[id] ? ok(window.MATH_AREAS[id]) : no(new Error("empty")));
      sc.onerror = () => { sc.remove(); delete areaP[id]; no(new Error(a.file)); };
      document.body.appendChild(sc);
    });
    return areaP[id];
  }
  const allLoaded = () => Promise.all(AREAS.filter(a => a.open).map(a => needArea(a.id)));
  const unitOf = uid => { for (const k in window.MATH_AREAS) { const u = window.MATH_AREAS[k].units.find(x => x.id === uid); if (u) return u; } return null; };
  const areaOfUnit = uid => (uid.match(/^(p\d)/) || [])[1];
  function withUnit(uid, fn) {
    const aid = areaOfUnit(uid || "");
    h(`<div class="empty">불러오는 중이에요…</div>`);
    needArea(aid).then(() => { const u = unitOf(uid); if (!u) return go("math"); try { fn(u); } catch (e) { console.error(e); h(`<div class="empty">화면을 그리다 문제가 생겼어요: ${esc(e.message)}<br><br><button class="btn coral" id="retry">다시 시도</button></div>`); on("#retry", "click", () => { Q = null; withUnit(uid, fn); }); window.__mathErr = e.stack; } },
      () => { h(`<div class="empty">불러오지 못했어요. 인터넷 연결을 확인해 주세요.<br><br><button class="btn coral" id="retry">다시 시도</button></div>`); on("#retry", "click", () => withUnit(uid, fn)); });
  }

  // ---------- 튜터 (영어 화상 수업과 같은 퓨어데이 캐릭터) ----------
  const TUTORS = [
    { id: "areum", name: "조아름", tag: "천천히, 한국어로 친절하게" },
    { id: "mirae", name: "이미래", tag: "또래 선생님처럼 같이 풀어요" },
    { id: "mia", name: "김미아", tag: "차분하게 핵심만" },
    { id: "michael", name: "마이클 하트", tag: "활발한 코치" },
    { id: "ollet", name: "올렛", tag: "따뜻하게 기다려 줘요" },
    { id: "lena", name: "레나 바그너", tag: "꼼꼼하게 한 단계씩" },
    { id: "caitlin", name: "캐털린", tag: "실수를 같이 진단해요" }
  ];
  const face = t => `media/tutors/${t.id}/face.jpg?v=15`;
  const LINES = {
    ok: ["맞았어! 어떻게 생각했는지 말로 한번 설명해 볼래?", "정확해! 다음 문제에도 같은 방법이 통할까?", "좋아, 바로 그거야.", "잘했어! 어느 부분이 제일 헷갈렸어?"],
    wrong: ["음, 어디서부터 달라졌을까? 한 줄씩 다시 볼까?", "아깝다! 부호랑 계수를 하나씩 확인해 볼래?", "괜찮아, 틀린 데서 배우는 거야. 힌트를 하나 열어 볼까?"],
    hint: "힌트는 질문부터 열려. 먼저 스스로 생각해 보고, 그래도 막히면 다음 힌트!",
    pass: "이 단계 통과! 다음 단계가 열렸어.",
    fail: n => `이번엔 혼자서 ${n}개 맞혔어. 새 문제로 한 번 더 해 볼까?`
  };
  const pickL = a => a[Math.floor(Math.random() * a.length)];

  // ---------- 기록 (아이마다) ----------
  function MS() {
    const k = kid();
    S.math = S.math || {};
    const m = S.math[k.id] = S.math[k.id] || {};
    m.tutor = m.tutor || "areum"; m.prog = m.prog || {}; m.log = m.log || [];
    return m;
  }
  const tutorNow = () => TUTORS.find(t => t.id === MS().tutor) || TUTORS[0];
  const progOf = uid => { const m = MS(); return (m.prog[uid] = m.prog[uid] || { pass: {}, done: {} }); };
  const LV = [1, 2, 3, 4, 5];
  const isOpen = (uid, lv) => {
    const g = progOf(uid);
    if (MS().unlock || lv === "pre" || lv === 1) return true;
    if (lv === "think") return !!g.pass[5];
    return !!g.pass[lv - 1];
  };
  const lvName = (u, lv) => (lv === "pre" ? "중3 연결 확인" : lv === "think" ? "생각 문제" : `Lv${lv} · ${u.levels[lv - 1].name}`);
  const lvBadge = lv => (lv === "pre" ? "🔗" : lv === "think" ? "🧩" : `Lv${lv}`);
  const DIFF = { 1: "쉬움", 2: "쉬움+", 3: "보통", 4: "어려움", 5: "어려움+" };

  function tutorBox(text, mood) {
    const t = tutorNow();
    return `<div class="m-tutor ${mood || ""}"><img src="${face(t)}" alt="" loading="lazy"><div class="m-bub"><b>${esc(t.name)}</b><span>${text}</span></div></div>`;
  }

  // ---------- 답 칸 모양 ----------
  const PH = {
    poly: "식 (예: x^2 - 3x + 2)", num: "숫자 (분수 3/2, 루트 √2)", cx: "a + bi 꼴 (예: 3 - 2i)",
    set: "근을 쉼표로 (예: 2, -3 또는 1 ± √2)", pairs: "(x, y) 를 쉼표로 (예: (1, 2), (2, 1))",
    ineq: "예: -2 < x ≤ 3 / x < 1 또는 x > 4 / 모든 실수 / 해는 없다", mat: ""
  };
  const KEYS = {
    poly: ["x", "y", "^2", "^3", "^", "(", ")", "+", "-", "/"], num: ["√", "(", ")", "-", "/", "!"],
    cx: ["i", "√", "^", "(", ")", "+", "-", "/"], set: ["±", "√", "i", ", ", "(", ")", "+", "-", "/"],
    pairs: ["(", ")", ", ", "√", "-", "/"], ineq: ["<", "≤", ">", "≥", " 또는 ", "-", "/", "√"], mat: ["-", "/"]
  };
  const KEYLAB = { "^2": "x²", "^3": "x³", "-": "−", ", ": "," };
  function keysFor(p) {
    const out = [];
    p.fields.forEach(f => { if (f.kind === "ineq") out.push(f.var || "x"); (KEYS[f.kind] || []).forEach(k => out.push(k)); });
    return [...new Set(out)];
  }

  // ---------- 문제 만들기 ----------
  function makeSet(u, lv, count) {
    if (lv === "think") return u.think.map(p => Object.assign({ tag: "생각 문제" }, p));
    const gens = lv === "pre" ? u.pre.gens : u.levels[lv - 1].gens;
    const out = [], seen = new Set();
    for (let tries = 0; out.length < count && tries < count * 30; tries++) {
      const g = gens[(out.length + tries) % gens.length];
      const p = g();
      if (seen.has(p.q)) continue;
      seen.add(p.q); out.push(p);
    }
    return out;
  }

  // ---------- #math : 수학 홈 ----------
  routes.math = () => {
    top("수학 · 고1 공통수학1 예습", true);
    h(`<div class="empty">불러오는 중이에요…</div>`);
    allLoaded().then(paintHome).catch(() => paintHome());
  };
  function paintHome() {
    const t = tutorNow();
    const units = AREAS.map(a => {
      const data = window.MATH_AREAS[a.id];
      if (!a.open || !data) return `<div class="card m-area off"><h3>${a.n} ${esc(a.title)}</h3><p class="note">다음 영역 — 가족 시험 뒤에 열려요</p></div>`;
      return `<div class="card m-area"><h3>${a.n} ${esc(a.title)}</h3>${data.units.map(u => {
        const g = progOf(u.id);
        const dots = ["pre", ...LV, "think"].map(lv => {
          const st = lv === "pre" ? (g.done.pre ? "ok" : "") : lv === "think" ? (g.done.think ? "ok" : "") : (g.pass[lv] ? "ok" : isOpen(u.id, lv) ? "now" : "");
          return `<i class="${st}">${lvBadge(lv)}</i>`;
        }).join("");
        return `<button class="m-unit" data-u="${u.id}"><b>${esc(u.title)}</b><span class="m-dots">${dots}</span></button>`;
      }).join("")}</div>`;
    }).join("");
    h(`
      <div class="m-tutor-pick card"><img src="${face(t)}" alt=""><div><b>오늘의 수학 튜터 · ${esc(t.name)}</b><br><span class="note">${esc(t.tag)}</span></div><button class="btn ghost small" id="tchange">바꾸기</button></div>
      <div id="tgrid" class="m-tgrid" hidden>${TUTORS.map(x => `<button data-t="${x.id}" class="${x.id === t.id ? "on" : ""}"><img src="${face(x)}" alt=""><span>${esc(x.name)}</span></button>`).join("")}</div>
      <p class="lead">단원마다 <b>🔗 중3 연결 확인 → 📘 개념 → Lv1(쉬움) ~ Lv5(어려움) → 🧩 생각 문제</b> 순서로 올라가요. 힌트 없이 5문제 중 4문제를 맞히면 다음 단계가 열려요.</p>
      ${units}
      <div class="menu">
        <button class="tile" data-go="mprint"><span class="ic">🖨️</span><b>문제지 만들기</b><span>단원·단계를 골라 종이로 · PDF 저장</span></button>
        <button class="tile" data-go="mathp"><span class="ic">👪</span><b>부모님 보기</b><span>정답률 · 막힌 단계 · 틀린 문제</span></button>
      </div>`);
    on("#tchange", "click", () => { $view.querySelector("#tgrid").hidden = !$view.querySelector("#tgrid").hidden; });
    on("[data-t]", "click", e => { MS().tutor = e.currentTarget.dataset.t; save(); paintHome(); toast(`${tutorNow().name} 튜터와 함께해요`); });
    on(".m-unit", "click", e => go("mu/" + e.currentTarget.dataset.u));
    on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
  }

  // ---------- #mu/<단원> ----------
  routes.mu = uid => withUnit(uid, u => {
    top(u.title, true);
    const g = progOf(u.id);
    const row = (lv, href, label, sub) => {
      const open = isOpen(u.id, lv);
      const st = lv === "pre" || lv === "think" ? (g.done[lv] ? "✅" : "") : (g.pass[lv] ? "✅" : "");
      const lock = open ? "" : `<span class="note">🔒 ${lv === "think" ? "Lv5 통과 뒤" : `Lv${lv - 1} 통과 뒤`}</span>`;
      return `<button class="m-step ${open ? "" : "locked"}" ${open ? `data-go="${href}"` : "disabled"}><span class="m-b">${lvBadge(lv)}</span><div><b>${esc(label)}</b> ${st}<br><span class="note">${esc(sub)}</span> ${lock}</div></button>`;
    };
    h(`
      ${tutorBox(fmt(u.open))}
      <div class="m-steps">
        ${row("pre", `mq/${u.id}.pre`, "중3 연결 확인", "3문제 · 고1 공부의 바탕을 확인해요")}
        <button class="m-step" data-go="mk/${u.id}.0"><span class="m-b">📘</span><div><b>개념 카드</b><br><span class="note">${u.cards.length}장 · 예시 먼저, 규칙은 뒤에</span></div></button>
        ${LV.map(lv => row(lv, `mq/${u.id}.${lv}`, `Lv${lv} · ${u.levels[lv - 1].name}`, `${DIFF[lv]} · 5문제`)).join("")}
        ${row("think", `mq/${u.id}.think`, "생각 문제", `가장 어려워요 · ${u.think.length}문제 · 힌트 3단계`)}
      </div>
      <button class="btn ghost block" id="memo">📒 막힌 곳 기록하기</button>`);
    on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
    on("#memo", "click", () => { try { sessionStorage.setItem("tt-prob", `[수학] ${u.title}`); } catch (e) { /* 무시 */ } go("write"); });
  });

  // ---------- #mk/<단원>.<번호> : 개념 카드 ----------
  routes.mk = arg => {
    const [uid, n] = String(arg || "").split(".");
    withUnit(uid, u => {
      const i = Math.max(0, Math.min(u.cards.length - 1, +n || 0)), c = u.cards[i];
      top(`개념 ${i + 1}/${u.cards.length}`, true);
      h(`
        <div class="card m-card"><h3>📘 ${esc(c.t)}</h3><div class="m-cardb">${fmt(c.b)}</div>${c.ex ? `<div class="m-ex"><b>예</b> ${fmt(c.ex)}</div>` : ""}</div>
        ${c.ask ? tutorBox(fmt(c.ask)) : ""}
        <div class="row2">
          <button class="btn ghost" id="prev" ${i === 0 ? "disabled" : ""}>‹ 앞 카드</button>
          ${i < u.cards.length - 1 ? `<button class="btn coral" id="next">다음 카드 ›</button>` : `<button class="btn coral" id="start">Lv1 연습 시작</button>`}
        </div>`);
      on("#prev", "click", () => go(`mk/${uid}.${i - 1}`));
      on("#next", "click", () => go(`mk/${uid}.${i + 1}`));
      on("#start", "click", () => go(`mq/${uid}.1`));
    });
  };

  // ---------- #mq/<단원>.<단계> : 문제 풀기 ----------
  let Q = null;
  routes.mq = arg => {
    const [uid, lvs] = String(arg || "").split(".");
    const lv = lvs === "pre" || lvs === "think" ? lvs : Math.max(1, Math.min(5, +lvs || 1));
    withUnit(uid, u => {
      if (!isOpen(uid, lv)) return go("mu/" + uid);
      if (!Q || Q.uid !== uid || Q.lv !== lv || Q.finished) {
        Q = { uid, lv, list: makeSet(u, lv, lv === "pre" ? 3 : 5), i: 0, res: [] };
      }
      paintQ(u);
    });
  };
  function paintQ(u) {
    const p = Q.list[Q.i];
    if (!p) return paintEnd(u);
    const st = Q.res[Q.i] || (Q.res[Q.i] = { tries: 0, hints: 0, ok: false, shown: false, given: [], lim: p.fields.some(f => f.kind === "choice") ? 1 : 2 });
    top(`${lvName(u, Q.lv)} · ${Q.i + 1}/${Q.list.length}`, true);
    const say = Q.say || (Q.i === 0 ? `${lvName(u, Q.lv)} 시작해 볼까? 천천히 해도 돼.` : "다음 문제야. 앞에서 쓴 방법을 떠올려 봐.");
    const done = st.ok || st.shown;
    h(`
      <div class="m-prog">${Q.list.map((_, j) => `<i class="${Q.res[j] ? (Q.res[j].ok && !Q.res[j].hints && !Q.res[j].shown ? "ok" : Q.res[j].ok || Q.res[j].shown ? "mid" : "") : ""} ${j === Q.i ? "cur" : ""}"></i>`).join("")}</div>
      ${tutorBox(esc(say), Q.mood)}
      <div class="card m-q"><div class="note">${esc(p.tag || "")}${p.diff ? ` · ${esc(p.diff)}` : ""}</div><div class="m-qt">${fmt(p.q)}</div></div>
      <div class="card">
        ${p.fields.map((f, j) => f.kind === "mat"
          ? `<div class="f m-f">${f.label ? `<span class="m-lab">${fmt(f.label)} =</span>` : ""}<div class="m-mat" style="grid-template-columns:repeat(${f.v[0].length},1fr)">${f.v.map((row, a) => row.map((_, b) => { const g = (st.given[j] || "").split(";")[a]; const val = g ? (g.split(",")[b] || "") : ""; return `<input class="m-cell" data-j="${j}" data-r="${a}" data-c="${b}" value="${esc(val)}" autocomplete="off" inputmode="text" ${done ? "readonly" : ""} aria-label="${a + 1}행 ${b + 1}열">`; }).join("")).join("")}</div><input type="hidden" class="m-in" data-j="${j}" value="${esc(st.given[j] || "")}"></div>`
          : f.kind === "choice"
          ? `<div class="f m-f">${f.label ? `<span class="m-lab">${fmt(f.label)}</span>` : ""}<div class="m-choice">${f.opts.map(o => `<button data-c="${j}" data-o="${esc(o)}" class="${st.given[j] === o ? "on" : ""}" ${done ? "disabled" : ""}>${fmt(o)}</button>`).join("")}</div><input type="hidden" class="m-in" data-j="${j}" value="${esc(st.given[j] || "")}"></div>`
          : `<label class="f m-f">${f.label ? `<span class="m-lab">${fmt(f.label)} =</span>` : ""}<input class="m-in" data-j="${j}" value="${esc(st.given[j] || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" ${done ? "readonly" : ""} placeholder="${esc(PH[f.kind] || PH.poly)}"><span class="m-pre" data-p="${j}"></span></label>`).join("")}
        ${done || p.fields.every(f => f.kind === "choice") ? "" : `<div class="m-keys">${keysFor(p).map(k => `<button data-k="${esc(k)}">${KEYLAB[k] || esc(k.trim())}</button>`).join("")}<button data-k="⌫">⌫</button></div>`}
        <div class="m-msg" id="msg">${esc(Q.msg || "")}</div>
        ${done ? `<div class="m-sol"><b>${st.ok ? "정답" : "풀이"}</b> ${p.fields.map(f => `${f.label ? fmt(f.label) + " = " : ""}${fmt(fieldShow(f))}`).join(" , ")}${p.sol ? `<div class="note" style="margin-top:6px">${fmt(p.sol)}</div>` : ""}</div>` : ""}
        <div class="m-hints">${(p.hints || []).slice(0, st.hints).map((x, j) => `<div class="m-hint"><b>${["🤔 질문", "💡 실마리", "📝 풀이"][j] || "힌트"}</b> ${fmt(x)}</div>`).join("")}</div>
        <div class="row2">
          ${done ? `<button class="btn coral block" id="nx">${Q.i < Q.list.length - 1 ? "다음 문제 ›" : "결과 보기"}</button>`
            : `<button class="btn ghost" id="hint" ${st.hints >= (p.hints || []).length ? "disabled" : ""}>힌트 (${st.hints}/${(p.hints || []).length})</button><button class="btn coral" id="chk">확인</button>`}
        </div>
        ${!done && (st.tries >= 2 || st.hints >= (p.hints || []).length) ? `<button class="btn ghost small block" id="give" style="margin-top:8px">풀이 보고 넘어가기</button>` : ""}
      </div>`);
    Q.msg = ""; Q.say = ""; Q.mood = "";
    let last = $view.querySelector(".m-in:not([type=hidden]), .m-cell");
    const syncMat = j => { const cells = [...$view.querySelectorAll(`.m-cell[data-j="${j}"]`)], R = Math.max(...cells.map(c => +c.dataset.r)) + 1; const rows = []; for (let a = 0; a < R; a++) rows.push(cells.filter(c => +c.dataset.r === a).map(c => c.value.trim()).join(",")); $view.querySelector(`.m-in[data-j="${j}"]`).value = rows.join(";"); };
    $view.querySelectorAll(".m-cell").forEach(el => { el.addEventListener("focus", () => { last = el; }); el.addEventListener("input", () => syncMat(el.dataset.j)); el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const b = $view.querySelector("#chk"); if (b) b.click(); } }); });
    on("[data-c]", "click", e => {
      const b = e.currentTarget, j = b.dataset.c;
      $view.querySelector(`.m-in[data-j="${j}"]`).value = b.dataset.o;
      $view.querySelectorAll(`[data-c="${j}"]`).forEach(x => x.classList.toggle("on", x === b));
    });
    const prev = el => { const pv = $view.querySelector(`[data-p="${el.dataset.j}"]`); if (!pv) return; try { pv.innerHTML = el.value.trim() ? "→ " + fmt(el.value.replace(/\*/g, "×")) : ""; } catch (e) { pv.textContent = ""; } };
    $view.querySelectorAll(".m-in:not([type=hidden])").forEach(el => { el.addEventListener("focus", () => { last = el; }); el.addEventListener("input", () => prev(el)); prev(el); el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const b = $view.querySelector("#chk"); if (b) b.click(); } }); });
    on("[data-k]", "click", e => {
      e.preventDefault(); if (!last) return;
      const k = e.currentTarget.dataset.k, el = last, a = el.selectionStart ?? el.value.length, b = el.selectionEnd ?? el.value.length;
      if (k === "⌫") { const s2 = a === b ? Math.max(0, a - 1) : a; el.value = el.value.slice(0, s2) + el.value.slice(b); el.setSelectionRange(s2, s2); } else { el.value = el.value.slice(0, a) + k + el.value.slice(b); el.setSelectionRange(a + k.length, a + k.length); }
      el.focus(); el.classList.contains("m-cell") ? syncMat(el.dataset.j) : prev(el);
    });
    on("#hint", "click", () => { keep(); st.hints++; Q.say = st.hints === 1 ? LINES.hint : "다음 힌트야. 여기서 한 번 더 생각해 봐."; paintQ(u); });
    on("#chk", "click", () => {
      keep();
      const rs = p.fields.map((f, j) => check(f, st.given[j] || ""));
      const bad = rs.find(r => r.bad);
      if (bad) { Q.msg = bad.msg; return paintQ(u); }
      st.tries++;
      if (rs.every(r => r.ok)) { st.ok = true; Q.say = pickL(LINES.ok); Q.mood = "happy"; logQ(u, p, st); }
      else { const near = rs.find(r => r.near); Q.msg = near ? near.msg : p.fields.length > 1 ? `${rs.filter(r => r.ok).length}/${rs.length}칸 맞았어요.` : ""; Q.say = near ? "거의 다 왔어! 꼴만 다듬으면 돼." : pickL(LINES.wrong); }
      paintQ(u);
    });
    on("#give", "click", () => { keep(); st.shown = true; st.hints = (p.hints || []).length; Q.say = "괜찮아. 풀이를 천천히 읽고, 다음 문제에서 다시 해 보자."; logQ(u, p, st); paintQ(u); });
    on("#nx", "click", () => { Q.i++; paintQ(u); });
    function keep() { $view.querySelectorAll(".m-in").forEach(el => { st.given[+el.dataset.j] = el.value; }); }
  }
  const solo = r => r && r.ok && !r.hints && !r.shown && r.tries <= (r.lim || 2);
  function logQ(u, p, st) {
    const m = MS();
    m.log.push({ at: Date.now(), u: u.id, lv: Q.lv, tag: p.tag || "", q: p.q, ok: solo(st), tries: st.tries, hints: st.hints, shown: st.shown, given: st.given.slice(), ans: p.fields.map(f => fieldShow(f)) });
    if (m.log.length > 600) m.log.splice(0, m.log.length - 600);
    save();
  }
  function paintEnd(u) {
    const g = progOf(u.id);
    const n = Q.res.filter(solo).length, total = Q.list.length;
    let passed = false;
    if (!Q.finished) {
      Q.finished = true;
      if (Q.lv === "pre" || Q.lv === "think") g.done[Q.lv] = true;
      else if (n >= 4) g.pass[Q.lv] = true;
      save();
    }
    if (typeof Q.lv === "number") passed = n >= 4;
    const preWeak = Q.lv === "pre" && n < 2;
    top(`${lvName(u, Q.lv)} · 결과`, true);
    const say = Q.lv === "pre" ? (preWeak ? "중3 내용이 조금 흔들려. 아래 복습 카드를 먼저 보고 가자!" : "바탕이 튼튼해! 개념 카드로 가 볼까?")
      : Q.lv === "think" ? "생각 문제까지 끝냈어! 오늘 제일 오래 붙잡은 문제가 뭐였어?" : passed ? LINES.pass : LINES.fail(n);
    const nextLv = typeof Q.lv === "number" && Q.lv < 5 ? Q.lv + 1 : Q.lv === 5 ? "think" : null;
    h(`
      ${tutorBox(esc(say), passed || (Q.lv === "pre" && !preWeak) ? "happy" : "")}
      <div class="card"><h3>혼자 맞힌 문제 ${n} / ${total}</h3>
        ${Q.list.map((p, j) => { const r = Q.res[j] || {}; return `<div class="m-rrow"><span>${solo(r) ? "✅" : r.ok ? "🟡" : "❌"}</span><span>${fmt(p.q.length > 60 ? p.q.slice(0, 60) + "…" : p.q)}</span></div>`; }).join("")}
        <p class="note">✅ 힌트 없이 맞힘 · 🟡 힌트를 보고 맞힘 · ❌ 풀이를 봄</p></div>
      ${preWeak ? `<div class="card m-card"><h3>🔁 중3 복습 카드</h3><div class="m-cardb">${fmt(u.pre.review)}</div></div>` : ""}
      <div class="menu">
        ${typeof Q.lv === "number" && !passed ? `<button class="tile wide main" id="again"><span class="ic">🔄</span><div><b>새 문제로 다시</b><br><span>힌트 없이 4문제를 맞히면 통과</span></div></button>` : ""}
        ${Q.lv === "pre" ? `<button class="tile wide main" data-go="mk/${u.id}.0"><span class="ic">📘</span><div><b>개념 카드 보기</b><br><span>${u.cards.length}장</span></div></button>` : ""}
        ${passed && nextLv ? `<button class="tile wide main" data-go="mq/${u.id}.${nextLv}"><span class="ic">⬆️</span><div><b>${nextLv === "think" ? "🧩 생각 문제로" : `Lv${nextLv} 로 올라가기`}</b><br><span>${nextLv === "think" ? "가장 어려운 문제들" : DIFF[nextLv]}</span></div></button>` : ""}
        <button class="tile" data-go="mu/${u.id}"><span class="ic">📚</span><b>단원으로</b><span>단계 보기</span></button>
        <button class="tile" id="memo"><span class="ic">📒</span><b>막힌 곳 기록</b><span>틀린 문제를 기록에</span></button>
      </div>`);
    const lvKeep = Q.lv;
    on("#again", "click", () => { Q = null; routes.mq(`${u.id}.${lvKeep}`); });
    on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
    on("#memo", "click", () => {
      const miss = Q.list.filter((p, j) => !solo(Q.res[j])).map(p => p.q.replace(/\^(\d+)/g, "^$1")).slice(0, 3).join("\n");
      try { sessionStorage.setItem("tt-prob", `[수학] ${u.title} · ${lvName(u, Q.lv)}\n${miss}`); } catch (e) { /* 무시 */ }
      go("write");
    });
  }

  // ---------- #mathp : 부모님 보기 ----------
  routes.mathp = () => {
    top("부모님 보기 · 수학", true);
    h(`<div class="empty">불러오는 중이에요…</div>`);
    allLoaded().then(() => {
      const m = MS(), k = kid();
      const units = Object.values(window.MATH_AREAS).flatMap(a => a.units);
      const pct = (a, b) => (b ? Math.round(a / b * 100) + "%" : "-");
      const table = units.map(u => {
        const g = progOf(u.id);
        const rows = ["pre", ...LV, "think"].map(lv => {
          const L = m.log.filter(x => x.u === u.id && x.lv === lv);
          if (!L.length && !(lv !== "pre" && lv !== "think" && g.pass[lv])) return "";
          const st = lv === "pre" || lv === "think" ? (g.done[lv] ? "끝냄" : "") : g.pass[lv] ? "통과" : isOpen(u.id, lv) ? "도전 중" : "";
          return `<tr><td>${lvBadge(lv)}</td><td>${L.length}</td><td>${pct(L.filter(x => x.ok).length, L.length)}</td><td>${L.filter(x => x.hints).length}</td><td>${st}</td></tr>`;
        }).join("");
        return `<div class="card"><h3>${esc(u.title)}</h3>${rows ? `<table class="m-tab"><tr><th>단계</th><th>푼 문제</th><th>혼자 맞힘</th><th>힌트 사용</th><th>상태</th></tr>${rows}</table>` : `<p class="note">아직 시작 전이에요.</p>`}</div>`;
      }).join("");
      const miss = m.log.filter(x => !x.ok);
      const byTag = {};
      miss.forEach(x => { const key = `${x.u}|${x.tag}`; (byTag[key] = byTag[key] || []).push(x); });
      const top5 = Object.entries(byTag).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
      const stuck = top5.map(([key, L]) => { const u = unitOf(key.split("|")[0]); return `<div class="m-rrow"><span class="tag c">${L.length}번</span><span><b>${esc(key.split("|")[1])}</b> · ${esc(u ? u.title : "")}<br><span class="note">예: ${fmt(L[L.length - 1].q.slice(0, 70))}</span></span></div>`; }).join("");
      const recent = miss.slice(-10).reverse().map(x => `<div class="card m-wr"><div class="note">${fmtDate(x.at)} · ${esc((unitOf(x.u) || {}).title || "")} · ${lvBadge(x.lv)} · ${esc(x.tag)} · ${x.shown ? "풀이를 봄" : `힌트 ${x.hints}개`}</div><div>${fmt(x.q)}</div><div class="note">적은 답: ${x.given.map(g => fmt(g || "(빈칸)")).join(" , ")} → 정답: ${x.ans.map(fmt).join(" , ")}</div></div>`).join("");
      h(`
        <p class="lead">${esc(k.name)}의 수학 기록이에요. '혼자 맞힘'은 힌트 없이 두 번 안에 맞힌 문제예요.</p>
        <div class="card"><h3>전체</h3><p>푼 문제 ${m.log.length}개 · 혼자 맞힘 ${pct(m.log.filter(x => x.ok).length, m.log.length)} · 힌트 사용 ${m.log.filter(x => x.hints).length}번 · 풀이를 본 문제 ${m.log.filter(x => x.shown).length}개</p></div>
        ${table}
        <div class="card"><h3>막힌 곳 TOP 5</h3>${stuck || `<p class="note">아직 없어요.</p>`}</div>
        <h3 class="cat-h">최근 틀린 문제</h3>${recent || `<div class="empty">아직 없어요.</div>`}
        <div class="card"><h3>단계 잠금</h3><p class="note">아이가 이미 아는 단계는 건너뛸 수 있게 잠금을 풀 수 있어요.</p>
          <button class="btn ghost block" id="unl">${m.unlock ? "🔒 다시 차례대로 열기" : "🔓 모든 단계 열기"}</button></div>`);
      on("#unl", "click", () => { m.unlock = !m.unlock; save(); toast(m.unlock ? "모든 단계를 열었어요" : "차례대로 열리게 했어요"); routes.mathp(); });
    }).catch(() => h(`<div class="empty">불러오지 못했어요.</div>`));
  };

  // ---------- #mprint : 문제지 (인쇄 · PDF 저장) ----------
  let WS = null;
  routes.mprint = () => {
    top("문제지 만들기", true);
    h(`<div class="empty">불러오는 중이에요…</div>`);
    allLoaded().then(() => (WS && WS.sheet ? paintSheet() : paintPrintForm())).catch(() => h(`<div class="empty">불러오지 못했어요.</div>`));
  };
  function paintPrintForm() {
    const units = Object.values(window.MATH_AREAS).flatMap(a => a.units);
    const o = WS && WS.opt || { units: [units[0].id], lvs: ["1", "2", "3"], n: 3, key: true, space: true };
    h(`
      <p class="lead">단원과 단계를 고르면 새 문제로 문제지를 만들어요. 만들 때마다 문제가 달라져요.</p>
      <div class="card"><h3>단원</h3>${units.map(u => `<label class="check"><input type="checkbox" name="u" value="${u.id}" ${o.units.includes(u.id) ? "checked" : ""}> ${esc(u.title)}</label>`).join("")}</div>
      <div class="card"><h3>단계 (쉬움 → 어려움)</h3>${["pre", "1", "2", "3", "4", "5", "think"].map(lv => `<label class="check"><input type="checkbox" name="lv" value="${lv}" ${o.lvs.includes(lv) ? "checked" : ""}> ${lv === "pre" ? "🔗 중3 연결 확인" : lv === "think" ? "🧩 생각 문제 (단원마다 정해진 문제)" : `Lv${lv} · ${DIFF[lv]}`}</label>`).join("")}</div>
      <div class="card"><h3>꾸미기</h3>
        <label class="f">단계마다 문제 수<select id="wn">${[2, 3, 4, 5].map(n => `<option ${n === o.n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label class="check"><input type="checkbox" id="wkey" ${o.key ? "checked" : ""}> 마지막 장에 정답과 풀이</label>
        <label class="check"><input type="checkbox" id="wsp" ${o.space ? "checked" : ""}> 문제마다 풀이 칸</label>
      </div>
      <button class="btn coral block" id="wmake">📄 문제지 만들기</button>`);
    on("#wmake", "click", () => {
      const vals = nm => [...$view.querySelectorAll(`input[name="${nm}"]:checked`)].map(x => x.value);
      const opt = { units: vals("u"), lvs: vals("lv"), n: +$view.querySelector("#wn").value, key: $view.querySelector("#wkey").checked, space: $view.querySelector("#wsp").checked };
      if (!opt.units.length || !opt.lvs.length) return toast("단원과 단계를 하나 이상 골라 주세요");
      const sheet = [];
      opt.units.forEach(uid => {
        const u = unitOf(uid);
        opt.lvs.forEach(lv => { const L = lv === "pre" || lv === "think" ? lv : +lv; sheet.push({ u, lv: L, list: makeSet(u, L, lv === "think" ? 99 : opt.n) }); });
      });
      WS = { opt, sheet, at: Date.now() };
      paintSheet();
    });
  }
  function paintSheet() {
    const { opt, sheet, at } = WS, k = kid();
    let no = 0;
    const title = [...new Set(sheet.map(s => s.u.title))].join(" · ");
    const body = sheet.map(s => `
      <div class="ws-sec"><h3>${esc(s.u.title)} — ${s.lv === "pre" ? "🔗 중3 연결 확인" : s.lv === "think" ? "🧩 생각 문제" : `Lv${s.lv} ${esc(s.u.levels[s.lv - 1].name)} (${DIFF[s.lv]})`}</h3>
      ${s.list.map(p => { p._no = ++no; return `<div class="ws-prob"><div class="ws-q"><b>${p._no}.</b> ${fmt(p.q)}</div><div class="ws-ans">${p.fields.map(f => f.kind === "mat" ? `<span>${f.label ? fmt(f.label) + " = " : "답: "}${mxHtml(f.v.map(r => r.map(() => "").join(",")).join(";"), true).replace('class="mx"', 'class="mx ws-mx"')}</span>` : f.kind === "choice" ? `<span>${f.label ? fmt(f.label) + " : " : ""}${f.opts.map((o, k) => "①②③④⑤"[k] + " " + fmt(o)).join("&nbsp;&nbsp; ")}</span>` : `<span>${f.label ? fmt(f.label) + " = " : "답: "}<i></i></span>`).join("")}</div>${opt.space ? `<div class="ws-space"></div>` : ""}</div>`; }).join("")}</div>`).join("");
    const key = opt.key ? `<div class="ws-key"><h2>정답과 풀이</h2>${sheet.flatMap(s => s.list).map(p => `<div class="ws-k"><b>${p._no}.</b> ${p.fields.map(f => `${f.label ? fmt(f.label) + " = " : ""}${fmt(fieldShow(f))}`).join(" , ")}${keyNote(p)}</div>`).join("")}</div>` : "";
    top("문제지 미리보기", true);
    h(`
      <div class="noprint card">
        <p><b>🖨️ 인쇄 · PDF로 저장</b></p>
        <p class="note">PC: 아래 버튼 → 대상에서 'PDF로 저장'. 안드로이드(크롬): 버튼 → 'PDF로 저장' 고르기. 아이폰: 버튼 → 인쇄 화면에서 공유(↑) → '파일에 저장'.</p>
        <div class="row2"><button class="btn coral" id="wprint">🖨️ 인쇄 / PDF 저장</button><button class="btn ghost" id="wnew">🔄 새 문제로 다시</button></div>
        <button class="btn ghost small block" id="wopt" style="margin-top:8px">‹ 단원·단계 다시 고르기</button>
      </div>
      <div class="ws">
        <div class="ws-head"><div><b>마인드 그로잉 튜터 · 고1 공통수학1 예습</b><br>${esc(title)}</div><div>이름 ${esc(k.name)} ________<br>날짜 ${new Date(at).toLocaleDateString("ko-KR")}</div></div>
        <p class="ws-guide">답은 정리된 꼴로 써요 (전개 문제는 괄호 없이, 인수분해 문제는 끝까지). 막히면 문제 옆에 '어디서 막혔는지' 한 줄 남겨요.</p>
        ${body}${key}
      </div>`);
    on("#wprint", "click", () => window.print());
    on("#wnew", "click", () => { WS.sheet.forEach(s => { s.list = makeSet(s.u, s.lv, s.lv === "think" ? 99 : WS.opt.n); }); WS.at = Date.now(); paintSheet(); toast("새 문제로 바꿨어요"); });
    on("#wopt", "click", () => paintPrintForm());
  }

  // 개발용 시험: ?debug=1 → window.__mathSelfTest()
  window.__mathSelfTest = async () => {
    await allLoaded();
    const bad = [];
    Object.values(window.MATH_AREAS).flatMap(a => a.units).forEach(u => {
      const sets = [["pre", u.pre.gens], ...u.levels.map((l, i) => [i + 1, l.gens]), ["think", u.think.map(t => () => t)]];
      sets.forEach(([lv, gens]) => gens.forEach(g => {
        for (let r = 0; r < 40; r++) {
          const p = g();
          p.fields.forEach(f => { const c = check(f, fieldShow(f)); if (!c.ok) bad.push({ u: u.id, lv, q: p.q, f: fieldShow(f), msg: c.msg || "값이 다름" }); });
          if (lv === "think") break;
        }
      }));
    });
    return bad;
  };
})();
