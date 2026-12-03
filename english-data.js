// 마인드 그로잉 튜터 — 영어 화상 수업 자료 (튜터 캐릭터 · 대본 수업)
// 튜터 영상: media/tutors/<id>/{idle,talk,nod,praise}.mp4 + face.jpg — 파일이 없으면 그림/이름 카드로 대신 보여 줌
// v21 (2026-12-04 페인터 "베이직 미들 하드로, 1-5단계씩"): 수업 15개 = BASIC 1~5 · MIDDLE 1~5 · HARD 1~5
//   옛 수업 6개(hello·feel·job·art·cafe·airport)는 id 를 그대로 두어 지난 기록이 계속 이어짐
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
  // 난이도 묶음: pass = 따라 말하기 통과 점수, minWords = 내 말로 대답할 때 최소 단어 수,
  // hint = "show"(처음부터 예시) / "after"(한 번 말해 본 뒤에 예시), pause = 말 사이에 쉬어도 기다리는 시간(ms)
  tiers: [
    { id: "basic", en: "BASIC", name: "베이직", color: "#2e7d32", desc: "짧은 문장 · 듣고 따라 하기 위주 · 예시를 보고 대답", pass: 70, minWords: 1, hint: "show", pause: 2000 },
    { id: "middle", en: "MIDDLE", name: "미들", color: "#ef6c00", desc: "여행·카페·길 찾기 같은 상황 대화 · 지난 일 말하기", pass: 75, minWords: 2, hint: "show", pause: 2200 },
    { id: "hard", en: "HARD", name: "하드", color: "#c62828", desc: "까닭·의견·계획을 긴 문장으로 · 예시는 한 번 말해 본 뒤에", pass: 80, minWords: 4, hint: "after", pause: 2600 }
  ],
  // 수업: 한 단계 = say(튜터가 말함) / repeat(따라 말하기 · 발음 채점) / answer(내 말로 대답 · 틀이 맞으면 통과)
  // act: 튜터 영상 상태 (talk · nod · praise)
  lessons: [
    // ---------- BASIC ----------
    {
      id: "hello", tier: "basic", no: 1, title: "인사와 내 이름", goal: "Hi, I'm ○○. Nice to meet you.",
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
      id: "feel", tier: "basic", no: 2, title: "기분 말하기 — 왜냐하면", goal: "I'm happy because …",
      steps: [
        { say: "How are you feeling today? Let's learn some feeling words.", ko: "오늘 기분이 어때요? 기분 말을 배워요." },
        { repeat: "I'm happy.", ko: "저는 행복해요.", tip: "happy 의 a 는 입을 옆으로 크게 '해피'." },
        { repeat: "I'm tired.", ko: "저는 피곤해요.", tip: "tired 는 '타이어드' 한 덩어리로." },
        { repeat: "I'm happy because I'm with my family.", ko: "가족과 함께라서 행복해요.", tip: "because 는 '비코즈', 앞에 힘을 빼요." },
        { answer: "How are you today?", ko: "오늘 어때요?", accept: ["i'm *", "i am *", "i feel *", "good*", "great*", "fine*", "not *"], model: "I'm happy because it's Sunday.", hint: "I'm + 기분 (+ because …)" },
        { say: "Thank you for sharing. I feel happy talking with you, too.", ko: "말해 줘서 고마워요. 저도 당신과 이야기해서 행복해요.", act: "praise" }
      ]
    },
    {
      id: "like", tier: "basic", no: 3, title: "좋아하는 것 말하기", goal: "I like ○○. / Do you like ○○?",
      steps: [
        { say: "Let's talk about things we like. I like music!", ko: "좋아하는 것을 이야기해 봐요. 저는 음악을 좋아해요!" },
        { repeat: "I like music.", ko: "저는 음악을 좋아해요.", tip: "like 의 l 은 혀끝을 윗니 뒤에 대고 '라이크'." },
        { repeat: "Do you like pizza?", ko: "피자 좋아해요?", tip: "묻는 말이라 끝을 올려요 — pizza↗" },
        { repeat: "Yes, I do. I love it!", ko: "네, 좋아해요. 정말 좋아해요!", tip: "love it 은 이어서 '러빗'." },
        { answer: "What do you like?", ko: "무엇을 좋아해요?", accept: ["i like *", "i love *", "i really like *", "i enjoy *", "my favorite *"], model: "I like soccer.", hint: "I like + 좋아하는 것 (soccer, drawing, games …)" },
        { answer: "Do you like vegetables?", ko: "채소 좋아해요?", accept: ["yes*", "no*", "not really*", "i like *", "i do*", "i don't*", "i do not*", "kind of*", "sometimes*"], model: "No, I don't. I like fruit.", hint: "Yes, I do. / No, I don't." },
        { say: "Me too! It's fun to know what you like.", ko: "저도요! 당신이 좋아하는 걸 알게 돼서 즐거워요.", act: "praise" }
      ]
    },
    {
      id: "family", tier: "basic", no: 4, title: "가족 소개하기", goal: "I have a brother. / This is my mom.",
      steps: [
        { say: "Tell me about your family. Let's learn family words.", ko: "가족 이야기를 해 줘요. 가족 말을 배워요." },
        { repeat: "This is my mom.", ko: "이분은 우리 엄마예요.", tip: "This is 를 이어서 '디스이즈'." },
        { repeat: "I have a little brother.", ko: "저는 남동생이 있어요.", tip: "little 은 '리를'처럼 부드럽게." },
        { repeat: "There are four people in my family.", ko: "우리 가족은 네 명이에요.", tip: "There are 는 '데어라'로 이어서." },
        { answer: "How many people are in your family?", ko: "가족이 몇 명이에요?", accept: ["there are *", "there's *", "we are *", "we're *", "*people*", "*three*", "*four*", "*five*", "*six*", "*two*"], model: "There are four people in my family.", hint: "There are + 숫자 + people in my family." },
        { answer: "Do you have any brothers or sisters?", ko: "형제나 자매가 있어요?", accept: ["i have *", "yes*", "no*", "i'm an only *", "i am an only *", "i don't*", "i do not*"], model: "I have an older sister.", hint: "I have a brother / a sister. (없으면 No, I don't.)" },
        { say: "Your family sounds lovely. Say hello to them for me!", ko: "가족이 정말 멋지네요. 제 안부도 전해 줘요!", act: "praise" }
      ]
    },
    {
      id: "job", tier: "basic", no: 5, title: "나는 화가예요 — 하는 일 말하기", goal: "I'm a painter. / What do you do?",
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
    // ---------- MIDDLE ----------
    {
      id: "cafe", tier: "middle", no: 1, title: "카페에서 주문하기", goal: "Can I get a latte, please?",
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
      id: "airport", tier: "middle", no: 2, title: "여행 — 공항에서", goal: "I'm here for travel. / I'll stay for a week.",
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
      id: "way", tier: "middle", no: 3, title: "길 묻고 알려 주기", goal: "Where is the subway station? / Go straight and turn left.",
      steps: [
        { say: "Imagine we are in a new city. Let's ask for directions.", ko: "처음 와 본 도시라고 상상해요. 길을 물어봐요." },
        { repeat: "Excuse me. Where is the subway station?", ko: "실례합니다. 지하철역이 어디예요?", tip: "Excuse me 는 '익스큐즈 미', 공손하게 먼저." },
        { repeat: "Go straight and turn left.", ko: "쭉 가서 왼쪽으로 도세요.", tip: "straight 는 '스트레잇' 한 번에." },
        { repeat: "It's next to the bank.", ko: "은행 옆에 있어요.", tip: "next to 는 이어서 '넥스투'." },
        { answer: "Excuse me, where is the library?", ko: "실례지만, 도서관이 어디예요?", accept: ["*go straight*", "*turn left*", "*turn right*", "*next to*", "*across from*", "*over there*", "it's *", "it is *", "*block*", "*corner*"], model: "Go straight and turn right. It's next to the park.", hint: "Go straight / Turn left·right / It's next to + 장소" },
        { answer: "How long does it take to get there?", ko: "거기까지 얼마나 걸려요?", accept: ["*minute*", "*hour*", "it takes *", "about *", "*not far*", "*close*"], model: "It takes about ten minutes on foot.", hint: "It takes about + 시간 (on foot = 걸어서)" },
        { say: "Thank you so much! Now I won't get lost.", ko: "정말 고마워요! 이제 길을 안 잃겠어요.", act: "praise" }
      ]
    },
    {
      id: "art", tier: "middle", no: 4, title: "내 작품 소개하기", goal: "This is my painting. I painted it with …",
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
      id: "weekend", tier: "middle", no: 5, title: "주말에 한 일 — 지난 일 말하기", goal: "What did you do last weekend? / I went to …",
      steps: [
        { say: "How was your weekend? Let's talk about the past.", ko: "주말 어땠어요? 지난 일을 말해 봐요." },
        { repeat: "What did you do last weekend?", ko: "지난 주말에 뭐 했어요?", tip: "did you 는 이어서 '디쥬'." },
        { repeat: "I went to the park with my friends.", ko: "친구들이랑 공원에 갔어요.", tip: "go 의 지난 말은 went — '웬트'." },
        { repeat: "We played soccer and ate ice cream.", ko: "축구하고 아이스크림을 먹었어요.", tip: "played 는 '플레이드', ate 는 '에잇'." },
        { answer: "What did you do last weekend?", ko: "지난 주말에 뭐 했어요?", accept: ["i went *", "i played *", "i watched *", "i visited *", "i stayed *", "i read *", "i ate *", "i had *", "i met *", "i studied *", "i did *", "i was *", "we *", "i *ed *"], model: "I watched a movie with my family.", hint: "I + 지난 말 (went, played, watched, visited …)" },
        { answer: "How was it?", ko: "어땠어요?", accept: ["it was *", "*fun*", "*great*", "*good*", "*boring*", "*nice*", "*amazing*", "*okay*", "*tired*"], model: "It was really fun.", hint: "It was + 느낌 (fun, great, boring …)" },
        { say: "Sounds like a good weekend. Thanks for telling me!", ko: "좋은 주말이었네요. 얘기해 줘서 고마워요!", act: "praise" }
      ]
    },
    // ---------- HARD ----------
    {
      id: "dream", tier: "hard", no: 1, title: "내 꿈과 그 까닭", goal: "I want to be ○○ because …",
      steps: [
        { say: "Let's talk about your dream. What do you want to be in the future?", ko: "꿈을 이야기해 봐요. 앞으로 무엇이 되고 싶어요?" },
        { repeat: "I want to be a designer in the future.", ko: "저는 앞으로 디자이너가 되고 싶어요.", tip: "want to 는 '워너'처럼 이어서." },
        { repeat: "I want to be a designer because I love making things.", ko: "무언가 만드는 걸 좋아해서 디자이너가 되고 싶어요.", tip: "because 뒤에 까닭 — 한 숨에 말해 봐요." },
        { repeat: "To do that, I need to practice every day.", ko: "그러려면 매일 연습해야 해요.", tip: "need to 는 '니투'." },
        { answer: "What do you want to be in the future?", ko: "앞으로 무엇이 되고 싶어요?", accept: ["i want to be *", "i wanna be *", "i'd like to be *", "i would like to be *", "my dream is *", "i hope to be *", "i want to become *"], model: "I want to be a doctor in the future.", hint: "I want to be + 꿈 (a doctor, a teacher …)" },
        { answer: "Why do you want to do that?", ko: "왜 그 일을 하고 싶어요?", accept: ["because *", "*because *", "i like *", "i love *", "i want to *", "i'm good at *", "i am good at *"], model: "Because I want to help sick people.", hint: "Because + 까닭 (I like …, I want to help …)" },
        { answer: "What will you do to make your dream come true?", ko: "꿈을 이루려고 무엇을 할 거예요?", accept: ["i will *", "i'll *", "i need to *", "i have to *", "i'm going to *", "i am going to *", "i should *", "i want to *"], model: "I will study hard and read many books.", hint: "I will + 할 일 (study hard, practice every day …)" },
        { say: "What a wonderful dream. I believe you can do it!", ko: "정말 멋진 꿈이에요. 당신은 해낼 수 있다고 믿어요!", act: "praise" }
      ]
    },
    {
      id: "opinion", tier: "hard", no: 2, title: "내 생각 말하기 — 찬성·반대", goal: "I think … because … / I agree, but …",
      steps: [
        { say: "Today we'll share opinions. There's no wrong answer!", ko: "오늘은 생각을 나눠요. 틀린 답은 없어요!" },
        { repeat: "I think it's a good idea.", ko: "좋은 생각이라고 생각해요.", tip: "I think 의 th 는 혀를 살짝 내밀고 '띵크'." },
        { repeat: "I agree with you, but I have a different idea.", ko: "동의하지만, 저는 다른 생각도 있어요.", tip: "agree 는 뒤에 힘 — '어그리↘'." },
        { repeat: "In my opinion, students should sleep more.", ko: "제 생각엔 학생들이 잠을 더 자야 해요.", tip: "In my opinion 은 '인 마이 어피니언' 한 덩어리로." },
        { answer: "Is it good for students to use AI for homework?", ko: "학생이 숙제에 AI를 쓰는 건 좋을까요?", accept: ["i think *", "in my opinion *", "yes*", "no*", "i agree*", "i disagree*", "i don't think *", "i do not think *", "it's *", "it is *", "maybe*"], model: "I think it's good, but we should think by ourselves first.", hint: "I think … because … / I think …, but …" },
        { answer: "Why do you think so?", ko: "왜 그렇게 생각해요?", accept: ["because *", "*because *", "i think *", "it *", "we *", "ai *", "students *"], model: "Because we learn more when we try first.", hint: "Because + 까닭" },
        { answer: "Some people say phones are bad for kids. Do you agree?", ko: "폰이 아이들에게 나쁘다는 사람도 있어요. 동의해요?", accept: ["i agree*", "i disagree*", "i don't agree*", "i do not agree*", "yes*", "no*", "i think *", "not *", "partly*", "it depends*", "in my opinion *"], model: "I partly agree. Phones are useful, but we need time limits.", hint: "I agree / I disagree / I partly agree + 까닭" },
        { say: "Great thinking! You gave clear reasons for your opinion.", ko: "멋진 생각이에요! 까닭을 분명하게 말했어요.", act: "praise" }
      ]
    },
    {
      id: "doctor", tier: "hard", no: 3, title: "아플 때 — 병원·약국에서", goal: "I have a headache. / It started yesterday.",
      steps: [
        { say: "Let's practice at the clinic. I'm the nurse today.", ko: "병원에서 연습해 봐요. 오늘은 제가 간호사예요." },
        { repeat: "I have a headache and a sore throat.", ko: "머리가 아프고 목이 따가워요.", tip: "headache 는 '헤데익', sore throat 는 '소어 쓰롯'." },
        { repeat: "It started yesterday evening.", ko: "어제 저녁부터 그랬어요.", tip: "started 의 -ed 는 '티드'." },
        { repeat: "Do I need to take this medicine after meals?", ko: "이 약은 밥 먹고 먹어야 하나요?", tip: "take medicine = 약을 먹다." },
        { answer: "What seems to be the problem?", ko: "어디가 불편하세요?", accept: ["i have *", "i've got *", "my * hurts*", "my * hurt*", "i feel *", "i'm sick*", "i am sick*", "i've had *", "i have had *", "i can't *"], model: "I have a stomachache and I feel dizzy.", hint: "I have a + 증상 (headache, fever, cough …) / My … hurts." },
        { answer: "When did it start?", ko: "언제부터 그랬어요?", accept: ["it started *", "*yesterday*", "*ago*", "*since *", "*this morning*", "*last night*", "*today*", "for *"], model: "It started two days ago.", hint: "It started + 때 (yesterday, two days ago …)" },
        { repeat: "Get some rest and drink plenty of water.", ko: "푹 쉬고 물을 많이 드세요.", tip: "plenty of 는 '플렌티오브' 이어서." },
        { say: "Take care of yourself. I hope you feel better soon!", ko: "몸 잘 챙겨요. 얼른 낫기를 바라요!", act: "praise" }
      ]
    },
    {
      id: "plan", tier: "hard", no: 4, title: "약속 잡기 — 계획 말하기", goal: "Are you free on Saturday? / How about 3 o'clock?",
      steps: [
        { say: "Let's make plans together. Are you ready?", ko: "같이 약속을 잡아 봐요. 준비됐어요?" },
        { repeat: "Are you free this Saturday?", ko: "이번 토요일에 시간 있어요?", tip: "free 의 f 는 윗니로 아랫입술을 살짝." },
        { repeat: "How about meeting at three o'clock?", ko: "3시에 만나는 건 어때요?", tip: "How about + -ing — '하우 어바웃 미팅'." },
        { repeat: "Sorry, I can't. I have a piano lesson then.", ko: "미안, 안 돼요. 그때 피아노 수업이 있어요.", tip: "can't 는 '캔트' — 끝의 t 를 살짝." },
        { answer: "What are you going to do this weekend?", ko: "이번 주말에 뭐 할 거예요?", accept: ["i'm going to *", "i am going to *", "i'm gonna *", "i will *", "i'll *", "i'm *ing *", "i am *ing *", "i plan to *", "i want to *", "maybe *", "nothing*"], model: "I'm going to visit my grandparents.", hint: "I'm going to + 할 일" },
        { answer: "Do you want to go to the museum with me on Sunday?", ko: "일요일에 같이 박물관 갈래요?", accept: ["sure*", "yes*", "okay*", "ok*", "of course*", "sounds good*", "that sounds *", "i'd love to*", "i would love to*", "sorry*", "i can't*", "i can not*", "no*", "maybe*", "how about *"], model: "Sure! How about meeting at two o'clock?", hint: "Sure! How about …? / Sorry, I can't. I have …" },
        { answer: "Where should we meet?", ko: "어디서 만날까요?", accept: ["let's meet *", "let us meet *", "how about *", "at *", "in front of *", "*station*", "*gate*", "*entrance*", "we can meet *", "we should meet *"], model: "Let's meet in front of the subway station.", hint: "Let's meet + 장소 (in front of …, at …)" },
        { say: "Perfect plan! See you on Sunday.", ko: "완벽한 계획이에요! 일요일에 봐요.", act: "praise" }
      ]
    },
    {
      id: "speech", tier: "hard", no: 5, title: "1분 자기소개 발표", goal: "Hello, everyone. Let me introduce myself.",
      steps: [
        { say: "This is the final level! Let's give a short speech about yourself.", ko: "마지막 단계예요! 나를 소개하는 짧은 발표를 해 봐요." },
        { repeat: "Hello, everyone. Let me introduce myself.", ko: "안녕하세요, 여러분. 제 소개를 할게요.", tip: "introduce 는 '인트러듀스', 뒤쪽에 힘." },
        { repeat: "I'm fifteen years old, and I live in Seoul.", ko: "저는 열다섯 살이고 서울에 살아요.", tip: "and 앞에서 살짝 쉬고 이어 가요." },
        { repeat: "In my free time, I enjoy drawing and listening to music.", ko: "쉬는 시간에는 그림 그리기와 음악 듣기를 즐겨요.", tip: "enjoy 뒤에는 -ing — drawing, listening." },
        { repeat: "Thank you for listening.", ko: "들어 주셔서 고마워요.", tip: "발표 끝인사 — 천천히, 웃으면서." },
        { answer: "Please introduce yourself. Tell me your name and where you live.", ko: "자기소개를 해 주세요. 이름과 사는 곳을 말해요.", accept: ["*my name is *", "*i'm *", "*i am *", "*i live in *", "hello*", "hi*"], model: "Hello, everyone. My name is Mirae, and I live in Seoul.", hint: "Hello, everyone. My name is … and I live in …" },
        { answer: "What do you enjoy doing in your free time?", ko: "쉬는 시간에 무엇을 즐겨 해요?", accept: ["*i enjoy *", "*i like *", "*i love *", "*in my free time *", "*i usually *", "*i often *", "*i play *", "*i read *", "*i watch *"], model: "In my free time, I enjoy playing soccer with my friends.", hint: "In my free time, I enjoy + -ing …" },
        { answer: "What is one goal you have for next year?", ko: "내년 목표 하나를 말해 주세요.", accept: ["*i want to *", "*i will *", "*i'll *", "*my goal is *", "*i'm going to *", "*i am going to *", "*i hope to *", "*i'd like to *", "*i would like to *"], model: "Next year, I want to read twenty English books.", hint: "Next year, I want to … / My goal is to …" },
        { say: "Bravo! That was a great speech. You finished all levels. I'm so proud of you!", ko: "브라보! 멋진 발표였어요. 모든 단계를 마쳤어요. 정말 자랑스러워요!", act: "praise" }
      ]
    }
  ],
  praise: ["Great job!", "Excellent!", "Wonderful!", "Nice!", "Perfect!", "You got it!"],
  notHeard: ["Sorry, I didn't catch that. Could you say it again?", "Hmm, I couldn't hear you. One more time, please!"],
  // v21: 생각하느라 말을 아직 시작 안 했을 때 — '못 들었다'고 하지 않고 기다려 줌
  wait: ["Take your time. I'm listening.", "No rush. Think about it and tell me when you're ready."],
  retry: ["Almost! Let's try once more.", "Good try! One more time.", "Close! Listen and try again."]
};
// 튜터 그림·영상 경로 채우기 — "face" = 얼굴 그림만, 영상이 생기면 { idle, talk, nod, praise } 를 더함
window.ENGLISH.tutors.forEach(t => {
  const base = `media/tutors/${t.id}/`;
  const f = t.files === "face" ? { face: base + "face.jpg?v=15" } : (t.files || {});
  if (t.video) { ["idle", "talk", "nod", "praise"].forEach(k => { f[k] = base + k + ".mp4"; }); f.poster = base + "poster.jpg"; }
  t.files = f;
});
// 수업에 난이도 정보 붙이기 (level = 화면에 보이는 'BASIC 1' 같은 이름)
window.ENGLISH.lessons.forEach(l => {
  const T = window.ENGLISH.tiers.find(x => x.id === l.tier) || window.ENGLISH.tiers[0];
  l.T = T; l.level = `${T.en} ${l.no}`;
});
