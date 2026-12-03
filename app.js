// 마인드 그로잉 튜터 — 가족 시험판 (서버·AI API 없이 돌아가는 1단계)
// 기록은 이 기기 브라우저(localStorage)에만 저장. 2단계에서 구글 로그인 + 클라우드로 옮김.
(() => {
  "use strict";
  const T = window.TUTOR;
  const $view = document.getElementById("view");
  const $title = document.getElementById("title");
  const $back = document.getElementById("back");
  const KEY = "mind-growing-v1";

  // ---------- 저장 ----------
  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  };
  let S = Object.assign({ kids: [], cur: null, records: [], sched: null, feedback: [], adultKind: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("이 브라우저에서는 저장이 안 돼요"); } };
  const kid = () => S.kids.find(k => k.id === S.cur) || null;
  // 이름 + 가/이가 (받침 있으면 '민준이가', 없으면 '지유가')
  const ga = n => { const c = String(n).charCodeAt(String(n).length - 1); return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? `${n}이가` : `${n}가`; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // ---------- 도움 함수 ----------
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const h = (html) => { $view.innerHTML = html; $view.focus({ preventScroll: true }); window.scrollTo(0, 0); };
  const on = (sel, ev, fn) => $view.querySelectorAll(sel).forEach(el => el.addEventListener(ev, fn));
  let toastT;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2200);
  }
  const fmtDate = ts => {
    const d = new Date(ts);
    return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      ta.remove(); return ok;
    }
  }

  // ---------- 길찾기 (#home, #demo …) ----------
  const routes = {};
  function go(name) { location.hash = name; }
  let leaveFn = null;

  // ---------- 나눠 불러오기 (v16) ----------
  // 카테고리 코드는 처음 들어갈 때만 받아요. 카테고리가 늘어도 첫 화면 속도는 그대로.
  // 새 카테고리 = PACKS 에 파일 목록 + ROUTE_PACK 에 그 카테고리의 길 이름을 적으면 끝.
  const PACKS = {
    english: ["english-data.js?v=15", "english.js?v=11"],
  };
  const ROUTE_PACK = { english: "english", call: "english" };
  const packP = {};
  function need(pack) {
    if (!packP[pack]) {
      packP[pack] = PACKS[pack].reduce((p, src) => p.then(() => new Promise((ok, no) => {
        const s = document.createElement("script");
        s.src = src; s.onload = ok;
        s.onerror = () => { s.remove(); no(new Error(src)); };
        document.body.appendChild(s);
      })), Promise.resolve()).catch(e => { delete packP[pack]; throw e; });
    }
    return packP[pack];
  }
  function loadThen(pack) {
    h(`<div class="empty">불러오는 중이에요…</div>`);
    need(pack).then(render).catch(() => {
      h(`<div class="empty">불러오지 못했어요. 인터넷 연결을 확인해 주세요.<br><br><button class="btn coral" id="retry">다시 시도</button></div>`);
      on("#retry", "click", () => loadThen(pack));
    });
  }

  function render() {
    if (leaveFn) { const f = leaveFn; leaveFn = null; try { f(); } catch (e) { /* 무시 */ } }
    const name = (location.hash || "#home").slice(1).split("/")[0];
    const arg = (location.hash || "").split("/")[1];
    if (!kid() && name !== "kid" && name !== "install") return routes.kid();
    const pack = ROUTE_PACK[name];
    if (pack && !routes[name]) return loadThen(pack);
    (routes[name] || routes.home)(arg);
  }
  window.addEventListener("hashchange", render);
  $back.addEventListener("click", () => (history.length > 1 ? history.back() : go("home")));
  const top = (title, back) => { $title.textContent = title; $back.hidden = !back; document.title = title === "마인드 그로잉 튜터" ? title : `${title} · 마인드 그로잉 튜터`; };

  // ---------- 아이 프로필 ----------
  routes.kid = () => {
    top("누가 공부하나요?", S.kids.length > 0);
    const list = S.kids.map(k => `<button class="tile wide" data-id="${k.id}"><span class="ic">🧒</span><div><b>${esc(k.name)}</b><br><span>${esc(k.grade)}</span></div></button>`).join("");
    h(`
      <div class="intro">🌱 <b>마인드 그로잉 튜터</b>는 AI가 정답을 주는 대신, 질문으로 스스로 생각하게 돕는 우리 집 튜터예요.</div>
      <div class="hello"><h2>반가워요!</h2><p>공부할 사람을 고르거나 새로 만들어 주세요. 어른은 학년에서 '어른'을 고르면 어른 모드가 열려요.</p></div>
      ${list ? `<div class="menu" style="margin-bottom:16px">${list}</div>` : ""}
      <div class="card">
        <h3>사람 추가</h3>
        <label class="f">별명 (실명 대신 별명을 써 주세요)<input id="kname" maxlength="12" placeholder="예: 지유" autocomplete="off"></label>
        <label class="f">학년<select id="kgrade">${T.grades.map(g => `<option ${g === "초6" ? "selected" : ""}>${g}</option>`).join("")}</select></label>
        <button class="btn coral block" id="kadd">추가하고 시작</button>
      </div>
      <p class="note">기록은 이 기기 안에만 저장돼요. 가족 시험판이라 로그인은 아직 없어요.</p>`);
    on(".tile[data-id]", "click", e => { S.cur = e.currentTarget.dataset.id; save(); go("home"); render(); });
    on("#kadd", "click", () => {
      const name = $view.querySelector("#kname").value.trim();
      if (!name) return toast("별명을 적어 주세요");
      const k = { id: uid(), name, grade: $view.querySelector("#kgrade").value };
      S.kids.push(k); S.cur = k.id; save(); go("home"); render();
    });
  };

  // ---------- 홈 ----------
  routes.home = () => {
    const k = kid();
    top("마인드 그로잉 튜터", false);
    const n = S.records.filter(r => r.kid === k.id).length;
    h(`
      <div class="intro">🌱 <b>마인드 그로잉 튜터</b>는 정답 대신 질문으로 생각을 키워요. 생각 키우기 · 영어 · 수학 · 토플을 한곳에서 해요.</div>
      ${TS && TS.started ? `<button class="tile wide live-banner" data-go="${TS.ended ? "tableend" : "table"}"><span class="ic">${TS.ended ? "📝" : "🔴"}</span><div><b>${TS.ended ? "식탁 수업 결과지를 마저 써 주세요" : "식탁 수업 진행 중"}</b><br><span>${TS.ended ? "눌러서 결과지 이어 쓰기" : "눌러서 수업으로 돌아가기"}</span></div></button>` : ""}
      <div class="hello"><h2>${esc(k.name)}, 오늘은 무엇을 해 볼까?</h2><p>${esc(k.grade)} · 기록 ${n}개 · <a href="#kid">사람 바꾸기</a></p></div>
      <h3 class="cat-h">배우기</h3>
      <div class="menu">
        <button class="tile wide main" data-go="think"><span class="ic">🌱</span><div><b>생각 키우기</b><br><span>${k.grade === "어른" ? "어른 모드" : "튜터와 문제 풀기"} · 시연 대화 · 식탁 수업 15분</span></div></button>
        <button class="tile wide main eng" data-go="english"><span class="ic">🎥</span><div><b>영어 화상 수업</b><br><span>퓨어데이 튜터와 화상으로 · 따라 말하면 발음 채점 · 녹음·녹화</span></div></button>
        <button class="tile wide soon" data-go="math"><span class="ic">➗</span><div><b>수학</b> <span class="tag">준비 중</span><br><span>중3 시범부터 · 개념 → 문제 → 막힌 곳 기록</span></div></button>
        <button class="tile wide soon" data-go="toefl"><span class="ic">📝</span><div><b>새 토플 (2026 형식)</b> <span class="tag">준비 중</span><br><span>과제 12개 연습 · 1–6 밴드 모의고사</span></div></button>
      </div>
      <h3 class="cat-h">기록 · 도구</h3>
      <div class="menu">
        <button class="tile" data-go="records"><span class="ic">📒</span><b>기록</b><span>어디서 막혔는지 모아 보기</span></button>
        <button class="tile" data-go="sched"><span class="ic">🗓️</span><b>스크린 시간표</b><span>하루 3칸, 그림으로 저장</span></button>
        <button class="tile" data-go="install"><span class="ic">📲</span><b>폰에 설치하기</b><span>안드로이드 · 아이폰 · PC</span></button>
        <button class="tile" data-go="about"><span class="ic">ℹ️</span><b>이 앱은?</b><span>시험판 안내</span></button>
        <button class="tile wide" data-go="feedback"><span class="ic">💌</span><div><b>앱 의견 남기기</b><br><span>불편한 점 · 좋은 점 · 바라는 것 — 가족 시험 의견을 모아요</span></div></button>
      </div>`);
    on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
  };

  // ---------- 카테고리: 생각 키우기 ----------
  routes.think = () => {
    const k = kid();
    top("생각 키우기", true);
    h(`
      <div class="intro">🌱 정답 대신 질문으로 생각을 키워요. 오늘의 문제를 풀고, 어디서 막혔는지 남겨 보세요.</div>
      <div class="menu">
        ${k.grade === "어른"
          ? `<button class="tile wide main" data-go="tutor"><span class="ic">🌱</span><div><b>어른 모드</b><br><span>👪 부모 연습 · 💭 생각 문제 · 📚 배우는 어른</span></div></button>`
          : `<button class="tile wide main" data-go="tutor"><span class="ic">💬</span><div><b>튜터와 문제 풀기</b><br><span>📅 오늘의 문제가 기다려요 · 직접 적어도 돼요</span></div></button>`}
        <button class="tile" data-go="demo"><span class="ic">🍎</span><b>시연 대화 보기</b><span>영상 속 사과·배 문제 대화</span></button>
        <button class="tile" data-go="table"><span class="ic">🍽️</span><b>식탁 수업 15분</b><span>함께 · 혼자(AI가 반대편) · 녹음 · 결과지</span></button>
        <button class="tile wide" data-go="records"><span class="ic">📒</span><div><b>기록</b><br><span>어디서 막혔는지 모아 보기</span></div></button>
      </div>`);
    on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
  };

  // ---------- 준비 중 카테고리 (수학 · 토플) ----------
  const SOON = {
    math: { title: "수학", ic: "➗", lines: ["중3 한 학기 시범부터 만들고 있어요.", "개념 설명 → 계산 문제(끝없이 새로 나와요) → 응용 문제 → 어디서 막혔는지 기록.", "가족 시험 뒤에 학년을 넓혀 가요 (학년마다 그 학년이 배우는 교육과정 기준)."] },
    toefl: { title: "새 토플 (2026 형식)", ic: "📝", lines: ["2026년 1월 21일부터 바뀐 새 토플에 맞춰 만들어요.", "읽기·듣기·쓰기·말하기 과제 12개를 하나씩 연습하고, 1–6 밴드 점수로 모의고사를 봐요.", "쓰기·말하기 AI 채점이 필요해서, 2단계(AI 연결)가 붙은 뒤에 열려요."] },
  };
  Object.keys(SOON).forEach(id => {
    routes[id] = () => {
      const c = SOON[id];
      top(c.title, true);
      h(`<div class="hello"><h2>${c.ic} ${esc(c.title)} — 준비 중</h2></div>
        <div class="card">${c.lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>
        <button class="btn ghost block" data-go="feedback">💌 이 과목에 바라는 것 남기기</button>`);
      on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
    };
  });

  // ---------- 시연 대화 (롱폼 D03 실제 대화) ----------
  routes.demo = () => {
    top("시연 대화", true);
    const d = T.demo;
    let i = 0;
    h(`
      <p class="lead">영상 「1억 원 학교 vs 0원 우리 집」에서 실제 AI에게 튜터 지침을 넣고 물어본 대화예요. AI 답은 한 글자도 고치지 않았어요.</p>
      <div class="problem"><small>문제</small>${esc(d.problem)}</div>
      <div class="chat" id="chat"></div>
      <div class="card" id="checks" hidden><h3>지침 다섯 줄, 지켜졌나요?</h3><ul class="check-list" id="cl"></ul></div>
      <div class="row"><button class="btn coral" id="next">다음 말 보기</button><button class="btn ghost" id="all">한 번에 보기</button></div>
      <div id="after"></div>`);
    const $chat = $view.querySelector("#chat"), $cl = $view.querySelector("#cl");
    const step = () => {
      if (i >= d.turns.length) return;
      const [who, text] = d.turns[i];
      const el = document.createElement("div");
      el.className = `bub ${who} fade`;
      el.innerHTML = `<span class="who">${who === "ai" ? "AI 튜터" : "지유"}</span>${esc(text)}`;
      $chat.appendChild(el);
      const c = d.checks.find(x => x[0] === i);
      if (c) { $view.querySelector("#checks").hidden = false; $cl.insertAdjacentHTML("beforeend", `<li>${esc(c[1])}</li>`); }
      i++;
      if (i >= d.turns.length) finish();
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    const finish = () => {
      $view.querySelector("#next").disabled = true; $view.querySelector("#all").disabled = true;
      $view.querySelector("#after").innerHTML = `
        <div class="card" style="margin-top:14px"><h3>이 대화를 기록으로 남기면</h3>
          <dl class="kv"><dt>막힌 곳</dt><dd>${esc(d.record.stuck)}</dd></dl>
          <dl class="kv"><dt>스스로 바꾼 생각</dt><dd>${esc(d.record.changed)}</dd></dl>
          <dl class="kv"><dt>직접 설명했나요?</dt><dd>네 ✔</dd></dl>
          <p class="note">다음 단계(AI 연결)에서는 이 카드를 AI가 대화 끝에 자동으로 써 줘요.</p>
          <button class="btn block" id="savedemo">이 기록을 연습으로 저장해 보기</button>
        </div>`;
      on("#savedemo", "click", () => {
        S.records.unshift({ id: uid(), kid: kid().id, at: Date.now(), problem: d.problem, stuck: d.record.stuck, changed: d.record.changed, explained: true, praise: d.record.praise, memo: "시연 대화로 연습 저장", src: "demo" });
        save(); toast("기록에 저장했어요"); go("records");
      });
    };
    on("#next", "click", step);
    on("#all", "click", () => { while (i < d.turns.length) step(); });
    step(); step();
  };

  // ---------- 튜터와 문제 풀기 (1단계: 내 AI에 붙여 넣기) ----------
  const buildPrompt = (k, problem) => [
    ...T.guide,
    "",
    `학습자: ${k.name} (${k.grade}). 이 나이에 맞는 쉬운 말로 이야기해 줘.`,
    "개인정보(실명·학교·주소)는 묻지 마. 위험하거나 어른의 도움이 필요한 이야기가 나오면 부모님과 이야기하라고 해 줘.",
    "대화가 끝나면 마지막에 한 줄로 '막힌 곳 / 스스로 바꾼 생각 / 직접 설명했는지'를 정리해 줘.",
    "",
    `첫 문제: ${problem}`
  ].join("\n");

  // 오늘의 문제: 날짜 + 아이마다 정해지고, "다른 문제"로 넘길 수 있음
  const B = window.BANK;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const hash = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
  function daily(k, skip) {
    const band = B.bandOf(k.grade), list = B[band];
    const i = (hash(today() + k.id) + (skip || 0)) % list.length;
    return { band, label: B.label[band], q: list[i][0], a: list[i][1], i, n: list.length };
  }
  const doneToday = (k, q) => S.records.some(r => r.kid === k.id && r.problem === q && today() === (d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)(new Date(r.at)));

  // 2단계 카드: 복사해서 AI에 붙여 넣기 → 기록 남기기
  function showReady(k, text, problem, how) {
    const $r = $view.querySelector("#ready");
    $r.innerHTML = `
      <div class="card">
        <h3>2. 복사해서 AI에 붙여 넣기</h3>
        <div class="prompt-box">${esc(text)}</div>
        <button class="btn coral block" id="cp">한 번에 복사하기</button>
        <p class="note" style="margin:10px 0 0">${how || `AI 챗봇 새 대화를 열고 붙여 넣은 뒤, ${esc(ga(k.name))} 직접 대답해 보세요.`}</p>
      </div>
      <div class="card">
        <h3>3. 다 했으면 기록 남기기</h3>
        <button class="btn block" id="torec">기록 쓰러 가기</button>
      </div>`;
    on("#cp", "click", async () => toast((await copy(text)) ? "복사했어요! AI 챗봇에 붙여 넣으세요" : "복사가 안 됐어요. 글을 길게 눌러 복사해 주세요"));
    on("#torec", "click", () => { try { sessionStorage.setItem("tt-prob", problem); } catch (e) { /* 무시 */ } go("write"); });
    $r.scrollIntoView({ behavior: "smooth" });
  }

  routes.tutor = () => {
    const k = kid();
    if (k.grade === "어른") return routes.adult();
    top("튜터와 문제 풀기", true);
    let mode = "daily", skip = 0;
    try { skip = +(sessionStorage.getItem("tt-skip-" + today() + k.id) || 0); } catch (e) { skip = 0; }
    h(`
      <div class="card">
        <h3>튜터 지침 (이미 들어 있어요)</h3>
        <ul class="check-list">${T.guideShort.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
      </div>
      <div class="card">
        <h3>1. 문제 고르기</h3>
        <div class="seg" role="tablist">
          <button class="on" data-mode="daily" role="tab">📅 오늘의 문제</button>
          <button data-mode="own" role="tab">✏️ 직접 적기</button>
        </div>
        <div id="pick"></div>
        <button class="btn coral block" id="make">튜터 준비하기</button>
      </div>
      <div id="ready"></div>
      <p class="note">가족 시험판에서는 앱이 직접 AI와 이야기하지 않아요. 지침과 문제를 한 번에 복사해서, 집에서 쓰는 AI 챗봇에 붙여 넣으면 돼요. 다음 단계에서 앱 안에서 바로 대화하게 바꿔요.</p>`);
    const $pick = $view.querySelector("#pick");
    const paint = () => {
      $view.querySelectorAll(".seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
      if (mode === "daily") {
        const d = daily(k, skip), done = doneToday(k, d.q);
        $pick.innerHTML = `
          <div class="daily">
            <div class="meta"><span class="tag">${esc(d.label)} 수학</span><span class="tag">${today().replace(/-/g, ". ")}.</span><span class="tag">${d.i + 1} / ${d.n}번</span>${done ? '<span class="tag ok">오늘 풀었어요 ✔</span>' : ""}</div>
            <p class="dq" id="dq">${esc(d.q)}</p>
            <details class="ans"><summary>정답 보기 (부모님 확인용)</summary><p>${esc(d.a)}</p></details>
            <button class="btn ghost small" id="other">🔄 다른 문제로 바꾸기</button>
          </div>`;
        on("#other", "click", () => { skip++; try { sessionStorage.setItem("tt-skip-" + today() + k.id, skip); } catch (e) { /* 무시 */ } paint(); });
      } else {
        $pick.innerHTML = `<label class="f">${esc(ga(k.name))} 풀 문제 (학교 숙제, 문제집 문제 등)<textarea id="prob" placeholder="예: 사과 3개와 배 2개를 사면 4,100원이고 …"></textarea></label>`;
      }
    };
    on(".seg button", "click", e => { mode = e.currentTarget.dataset.mode; paint(); });
    paint();
    on("#make", "click", () => {
      const problem = mode === "daily" ? daily(k, skip).q : $view.querySelector("#prob").value.trim();
      if (!problem) return toast("문제를 먼저 적어 주세요");
      showReady(k, buildPrompt(k, problem), problem);
    });
  };

  // ---------- 어른 모드: 부모 연습 · 생각 문제 · 배우는 어른 ----------
  const A = window.ADULT;
  routes.adult = () => {
    const k = kid();
    top("어른 모드", true);
    let kind = (S.adultKind && S.adultKind[k.id]) || "parent";
    let skip = 0;
    h(`
      <p class="lead">세 가지 중에 골라 보세요. 언제든 바꿀 수 있어요.</p>
      <div class="kinds">${A.kinds.map(x => `<button data-kind="${x.id}"><span class="ic">${x.ic}</span><b>${esc(x.name)}</b><span>${esc(x.desc)}</span></button>`).join("")}</div>
      <div id="body"></div>
      <div id="ready"></div>`);
    const $b = $view.querySelector("#body");
    const pickDaily = list => list[(hash(today() + k.id + kind) + skip) % list.length];
    const paint = () => {
      $view.querySelectorAll(".kinds button").forEach(b => b.classList.toggle("on", b.dataset.kind === kind));
      $view.querySelector("#ready").innerHTML = "";
      if (kind === "parent") paintParent(); else if (kind === "think") paintThink(); else paintLearn();
    };
    on(".kinds button", "click", e => { kind = e.currentTarget.dataset.kind; skip = 0; S.adultKind = S.adultKind || {}; S.adultKind[k.id] = kind; save(); paint(); });

    function paintParent() {
      const sc = pickDaily(A.parent);
      $b.innerHTML = `
        <div class="card">
          <h3>👪 부모 연습 — 이럴 때 뭐라고 할까?</h3>
          <div class="problem"><small>${esc(sc.grade)} 아이가 푸는 문제</small>${esc(sc.problem)}</div>
          <div class="chat"><div class="bub kid"><span class="who">아이</span>${esc(sc.kid)}</div></div>
          <p class="note" style="margin:0 0 8px">튜터 지침에 가장 맞는 말을 골라 보세요.</p>
          <div class="choices">${sc.choices.map((c, i) => `<button data-c="${i}">${esc(c)}</button>`).join("")}</div>
          <div id="why"></div>
          <div class="row" style="margin-top:12px"><button class="btn ghost small" id="other">🔄 다른 장면</button><button class="btn small" id="role">🎭 AI와 역할극으로 더 연습</button></div>
        </div>`;
      on(".choices button", "click", e => {
        const c = +e.currentTarget.dataset.c, ok = c === sc.best;
        $b.querySelectorAll(".choices button").forEach((b, i) => { b.disabled = true; b.classList.toggle("best", i === sc.best); b.classList.toggle("pick", i === c && !ok); });
        $b.querySelector("#why").innerHTML = `<div class="why ${ok ? "ok" : ""}"><b>${ok ? "좋아요! 👏" : "이것도 생각해 볼까요?"}</b><p>${esc(sc.why)}</p></div>`;
      });
      on("#other", "click", () => { skip++; paintParent(); });
      on("#role", "click", () => showReady(k, [
        `너는 ${sc.grade} 아이 역할을 해 줘. 나는 부모이고, 소크라테스식 튜터처럼 말하는 연습을 하고 있어.`,
        `문제: ${sc.problem}`,
        "아이답게 실수도 하고, 가끔 \"몰라요, 그냥 답 알려 주세요\"라고도 해 줘. 답은 한두 문장으로 짧게.",
        "내가 정답을 바로 알려 주거나, 질문을 한꺼번에 여러 개 하거나, 재능만 칭찬하면 역할을 잠깐 멈추고 [코치]로 한 줄만 알려 줘.",
        "대화가 끝나면 내 말들을 아래 튜터 지침 다섯 줄로 하나씩 짚어 평가해 줘.",
        "",
        ...T.guide,
        "",
        `첫 마디(아이): ${sc.kid}`
      ].join("\n"), "부모 연습: " + sc.kid, "AI 챗봇 새 대화에 붙여 넣으면 AI가 아이 역할을 해요. 튜터처럼 질문해 보세요."));
    }

    function paintThink() {
      const q = pickDaily(A.think);
      $b.innerHTML = `
        <div class="card">
          <h3>💭 오늘의 생각 문제</h3>
          <div class="q-card" style="min-height:0"><div class="q" id="tq">${esc(q)}</div></div>
          <div class="row" style="margin-bottom:12px"><button class="btn ghost small" id="other">🔄 다른 질문</button></div>
          <label class="f">또는 직접 적기 — 생각해 보고 싶은 질문 · 주제 · 내 생각<textarea id="own" placeholder="예: 요즘 왜 이렇게 지칠까? / 매일 독서와 일기 쓰기가 나에게 주는 것"></textarea></label>
          <button class="btn coral block" id="go">대화 준비하기</button>
        </div>`;
      on("#other", "click", () => { skip++; paintThink(); });
      on("#go", "click", () => {
        const own = $b.querySelector("#own").value.trim(), question = own || q;
        showReady(k, [...A.thinkGuide, "", "개인정보(실명·주소·연락처)는 묻지 마.", "", own ? `오늘 생각해 볼 것 (내가 적은 질문·주제·생각): ${question}` : `오늘의 질문: ${question}`].join("\n"), question,
          "AI 챗봇 새 대화에 붙여 넣고, 떠오르는 대로 솔직하게 대답해 보세요.");
      });
    }

    function paintLearn() {
      $b.innerHTML = `
        <div class="card">
          <h3>📚 무엇을 배워 볼까요?</h3>
          <div class="topics">${A.learn.map((t, i) => `<button data-t="${i}">${esc(t)}</button>`).join("")}</div>
          <label class="f">또는 직접 적기<input id="own" placeholder="예: 블로그 글 잘 쓰는 법"></label>
          <button class="btn coral block" id="go">튜터 준비하기</button>
        </div>`;
      let topic = "";
      on(".topics button", "click", e => {
        topic = A.learn[+e.currentTarget.dataset.t];
        $b.querySelectorAll(".topics button").forEach(b => b.classList.toggle("on", b === e.currentTarget));
        $b.querySelector("#own").value = "";
      });
      on("#go", "click", () => {
        const t = $b.querySelector("#own").value.trim() || topic;
        if (!t) return toast("배울 주제를 고르거나 적어 주세요");
        showReady(k, [...A.learnGuide, "", "개인정보(실명·주소·연락처·비밀번호)는 묻지 마.", "", `배우고 싶은 것: ${t}`].join("\n"), "배우는 어른: " + t,
          "AI 챗봇 새 대화에 붙여 넣으면, 튜터가 지금 아는 만큼부터 물어보며 시작해요.");
      });
    }
    paint();
  };

  // ---------- 기록 쓰기 ----------
  routes.write = () => {
    const k = kid();
    top("기록 남기기", true);
    let prob = ""; try { prob = sessionStorage.getItem("tt-prob") || ""; } catch (e) { prob = ""; }
    h(`
      <p class="lead">대화를 마친 뒤 1분만! 어디서 막혔는지 남겨 두면 다음에 같은 곳을 다시 볼 수 있어요.</p>
      <div class="card">
        <label class="f">문제<textarea id="w-prob">${esc(prob)}</textarea></label>
        <label class="f">막힌 곳 (개념 하나)<input id="w-stuck" placeholder="예: 값이 다른 물건을 평균으로 나눔"></label>
        <label class="f">스스로 바꾼 생각<input id="w-changed" placeholder="예: 사과랑 배는 값이 다를 수도 있네"></label>
        <label class="check"><input type="checkbox" id="w-exp"> ${esc(ga(k.name))} 풀이를 직접 설명했어요</label>
        <label class="f">칭찬 한 줄 (노력·과정)<input id="w-praise" placeholder="예: 끝까지 차이를 찾아낸 것"></label>
        <label class="f">메모<textarea id="w-memo" placeholder="AI가 마지막에 정리해 준 한 줄을 붙여 넣어도 좋아요"></textarea></label>
        <button class="btn coral block" id="w-save">저장</button>
      </div>`);
    on("#w-save", "click", () => {
      const v = id => $view.querySelector(id).value.trim();
      if (!v("#w-prob")) return toast("문제를 적어 주세요");
      S.records.unshift({ id: uid(), kid: k.id, at: Date.now(), problem: v("#w-prob"), stuck: v("#w-stuck"), changed: v("#w-changed"), explained: $view.querySelector("#w-exp").checked, praise: v("#w-praise"), memo: v("#w-memo"), src: "manual" });
      save(); try { sessionStorage.removeItem("tt-prob"); } catch (e) { /* 무시 */ }
      toast("저장했어요"); go("records");
    });
  };

  // ---------- 기록 보기 ----------
  routes.records = () => {
    const k = kid();
    top("기록", true);
    const mine = S.records.filter(r => r.kid === k.id);
    const stuck = {};
    mine.forEach(r => { if (r.stuck) stuck[r.stuck] = (stuck[r.stuck] || 0) + 1; });
    const often = Object.entries(stuck).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const expN = mine.filter(r => r.explained).length;
    h(`
      <div class="card">
        <h3>${esc(k.name)}의 생각 기록</h3>
        <div class="tags"><span class="tag">기록 ${mine.length}개</span><span class="tag ok">직접 설명 ${expN}번</span></div>
        ${often.length ? `<p class="note" style="margin:10px 0 4px">자주 막힌 곳</p><div class="tags">${often.map(([s, n]) => `<span class="tag c">${esc(s)}${n > 1 ? ` ×${n}` : ""}</span>`).join("")}</div>` : ""}
      </div>
      ${mine.length ? mine.map(r => `
        <div class="card rec" data-id="${r.id}">
          <div class="d">${fmtDate(r.at)}${r.src === "demo" ? " · 시연 연습" : ""}${r.src === "table" ? ` · 🍽️ 식탁 수업${r.table.mode === "solo" ? " (혼자)" : ""}` : ""}${r.src === "english" ? " · 🇺🇸 영어 화상 수업" : ""}</div>
          <div class="p">${esc(r.problem.length > 60 ? r.problem.slice(0, 60) + "…" : r.problem)}</div>
          <div class="tags">${r.stuck ? `<span class="tag c">막힘: ${esc(r.stuck)}</span>` : ""}${r.explained ? '<span class="tag ok">직접 설명 ✔</span>' : ""}</div>
        </div>`).join("") : `<div class="empty">아직 기록이 없어요.<br>튜터와 문제를 풀고 기록을 남겨 보세요.</div>`}
      <div class="row" style="margin-top:6px"><button class="btn ghost small" id="exp">기록 파일로 내보내기</button><label class="btn ghost small" style="cursor:pointer">불러오기<input type="file" id="imp" accept="application/json" hidden></label></div>`);
    on(".rec", "click", e => go("rec/" + e.currentTarget.dataset.id));
    on("#exp", "click", () => {
      const blob = new Blob([JSON.stringify({ app: "mind-growing-tutor", v: 2, kids: S.kids, records: S.records, feedback: S.feedback || [] }, null, 1)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = `마인드그로잉_기록_${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    on("#imp", "change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const j = JSON.parse(await f.text());
        if (j.app !== "mind-growing-tutor") throw new Error("x");
        const ids = new Set(S.records.map(r => r.id)), kids = new Set(S.kids.map(x => x.id));
        j.kids.forEach(x => { if (!kids.has(x.id)) S.kids.push(x); });
        j.records.forEach(r => { if (!ids.has(r.id)) S.records.push(r); });
        S.feedback = S.feedback || []; const fids = new Set(S.feedback.map(f => f.id));
        (j.feedback || []).forEach(f => { if (!fids.has(f.id)) S.feedback.push(f); });
        S.records.sort((a, b) => b.at - a.at); save(); toast("불러왔어요"); render();
      } catch (err) { toast("마인드 그로잉 튜터 기록 파일이 아니에요"); }
    });
  };

  routes.rec = (id) => {
    top("기록 보기", true);
    const r = S.records.find(x => x.id === id);
    if (!r) return go("records");
    const row = (t, v) => v ? `<dl class="kv"><dt>${t}</dt><dd>${esc(v)}</dd></dl>` : "";
    if (r.src === "table" && r.table) return recTable(r, row);
    if (r.src === "english" && r.eng) {
      if (!window.MGE) return loadThen("english"); // 영어 기록은 영어 화면 코드를 받은 뒤에 그림
      return window.MGE.recView(r, row);
    }
    h(`
      <div class="card">
        <div class="note">${fmtDate(r.at)}</div>
        ${row("문제", r.problem)}${row("막힌 곳", r.stuck)}${row("스스로 바꾼 생각", r.changed)}
        <dl class="kv"><dt>직접 설명했나요?</dt><dd>${r.explained ? "네 ✔" : "아직"}</dd></dl>
        ${row("칭찬", r.praise)}${row("메모", r.memo)}
      </div>
      <button class="btn ghost block" id="del">이 기록 지우기</button>`);
    on("#del", "click", () => {
      if (!confirm("이 기록을 지울까요? 되돌릴 수 없어요.")) return;
      S.records = S.records.filter(x => x.id !== id); save(); toast("지웠어요"); history.back();
    });
  };

  // 식탁 수업 결과지 보기
  function recTable(r, row) {
    const x = r.table;
    h(`
      <div class="card">
        <div class="tags" style="margin-bottom:10px"><span class="tag">${fmtDate(r.at)}</span><span class="tag">${mmss(x.secs || 0)} 동안</span><span class="tag">${x.mode === "solo" ? "🙋 혼자 · AI 교육자" : "👪 함께"}</span>${x.fun ? `<span class="tag c">${esc(x.fun)}</span>` : ""}</div>
        ${row(x.mode === "solo" ? "나" : "함께한 사람", x.people)}
        ${x.ai ? row("AI 교육자", `${x.ai.role} · ${x.ai.power}`) : ""}
      </div>
      ${x.qs.map((q, i) => `<div class="card"><h3>${i + 1}. ${esc(q.q)}</h3>${q.notes ? `<p class="pre">${esc(q.notes)}</p>` : `<p class="note">적은 의견이 없어요</p>`}</div>`).join("")}
      <div class="card">
        ${row(x.mode === "solo" ? "AI 반대 의견에 내 생각으로 답했나요?" : "모두 말할 기회가 있었나요?", x.turn)}
        ${row(x.mode === "solo" ? "AI 말에 생각이 흔들린 적이 있었나요?" : "다른 의견도 끝까지 들어 봤나요?", x.opp)}
        ${x.follow && x.follow.length ? row("써 본 꼬리질문", x.follow.join(" / ")) : ""}
        ${row("생각이 바뀐 순간", r.changed)}
        ${row("가장 좋았던 생각", x.best ? x.best + (x.bestWho ? ` (${x.bestWho})` : "") : "")}
        ${row("칭찬", r.praise)}${row("다음에 이어서 이야기할 질문", x.next)}
        ${row("AI가 정리한 결과", r.memo)}
      </div>
      ${x.media ? `<div class="card"><h3>${x.media.kind === "video" ? "🎥 영상" : "🎙 녹음"}</h3><div id="player"><p class="note">불러오는 중…</p></div></div>` : ""}
      ${x.transcript ? `<details class="card"><summary><b>${x.mode === "solo" ? "AI와 나눈 대화" : "받아쓴 전체 글"}</b></summary><p class="pre" style="margin-top:10px">${esc(x.transcript)}</p></details>` : ""}
      <div class="row"><button class="btn coral" id="cpres">📋 결과지 글로 복사</button><button class="btn ghost" id="again">🍽️ 새 식탁 수업</button></div>
      <button class="btn ghost block" id="del" style="margin-top:10px">이 결과지 지우기</button>`);
    if (x.media) {
      IDB.get(r.id).then(blob => {
        const $p = $view.querySelector("#player"); if (!$p) return;
        if (!blob) { $p.innerHTML = `<p class="note">이 기기에는 파일이 없어요 (다른 기기에서 불러온 기록이거나 저장이 안 됐어요).</p>`; return; }
        const el = document.createElement(x.media.kind === "video" ? "video" : "audio");
        el.controls = true; el.src = URL.createObjectURL(blob); el.className = "media"; if (x.media.kind === "video") el.playsInline = true;
        $p.innerHTML = ""; $p.appendChild(el);
        const b = document.createElement("button"); b.className = "btn ghost small block"; b.style.marginTop = "8px";
        b.textContent = `💾 파일로 저장 (${(blob.size / 1048576).toFixed(1)}MB)`;
        b.onclick = () => download(blob, `식탁수업_${new Date(r.at).toISOString().slice(0, 10)}.${extOf(x.media.mime || blob.type)}`);
        $p.appendChild(b);
      }).catch(() => { const $p = $view.querySelector("#player"); if ($p) $p.innerHTML = `<p class="note">파일을 열 수 없어요.</p>`; });
    }
    on("#cpres", "click", async () => toast((await copy(tableText(r))) ? "복사했어요! 가족 단톡방에 붙여 넣어 보세요" : "복사가 안 됐어요"));
    on("#again", "click", () => go("table"));
    on("#del", "click", () => {
      if (!confirm("이 결과지와 녹음을 지울까요? 되돌릴 수 없어요.")) return;
      S.records = S.records.filter(y => y.id !== r.id); save(); IDB.del(r.id).catch(() => {}); toast("지웠어요"); go("records");
    });
  }

  // ---------- 식탁 수업 15분 (함께 하기 · 혼자 하기) ----------
  // 함께: 녹음·영상 + 자동 받아쓰기 → 끝나면 바로 결과지(설문). 혼자: AI 챗봇이 반대편에 서는 교육자.
  const TSET_DEF = { mode: "together", rec: "audio", stt: true, mins: 15, people: "", aiRole: "oppose", aiPower: "normal" };
  const tset = () => Object.assign({}, TSET_DEF, S.tableSet || {});
  const setT = (key, val) => { S.tableSet = Object.assign(tset(), { [key]: val }); save(); };
  const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const peopleOf = str => String(str || "").split(/[,，·/]+/).map(x => x.trim()).filter(Boolean);
  const AIROLE = { oppose: "🥊 반대 의견 토론자", socratic: "❓ 질문만 하는 소크라테스", switch: "🔁 찬성·반대 번갈아" };
  const AIPOW = { gentle: "🌱 부드럽게", normal: "🙂 보통", strong: "🔥 끈질기게" };
  const RECK = { off: "기록 안 함", audio: "🎙 녹음", video: "🎥 영상 녹화" };

  // 녹음·영상 파일은 크기가 커서 localStorage 대신 이 기기의 IndexedDB 에 둠
  const IDB = (() => {
    let p = null;
    const db = () => p || (p = new Promise((res, rej) => {
      const r = indexedDB.open("mind-growing-media", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("m");
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => db().then(d => new Promise((res, rej) => {
      const t = d.transaction("m", mode), q = fn(t.objectStore("m"));
      t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    }));
    return { put: (k, v) => tx("readwrite", s => s.put(v, k)), get: k => tx("readonly", s => s.get(k)), del: k => tx("readwrite", s => s.delete(k)) };
  })();
  const pickMime = kind => {
    const c = kind === "video" ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"] : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
    return c.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
  };
  const extOf = mime => /mp4/.test(mime) ? (/video/.test(mime) ? "mp4" : "m4a") : /ogg/.test(mime) ? "ogg" : "webm";
  const download = (blob, name) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  // 진행 중인 수업 (한 번에 하나)
  let TS = null, tick = null, wl = null;
  const newSession = (set, qi) => ({
    mode: set.mode, mins: set.mins, left: set.mins * 60, el: 0, run: false, started: 0, ended: false,
    qi, q: T.questions[qi], qs: [], segs: [], interim: "", who: "", recKind: set.rec, stt: !!(set.stt && SRc), sttErr: "",
    people: set.people, media: null, sr: null, form: null
  });
  // 결과지를 쓰다 말고 창을 닫아도 글은 남게 (녹음 파일은 메모리에만 있어 사라짐)
  const saveDraft = () => {
    if (!TS || !TS.started) return;
    const { mode, mins, el, started, ended, q, qs, segs, people, form, recKind } = TS;
    S.tableDraft = { mode, mins, el, started, ended, q, qs, segs, people, form, recKind, kid: S.cur }; save();
  };
  if (S.tableDraft) {
    const d = S.tableDraft;
    TS = Object.assign(newSession(tset(), 0), d, { run: false, ended: true, media: null, sr: null, restored: true });
  }
  async function wake(onoff) {
    try {
      if (onoff && navigator.wakeLock && !wl) { wl = await navigator.wakeLock.request("screen"); wl.addEventListener("release", () => { wl = null; }); }
      else if (!onoff && wl) { await wl.release(); wl = null; }
    } catch (e) { /* 화면 꺼짐 막기를 못 하는 브라우저 */ }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && TS && TS.run) wake(true); });
  const markQ = () => { const t = TS; if (t && t.started && (!t.qs.length || t.qs[t.qs.length - 1].q !== t.q)) t.qs.push({ q: t.q, t: t.el }); };

  async function startMedia(t) {
    if (!navigator.mediaDevices || !window.MediaRecorder) { t.recKind = "off"; toast("이 브라우저는 녹음을 못 해요"); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia(t.recKind === "video"
        ? { audio: true, video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } } : { audio: true });
      const mime = pickMime(t.recKind);
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.start(1000);
      t.media = { kind: t.recKind, stream, rec, chunks, mime: rec.mimeType || mime, blob: null };
    } catch (e) { t.recKind = "off"; toast("마이크·카메라를 쓸 수 없어요 — 허용했는지 확인해 주세요"); }
  }
  function stopMedia(t) {
    return new Promise(res => {
      const m = t.media;
      if (!m || !m.rec) return res();
      const fin = () => { m.blob = new Blob(m.chunks, { type: m.mime || (m.kind === "video" ? "video/webm" : "audio/webm") }); m.chunks = []; m.stream.getTracks().forEach(x => x.stop()); res(); };
      if (m.rec.state === "inactive") return fin();
      m.rec.onstop = fin;
      try { m.rec.stop(); } catch (e) { fin(); }
    });
  }
  function startSTT(t) {
    if (!SRc || !t.stt) return;
    const sr = new SRc();
    sr.lang = "ko-KR"; sr.continuous = true; sr.interimResults = true;
    sr.onresult = e => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i], txt = r[0].transcript.trim();
        if (r.isFinal) { if (txt) t.segs.push({ t: t.el, q: Math.max(0, t.qs.length - 1), who: t.who, text: txt }); }
        else interim += txt + " ";
      }
      t.interim = interim.trim(); drawLive();
    };
    sr.onerror = e => {
      const m = { "not-allowed": "받아쓰기 권한이 없어요 (마이크 허용 필요)", "service-not-allowed": "이 브라우저에서는 받아쓰기가 막혀 있어요", "audio-capture": "이 기기는 녹음과 받아쓰기를 같이 못 해요 — 녹음은 계속돼요", "network": "받아쓰기는 인터넷이 필요해요 — 녹음은 계속돼요" }[e.error];
      if (m) { t.sttErr = m; t.stt = false; drawLive(); }
    };
    sr.onend = () => { if (t.run && t.stt && t.sr === sr) setTimeout(() => { if (t.run && t.stt && t.sr === sr) { try { sr.start(); } catch (x) { /* 이미 켜짐 */ } } }, 250); };
    t.sr = sr;
    try { sr.start(); } catch (x) { /* 무시 */ }
  }
  function stopSTT(t) { const sr = t.sr; t.sr = null; if (sr) { try { sr.stop(); } catch (x) { /* 무시 */ } } }

  async function startLesson() {
    const t = TS;
    if (t.run) return;
    const first = !t.started;
    if (first) { t.started = Date.now(); markQ(); if (t.recKind !== "off") await startMedia(t); }
    else if (t.media && t.media.rec && t.media.rec.state === "paused") t.media.rec.resume();
    t.run = true; startSTT(t); wake(true);
    clearInterval(tick);
    tick = setInterval(() => {
      if (!t.run) return;
      t.el++; t.left--;
      if (t.el % 10 === 0) saveDraft();
      drawLive();
      if (t.left === 0) { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); toast("15분 끝! 바로 결과지를 써요"); finishLesson(); }
    }, 1000);
    if (first) renderTable(); else drawLive();
  }
  function pauseLesson() {
    const t = TS; if (!t || !t.run) return;
    t.run = false; clearInterval(tick); stopSTT(t); wake(false);
    if (t.media && t.media.rec && t.media.rec.state === "recording") t.media.rec.pause();
    saveDraft(); drawLive();
  }
  async function finishLesson() {
    const t = TS; if (!t || t.ended) return;
    t.run = false; clearInterval(tick); stopSTT(t); wake(false);
    if (!t.started) { t.started = Date.now(); markQ(); }
    await stopMedia(t);
    await new Promise(r => setTimeout(r, 500)); // 마지막 받아쓰기 조각 기다리기
    t.ended = true; t.interim = ""; saveDraft();
    go("tableend");
  }

  // 화면이 이 수업 화면일 때만 숫자·받아쓰기를 새로 그림
  function drawLive() {
    const t = TS, $tm = document.getElementById("tm");
    if (!t || !$tm) return;
    $tm.textContent = mmss(Math.max(0, t.left));
    const $go = document.getElementById("tgo");
    if ($go) $go.textContent = t.run ? "⏸ 잠깐 멈춤" : t.started ? "▶ 계속" : (t.recKind !== "off" ? "▶ 시작 (기록도 같이)" : "▶ 시작");
    const $st = document.getElementById("tst");
    if ($st) {
      const bits = [];
      if (t.started) bits.push(t.run ? (t.media ? `<span class="dot"></span>${t.media.kind === "video" ? "영상 녹화 중" : "녹음 중"}` : "진행 중") : "⏸ 멈춤");
      if (t.stt && t.run) bits.push("📝 받아쓰는 중");
      if (t.sttErr) bits.push(`⚠️ ${esc(t.sttErr)}`);
      if (t.started) bits.push(`이야기한 질문 ${t.qs.length}개`);
      $st.innerHTML = bits.join(" · ");
    }
    const $tx = document.getElementById("tx");
    if ($tx) {
      const last = t.segs.slice(-14);
      $tx.innerHTML = (last.length || t.interim)
        ? last.map(s => `<p><span class="tt">${mmss(s.t)}</span>${s.who ? `<b>${esc(s.who)}</b> ` : ""}${esc(s.text)}</p>`).join("") + (t.interim ? `<p class="interim">${esc(t.interim)}</p>` : "")
        : `<p class="note" style="margin:0">${t.stt ? "말하면 여기에 글로 나와요." : "받아쓰기가 꺼져 있어요. 끝나고 결과지에 직접 적어도 돼요."}</p>`;
      $tx.scrollTop = $tx.scrollHeight;
    }
  }

  function soloPrompt(k, t, mine) {
    const set = tset();
    const role = {
      oppose: "너는 내 반대편에 서는 토론 상대다. 내가 어떤 의견을 말하든, 반대 입장에서 근거를 하나씩 들어 반론해. 그래야 내가 내 생각을 더 단단하게 다듬을 수 있어.",
      socratic: "너는 네 의견을 말하지 않고 질문만 하는 소크라테스식 교육자다. 내 말 속의 근거와 숨은 가정을 하나씩 묻기만 해.",
      switch: "처음에는 내 반대편에 서서 반론해. 내가 생각을 바꾸면, 이번에는 바뀐 생각의 반대편에 서. 번갈아 서서 내가 양쪽을 다 보게 해 줘."
    }[set.aiRole];
    const pow = { gentle: "반론은 부드럽게 해. 반론하기 전에 내 말의 좋은 점을 먼저 하나 인정해 줘.", normal: "반론은 분명하게, 하지만 친절하게 해.", strong: "반론은 끈질기게 해. 내가 근거 없이 말하면 쉽게 물러서지 마. 다만 무례하거나 비웃는 말은 절대 하지 마." }[set.aiPower];
    return [
      "너는 우리 집 '식탁 수업'의 AI 교육자다. 오늘은 내가 혼자 수업해.",
      `학습자: ${k.name} (${k.grade}). 이 나이에 맞는 쉬운 말로 이야기해 줘.`,
      `역할: ${role}`,
      `세기: ${pow}`,
      "규칙:",
      "1) 한 번에 말은 짧게(3문장 이내), 질문은 하나만 한다.",
      "2) 정답이 있는 척하지 않는다. 사실로 확인되는 부분과, 생각이 갈리는 부분을 나눠서 말한다.",
      "3) 대화 중에 꼬리질문 세 개를 한 번씩은 꼭 쓴다: \"왜 그렇게 생각해?\" / \"반대편이라면 뭐라고 할까?\" / \"가장 작은 사실부터 따져 보면?\"",
      "4) 훈계하지 않는다. 칭찬은 노력과 과정(근거를 찾은 것, 생각을 바꾼 것)에 한다.",
      `5) 10번쯤 주고받으면(약 ${t.mins}분) 나에게 '오늘의 내 생각 한 문장'을 직접 말하게 하고, 끝으로 결과지를 정리해 줘: 오늘 질문 / 내 처음 생각 / 네가 낸 반대 의견 / 바뀐 생각 / 내 마지막 한 문장 / 칭찬 한 줄 / 다음에 이어 볼 질문.`,
      "개인정보(실명·학교·주소)는 묻지 마. 위험하거나 어른의 도움이 필요한 이야기가 나오면 부모님과 이야기하라고 해 줘.",
      "",
      `오늘의 질문: ${t.q}`,
      mine ? `내 첫 생각: ${mine}` : "먼저 질문을 읽어 주고, 내 생각부터 물어보는 것으로 시작해.",
    ].join("\n");
  }

  routes.table = () => {
    top("식탁 수업 15분", true);
    if (TS && TS.ended) {
      h(`
        <div class="card"><h3>📝 끝난 수업의 결과지가 아직 저장 안 됐어요</h3>
          <p class="note">${fmtDate(TS.started)} · ${mmss(TS.el)} 동안 · 질문 ${TS.qs.length}개${TS.restored ? " · 녹음 파일은 창을 닫아서 사라졌어요 (받아쓴 글은 남아 있어요)" : ""}</p>
          <div class="row"><button class="btn coral" id="cont">결과지 이어 쓰기</button><button class="btn ghost" id="drop">버리고 새 수업</button></div></div>`);
      on("#cont", "click", () => go("tableend"));
      on("#drop", "click", () => { if (!confirm("쓰던 결과지를 버릴까요?")) return; TS = null; delete S.tableDraft; save(); render(); });
      return;
    }
    if (!TS) TS = newSession(tset(), Math.floor(Math.random() * T.questions.length));
    renderTable();
  };
  function renderTable() {
    const t = TS, k = kid(), set = tset(), busy = !!t.started, solo = t.mode === "solo";
    const ppl = peopleOf(t.people);
    h(`
      <div class="seg" id="tmode">
        <button data-m="together" class="${!solo ? "on" : ""}" ${busy ? "disabled" : ""}>👪 함께 하기</button>
        <button data-m="solo" class="${solo ? "on" : ""}" ${busy ? "disabled" : ""}>🙋 혼자 · AI가 반대편</button>
      </div>
      <p class="lead">${solo ? "혼자 할 때는 AI 챗봇이 교육자가 돼서 내 의견의 반대편에 서 줘요. 끝나면 결과지를 써요." : "휴대폰은 바구니에! 정답 없는 질문 하나에 꼬리질문 세 개. 기록 버튼을 누르면 말이 글로 남고, 끝나면 바로 결과지가 열려요."}</p>
      <div class="q-card"><div class="n" id="qn"></div><div class="q" id="qq"></div></div>
      <div class="row" style="margin-bottom:10px">
        <button class="btn ghost small" id="qnext">🔄 다른 질문</button>
        <select class="sel" id="qsel" aria-label="질문 고르기"><option value="">📋 질문 목록에서 고르기</option>${T.questions.map((q, i) => `<option value="${i}">${i + 1}. ${esc(q)}</option>`).join("")}</select>
      </div>
      <details class="card more"><summary>✏️ 질문 직접 적기</summary>
        <label class="f" style="margin-top:10px">우리 집 질문<input id="qown" placeholder="예: 교복은 꼭 있어야 할까?"></label>
        <button class="btn ghost small block" id="qset">이 질문으로 이야기하기</button></details>
      <div class="card"><h3>꼬리질문</h3><ol class="follow">${T.follow.map(f => `<li>${esc(f)}</li>`).join("")}</ol></div>
      ${solo ? `
      <div class="card"><h3>🤖 AI 교육자 설정 <span class="note">(다음에도 그대로)</span></h3>
        <p class="note" style="margin:0 0 6px">AI의 역할</p>
        <div class="topics" data-g="aiRole">${Object.entries(AIROLE).map(([v, l]) => `<button data-v="${v}" class="${set.aiRole === v ? "on" : ""}">${l}</button>`).join("")}</div>
        <p class="note" style="margin:0 0 6px">반론 세기</p>
        <div class="topics" data-g="aiPower">${Object.entries(AIPOW).map(([v, l]) => `<button data-v="${v}" class="${set.aiPower === v ? "on" : ""}">${l}</button>`).join("")}</div>
        <label class="f">내 첫 생각 (선택 — 적으면 AI가 바로 반론부터 시작해요)<textarea id="mine" placeholder="예: 교복은 옛날에 계급을 나누려고 만든 것 같아"></textarea></label>
        <button class="btn coral block" id="mk">AI 교육자 준비하기</button>
        <div id="ready"></div>
      </div>` : ""}
      <div class="card" id="setcard"><h3>⚙️ 수업 설정 <span class="note">(다음에도 그대로)</span></h3>
        <p class="note" style="margin:0 0 6px">기록 방식</p>
        <div class="topics" data-g="rec">${Object.entries(RECK).map(([v, l]) => `<button data-v="${v}" class="${t.recKind === v ? "on" : ""}" ${busy ? "disabled" : ""}>${l}</button>`).join("")}</div>
        <label class="check"><input type="checkbox" id="sstt" ${t.stt ? "checked" : ""} ${busy || !SRc ? "disabled" : ""}> 말을 글로 자동 받아쓰기${SRc ? "" : " (이 브라우저는 안 돼요 — Chrome·Safari에서 돼요)"}</label>
        <div class="row">
          <label class="f" style="flex:1">수업 시간<select id="smins" ${busy ? "disabled" : ""}>${[10, 15, 20, 30].map(m => `<option value="${m}" ${t.mins === m ? "selected" : ""}>${m}분</option>`).join("")}</select></label>
          <label class="f" style="flex:2">${solo ? "나" : "함께한 사람 (쉼표로)"}<input id="spe" value="${esc(t.people)}" placeholder="${solo ? esc(k.name) : "예: 아빠, 엄마, 아들"}" ${busy ? "disabled" : ""}></label>
        </div>
        ${solo ? `<p class="note" style="margin:0">AI 음성 모드를 같은 폰에서 쓰면, 이 앱의 기록은 '기록 안 함'으로 두세요. 끝나고 AI 대화를 결과지에 붙여 넣으면 돼요.</p>` : ""}
        <p class="note" style="margin:6px 0 0">받아쓰기는 브라우저의 음성 인식(구글·애플)을 써요 — 말소리가 그 회사 서버로 가서 글로 바뀌어요. 녹음·영상 파일은 이 기기 안에만 저장돼요.</p>
      </div>
      <div class="card live">
        <div class="timer" id="tm"></div>
        <div class="row"><button class="btn coral" id="tgo"></button><button class="btn" id="tend">✅ 끝내고 결과지 쓰기</button></div>
        <p class="status" id="tst"></p>
        <div id="pvbox"></div>
        ${!solo && ppl.length ? `<p class="note" style="margin:8px 0 6px">지금 말하는 사람 (누르면 받아쓴 글에 이름이 붙어요)</p>
        <div class="topics" id="who"><button data-w="" class="${!t.who ? "on" : ""}">모름</button>${ppl.map(p => `<button data-w="${esc(p)}" class="${t.who === p ? "on" : ""}">${esc(p)}</button>`).join("")}</div>` : ""}
        ${t.stt || t.segs.length ? `<div class="txbox" id="tx"></div>` : ""}
      </div>`);
    const show = () => {
      const i = T.questions.indexOf(t.q);
      $view.querySelector("#qn").textContent = i >= 0 ? `질문 ${i + 1} / ${T.questions.length}${busy ? ` · 오늘 ${t.qs.length}번째 질문` : ""}` : "우리 집 질문";
      $view.querySelector("#qq").textContent = t.q;
    };
    const setQ = q => { t.q = q; markQ(); show(); drawLive(); const r = $view.querySelector("#ready"); if (r) r.innerHTML = ""; };
    show(); drawLive();
    on("#tmode button", "click", e => { t.mode = e.currentTarget.dataset.m; setT("mode", t.mode); renderTable(); });
    on("#qnext", "click", () => { t.qi = (T.questions.indexOf(t.q) + 1) % T.questions.length; setQ(T.questions[t.qi]); });
    on("#qsel", "change", e => { if (e.target.value !== "") setQ(T.questions[+e.target.value]); e.target.value = ""; });
    on("#qset", "click", () => { const v = $view.querySelector("#qown").value.trim(); if (!v) return toast("질문을 적어 주세요"); setQ(v); $view.querySelector(".more").open = false; });
    on("[data-g] button", "click", e => {
      const b = e.currentTarget, g = b.parentElement.dataset.g, v = b.dataset.v;
      b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      setT(g, v); if (g === "rec") { t.recKind = v; drawLive(); }
      const r = $view.querySelector("#ready"); if (r && g !== "rec") r.innerHTML = "";
    });
    on("#sstt", "change", e => { t.stt = e.target.checked; setT("stt", t.stt); renderTable(); });
    on("#smins", "change", e => { t.mins = +e.target.value; t.left = t.mins * 60; setT("mins", t.mins); drawLive(); });
    on("#spe", "change", e => { t.people = e.target.value.trim(); setT("people", t.people); renderTable(); });
    on("#who button", "click", e => { t.who = e.currentTarget.dataset.w; $view.querySelectorAll("#who button").forEach(x => x.classList.toggle("on", x === e.currentTarget)); });
    on("#tgo", "click", () => (t.run ? pauseLesson() : startLesson()));
    on("#tend", "click", () => {
      if (!t.started && !confirm("앱으로 수업을 시작하지 않았어요. 앱 없이 한 수업의 결과지를 쓸까요?")) return;
      if (t.started && t.left > 0 && !confirm("수업을 끝내고 결과지를 쓸까요?")) return;
      finishLesson();
    });
    on("#mk", "click", async () => {
      const text = soloPrompt(k, t, $view.querySelector("#mine").value.trim());
      $view.querySelector("#ready").innerHTML = `
        <div class="prompt-box" style="margin-top:12px">${esc(text)}</div>
        <button class="btn coral block" id="cp">한 번에 복사하기</button>
        <p class="note" style="margin:10px 0 0">ChatGPT·Claude·Gemini 어디든 새 대화에 붙여 넣고, 아래 ▶ 시작을 눌러 시간을 재요. 말로 하고 싶으면 AI 앱의 음성 모드를 써도 돼요.</p>`;
      on("#cp", "click", async () => toast((await copy(text)) ? "복사했어요! AI 챗봇에 붙여 넣으세요" : "복사가 안 됐어요. 글을 길게 눌러 복사해 주세요"));
    });
    if (t.media && t.media.kind === "video" && t.media.stream) {
      const v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.autoplay = true; v.className = "pv"; v.srcObject = t.media.stream;
      $view.querySelector("#pvbox").appendChild(v);
    }
  }

  // ---------- 식탁 수업 결과지 (설문) ----------
  const FUN = ["😐 그저 그래", "🙂 괜찮았어", "😄 재미있었어", "🤩 또 하고 싶어"];
  const TURN = ["네", "조금", "아니요"];
  const OPP = ["네", "아니요"];
  routes.tableend = () => {
    const k = kid();
    top("식탁 수업 결과지", true);
    if (!TS || !TS.ended) return go("table");
    const t = TS, solo = t.mode === "solo";
    if (!t.qs.length) t.qs.push({ q: t.q, t: 0 });
    const f = t.form || {};
    const segText = i => t.segs.filter(s => s.q === i).map(s => (s.who ? `${s.who}: ` : "") + s.text).join("\n");
    const fullText = () => t.qs.map((x, i) => {
      const ss = t.segs.filter(s => s.q === i);
      return ss.length ? `■ ${x.q}\n` + ss.map(s => `[${mmss(s.t)}] ${s.who ? s.who + ": " : ""}${s.text}`).join("\n") : "";
    }).filter(Boolean).join("\n\n");
    const pick = (g, list, val) => `<div class="topics" data-g="${g}">${list.map(x => `<button data-v="${esc(x)}" class="${val === x ? "on" : ""}">${esc(x)}</button>`).join("")}</div>`;
    const m = t.media && t.media.blob && t.media.blob.size ? t.media : null;
    h(`
      <div id="rform"><p class="lead">수고했어요! 기억이 생생할 때 3분만. ${t.segs.length ? "받아쓴 말이 칸에 미리 들어가 있어요 — 고치기만 하면 돼요." : "생각난 만큼만 적어도 돼요."}</p>
      <div class="card">
        <div class="tags" style="margin-bottom:10px"><span class="tag">${fmtDate(t.started)}</span><span class="tag">${mmss(t.el)} 동안</span><span class="tag">${solo ? "🙋 혼자 · AI 교육자" : "👪 함께"}</span>${m ? `<span class="tag ok">${m.kind === "video" ? "🎥 영상" : "🎙 녹음"} 있음</span>` : ""}</div>
        <label class="f">${solo ? "나" : "함께한 사람"}<input id="r-people" value="${esc(f.people != null ? f.people : t.people)}" placeholder="예: 아빠, 엄마, 아들"></label>
      </div>
      <h3 class="sec">1. 오늘 이야기한 질문</h3>
      <div id="rqs">${t.qs.map((x, i) => `
        <div class="card rq">
          <label class="check"><input type="checkbox" class="r-on" data-i="${i}" ${f.off && f.off.includes(i) ? "" : "checked"}><b>${esc(x.q)}</b></label>
          <label class="f">나온 생각 · 의견 (누가 무슨 말을 했나${solo ? " · AI의 반대 의견" : " · 반대 의견"})<textarea class="r-notes" data-i="${i}" placeholder="예: 아들 — 매일 빨아야 해서 불편해 / 아빠 — 옛날 계급을 나누려던 것">${esc(f.notes && f.notes[i] != null ? f.notes[i] : segText(i))}</textarea></label>
        </div>`).join("")}</div>
      <div class="card">
        <label class="f">질문 더하기 (앱 밖에서 이야기한 질문도)<input id="r-addq" list="qlist" placeholder="질문을 적거나 목록에서 고르기"></label>
        <datalist id="qlist">${T.questions.map(q => `<option value="${esc(q)}">`).join("")}</datalist>
        <button class="btn ghost small block" id="r-add">+ 질문 더하기</button>
      </div>
      <h3 class="sec">2. 설문</h3>
      <div class="card survey">
        <p class="sq">오늘 대화는 어땠나요?</p>${pick("fun", FUN, f.fun)}
        <p class="sq">${solo ? "AI의 반대 의견에 내 생각으로 답했나요?" : "모두 말할 기회가 있었나요?"}</p>${pick("turn", TURN, f.turn)}
        <p class="sq">${solo ? "AI 말에 생각이 흔들린 적이 있었나요?" : "나와 다른 의견도 끝까지 들어 봤나요?"}</p>${pick("opp", OPP, f.opp)}
        <p class="sq">써 본 꼬리질문</p>
        ${T.follow.map((x, i) => `<label class="check"><input type="checkbox" class="r-fol" data-i="${i}" ${f.follow && f.follow.includes(i) ? "checked" : ""}> ${esc(x)}</label>`).join("")}
        <label class="f">생각이 바뀐 순간 (누가, 어떻게)<input id="r-changed" value="${esc(f.changed || "")}" placeholder="예: 점수가 걸리면 화나지만, 좋아서 따라 그린 거면 괜찮다"></label>
        <div class="row">
          <label class="f" style="flex:3">오늘 가장 좋았던 생각 한 줄<input id="r-best" value="${esc(f.best || "")}" placeholder="예: AI 그림도 내 상상력을 더 빨리 그린 것"></label>
          <label class="f" style="flex:1">누구의 생각?<input id="r-bestwho" value="${esc(f.bestWho || "")}" placeholder="예: 아들"></label>
        </div>
        <label class="f">칭찬 한 줄 (말하기 · 듣기 · 끝까지 생각한 과정)<input id="r-praise" value="${esc(f.praise || "")}" placeholder="예: 반대 의견에도 이유를 들어 답한 것"></label>
        <label class="f">다음에 이어서 이야기할 질문<input id="r-next" value="${esc(f.next || "")}" placeholder="예: 전기가 없어도 남는 기술은 뭘까?"></label>
      </div>
      <h3 class="sec">3. 녹음 · 받아쓰기</h3>
      <div class="card">
        ${m ? `<div id="player"></div><button class="btn ghost small block" id="r-dl" style="margin:8px 0 12px">💾 ${m.kind === "video" ? "영상" : "녹음"} 파일로 저장 (${(m.blob.size / 1048576).toFixed(1)}MB)</button>` : `<p class="note" style="margin:0 0 10px">${t.restored ? "창을 닫아서 녹음 파일은 사라졌어요. 받아쓴 글은 남아 있어요." : "이번 수업은 녹음하지 않았어요."}</p>`}
        <label class="f">${solo ? "AI와 나눈 대화 (AI 챗봇에서 복사해 붙여 넣기)" : "받아쓴 전체 글 (고쳐도 돼요)"}<textarea id="r-tx" style="min-height:160px" placeholder="${solo ? "AI 대화를 길게 눌러 전체 선택 → 복사 → 여기에 붙여 넣기" : "받아쓰기를 껐다면 비어 있어요"}">${esc(f.tx != null ? f.tx : fullText())}</textarea></label>
        <button class="btn ghost small block" id="r-ai">🤖 이 글로 AI에게 결과지 정리 부탁하기 (복사)</button>
        <label class="f" style="margin-top:12px">AI가 정리해 준 결과 (붙여 넣기 · 선택)<textarea id="r-memo">${esc(f.memo || "")}</textarea></label>
      </div>
      <button class="btn coral block" id="r-save">결과지 저장</button>
      <button class="btn ghost block" id="r-drop" style="margin-top:10px">저장하지 않고 버리기</button></div>`);
    const v = id => { const el = $view.querySelector(id); return el ? el.value.trim() : ""; };
    const sel = g => { const b = $view.querySelector(`[data-g="${g}"] button.on`); return b ? b.dataset.v : ""; };
    const collect = () => ({
      people: v("#r-people"),
      off: [...$view.querySelectorAll(".r-on")].filter(x => !x.checked).map(x => +x.dataset.i),
      notes: [...$view.querySelectorAll(".r-notes")].map(x => x.value),
      fun: sel("fun"), turn: sel("turn"), opp: sel("opp"),
      follow: [...$view.querySelectorAll(".r-fol")].filter(x => x.checked).map(x => +x.dataset.i),
      changed: v("#r-changed"), best: v("#r-best"), bestWho: v("#r-bestwho"), praise: v("#r-praise"), next: v("#r-next"),
      tx: $view.querySelector("#r-tx").value, memo: v("#r-memo")
    });
    let dt;
    const keep = () => { clearTimeout(dt); dt = setTimeout(() => { if (!document.getElementById("r-tx") || TS !== t) return; t.form = collect(); saveDraft(); }, 400); };
    const $rf = $view.querySelector("#rform"); $rf.addEventListener("input", keep); $rf.addEventListener("change", keep);
    on("[data-g] button", "click", e => { const b = e.currentTarget; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); keep(); });
    on("#r-add", "click", () => {
      const q = v("#r-addq"); if (!q) return toast("질문을 적어 주세요");
      t.form = collect(); t.qs.push({ q, t: t.el, added: true }); saveDraft(); routes.tableend();
    });
    if (m) {
      const url = URL.createObjectURL(m.blob), el = document.createElement(m.kind === "video" ? "video" : "audio");
      el.controls = true; el.src = url; el.className = "media"; if (m.kind === "video") el.playsInline = true;
      $view.querySelector("#player").appendChild(el);
      on("#r-dl", "click", () => download(m.blob, `식탁수업_${new Date(t.started).toISOString().slice(0, 10)}.${extOf(m.mime)}`));
    }
    on("#r-ai", "click", async () => {
      const tx = $view.querySelector("#r-tx").value.trim();
      if (!tx) return toast("받아쓴 글이나 AI 대화가 비어 있어요");
      const p = [
        solo ? "아래는 내가 AI와 혼자 한 '식탁 수업' 대화야." : `아래는 우리 가족(${v("#r-people") || "가족"})이 한 '식탁 수업' 받아쓰기야. 음성 받아쓰기라 틀린 글자나 끊긴 말이 있을 수 있어.`,
        "결과지로 정리해 줘: 질문별로 나온 의견(누가 말했는지 알 수 있으면 이름과 함께) / 서로 다른 의견·반대 의견 / 생각이 바뀐 순간 / 오늘 가장 좋았던 생각 한 줄 / 칭찬 한 줄(과정 칭찬) / 다음에 이어 볼 질문.",
        "대화에 없는 말은 지어내지 말고, 알아듣기 어려운 부분은 [불분명]이라고 적어 줘.", "", tx
      ].join("\n");
      toast((await copy(p)) ? "복사했어요! AI 챗봇에 붙여 넣고, 정리된 글을 아래 칸에 붙여 넣으세요" : "복사가 안 됐어요");
    });
    on("#r-drop", "click", () => { if (!confirm("이 결과지와 녹음을 버릴까요? 되돌릴 수 없어요.")) return; TS = null; delete S.tableDraft; save(); go("home"); });
    on("#r-save", "click", async e => {
      const F = collect();
      const qs = t.qs.map((x, i) => ({ q: x.q, notes: (F.notes[i] || "").trim(), on: !F.off.includes(i) })).filter(x => x.on).map(({ q, notes }) => ({ q, notes }));
      if (!qs.length) return toast("이야기한 질문을 하나 이상 골라 주세요");
      e.currentTarget.disabled = true;
      const r = {
        id: uid(), kid: k.id, at: t.started || Date.now(), src: "table",
        problem: "🍽️ 식탁 수업: " + qs.map(x => x.q).join(" / "),
        stuck: "", changed: F.changed, explained: false, praise: F.praise, memo: F.memo,
        table: {
          mode: t.mode, secs: t.el, people: F.people, qs, fun: F.fun, turn: F.turn, opp: F.opp,
          follow: F.follow.map(i => T.follow[i]), best: F.best, bestWho: F.bestWho, next: F.next, transcript: F.tx,
          ai: solo ? { role: AIROLE[tset().aiRole], power: AIPOW[tset().aiPower] } : null,
          media: m ? { kind: m.kind, mime: m.mime, size: m.blob.size } : null
        },
        ver: "v16"
      };
      if (m) { try { await IDB.put(r.id, m.blob); } catch (err) { r.table.media.lost = true; toast("녹음 파일은 이 기기에 못 담았어요 — 먼저 '파일로 저장'을 눌러 주세요"); } }
      S.records.unshift(r); delete S.tableDraft; save(); TS = null;
      toast("결과지를 저장했어요"); go("rec/" + r.id);
    });
  };

  // 결과지를 글로 (가족 단톡방에 붙여 넣기 좋게)
  const tableText = r => {
    const x = r.table, L = [`🍽️ 식탁 수업 결과지 — ${fmtDate(r.at)} (${mmss(x.secs || 0)})`];
    if (x.people) L.push(`${x.mode === "solo" ? "나" : "함께한 사람"}: ${x.people}`);
    if (x.ai) L.push(`AI 교육자: ${x.ai.role} · ${x.ai.power}`);
    x.qs.forEach((q, i) => { L.push("", `${i + 1}. ${q.q}`); if (q.notes) L.push(q.notes); });
    L.push("");
    if (x.fun) L.push(`오늘 대화: ${x.fun}`);
    if (r.changed) L.push(`생각이 바뀐 순간: ${r.changed}`);
    if (x.best) L.push(`가장 좋았던 생각: ${x.best}${x.bestWho ? ` (${x.bestWho})` : ""}`);
    if (r.praise) L.push(`칭찬: ${r.praise}`);
    if (x.next) L.push(`다음 질문: ${x.next}`);
    L.push("", "— 마인드 그로잉 튜터");
    return L.join("\n");
  };

  // ---------- 스크린 시간표 ----------
  const DEF_SCHED = [
    { t: "화면 없는 시간", w: "저녁 6:00 ~ 8:00", d: "밥 먹고, 책 읽고, 밖에서 놀기" },
    { t: "AI 튜터 시간", w: "저녁 8:00 ~ 8:30", d: "약한 과목 30분, 튜터 지침으로" },
    { t: "주말 AI와 만드는 시간", w: "토요일 오후", d: "AI와 함께 무언가 만들기" }
  ];
  routes.sched = () => {
    const k = kid();
    top("스크린 시간표", true);
    const sc = (S.sched && S.sched[k.id]) || DEF_SCHED;
    h(`
      <p class="lead">하루를 세 칸으로만 나눠요. 다 쓰면 그림으로 저장해서 냉장고에 붙여 보세요.</p>
      ${sc.map((s, i) => `
        <div class="card slot s${i + 1}">
          <h3>${esc(s.t)}</h3>
          <label class="f">언제<input data-i="${i}" data-k="w" value="${esc(s.w)}"></label>
          <label class="f">무엇을<input data-i="${i}" data-k="d" value="${esc(s.d)}"></label>
        </div>`).join("")}
      <canvas class="sched" id="cv" width="1080" height="1350"></canvas>
      <div class="row"><button class="btn coral" id="png">그림으로 저장</button><button class="btn ghost" id="rs">처음 예시로</button></div>`);
    const cur = sc.map(s => Object.assign({}, s));
    const persist = () => { S.sched = S.sched || {}; S.sched[k.id] = cur; save(); };
    const paint = () => drawSched($view.querySelector("#cv"), k, cur);
    on("input[data-i]", "input", e => { const el = e.currentTarget; cur[+el.dataset.i][el.dataset.k] = el.value; persist(); paint(); });
    on("#png", "click", () => {
      const a = document.createElement("a"); a.href = $view.querySelector("#cv").toDataURL("image/png");
      a.download = `${k.name}_스크린시간표.png`; a.click(); toast("그림을 저장했어요");
    });
    on("#rs", "click", () => { if (S.sched) delete S.sched[k.id]; save(); render(); });
    paint();
  };
  function wrap(ctx, text, maxW) {
    const out = []; let line = "";
    for (const ch of String(text)) {
      if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch;
    }
    if (line) out.push(line);
    return out;
  }
  function drawSched(cv, k, sc) {
    const c = cv.getContext("2d"), W = cv.width, H = cv.height;
    const F = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
    c.fillStyle = "#f6f4ef"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#1b2a4a"; c.fillRect(0, 0, W, 250);
    c.fillStyle = "#fff"; c.font = `800 70px ${F}`; c.fillText(`${k.name}의 스크린 시간표`, 70, 140);
    c.fillStyle = "#ffb59f"; c.font = `500 36px ${F}`; c.fillText("화면은 줄이고, 생각은 키우고", 70, 200);
    const cols = ["#6c9a5c", "#ff7a59", "#5a7bd8"], icons = ["🌳", "💬", "🛠️"];
    sc.forEach((s, i) => {
      const y = 300 + i * 320;
      c.fillStyle = "#fff"; roundRect(c, 60, y, W - 120, 280, 34); c.fill();
      c.fillStyle = cols[i]; roundRect(c, 60, y, 26, 280, 13); c.fill();
      c.font = `64px ${F}`; c.fillText(icons[i], 120, y + 95);
      c.fillStyle = "#1d2433"; c.font = `800 52px ${F}`; c.fillText(s.t, 210, y + 90);
      c.fillStyle = cols[i]; c.font = `700 40px ${F}`; c.fillText(s.w, 120, y + 165);
      c.fillStyle = "#475467"; c.font = `500 36px ${F}`;
      wrap(c, s.d, W - 260).slice(0, 2).forEach((ln, j) => c.fillText(ln, 120, y + 222 + j * 44));
    });
    c.fillStyle = "#98a2b3"; c.font = `500 28px ${F}`; c.fillText("마인드 그로잉 튜터 · 에이아이랩", 70, H - 40);
  }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ---------- 앱 의견 남기기 (가족 시험) ----------
  routes.feedback = () => {
    const k = kid();
    top("앱 의견 남기기", true);
    const kinds = ["😣 불편한 점", "😊 좋은 점", "🙏 바라는 것", "💡 아이디어", "🐞 고장"];
    const list = (S.feedback || []).slice().sort((a, b) => b.at - a.at);
    h(`
      <p class="lead">가족 시험 의견을 모아요. 다 적으면 아래 '의견·기록 파일로 보내기'로 파일을 만들어 X PD에게 보내 주세요.</p>
      <div class="card">
        <div class="topics" id="fk">${kinds.map((x, i) => `<button data-k="${i}" ${i === 0 ? 'class="on"' : ""}>${x}</button>`).join("")}</div>
        <label class="f">어느 화면에서? (선택)<select id="fs"><option>전체</option><option>홈</option><option>튜터와 문제 풀기</option><option>오늘의 문제</option><option>어른 모드</option><option>시연 대화</option><option>기록</option><option>식탁 수업</option><option>식탁 수업 결과지</option><option>스크린 시간표</option><option>설치</option><option>영어 화상 수업</option><option>수학</option><option>새 토플</option></select></label>
        <label class="f">의견<textarea id="ft" placeholder="예: 오늘의 문제가 너무 쉬워요 / 글씨가 작아요"></textarea></label>
        <button class="btn coral block" id="fsave">의견 저장</button>
      </div>
      ${list.length ? list.map(f => `<div class="card"><div class="note">${fmtDate(f.at)} · ${esc(f.who)} · ${esc(f.screen)}</div><div class="tags" style="margin:4px 0 6px"><span class="tag c">${esc(f.kind)}</span></div><div>${esc(f.text)}</div></div>`).join("") : `<div class="empty">아직 의견이 없어요.</div>`}
      <button class="btn ghost block" id="fexp">의견·기록 파일로 보내기</button>`);
    let fk = 0;
    on("#fk button", "click", e => { fk = +e.currentTarget.dataset.k; $view.querySelectorAll("#fk button").forEach(b => b.classList.toggle("on", b === e.currentTarget)); });
    on("#fsave", "click", () => {
      const text = $view.querySelector("#ft").value.trim();
      if (!text) return toast("의견을 적어 주세요");
      S.feedback = S.feedback || [];
      S.feedback.push({ id: uid(), at: Date.now(), who: k.name, kind: kinds[fk], screen: $view.querySelector("#fs").value, text, ver: "v16" });
      save(); toast("고마워요! 저장했어요"); render();
    });
    on("#fexp", "click", () => {
      const blob = new Blob([JSON.stringify({ app: "mind-growing-tutor", v: 2, kids: S.kids, records: S.records, feedback: S.feedback || [] }, null, 1)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = `마인드그로잉_의견_${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  };

  // ---------- 설치 안내 ----------
  let deferred = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", () => toast("설치됐어요! 홈 화면에서 열어 보세요"));
  routes.install = () => {
    top("폰에 설치하기", true);
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    h(`
      ${standalone ? `<div class="card"><h3>이미 앱으로 열려 있어요 👍</h3></div>` : ""}
      ${deferred ? `<button class="btn coral block" id="inst" style="margin-bottom:14px">지금 설치하기</button>` : ""}
      <div class="card" ${ios ? 'style="border-color:#ff7a59"' : ""}>
        <h3>아이폰 · 아이패드 (Safari)</h3>
        <ol class="steps"><li>Safari로 이 주소를 열어요 (다른 앱 안의 브라우저 X)</li><li>아래쪽 <b>공유 버튼</b>(네모에 위 화살표)을 눌러요</li><li><b>홈 화면에 추가</b> → <b>추가</b></li></ol>
      </div>
      <div class="card" ${android ? 'style="border-color:#ff7a59"' : ""}>
        <h3>안드로이드 (Chrome)</h3>
        <ol class="steps"><li>Chrome으로 이 주소를 열어요</li><li>위 <b>지금 설치하기</b> 버튼, 또는 오른쪽 위 <b>⋮ 메뉴 → 앱 설치</b>(또는 홈 화면에 추가)</li></ol>
      </div>
      <div class="card" ${!ios && !android ? 'style="border-color:#ff7a59"' : ""}>
        <h3>PC (Chrome · Edge)</h3>
        <ol class="steps"><li>주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 화살표)을 눌러요</li><li>또는 메뉴 → <b>앱 → 이 사이트를 앱으로 설치</b></li></ol>
      </div>
      <p class="note">설치해도 기록은 이 기기 안에만 있어요. 다른 기기로 옮길 땐 <a href="#records">기록</a>에서 파일로 내보내고 불러오세요.</p>`);
    on("#inst", "click", async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; render(); });
  };

  // ---------- 안내 ----------
  routes.about = () => {
    top("이 앱은?", true);
    h(`
      <div class="card"><h3>마인드 그로잉 튜터 — 가족 시험판</h3>
        <p>AI가 정답을 주는 대신, 질문으로 아이가 스스로 생각하게 돕는 튜터예요. 에이아이랩 영상 「1억 원 학교 vs 0원 우리 집」에서 만든 지침을 앱으로 옮기는 중이에요.</p>
        <p class="note">지금은 1단계 시험판이에요. 우리 가족이 먼저 써 보고, 다음 단계에서 앱 안 AI 대화와 로그인을 붙여요.</p></div>
      <div class="card"><h3>지금 되는 것</h3><ul class="check-list"><li>학년별 오늘의 문제 (또는 직접 적기)</li><li>어른 모드: 부모 연습 · 생각 문제 · 배우는 어른</li><li>앱 의견 남기기</li><li>튜터 지침 + 문제를 한 번에 복사</li><li>시연 대화 다시 보기</li><li>막힌 곳 기록 · 모아 보기 · 내보내기</li><li>식탁 수업 15분: 함께 하기(녹음·영상·자동 받아쓰기 → 끝나면 바로 결과지 설문) · 혼자 하기(AI가 반대편에 서는 교육자)</li><li>🎥 영어 화상 수업: 퓨어데이 튜터 7명 · 대본 수업 6개 · 따라 말하면 발음 채점 · 내 발음 녹음 비교 · 수업 녹음·녹화</li><li>스크린 시간표</li><li>안드로이드 · 아이폰 · PC 설치</li></ul></div>
      <div class="card"><h3>다음 단계</h3><ul class="steps"><li>앱 안에서 바로 AI 튜터와 대화</li><li>대화 끝 기록 카드를 AI가 자동으로</li><li>부모 구글 로그인, 폰·PC 같은 기록</li></ul></div>
      <div class="card"><h3>개인정보</h3><p class="note" style="margin:0">아이 실명·사진·학교는 받지 않아요. 별명·학년·기록은 이 기기 브라우저에만 저장돼요. 식탁 수업의 녹음·영상 파일도 이 기기 안에만 있어요. 단, 자동 받아쓰기를 켜면 말소리가 브라우저 회사(구글·애플)의 음성 인식 서버로 가서 글로 바뀌어요 — 싫으면 설정에서 끄면 돼요.</p></div>
      <p class="note">버전 v6 · 2026-11-30</p>`);
  };

  // ---------- 다른 파일(english.js)이 쓰는 도구 ----------
  window.MG = { routes, S, save, kid, h, on, top, toast, esc, uid, go, render, fmtDate, IDB, mmss, download, extOf, pickMime, copy, $view, onLeave: fn => { leaveFn = fn; } };

  // ---------- 서비스 워커 (오프라인 · 설치) ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  // english.js 등 뒤에 오는 파일이 길을 등록한 다음에 첫 화면을 그림
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
