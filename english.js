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
  const ESET_DEF = { tutor: "mia", ko: true, slow: false, cam: true, rec: "off", compare: true, asr: "whisper", micRaw: true };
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
    getAC();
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
  // v21: 전엔 한 번 듣고(continuous=false) 7초면 끝 → 생각하다 늦게 말하면 브라우저가 'no-speech'로 끝내 "다시 말해" 가 됨.
  //   이제 말을 시작하기 전엔 opt.wait 까지 브라우저가 끝내도 다시 켜서 기다리고, 말한 뒤엔 opt.pause 동안 조용하면 끝.
  //   PC 는 이어 듣기(continuous) 로 중간에 쉬어도 한 문장으로 모음. 안드로이드 Chrome 은 이어 듣기에서 글자가 겹쳐 나와서
  //   한 번 듣기를 쓰되, 말한 뒤 끝나면 그때까지 들은 말을 앞에 붙여 다시 켬.
  function listen(onInterim, good, opt) {
    opt = opt || {};
    const WAIT = opt.wait || 12000, PAUSE = opt.pause || 2000;
    return new Promise(res => {
      if (!SRc) return res({ err: "nosr" });
      const t0 = Date.now();
      let done = false, sr = null, err = "", prevText = "", cur = "", alts = [], endT = null, heardAt = 0, userStop = false;
      const text = () => (prevText + " " + cur).replace(/\s+/g, " ").trim();
      const finish = () => {
        if (done) return; done = true;
        clearTimeout(endT); clearTimeout(waitT); if (C) C.sr = null;
        try { sr && sr.abort(); } catch (x) { /* 무시 */ }
        const all = text();
        const out = all ? [all].concat(alts.filter(a => a && a !== all && !prevText).slice(0, 4)) : [];
        res({ alts: out, err: out.length ? "" : err || "no-speech", silent: !all && (!err || err === "no-speech" || err === "aborted") });
      };
      const armEnd = () => { clearTimeout(endT); endT = setTimeout(finish, PAUSE); };
      const waitT = setTimeout(() => { if (!heardAt) finish(); }, WAIT);
      const start = () => {
        if (done) return;
        sr = new SRc();
        sr.lang = "en-US"; sr.continuous = !MOBILE; sr.interimResults = true; sr.maxAlternatives = 5;
        cur = "";
        // 밖에서 '멈춤'(마이크 버튼 다시 누름) = 지금까지 들은 말로 바로 끝
        const me = { stop: () => { userStop = true; finish(); }, abort: () => { userStop = true; finish(); } };
        if (C) C.sr = me;
        sr.onresult = e => {
          heardAt = Date.now();
          cur = Array.from(e.results).map(x => x[0].transcript).join(" ").trim();
          const last = e.results[e.results.length - 1];
          if (last.isFinal) alts = Array.from(last).map(a => (prevText + " " + a.transcript).trim());
          if (onInterim) onInterim(text());
          if (good && good(text())) return finish(); // 이미 맞게 말했으면 기다리지 않음
          armEnd();
        };
        sr.onerror = e => { err = e.error; };
        sr.onend = () => {
          if (done || userStop || !C || !C.alive) return finish();
          if (["not-allowed", "service-not-allowed", "network", "audio-capture"].includes(err)) return finish();
          // 브라우저가 스스로 끝냄: 아직 말 전이면 기다리는 시간 안에서 다시 켬, 말한 뒤면 이어서 듣기
          if (!heardAt && Date.now() - t0 >= WAIT) return finish();
          prevText = text(); cur = ""; err = "";
          if (Date.now() - t0 > 30000) return finish();
          try { start(); } catch (x) { finish(); }
        };
        try { sr.start(); } catch (x) { err = "start"; finish(); }
      };
      start();
    });
  }

  // ---------- 듣기 2: 녹음 → 이 기기에서 Whisper (조금 늦지만 녹음만 되면 채점됨) ----------
  // 까닭 (2026-11-30 페인터): PC 에서 브라우저 음성 인식이 계속 "못 들었다" — 그런데 내 발음 녹음은 잘 됨.
  // 브라우저 인식은 다른 마이크를 쓰거나 서버에 못 닿을 때가 있어, 녹음한 소리를 직접 분석한다. 소리는 기기 밖으로 안 나감.
  const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  const ASR_MODEL = MOBILE ? "Xenova/whisper-tiny.en" : "Xenova/whisper-base.en";
  let asrP = null, asrProg = null, asrReady = false;
  // v10 (2026-11-30 페인터 "녹음은 되는데 튜터가 인식을 잘못해요"): 기본 설정은 인코더까지 q8 로 줄여 받아
  // 짧은 문장·한국 어린이 발음에서 많이 틀림 → 인코더는 원본(fp32), 디코더만 q8. WebGPU 가 되면 그것으로, 안 되면 wasm.
  const ASR_DTYPE = { encoder_model: "fp32", decoder_model_merged: "q8" };
  function loadASR() {
    if (!asrP) {
      asrP = import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2").then(async T => {
        T.env.allowLocalModels = false;
        const opt = { dtype: ASR_DTYPE, progress_callback: p => { if (asrProg) asrProg(p); } };
        if (navigator.gpu && /[?&]gpu=1/.test(location.search)) { // WebGPU + q8 디코더 = 엉터리 글자 (2026-11-30 시험) → 기본은 wasm
          try { return await T.pipeline("automatic-speech-recognition", ASR_MODEL, { ...opt, device: "webgpu" }); }
          catch (e) { console.warn("webgpu asr → wasm", e); }
        }
        return T.pipeline("automatic-speech-recognition", ASR_MODEL, opt);
      }).then(p => { asrReady = true; return p; });
      asrP.catch(() => { asrP = null; });
    }
    return asrP;
  }
  // 소리 재는 장치는 하나만 두고, 버튼을 누를 때 깨움 — 버튼 밖(튜터 말 뒤 자동 다시 듣기)에서 새로 만들면
  // 폰·일부 PC 에서 '일시정지' 상태로 시작해 소리 크기가 계속 0 → "말 안 했다"고 판단하던 문제 (v9 까지)
  let sharedAC = null, mtStop = null;
  function getAC() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sharedAC || sharedAC.state === "closed") sharedAC = new AC();
    if (sharedAC.state !== "running") sharedAC.resume().catch(() => {});
    return sharedAC;
  }
  async function toPCM16k(blob) {
    const ac = getAC();
    const buf = await blob.arrayBuffer();
    const audio = await new Promise((res, rej) => { const p = ac.decodeAudioData(buf, res, rej); if (p && p.catch) p.catch(rej); });
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(audio.duration * 16000)), 16000);
    const src = off.createBufferSource(); src.buffer = audio; src.connect(off.destination); src.start();
    return (await off.startRendering()).getChannelData(0);
  }
  // Whisper 에 넣기 전에 다듬기: 앞뒤 조용한 부분 자르고(앞뒤 0.25초 여유), 작은 소리는 키움(최대 12배).
  // 돌려주는 peak 가 너무 작으면 '말 안 함' — 조용한 녹음을 넣으면 Whisper 가 "Thank you." 같은 말을 지어냄
  function prepPCM(pcm) {
    const F = 320; // 20ms
    const fr = [];
    let peak = 0;
    for (let i = 0; i < pcm.length; i += F) {
      let s = 0, m = 0; const e = Math.min(pcm.length, i + F);
      for (let j = i; j < e; j++) { const a = Math.abs(pcm[j]); s += a * a; if (a > m) m = a; }
      fr.push(Math.sqrt(s / Math.max(1, e - i))); if (m > peak) peak = m;
    }
    const sorted = fr.slice().sort((a, b) => a - b);
    const noise = sorted[Math.floor(sorted.length * 0.15)] || 0, loud = sorted[Math.floor(sorted.length * 0.95)] || 0;
    const th = Math.max(noise * 2.5, loud * 0.12, 0.002);
    let a = fr.findIndex(x => x > th), b = fr.length - 1 - fr.slice().reverse().findIndex(x => x > th);
    if (a < 0) { a = 0; b = fr.length - 1; }
    const pad = 4000; // 0.25초
    const s0 = Math.max(0, a * F - pad), s1 = Math.min(pcm.length, (b + 1) * F + pad);
    const gain = peak > 0 ? Math.min(12, 0.9 / peak) : 1;
    const out = new Float32Array(s1 - s0 + pad * 2); // 앞뒤로 조용한 여유를 더 붙임 (첫 단어가 잘리지 않게)
    for (let j = s0; j < s1; j++) out[pad + j - s0] = Math.max(-1, Math.min(1, pcm[j] * gain));
    return { pcm: out, peak, loud, voiced: fr.filter(x => x > th).length * 0.02 };
  }
  // 말을 시작했다가 pause(기본 2초) 조용하면 저절로 멈춤 (말 시작 뒤 최대 20초). 한 번 더 누르면 바로 멈춤.
  // v21 (2026-12-04 페인터 "답변이 조금 느려지면 오류, 다시 리피트 하라고 해요"): 전엔 말 시작 전 7초 · 말 사이 1.2초만 기다려
  //   생각하며 천천히 말하면 중간에 잘리거나 '못 들었다'가 됨 → 시작 전 maxQuiet(따라 12초 · 대답 15~20초), 말 사이 2~2.6초,
  //   "음…"처럼 말을 막 시작했을 땐(소리 0.8초 미만) 더 길게 기다림. 기침 한 번(0.2초 미만)은 '말 시작'으로 안 침.
  // 수업 녹음·카메라로 이미 마이크를 잡고 있으면 그 마이크를 같이 씀 (폰은 마이크를 두 번 잡으면 한쪽이 무음)
  async function recordUtterance(onLevel, maxQuiet, pause) {
    pause = pause || 2000;
    const ac = getAC();
    let st;
    const live = C && C.stream && C.stream.getAudioTracks().find(x => x.readyState === "live");
    if (live) st = new MediaStream([live.clone()]);
    else {
      // v11 (2026-11-30 페인터 "이어폰 쓰면 잘 되고 없으면 인식이 떨어져요"): 녹음하는 동안 튜터 소리는 꺼져 있으니 에코 제거가 필요 없음.
      // 이어폰 없이 폰 스피커 모드면 에코·잡음 제거가 '통화 모드'로 목소리 앞부분·작은 소리를 깎아 Whisper 가 틀림 → 기본은 원음(크기 맞추기만).
      const raw = eset().micRaw !== false;
      try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !raw, noiseSuppression: !raw, autoGainControl: true, channelCount: 1 } }); }
      catch (e) { return { err: "not-allowed" }; }
    }
    if (ac && ac.state !== "running") { try { await ac.resume(); } catch (e) { /* 무시 */ } }
    let an = null, srcNode = null, data = null;
    if (ac) { an = ac.createAnalyser(); an.fftSize = 1024; srcNode = ac.createMediaStreamSource(st); srcNode.connect(an); data = new Float32Array(an.fftSize); }
    const mime = pickMime("audio"), r = new MediaRecorder(st, mime ? { mimeType: mime } : undefined), ch = [];
    r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    return new Promise(res => {
      let spoke = false, lastLoud = 0, floor = Infinity, tick = null, alive = false, voicedMs = 0, prev = 0, firstLoud = 0;
      const t0 = performance.now();
      const stop = () => { if (r.state !== "inactive") r.stop(); };
      if (C) C.recStop = stop; else mtStop = stop; // 수업 밖(마이크 시험)은 mtStop 으로 멈춤
      r.onstop = () => {
        clearInterval(tick); if (C) C.recStop = null; mtStop = null;
        st.getTracks().forEach(x => x.stop());
        try { srcNode && srcNode.disconnect(); } catch (e) { /* 무시 */ }
        res({ blob: new Blob(ch, { type: r.mimeType || mime || "audio/webm" }), spoke, meter: alive });
      };
      r.start();
      tick = setInterval(() => {
        const now = performance.now(), dt = prev ? now - prev : 60; prev = now;
        if (!an || ac.state !== "running") { if (now - t0 > Math.max(10000, maxQuiet || 10000)) stop(); return; } // 소리 크기를 못 재면 시간으로만 멈춤
        an.getFloatTimeDomainData(data);
        let sum = 0; for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0) alive = true;
        if (now - t0 < 250) { floor = Math.min(floor, rms); return; }
        // 조용한 바탕 소리의 3배 (작은 목소리도 잡도록 0.006~0.03 사이)
        const th = Math.min(0.03, Math.max(0.006, (isFinite(floor) ? floor : 0) * 3));
        if (onLevel) onLevel(Math.min(1, rms / (th * 4)), spoke);
        if (rms > th) { voicedMs += dt; lastLoud = now; if (!firstLoud) firstLoud = now; if (voicedMs >= 200) spoke = true; }
        const gap = voicedMs < 800 ? pause * 1.5 : pause; // 막 말을 꺼냈을 땐(음…) 더 기다림
        if (spoke && now - lastLoud > gap) stop();
        if (spoke ? now - firstLoud > 20000 : now - t0 > (maxQuiet || 12000)) stop();
      }, 60);
    });
  }
  // 녹음 한 개 → 글자. 조용하다고 판단돼도 버리지 않고 소리를 직접 재서 결정함
  async function transcribe(blob, status) {
    status(asrReady ? "🎯 내 발음을 확인하는 중…" : "🎯 음성 인식 모델을 받는 중… (처음 한 번만)");
    asrProg = p => { if (p && p.status === "progress" && p.total > 1e6) status(`🎯 음성 인식 모델을 받는 중… ${Math.round(p.progress || 0)}% (처음 한 번만)`); };
    try {
      const raw = await toPCM16k(blob);
      const P = prepPCM(raw);
      if (P.peak < 0.01 || P.voiced < 0.15) return { alts: [], err: "no-speech", quiet: true, peak: P.peak };
      const asr = await loadASR();
      status("🎯 내 발음을 확인하는 중…");
      const out = await asr(P.pcm);
      if (/[?&]debug=1/.test(location.search)) console.log("asr", JSON.stringify({ raw: raw.length, n: P.pcm.length, peak: P.peak, voiced: P.voiced, out }));
      const text = String((out && out.text) || "").replace(/\[[^\]]*\]|\([^)]*\)|♪/g, "").replace(/\s+/g, " ").trim();
      return { alts: text ? [text] : [], err: text ? "" : "no-speech", peak: P.peak };
    } catch (e) {
      console.warn("whisper", e);
      return { err: "asr" };
    } finally { asrProg = null; }
  }
  if (/[?&]debug=1/.test(location.search)) window.__asrTest = async url => transcribe(await (await fetch(url)).blob(), () => {});
  async function listenWhisper(ui) {
    if (!navigator.mediaDevices || !window.MediaRecorder) return { err: "audio-capture" };
    loadASR(); // 녹음하는 동안 모델을 미리 받기 시작
    const rec = await recordUtterance(ui.level, ui.wait, ui.pause);
    if (rec.err) return { err: rec.err };
    if (!rec.blob.size) return { err: "no-speech", silent: true };
    const r = await transcribe(rec.blob, ui.status);
    // 말소리가 전혀 없었음 = 아직 생각 중 (못 알아들은 게 아님)
    return { ...r, blob: rec.blob, silent: !r.alts?.length && rec.meter && !rec.spoke };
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
    // 처음 보여 줄 난이도 = 지난번에 고른 것, 없으면 아직 다 못 마친 가장 쉬운 난이도
    const tierNow = set.tier || (E.tiers.find(T => E.lessons.some(l => l.tier === T.id && (best(l.id) || 0) < 80)) || E.tiers[0]).id;
    h(`
      <p class="lead">퓨어데이 친구들이 영어 선생님이 돼서 화상으로 수업해요. 듣고 → 따라 말하면 → 알아들은 만큼 바로 채점해요.</p>
      <h3 class="sec">1. 오늘의 튜터</h3>
      <div class="tutors">${E.tutors.map(t => `
        <button data-t="${t.id}" class="${set.tutor === t.id ? "on" : ""}" style="--c:${t.color}">
          <span class="face">${t.files && t.files.face ? `<img src="${esc(t.files.face)}" alt="">` : esc(t.name.slice(0, 1))}</span>
          <b>${esc(t.name)}</b><span>${esc(t.tag)}</span></button>`).join("")}</div>
      <div class="row" style="margin:-4px 0 14px"><button class="btn ghost small" id="hi">🔊 튜터 목소리 들어 보기</button></div>
      <h3 class="sec">2. 난이도와 수업 고르기</h3>
      <div class="tiers">${E.tiers.map(T => { const ls = E.lessons.filter(l => l.tier === T.id), n = ls.filter(l => (best(l.id) || 0) >= 80).length; return `
        <button data-tier="${T.id}" class="${tierNow === T.id ? "on" : ""}" style="--c:${T.color}"><b>${T.en}</b><span>${esc(T.name)} · ${n}/${ls.length}</span></button>`; }).join("")}</div>
      ${E.tiers.map(T => `<div class="tier-box" data-tb="${T.id}" ${tierNow === T.id ? "" : "hidden"}>
        <p class="note" style="margin:0 0 8px">${esc(T.desc)} · 따라 말하기 ${T.pass}점이면 통과${T.minWords > 1 ? ` · 대답은 ${T.minWords}단어 이상` : ""}</p>
        <div class="lessons">${E.lessons.filter(l => l.tier === T.id).map(l => { const b = best(l.id); return `
          <button class="lesson" data-l="${l.id}" style="--c:${T.color}"><span class="lv">${esc(T.en)} ${l.no}단계</span><b>${esc(l.title)}</b><span class="g">${esc(l.goal)}</span>${b != null ? `<span class="tag ${b >= 80 ? "ok" : "c"}">최고 ${b}점</span>` : ""}</button>`; }).join("")}</div></div>`).join("")}
      <details class="card more" style="margin-top:14px"><summary>⚙️ 수업 설정 (다음에도 그대로)</summary>
        <div style="margin-top:12px">
          <label class="check"><input type="checkbox" id="e-ko" ${set.ko ? "checked" : ""}> 한국어 자막 보기</label>
          <label class="check"><input type="checkbox" id="e-slow" ${set.slow ? "checked" : ""}> 튜터가 천천히 말하기</label>
          <label class="check"><input type="checkbox" id="e-cam" ${set.cam ? "checked" : ""}> 내 얼굴 화면 (카메라)</label>
          <p class="note" style="margin:4px 0 6px">채점 방식</p>
          <div class="topics" data-g="asr">${[["whisper", "🎯 정확하게 (추천)"], ["browser", "⚡ 빠르게"]].map(([v, l]) => `<button data-v="${v}" class="${set.asr === v ? "on" : ""}">${l}</button>`).join("")}</div>
          <p class="note" style="margin:-4px 0 10px">🎯 정확하게 = 내 목소리를 녹음해서 이 기기에서 직접 확인해요 (몇 초 걸림, 처음 한 번 인식 모델 ${MOBILE ? "약 65MB" : "약 135MB"}를 받음, 소리는 밖으로 안 나감). 모든 시도가 '▶ 내 발음'으로 남아요. ⚡ 빠르게 = 브라우저 음성 인식 (구글·애플 서버, 기기에 따라 못 알아들을 수 있음).</p>
          <label class="check"><input type="checkbox" id="e-cmp" ${set.compare ? "checked" : ""}> 🎙 내 발음 녹음 버튼 (녹음해서 튜터 발음과 비교)</label>
          <p class="note" style="margin:4px 0 6px">수업 전체 기록</p>
          <div class="topics" data-g="rec">${[["off", "기록 안 함"], ["audio", "🎙 수업 녹음"], ["video", "🎥 수업 영상 녹화"]].map(([v, l]) => `<button data-v="${v}" class="${set.rec === v ? "on" : ""}">${l}</button>`).join("")}</div>
          <p class="note" style="margin:0">${SRc ? "발음 채점은 브라우저의 영어 음성 인식(구글·애플)으로 '알아들은 만큼'을 재요 — 말소리가 그 회사 서버로 가요. 녹음·영상은 이 기기에만 저장돼요." : "⚠️ 이 브라우저는 음성 인식이 없어 채점이 안 돼요. 안드로이드·PC는 Chrome, 아이폰은 Safari로 열어 주세요. 녹음해서 직접 비교는 돼요."}</p>
        </div></details>
      <details class="card more" id="mt-box"><summary>🎤 마이크 시험 (인식이 잘 안 될 때)</summary>
        <p class="note" style="margin:10px 0 8px">버튼을 누르고 영어로 한 문장 말해 보세요. 예: <b>Nice to meet you.</b> 막대가 움직이면 마이크는 잘 들어오는 거예요.</p>
        <button class="mic" id="mt-go"><span>🎤</span>눌러서 시험하기</button>
        <div class="mt-bar"><i id="mt-lv"></i></div>
        <div id="mt-out" class="note" style="margin:8px 0 0"></div>
        <p class="note" style="margin:10px 0 6px">마이크 소리</p>
        <div class="topics" data-g="micRaw">${[["1", "🎙 원음 (추천)"], ["0", "🔇 잡음 줄이기"]].map(([v, l]) => `<button data-v="${v}" class="${(set.micRaw !== false ? "1" : "0") === v ? "on" : ""}">${l}</button>`).join("")}</div>
        <p class="note" style="margin:-4px 0 0">이어폰 없이 할 때는 폰을 입에서 <b>한 뼘(20cm)</b> 거리에 두고, 폰 <b>아래쪽(마이크 구멍)</b>을 향해 말해 주세요. 주변이 시끄러울 때만 '잡음 줄이기'를 써 보세요.</p></details>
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
    on(".tiers button", "click", e => {
      const id = e.currentTarget.dataset.tier; setE("tier", id);
      $view.querySelectorAll(".tiers button").forEach(b => b.classList.toggle("on", b.dataset.tier === id));
      $view.querySelectorAll(".tier-box").forEach(b => { b.hidden = b.dataset.tb !== id; });
    });
    on("#e-ko", "change", e => setE("ko", e.target.checked));
    on("#e-slow", "change", e => setE("slow", e.target.checked));
    on("#e-cam", "change", e => setE("cam", e.target.checked));
    on("#e-cmp", "change", e => setE("compare", e.target.checked));
    on("#mt-go", "click", async e => {
      const b = e.currentTarget, out = document.getElementById("mt-out"), lv = document.getElementById("mt-lv");
      getAC();
      if (b.dataset.busy) { if (mtStop) mtStop(); return; }
      b.dataset.busy = "1"; b.classList.add("on"); b.innerHTML = "<span>⏺</span>말해 보세요 — 다 말하면 저절로 멈춰요";
      out.textContent = ""; let maxLv = 0;
      if (eset().asr === "whisper") loadASR();
      const recP = recordUtterance(v => { maxLv = Math.max(maxLv, v); if (lv) lv.style.width = Math.round(v * 100) + "%"; }, 6000);
      const rec = await recP;
      if (lv) lv.style.width = "0%";
      const reset = () => { delete b.dataset.busy; b.classList.remove("on", "wait"); b.innerHTML = "<span>🎤</span>다시 시험하기"; };
      if (rec.err) { reset(); out.innerHTML = "❌ 마이크를 못 열었어요 — 주소창의 마이크 허용을 확인해 주세요."; return; }
      const url = URL.createObjectURL(rec.blob);
      const meter = rec.meter ? (rec.spoke ? `🟢 소리 막대: 잘 움직였어요 (최고 ${Math.round(maxLv * 100)}%)` : `🟡 소리 막대: 거의 안 움직였어요 (최고 ${Math.round(maxLv * 100)}%) — 마이크 가까이 대고 조금 크게`) : "🟡 이 기기에서는 소리 막대를 못 재요 (녹음은 돼요)";
      let heard = "";
      if (eset().asr === "whisper") {
        b.classList.add("wait");
        const r = await transcribe(rec.blob, msg => { b.innerHTML = `<span>⏳</span>${esc(msg)}`; });
        heard = r.err === "asr" ? "❌ 인식 모델을 못 받았어요 — 인터넷을 확인해 주세요"
          : r.quiet ? `🔇 녹음 소리가 너무 작아요 (크기 ${Math.round((r.peak || 0) * 100)}%) — 다른 마이크가 잡혀 있을 수 있어요. 아래 '마이크 고르기'를 확인해 주세요.`
          : r.alts && r.alts[0] ? `👂 알아들은 말: <b>${esc(r.alts[0])}</b>` : "👂 알아들은 말: (없음)";
      } else heard = "⚡ 빠르게 모드는 수업 안에서 브라우저가 직접 들어요 — 🎯 정확하게로 바꾸면 여기서 알아들은 말을 보여 줘요.";
      reset();
      out.innerHTML = `${meter}<br>${heard}<br><audio controls src="${url}" style="width:100%;margin-top:6px"></audio>
        <span style="display:block;margin-top:6px">💡 PC는 Windows 설정 → 시스템 → 소리 → <b>입력</b>에서 쓰는 마이크를 고르고, 주소창 왼쪽 자물쇠 → 사이트 설정 → 마이크에서도 같은 마이크를 골라 주세요.</span>`;
    });
    on("[data-g=micRaw] button", "click", e => { const b = e.currentTarget; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); setE("micRaw", b.dataset.v === "1"); });
    on("[data-g=asr] button", "click", e => { const b = e.currentTarget; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); setE("asr", b.dataset.v); });
    on("[data-g=rec] button", "click", e => { const b = e.currentTarget; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); setE("rec", b.dataset.v); });
  };

  routes.call = async (lid) => {
    const k = kid(), set = eset(), t = tutorOf(set.tutor), L = lessonOf(lid);
    top(`${t.name} 선생님 · ${L.level || "영어"}`, true);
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
    const T = C.L.T || {}, PASSL = T.pass || PASS, MINW = kind === "answer" ? (T.minWords || 1) : 1;
    const item = { kind, text: target, ko: s.ko, score: null, heard: "", tries: 0, pass: false, auto: 0, waits: 0 };
    let lastMine = null, lastRes = null, lastHeard = null;
    C.items.push(item);
    const draw = (res, heard, myBlob, msg) => {
      const el = task(`
        <div class="say-badge">${kind === "repeat" ? "🔁 따라 말하기" : "🙋 내 말로 대답하기"}</div>
        <div class="target">${kind === "repeat" ? coloredTarget(target, res) : esc(target)}</div>
        ${eset().ko ? `<p class="ko">${esc(s.ko)}</p>` : ""}
        ${kind === "repeat" && s.tip ? `<p class="tip">💡 ${esc(s.tip)}</p>` : ""}
        ${kind === "answer" ? (T.hint === "after" && !item.tries ? `<p class="tip">💡 먼저 내 말로 대답해 보세요${MINW > 1 ? ` (${MINW}단어 이상)` : ""} — 한 번 말해 보면 예시가 나와요</p>` : `<p class="tip">💡 ${esc(s.hint)} · 예: <b>${esc(s.model)}</b></p>`) : ""}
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
        if (W) { C.recStop = () => {}; await sleep(350); if (!C || !C.alive) return; C.recStop = null; } // 튜터 목소리 울림이 사라진 뒤 듣기 (스피커일 때)
        const good = kind === "repeat" ? (txt => scoreWords(target, txt).score >= 100) : (txt => accepts(s, txt) && words(txt).length >= Math.max(2, MINW));
        // 말 시작 전에 기다리는 시간 · 말 사이 쉬어도 기다리는 시간 (대답은 생각할 시간이 더 필요)
        const lim = { wait: kind === "answer" ? (T.id === "hard" ? 20000 : 15000) : 12000, pause: kind === "answer" ? (T.pause || 2000) : Math.min(T.pause || 2000, 2000) };
        const r = W
          ? await listenWhisper({
              level: (v, spoke) => { const hv = document.getElementById("mic"); if (hv) { hv.style.setProperty("--lv", v.toFixed(2)); if (spoke && !hv.dataset.sp) { hv.dataset.sp = "1"; hv.innerHTML = "<span>⏺</span>듣고 있어요… <small>· 다 말했으면 누르기</small>"; } } },
              status: msg => { const hv = document.getElementById("mic"); if (hv) { hv.classList.add("wait"); hv.innerHTML = `<span>⏳</span>${esc(msg)}`; } },
              wait: lim.wait, pause: lim.pause
            })
          : await listen(txt => { const hv = document.querySelector(".mic"); if (hv) hv.innerHTML = `<span>👂</span>${esc(txt)} <small>· 다 말했으면 누르기</small>`; }, good, lim);
        if (r.blob && r.blob.size) lastMine = r.blob;
        const blob = lastMine;
        if (!C || !C.alive) return;
        const alts = r.alts || [];
        // v21: 아무 말도 안 했으면(생각 중) '못 들었다'고 하지 않음 — 튜터가 "천천히 해요" 하고 한 번 더 기다린 뒤, 그래도 없으면 조용히 버튼만
        if (!alts.length && r.silent) {
          const b2 = document.getElementById("mic");
          if (b2) { b2.classList.remove("on", "wait"); delete b2.dataset.sp; }
          if (item.waits < 1) {
            item.waits++;
            draw(lastRes, lastHeard, lastMine, "천천히 생각해도 괜찮아요 — 준비되면 말해 주세요 🙂");
            await say(pickOne(E.wait || ["Take your time. I'm listening."]), "", false);
            if (C && C.alive) { await sleep(300); startListen(); }
            return;
          }
          return draw(lastRes, lastHeard, lastMine, "준비되면 🎤 를 눌러서 말해 주세요. 🔊 튜터 발음을 다시 들어도 돼요.");
        }
        item.tries++;
        const again = async () => { if (C && C.alive && item.auto < 2) { item.auto++; await sleep(500); startListen(); } };
        if (!alts.length) {
          const hard = { "not-allowed": "마이크 권한이 필요해요 — 주소창의 마이크 허용을 확인해 주세요", "service-not-allowed": "이 브라우저에서는 음성 인식이 막혀 있어요", "network": "음성 인식은 인터넷이 필요해요", "audio-capture": "마이크를 찾을 수 없어요", "asr": "음성 인식 모델을 못 받았어요 — 인터넷을 확인하고 다시 눌러 주세요. 설정에서 '빠르게'로 바꿔도 돼요." }[r.err];
          if (hard) return draw(null, "", blob, hard);
          draw(null, "", blob, r.quiet ? "소리가 아주 작게 들어왔어요 — 마이크에 가까이 대고 조금 크게! (▶ 내 발음으로 들어 볼 수 있어요)" : "못 들었어요 — 다시 들을게요. 💡 마이크 가까이, 또박또박");
          await say(pickOne(E.notHeard), "", false);
          return again();
        }
        let heard = alts[0] || "", res = null, shortAlt = false;
        if (kind === "repeat") {
          // 여러 후보 중 목표 문장에 가장 가까운 것
          let best = null;
          alts.forEach(a => { const x = scoreWords(target, a); if (!best || x.score > best.score) { best = x; heard = a; } });
          res = best;
          item.score = Math.max(item.score || 0, res.score); item.heard = heard; item.pass = item.pass || res.score >= PASSL;
        } else {
          const okAlt = alts.find(a => accepts(s, a) && words(a).length >= MINW);
          shortAlt = !okAlt && MINW > 1 && alts.some(a => accepts(s, a));
          if (okAlt) heard = okAlt;
          item.heard = heard; item.pass = item.pass || !!okAlt; item.score = okAlt ? 100 : Math.max(item.score || 0, 0);
        }
        lastRes = res; lastHeard = heard;
        const praise = pickOne(E.praise), retry = pickOne(E.retry);
        if ((kind === "repeat" && res.score >= PASSL) || (kind === "answer" && item.score === 100)) { draw(res, heard, blob, `🎉 ${esc(praise)}`); act("praise"); await say(praise, "", false); }
        else if (kind === "repeat") { draw(res, heard, blob, `빨간 단어를 잘 듣고 다시! — ${esc(retry)}`); await say(retry, "", false); await say(target, s.ko, true); await again(); }
        else if (shortAlt) { draw(null, heard, blob, `좋아요! 조금 더 길게 — ${MINW}단어 이상으로 말해 볼까요? 예: <b>${esc(s.model)}</b>`); await say(`Good! Can you say a little more? For example, ${s.model}`, "", eset().slow); await again(); }
        else { draw(null, heard, blob, `이렇게 말해 볼까요? <b>${esc(s.model)}</b>`); await say(`You can say, ${s.model}`, "", eset().slow); await again(); }
      };
      on("#mic", "click", () => { getAC(); if (C && C.sr) { try { C.sr.stop(); } catch (x) { /* 무시 */ } return; } if (C && C.recStop) { C.recStop(); return; } item.auto = 0; item.waits = 0; startListen(); });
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
      problem: `🇺🇸 영어 화상 수업 · ${c.L.level ? c.L.level + "단계 · " : ""}${c.L.title} (${c.t.name} 선생님)`,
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
    const nextL = E.lessons[E.lessons.indexOf(c.L) + 1] || null; // BASIC 5 다음은 MIDDLE 1, HARD 5 가 마지막
    const el = task(`
      <div class="done">${c.items.some(x => x.score != null) ? `<div class="big">${avg}<small>점</small></div>` : `<p class="note">아직 채점한 문장이 없어요.</p>`}
        <p><b>${esc(c.t.en)}</b>: ${esc(avg >= 80 ? "Amazing work today! See you next time." : avg >= 50 ? "Good job! Let's practice again soon." : "Thank you for trying! Every try makes you better.")}</p></div>
      <ul class="sum">${c.items.map(x => `<li><span class="tag ${x.pass ? "ok" : "c"}">${x.score == null ? "–" : x.score + "점"}</span> ${esc(x.text)}</li>`).join("") || "<li>아직 말한 문장이 없어요</li>"}</ul>
      ${blob && blob.size ? `<button class="btn ghost small block" id="dl">💾 수업 ${c.recKind === "video" ? "영상" : "녹음"} 파일로 저장 (${(blob.size / 1048576).toFixed(1)}MB)</button>` : ""}
      ${nextL ? `<button class="btn coral block" id="nextl" style="margin-top:10px">다음 수업 ▶ ${esc(nextL.level)}단계 · ${esc(nextL.title)}</button>` : ""}
      <div class="row" style="margin-top:10px"><button class="btn ${nextL ? "ghost" : "coral"}" id="re">🔁 같은 수업 다시</button><button class="btn ghost" id="list">다른 수업</button></div>
      ${c.items.length ? `<button class="btn ghost small block" id="rec" style="margin-top:10px">📒 기록에서 보기</button>` : ""}`);
    if (!el) return;
    const v = document.getElementById("me"); if (v) v.hidden = true;
    cap(avg >= 80 ? "Amazing work today!" : "Good job! See you next time.", "오늘 수업 끝! 수고했어요.");
    act("praise");
    speak(c.t, avg >= 80 ? "Amazing work today! See you next time." : "Good job today! See you next time.", false);
    on("#dl", "click", () => download(blob, `영어수업_${c.L.id}_${new Date(c.started).toISOString().slice(0, 10)}.${extOf(c.recMime || blob.type)}`));
    on("#re", "click", () => routes.call(c.L.id));
    on("#nextl", "click", () => { if (nextL.tier !== c.L.tier) setE("tier", nextL.tier); go("call/" + nextL.id); });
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
