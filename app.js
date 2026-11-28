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
  function render() {
    const name = (location.hash || "#home").slice(1).split("/")[0];
    const arg = (location.hash || "").split("/")[1];
    if (!kid() && name !== "kid" && name !== "install") return routes.kid();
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
      <div class="intro">🌱 <b>마인드 그로잉 튜터</b>는 정답 대신 질문으로 생각을 키워요. 오늘의 문제를 풀고, 어디서 막혔는지 남겨 보세요.</div>
      <div class="hello"><h2>${esc(k.name)}, 오늘은 어떤 생각을 해 볼까?</h2><p>${esc(k.grade)} · 기록 ${n}개 · <a href="#kid">사람 바꾸기</a></p></div>
      <div class="menu">
        ${k.grade === "어른"
          ? `<button class="tile wide main" data-go="tutor"><span class="ic">🌱</span><div><b>어른 모드</b><br><span>👪 부모 연습 · 💭 생각 문제 · 📚 배우는 어른</span></div></button>`
          : `<button class="tile wide main" data-go="tutor"><span class="ic">💬</span><div><b>튜터와 문제 풀기</b><br><span>📅 오늘의 문제가 기다려요 · 직접 적어도 돼요</span></div></button>`}
        <button class="tile" data-go="demo"><span class="ic">🍎</span><b>시연 대화 보기</b><span>영상 속 사과·배 문제 대화</span></button>
        <button class="tile" data-go="records"><span class="ic">📒</span><b>기록</b><span>어디서 막혔는지 모아 보기</span></button>
        <button class="tile" data-go="table"><span class="ic">🍽️</span><b>식탁 질문 15분</b><span>정답 없는 질문 + 꼬리질문</span></button>
        <button class="tile" data-go="sched"><span class="ic">🗓️</span><b>스크린 시간표</b><span>하루 3칸, 그림으로 저장</span></button>
        <button class="tile" data-go="install"><span class="ic">📲</span><b>폰에 설치하기</b><span>안드로이드 · 아이폰 · PC</span></button>
        <button class="tile" data-go="about"><span class="ic">ℹ️</span><b>이 앱은?</b><span>시험판 안내</span></button>
        <button class="tile wide" data-go="feedback"><span class="ic">💌</span><div><b>앱 의견 남기기</b><br><span>불편한 점 · 좋은 점 · 바라는 것 — 가족 시험 의견을 모아요</span></div></button>
      </div>`);
    on("[data-go]", "click", e => go(e.currentTarget.dataset.go));
  };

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
          <div class="d">${fmtDate(r.at)}${r.src === "demo" ? " · 시연 연습" : ""}</div>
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

  // ---------- 식탁 질문 15분 ----------
  let timerId = null;
  routes.table = () => {
    top("식탁 질문 15분", true);
    let qi = Math.floor(Math.random() * T.questions.length);
    let left = 15 * 60;
    clearInterval(timerId); timerId = null;
    h(`
      <p class="lead">휴대폰은 바구니에! 정답 없는 질문 하나에, 꼬리질문 세 개.</p>
      <div class="q-card"><div class="n" id="qn"></div><div class="q" id="qq"></div></div>
      <div class="row" style="margin-bottom:14px"><button class="btn ghost" id="qnext">다른 질문</button></div>
      <div class="card"><h3>꼬리질문</h3><ol class="follow">${T.follow.map(f => `<li>${esc(f)}</li>`).join("")}</ol></div>
      <div class="card"><div class="timer" id="tm">15:00</div><div class="row"><button class="btn coral" id="tgo">시작</button><button class="btn ghost" id="treset">처음으로</button></div></div>`);
    const show = () => { $view.querySelector("#qn").textContent = `질문 ${qi + 1} / ${T.questions.length}`; $view.querySelector("#qq").textContent = T.questions[qi]; };
    const draw = () => { $view.querySelector("#tm").textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`; };
    show();
    on("#qnext", "click", () => { qi = (qi + 1) % T.questions.length; show(); });
    on("#tgo", "click", e => {
      if (timerId) { clearInterval(timerId); timerId = null; e.currentTarget.textContent = "계속"; return; }
      e.currentTarget.textContent = "잠깐 멈춤";
      timerId = setInterval(() => {
        if (!document.getElementById("tm")) { clearInterval(timerId); timerId = null; return; }
        left--; draw();
        if (left <= 0) { clearInterval(timerId); timerId = null; toast("15분 끝! 오늘 나온 생각 중 가장 좋았던 건?"); if (navigator.vibrate) navigator.vibrate(300); }
      }, 1000);
    });
    on("#treset", "click", () => { clearInterval(timerId); timerId = null; left = 15 * 60; draw(); $view.querySelector("#tgo").textContent = "시작"; });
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
        <label class="f">어느 화면에서? (선택)<select id="fs"><option>전체</option><option>홈</option><option>튜터와 문제 풀기</option><option>오늘의 문제</option><option>어른 모드</option><option>시연 대화</option><option>기록</option><option>식탁 질문</option><option>스크린 시간표</option><option>설치</option></select></label>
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
      S.feedback.push({ id: uid(), at: Date.now(), who: k.name, kind: kinds[fk], screen: $view.querySelector("#fs").value, text, ver: "v3" });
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
      <div class="card"><h3>지금 되는 것</h3><ul class="check-list"><li>학년별 오늘의 문제 (또는 직접 적기)</li><li>어른 모드: 부모 연습 · 생각 문제 · 배우는 어른</li><li>앱 의견 남기기</li><li>튜터 지침 + 문제를 한 번에 복사</li><li>시연 대화 다시 보기</li><li>막힌 곳 기록 · 모아 보기 · 내보내기</li><li>식탁 질문 15분, 스크린 시간표</li><li>안드로이드 · 아이폰 · PC 설치</li></ul></div>
      <div class="card"><h3>다음 단계</h3><ul class="steps"><li>앱 안에서 바로 AI 튜터와 대화</li><li>대화 끝 기록 카드를 AI가 자동으로</li><li>부모 구글 로그인, 폰·PC 같은 기록</li></ul></div>
      <div class="card"><h3>개인정보</h3><p class="note" style="margin:0">아이 실명·사진·학교는 받지 않아요. 별명과 학년만 이 기기 브라우저에 저장되고, 어디로도 보내지 않아요.</p></div>
      <p class="note">버전 v4 · 2026-11-28</p>`);
  };

  // ---------- 서비스 워커 (오프라인 · 설치) ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  render();
})();
