// 마인드 그로잉 튜터 — 🎥 영어 화상 수업 (v6)
// 퓨어데이 캐릭터 튜터가 화상 통화처럼 말하고(음성 합성), 내가 따라 말하면 영어 음성 인식으로 알아들은 만큼 채점.
// 내 목소리·얼굴은 녹음·녹화해서 튜터 발음과 비교. 서버·AI API 없이 돌아가는 대본 수업 (자유 대화는 2단계).
(() => {
  "use strict";
  const M = window.MG, E = window.ENGLISH;
  if (!M || !E) return;
  const { routes, S, save, kid, h, on, top, toast, esc, uid, go, fmtDate, IDB, mmss, download, extOf, pickMime } = M;
  const $view = M.$view;
  const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const ESET_DEF = { tutor: "mia", ko: true, slow: false, cam: true, rec: "off", compare: true, asr: "whisper" };
  const eset = () => Object.assign({}, ESET_DEF, S.engSet || {});
  const setE = (k, v) => { S.engSet = Object.assign(eset(), { [k]: v }); save(); };
  const tutorOf = id => E.tutors.find(t => t.id === id) || E.tutors[0];
  const lessonOf = id => E.lessons.find(l => l.id === id) || E.lessons[0];
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---------- 글 비교 (알아들은 말 ↔ 목표 문장) ----------
  const CONTR = { "i'm": "i am", "im": "i am", "it's": "it is", "its": "it is", "i'll": "i will", "what's": "what is", "whats": "what is", "i'd": "i would", "that's": "that is", "thats": "that is", "you're": "you are", "youre": "you are", "don't": "do not", "dont": "do not", "can't": "can not", "cant": "can not", "cannot": "can not", "name's": "name is", "we'll": "we will", "let's": "let us", "lets": "let us", "here's": "here is" };
  // 음성 인식이 자주 바꿔 적는 같은 소리 말
  const SAME = { eye: "i", aye: "i", two: "to", too: "to", "2": "to", four: "for", "4": "for", fore: "for", u: "you", ya: "you", r: "are", ur: "your", yeah: "yes", yep: "yes", ok: "okay", hey: "hi", tank: "thank", sank: "thank", tanks: "thanks", wanna: "want", gonna: "going", latte: "latte", lotte: "latte", lottie: "latte", heres: "here", these: "this", dis: "this", da: "the" };
  const norm = s => String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean)
    .map(w => CONTR[w] || w).join(" ").trim();
  const words = s => norm(s).split(" ").filter(Boolean);
  const canon = w => SAME[w.replace(/'/g, "")] || w.replace(/'/g, "");
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // 1 = 맞음, 0.7 = 거의 (소리가 비슷), 0 = 다름
  function wmatch(a, b) {
    a = canon(a); b = canon(b);
    if (a === b) return 1;
    if (a.length >= 3 && b.length >= 3 && 1 - lev(a, b) / Math.max(a.length, b.length) >= 0.6) return 0.7;
    if ((a.endsWith("s") && a.slice(0, -1) === b) || (b.endsWith("s") && b.slice(0, -1) === a)) return 0.7;
    return 0;
  }
  // 목표 문장 단어마다 점수 (무게 있는 가장 긴 공통 부분열)
  function scoreWords(target, heard) {
    const T = words(target), H0 = words(heard), H = [];
    // 붙여 쓰는 말을 띄어 알아들으면 합침 (water color → watercolor)
    for (let j = 0; j < H0.length; j++) { if (j + 1 < H0.length && T.includes(H0[j] + H0[j + 1]) && !T.includes(H0[j])) { H.push(H0[j] + H0[j + 1]); j++; } else H.push(H0[j]); }
    const dp = Array.from({ length: T.length + 1 }, () => new Array(H.length + 1).fill(0));
    for (let i = T.length - 1; i >= 0; i--) for (let j = H.length - 1; j >= 0; j--) {
      const m = wmatch(T[i], H[j]);
      dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], m ? dp[i + 1][j + 1] + m : 0);
    }
    const ok = new Array(T.length).fill(0);
    let i = 0, j = 0;
    while (i < T.length && j < H.length) {
      const m = wmatch(T[i], H[j]);
      if (m && Math.abs(dp[i][j] - (dp[i + 1][j + 1] + m)) < 1e-9) { ok[i] = m; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
    }
    const sum = ok.reduce((a, x) => a + x, 0);
    return { T, ok, score: T.length ? Math.round(100 * sum / T.length) : 0 };
  }
  const PASS = 75;
  // 화면에 보여 줄 원래 단어(대문자·문장부호 그대로)와 채점 단어를 맞춤 — 아직 채점 전이면 색 없이
  function coloredTarget(target, res) {
    if (!res) return target.split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(" ");
    const raw = target.split(/\s+/);
    let k = 0;
    return raw.map(w => {
      const n = words(w).length || 0;
      const v = n ? Math.min(...res.ok.slice(k, k + n)) : 1;
      k += n;
      return `<span class="w ${v === 1 ? "ok" : v > 0 ? "near" : "bad"}">${esc(w)}</span>`;
    }).join(" ");
  }
  const globRe = p => new RegExp("^" + p.split("*").map(x => norm(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*.*\\s*") + "$");
  const accepts = (step, heard) => step.accept.some(p => globRe(p).test(norm(heard)));

  // ---------- 목소리 (음성 합성) ----------
  let voices = [];
  const loadVoices = () => { voices = synth ? synth.getVoices() : []; };
  if (synth) { loadVoices(); synth.addEventListener && synth.addEventListener("voiceschanged", loadVoices); }
  function voiceFor(t) {
    if (!voices.length) loadVoices();
    const en = voices.filter(v => /^en[-_]/i.test(v.lang));
    const prefs = t.accent === "en-GB" && t.gender === "f" ? E.voicePref.gb.concat(E.voicePref.f) : E.voicePref[t.gender];
    for (const p of prefs) { const v = en.find(x => x.name.startsWith(p) || x.name.includes(p)); if (v) return v; }
    return en.find(x => x.lang.replace("_", "-") === t.accent) || en[0] || null;
  }
  // 튜터 대사 = media/voice/<튜터>/<해시>.mp3 (tools/tutor_voice.py 로 만듦). 폰은 첫 터치 전엔 소리를 막아서
  // '연결하기' 터치 때 이 오디오 하나를 열어 두고(unlock) 계속 같은 것으로 재생한다.
  const vkey = s => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(16).padStart(8, "0"); };
  const VO = new Audio(); VO.preload = "auto"; VO.setAttribute("playsinline", "");
  const voiceUrl = (t, text) => `media/voice/${t.id}/${vkey(text)}.mp3`;
  function unlockAudio(t) {
    try { VO.muted = true; VO.src = voiceUrl(t, t.hello); const p = VO.play(); if (p) p.then(() => { VO.pause(); VO.muted = false; }).catch(() => { VO.muted = false; }); } catch (e) { VO.muted = false; }
    if (synth) { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (e) { /* 무시 */ } }
  }
  function synthSpeak(t, text, slow) {
    return new Promise(res => {
      if (!synth) return res();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = voiceFor(t);
      if (v) u.voice = v;
      u.lang = (v && v.lang) || t.accent;
      u.rate = t.rate * (slow ? 0.72 : 1); u.pitch = t.pitch;
      let done = false;
      const fin = () => { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 2500 + text.length * (slow ? 140 : 95));
      synth.speak(u);
    });
  }
  function stopVoice() { try { VO.pause(); } catch (e) { /* 무시 */ } if (synth) synth.cancel(); }
  function speak(t, text, slow) {
    return new Promise(res => {
      let done = false, to = null;
      const fin = () => { if (!done) { done = true; clearTimeout(to); VO.onended = VO.onerror = null; res(); } };
      const fallback = () => { VO.onended = VO.onerror = null; synthSpeak(t, text, slow).then(fin); };
      stopVoice();
      to = setTimeout(fin, 4000 + text.length * (slow ? 160 : 110));
      VO.muted = false;
      VO.src = voiceUrl(t, text);
      VO.defaultPlaybackRate = VO.playbackRate = slow ? 0.75 : 1;
      try { VO.preservesPitch = true; } catch (e) { /* 무시 */ }
      VO.onended = fin;
      VO.onerror = fallback;
      const p = VO.play();
      if (p) p.catch(err => {
        if (err && err.name === "NotAllowedError") { toast("화면을 한 번 눌러 소리를 켜 주세요"); document.addEventListener("pointerdown", () => { VO.play().catch(fallback); }, { once: true }); }
        else fallback();
      });
    });
  }

  // ---------- 듣기 (영어 음성 인식) ----------
  function listen(onInterim, good) {
    return new Promise(res => {
      if (!SRc) return res({ err: "nosr" });
      const sr = new SRc();
      sr.lang = "en-US"; sr.continuous = false; sr.interimResults = true; sr.maxAlternatives = 5;
      let alts = [], err = "", last = "", stopT = null;
      const stop = () => { try { sr.stop(); } catch (x) { /* 무시 */ } };
      sr.onresult = e => {
        const r = e.results[e.results.length - 1];
        if (r.isFinal) { alts = Array.from(r).map(a => a.transcript); stop(); }
        else {
          last = Array.from(e.results).map(x => x[0].transcript).join(" ").trim();
          if (onInterim) onInterim(last);
          if (good && good(last)) stop(); // 이미 맞게 말했으면 기다리지 않음
        }
      };
      sr.onerror = e => { err = e.error; };
      sr.onend = () => { clearTimeout(stopT); if (C) C.sr = null; if (!alts.length && last) alts = [last]; res({ alts, err: alts.length ? "" : err }); };
      if (C) C.sr = sr;
      try { sr.start(); } catch (x) { res({ err: "start" }); }
      stopT = setTimeout(stop, 7000);
    });
  }

  // ---------- 듣기 2: 녹음 → 이 기기에서 Whisper (조금 늦지만 녹음만 되면 채점됨) ----------
  // 까닭 (2026-11-30 페인터): PC 에서 브라우저 음성 인식이 계속 "못 들었다" — 그런데 내 발음 녹음은 잘 됨.
  // 브라우저 인식은 다른 마이크를 쓰거나 서버에 못 닿을 때가 있어, 녹음한 소리를 직접 분석한다. 소리는 기기 밖으로 안 나감.
  const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  const ASR_MODEL = MOBILE ? "Xenova/whisper-tiny.en" : "Xenova/whisper-base.en";
  let asrP = null, asrProg = null, asrReady = false;
  function loadASR() {
    if (!asrP) {
      asrP = import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2").then(T => {
        T.env.allowLocalModels = false;
        return T.pipeline("automatic-speech-recognition", ASR_MODEL, { progress_callback: p => { if (asrProg) asrProg(p); } });
      }).then(p => { asrReady = true; return p; });
      asrP.catch(() => { asrP = null; });
    }
    return asrP;
  }
  async function toPCM16k(blob) {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const buf = await blob.arrayBuffer();
    const audio = await new Promise((res, rej) => { const p = ac.decodeAudioData(buf, res, rej); if (p && p.catch) p.catch(rej); });
    try { ac.close(); } catch (e) { /* 무시 */ }
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(audio.duration * 16000)), 16000);
    const src = off.createBufferSource(); src.buffer = audio; src.connect(off.destination); src.start();
    return (await off.startRendering()).getChannelData(0);
  }
  // 말을 시작했다가 1.2초 조용하면 저절로 멈춤 (최대 10초). 한 번 더 누르면 바로 멈춤.
  async function recordUtterance(onLevel) {
    let st;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { return { err: "not-allowed" }; }
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an);
    const data = new Float32Array(an.fftSize);
    const mime = pickMime("audio"), r = new MediaRecorder(st, mime ? { mimeType: mime } : undefined), ch = [];
    r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    return new Promise(res => {
      let spoke = false, lastLoud = 0, floor = 0, n = 0, tick = null;
      const t0 = performance.now();
      const stop = () => { if (r.state !== "inactive") r.stop(); };
      if (C) C.recStop = stop;
      r.onstop = () => {
        clearInterval(tick); if (C) C.recStop = null;
        st.getTracks().forEach(x => x.stop()); try { ac.close(); } catch (e) { /* 무시 */ }
        res({ blob: new Blob(ch, { type: r.mimeType || mime || "audio/webm" }), spoke });
      };
      r.start();
      tick = setInterval(() => {
        an.getFloatTimeDomainData(data);
        let sum = 0; for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length), now = performance.now();
        if (now - t0 < 300) { floor += rms; n++; return; }
        const th = Math.max(0.012, (floor / Math.max(1, n)) * 3);
        if (onLevel) onLevel(Math.min(1, rms / (th * 4)), spoke);
        if (rms > th) { spoke = true; lastLoud = now; }
        if (spoke && now - lastLoud > 1200) stop();
        if (now - t0 > (spoke ? 10000 : 7000)) stop();
      }, 60);
    });
  }
  async function listenWhisper(ui) {
    if (!navigator.mediaDevices || !window.MediaRecorder) return { err: "audio-capture" };
    loadASR(); // 녹음하는 동안 모델을 미리 받기 시작
    const rec = await recordUtterance(ui.level);
    if (rec.err) return { err: rec.err };
    if (!rec.spoke || !rec.blob.size) return { err: "no-speech", blob: rec.blob };
    ui.status(asrReady ? "🎯 내 발음을 확인하는 중…" : "🎯 음성 인식 모델을 받는 중… (처음 한 번만)");
    asrProg = p => { if (p && p.status === "progress" && p.total > 1e6) ui.status(`🎯 음성 인식 모델을 받는 중… ${Math.round(p.progress || 0)}% (처음 한 번만)`); };
    try {
      const asr = await loadASR();
      ui.status("🎯 내 발음을 확인하는 중…");
      const pcm = await toPCM16k(rec.blob);
      const out = await asr(pcm);
      const text = String((out && out.text) || "").replace(/\[[^\]]*\]|\([^)]*\)/g, "").trim();
      return { alts: text ? [text] : [], err: text ? "" : "no-speech", blob: rec.blob };
    } catch (e) {
      console.warn("whisper", e);
      return { err: "asr", blob: rec.blob };
    } finally { asrProg = null; }
  }

  // ---------- 수업 하나 (화상 통화) ----------
  let C = null; // 지금 통화
  function hangup() {
    if (!C) return;
    C.alive = false;
    stopVoice();
    if (C.sr) { try { C.sr.abort(); } catch (x) { /* 무시 */ } }
    if (C.attempt && C.attempt.state !== "inactive") { try { C.attempt.stop(); } catch (x) { /* 무시 */ } }
    if (C.rec && C.rec.state !== "inactive") { try { C.rec.stop(); } catch (x) { /* 무시 */ } }
    if (C.stream) C.stream.getTracks().forEach(t => t.stop());
    clearInterval(C.tick);
  }

  async function openMedia(set) {
    const wantVideo = set.cam || set.rec === "video", wantAudio = set.rec !== "off";
    if (!(wantVideo || wantAudio) || !navigator.mediaDevices) return;
    try {
      C.stream = await navigator.mediaDevices.getUserMedia({ audio: wantAudio, video: wantVideo ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } : false });
    } catch (e) {
      try { C.stream = await navigator.mediaDevices.getUserMedia({ audio: wantAudio, video: wantVideo }); } catch (e1) { C.stream = null; toast("카메라를 쓸 수 없어요 — 허용했는지 확인해 주세요"); }
    }
    if (C.stream && set.rec !== "off" && window.MediaRecorder) {
      const kind = set.rec === "video" && C.stream.getVideoTracks().length ? "video" : "audio";
      const src = kind === "video" ? C.stream : new MediaStream(C.stream.getAudioTracks());
      const mime = pickMime(kind);
      try {
        C.rec = new MediaRecorder(src, mime ? { mimeType: mime } : undefined);
        C.recChunks = []; C.recKind = kind; C.recMime = C.rec.mimeType || mime;
        C.rec.ondataavailable = e => { if (e.data && e.data.size) C.recChunks.push(e.data); };
        C.rec.start(1000);
      } catch (e) { C.rec = null; }
    }
  }
  // 내 발음 녹음 (채점과 따로 — 같이 하면 마이크를 두 곳이 잡아 폰에서 인식이 안 됨). 4.5초 또는 다시 누르면 멈춤
  async function recordMine(onStart) {
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast("이 브라우저는 녹음을 못 해요"); return null; }
    let st;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast("마이크 권한이 필요해요"); return null; }
    const mime = pickMime("audio"), r = new MediaRecorder(st, mime ? { mimeType: mime } : undefined), ch = [];
    r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    return new Promise(res => {
      r.onstop = () => { st.getTracks().forEach(x => x.stop()); if (C) C.attempt = null; res(new Blob(ch, { type: r.mimeType || mime || "audio/webm" })); };
      r.start(); if (C) C.attempt = r; if (onStart) onStart(() => { if (r.state !== "inactive") r.stop(); });
      setTimeout(() => { if (r.state !== "inactive") r.stop(); }, 4500);
    });
  }

  // 튜터 화면: 영상 파일이 있으면 상태별 영상, 없으면 이름 카드 + 움직임
  // 영상이 있는 튜터: 네 상태 영상을 겹쳐 미리 불러 두고 보이는 것만 바꿈 (깜빡임 없이)
  const STATES = ["idle", "talk", "nod", "praise"];
  function stageHTML(t) {
    const f = t.files || {};
    return f.idle
      ? `<div class="tvs" id="tvs">${STATES.filter(k => f[k]).map(k => `<video class="tv${k === "idle" ? " on" : ""}" data-s="${k}" src="${esc(f[k])}" poster="${esc(f.poster || f.face || "")}" muted playsinline preload="auto" ${k === "idle" || k === "talk" ? "loop" : ""} ${k === "idle" ? "autoplay" : ""}></video>`).join("")}</div>`
      : `<div class="avatar" id="av" style="--c:${t.color}">${f.face ? `<img src="${esc(f.face)}" alt="">` : `<span>${esc(t.en.slice(0, 1))}</span>`}<i class="mouth"></i></div>`;
  }
  function act(state) {
    if (!C || !C.alive) return;
    C.state = state;
    const tvs = document.getElementById("tvs");
    if (tvs) {
      const vids = [...tvs.querySelectorAll("video")];
      const v = vids.find(x => x.dataset.s === state) || vids.find(x => x.dataset.s === "idle");
      if (!v) return;
      if (!v.classList.contains("on")) {
        if (!v.loop || state === "talk") v.currentTime = 0;
        v.play().catch(() => {});
        vids.forEach(x => x.classList.toggle("on", x === v));
      }
      if (!v.loop) { const me = C; v.onended = () => { if (C === me && C.state === state) act(C.speaking ? "talk" : "idle"); }; }
      return;
    }
    const av = document.getElementById("av");
    if (av) {
      av.className = "avatar " + state;
      if (state === "nod" || state === "praise") { clearTimeout(C.actT); C.actT = setTimeout(() => act(C.speaking ? "talk" : "idle"), 1800); }
    }
  }
  async function say(text, ko, slow) {
    const c = C;
    if (!c || !c.alive) return;
    cap(text, ko);
    c.speaking = true; act("talk");
    await speak(c.t, text, slow);
    c.speaking = false;
    if (C === c && c.alive && c.state === "talk") act("idle");
  }
  function cap(en, ko) {
    const c = document.getElementById("cap"); if (!c) return;
    c.innerHTML = `<div class="en">${esc(en)}</div>${eset().ko && ko ? `<div class="ko">${esc(ko)}</div>` : ""}`;
  }

  routes.english = () => {
    const k = kid(), set = eset();
    top("영어 화상 수업", true);
    const best = id => {
      const rs = S.records.filter(r => r.kid === k.id && r.src === "english" && r.eng && r.eng.lesson === id);
      return rs.length ? Math.max(...rs.map(r => r.eng.avg || 0)) : null;
    };
    h(`
      <p class="lead">퓨어데이 친구들이 영어 선생님이 돼서 화상으로 수업해요. 듣고 → 따라 말하면 → 알아들은 만큼 바로 채점해요.</p>
      <h3 class="sec">1. 오늘의 튜터</h3>
      <div class="tutors">${E.tutors.map(t => `
        <button data-t="${t.id}" class="${set.tutor === t.id ? "on" : ""}" style="--c:${t.color}">
          <span class="face">${t.files && t.files.face ? `<img src="${esc(t.files.face)}" alt="">` : esc(t.name.slice(0, 1))}</span>
          <b>${esc(t.name)}</b><span>${esc(t.tag)}</span></button>`).join("")}</div>
      <div class="row" style="margin:-4px 0 14px"><button class="btn ghost small" id="hi">🔊 튜터 목소리 들어 보기</button></div>
      <h3 class="sec">2. 수업 고르기</h3>
      <div class="lessons">${E.lessons.map(l => { const b = best(l.id); return `
        <button class="lesson" data-l="${l.id}"><span class="lv">${esc(l.level)}</span><b>${esc(l.title)}</b><span class="g">${esc(l.goal)}</span>${b != null ? `<span class="tag ${b >= 80 ? "ok" : "c"}">최고 ${b}점</span>` : ""}</button>`; }).join("")}</div>
      <details class="card more" style="margin-top:14px"><summary>⚙️ 수업 설정 (다음에도 그대로)</summary>
        <div style="margin-top:12px">
          <label class="check"><input type="checkbox" id="e-ko" ${set.ko ? "checked" : ""}> 한국어 자막 보기</label>
          <label class="check"><input type="checkbox" id="e-slow" ${set.slow ? "checked" : ""}> 튜터가 천천히 말하기</label>
          <label class="check"><input type="checkbox" id="e-cam" ${set.cam ? "checked" : ""}> 내 얼굴 화면 (카메라)</label>
          <p class="note" style="margin:4px 0 6px">채점 방식</p>
          <div class="topics" data-g="asr">${[["whisper", "🎯 정확하게 (추천)"], ["browser", "⚡ 빠르게"]].map(([v, l]) => `<button data-v="${v}" class="${set.asr === v ? "on" : ""}">${l}</button>`).join("")}</div>
          <p class="note" style="margin:-4px 0 10px">🎯 정확하게 = 내 목소리를 녹음해서 이 기기에서 직접 확인해요 (몇 초 걸림, 처음 한 번 인식 모델 ${MOBILE ? "약 40MB" : "약 80MB"}를 받음, 소리는 밖으로 안 나감). 모든 시도가 '▶ 내 발음'으로 남아요. ⚡ 빠르게 = 브라우저 음성 인식 (구글·애플 서버, 기기에 따라 못 알아들을 수 있음).</p>
          <label class="check"><input type="checkbox" id="e-cmp" ${set.compare ? "checked" : ""}> 🎙 내 발음 녹음 버튼 (녹음해서 튜터 발음과 비교)</label>
          <p class="note" style="margin:4px 0 6px">수업 전체 기록</p>
          <div class="topics" data-g="rec">${[["off", "기록 안 함"], ["audio", "🎙 수업 녹음"], ["video", "🎥 수업 영상 녹화"]].map(([v, l]) => `<button data-v="${v}" class="${set.rec === v ? "on" : ""}">${l}</button>`).join("")}</div>
          <p class="note" style="margin:0">${SRc ? "발음 채점은 브라우저의 영어 음성 인식(구글·애플)으로 '알아들은 만큼'을 재요 — 말소리가 그 회사 서버로 가요. 녹음·영상은 이 기기에만 저장돼요." : "⚠️ 이 브라우저는 음성 인식이 없어 채점이 안 돼요. 안드로이드·PC는 Chrome, 아이폰은 Safari로 열어 주세요. 녹음해서 직접 비교는 돼요."}</p>
        </div></details>
      <details class="card more"><summary>🎤 마이크 허용 창이 매번 뜨면</summary>
        <ul class="steps" style="margin-top:10px">
          <li><b>안드로이드 (Chrome)</b>: 허용 창에서 '이번만 허용' 말고 <b>'방문할 때마다 허용'</b>(또는 '허용')을 눌러 주세요. 이미 '이번만'을 골랐다면 주소창 왼쪽 아이콘 → <b>권한</b> → 마이크·카메라를 '허용'으로.</li>
          <li><b>아이폰 (Safari)</b>: 주소창 왼쪽 <b>'가가'</b> → <b>웹사이트 설정</b> → 마이크·카메라를 <b>'허용'</b>으로. (설정 앱 → 앱 → Safari → 마이크·카메라 → '허용'도 같아요)</li>
          <li><b>홈 화면에 설치</b>해서 쓰면 더 편해요 — 홈의 '📲 폰에 설치하기'.</li>
        </ul>
        <p class="note" style="margin:0">앱은 채점할 때와 내 발음을 녹음할 때만 마이크를 잠깐 써요.</p></details>
      <p class="note">지금은 정해진 대본으로 하는 수업이에요. 튜터와 아무 말이나 주고받는 자유 대화는 다음 단계(AI 연결)에서 붙여요.</p>`);
    on(".tutors button", "click", e => { setE("tutor", e.currentTarget.dataset.t); $view.querySelectorAll(".tutors button").forEach(b => b.classList.toggle("on", b === e.currentTarget)); });
    on("#hi", "click", () => { const t = tutorOf(eset().tutor); speak(t, t.hello, eset().slow); });
    on(".lesson", "click", e => go("call/" + e.currentTarget.dataset.l));
    on("#e-ko", "change", e => setE("ko", e.target.checked));
    on("#e-slow", "change", e => setE("slow", e.target.checked));
    on("#e-cam", "change", e => setE("cam", e.target.checked));
    on("#e-cmp", "change", e => setE("compare", e.target.checked));
    on("[data-g=asr] button", "click", e => { const b = e.currentTarget; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); setE("asr", b.dataset.v); });
    on("[data-g=rec] button", "click", e => { const b = e.currentTarget; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); setE("rec", b.dataset.v); });
  };

  routes.call = async (lid) => {
    const k = kid(), set = eset(), t = tutorOf(set.tutor), L = lessonOf(lid);
    top(`${t.name} 선생님 · 영어`, true);
    hangup();
    C = { alive: true, t, L, k, i: -1, items: [], started: Date.now(), secs: 0, speaking: false, state: "idle" };
    const me = C;
    M.onLeave(() => { if (C === me) { hangup(); C = null; } });
    h(`
      <div class="monitor">
        <div class="stage${t.files && t.files.idle ? " vid" : ""}">${stageHTML(t)}
          <div class="callbar"><span class="live"></span><b>${esc(t.en)}</b> · ${esc(t.name)}<span class="ct" id="ct">00:00</span></div>
          <video class="selfie" id="me" autoplay muted playsinline hidden></video>
          <div class="cap" id="cap"></div>
        </div>
        <div class="prog"><i id="pg"></i></div>
      </div>
      <div class="card task" id="task"><button class="btn coral block connect" id="connect">📞 ${esc(t.name)} 선생님과 연결하기</button><p class="note" style="margin:10px 0 0">소리를 켜 주세요. 처음 한 번 마이크·카메라 허용을 물어보면 '허용'을 눌러 주세요.</p></div>
      <div class="row"><button class="btn ghost small" id="again">🔊 다시 듣기</button><button class="btn ghost small" id="slow">🐢 천천히</button><button class="btn ghost small" id="bye">📴 끝내기</button></div>`);
    on("#again", "click", () => C && C.lastSay && say(C.lastSay[0], C.lastSay[1], eset().slow));
    on("#slow", "click", () => C && C.lastSay && say(C.lastSay[0], C.lastSay[1], true));
    on("#bye", "click", () => { if (confirm("수업을 끝낼까요? 지금까지 한 것만 저장해요.")) finish(true); });
    await new Promise(r => on("#connect", "click", () => { unlockAudio(t); r(); }));
    if (eset().asr === "whisper") loadASR();
    if (!C || C !== me || !C.alive) return;
    task(`<p class="note" style="margin:0">연결하는 중…</p>`);
    await openMedia(set);
    if (!C || C !== me || !C.alive) return hangup();
    if (C.stream && C.stream.getVideoTracks().length) { const v = document.getElementById("me"); v.srcObject = C.stream; v.hidden = false; }
    C.tick = setInterval(() => { if (!C) return; C.secs = Math.round((Date.now() - C.started) / 1000); const ct = document.getElementById("ct"); if (ct) ct.textContent = mmss(C.secs); }, 1000);
    await sleep(400);
    await sayTask(t.hello, "", "👋");
    next();
  };
  const task = html => { const el = document.getElementById("task"); if (el) el.innerHTML = html; return el; };
  async function sayTask(en, ko, ic) {
    if (!C || !C.alive) return;
    C.lastSay = [en, ko];
    task(`<div class="saying"><span class="ic">${ic || "💬"}</span><div><b>${esc(en)}</b>${eset().ko && ko ? `<p>${esc(ko)}</p>` : ""}</div></div>`);
    await say(en, ko, eset().slow);
  }
  function next() {
    if (!C || !C.alive) return;
    C.i++;
    const pg = document.getElementById("pg"); if (pg) pg.style.width = `${Math.round(100 * C.i / C.L.steps.length)}%`;
    if (C.i >= C.L.steps.length) return finish(false);
    const s = C.L.steps[C.i];
    if (s.say) return stepSay(s);
    if (s.repeat) return stepSpeak(s, "repeat");
    if (s.answer) return stepSpeak(s, "answer");
    next();
  }
  async function stepSay(s) {
    await sayTask(s.say, s.ko);
    if (s.act) act(s.act);
    if (!C || !C.alive) return;
    task(`<div class="saying"><span class="ic">💬</span><div><b>${esc(s.say)}</b>${eset().ko && s.ko ? `<p>${esc(s.ko)}</p>` : ""}</div></div><button class="btn coral block" id="nx">다음 ▶</button>`);
    on("#nx", "click", next);
  }
  async function stepSpeak(s, kind) {
    const target = kind === "repeat" ? s.repeat : s.answer;
    C.lastSay = [target, s.ko];
    const item = { kind, text: target, ko: s.ko, score: null, heard: "", tries: 0, pass: false, auto: 0 };
    let lastMine = null, lastRes = null, lastHeard = null;
    C.items.push(item);
    const draw = (res, heard, myBlob, msg) => {
      const el = task(`
        <div class="say-badge">${kind === "repeat" ? "🔁 따라 말하기" : "🙋 내 말로 대답하기"}</div>
        <div class="target">${kind === "repeat" ? coloredTarget(target, res) : esc(target)}</div>
        ${eset().ko ? `<p class="ko">${esc(s.ko)}</p>` : ""}
        ${kind === "repeat" && s.tip ? `<p class="tip">💡 ${esc(s.tip)}</p>` : ""}
        ${kind === "answer" ? `<p class="tip">💡 ${esc(s.hint)} · 예: <b>${esc(s.model)}</b></p>` : ""}
        ${heard != null ? `<div class="heard ${item.pass ? "ok" : ""}"><span>알아들은 말</span><b>${heard ? esc(heard) : "(못 알아들었어요)"}</b>${res ? `<em>${res.score}점</em>` : ""}</div>` : ""}
        ${msg ? `<p class="msg">${msg}</p>` : ""}
        <button class="mic" id="mic" ${SRc || eset().asr === "whisper" ? "" : "disabled"}><span>🎤</span>${item.tries ? "다시 말하기 (채점)" : "눌러서 말하기 (채점)"}</button>
        <div class="row" style="margin-top:10px">
          ${eset().compare && eset().asr !== "whisper" ? `<button class="btn ghost small" id="recme">🎙 내 발음 녹음</button>` : ""}
          ${myBlob ? `<button class="btn ghost small" id="mine">▶ 내 발음</button>` : ""}
          <button class="btn ghost small" id="model">🔊 튜터 발음</button>
          <button class="btn ${item.pass ? "coral" : "ghost"} small" id="nx">${item.pass ? "다음 ▶" : "건너뛰기"}</button>
        </div>
        ${SRc || eset().asr === "whisper" ? "" : `<p class="note">이 브라우저는 채점이 안 돼요. 🔊 듣고 소리 내어 따라 한 다음 '건너뛰기'로 넘어가세요.</p>`}`);
      if (!el) return;
      on("#model", "click", () => say(kind === "repeat" ? target : s.model, s.ko, true));
      on("#nx", "click", () => { if (C) { act("idle"); next(); } });
      if (myBlob) on("#mine", "click", () => { stopVoice(); const a = new Audio(URL.createObjectURL(myBlob)); a.play().catch(() => toast("재생이 안 돼요")); });
      on("#recme", "click", async e => {
        const b = e.currentTarget; if (b.dataset.busy) return; b.dataset.busy = "1";
        stopVoice();
        const blob = await recordMine(stopFn => { b.textContent = "⏺ 녹음 중… (누르면 멈춤)"; b.onclick = () => stopFn(); });
        if (!C || !C.alive) return;
        if (blob && blob.size) { lastMine = blob; draw(lastRes, lastHeard, blob, "▶ 내 발음과 🔊 튜터 발음을 번갈아 들어 보세요"); }
        else { delete b.dataset.busy; b.textContent = "🎙 내 발음 녹음"; }
      });
      const startListen = async () => {
        const b = document.getElementById("mic");
        if (!b || !C || !C.alive || C.sr || C.recStop) return;
        const W = eset().asr === "whisper";
        b.classList.add("on"); b.innerHTML = W ? "<span>⏺</span>말해 보세요 — 다 말하면 저절로 멈춰요" : "<span>👂</span>듣고 있어요… 다 말했으면 한 번 더 누르세요";
        stopVoice();
        act("nod");
        const good = kind === "repeat" ? (txt => scoreWords(target, txt).score >= 100) : (txt => accepts(s, txt) && words(txt).length >= 2);
        const r = W
          ? await listenWhisper({
              level: (v, spoke) => { const hv = document.getElementById("mic"); if (hv) { hv.style.setProperty("--lv", v.toFixed(2)); if (spoke && !hv.dataset.sp) { hv.dataset.sp = "1"; hv.innerHTML = "<span>⏺</span>듣고 있어요… <small>· 다 말했으면 누르기</small>"; } } },
              status: msg => { const hv = document.getElementById("mic"); if (hv) { hv.classList.add("wait"); hv.innerHTML = `<span>⏳</span>${esc(msg)}`; } }
            })
          : await listen(txt => { const hv = document.querySelector(".mic"); if (hv) hv.innerHTML = `<span>👂</span>${esc(txt)} <small>· 다 말했으면 누르기</small>`; }, good);
        if (r.blob && r.blob.size) lastMine = r.blob;
        const blob = lastMine;
        if (!C || !C.alive) return;
        item.tries++;
        const alts = r.alts || [];
        const again = async () => { if (C && C.alive && item.auto < 2) { item.auto++; await sleep(250); startListen(); } };
        if (!alts.length) {
          const hard = { "not-allowed": "마이크 권한이 필요해요 — 주소창의 마이크 허용을 확인해 주세요", "service-not-allowed": "이 브라우저에서는 음성 인식이 막혀 있어요", "network": "음성 인식은 인터넷이 필요해요", "audio-capture": "마이크를 찾을 수 없어요", "asr": "음성 인식 모델을 못 받았어요 — 인터넷을 확인하고 다시 눌러 주세요. 설정에서 '빠르게'로 바꿔도 돼요." }[r.err];
          if (hard) return draw(null, "", blob, hard);
          draw(null, "", blob, "못 들었어요 — 다시 들을게요. 💡 마이크 가까이, 또박또박");
          await say(pickOne(E.notHeard), "", false);
          return again();
        }
        let heard = alts[0] || "", res = null;
        if (kind === "repeat") {
          // 여러 후보 중 목표 문장에 가장 가까운 것
          let best = null;
          alts.forEach(a => { const x = scoreWords(target, a); if (!best || x.score > best.score) { best = x; heard = a; } });
          res = best;
          item.score = Math.max(item.score || 0, res.score); item.heard = heard; item.pass = item.pass || res.score >= PASS;
        } else {
          const okAlt = alts.find(a => accepts(s, a));
          if (okAlt) heard = okAlt;
          item.heard = heard; item.pass = item.pass || !!okAlt; item.score = okAlt ? 100 : Math.max(item.score || 0, 0);
        }
        lastRes = res; lastHeard = heard;
        const praise = pickOne(E.praise), retry = pickOne(E.retry);
        if ((kind === "repeat" && res.score >= PASS) || (kind === "answer" && item.score === 100)) { draw(res, heard, blob, `🎉 ${esc(praise)}`); act("praise"); await say(praise, "", false); }
        else if (kind === "repeat") { draw(res, heard, blob, `빨간 단어를 잘 듣고 다시! — ${esc(retry)}`); await say(retry, "", false); await say(target, s.ko, true); await again(); }
        else { draw(null, heard, blob, `이렇게 말해 볼까요? <b>${esc(s.model)}</b>`); await say(`You can say, ${s.model}`, "", eset().slow); await again(); }
      };
      on("#mic", "click", () => { if (C && C.sr) { try { C.sr.stop(); } catch (x) { /* 무시 */ } return; } if (C && C.recStop) { C.recStop(); return; } item.auto = 0; startListen(); });
    };
    draw(null, null, null, "");
    await say(kind === "repeat" ? `Repeat after me. ${target}` : target, s.ko, eset().slow);
  }

  async function finish(early) {
    if (!C || !C.alive) return;
    const c = C;
    c.alive = false; clearInterval(c.tick);
    stopVoice();
    let blob = null;
    if (c.rec && c.rec.state !== "inactive") blob = await new Promise(res => { c.rec.onstop = () => res(new Blob(c.recChunks, { type: c.recMime || "audio/webm" })); try { c.rec.stop(); } catch (x) { res(null); } });
    if (c.stream) c.stream.getTracks().forEach(t => t.stop());
    const scored = c.items.filter(x => x.score != null);
    const avg = scored.length ? Math.round(scored.reduce((a, x) => a + x.score, 0) / scored.length) : 0;
    const k = c.k;
    const r = {
      id: uid(), kid: k.id, at: c.started, src: "english",
      problem: `🇺🇸 영어 화상 수업 · ${c.L.title} (${c.t.name} 선생님)`,
      stuck: c.items.filter(x => x.score != null && !x.pass).map(x => x.text).join(" / "),
      changed: "", explained: false, praise: "", memo: early ? "중간에 끝냄" : "",
      eng: { tutor: c.t.id, tutorName: c.t.name, lesson: c.L.id, title: c.L.title, secs: Math.round((Date.now() - c.started) / 1000), avg, items: c.items.map(({ kind, text, ko, score, heard, tries, pass }) => ({ kind, text, ko, score, heard, tries, pass })), media: blob && blob.size ? { kind: c.recKind, mime: c.recMime, size: blob.size } : null },
      ver: "v6"
    };
    if (c.items.length) {
      if (r.eng.media) { try { await IDB.put(r.id, blob); } catch (e) { r.eng.media.lost = true; } }
      S.records.unshift(r); save();
    }
    C = null;
    const el = task(`
      <div class="done">${c.items.some(x => x.score != null) ? `<div class="big">${avg}<small>점</small></div>` : `<p class="note">아직 채점한 문장이 없어요.</p>`}
        <p><b>${esc(c.t.en)}</b>: ${esc(avg >= 80 ? "Amazing work today! See you next time." : avg >= 50 ? "Good job! Let's practice again soon." : "Thank you for trying! Every try makes you better.")}</p></div>
      <ul class="sum">${c.items.map(x => `<li><span class="tag ${x.pass ? "ok" : "c"}">${x.score == null ? "–" : x.score + "점"}</span> ${esc(x.text)}</li>`).join("") || "<li>아직 말한 문장이 없어요</li>"}</ul>
      ${blob && blob.size ? `<button class="btn ghost small block" id="dl">💾 수업 ${c.recKind === "video" ? "영상" : "녹음"} 파일로 저장 (${(blob.size / 1048576).toFixed(1)}MB)</button>` : ""}
      <div class="row" style="margin-top:10px"><button class="btn coral" id="re">🔁 같은 수업 다시</button><button class="btn ghost" id="list">다른 수업</button></div>
      ${c.items.length ? `<button class="btn ghost small block" id="rec" style="margin-top:10px">📒 기록에서 보기</button>` : ""}`);
    if (!el) return;
    const v = document.getElementById("me"); if (v) v.hidden = true;
    cap(avg >= 80 ? "Amazing work today!" : "Good job! See you next time.", "오늘 수업 끝! 수고했어요.");
    act("praise");
    speak(c.t, avg >= 80 ? "Amazing work today! See you next time." : "Good job today! See you next time.", false);
    on("#dl", "click", () => download(blob, `영어수업_${c.L.id}_${new Date(c.started).toISOString().slice(0, 10)}.${extOf(c.recMime || blob.type)}`));
    on("#re", "click", () => routes.call(c.L.id));
    on("#list", "click", () => go("english"));
    on("#rec", "click", () => go("rec/" + r.id));
  }

  // 기록 보기 (app.js 의 기록 화면에서 부름)
  window.MGE = {
    recView(r, row) {
      const x = r.eng;
      h(`
        <div class="card">
          <div class="tags" style="margin-bottom:10px"><span class="tag">${fmtDate(r.at)}</span><span class="tag">${mmss(x.secs || 0)} 동안</span><span class="tag ${x.avg >= 80 ? "ok" : "c"}">평균 ${x.avg}점</span></div>
          ${row("수업", x.title)}${row("튜터", x.tutorName + " 선생님")}${row("메모", r.memo)}
        </div>
        <div class="card"><h3>문장별 점수</h3><ul class="sum">${x.items.map(i => `<li><span class="tag ${i.pass ? "ok" : "c"}">${i.score == null ? "–" : i.score + "점"}</span> <b>${esc(i.text)}</b>${i.heard ? `<br><span class="note">알아들은 말: ${esc(i.heard)} · ${i.tries}번 말함</span>` : ""}</li>`).join("")}</ul></div>
        ${x.media ? `<div class="card"><h3>${x.media.kind === "video" ? "🎥 수업 영상" : "🎙 수업 녹음"}</h3><div id="player"><p class="note">불러오는 중…</p></div></div>` : ""}
        <div class="row"><button class="btn coral" id="again">🔁 이 수업 다시</button><button class="btn ghost" id="del">지우기</button></div>`);
      if (x.media) IDB.get(r.id).then(blob => {
        const $p = document.getElementById("player"); if (!$p) return;
        if (!blob) { $p.innerHTML = `<p class="note">이 기기에는 파일이 없어요.</p>`; return; }
        const el = document.createElement(x.media.kind === "video" ? "video" : "audio");
        el.controls = true; el.src = URL.createObjectURL(blob); el.className = "media"; if (x.media.kind === "video") el.playsInline = true;
        $p.innerHTML = ""; $p.appendChild(el);
        const b = document.createElement("button"); b.className = "btn ghost small block"; b.style.marginTop = "8px";
        b.textContent = `💾 파일로 저장 (${(blob.size / 1048576).toFixed(1)}MB)`;
        b.onclick = () => download(blob, `영어수업_${x.lesson}_${new Date(r.at).toISOString().slice(0, 10)}.${extOf(x.media.mime || blob.type)}`);
        $p.appendChild(b);
      }).catch(() => {});
      on("#again", "click", () => go("call/" + x.lesson));
      on("#del", "click", () => {
        if (!confirm("이 수업 기록을 지울까요?")) return;
        const i = S.records.findIndex(y => y.id === r.id); if (i >= 0) S.records.splice(i, 1);
        save(); IDB.del(r.id).catch(() => {}); toast("지웠어요"); go("records");
      });
    }
  };
})();
