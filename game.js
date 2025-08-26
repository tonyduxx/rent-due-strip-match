// Rent Due: Strip for the Rent - Character Match Game (DOM version)
(() => {
// ===== CONFIG =====
const cfg = {
  rows: 6, cols: 5, // 6x5 grid = 30 cards (15 pairs)
  cardPairs: 15,
  cardBack: 'card_logo.png',
  cardFronts: [
    'character_21_OPT_2.png', 'character_43.png', 'character_44.png', 'character_46.png', 'character_40_mom.png',
    'character_22_nurse.png', 'character_28_receptionist.png', 'character_32.png', 'character_33.png', 'character_26.png',
    'character_20_poop_scoop_boss.png', 'character_23_rearview_mirror.png', 'character_28.png', 'character_35_old_lady_standing.png', 'character_53_2.png'
  ],
  matchScore: 100,
  rentGoal: 1500,
  maxStrips: 4,
  sfx: {
    match: 'MONEY_SOUND_EFFECT.mp3',
    miss: 'Uh_Oh_Sound_Effect.mp3',
    flip: 'Flip_Card_SOUND_Effect.mp3',
    strip: 'Uh_Oh_Sound_Effect.mp3',
    celebrate: 'https://cdn.pixabay.com/audio/2022/10/16/audio_12b6b1b6e6.mp3', // win
    start: 'https://cdn.pixabay.com/audio/2022/10/16/audio_12b6b1b6e7.mp3' // start
  },
  roommates: {
    trey: [
      'trey_fully_dressed.png',
      'trey_shirt_off.png',
      'trey_shoes_off.png',
      'trey_pants_off.png',
      'trey_naked.png'
    ],
    danny: [
      'danny_fully_dressed.png',
      'danny_shirt_off.png',
      'danny_shoes_off.png',
      'danny_pants_off.png',
      'danny_naked.png'
    ],
    black: [
      'black_fully_dressed.png',
      'black_shirt_off.png',
      'black_shoes_off.png',
      'black_pants_off.png',
      'black_naked.png'
    ]
  }
};

// ===== DOM =====
const dCardGrid = document.getElementById('cardGrid');
const dRoommateImg = document.getElementById('roommateImg');
const dScore = document.getElementById('score');
const dStrips = document.getElementById('strips');
const dGoalNow = document.getElementById('goalNow');
const dGoalMax = document.getElementById('goalMax');
const dGoalFill = document.getElementById('goalFill');
const dChar = document.getElementById('charName');
const btnStart = document.getElementById('btnStart');
const btnReset = document.getElementById('btnReset');
const btnSound = document.getElementById('btnSound');
const btnPick = document.getElementById('btnPick');
const picker = document.getElementById('picker');
const btnClosePick = document.getElementById('btnClosePick');
const dGameMessage = document.getElementById('gameMessage');
dGoalMax.textContent = cfg.rentGoal;

// ===== STATE =====
const state = {
  running: false,
  score: 0,
  goal: 0,
  strips: 0,
  selected: [],
  lock: false,
  character: localStorage.getItem('strip4rent_char') || null,
  sound: true,
  deck: [],
  matched: 0
};

// ===== GAME LOGIC =====
function setGameMessage(msg, opts={}) {
  dGameMessage.textContent = msg;
  dGameMessage.style.opacity = '1';
  if (opts.fade) {
    setTimeout(() => { dGameMessage.style.opacity = '0'; }, opts.fade);
  }
}

function resetGame() {
  state.running = false;
  state.score = 0;
  state.goal = 0;
  state.strips = 0;
  state.selected = [];
  state.lock = false;
  state.deck = buildDeck();
  state.matched = 0;
  renderCards();
  updateRoommateImg();
  updateHUD();
  if (!state.character) openPicker();
  setGameMessage('Click ▶ Start to begin the game!');
}

function buildDeck() {
  // 15 pairs, 30 cards
  const faces = [...cfg.cardFronts];
  const deck = faces.concat(faces).map((img, i) => ({
    id: i,
    img,
    pair: img,
    flipped: false,
    matched: false
  }));
  // shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function renderCards() {
  dCardGrid.innerHTML = '';
  state.deck.forEach((card, idx) => {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card' + (card.flipped ? ' flipped' : '');
    cardDiv.dataset.idx = idx;
    cardDiv.innerHTML = `
      <div class="card-inner">
        <div class="card-front"><img src="${card.img}" alt="Character" /></div>
        <div class="card-back"><img src="${cfg.cardBack}" alt="Back" /></div>
      </div>
    `;
    if (card.matched) cardDiv.style.visibility = 'hidden';
    cardDiv.addEventListener('click', () => onCardClick(idx));
    dCardGrid.appendChild(cardDiv);
  });
}

function onCardClick(idx) {
  if (state.lock || state.deck[idx].flipped || state.deck[idx].matched || !state.running) return;
  flipCard(idx, true);
  playSFX('flip');
  state.selected.push(idx);
  if (state.selected.length === 2) {
    state.lock = true;
    setTimeout(() => {
      checkMatch();
    }, 700);
  }
}

function flipCard(idx, face) {
  state.deck[idx].flipped = face;
  renderCards();
}

function checkMatch() {
  const [i1, i2] = state.selected;
  const c1 = state.deck[i1];
  const c2 = state.deck[i2];
  if (c1.pair === c2.pair) {
    c1.matched = c2.matched = true;
    state.score += cfg.matchScore;
    state.goal += cfg.matchScore;
    state.matched += 1;
    playSFX('match');
    showScoreFloat(i1);
    if (state.matched === cfg.cardPairs) {
      playSFX('celebrate');
      setTimeout(() => alert('You win! Rent paid!'), 400);
      state.running = false;
    }
  } else {
    playSFX('miss');
    state.strips += 1;
    updateRoommateImg();
    playSFX('strip');
    if (state.strips >= cfg.maxStrips) {
      setTimeout(() => alert('Game Over! Roommate is naked!'), 400);
      state.running = false;
    }
    setTimeout(() => {
      flipCard(i1, false);
      flipCard(i2, false);
    }, 600);
  }
  state.selected = [];
  updateHUD();
  state.lock = false;
}

function showScoreFloat(idx) {
  const cardEls = dCardGrid.querySelectorAll('.card');
  const el = cardEls[idx];
  if (!el) return;
  const float = document.createElement('div');
  float.className = 'score-float';
  float.textContent = '+$100';
  el.appendChild(float);
  setTimeout(() => float.remove(), 1000);
}

function updateRoommateImg() {
  if (!state.character) {
    dRoommateImg.style.display = 'none';
    return;
  }
  dRoommateImg.style.display = 'block';
  const stripIdx = Math.min(state.strips, cfg.maxStrips);
  dRoommateImg.src = cfg.roommates[state.character][stripIdx];
}

function updateHUD() {
  dScore.textContent = state.score;
  dStrips.textContent = state.strips;
  dGoalNow.textContent = state.goal;
  dGoalFill.style.width = Math.min(100, (state.goal / cfg.rentGoal) * 100) + '%';
  dChar.textContent = state.character ? state.character.charAt(0).toUpperCase() + state.character.slice(1) : '—';
}

function playSFX(type) {
  if (!state.sound) return;
  const url = cfg.sfx[type];
  if (!url) return;
  const audio = new Audio(url);
  audio.volume = 0.5;
  audio.play();
}

// ===== CONTROLS =====
btnStart.addEventListener('click', () => {
  state.running = true;
  renderCards();
  setGameMessage('Game Starting!', {fade: 1200});
  playSFX('start');
});
btnReset.addEventListener('click', resetGame);
btnSound.addEventListener('click', () => {
  state.sound = !state.sound;
  btnSound.textContent = state.sound ? '🔊 Sound: On' : '🔇 Sound: Off';
});
btnPick.addEventListener('click', openPicker);
btnClosePick.addEventListener('click', closePicker);

function openPicker() {
  picker.classList.add('open');
}
function closePicker() {
  picker.classList.remove('open');
}
[...picker.querySelectorAll('.pick')].forEach(el => {
  el.addEventListener('click', () => {
    const key = el.dataset.char;
    state.character = key;
    localStorage.setItem('strip4rent_char', key);
    dChar.textContent = key.charAt(0).toUpperCase() + key.slice(1);
    closePicker();
    updateRoommateImg();
    renderCards();
  });
});

// ===== INIT =====
resetGame();

})();
// END DOM VERSION

