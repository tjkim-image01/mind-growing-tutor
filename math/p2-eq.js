// 마인드 그로잉 튜터 · 수학 ② 방정식과 부등식 (고1 공통수학1, 2022 개정) — v18
// 모든 문제는 새로 만든 것. 계산 문제는 규칙으로 끝없이, 생각 문제는 직접 씀.
// 답 칸: num · cx(복소수) · set(근 모음) · pairs(순서쌍) · ineq(부등식 해) · choice(고르기) · poly
(() => {
  "use strict";
  const { P, X, Y, C, lin, F, sg, ri, nz, pick, numS, cxStr, cmul, sqrtSimp, rootsQ, IV, qsol, lsol, inter, ineqStr, OPS, Inf } = window.MATHLIB;
  const q2 = (a, b) => P.add(P.x(1, 2), P.x(a), C(b));
  const num = (v, label, show) => ({ kind: "num", v, label, show: show != null ? show : numS(v) });
  const cx = (re, im, label) => ({ kind: "cx", v: [re, im], label, show: cxStr(re, im) });
  const set = (vals, show, label = "x") => ({ kind: "set", vals, show, label });
  const pairs = vals => ({ kind: "pairs", vals, label: "(x, y)", show: vals.map(([a, b]) => `(${numS(a)}, ${numS(b)})`).join(", ") });
  const ineq = (iv, v = "x") => ({ kind: "ineq", v: iv, var: v, show: ineqStr(iv, v) });
  const choice = (opts, v, label) => ({ kind: "choice", opts, v, label, show: opts[v] });
  const eq0 = p => `${P.str(p)} = 0`;
  const cpow = (z, n) => { let r = [1, 0]; for (let k = 0; k < n; k++) r = cmul(r, z); return r; };
  const distinct = (n, a, b, ok = () => true) => { const r = []; let g = 0; while (r.length < n && g++ < 500) { const v = ri(a, b); if (!r.includes(v) && ok(v)) r.push(v); } return r; };
  const intSet = rs => { const u = [...new Set(rs)]; return set(u.map(r => [r, 0]), u.join(", ")); };
  const ROOT3 = ["서로 다른 두 실근", "중근", "서로 다른 두 허근"];
  const MEET = ["서로 다른 두 점에서 만난다", "한 점에서 만난다 (접한다)", "만나지 않는다"];
  const dIdx = D => (D > 0 ? 0 : D === 0 ? 1 : 2);
  const NONSQ = [2, 3, 5, 6, 7, 8, 10, 12];
  // 판별식 모드에 맞는 이차식 a x² + b x + c 만들기
  function quadByMode(mode) {
    const a = pick([1, 1, 2, -1, 3]);
    let base;
    if (mode === 1) { const r = nz(-4, 4); base = P.pow(lin(1, -r), 2); }
    else if (mode === 0) { const [r1, r2] = distinct(2, -5, 5); base = P.mul(lin(1, -r1), lin(1, -r2)); }
    else { const B = nz(-3, 3); base = q2(2 * B, B * B + ri(1, 6)); }
    return P.scale(base, a);
  }
  const disc = p => P.coef(p, 1) ** 2 - 4 * P.coef(p, 2) * P.coef(p, 0);

  // =====================================================================
  // 단원 1 · 복소수
  // =====================================================================
  const u1 = {
    id: "p2u1", title: "복소수",
    open: "x^2 = -1 을 만족하는 수가 있을까? 제곱해서 음수가 되는 실수는 없어요. 그럼 그런 수를 새로 '만들어도' 될까?",
    pre: {
      review: "• √a × √b = √(ab) (a, b ≥ 0)\n• √(k^2 × m) = k√m. 예: √12 = √(4 × 3) = 2√3\n• (a + √b)(a - √b) = a^2 - b",
      gens: [
        () => { const k = ri(2, 5), m = pick([2, 3, 5, 6, 7]), n = k * k * m; return { tag: "중3 · 근호 간단히", q: `√${n} 을 간단히 하세요.`, fields: [num(k * Math.sqrt(m), "", `${k}√${m}`)], hints: [`${n} 안에 들어 있는 가장 큰 제곱수는?`, `${n} = ${k * k} × ${m}`, `√${n} = ${k}√${m}`] }; },
        () => { const a = ri(2, 6), b = pick([2, 3, 5, 7]); return { tag: "중3 · 합차 공식", q: `(${a} + √${b})(${a} - √${b}) 를 계산하세요.`, fields: [num(a * a - b)], hints: ["어떤 곱셈 공식 꼴일까?", "(A + B)(A - B) = A^2 - B^2", `${a * a} - ${b} = ${a * a - b}`] }; },
        () => { const m = pick([2, 3, 5]), s = ri(1, 3), t = ri(2, 4); return { tag: "중3 · 근호 곱셈", q: `√${m * s * s} × √${m * t * t} 를 계산하세요.`, fields: [num(m * s * t)], hints: ["√a × √b 를 하나의 근호로 합칠 수 있을까?", `√(${m * s * s} × ${m * t * t}) = √${m * m * s * s * t * t}`, `= ${m * s * t}`] }; }
      ]
    },
    cards: [
      { t: "허수단위 i", b: "제곱해서 -1 이 되는 수를 새로 정해 i 라고 써요.\ni^2 = -1, i = √(-1)\na > 0 이면 √(-a) = √a i", ex: "√(-9) = 3i, √(-5) = √5i", ask: "i 를 '상상의 수(imaginary)' 라고 부른 이유가 뭘까?" },
      { t: "복소수 a + bi", b: "a, b 가 실수일 때 a + bi 꼴의 수를 복소수라고 해요. a 는 실수부분, b 는 허수부분.\nb = 0 이면 실수, b ≠ 0 이면 허수, a = 0 이고 b ≠ 0 이면 순허수예요.\n두 복소수가 같다 ⇔ 실수부분끼리, 허수부분끼리 같다.", ex: "(x + 1) + (y - 2)i = 3 + 5i → x = 2, y = 7" },
      { t: "사칙연산", b: "i 를 문자처럼 계산하고, i^2 이 나오면 -1 로 바꿔요.\n나눗셈은 분모의 켤레복소수를 분자와 분모에 곱해서 분모를 실수로 만들어요.", ex: "(2 + i)(3 - i) = 6 - 2i + 3i - i^2 = 7 + i" },
      { t: "켤레복소수", b: "a + bi 의 켤레복소수는 a - bi 예요 (z̄ 로 써요).\nz + z̄ = 2a (실수), z × z̄ = a^2 + b^2 (실수)", ex: "z = 3 + 4i → z × z̄ = 9 + 16 = 25" },
      { t: "i 의 거듭제곱", b: "i, i^2 = -1, i^3 = -i, i^4 = 1 → 4 개마다 되풀이돼요.\ni^n 은 n 을 4 로 나눈 나머지만 보면 돼요.\ni + i^2 + i^3 + i^4 = 0", ex: "i^27 = i^(4×6+3) = i^3 = -i", ask: "(1 + i)^2 은 얼마일까? 이걸 알면 (1 + i)^8 도 금방 구할 수 있어." },
      { t: "음수의 제곱근 계산 주의", b: "a < 0, b < 0 일 때만 √a × √b = -√(ab) 예요 (부호가 바뀌어요).\n헷갈리면 먼저 √(-a) = √a i 로 바꾼 뒤 계산해요.", ex: "√(-2) × √(-3) = √2i × √3i = √6 i^2 = -√6" }
    ],
    levels: [
      { name: "복소수의 뜻", gens: [
        () => { const x = nz(-5, 5), y = nz(-5, 5), p = nz(-4, 4), q = nz(-4, 4), r = x + p, s = y + q;
          return { tag: "복소수가 같을 조건", q: `(x${sg(p)}) + (y${sg(q)})i = ${cxStr(r, s)} 를 만족하는 실수 x, y 를 구하세요.`, fields: [num(x, "x"), num(y, "y")], hints: ["두 복소수가 같으려면 무엇과 무엇이 같아야 할까?", "실수부분끼리, 허수부분끼리 같아요.", `x${sg(p)} = ${r}, y${sg(q)} = ${s} → x = ${x}, y = ${y}`] }; },
        () => { const a = ri(-6, 6), b = nz(-6, 6);
          return { tag: "켤레복소수", q: `${cxStr(a, b)} 의 켤레복소수를 구하세요.`, fields: [cx(a, -b)], hints: ["켤레복소수는 어느 부분의 부호를 바꾼 걸까?", "a + bi → a - bi", `= ${cxStr(a, -b)}`] }; },
        () => { const m = nz(-5, 5); let n; do n = nz(-5, 5); while (m + n === 0); const real = pick([true, false]), k = real ? -n : m;
          return { tag: "실수 · 순허수 조건", q: `z = (k${sg(-m)}) + (k${sg(n)})i 가 ${real ? "실수" : "순허수"}일 때, 실수 k 의 값을 구하세요.`, fields: [num(k, "k")], hints: [real ? "실수가 되려면 어느 부분이 0 이어야 할까?" : "순허수는 실수부분과 허수부분이 각각 어때야 할까?", real ? "허수부분 = 0" : "실수부분 = 0, 허수부분 ≠ 0", `k = ${k}`] }; }
      ] },
      { name: "덧셈 · 뺄셈 · 곱셈", gens: [
        () => { const z = [nz(-5, 5), nz(-5, 5)], w = [nz(-5, 5), nz(-5, 5)], plus = pick([true, false]), r = plus ? [z[0] + w[0], z[1] + w[1]] : [z[0] - w[0], z[1] - w[1]];
          return { tag: "덧셈 · 뺄셈", q: `(${cxStr(...z)}) ${plus ? "+" : "-"} (${cxStr(...w)}) 를 계산하세요.`, fields: [cx(...r)], hints: ["i 를 문자 x 처럼 생각하면 어떻게 계산할까?", "실수부분끼리, 허수부분끼리 계산해요. 빼기는 괄호 안 부호가 모두 바뀌어요.", `= ${cxStr(...r)}`] }; },
        () => { const z = [nz(-4, 4), nz(-4, 4)], w = [nz(-4, 4), nz(-4, 4)], r = cmul(z, w);
          return { tag: "곱셈", q: `(${cxStr(...z)})(${cxStr(...w)}) 를 계산하세요.`, fields: [cx(...r)], hints: ["다항식처럼 전개하면 i^2 항이 나와요. 그건 얼마일까?", "i^2 = -1 로 바꾸고 실수부분, 허수부분을 모아요.", `= ${cxStr(...r)}`] }; },
        () => { const z = [nz(-4, 4), nz(-4, 4)], r = cmul(z, z);
          return { tag: "제곱", q: `(${cxStr(...z)})^2 을 계산하세요.`, fields: [cx(...r)], hints: ["(a + b)^2 공식을 그대로 쓸 수 있을까?", "(bi)^2 = b^2 i^2 = -b^2", `= ${cxStr(...r)}`] }; }
      ] },
      { name: "나눗셈과 켤레복소수", gens: [
        () => { const q = [ri(-4, 4), nz(-4, 4)], w = [nz(-3, 3), nz(-3, 3)], n = cmul(q, w);
          return { tag: "나눗셈", q: `(${cxStr(...n)}) ÷ (${cxStr(...w)}) 를 계산하세요.`, fields: [cx(...q)], hints: ["분모를 실수로 바꾸려면 무엇을 곱하면 될까?", `분자와 분모에 분모의 켤레복소수 ${cxStr(w[0], -w[1])} 를 곱해요. 분모는 ${w[0] ** 2 + w[1] ** 2} 가 돼요.`, `= ${cxStr(...q)}`] }; },
        () => { const a = nz(-5, 5), b = nz(-5, 5), sum = pick([true, false]);
          return { tag: "켤레복소수의 성질", q: `z = ${cxStr(a, b)} 이고 z 의 켤레복소수를 z̄ 라 할 때, ${sum ? "z + z̄" : "z × z̄"} 를 계산하세요.`, fields: [cx(sum ? 2 * a : a * a + b * b, 0)], hints: ["z̄ 는 무엇일까?", sum ? "허수부분끼리 지워져요." : "(a + bi)(a - bi) = a^2 + b^2", `= ${sum ? 2 * a : a * a + b * b}`] }; }
      ] },
      { name: "i 의 거듭제곱", gens: [
        () => { const n = ri(5, 99), r = cpow([0, 1], n % 4);
          return { tag: "i 의 거듭제곱", q: `i^${n} 의 값을 구하세요.`, fields: [cx(...r)], hints: ["i, i^2, i^3, i^4 을 차례로 쓰면 어떤 규칙이 보일까?", `${n} 을 4 로 나눈 나머지는 ${n % 4}`, `i^${n} = ${cxStr(...r)}`] }; },
        () => { const n = ri(5, 42); let s = [0, 0]; for (let k = 1; k <= n; k++) { const v = cpow([0, 1], k % 4); s = [s[0] + v[0], s[1] + v[1]]; }
          return { tag: "i 의 거듭제곱의 합", q: `i + i^2 + i^3 + … + i^${n} 을 계산하세요.`, fields: [cx(...s)], hints: ["연속한 네 항 i + i^2 + i^3 + i^4 은 얼마일까?", `네 개씩 묶으면 0 → 남는 항은 ${n % 4} 개`, `= ${cxStr(...s)}`] }; },
        () => { const b = pick([[1, 1], [1, -1]]), n = pick([2, 4, 6, 8]), r = cpow(b, n);
          return { tag: "(1 ± i)^n", q: `(${cxStr(...b)})^${n} 을 계산하세요.`, fields: [cx(...r)], hints: [`(${cxStr(...b)})^2 을 먼저 계산해 볼까?`, `(${cxStr(...b)})^2 = ${cxStr(...cmul(b, b))}. 이걸 거듭제곱해요.`, `= ${cxStr(...r)}`] }; },
        () => { const up = pick([true, false]), n = ri(3, 30), r = cpow(up ? [0, 1] : [0, -1], n);
          return { tag: "나눗셈 후 거듭제곱", q: `(${up ? "(1 + i)/(1 - i)" : "(1 - i)/(1 + i)"})^${n} 을 계산하세요.`, fields: [cx(...r)], hints: ["괄호 안을 먼저 간단히 하면 무엇이 될까?", `${up ? "(1 + i)/(1 - i) = i" : "(1 - i)/(1 + i) = -i"}`, `= ${cxStr(...r)}`] }; }
      ] },
      { name: "음수의 제곱근 · 복소수 방정식", gens: [
        () => { const k = pick([2, 3, 5]), t1 = ri(1, 3), t2 = ri(1, 3), a = k * t1 * t1, b = k * t2 * t2;
          return { tag: "음수의 제곱근", q: `√(-${a}) × √(-${b}) 를 계산하세요.`, fields: [num(-k * t1 * t2)], hints: ["√(-a) 를 i 를 써서 바꾸면?", `√(-${a}) = √${a}i, √(-${b}) = √${b}i 로 바꾼 뒤 곱하면 i^2 이 나와요.`, `= √${a * b} i^2 = ${-k * t1 * t2}`] }; },
        () => { const k = pick([2, 3, 5]), t1 = ri(1, 3), t2 = ri(1, 3), a = k * t1 * t1, b = k * t2 * t2;
          return { tag: "음수의 제곱근", q: `√${a} × √(-${b}) 를 계산하세요.`, fields: [cx(0, k * t1 * t2)], hints: ["음수가 하나만 있을 때는 부호가 어떻게 될까?", `√(-${b}) = √${b}i`, `= √${a * b}i = ${k * t1 * t2}i`] }; },
        () => { const x = nz(-5, 5), y = nz(-5, 5);
          return { tag: "복소수 방정식", q: `(1 + i)x + (1 - i)y = ${cxStr(x + y, x - y)} 를 만족하는 실수 x, y 를 구하세요.`, fields: [num(x, "x"), num(y, "y")], hints: ["왼쪽을 실수부분과 허수부분으로 정리하면?", `(x + y) + (x - y)i = ${cxStr(x + y, x - y)} → x + y = ${x + y}, x - y = ${x - y}`, `x = ${x}, y = ${y}`] }; },
        () => { const k = pick([1, 4, 9, 2, 3, 5, 8, 12]), r = rootsQ(0, k);
          return { tag: "x^2 = 음수", q: `x^2 = -${k} 의 해를 구하세요.`, fields: [set(r.vals, r.show)], hints: ["제곱해서 음수가 되는 수는 실수 범위에서는 없어요. 복소수에서는?", `x = ±√(-${k})`, `x = ${r.show}`] }; }
      ] }
    ],
    think: [
      { q: "i + i^2 + i^3 + … + i^2027 을 계산하세요.", fields: [cx(-1, 0)], hints: ["연속한 네 항의 합은?", "2027 = 4 × 506 + 3 → 마지막에 i + i^2 + i^3 이 남아요.", "i - 1 - i = -1"] },
      { q: "z = 1 + i 일 때, z^2 - 2z + 2 의 값을 구하세요.", fields: [cx(0, 0)], hints: ["z^2 부터 계산해 볼까?", "z^2 = 2i, 2z = 2 + 2i", "2i - 2 - 2i + 2 = 0"] },
      { q: "((1 + i)/(1 - i))^2026 의 값을 구하세요.", fields: [cx(-1, 0)], hints: ["괄호 안을 먼저 간단히!", "(1 + i)/(1 - i) = i. 2026 을 4 로 나눈 나머지는?", "i^2026 = i^2 = -1"] },
      { q: "√(-3) × √(-12) 를 계산하세요.", fields: [num(-6)], hints: ["√(-3) × √(-12) = √36 = 6 일까?", "음수끼리의 곱은 √a i × √b i 로 바꿔서 해요.", "√3i × 2√3i = 6i^2 = -6"] },
      { q: "복소수 z 와 그 켤레복소수 z̄ 에 대하여 z + z̄ = 4, z z̄ = 13 일 때, z 를 모두 구하세요.", fields: [set([[2, 3], [2, -3]], "2 ± 3i", "z")], hints: ["z = a + bi 로 놓으면 z + z̄ 와 z z̄ 는 a, b 로 어떻게 될까?", "2a = 4, a^2 + b^2 = 13", "a = 2, b = ±3 → z = 2 ± 3i"] }
    ]
  };

  // =====================================================================
  // 단원 2 · 이차방정식
  // =====================================================================
  const u2 = {
    id: "p2u2", title: "이차방정식",
    open: "x^2 + 2x + 5 = 0 은 중3 때는 '해가 없다' 였어요. 복소수를 알게 된 지금은 답이 달라질까? 그리고 풀지 않고도 근의 성질을 알 수 있을까?",
    pre: {
      review: "• 인수분해: (x - α)(x - β) = 0 → x = α 또는 x = β\n• 근의 공식: ax^2 + bx + c = 0 → x = (-b ± √(b^2 - 4ac)) / 2a\n• x 의 계수가 짝수(2b')이면: x = (-b' ± √(b'^2 - ac)) / a",
      gens: [
        () => { const [r1, r2] = [nz(-6, 6), nz(-6, 6)]; return { tag: "중3 · 인수분해로 풀기", q: `${eq0(P.mul(lin(1, -r1), lin(1, -r2)))} 을 푸세요.`, fields: [intSet([r1, r2])], hints: ["곱해서 상수항, 더해서 x 의 계수가 되는 두 수는?", "(x - α)(x - β) = 0 꼴로 만들어요.", `x = ${[...new Set([r1, r2])].join(", ")}`] }; },
        () => { const B = nz(-4, 4), Dp = pick(NONSQ), Cc = B * B - Dp, r = rootsQ(B, Cc); return { tag: "중3 · 근의 공식", q: `${eq0(q2(2 * B, Cc))} 을 푸세요.`, fields: [set(r.vals, r.show)], hints: ["인수분해가 안 될 때는 어떤 공식을 쓸까?", `x 의 계수가 짝수이니 짝수 공식: x = ${-B} ± √(${B * B} - (${Cc}))`, `x = ${r.show}`] }; }
      ]
    },
    cards: [
      { t: "복소수 범위에서 풀기", b: "근의 공식 안의 b^2 - 4ac 가 음수여도 이제 풀 수 있어요. √(음수) = √(양수) i.\n실수인 근은 실근, 허수인 근은 허근이에요.", ex: "x^2 + 2x + 5 = 0 → x = -1 ± √(1 - 5) = -1 ± 2i" },
      { t: "판별식 D", b: "ax^2 + bx + c = 0 (a, b, c 실수) 에서 D = b^2 - 4ac\nD > 0 → 서로 다른 두 실근\nD = 0 → 중근 (서로 같은 두 실근)\nD < 0 → 서로 다른 두 허근\nx 의 계수가 짝수(2b')이면 D/4 = b'^2 - ac 로 계산해도 돼요.", ask: "근을 직접 구하지 않고 D 만 보는 게 왜 편할까?" },
      { t: "근과 계수의 관계", b: "ax^2 + bx + c = 0 의 두 근이 α, β 이면\nα + β = -b/a, αβ = c/a\n자주 쓰는 변형: α^2 + β^2 = (α + β)^2 - 2αβ, (α - β)^2 = (α + β)^2 - 4αβ, 1/α + 1/β = (α + β)/αβ", ex: "x^2 - 5x + 3 = 0 → α + β = 5, αβ = 3 → α^2 + β^2 = 25 - 6 = 19" },
      { t: "두 근으로 방정식 만들기", b: "두 근이 α, β 이고 x^2 의 계수가 1 인 이차방정식은\nx^2 - (α + β)x + αβ = 0", ex: "두 근 2 + √3, 2 - √3 → 합 4, 곱 1 → x^2 - 4x + 1 = 0" },
      { t: "켤레근", b: "계수가 모두 실수이면, 허근 a + bi 가 근일 때 a - bi 도 근이에요.\n계수가 모두 유리수이면, p + q√m 이 근일 때 p - q√m 도 근이에요.", ex: "x^2 + ax + b = 0 (a, b 실수) 의 한 근이 1 + 2i → 다른 근 1 - 2i → a = -2, b = 5" }
    ],
    levels: [
      { name: "근의 공식 (실근 · 허근)", gens: [() => {
        const B = nz(-4, 4), Dp = pick([2, 3, 5, 7, 8, 12, -1, -2, -3, -4, -5, -9, -12]), Cc = B * B - Dp, r = rootsQ(B, Cc);
        return { tag: Dp < 0 ? "허근" : "실근 (무리수)", q: `${eq0(q2(2 * B, Cc))} 을 푸세요.`, fields: [set(r.vals, r.show)], hints: ["x 의 계수가 짝수예요. 어떤 공식이 더 간단할까?", `x = -b' ± √(b'^2 - ac) 에 b' = ${B}, c = ${Cc}. 근호 안이 음수면 i 를 써요.`, `x = ${r.show}`] };
      }] },
      { name: "판별식", gens: [
        () => { const mode = pick([0, 1, 2]), p = quadByMode(mode), D = disc(p);
          return { tag: "근의 판별", q: `이차방정식 ${eq0(p)} 의 근을 판별하세요.`, fields: [choice(ROOT3, dIdx(D))], hints: ["판별식 D = b^2 - 4ac 를 계산해 볼까?", `D = (${P.coef(p, 1)})^2 - 4 × ${P.coef(p, 2)} × (${P.coef(p, 0)}) = ${D}`, `D ${D > 0 ? "> 0" : D === 0 ? "= 0" : "< 0"} → ${ROOT3[dIdx(D)]}`] }; },
        () => { const [r1, r2] = distinct(2, -4, 4, v => v !== 0), m = r1 + r2, n = -r1 * r2;
          return { tag: "중근 조건", q: `x^2 + 2kx${sg(m, "k")}${sg(n)} = 0 이 중근을 가질 때, 상수 k 의 값을 모두 구하세요.`, fields: [set([[r1, 0], [r2, 0]], `${r1}, ${r2}`, "k")], hints: ["중근을 가지려면 판별식이 얼마여야 할까?", "D/4 = k^2 - (상수항) = 0 을 k 에 대한 방정식으로 풀어요.", `k^2${sg(-m, "k")}${sg(-n)} = 0 → k = ${r1}, ${r2}`] }; },
        () => { const B = nz(-4, 4), kind = pick([0, 1, 2]), b2 = B * B;
          const iv = kind === 0 ? [IV(-Inf, false, b2, false)] : kind === 1 ? [IV(-Inf, false, b2, true)] : [IV(b2, false, Inf)];
          return { tag: "판별식과 범위", q: `x^2${sg(2 * B, "x")} + k = 0 이 ${["서로 다른 두 실근", "실근", "서로 다른 두 허근"][kind]}을 가질 때, 실수 k 의 범위를 구하세요.`, fields: [ineq(iv, "k")], hints: [kind === 1 ? "'실근' 은 서로 다른 두 실근과 중근을 모두 포함해요. D 는?" : "어떤 조건의 판별식일까?", `D/4 = ${b2} - k ${kind === 0 ? "> 0" : kind === 1 ? "≥ 0" : "< 0"}`, ineqStr(iv, "k")] }; }
      ] },
      { name: "근과 계수의 관계", gens: [() => {
        const a = pick([1, 1, 2, 3, -1]), b = nz(-6, 6), c = nz(-6, 6), s = -b / a, p = c / a;
        const [nm, v, h2] = pick([["α + β", s, "α + β = -b/a"], ["αβ", p, "αβ = c/a"], ["α^2 + β^2", s * s - 2 * p, "α^2 + β^2 = (α + β)^2 - 2αβ"], ["1/α + 1/β", s / p, "1/α + 1/β = (α + β)/αβ"], ["(α - β)^2", s * s - 4 * p, "(α - β)^2 = (α + β)^2 - 4αβ"], ["α^2β + αβ^2", p * s, "α^2β + αβ^2 = αβ(α + β)"]]);
        return { tag: "근과 계수의 관계", q: `이차방정식 ${eq0(P.add(P.x(a, 2), P.x(b), C(c)))} 의 두 근을 α, β 라 할 때, ${nm} 의 값을 구하세요.`, fields: [num(v)], hints: ["근을 직접 구하지 않고 α + β 와 αβ 만 써서 나타낼 수 있을까?", `α + β = ${numS(s)}, αβ = ${numS(p)} · ${h2}`, `${nm} = ${numS(v)}`] };
      }] },
      { name: "두 근으로 방정식 만들기", gens: [
        () => { const t = pick(["int", "sqrt", "imag"]); let sum, prod, rs;
          if (t === "int") { const [r1, r2] = distinct(2, -6, 6); sum = r1 + r2; prod = r1 * r2; rs = `${r1}, ${r2}`; }
          else { const c = ri(-3, 3), m = t === "sqrt" ? pick(NONSQ) : ri(1, 4); sum = 2 * c; prod = t === "sqrt" ? c * c - m : c * c + m * m; rs = t === "sqrt" ? `${c === 0 ? "" : c + " "}± √${m}` : `${cxStr(c, m)}, ${cxStr(c, -m)}`; }
          return { tag: "두 근 → 계수", q: `x^2 + ax + b = 0 의 두 근이 ${rs} 일 때, 실수 a, b 를 구하세요.`, fields: [num(-sum, "a"), num(prod, "b")], hints: ["두 근의 합과 곱을 먼저 구해 볼까?", `합 = ${sum}, 곱 = ${prod} · x^2 - (합)x + (곱) = 0`, `a = ${-sum}, b = ${prod}`] }; },
        () => { const p = nz(-5, 5), q = nz(-5, 5);
          const [nm, A, B2] = pick([["α + 1, β + 1", p - 2, q - p + 1], ["2α, 2β", 2 * p, 4 * q], ["-α, -β", -p, q], ["α - 1, β - 1", p + 2, q + p + 1]]);
          return { tag: "근을 바꾼 방정식", q: `x^2${sg(p, "x")}${sg(q)} = 0 의 두 근을 α, β 라 할 때, ${nm} 을 두 근으로 하는 이차방정식 x^2 + ax + b = 0 의 a, b 를 구하세요.`, fields: [num(A, "a"), num(B2, "b")], hints: ["새 두 근의 합과 곱을 α + β, αβ 로 나타내 볼까?", `α + β = ${-p}, αβ = ${q}`, `새 합 = ${-A}, 새 곱 = ${B2} → a = ${A}, b = ${B2}`] }; }
      ] },
      { name: "한 근이 주어질 때", gens: [
        () => { const r = nz(-4, 4), s = nz(-5, 5), k = -(r + s), c = r * s;
          return { tag: "한 근 대입", q: `x^2 + kx${sg(c)} = 0 의 한 근이 ${r} 일 때, 상수 k 의 값과 다른 한 근을 구하세요.`, fields: [num(k, "k"), num(s, "다른 한 근")], hints: ["'한 근이 r' 이면 x 에 r 을 넣으면 어떻게 될까?", `근과 계수의 관계로 두 근의 곱 = ${c} → 다른 한 근 = ${c} ÷ ${r}`, `k = ${k}, 다른 한 근 = ${s}`] }; },
        () => { const c = ri(-3, 3), d = nz(-3, 3);
          return { tag: "켤레근 (허근)", q: `x^2 + ax + b = 0 (a, b 는 실수) 의 한 근이 ${cxStr(c, d)} 일 때, a, b 를 구하세요.`, fields: [num(-2 * c, "a"), num(c * c + d * d, "b")], hints: ["계수가 실수이면 다른 한 근은 무엇일까?", `다른 근 = ${cxStr(c, -d)} → 합 ${2 * c}, 곱 ${c * c + d * d}`, `a = ${-2 * c}, b = ${c * c + d * d}`] }; },
        () => { const c = ri(-3, 3), m = pick(NONSQ);
          return { tag: "켤레근 (무리수)", q: `x^2 + ax + b = 0 (a, b 는 유리수) 의 한 근이 ${c === 0 ? "" : c + " + "}√${m} 일 때, a, b 를 구하세요.`, fields: [num(-2 * c, "a"), num(c * c - m, "b")], hints: ["계수가 유리수이면 다른 한 근은?", `다른 근 = ${c === 0 ? "" : c + " "}- √${m} → 합 ${2 * c}, 곱 ${c * c - m}`, `a = ${-2 * c}, b = ${c * c - m}`] }; }
      ] }
    ],
    think: [
      { q: "x^2 - 2(k - 1)x + k^2 + 3 = 0 이 실근을 가질 때, 실수 k 의 범위를 구하세요.", fields: [ineq([IV(-Inf, false, -1, true)], "k")], hints: ["'실근을 가진다' 는 판별식이 어떻다는 뜻일까?", "D/4 = (k - 1)^2 - (k^2 + 3) ≥ 0", "-2k - 2 ≥ 0 → k ≤ -1"] },
      { q: "x^2 - 3x + 1 = 0 의 두 근을 α, β 라 할 때, α^3 + β^3 의 값을 구하세요.", fields: [num(18)], hints: ["α^3 + β^3 을 α + β 와 αβ 로 나타내는 공식은?", "α^3 + β^3 = (α + β)^3 - 3αβ(α + β)", "27 - 9 = 18"] },
      { q: "x^2 - 6x + k = 0 의 두 근의 비가 1 : 2 일 때, 상수 k 의 값을 구하세요.", fields: [num(8)], hints: ["두 근을 한 문자로 나타내면?", "두 근을 α, 2α 로 놓으면 α + 2α = 6", "α = 2 → k = α × 2α = 8"] },
      { q: "가로가 세로보다 3 cm 긴 직사각형의 넓이가 40 cm^2 일 때, 세로의 길이(cm)를 구하세요.", fields: [num(5)], hints: ["세로를 x 로 놓으면 가로는?", "x(x + 3) = 40 → x^2 + 3x - 40 = 0", "(x + 8)(x - 5) = 0, 길이는 양수 → x = 5"] },
      { q: "x^2 + ax + b = 0 의 두 근이 α, β 이고, x^2 + bx + a = 0 의 두 근이 α + 1, β + 1 일 때, a, b 를 구하세요.", fields: [num(-1, "a"), num(-3, "b")], hints: ["두 방정식 각각에서 근과 계수의 관계를 써 볼까?", "α + β = -a, αβ = b / (α + 1) + (β + 1) = -b, (α + 1)(β + 1) = a", "-a + 2 = -b, b - a + 1 = a → a = -1, b = -3"] }
    ]
  };

  // =====================================================================
  // 단원 3 · 이차방정식과 이차함수
  // =====================================================================
  const u3 = {
    id: "p2u3", title: "이차방정식과 이차함수",
    open: "y = x^2 - 4x + 3 의 그래프가 x 축과 만나는 점을 찾는 것과, x^2 - 4x + 3 = 0 을 푸는 것은 같은 일일까?",
    pre: {
      review: "• y = a(x - p)^2 + q 의 꼭짓점은 (p, q), 축은 x = p\n• y = x^2 + 2bx + c 는 완전제곱식으로 바꿔요: (x + b)^2 + c - b^2\n• y 절편은 x = 0 일 때의 y 값 (상수항)",
      gens: [
        () => { const B = nz(-4, 4), Cc = nz(-6, 6); return { tag: "중3 · 꼭짓점", q: `y = ${P.str(q2(2 * B, Cc))} 의 그래프의 꼭짓점의 좌표를 구하세요.`, fields: [pairs([[-B, Cc - B * B]])], hints: ["완전제곱식 꼴로 바꾸면?", `y = (x${sg(B)})^2${sg(Cc - B * B)}`, `꼭짓점 (${-B}, ${Cc - B * B})`] }; },
        () => { const a = pick([1, 2, -1]), p = nz(-4, 4), q = nz(-5, 5), f = P.add(P.scale(P.pow(lin(1, -p), 2), a), C(q)); return { tag: "중3 · 축", q: `y = ${P.str(f)} 의 그래프의 축의 방정식 x = ? 를 구하세요.`, fields: [num(p, "x")], hints: ["축은 꼭짓점의 어느 좌표와 같을까?", `y = ${a === 1 ? "" : a === -1 ? "-" : a}(x${sg(-p)})^2${sg(q)}`, `x = ${p}`] }; }
      ]
    },
    cards: [
      { t: "그래프와 x 축의 교점", b: "y = ax^2 + bx + c 의 그래프와 x 축이 만나는 점의 x 좌표 = 이차방정식 ax^2 + bx + c = 0 의 실근", ex: "y = x^2 - 4x + 3 → x^2 - 4x + 3 = 0 → x = 1, 3 → 두 점 (1, 0), (3, 0)" },
      { t: "판별식과 위치 관계", b: "D > 0 → x 축과 서로 다른 두 점에서 만나요\nD = 0 → x 축에 접해요 (한 점)\nD < 0 → x 축과 만나지 않아요", ask: "D < 0 일 때 근은 허근이에요. 그래프로 보면 왜 x 축과 만나지 않을까?" },
      { t: "직선과의 위치 관계", b: "y = ax^2 + bx + c 와 y = mx + n 의 교점 → ax^2 + bx + c = mx + n\n정리한 이차방정식 ax^2 + (b - m)x + (c - n) = 0 의 판별식으로 판단해요 (D > 0 두 점, D = 0 접함, D < 0 만나지 않음).", ex: "y = x^2 과 y = 2x - 1 → x^2 - 2x + 1 = 0 → D/4 = 0 → 접해요" },
      { t: "최댓값과 최솟값", b: "y = a(x - p)^2 + q\na > 0 → x = p 에서 최솟값 q (최댓값 없음)\na < 0 → x = p 에서 최댓값 q (최솟값 없음)" },
      { t: "범위가 정해진 최대 · 최소", b: "α ≤ x ≤ β 에서는 꼭짓점의 x 좌표 p 가 범위 안에 있는지 먼저 봐요.\n안에 있으면: f(p), f(α), f(β) 를 비교해요.\n밖에 있으면: f(α), f(β) 만 비교해요.", ex: "0 ≤ x ≤ 3 에서 y = (x - 1)^2 + 2 → f(1) = 2 (최소), f(0) = 3, f(3) = 6 (최대)", ask: "그래프를 대충이라도 그려 보면 왜 실수가 줄어들까?" }
    ],
    levels: [
      { name: "x 축과의 교점", gens: [
        () => { const a = pick([1, 1, -1, 2]), [r1, r2] = distinct(2, -5, 5), f = P.scale(P.mul(lin(1, -r1), lin(1, -r2)), a);
          return { tag: "x 축과 만나는 점", q: `y = ${P.str(f)} 의 그래프가 x 축과 만나는 점의 x 좌표를 모두 구하세요.`, fields: [intSet([r1, r2])], hints: ["x 축 위의 점은 y 좌표가 얼마일까?", `${eq0(f)} 을 풀어요.`, `x = ${r1}, ${r2}`] }; },
        () => { const B = nz(-4, 4), Dp = pick(NONSQ), Cc = B * B - Dp, [k, m] = sqrtSimp(Dp);
          return { tag: "두 교점 사이의 거리", q: `y = ${P.str(q2(2 * B, Cc))} 의 그래프가 x 축과 만나는 두 점 사이의 거리를 구하세요.`, fields: [num(2 * k * Math.sqrt(m), "", `${2 * k}√${m}`)], hints: ["두 교점의 x 좌표를 α, β 라 하면 거리는?", `|α - β|. 근이 ${-B} ± ${k === 1 ? "" : k}√${m} 이에요.`, `거리 = ${2 * k}√${m}`] }; }
      ] },
      { name: "x 축과의 위치 관계", gens: [
        () => { const mode = pick([0, 1, 2]), p = quadByMode(mode), D = disc(p);
          return { tag: "x 축과의 위치 관계", q: `y = ${P.str(p)} 의 그래프와 x 축의 위치 관계를 고르세요.`, fields: [choice(MEET, dIdx(D))], hints: ["어떤 방정식의 판별식을 보면 될까?", `D = ${D}`, MEET[dIdx(D)]] }; },
        () => { const m = ri(1, 5);
          return { tag: "x 축에 접할 조건", q: `y = x^2 + kx + ${m * m} 의 그래프가 x 축에 접할 때, 상수 k 의 값을 모두 구하세요.`, fields: [set([[2 * m, 0], [-2 * m, 0]], `${2 * m}, ${-2 * m}`, "k")], hints: ["x 축에 접하면 판별식은?", `D = k^2 - 4 × ${m * m} = 0`, `k = ±${2 * m}`] }; },
        () => { const B = nz(-4, 4), b2 = B * B, two = pick([true, false]), iv = two ? [IV(-Inf, false, b2, false)] : [IV(b2, false, Inf)];
          return { tag: "판별식과 범위", q: `y = x^2${sg(2 * B, "x")} + k 의 그래프가 x 축과 ${two ? "서로 다른 두 점에서 만날" : "만나지 않을"} 때, 실수 k 의 범위를 구하세요.`, fields: [ineq(iv, "k")], hints: ["x 축과의 위치 관계는 어떤 판별식으로 알 수 있을까?", `D/4 = ${b2} - k ${two ? "> 0" : "< 0"}`, ineqStr(iv, "k")] }; }
      ] },
      { name: "직선과의 위치 관계", gens: [
        () => { const mode = pick([0, 1, 2]), d = quadByMode(mode), m = nz(-3, 3), n = nz(-4, 4);
          const par = P.add(d, P.x(m), C(n)), D = disc(d);
          return { tag: "직선과의 위치 관계", q: `y = ${P.str(par)} 의 그래프와 직선 y = ${P.str(lin(m, n))} 의 위치 관계를 고르세요.`, fields: [choice(MEET, dIdx(D))], hints: ["두 식을 같게 놓고 한쪽으로 정리하면?", `${eq0(d)} → D = ${D}`, MEET[dIdx(D)]] }; },
        () => { const e = nz(-3, 3), m = nz(-3, 3), b = m + 2 * e, c = nz(-5, 5), k = c - e * e;
          return { tag: "직선이 접할 조건", q: `y = ${P.str(q2(b, c))} 의 그래프와 직선 y = ${P.str(lin(m, 0))} + k 가 접할 때, 상수 k 의 값을 구하세요.`, fields: [num(k, "k")], hints: ["두 식을 같게 놓고 정리한 이차방정식의 판별식은?", `x^2${sg(b - m, "x")}${sg(c)} - k = 0 → D/4 = ${e * e} - (${c} - k) = 0`, `k = ${k}`] }; },
        () => { const [r1, r2] = distinct(2, -4, 4), m = nz(-3, 3), n = nz(-4, 4), b = m - (r1 + r2), c = n + r1 * r2;
          return { tag: "교점의 x 좌표", q: `y = ${P.str(q2(b, c))} 의 그래프와 직선 y = ${P.str(lin(m, n))} 의 교점의 x 좌표를 모두 구하세요.`, fields: [intSet([r1, r2])], hints: ["교점에서는 두 y 값이 같아요.", `${P.str(q2(b, c))} = ${P.str(lin(m, n))} → ${eq0(q2(b - m, c - n))}`, `x = ${r1}, ${r2}`] }; }
      ] },
      // 교육과정 [10공수1-02-06] 해설: 최대 · 최소는 제한된 범위에서만 → Lv4 는 꼭짓점이 범위 안, Lv5 는 범위 밖일 수도
      { name: "최대 · 최소 (꼭짓점이 범위 안)", gens: [() => {
        const a = pick([1, -1, 2, -2]), p = nz(-3, 3), q = nz(-6, 6), lo = p - ri(1, 3), hi = p + ri(1, 3), f = P.add(P.scale(P.pow(lin(1, -p), 2), a), C(q)), g = x => a * (x - p) ** 2 + q;
        const ends = Math.max(g(lo), g(hi)) * (a > 0 ? 1 : 0) + Math.min(g(lo), g(hi)) * (a > 0 ? 0 : 1), M = a > 0 ? ends : q, m = a > 0 ? q : ends;
        return { tag: "꼭짓점이 범위 안", q: `${lo} ≤ x ≤ ${hi} 에서 y = ${P.str(f)} 의 최댓값과 최솟값을 구하세요.`, fields: [num(M, "최댓값"), num(m, "최솟값")], hints: ["완전제곱식 꼴로 바꾸면 꼭짓점이 보여요. 꼭짓점이 범위 안에 있을까?", `y = ${a === 1 ? "" : a === -1 ? "-" : a}(x${sg(-p)})^2${sg(q)} → 꼭짓점 x = ${p} 에서 ${q} (${a > 0 ? "최솟값" : "최댓값"}). 양 끝: f(${lo}) = ${g(lo)}, f(${hi}) = ${g(hi)}`, `최댓값 ${M}, 최솟값 ${m}`] };
      }] },
      { name: "범위가 정해진 최대 · 최소", gens: [() => {
        const a = pick([1, -1]), p = ri(-3, 3), q = ri(-5, 5), lo = ri(-4, 1), hi = lo + ri(2, 5);
        const f = x => a * (x - p) ** 2 + q, cand = [f(lo), f(hi)].concat(p >= lo && p <= hi ? [f(p)] : []);
        const M = Math.max(...cand), m = Math.min(...cand), poly = P.add(P.scale(P.pow(lin(1, -p), 2), a), C(q));
        return { tag: "범위 안의 최대 · 최소", q: `${lo} ≤ x ≤ ${hi} 에서 y = ${P.str(poly)} 의 최댓값과 최솟값을 구하세요.`, fields: [num(M, "최댓값"), num(m, "최솟값")], hints: ["꼭짓점의 x 좌표가 범위 안에 있을까?", `꼭짓점 x = ${p} (${p >= lo && p <= hi ? "범위 안" : "범위 밖"}). f(${lo}) = ${f(lo)}, f(${hi}) = ${f(hi)}${p >= lo && p <= hi ? `, f(${p}) = ${q}` : ""}`, `최댓값 ${M}, 최솟값 ${m}`] };
      }] }
    ],
    think: [
      { q: "y = x^2 - 4x + k 의 그래프가 x 축과 서로 다른 두 점에서 만날 때, 실수 k 의 범위를 구하세요.", fields: [ineq([IV(-Inf, false, 4, false)], "k")], hints: ["x 축과 두 점에서 만나는 조건은?", "D/4 = 4 - k > 0", "k < 4"] },
      { q: "둘레가 20 인 직사각형의 넓이의 최댓값을 구하세요.", fields: [num(25)], hints: ["가로를 x 로 놓으면 세로는?", "넓이 = x(10 - x) = -(x - 5)^2 + 25", "x = 5 일 때 최댓값 25 (정사각형)"] },
      { q: "y = x^2 + 1 의 그래프와 직선 y = mx 가 접할 때, 상수 m 의 값을 모두 구하세요.", fields: [set([[2, 0], [-2, 0]], "2, -2", "m")], hints: ["x^2 + 1 = mx 를 정리하면?", "x^2 - mx + 1 = 0 → D = m^2 - 4 = 0", "m = 2, -2"] },
      { q: "0 ≤ x ≤ 3 에서 y = -x^2 + 2x + 3 의 최댓값과 최솟값을 구하세요.", fields: [num(4, "최댓값"), num(0, "최솟값")], hints: ["꼭짓점은 어디일까? 범위 안에 있을까?", "y = -(x - 1)^2 + 4 → 꼭짓점 x = 1 (범위 안). 양 끝: f(0) = 3, f(3) = 0", "최댓값 4, 최솟값 0"] },
      { q: "y = x^2 - 2x + 3 의 그래프와 직선 y = x + k 가 만나지 않을 때, 실수 k 의 범위를 구하세요.", fields: [ineq([IV(-Inf, false, 0.75, false)], "k")], hints: ["두 식을 같게 놓고 정리한 방정식이 어떤 근을 가져야 할까?", "x^2 - 3x + 3 - k = 0 → D = 9 - 4(3 - k) < 0", "4k - 3 < 0 → k < 3/4"] }
    ]
  };

  // =====================================================================
  // 단원 4 · 여러 가지 방정식
  // =====================================================================
  const tsub = (B, s, pp) => { const t = `(x^2${sg(2 * B, "x")})`; return `${t}^2${sg(s, t)}${sg(pp)} = 0`; };
  const u4 = {
    id: "p2u4", title: "여러 가지 방정식",
    open: "x^3 = 8 의 근은 2 하나뿐일까? 복소수까지 넓히면 근은 몇 개일까?",
    pre: {
      review: "• 삼차식 인수분해: f(a) = 0 이 되는 a 를 찾고 조립제법으로 나눠요 (① 다항식 › 인수분해 단원).\n• 공통부분은 t 로 치환해요. x^4 꼴은 x^2 = t.",
      gens: [
        () => { const rs = distinct(3, -3, 3, v => v !== 0), f = F(rs.map(r => [lin(1, -r), 1])); return { tag: "① 다항식 · 삼차식 인수분해", q: `${P.str(f.p)} 를 인수분해하세요.`, fields: [{ kind: "poly", form: "factor", p: f.p, factors: 3, show: f.s }], hints: ["x 에 1, -1, 2 … 를 넣어 0 이 되는 수를 찾아볼까?", "찾은 수 a 로 조립제법 → (x - a)(이차식)", `= ${f.s}`] }; },
        () => { const [a, b] = distinct(2, 1, 4), f = P.mul(q2(0, -a * a), q2(0, -b * b)); return { tag: "치환 x^2 = t", q: `${eq0(f)} 에서 x^2 = t 로 놓을 때, t 의 값을 모두 구하세요.`, fields: [set([[a * a, 0], [b * b, 0]], `${a * a}, ${b * b}`, "t")], hints: ["x^4 = (x^2)^2 = t^2 이에요.", `t^2 - ${a * a + b * b}t + ${a * a * b * b} = 0`, `t = ${a * a}, ${b * b}`] }; }
      ]
    },
    cards: [
      { t: "삼차 · 사차방정식", b: "P(x) = 0 꼴로 만든 뒤 인수분해해서 일차식과 이차식의 곱으로 만들어요. 그다음 각각 0 이 되는 x 를 구해요.\n인수분해: ① 공식 ② 인수정리 + 조립제법 ③ 치환", ex: "x^3 - 8 = 0 → (x - 2)(x^2 + 2x + 4) = 0 → x = 2, -1 ± √3i", ask: "삼차방정식의 근은 복소수 범위에서 모두 몇 개일까?" },
      { t: "x^4 꼴 (복이차방정식)", b: "x^2 = t 로 놓아 t 의 이차방정식을 풀고, x^2 = t 로 되돌려요.\n같은 덩어리가 반복되면 그 덩어리를 t 로 놓아요.", ex: "x^4 - 5x^2 + 4 = 0 → (t - 1)(t - 4) = 0 → x^2 = 1 또는 4 → x = ±1, ±2" },
      { t: "연립방정식 (일차 + 이차)", b: "일차식을 한 문자에 대해 정리해서 이차식에 대입해요.", ex: "x - y = 1, x^2 + y^2 = 13 → x = y + 1 대입 → (3, 2), (-2, -3)" },
      { t: "연립방정식 (이차 + 이차)", b: "한 식이 인수분해되면 '일차 + 이차' 두 쌍으로 나눠서 풀어요.\nx + y, xy 가 보이면 합과 곱으로 생각해요 (두 수 x, y 는 t^2 - (x + y)t + xy = 0 의 두 근).", ex: "x^2 - 3xy + 2y^2 = 0 → (x - y)(x - 2y) = 0 → x = y 또는 x = 2y" },
      { t: "ω (x^3 = 1 의 허근)", b: "x^3 = 1 → (x - 1)(x^2 + x + 1) = 0. 허근 하나를 ω 라 하면\nω^3 = 1, ω^2 + ω + 1 = 0\n거듭제곱은 3 개마다 되풀이돼요.", ex: "ω^10 = ω^(3×3+1) = ω" }
    ],
    levels: [
      { name: "인수분해 공식으로", gens: [
        () => { const a = ri(1, 5), imag = pick([false, true]);
          if (!imag) return { tag: "공통인수", q: `x^3 - ${a * a}x = 0 을 푸세요.`, fields: [intSet([0, a, -a])], hints: ["모든 항에 공통으로 있는 것은?", `x(x^2 - ${a * a}) = 0`, `x = 0, ${a}, ${-a}`] };
          const r = rootsQ(0, a * a); return { tag: "공통인수 · 허근", q: `x^3 + ${a * a}x = 0 을 푸세요.`, fields: [set([[0, 0], ...r.vals], `0, ${r.show}`)], hints: ["x 로 묶으면?", `x(x^2 + ${a * a}) = 0 → x^2 = -${a * a}`, `x = 0, ${r.show}`] }; },
        () => { const c = pick([2, 4, -2, -4]), r = rootsQ(c / 2, c * c);
          return { tag: "세제곱 공식", q: `x^3 = ${c ** 3} 의 근을 모두 구하세요.`, fields: [set([[c, 0], ...r.vals], `${c}, ${r.show}`)], hints: [`x^3 ${c > 0 ? "-" : "+"} ${Math.abs(c ** 3)} 은 어떤 공식으로 인수분해될까?`, `(x${sg(-c)})(${P.str(q2(c, c * c))}) = 0`, `x = ${c}, ${r.show}`] }; }
      ] },
      { name: "인수정리로 삼차방정식", gens: [
        () => { const rs = distinct(3, -3, 3), f = P.mul(...rs.map(r => lin(1, -r)));
          return { tag: "인수정리", q: `${eq0(f)} 을 푸세요.`, fields: [intSet(rs)], hints: ["상수항의 약수 중에서 넣었을 때 0 이 되는 수는?", `x = ${rs[0]} 을 넣으면 0 → 조립제법으로 나눠요.`, `x = ${rs.join(", ")}`] }; },
        () => { const r = nz(-3, 3), B = nz(-2, 2), Dp = pick([2, 3, 5, -1, -2, -3, -4]), Cc = B * B - Dp, rq = rootsQ(B, Cc), f = P.mul(lin(1, -r), q2(2 * B, Cc));
          return { tag: "인수정리 · 이차식 남김", q: `${eq0(f)} 을 푸세요.`, fields: [set([[r, 0], ...rq.vals], `${r}, ${rq.show}`)], hints: ["0 이 되는 정수를 하나 찾아볼까?", `f(${r}) = 0 → (x${sg(-r)})(${P.str(q2(2 * B, Cc))}) = 0. 남은 이차식은 근의 공식으로.`, `x = ${r}, ${rq.show}`] }; }
      ] },
      { name: "사차방정식 · 치환", gens: [
        () => { const [a, b] = distinct(2, 1, 4).sort((x, y) => x - y), f = P.mul(q2(0, -a * a), q2(0, -b * b));
          return { tag: "복이차방정식", q: `${eq0(f)} 을 푸세요.`, fields: [intSet([a, -a, b, -b])], hints: ["x^2 = t 로 놓으면?", `(t - ${a * a})(t - ${b * b}) = 0`, `x = ±${a}, ±${b}`] }; },
        () => { const a = ri(1, 3), b = ri(1, 3), f = P.mul(q2(0, -a * a), q2(0, b * b));
          return { tag: "복이차방정식 · 허근", q: `${eq0(f)} 을 푸세요.`, fields: [set([[a, 0], [-a, 0], [0, b], [0, -b]], `±${a}, ±${b === 1 ? "" : b}i`)], hints: ["x^2 = t 로 놓아 t 의 방정식을 풀면?", `(x^2 - ${a * a})(x^2 + ${b * b}) = 0`, `x = ±${a}, ±${b === 1 ? "" : b}i`] }; },
        () => { const B = nz(-2, 2), [t1, t2] = distinct(2, -3, 8), s = -(t1 + t2), pp = t1 * t2, r1 = rootsQ(B, -t1), r2 = rootsQ(B, -t2);
          return { tag: "공통부분 치환", q: `${tsub(B, s, pp)} 을 푸세요.`, fields: [set([...r1.vals, ...r2.vals], `${r1.show}, ${r2.show}`)], hints: ["같은 덩어리를 t 로 놓으면?", `t^2${sg(s, "t")}${sg(pp)} = 0 → t = ${t1}, ${t2}. 이제 x^2${sg(2 * B, "x")} = ${t1}, x^2${sg(2 * B, "x")} = ${t2} 를 각각 풀어요.`, `x = ${r1.show}, ${r2.show}`] }; }
      ] },
      { name: "연립방정식 (일차 + 이차)", gens: [
        () => { let x1, y1; do { x1 = nz(-4, 4); y1 = nz(-4, 4); } while (x1 === y1 || x1 === -y1); const d = x1 - y1, R = x1 * x1 + y1 * y1;
          return { tag: "대입법", q: `연립방정식\nx - y = ${d}\nx^2 + y^2 = ${R}\n을 푸세요.`, fields: [pairs([[x1, y1], [-y1, -x1]])], hints: ["일차식을 한 문자에 대해 정리하면?", `x = y${sg(d)} 를 두 번째 식에 넣어요.`, `(${x1}, ${y1}), (${-y1}, ${-x1})`] }; },
        () => { const [u, v] = distinct(2, -5, 6, w => w !== 0);
          return { tag: "합과 곱", q: `연립방정식\nx + y = ${u + v}\nxy = ${u * v}\n을 푸세요.`, fields: [pairs([[u, v], [v, u]])], hints: ["x, y 를 두 근으로 하는 이차방정식을 생각해 볼까?", `t^2${sg(-(u + v), "t")}${sg(u * v)} = 0`, `(${u}, ${v}), (${v}, ${u})`] }; }
      ] },
      { name: "연립방정식 (이차 + 이차)", gens: [
        () => { const [m, n] = distinct(2, -3, 3, w => w !== 0 && w !== -1), L = Math.abs((m + 1) * (n + 1)), s = pick([1, -1, 2]) * L;
          const e1 = P.mul(P.add(X, P.y(-m)), P.add(X, P.y(-n))), sol = [[m * s / (m + 1), s / (m + 1)], [n * s / (n + 1), s / (n + 1)]];
          return { tag: "인수분해되는 식", q: `연립방정식\n${eq0(e1)}\nx + y = ${s}\n을 푸세요.`, fields: [pairs(sol)], hints: ["첫 번째 식을 인수분해할 수 있을까?", `(x${sg(-m, "y")})(x${sg(-n, "y")}) = 0 → x = ${m === 1 ? "" : m}y 또는 x = ${n === 1 ? "" : n}y`, pairs(sol).show] }; },
        // 두 이차식 중 하나가 인수분해되는 경우만 (교육과정 [10공수1-02-08] 해설)
        () => { const t = ri(1, 3), T = pick([
            { f: "x^2 - y^2 = 0", fac: "(x - y)(x + y) = 0 → x = y 또는 x = -y", g: `x^2 + y^2 = ${2 * t * t}`, sol: [[t, t], [-t, -t], [t, -t], [-t, t]] },
            { f: "x^2 - xy - 2y^2 = 0", fac: "(x - 2y)(x + y) = 0 → x = 2y 또는 x = -y", g: `x^2 - xy + y^2 = ${3 * t * t}`, sol: [[2 * t, t], [-2 * t, -t], [-t, t], [t, -t]] },
            { f: "x^2 - xy = 0", fac: "x(x - y) = 0 → x = 0 또는 x = y", g: `x^2 - xy + y^2 = ${t * t}`, sol: [[0, t], [0, -t], [t, t], [-t, -t]] }
          ]);
          return { tag: "한 식이 인수분해될 때", q: `연립방정식\n${T.f}\n${T.g}\n을 푸세요.`, fields: [pairs(T.sol)], hints: ["두 식 중 인수분해되는 식은 어느 쪽일까?", T.fac + ". 각각을 다른 식에 넣어요.", pairs(T.sol).show] }; }
      ] }
    ],
    think: [
      { q: "x^4 + x^2 - 12 = 0 의 실근을 모두 구하세요.", fields: [set([[Math.sqrt(3), 0], [-Math.sqrt(3), 0]], "±√3")], hints: ["x^2 = t 로 놓으면?", "(t + 4)(t - 3) = 0 → x^2 = -4 또는 x^2 = 3", "실근만: x = ±√3"] },
      { q: "x^3 = 1 의 한 허근을 ω 라 할 때, ω^2 + ω + 1 의 값을 구하세요.", fields: [num(0)], hints: ["x^3 - 1 을 인수분해하면?", "(x - 1)(x^2 + x + 1) = 0, ω 는 x^2 + x + 1 = 0 의 근", "ω^2 + ω + 1 = 0"] },
      { q: "같은 ω 에 대하여 ω^10 + ω^5 의 값을 구하세요.", fields: [num(-1)], hints: ["ω^3 은 얼마일까?", "ω^10 = ω, ω^5 = ω^2", "ω + ω^2 = -1"] },
      { q: "x^3 - 2x^2 - x + 2 = 0 을 푸세요.", fields: [intSet([2, 1, -1])], hints: ["앞의 두 항, 뒤의 두 항을 묶어 볼까?", "x^2(x - 2) - (x - 2) = (x - 2)(x^2 - 1)", "x = 2, 1, -1"] },
      { q: "두 수의 합이 7 이고 제곱의 합이 25 일 때, 이 두 수 (x, y) 를 모두 구하세요.", fields: [pairs([[3, 4], [4, 3]])], hints: ["식 두 개를 세우면?", "x + y = 7, x^2 + y^2 = 25 → xy = (49 - 25)/2 = 12", "(3, 4), (4, 3)"] }
    ]
  };

  // =====================================================================
  // 단원 5 · 여러 가지 부등식
  // =====================================================================
  const linStr = (a, b, op, c) => `${P.str(lin(a, b))} ${OPS[op]} ${c}`;
  function linFor(t, op) { // 해가 x op t 가 되는 일차부등식 글
    const a = nz(-4, 4), b = nz(-6, 6), c = a * t + b, wop = a > 0 ? op : { ">": "<", "<": ">", ">=": "<=", "<=": ">=" }[op];
    return { s: linStr(a, b, wop, c), iv: lsol(a, b, wop, c) };
  }
  const u5 = {
    id: "p2u5", title: "여러 가지 부등식",
    open: "x^2 - 5x + 6 < 0 의 해를 그래프 없이 구할 수 있을까? 이차함수 그래프를 떠올리면 답이 '보이는' 이유는 뭘까?",
    pre: {
      review: "• 일차부등식: 양변에 같은 수를 더하거나 빼도 방향은 그대로\n• 양변에 음수를 곱하거나 나누면 부등호 방향이 바뀌어요.\n예: -3x + 1 ≤ 7 → -3x ≤ 6 → x ≥ -2",
      gens: [
        () => { const a = ri(2, 5), b = nz(-6, 6), t = ri(-5, 5), op = pick([">", "<", ">=", "<="]), c = a * t + b; return { tag: "중2 · 일차부등식", q: `${linStr(a, b, op, c)} 을 푸세요.`, fields: [ineq(lsol(a, b, op, c))], hints: ["x 만 남기려면 무엇을 먼저 옮길까?", `${a}x ${OPS[op]} ${c - b}`, ineqStr(lsol(a, b, op, c))] }; },
        () => { const a = -ri(2, 5), b = nz(-6, 6), t = ri(-5, 5), op = pick([">", "<", ">=", "<="]), c = a * t + b; return { tag: "중2 · 음수로 나누기", q: `${linStr(a, b, op, c)} 을 푸세요.`, fields: [ineq(lsol(a, b, op, c))], hints: ["x 의 계수가 음수예요. 나누면 무엇이 바뀔까?", `${a}x ${OPS[op]} ${c - b} → 양변을 ${a} 로 나누면 방향이 바뀌어요.`, ineqStr(lsol(a, b, op, c))] }; }
      ]
    },
    cards: [
      { t: "연립일차부등식", b: "각 부등식의 해를 구한 뒤, 수직선에 그려서 공통부분을 찾아요.\nA < B < C 꼴은 A < B 와 B < C 로 나눠서 풀어요.\n공통부분이 없으면 '해는 없다'.", ex: "x > 1, x ≤ 4 → 1 < x ≤ 4" },
      { t: "절댓값을 포함한 일차부등식", b: "a > 0 일 때\n|x| < a ⇔ -a < x < a\n|x| > a ⇔ x < -a 또는 x > a\n절댓값이 두 개면, 절댓값 안이 0 이 되는 x 를 기준으로 범위를 나눠 각각 풀고 합쳐요.", ex: "|x - 2| < 3 → -3 < x - 2 < 3 → -1 < x < 5", ask: "|x - 2| 는 수직선에서 x 와 2 사이의 거리예요. 그럼 |x - 2| < 3 은 어떤 점들일까?" },
      { t: "이차부등식과 그래프", b: "a > 0, 두 근 α < β 일 때\n(x - α)(x - β) > 0 → x < α 또는 x > β (그래프가 x 축보다 위)\n(x - α)(x - β) < 0 → α < x < β (그래프가 x 축보다 아래)\nx^2 의 계수가 음수면 양변에 -1 을 곱해 방향을 바꾼 뒤 풀어요.", ask: "아래로 볼록한 포물선을 그려 보면, x 축보다 아래인 부분은 어디일까?" },
      { t: "D = 0, D < 0 일 때", b: "(x - a)^2 > 0 → x ≠ a 인 모든 실수\n(x - a)^2 ≥ 0 → 모든 실수\n(x - a)^2 < 0 → 해는 없다\n(x - a)^2 ≤ 0 → x = a\nD < 0 이고 a > 0 이면 ax^2 + bx + c 는 항상 양수 → '> 0' 은 모든 실수, '< 0' 은 해 없음" },
      { t: "연립이차부등식", b: "각 부등식의 해를 구하고 수직선에서 공통부분을 찾아요. 경계값(포함 · 불포함)을 꼭 확인해요." },
      { t: "항상 성립할 조건", b: "모든 실수 x 에 대해 ax^2 + bx + c > 0 (a > 0) → D < 0\n모든 실수 x 에 대해 ax^2 + bx + c ≥ 0 (a > 0) → D ≤ 0\n해가 α < x < β 인 이차부등식 (x^2 계수 1): (x - α)(x - β) < 0", ex: "x^2 + kx + 4 > 0 이 항상 성립 → k^2 - 16 < 0 → -4 < k < 4" }
    ],
    levels: [
      { name: "연립일차부등식", gens: [
        () => { let lo = ri(-5, 3), hi = lo + ri(-2, 6); const o1 = pick([">", ">="]), o2 = pick(["<", "<="]); if (hi === lo) { /* 한 점 또는 해 없음 */ }
          const A = linFor(lo, o1), B = linFor(hi, o2), sol = inter(A.iv, B.iv);
          return { tag: "연립일차부등식", q: `연립부등식\n${A.s}\n${B.s}\n를 푸세요.`, fields: [ineq(sol)], hints: ["각각 따로 풀어서 수직선에 그려 볼까?", `① ${ineqStr(A.iv)} ② ${ineqStr(B.iv)}`, ineqStr(sol)] }; },
        () => { const lo = ri(-5, 2), hi = lo + ri(1, 6), k = nz(-4, 4), o1 = pick(["<", "<="]), o2 = pick(["<", "<="]);
          const sol = [IV(lo, o1 === "<=", hi, o2 === "<=")];
          return { tag: "A < B < C 꼴", q: `${P.str(lin(1, k + lo))} ${OPS[o1]} ${P.str(lin(2, k))} ${OPS[o2]} ${P.str(lin(1, k + hi))} 를 푸세요.`, fields: [ineq(sol)], hints: ["A < B < C 를 두 부등식으로 나누면?", `${P.str(lin(1, k + lo))} ${OPS[o1]} ${P.str(lin(2, k))} → x ${o1 === "<" ? ">" : "≥"} ${lo} / ${P.str(lin(2, k))} ${OPS[o2]} ${P.str(lin(1, k + hi))} → x ${OPS[o2]} ${hi}`, ineqStr(sol)] }; }
      ] },
      { name: "절댓값을 포함한 일차부등식", gens: [
        () => { const a = nz(-5, 5), b = ri(1, 6), op = pick(["<", "<=", ">", ">="]), inside = op[0] === "<", cl = op.length === 2;
          const sol = inside ? [IV(a - b, cl, a + b, cl)] : [IV(-Inf, false, a - b, cl), IV(a + b, cl, Inf)];
          return { tag: "|x - a| 꼴", q: `|${P.str(lin(1, -a))}| ${OPS[op]} ${b} 를 푸세요.`, fields: [ineq(sol)], hints: [`|${P.str(lin(1, -a))}| 는 수직선에서 x 와 ${a} 사이의 거리예요. 거리가 ${b} ${inside ? "보다 작은" : "보다 큰"} 점은 어디일까?`, inside ? `-${b} ${OPS[op]} ${P.str(lin(1, -a))} ${OPS[op]} ${b}` : `${P.str(lin(1, -a))} ${op === ">" ? "<" : "≤"} -${b} 또는 ${P.str(lin(1, -a))} ${OPS[op]} ${b}`, ineqStr(sol)] }; },
        () => { const p = pick([2, 3, -2]), q = nz(-6, 6), c = ri(1, 7), op = pick(["<", "<=", ">", ">="]), inside = op[0] === "<", cl = op.length === 2;
          const lo = Math.min((q - c) / p, (q + c) / p), hi = Math.max((q - c) / p, (q + c) / p);
          const sol = inside ? [IV(lo, cl, hi, cl)] : [IV(-Inf, false, lo, cl), IV(hi, cl, Inf)];
          return { tag: "|ax - b| 꼴", q: `|${P.str(lin(p, -q))}| ${OPS[op]} ${c} 를 푸세요.`, fields: [ineq(sol)], hints: ["절댓값 안을 하나의 덩어리로 보면 |X| " + OPS[op] + " " + c + " 꼴이에요.", inside ? `-${c} ${OPS[op]} ${P.str(lin(p, -q))} ${OPS[op]} ${c} → 각 변을 정리해요.${p < 0 ? " 음수로 나누면 방향이 바뀌어요." : ""}` : `${P.str(lin(p, -q))} ${op === ">" ? "<" : "≤"} -${c} 또는 ${P.str(lin(p, -q))} ${OPS[op]} ${c}`, ineqStr(sol)] }; },
        () => { const [p, q] = distinct(2, -4, 4).sort((x, y) => x - y), d = q - p; let c = d + ri(1, 6); if ((p + q + c) % 2) c++;
          const op = pick(["<", "<=", ">", ">="]), inside = op[0] === "<", cl = op.length === 2, lo = (p + q - c) / 2, hi = (p + q + c) / 2;
          const sol = inside ? [IV(lo, cl, hi, cl)] : [IV(-Inf, false, lo, cl), IV(hi, cl, Inf)];
          return { tag: "절댓값 두 개", q: `|${P.str(lin(1, -p))}| + |${P.str(lin(1, -q))}| ${OPS[op]} ${c} 를 푸세요.`, fields: [ineq(sol)], hints: [`절댓값 안이 0 이 되는 x = ${p}, ${q} 를 기준으로 범위를 세 개로 나눠 볼까?`, `x < ${p} 일 때 -2x${(p + q) ? (p + q > 0 ? " + " : " - ") + Math.abs(p + q) : ""} ${OPS[op]} ${c} / ${p} ≤ x < ${q} 일 때 ${d} ${OPS[op]} ${c} (${(inside ? d < c || (cl && d === c) : d > c || (cl && d === c)) ? "항상 성립" : "성립 안 함"}) / x ≥ ${q} 일 때 2x${(p + q) ? (p + q > 0 ? " - " : " + ") + Math.abs(p + q) : ""} ${OPS[op]} ${c}`, ineqStr(sol)] }; }
      ] },
      { name: "이차부등식", gens: [() => {
        const a = pick([1, 1, -1, 2]), [p, q] = distinct(2, -5, 5).sort((x, y) => x - y), op = pick([">", "<", ">=", "<="]), f = P.scale(P.mul(lin(1, -p), lin(1, -q)), a), sol = qsol(p, q, op, a);
        return { tag: "이차부등식", q: `${P.str(f)} ${OPS[op]} 0 을 푸세요.`, fields: [ineq(sol)], hints: [a < 0 ? "x^2 의 계수가 음수예요. 먼저 무엇을 할까?" : "좌변을 인수분해하면? 그래프는 x 축과 어디서 만날까?", `${a < 0 ? "-1 을 곱해 방향을 바꾸고 · " : ""}두 근 ${p}, ${q} · 그래프가 x 축보다 ${(a > 0) === (op[0] === ">") ? "위" : "아래"}인 부분`, ineqStr(sol)] };
      },
        () => { const a = nz(-4, 4), op = pick([">", "<", ">=", "<="]), f = P.pow(lin(1, -a), 2);
          const sol = { ">": [IV(-Inf, false, a, false), IV(a, false, Inf)], ">=": [IV(-Inf, false, Inf, false)], "<": [], "<=": [IV(a, true, a, true)] }[op];
          return { tag: "완전제곱식 꼴", q: `${P.str(f)} ${OPS[op]} 0 을 푸세요.`, fields: [ineq(sol)], hints: ["좌변은 무엇의 제곱일까? 제곱은 언제 0 이고 언제 양수일까?", `(x${sg(-a)})^2 ${OPS[op]} 0`, ineqStr(sol)] }; },
        () => { const B = nz(-3, 3), Cc = B * B + ri(1, 6), neg = pick([false, true]), op = pick([">", "<", ">=", "<="]), f = P.scale(q2(2 * B, Cc), neg ? -1 : 1);
          const pos = (neg ? { ">": "<", "<": ">", ">=": "<=", "<=": ">=" }[op] : op)[0] === ">", sol = pos ? [IV(-Inf, false, Inf, false)] : [];
          return { tag: "판별식이 음수", q: `${P.str(f)} ${OPS[op]} 0 을 푸세요.`, fields: [ineq(sol)], hints: ["인수분해가 안 돼요. 판별식을 보면?", `D/4 = ${B * B} - ${Cc} < 0 → ${neg ? "좌변은 항상 음수" : "좌변은 항상 양수"}`, ineqStr(sol)] }; }
      ] },
      { name: "연립이차부등식", gens: [
        () => { const [p, q] = distinct(2, -4, 5).sort((x, y) => x - y), o1 = pick(["<", "<=", ">", ">="]), A = qsol(p, q, o1), t = ri(-4, 5), o2 = pick([">", ">=", "<", "<="]), L = linFor(t, o2), sol = inter(A, L.iv);
          return { tag: "이차 + 일차", q: `연립부등식\n${P.str(P.mul(lin(1, -p), lin(1, -q)))} ${OPS[o1]} 0\n${L.s}\n를 푸세요.`, fields: [ineq(sol)], hints: ["각각의 해를 먼저 구해 볼까?", `① ${ineqStr(A)} ② ${ineqStr(L.iv)}`, ineqStr(sol)] }; },
        () => { const [p1, q1] = distinct(2, -4, 4).sort((x, y) => x - y), [p2, q2v] = distinct(2, -3, 6).sort((x, y) => x - y), A = qsol(p1, q1, pick(["<", "<="])), B = qsol(p2, q2v, pick([">", ">="])), sol = inter(A, B);
          const s1 = `${P.str(P.mul(lin(1, -p1), lin(1, -q1)))} ${A[0].loIn ? "≤" : "<"} 0`, s2 = `${P.str(P.mul(lin(1, -p2), lin(1, -q2v)))} ${B[0].hiIn ? "≥" : ">"} 0`;
          return { tag: "이차 + 이차", q: `연립부등식\n${s1}\n${s2}\n를 푸세요.`, fields: [ineq(sol)], hints: ["두 이차부등식의 해를 수직선 하나에 같이 그려 볼까?", `① ${ineqStr(A)} ② ${ineqStr(B)}`, ineqStr(sol)] }; }
      ] },
      { name: "조건이 주어진 부등식", gens: [
        () => { const m = ri(1, 4), strict = pick([true, false]), sol = [IV(-2 * m, !strict, 2 * m, !strict)];
          return { tag: "항상 성립할 조건", q: `모든 실수 x 에 대하여 x^2 + kx + ${m * m} ${strict ? ">" : "≥"} 0 이 성립할 때, 실수 k 의 범위를 구하세요.`, fields: [ineq(sol, "k")], hints: ["그래프가 x 축과 어떤 관계여야 항상 성립할까?", `D = k^2 - ${4 * m * m} ${strict ? "< 0" : "≤ 0"}`, ineqStr(sol, "k")] }; },
        () => { const [p, q] = distinct(2, -5, 5).sort((x, y) => x - y), inside = pick([true, false]);
          const s = inside ? `${p} < x < ${q}` : `x ≤ ${p} 또는 x ≥ ${q}`;
          return { tag: "해로 계수 구하기", q: `x^2 + ax + b ${inside ? "<" : "≥"} 0 의 해가 ${s} 일 때, a, b 를 구하세요.`, fields: [num(-(p + q), "a"), num(p * q, "b")], hints: ["해가 이렇게 나오는 이차부등식을 거꾸로 만들면?", `(x${sg(-p)})(x${sg(-q)}) ${inside ? "<" : "≥"} 0 → 전개해요.`, `a = ${-(p + q)}, b = ${p * q}`] }; },
        () => { const [p, q] = distinct(2, -4, 5).sort((x, y) => x - y), op = pick(["<", "<="]), n = op === "<=" ? q - p + 1 : q - p - 1;
          return { tag: "정수해의 개수", q: `${P.str(P.mul(lin(1, -p), lin(1, -q)))} ${OPS[op]} 0 을 만족하는 정수 x 의 개수를 구하세요.`, fields: [num(n)], hints: ["먼저 해를 구하고 수직선에 정수를 찍어 볼까?", `해: ${ineqStr(qsol(p, q, op))}`, `정수 ${n} 개`] }; }
      ] }
    ],
    think: [
      { q: "연립부등식\nx^2 - 2x - 8 ≤ 0\nx^2 - 4x + 3 > 0\n을 만족하는 정수 x 의 개수를 구하세요.", fields: [num(4)], hints: ["각각의 해를 구하면?", "① -2 ≤ x ≤ 4 ② x < 1 또는 x > 3", "공통부분 -2 ≤ x < 1 또는 3 < x ≤ 4 → 정수 -2, -1, 0, 4 → 4 개"] },
      { q: "둘레가 20 인 직사각형의 넓이가 21 이상이 되도록 하는 가로의 길이 x 의 범위를 구하세요.", fields: [ineq([IV(3, true, 7, true)])], hints: ["넓이를 x 로 나타내면?", "x(10 - x) ≥ 21 → x^2 - 10x + 21 ≤ 0", "(x - 3)(x - 7) ≤ 0 → 3 ≤ x ≤ 7"] },
      { q: "모든 실수 x 에 대하여 x^2 + 2(k - 1)x + 4 ≥ 0 이 성립할 때, 실수 k 의 범위를 구하세요.", fields: [ineq([IV(-1, true, 3, true)], "k")], hints: ["항상 0 이상이려면 판별식은?", "D/4 = (k - 1)^2 - 4 ≤ 0", "-2 ≤ k - 1 ≤ 2 → -1 ≤ k ≤ 3"] },
      { q: "|x - 1| + |x - 3| < 4 를 푸세요.", fields: [ineq([IV(0, false, 4, false)])], hints: ["절댓값 안이 0 이 되는 x 는? 그 값을 기준으로 범위를 나눠 볼까?", "x < 1: 4 - 2x < 4 → x > 0 / 1 ≤ x < 3: 2 < 4 (항상) / x ≥ 3: 2x - 4 < 4 → x < 4", "세 범위를 합치면 0 < x < 4"] },
      { q: "이차부등식 ax^2 + bx + 6 > 0 의 해가 -2 < x < 3 일 때, a + b 의 값을 구하세요.", fields: [num(0)], hints: ["해가 두 수 사이 → x^2 의 계수 a 의 부호는?", "a < 0, ax^2 + bx + 6 = a(x + 2)(x - 3) = ax^2 - ax - 6a", "-6a = 6 → a = -1, b = -a = 1 → a + b = 0"] }
    ]
  };

  window.MATH_AREAS = window.MATH_AREAS || {};
  window.MATH_AREAS.p2 = { id: "p2", title: "방정식과 부등식", units: [u1, u2, u3, u4, u5] };
})();
