// ====== SOZLAMALAR: faqat shu yerni to'ldiring ======
const CONFIG = {
  herName: "Mohira",          // uning ismi
  telegram: "Urolov20_05",    // Telegram username, @ belgisiz
  telegramText: "Assalomu alaykum, maktubingizni oldim",  // Telegram chatida tayyor turadigan yozuv (bo'sh qolsa, chat bo'sh ochiladi)
  instagram: "",              // Instagram username, @ belgisiz (bo'sh qolsa, ko'rsatilmaydi)
  tgToken: "9102055949:AAGdJkTbmex9D6i3Uuydd6Vhoq3aInatJc8",  // Javoblar sizga kelishi uchun bot tokeni
  tgChat: "8799728118"  // Sizning chat ID raqamingiz
};
// =====================================================

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dpr = Math.min(window.devicePixelRatio || 1, 2);

/* ---------- Javoblarni egasiga yuborish (Telegram bot) ---------- */
const NAME = CONFIG.herName || "Mehmon";
const canSend = () => !!(CONFIG.tgToken && CONFIG.tgChat);
const plain = (h) => String(h).replace(/&#\d+;/g, "").replace(/&[a-z]+;/g, "").trim();
const answersLog = [];
let started = false, finished = false, lastLeftAt = -1;

function tg(text) {
  if (!canSend()) return;
  try {
    fetch(`https://api.telegram.org/bot${CONFIG.tgToken}/sendMessage`, {
      method: "POST", keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CONFIG.tgChat, text: String(text).slice(0, 4000) })
    }).catch(() => {});
  } catch (e) {}
}
function notifyLeft() {
  if (!started || finished || lastLeftAt === answersLog.length) return;
  lastLeftAt = answersLog.length;
  tg(`${NAME} sahifadan chiqdi. Javob bergan savollari: ${answersLog.length}`);
}
addEventListener("pagehide", notifyLeft);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") notifyLeft(); });
if (canSend()) $$("[data-notice]").forEach((el) => (el.hidden = false));

/* ---------- Ism va kontaktlar ---------- */
if (CONFIG.herName) $$(".her").forEach((el) => (el.textContent = ", " + CONFIG.herName));

(function renderContacts() {
  const html = [];
  if (CONFIG.telegram) {
    const q = CONFIG.telegramText ? "?text=" + encodeURIComponent(CONFIG.telegramText) : "";
    html.push(`<a href="https://t.me/${encodeURIComponent(CONFIG.telegram)}${q}" target="_blank" rel="noopener">Telegram orqali yozish</a>`);
  }
  if (CONFIG.telegram) html.push(`<button type="button" class="copy" data-copy="@${CONFIG.telegram}">Username nusxalash: @${CONFIG.telegram}</button>`);
  if (CONFIG.instagram) html.push(`<a class="insta" href="https://instagram.com/${encodeURIComponent(CONFIG.instagram)}" target="_blank" rel="noopener">Instagram profilim</a>`);
  if (!html.length) html.push(`<p class="small">Menga ishxonada aytsangiz ham bo&#8216;ladi &#128578;</p>`);
  $$("[data-contacts]").forEach((el) => {
    el.innerHTML = html.join("");
    el.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Nusxalandi \u2713"; }
      catch (e) { b.textContent = b.dataset.copy; }
    }));
  });
})();

/* ---------- Bosqichlar ---------- */
function go(id) {
  $$(".stage").forEach((s) => s.classList.remove("active"));
  $("#" + id).classList.add("active");
  if (id === "s2") startLoading();
  if (id === "s3") startQuiz();
}
$$("[data-next]").forEach((b) => b.addEventListener("click", () => go(b.dataset.next)));

/* ---------- Boshlanish: eshik, video, sahifa ---------- */
const vid = $("#intro"), skipBtn = $("#skip");
let revealed = false;
function reveal() {
  if (revealed) return;
  revealed = true;
  skipBtn.hidden = true;
  try { vid.pause(); } catch (e) {}
  $("#bg").classList.add("soft");
  vid.classList.remove("show");
  $("#petals").classList.remove("off");
  const w = innerWidth / 2, h = innerHeight * 0.5;
  if (!reduceMotion) {
    document.body.classList.remove("shake");
    void document.body.offsetWidth;
    document.body.classList.add("shake");
    burst(w, h, 90, 30);
  }
  setTimeout(() => {
    $("#page").hidden = false;
    scrollTo(0, 0);
  }, reduceMotion ? 0 : 450);
}
$("#start").addEventListener("click", () => {
  const gate = $("#gate");
  gate.classList.add("fade");
  setTimeout(() => (gate.hidden = true), 600);
  if (reduceMotion) { reveal(); return; }
  $("#petals").classList.add("off");
  vid.classList.add("show");
  skipBtn.hidden = false;
  vid.currentTime = 0;
  const p = vid.play();
  if (p && p.catch) p.catch(reveal);
  vid.addEventListener("ended", reveal, { once: true });
  vid.addEventListener("error", reveal, { once: true });
  setTimeout(reveal, 9000);
});
skipBtn.addEventListener("click", reveal);

/* ---------- Jasorat yuklanmoqda ---------- */
let loadTimer = null;
function startLoading() {
  clearInterval(loadTimer);
  const bar = $("#bar"), pct = $("#pct"), msg = $("#load-msg"), next = $("#load-next");
  next.hidden = true;
  msg.innerHTML = "";
  let v = 0, stalled = false;
  const set = (n) => { v = n; bar.style.width = n + "%"; pct.textContent = Math.round(n) + "%"; };
  set(0);
  loadTimer = setInterval(() => {
    if (stalled) return;
    set(Math.min(87, v + 1 + Math.random() * 2));
    const steps = [[10, "Salom aytish mashq qilinyapti..."], [28, "Biroz ikkilanish topildi..."], [48, "Ovoz ravonlashtirilyapti..."], [68, "Yuragim tez ura boshladi..."], [80, "Oxirgi tayyorgarlik..."]];
    for (const [at, text] of steps) if (v >= at) msg.innerHTML = text;
    if (v >= 87) {
      stalled = true;
      msg.innerHTML = "Qolgan 13% kelmayapti &#128517;";
      setTimeout(() => {
        set(100);
        msg.innerHTML = "Mayli, baribir aytaman!";
        next.hidden = false;
        clearInterval(loadTimer);
      }, 1800);
    }
  }, 90);
}

/* ---------- Sahifa ochilganda egasiga xabar ---------- */
$("#start").addEventListener("click", () => {
  if (started) return;
  started = true;
  tg(`${NAME} sahifani ochdi`);
});

/* ---------- Savollar ---------- */
const QUIZ = [
  { type: "choice", q: "Birinchi marta sizga aytgan gapim esingizdami?",
    a: ["Ha, esimda", "Ozgina esimda", "Eslay olmayapman", "Esimda, lekin jiddiy qabul qilmaganman"],
    r: ["Demak, o'sha gap esingizda qolgan ekan", "Unda hozir to'liqroq tushuntiraman", "Hech narsa emas, bu safar yaxshiroq aytaman", "Haqlisiz, o'sha paytda sovuqqina aytib yuborgandim"] },
  { type: "choice", q: "Meni qanchalik taniysiz deb o'ylaysiz?",
    a: ["Juda yaxshi taniyman", "Ozgina bilaman", "Faqat tashqi tomonini", "Deyarli tanimayman"],
    r: ["Unda siz uchun men ochiq kitobman", "Qolganini asta-sekin bilib olarsiz", "Bu haqiqat, ichimdagini kam aytaman", "Shuning uchun ham bu sahifa kerak edi"] },
  { type: "text", q: "Kelajakda orzu va maqsadlaringiz qanday?",
    ph: "Bemalol yozing, shoshilmang...",
    r: "Rahmat, bularni diqqat bilan o'qiyman" },
  { type: "choice", q: "Sizga qanday odam yoqadi?",
    a: ["Sokin va oqil", "Quvnoq va hazilkash", "Mehnatsevar va maqsadli", "Mehribon va e'tiborli"],
    r: ["Sokinlik qadrli narsa", "Hazil hayotni yengillashtiradi", "Maqsadli odamni men ham hurmat qilaman", "Mehr va e'tibor hamma narsadan muhim"] },
  { type: "choice", q: "Oila siz uchun qanchalik muhim?",
    a: ["Hammasidan muhim", "Juda muhim", "Muhim, lekin yagona emas", "Hali o'ylab ko'rmaganman"],
    r: ["Men ham shunday o'ylayman", "Bu menga yoqdi", "Muvozanat yaxshi narsa", "Hech qisi yo'q, hamma uchun bir vaqt keladi"] },
  { type: "choice", q: "Eng yaxshi dam olish usuli qaysi?",
    a: ["Sayohat qilish", "Kitob yoki film", "Oila davrasida o'tirish", "Yaxshilab uxlash"],
    r: ["Yangi joylar odamni ochadi", "Tinch dam olish ham katta boylik", "Oila davrasi eng sokin joy", "Men ham uxlashni qadrlayman"] },
  { type: "choice", q: "Qiyin paytda kimga suyanasiz?",
    a: ["Oilamga", "O'zimga", "Do'stlarimga", "Allohga tavakkal qilaman"],
    r: ["Oila eng ishonchli tayanch", "Mustaqil bo'lish yaxshi fazilat", "Yaxshi do'st katta boylik", "To'g'ri yo'l, men ham shunday o'ylayman"] },
  { type: "choice", q: "Odam bilan gaplashganda ochiqlik sizga yoqadimi?",
    a: ["Ha, ochiqlik yaxshi", "Vaqti kelganda", "Ochiqlikdan ozgina qo'rqaman", "Qaysi gap ekaniga bog'liq"],
    r: ["Men ham ochiq gapni afzal ko'raman", "Vaqti kelganda bo'ladi", "Tushunaman, bu sahifa ham ozgina qo'rqib tayyorlandi", "To'g'ri, har gapning o'z vaqti bor"] },
  { type: "text", q: "Men haqimda nima deb o'ylaysiz? Halol fikringizni yozing.",
    ph: "Yaxshisini ham, yomonini ham yozishingiz mumkin...",
    r: "Rahmat, halolligingiz uchun" },
  { type: "choice", q: "Kelajakda qayerda yashash siz uchun muhimmi?",
    a: ["Tug'ilgan joyimda", "Katta shaharda", "Chet elda ham mayli", "Oilam yonida bo'lsam bo'ldi"],
    r: ["O'z yurtning o'z hidi bor", "Katta shahar imkoniyat beradi", "Dunyo katta, yaxshi", "Oila yonida bo'lish eng muhimi"] },
  { type: "choice", q: "Sahifa shu yergacha sizga qanday tuyuldi?",
    a: ["Qiziq", "Kutilmagan", "Jiddiy", "Biroz hayron bo'ldim"],
    r: ["Xursand bo'ldim", "Kutilmagan bo'lishini ham xohlagandim", "Jiddiy gapni jiddiy aytish kerak", "Hayron bo'lish tabiiy, tushunaman"] }
];
let qi = 0;
function startQuiz() { qi = 0; showQuestion(); }

function record(item, answer) {
  const n = qi + 1;
  answersLog.push(`${n}. ${plain(item.q)}\n   -> ${answer}`);
  tg(`${NAME} · ${n}/${QUIZ.length}\n${plain(item.q)}\n-> ${answer}`);
}
function nextQuestion() {
  setTimeout(() => {
    qi++;
    if (qi < QUIZ.length) showQuestion();
    else go("s4");
  }, 1500);
}
function showQuestion() {
  const item = QUIZ[qi];
  $("#progress").innerHTML = QUIZ.map((_, i) => `<i class="${i <= qi ? "on" : ""}"></i>`).join("");
  $("#q-title").innerHTML = item.q;
  $("#q-reaction").innerHTML = "";
  const box = $("#q-options");
  box.innerHTML = "";

  if (item.type === "text") {
    const ta = document.createElement("textarea");
    ta.className = "answer-text";
    ta.rows = 5;
    ta.maxLength = 600;
    ta.placeholder = item.ph || "";
    const send = document.createElement("button");
    send.type = "button";
    send.className = "glass-btn";
    send.textContent = "Yuborish";
    send.disabled = true;
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "linkbtn";
    skip.textContent = "Bu savolga keyinroq javob beraman";
    const lock = () => { ta.disabled = true; send.disabled = true; skip.disabled = true; };
    ta.addEventListener("input", () => { send.disabled = ta.value.trim().length < 2; });
    send.addEventListener("click", () => {
      lock();
      $("#q-reaction").innerHTML = item.r;
      record(item, ta.value.trim());
      nextQuestion();
    });
    skip.addEventListener("click", () => {
      lock();
      $("#q-reaction").innerHTML = "Mayli, shoshilmang";
      record(item, "(o'tkazib yubordi)");
      nextQuestion();
    });
    box.append(ta, send, skip);
    return;
  }

  item.a.forEach((text, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glass-btn";
    b.innerHTML = text;
    b.addEventListener("click", () => {
      $$("#q-options .glass-btn").forEach((x) => (x.disabled = true));
      b.classList.add("picked");
      $("#q-reaction").innerHTML = item.r[idx];
      record(item, plain(text));
      nextQuestion();
    });
    box.appendChild(b);
  });
}

/* ---------- Asosiy savol: bir necha marta qochadigan "Yo'q" ---------- */
const yes = $("#yes"), no = $("#no"), hint = $("#no-hint");
const MAX_DODGE = 5; // shundan keyin "Yo'q" qochmay qoladi va haqiqiy javob bo'lib bosiladi
const THINK = [
  "Yaxshilab o'ylab ko'ring",
  "Tugma ham ketvoldi",
  "Ushlab ko'ring-chi, ushlay olmaysiz",
  "Bu tugma sizdan uyalyapti shekilli",
  "Hazil, hazil. Hali bir-ikki marta qochadi",
  "Pastda \"o'ylash uchun vaqt kerak\" tugmasi ham bor",
  "Sizga hech kim bosim qilmayapti"
];
let thinkAt = 0;
let dodges = 0, spacer = null;
const MAIN_RESPONSES = {
  yes: "HA bosildi",
  time: "\"Menga o'ylash uchun vaqt kerak\" bosildi",
  no: "YO'Q bosildi"
};

function settle() {
  no.dataset.settled = "1";
  no.style.position = "";
  no.style.left = "";
  no.style.top = "";
  if (spacer) { spacer.remove(); spacer = null; }
  yes.style.transform = "";
  no.innerHTML = "Yo'q";
  hint.innerHTML = "Mayli, o'ynadik. Xohishingiz qanday bo'lsa, shuni bosing, hurmat qilaman";
}

function dodge(e) {
  if (no.dataset.settled) return;
  e.preventDefault();
  if (dodges >= MAX_DODGE) { settle(); return; }
  dodges++;
  hint.innerHTML = THINK[Math.min(thinkAt++, THINK.length - 1)];
  no.style.position = "fixed";
  const pad = 14, w = no.offsetWidth, h = no.offsetHeight;
  if (!no.dataset.moved) {
    // Tugma oqimdan chiqqanda boshqa elementlar siljib ketmasin
    spacer = document.createElement("span");
    spacer.style.cssText = `display:inline-block;width:${w}px;height:${h}px`;
    no.parentNode.insertBefore(spacer, no);
    no.dataset.moved = "1";
  }
  const sc = Math.min(1 + dodges * 0.07, 1.4);
  yes.style.transform = `scale(${sc})`;
  // "Ha" tugmasi (kattalashganini hisobga olib), kichik havola va musiqa tugmasi ustiga tushmasin
  const yr = yes.getBoundingClientRect();
  const cx = yr.left + yr.width / 2, cy = yr.top + yr.height / 2;
  const yw = (yes.offsetWidth * sc) / 2, yh = (yes.offsetHeight * sc) / 2;
  const avoid = [
    { left: cx - yw, right: cx + yw, top: cy - yh, bottom: cy + yh },
    $("#polite").getBoundingClientRect(),
    $("#music").getBoundingClientRect()
  ];
  const clash = (x, y) => avoid.some((r) => x < r.right + 24 && x + w > r.left - 24 && y < r.bottom + 24 && y + h > r.top - 24);
  let x = pad, y = pad;
  for (let i = 0; i < 60; i++) {
    x = pad + Math.random() * Math.max(10, innerWidth - w - pad * 2);
    y = pad + Math.random() * Math.max(10, innerHeight - h - pad * 2);
    if (!clash(x, y)) break;
  }
  // backdrop-filter kartochkani "fixed" uchun koordinata boshiga aylantiradi
  const cr = $("#card").getBoundingClientRect();
  no.style.left = x - cr.left + "px";
  no.style.top = y - cr.top + "px";
  // Xavfsizlik: joylashgach "Ha" ustiga tushib qolgan bo'lsa, yana bir marta qochadi
  clearTimeout(dodge.t);
  dodge.t = setTimeout(() => {
    if (no.dataset.settled) return;
    const a = no.getBoundingClientRect(), c = yes.getBoundingClientRect();
    const hit = !(a.right + 8 <= c.left || c.right + 8 <= a.left || a.bottom + 8 <= c.top || c.bottom + 8 <= a.top);
    if (hit && !dodge.again && dodges < MAX_DODGE) { dodge.again = true; dodge(new Event("x")); dodge.again = false; }
  }, 320);
}
["pointerenter", "pointerdown", "click", "touchstart"].forEach((ev) => no.addEventListener(ev, dodge, { passive: false }));

const S8_TEXT = {
  time: "Albatta, shoshilmang. Qaror qilganingizda o'zingiz yozasiz yoki aytasiz. Men kutaman.",
  no: "Javobingiz uchun rahmat. Halol aytganingiz men uchun qadrli. Oramizdagi hurmat avvalgidek qoladi."
};
function finish(kind) {
  finished = true;
  const line = `${MAIN_RESPONSES[kind]} (Yo'q ${dodges} marta qochdi)`;
  answersLog.push(`Asosiy savol (Ko'nglingiz menga moyilmi?): ${line}`);
  tg(`${NAME}: YAKUNIY JAVOB\n${line}\n\nBarcha javoblari:\n${answersLog.join("\n")}`);
  if (kind === "yes") {
    go("s6");
    burst(innerWidth / 2, innerHeight * 0.55, 160, 40);
  } else {
    $("#s8-text").innerHTML = S8_TEXT[kind];
    go("s8");
  }
}
yes.addEventListener("click", () => finish("yes"));
no.addEventListener("click", (e) => {
  // Qochayotgan paytdagi bosish javob hisoblanmaydi; faqat qochmay qolgach
  if (e.defaultPrevented || !no.dataset.settled) return;
  finish("no");
});
$("#polite").addEventListener("click", () => finish("time"));

/* ---------- Tushayotgan gul barglari ---------- */
const pc = $("#petals"), pctx = pc.getContext("2d");
let petals = [];
const PETAL_COLORS = ["#f7b6c4", "#ffd3dc", "#f9c2a5", "#ffe0cf", "#f2a0b4"];
function sizeCanvas(c, ctx) {
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function newPetal(any) {
  return { x: Math.random() * innerWidth, y: any ? Math.random() * innerHeight : -20, s: Math.random() * 6 + 5, v: Math.random() * 0.6 + 0.4, p: Math.random() * 6, c: PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0] };
}
function initPetals() {
  sizeCanvas(pc, pctx);
  petals = Array.from({ length: Math.min(26, Math.round(innerWidth / 50)) }, () => newPetal(true));
}
function drawPetals(t) {
  pctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of petals) {
    p.y += p.v;
    p.x += Math.sin(t / 900 + p.p) * 0.7 + 0.2;
    if (p.y > innerHeight + 20) Object.assign(p, newPetal(false));
    pctx.save();
    pctx.translate(p.x, p.y);
    pctx.rotate(Math.sin(t / 700 + p.p) * 1.2);
    pctx.scale(1, Math.abs(Math.cos(t / 600 + p.p)) * 0.7 + 0.3);
    pctx.fillStyle = p.c;
    pctx.beginPath();
    pctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7);
    pctx.fill();
    pctx.restore();
  }
  if (!reduceMotion) requestAnimationFrame(drawPetals);
}
initPetals();
requestAnimationFrame(drawPetals);

/* ---------- Gul barglari va yuraklar portlashi ---------- */
const fc = $("#fx"), fctx = fc.getContext("2d");
sizeCanvas(fc, fctx);
addEventListener("resize", () => { initPetals(); sizeCanvas(fc, fctx); });
let parts = [], fxRunning = false;
const BURST_COLORS = ["#f7b6c4", "#ffd3dc", "#f9c2a5", "#fff0d2", "#e58a9e", "#f6c26b"];

function burst(x, y, n, hearts) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = Math.random() * 12 + 3;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, g: 0.2, size: 6 + Math.random() * 7, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: BURST_COLORS[i % BURST_COLORS.length], heart: false, life: 0 });
  }
  for (let i = 0; i < hearts; i++) {
    const a = Math.random() * Math.PI * 2, v = Math.random() * 9 + 3;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, g: 0.2, size: 16 + Math.random() * 12, rot: 0, vr: 0, heart: true, life: 0 });
  }
  if (!fxRunning) { fxRunning = true; requestAnimationFrame(fxLoop); }
}
function fxLoop() {
  fctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 260);
  for (const p of parts) {
    p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life++;
    fctx.save();
    fctx.translate(p.x, p.y);
    fctx.rotate(p.rot);
    fctx.globalAlpha = Math.max(0, 1 - p.life / 260);
    if (p.heart) {
      fctx.font = p.size + "px serif";
      fctx.textAlign = "center";
      fctx.fillText("\u{1F497}", 0, 0);
    } else {
      fctx.fillStyle = p.c;
      fctx.beginPath();
      fctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, 7);
      fctx.fill();
    }
    fctx.restore();
  }
  if (parts.length) requestAnimationFrame(fxLoop);
  else fxRunning = false;
}

/* ---------- Yengil musiqa (tugma bilan yoqiladi) ---------- */
const musicBtn = $("#music");
let ac = null, master = null, chordTimer = null, chordIndex = 0;
const CHORDS = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
function playChord() {
  const t = ac.currentTime;
  CHORDS[chordIndex % CHORDS.length].forEach((f) => {
    [f, f * 2].forEach((freq, k) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = k ? "sine" : "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(k ? 0.012 : 0.028, t + 1.3);
      g.gain.linearRampToValueAtTime(0, t + 4.4);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 4.5);
    });
  });
  chordIndex++;
}
musicBtn.addEventListener("click", () => {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.9;
    master.connect(ac.destination);
  }
  if (chordTimer) {
    clearInterval(chordTimer);
    chordTimer = null;
    musicBtn.classList.remove("on");
    musicBtn.setAttribute("aria-label", "Musiqani yoqish");
  } else {
    ac.resume();
    playChord();
    chordTimer = setInterval(playChord, 4000);
    musicBtn.classList.add("on");
    musicBtn.setAttribute("aria-label", "Musiqani o'chirish");
  }
});
