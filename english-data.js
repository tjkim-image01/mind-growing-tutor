// 마인드 그로잉 튜터 — 영어 화상 수업 자료 (튜터 캐릭터 · 대본 수업)
// 튜터 영상: media/tutors/<id>/{idle,talk,nod,praise}.mp4 + face.jpg — 파일이 없으면 그림/이름 카드로 대신 보여 줌
window.ENGLISH = {
  // voice: 음성 합성에서 먼저 찾을 목소리 이름(앞부분 일치), pitch·rate 로 캐릭터마다 다르게
  tutors: [
    { id: "mia", video: true, name: "김미아", en: "Mia", color: "#c2185b", tag: "미국 시민 · 무역회사 대표", hello: "Hi, I'm Mia. Shall we talk like friends today?", gender: "f", accent: "en-US", pitch: 1.0, rate: 0.95, files: "face" },
    { id: "mirae", video: true, name: "이미래", en: "Mirae", color: "#7b1fa2", tag: "텍사스 UT 학생 · 또래 선생님", hello: "Hey! I'm Mirae. Let's have fun with English!", gender: "f", accent: "en-US", pitch: 1.15, rate: 1.0, files: "face" },
    { id: "areum", video: true, name: "조아름", en: "Areum", color: "#ff7a59", tag: "퓨어데이 주인공 · 한국어로 친절하게", hello: "Hello! I'm Areum. Don't worry, we'll go slowly.", gender: "f", accent: "en-US", pitch: 1.05, rate: 0.9, files: "face" },
    { id: "michael", video: true, name: "마이클 하트", en: "Michael", color: "#1565c0", tag: "미국 봅슬레이 국가대표 · 활발한 코치", hello: "What's up! I'm Michael. Ready? Let's go!", gender: "m", accent: "en-US", pitch: 0.95, rate: 1.0, files: "face" },
    { id: "ollet", video: true, name: "올렛", en: "Ollet", color: "#00897b", tag: "전 K-POP 아이돌 · 따뜻한 힐러", hello: "Hi there, I'm Ollet. Take your time, I'm listening.", gender: "f", accent: "en-US", pitch: 1.1, rate: 0.92, files: "face" },
    { id: "lena", video: true, name: "레나 바그너", en: "Lena", color: "#5d4037", tag: "독일 첼리스트 · 루미엘", hello: "Hello, I'm Lena. Nice to meet you!", gender: "f", accent: "en-GB", pitch: 1.0, rate: 0.93, files: "face" },
    { id: "caitlin", video: true, name: "캐털린", en: "Cataline", color: "#2e7d32", tag: "LA 간호학생 · 미국 대표팀 의무", hello: "Hi, I'm Cataline. Let's warm up your English!", gender: "f", accent: "en-US", pitch: 1.0, rate: 0.97, files: "face" }
  ],
  voicePref: {
    f: ["Microsoft Jenny", "Microsoft Aria", "Google US English", "Samantha", "Microsoft Ava", "Microsoft Emma", "Karen", "Microsoft Zira"],
    m: ["Microsoft Guy", "Microsoft Andrew", "Microsoft Davis", "Google UK English Male", "Alex", "Daniel", "Microsoft David"],
    gb: ["Microsoft Sonia", "Microsoft Libby", "Google UK English Female", "Serena", "Kate"]
  },
  // 수업: 한 단계 = say(튜터가 말함) / repeat(따라 말하기 · 발음 채점) / answer(내 말로 대답 · 틀이 맞으면 통과)
  // act: 튜터 영상 상태 (talk · nod · praise)
  lessons: [
    {
      id: "hello", title: "인사와 내 이름", level: "1단계", goal: "Hi, I'm ○○. Nice to meet you.",
      steps: [
        { say: "Hi! Nice to see you. Today we'll learn how to say hello.", ko: "안녕! 반가워요. 오늘은 인사하는 법을 배워요." },
        { repeat: "Hi, how are you?", ko: "안녕하세요, 잘 지내요?", tip: "how are you 를 '하우 아 유' 이어서, 끝을 살짝 올려요." },
        { repeat: "I'm fine, thank you.", ko: "잘 지내요, 고마워요.", tip: "I'm 은 '아임' — I am 을 줄인 말이에요." },
        { repeat: "Nice to meet you.", ko: "만나서 반가워요.", tip: "meet you 는 이어서 '미츄'처럼 부드럽게." },
        { say: "Great! Now tell me your name.", ko: "좋아요! 이제 당신 이름을 말해 주세요.", act: "nod" },
        { answer: "What's your name?", ko: "이름이 뭐예요?", accept: ["i'm *", "i am *", "my name is *", "my name's *"], model: "I'm Painter.", hint: "I'm + 이름 (별명도 좋아요)" },
        { repeat: "Nice to meet you, too.", ko: "저도 만나서 반가워요.", tip: "too 는 '투' — 마지막에 살짝 올려요." },
        { say: "Wonderful! You just had your first English conversation.", ko: "멋져요! 방금 첫 영어 대화를 했어요.", act: "praise" }
      ]
    },
    {
      id: "job", title: "나는 화가예요 — 하는 일 말하기", level: "1단계", goal: "I'm a painter. / What do you do?",
      steps: [
        { say: "Let's talk about what we do. I'll go first.", ko: "하는 일을 이야기해 봐요. 제가 먼저 할게요." },
        { repeat: "What do you do?", ko: "무슨 일을 하세요?", tip: "What do you 를 '왓 두 유' 이어서. 끝을 내려요." },
        { repeat: "I'm a painter.", ko: "저는 화가예요.", tip: "a 를 빼먹지 마세요 — I'm a painter." },
        { repeat: "I'm a student.", ko: "저는 학생이에요.", tip: "student 는 '스튜던트', 첫 부분에 힘." },
        { answer: "So, what do you do?", ko: "그래서, 무슨 일을 하세요?", accept: ["i'm a *", "i am a *", "i'm an *", "i am an *", "i'm *", "i work *"], model: "I'm a painter.", hint: "I'm a + 직업 (painter, student, teacher …)" },
        { repeat: "I love painting.", ko: "저는 그림 그리는 걸 좋아해요.", tip: "love 의 v 는 윗니로 아랫입술을 살짝." },
        { say: "Great job! Next time, tell me what you love to paint.", ko: "잘했어요! 다음엔 무엇을 그리는지 알려 줘요.", act: "praise" }
      ]
    },
    {
      id: "art", title: "내 작품 소개하기", level: "2단계", goal: "This is my painting. I painted it with …",
      steps: [
        { say: "Can you show me your art? Let's learn how to talk about it.", ko: "작품을 보여 줄래요? 작품 이야기하는 법을 배워요." },
        { repeat: "This is my painting.", ko: "이건 제 그림이에요.", tip: "This 의 th 는 혀끝을 이 사이에 살짝." },
        { repeat: "I painted it with watercolor.", ko: "수채화로 그렸어요.", tip: "painted 는 '페인티드' — 지난 일은 -ed." },
        { repeat: "It's about hope.", ko: "희망에 관한 그림이에요.", tip: "It's about 을 이어서 '잇처바웃'." },
        { answer: "What is your painting about?", ko: "무엇에 관한 그림이에요?", accept: ["it's about *", "it is about *", "this is about *", "about *"], model: "It's about my family.", hint: "It's about + 주제 (my family, nature, hope …)" },
        { say: "That sounds beautiful. I'd love to see it someday.", ko: "멋지게 들려요. 언젠가 꼭 보고 싶어요.", act: "praise" }
      ]
    },
    {
      id: "airport", title: "여행 — 공항에서", level: "2단계", goal: "I'm here for travel. / I'll stay for a week.",
      steps: [
        { say: "Let's practice at the airport. I'm the officer, okay?", ko: "공항에서 연습해 봐요. 제가 입국 심사관이에요." },
        { repeat: "I'm here for travel.", ko: "여행하러 왔어요.", tip: "here 는 '히어', for 는 짧게 '퍼'." },
        { repeat: "I'll stay for a week.", ko: "일주일 머물 거예요.", tip: "I'll 은 '아일'." },
        { answer: "What's the purpose of your visit?", ko: "방문 목적이 뭐예요?", accept: ["i'm here for *", "i am here for *", "for *", "travel*", "sightseeing*", "business*", "*vacation*"], model: "I'm here for travel.", hint: "I'm here for + travel / business" },
        { answer: "How long will you stay?", ko: "얼마나 머무르세요?", accept: ["*week*", "*day*", "*month*", "i'll stay *", "i will stay *", "for *"], model: "I'll stay for a week.", hint: "for + 기간 (five days, a week …)" },
        { repeat: "Thank you. Have a nice day!", ko: "고맙습니다. 좋은 하루 보내세요!", tip: "Thank 의 th 도 혀끝을 살짝." },
        { say: "Perfect! Welcome to my country.", ko: "완벽해요! 우리나라에 온 걸 환영해요.", act: "praise" }
      ]
    },
    {
      id: "cafe", title: "카페에서 주문하기", level: "2단계", goal: "Can I get a latte, please?",
      steps: [
        { say: "Welcome to Pureday Cafe! I'll take your order.", ko: "퓨어데이 카페에 오신 걸 환영해요! 주문 받을게요." },
        { repeat: "Can I get a latte, please?", ko: "라테 한 잔 주시겠어요?", tip: "Can I 를 이어서 '캐나이'." },
        { repeat: "For here, please.", ko: "여기서 마실게요.", tip: "To go 는 '가져갈게요'." },
        { answer: "What would you like?", ko: "무엇을 드릴까요?", accept: ["can i get *", "can i have *", "i'd like *", "i would like *", "*please*", "a *"], model: "Can I get a latte, please?", hint: "Can I get + 메뉴, please?" },
        { answer: "For here or to go?", ko: "드시고 가세요, 가져가세요?", accept: ["*for here*", "*to go*", "*here*"], model: "For here, please.", hint: "For here / To go, please." },
        { say: "Here you go. Enjoy your coffee!", ko: "여기 있어요. 맛있게 드세요!", act: "praise" }
      ]
    },
    {
      id: "feel", title: "기분 말하기 — 왜냐하면", level: "1단계", goal: "I'm happy because …",
      steps: [
        { say: "How are you feeling today? Let's learn some feeling words.", ko: "오늘 기분이 어때요? 기분 말을 배워요." },
        { repeat: "I'm happy.", ko: "저는 행복해요.", tip: "happy 의 a 는 입을 옆으로 크게 '해피'." },
        { repeat: "I'm tired.", ko: "저는 피곤해요.", tip: "tired 는 '타이어드' 한 덩어리로." },
        { repeat: "I'm happy because I'm with my family.", ko: "가족과 함께라서 행복해요.", tip: "because 는 '비코즈', 앞에 힘을 빼요." },
        { answer: "How are you today?", ko: "오늘 어때요?", accept: ["i'm *", "i am *", "i feel *", "good*", "great*", "fine*", "not *"], model: "I'm happy because it's Sunday.", hint: "I'm + 기분 (+ because …)" },
        { say: "Thank you for sharing. I feel happy talking with you, too.", ko: "말해 줘서 고마워요. 저도 당신과 이야기해서 행복해요.", act: "praise" }
      ]
    }
  ],
  praise: ["Great job!", "Excellent!", "Wonderful!", "Nice!", "Perfect!", "You got it!"],
  notHeard: ["Sorry, I didn't catch that. Could you say it again?", "Hmm, I couldn't hear you. One more time, please!"],
  retry: ["Almost! Let's try once more.", "Good try! One more time.", "Close! Listen and try again."]
};
// 튜터 그림·영상 경로 채우기 — "face" = 얼굴 그림만, 영상이 생기면 { idle, talk, nod, praise } 를 더함
window.ENGLISH.tutors.forEach(t => {
  const base = `media/tutors/${t.id}/`;
  const f = t.files === "face" ? { face: base + "face.jpg?v=15" } : (t.files || {});
  if (t.video) { ["idle", "talk", "nod", "praise"].forEach(k => { f[k] = base + k + ".mp4"; }); f.poster = base + "poster.jpg"; }
  t.files = f;
});
