// ===== EDIT YOUR WORDS HERE =====
const CONFIG = {
  totalPhotos: 21,
  subtitle: "You came into my life and made every ordinary day a little more magical. Today is all about you.",
  letter: [
    "My dearest little sister, I still see the little girl who followed me around, and I'm so proud of who you are becoming.",
    "Thank you for the laughter, the silly fights, the secrets and the hugs that fixed everything.",
    "I wish you a life full of happiness, good health, brave dreams and people who treat you with kindness.",
    "However big you grow, you will always be my little princess, and I will always be on your side."
  ],
  signature: "With all my love, always ❤️",
  gift: "Your gift: a lifetime supply of hugs, one protector on call, and my love with no expiry date. 💝",
  extras: ["One treat of your choice, my treat. 🍦", "One whole day where you choose everything. 👑", "And the best one: I am so lucky you are my sister. ❤️"],
  captions: ["My favourite smile", "Pure sunshine", "Little troublemaker", "Always my princess", "Best day", "So loved"]
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const make = (tag, cls) => Object.assign(document.createElement(tag), { className: cls || "" });

$$("[data-text]").forEach(el => {
  const value = CONFIG[el.dataset.text];
  if (Array.isArray(value)) value.forEach(t => el.appendChild(make("p")).textContent = t);
  else el.textContent = value;
});

// Loads photos/N with whichever extension exists
function photo(n) {
  const img = make("img");
  const types = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];
  let i = 0;
  img.alt = "Memory " + n;
  img.decoding = "async";
  img.onerror = () => {
    if (++i < types.length) return img.src = `photos/${n}.${types[i]}`;
    const box = make("div", "missing");
    box.textContent = `Add photos/${n}.jpg`;
    img.replaceWith(box);
  };
  img.src = `photos/${n}.${types[0]}`;
  return img;
}

$(".hero-photo").append(photo(1));

CONFIG.captions.forEach((text, i) => {
  const fig = make("figure", "polaroid reveal");
  const cap = make("figcaption");
  cap.textContent = text;
  fig.append(photo(i + 2), cap);
  $("#scrapbook").append(fig);
});

for (let n = 1; n <= CONFIG.totalPhotos; n++) {
  const tile = make("button", "tile");
  tile.setAttribute("aria-label", "Open photo " + n);
  tile.append(photo(n));
  tile.onclick = () => show(tile);
  $("#gallery").append(tile);
}

const watcher = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); watcher.unobserve(e.target); }
}), { threshold: 0.05 });
$$(".reveal, .tile").forEach(el => watcher.observe(el));

// Lightbox
const box = $("#lightbox");
let current;
const loaded = () => $$(".tile").filter(t => t.querySelector("img"));
function show(tile) {
  if (!tile || !tile.querySelector("img")) return;
  current = tile;
  const big = box.querySelector("img").cloneNode();
  big.src = tile.querySelector("img").src;
  box.querySelector("img").replaceWith(big);
  if (!box.open) box.showModal();
}
function step(d) {
  const list = loaded();
  show(list[(list.indexOf(current) + d + list.length) % list.length]);
}
$(".prev").onclick = () => step(-1);
$(".next").onclick = () => step(1);
$(".close").onclick = () => box.close();
box.onclick = e => { if (e.target === box) box.close(); };
box.onkeydown = e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); };
let startX;
box.ontouchstart = e => startX = e.touches[0].clientX;
box.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
};

// Confetti and hearts
const canvas = $("#confetti"), ctx = canvas.getContext("2d");
let bits = [], running = false;
function party(hearts) {
  canvas.width = innerWidth; canvas.height = innerHeight;
  for (let i = 0; i < 140; i++) bits.push({
    x: Math.random() * canvas.width, y: -Math.random() * canvas.height * .6,
    vx: Math.random() * 2 - 1, vy: 2 + Math.random() * 3,
    s: 6 + Math.random() * 8, heart: hearts && i % 3 === 0,
    c: ["#e75a92", "#a98be6", "#ffc94d", "#ff9fc0", "#7fd1c1"][i % 5]
  });
  if (!running) { running = true; draw(); }
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bits = bits.filter(b => b.y < canvas.height + 20);
  for (const b of bits) {
    b.x += b.vx + Math.sin(b.y / 30); b.y += b.vy;
    ctx.fillStyle = b.c;
    if (b.heart) { ctx.font = b.s * 2 + "px serif"; ctx.fillText("♥", b.x, b.y); }
    else ctx.fillRect(b.x, b.y, b.s, b.s * Math.abs(Math.sin(b.y / 20)));
  }
  if (bits.length) requestAnimationFrame(draw); else running = false;
}

// Floating decorations
const icons = ["💗", "🎈", "✨", "🦋", "💜", "✨"];
for (let i = 0; i < (innerWidth < 700 ? 10 : 20); i++) {
  const el = make("i");
  el.textContent = icons[i % icons.length];
  el.style.cssText = `left:${Math.random() * 95}%;font-size:${14 + Math.random() * 22}px;animation-duration:${12 + Math.random() * 14}s;animation-delay:-${Math.random() * 20}s`;
  $("#sky").append(el);
}

// Music: uses music.mp3 if you add one, otherwise a soft music-box tune
const musicBtn = $("#music");
const song = new Audio("music.mp3");
song.loop = true;
let audio, timer, playing = false;
const tune = [[392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],[392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],[392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,2],[698,.75],[698,.25],[659,1],[523,1],[587,1],[523,3]];
function musicBox() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  let i = 0;
  (function next() {
    if (!playing) return;
    const [freq, beats] = tune[i];
    const osc = audio.createOscillator(), vol = audio.createGain(), t = audio.currentTime;
    osc.frequency.value = freq;
    vol.gain.setValueAtTime(.15, t);
    vol.gain.exponentialRampToValueAtTime(.001, t + beats * .55);
    osc.connect(vol).connect(audio.destination);
    osc.start(); osc.stop(t + beats * .55);
    i = (i + 1) % tune.length;
    timer = setTimeout(next, beats * 500 + (i ? 0 : 1500));
  })();
}
function setMusic(on) {
  if (on === playing) return;
  playing = on;
  musicBtn.textContent = on ? "⏸ Pause music" : "▶ Play music";
  musicBtn.setAttribute("aria-pressed", on);
  clearTimeout(timer);
  if (!on) return song.pause();
  song.play().catch(e => { if (e.name !== "AbortError") musicBox(); });
}
musicBtn.onclick = () => setMusic(!playing);

// Buttons
$("[data-go]").onclick = () => { $("#surprise").scrollIntoView(); setMusic(true); party(); };
$$(".candle").forEach(c => c.onclick = () => {
  c.classList.add("out");
  if (!$(".candle:not(.out)")) { $("#wish").textContent = "Your wish is on its way! ✨"; party(true); }
});
$("#celebrate").onclick = () => party(true);
$("#relight").onclick = () => {
  $$(".candle").forEach(c => c.classList.remove("out"));
  $("#wish").textContent = "Tap each flame to blow it out.";
};
$("#box").onclick = () => { $("#box").classList.add("open"); $("#gift-note").hidden = false; party(true); };
let extra = 0;
$("#more").onclick = () => { $("#extra").textContent = CONFIG.extras[extra++ % CONFIG.extras.length]; party(true); };
party();
