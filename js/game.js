import { RESUME, SECTIONS, SECTION_IDS } from "./data.js";

const COLS = 11;
const START_COL = 5;
const TILE_W = 74;
const TILE_D = 54;
const HOP_MS = 160;
const STORAGE_KEY = "crossy-resume-coins";

const palette = {
  grassA: "#62c24c",
  grassB: "#58b344",
  grassSide: "#3e8a30",
  grassFront: "#4ea338",
  road: "#4b4f5a",
  roadFront: "#353842",
  roadLine: "#f0d24a",
  water: "#4fb3e0",
  waterDeep: "#2f89b8",
};

const railTop = "#8a8f9a";
const railFront = "#5c616c";
const railTie = "#6b3f24";

const CAR_COLORS = [
  { top: "#ef476f", side: "#c9184a" },
  { top: "#ffd166", side: "#e09f3e" },
  { top: "#118ab2", side: "#073b4c" },
  { top: "#06d6a0", side: "#0b7a62" },
  { top: "#f78c6b", side: "#c85a3a" },
  { top: "#9b5de5", side: "#6a3d9a" },
];

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hud = document.getElementById("hud");
const dossier = document.getElementById("dossier");
const dossierList = document.getElementById("dossier-list");
const startScreen = document.getElementById("start-screen");
const panel = document.getElementById("panel");
const panelKicker = document.getElementById("panel-kicker");
const panelTitle = document.getElementById("panel-title");
const panelSummary = document.getElementById("panel-summary");
const panelBody = document.getElementById("panel-body");
const toastEl = document.getElementById("toast");
const scoreEl = document.getElementById("score");
const muteBtn = document.getElementById("mute-btn");
const dpad = document.getElementById("dpad");

const state = {
  playing: false,
  paused: false,
  muted: false,
  width: 0,
  height: 0,
  dpr: 1,
  camera: { col: START_COL, row: 1 },
  chicken: {
    col: START_COL,
    row: 1,
    z: 0,
    facing: 1,
    fromCol: START_COL,
    fromRow: 1,
    toCol: START_COL,
    toRow: 1,
    hopping: false,
    hopT: 0,
    squash: 1,
  },
  lastSafe: { col: START_COL, row: 1 },
  lanes: [],
  cars: [],
  logs: [],
  trains: [],
  coins: [],
  particles: [],
  floaters: [],
  unlocked: new Set(),
  maxRow: 1,
  shake: 0,
  toastTimer: 0,
  audio: null,
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOut(t) {
  return 1 - (1 - t) * (1 - t);
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function loadUnlocked() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const ids = raw ? JSON.parse(raw) : [];
    state.unlocked = new Set(ids.filter((id) => SECTION_IDS.includes(id)));
  } catch {
    state.unlocked = new Set();
  }
}

function saveUnlocked() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.unlocked]));
}

function buildWorld() {
  const lanes = [];
  const coins = [];
  const cars = [];
  const logs = [];
  const trains = [];

  const grass = (trees = [], coinId = null) => {
    const row = lanes.length;
    lanes.push({ type: "grass", trees: new Set(trees) });
    if (coinId) coins.push({ id: coinId, col: START_COL, row, collected: state.unlocked.has(coinId) });
  };

  const road = (dir, speed, count, gap = 3.4) => {
    const row = lanes.length;
    lanes.push({ type: "road", dir, speed });
    const start = rand(-2, gap);
    for (let i = 0; i < count; i += 1) {
      const paint = CAR_COLORS[(row + i) % CAR_COLORS.length];
      cars.push({
        row,
        col: start + i * gap,
        dir,
        speed,
        len: i % 4 === 0 ? 1.7 : 1.15,
        color: paint,
      });
    }
  };

  const water = (dir, speed, count, gap = 3.6) => {
    const row = lanes.length;
    lanes.push({ type: "water", dir, speed });
    const start = rand(-1.5, 1.5);
    for (let i = 0; i < count; i += 1) {
      logs.push({
        row,
        col: start + i * gap,
        dir,
        speed,
        len: 2.1 + (i % 2) * 0.6,
      });
    }
  };

  const rail = (dir, speed) => {
    const row = lanes.length;
    lanes.push({ type: "rail", dir, speed });
    trains.push({
      row,
      col: dir > 0 ? -8 : COLS + 8,
      dir,
      speed,
      len: 4.4,
      wait: 1.2 + (row % 3),
    });
  };

  grass(); // home row
  grass();
  grass([0, 1, 9, 10]);
  road(1, 1.35, 3);
  road(-1, 1.7, 3, 3.8);
  grass([0, 10], "about");
  grass([1, 9]);
  road(1, 1.9, 4, 3.1);
  water(-1, 1.1, 3);
  water(1, 1.25, 3, 3.3);
  grass([0, 1, 10], "education");
  road(-1, 2.1, 3, 3.6);
  road(1, 1.5, 3);
  rail(-1, 5.4);
  grass([0, 8, 9, 10]);
  water(1, 1.05, 3);
  water(-1, 1.4, 3, 3.2);
  grass([0, 10], "experience");
  grass([1, 2, 9]);
  road(1, 2.2, 4, 3);
  road(-1, 1.8, 3, 3.5);
  road(1, 1.4, 3);
  grass([0, 1, 9, 10]);
  water(-1, 1.2, 3);
  grass([0, 10], "projects");
  road(-1, 2.0, 4, 3.2);
  rail(1, 5.8);
  grass([0, 1, 2, 10]);
  water(1, 1.15, 3);
  water(-1, 1.35, 3);
  grass([0, 10], "skills");
  road(1, 1.6, 3);
  road(-1, 2.3, 4, 3);
  grass([1, 9]);
  water(1, 1.0, 3);
  grass([0, 1, 9, 10], "contact");
  grass([0, 10]);
  grass();
  grass([0, 1, 9, 10]);
  grass();

  state.lanes = lanes;
  state.cars = cars;
  state.logs = logs;
  state.trains = trains;
  state.coins = coins;
}

function project(col, row, z = 0) {
  const dx = col - state.camera.col;
  const dy = row - state.camera.row;
  return {
    x: state.width / 2 + dx * TILE_W + dy * 10,
    y: state.height * 0.7 - dy * TILE_D - z,
  };
}

function quad(points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawBox(col, row, z, w, d, h, top, front, side) {
  const a = project(col, row, z + h);
  const b = project(col + w, row, z + h);
  const c = project(col + w, row + d, z + h);
  const e = project(col, row + d, z + h);
  const f = project(col, row, z);
  const g = project(col + w, row, z);
  const i = project(col + w, row + d, z);
  quad([b, c, i, g], side);
  quad([a, b, g, f], front);
  quad([a, b, c, e], top);
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r},${g},${b})`;
}

function laneAt(row) {
  const index = Math.round(row);
  return state.lanes[index] || null;
}

function occupiedTree(col, row) {
  const lane = state.lanes[row];
  return lane?.type === "grass" && lane.trees.has(Math.round(col));
}

function canHopTo(col, row) {
  if (col < 0 || col > COLS - 1) return false;
  if (row < 0 || row > state.lanes.length - 1) return false;
  if (occupiedTree(col, row)) return false;
  return true;
}

function overlapping(aCol, aLen, bCol, bLen, pad = 0.18) {
  const a0 = aCol + pad;
  const a1 = aCol + aLen - pad;
  const b0 = bCol;
  const b1 = bCol + bLen;
  return a0 < b1 && a1 > b0;
}

function vehicleHit() {
  const { col, row } = state.chicken;
  const lane = laneAt(row);
  if (!lane) return false;
  if (lane.type === "road") {
    return state.cars.some(
      (car) => Math.round(car.row) === Math.round(row) && overlapping(col, 0.7, car.col, car.len, 0.12),
    );
  }
  if (lane.type === "rail") {
    return state.trains.some(
      (train) => Math.round(train.row) === Math.round(row) && overlapping(col, 0.7, train.col, train.len, 0.05),
    );
  }
  return false;
}

function logUnderChicken() {
  const { col, row } = state.chicken;
  const lane = laneAt(row);
  if (lane?.type !== "water") return null;
  return (
    state.logs.find(
      (log) => Math.round(log.row) === Math.round(row) && overlapping(col, 0.65, log.col, log.len, 0.02),
    ) || null
  );
}

function bump(reason) {
  const { chicken } = state;
  chicken.col = state.lastSafe.col;
  chicken.row = state.lastSafe.row;
  chicken.toCol = chicken.col;
  chicken.toRow = chicken.row;
  chicken.hopping = false;
  chicken.z = 0;
  chicken.squash = 0.7;
  state.shake = 10;
  spawnParticles(chicken.col, chicken.row, reason === "water" ? "#d6f3ff" : "#fff3c4", 10);
  showToast(reason === "water" ? "Splash — still floating" : "Honk — still standing");
  chirp(180, 0.08, "sawtooth");
}

function tryHop(dc, dr) {
  if (!state.playing || state.paused || state.chicken.hopping) return;
  const nextCol = Math.round(state.chicken.col) + dc;
  const nextRow = Math.round(state.chicken.row) + dr;
  if (!canHopTo(nextCol, nextRow)) {
    state.chicken.squash = 0.82;
    return;
  }
  const ch = state.chicken;
  ch.fromCol = ch.col;
  ch.fromRow = ch.row;
  ch.toCol = nextCol;
  ch.toRow = nextRow;
  ch.facing = dc !== 0 ? dc : ch.facing;
  ch.hopping = true;
  ch.hopT = 0;
  chirp(520, 0.07, "square");
}

function collectCoins() {
  const ch = state.chicken;
  for (const coin of state.coins) {
    if (coin.collected) continue;
    if (Math.round(ch.col) === coin.col && Math.round(ch.row) === coin.row) {
      coin.collected = true;
      state.unlocked.add(coin.id);
      saveUnlocked();
      renderDossier();
      spawnParticles(coin.col, coin.row, "#ffd166", 16);
      chirp(740, 0.12, "triangle");
      setTimeout(() => chirp(980, 0.12, "triangle"), 90);
      openSection(coin.id, true);
    }
  }
}

function spawnParticles(col, row, color, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      col: col + 0.5,
      row: row + 0.35,
      z: 18,
      vx: rand(-1.2, 1.2),
      vy: rand(-0.4, 0.4),
      vz: rand(1.2, 3.4),
      life: 1,
      color,
    });
  }
}

function showToast(text) {
  toastEl.hidden = false;
  toastEl.textContent = text;
  state.toastTimer = 1.6;
}

function ensureAudio() {
  if (state.audio) return state.audio;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  state.audio = new AudioCtx();
  return state.audio;
}

function chirp(freq, dur, type) {
  if (state.muted) return;
  const audio = ensureAudio();
  if (!audio) return;
  if (audio.state === "suspended") audio.resume();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = 0.045;
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + dur);
}

function updateMovers(dt, list, wrapPad) {
  for (const item of list) {
    if (item.wait > 0) {
      item.wait -= dt;
      continue;
    }
    item.col += item.dir * item.speed * dt;
    if (item.dir > 0 && item.col > COLS + wrapPad) {
      item.col = -item.len - 1;
      if (item.len > 3) item.wait = rand(1.4, 3.2);
    }
    if (item.dir < 0 && item.col < -wrapPad) {
      item.col = COLS + 1;
      if (item.len > 3) item.wait = rand(1.4, 3.2);
    }
  }
}

function update(dt) {
  const ch = state.chicken;
  updateMovers(dt, state.cars, 2);
  updateMovers(dt, state.logs, 3);
  updateMovers(dt, state.trains, 6);

  if (ch.hopping) {
    ch.hopT += dt * (1000 / HOP_MS);
    const t = Math.min(1, ch.hopT);
    const e = easeOut(t);
    ch.col = lerp(ch.fromCol, ch.toCol, e);
    ch.row = lerp(ch.fromRow, ch.toRow, e);
    ch.z = Math.sin(t * Math.PI) * 26;
    if (t >= 1) {
      ch.hopping = false;
      ch.col = ch.toCol;
      ch.row = ch.toRow;
      ch.z = 0;
      ch.squash = 0.72;
      land();
    }
  } else {
    const log = logUnderChicken();
    const lane = laneAt(ch.row);
    if (log) {
      ch.col += log.dir * log.speed * dt;
      if (ch.col < 0 || ch.col > COLS - 1) bump("water");
    } else if (lane?.type === "water") {
      bump("water");
    } else if (vehicleHit()) {
      bump("car");
    } else if (lane?.type === "grass") {
      state.lastSafe = { col: Math.round(ch.col), row: Math.round(ch.row) };
    }
  }

  ch.squash = lerp(ch.squash, 1, Math.min(1, dt * 10));
  state.camera.col = lerp(state.camera.col, ch.col, Math.min(1, dt * 6));
  state.camera.row = lerp(state.camera.row, ch.row, Math.min(1, dt * 6));
  state.maxRow = Math.max(state.maxRow, Math.round(ch.row));
  scoreEl.textContent = String(Math.max(0, state.maxRow - 1));
  state.shake = Math.max(0, state.shake - dt * 28);

  for (const p of state.particles) {
    p.col += p.vx * dt;
    p.row += p.vy * dt;
    p.z += p.vz * 18 * dt;
    p.vz -= 8 * dt;
    p.life -= dt * 1.6;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) toastEl.hidden = true;
  }
}

function land() {
  collectCoins();
  if (state.chicken.hopping || state.paused) return;
  if (vehicleHit()) {
    bump("car");
    return;
  }
  const log = logUnderChicken();
  const lane = laneAt(state.chicken.row);
  if (lane?.type === "water" && !log) bump("water");
  if (lane?.type === "grass") {
    state.lastSafe = {
      col: Math.round(state.chicken.col),
      row: Math.round(state.chicken.row),
    };
  }
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, state.height);
  g.addColorStop(0, "#9ad8f2");
  g.addColorStop(0.42, "#7ec8ea");
  g.addColorStop(0.42, "#8fd36a");
  g.addColorStop(1, "#5fa84a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, state.width, state.height);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 220 + state.camera.row * 8) % (state.width + 180)) - 80;
    ctx.beginPath();
    ctx.ellipse(x, 70 + (i % 3) * 16, 60, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, 78 + (i % 3) * 10, 48, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTree(col, row) {
  drawBox(col + 0.38, row + 0.38, 8, 0.22, 0.22, 16, "#8b5a2b", "#6f451c", "#5a3816");
  drawBox(col + 0.12, row + 0.12, 22, 0.76, 0.76, 22, "#2f9e44", "#217a32", "#1b6629");
  drawBox(col + 0.22, row + 0.18, 40, 0.56, 0.56, 14, "#49c35f", "#2f9e44", "#217a32");
}

function drawCoin(coin, time) {
  if (coin.collected) return;
  const bob = Math.sin(time * 4 + coin.row) * 4;
  const spin = 0.55 + Math.abs(Math.sin(time * 3 + coin.col)) * 0.45;
  const w = 0.42 * spin;
  drawBox(coin.col + 0.5 - w / 2, coin.row + 0.32, 16 + bob, w, 0.22, 14, "#ffe566", "#f2c14e", "#d39b1e");
  const p = project(coin.col + 0.5, coin.row + 0.2, 42 + bob);
  const section = SECTIONS.find((s) => s.id === coin.id);
  ctx.font = "700 13px Nunito, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(27,36,48,0.78)";
  ctx.fillText(section?.coinLabel || coin.id, p.x, p.y);
}

function drawCar(car) {
  const y = car.row + 0.18;
  const h = 16;
  drawBox(car.col, y, 6, car.len, 0.64, h, car.color.top, shade(car.color.top, -18), car.color.side);
  drawBox(car.col + car.len * 0.18, y + 0.08, 20, car.len * 0.45, 0.48, 10, "#d9f0ff", "#b7d7ea", "#8bb4c9");
}

function drawLog(log) {
  drawBox(log.col, log.row + 0.22, 2, log.len, 0.56, 12, "#c9844a", "#a66a36", "#7c4c24");
  drawBox(log.col + 0.15, log.row + 0.3, 12, log.len - 0.3, 0.4, 4, "#e0a36b", "#c9844a", "#a66a36");
}

function drawTrain(train) {
  if (train.wait > 0.35) return;
  drawBox(train.col, train.row + 0.12, 6, train.len, 0.76, 22, "#e63946", "#c1121f", "#6a040f");
  for (let i = 0; i < 3; i += 1) {
    drawBox(train.col + 0.4 + i * 1.25, train.row + 0.22, 26, 0.7, 0.52, 10, "#f8f9fa", "#dee2e6", "#adb5bd");
  }
}

function drawHome() {
  drawBox(0.2, 0.15, 10, 1.6, 0.7, 26, "#fff1d6", "#efd3a8", "#d4b07e");
  drawBox(0.1, 0.1, 36, 1.8, 0.8, 12, "#e63946", "#c1121f", "#6a040f");
  drawBox(0.75, 0.22, 10, 0.32, 0.18, 16, "#6b3f24", "#4a2c18", "#3a2112");
}

function drawChicken() {
  const ch = state.chicken;
  const squash = ch.squash;
  const w = 0.78;
  const d = 0.72;
  const bodyH = 18 * squash;
  const col = ch.col + 0.19;
  const row = ch.row + 0.18;
  const shadow = project(ch.col + 0.5, ch.row + 0.5, 2);
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(shadow.x, shadow.y, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBox(col + 0.18, row + 0.42, ch.z, 0.12, 0.12, 10 * squash, "#f4a261", "#e76f51", "#c45c3a");
  drawBox(col + 0.36, row + 0.42, ch.z, 0.12, 0.12, 10 * squash, "#f4a261", "#e76f51", "#c45c3a");
  drawBox(col, row, ch.z + 8, w, d, bodyH, "#ffe566", "#f4d35e", "#e9c46a");
  const headX = ch.facing >= 0 ? col + 0.22 : col - 0.02;
  drawBox(headX, row - 0.02, ch.z + 20 * squash, 0.42, 0.42, 14, "#ffe566", "#f4d35e", "#e9c46a");
  const beakX = ch.facing >= 0 ? headX + 0.4 : headX - 0.18;
  drawBox(beakX, row + 0.12, ch.z + 24 * squash, 0.22, 0.16, 6, "#ff9f1c", "#f77f00", "#e85d04");
  drawBox(headX + 0.14, row + 0.08, ch.z + 32 * squash, 0.12, 0.12, 8, "#e63946", "#c1121f", "#9d0208");
  const eye = project(headX + (ch.facing >= 0 ? 0.32 : 0.08), row + 0.08, ch.z + 30 * squash);
  ctx.fillStyle = "#1b2430";
  ctx.beginPath();
  ctx.arc(eye.x, eye.y, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawLane(row) {
  const lane = state.lanes[row];
  if (!lane) return;
  for (let col = 0; col < COLS; col += 1) {
    if (lane.type === "grass") {
      const top = (col + row) % 2 === 0 ? palette.grassA : palette.grassB;
      drawBox(col, row, 0, 1, 1, 10, top, palette.grassFront, palette.grassSide);
    } else if (lane.type === "road") {
      drawBox(col, row, 0, 1, 1, 6, palette.road, palette.roadFront, "#2f323a");
      if (col % 2 === 0) {
        const a = project(col + 0.2, row + 0.46, 8);
        const b = project(col + 0.8, row + 0.46, 8);
        ctx.strokeStyle = palette.roadLine;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    } else if (lane.type === "water") {
      const top = (col + Math.floor(performance.now() / 240)) % 2 === 0 ? palette.water : shade("#4fb3e0", 12);
      drawBox(col, row, -4, 1, 1, 6, top, palette.waterDeep, "#246f96");
    } else if (lane.type === "rail") {
      drawBox(col, row, 0, 1, 1, 7, railTop, railFront, "#3f434c");
      const a = project(col + 0.1, row + 0.3, 9);
      const b = project(col + 0.9, row + 0.7, 9);
      ctx.strokeStyle = railTie;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  if (lane.type === "grass") {
    for (const treeCol of lane.trees) drawTree(treeCol, row);
  }
}

function draw() {
  const time = performance.now() / 1000;
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawBackground();

  const near = Math.max(0, Math.floor(state.camera.row - 4));
  const far = Math.min(state.lanes.length - 1, Math.ceil(state.camera.row + 12));
  const chickenRow = state.chicken.row;

  for (let row = far; row >= near; row -= 1) {
    drawLane(row);
    for (const log of state.logs) if (log.row === row) drawLog(log);
    for (const car of state.cars) if (car.row === row) drawCar(car);
    for (const train of state.trains) if (train.row === row) drawTrain(train);
    for (const coin of state.coins) if (coin.row === row) drawCoin(coin, time);
    if (row === 0) drawHome();
    if (row === Math.round(chickenRow)) drawChicken();
    for (const p of state.particles) {
      if (Math.round(p.row) !== row) continue;
      const s = project(p.col, p.row, p.z);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(s.x, s.y, 5, 5);
      ctx.globalAlpha = 1;
    }
  }

  if (state.playing) {
    ctx.font = "800 14px Fredoka, sans-serif";
    ctx.fillStyle = "rgba(255,248,235,0.92)";
    ctx.textAlign = "center";
    const hint = project(START_COL + 0.5, 0.2, 24);
    if (state.camera.row < 4) ctx.fillText("Hop forward · coins unlock chapters", hint.x, hint.y);
  }
}

function renderDossier() {
  dossierList.innerHTML = SECTIONS.map((section) => {
    const got = state.unlocked.has(section.id);
    return `<li>
      <button type="button" data-section="${section.id}" ${got ? "" : "disabled"}>
        <span class="coin-dot ${got ? "got" : ""}"></span>
        ${section.title}
      </button>
    </li>`;
  }).join("");
}

function sectionHtml(section) {
  if (section.id === "about") {
    return `
      ${section.paragraphs.map((p) => `<p>${p}</p>`).join("")}
      <div class="facts">${section.facts
        .map((f) => `<div class="fact"><span>${f.label}</span><strong>${f.value}</strong></div>`)
        .join("")}</div>`;
  }
  if (section.id === "education") {
    return `
      <div class="school">
        <h3>${section.school.name}</h3>
        <p class="meta">${section.school.dates} · ${section.school.gpa}</p>
        <p>${section.school.degree}</p>
        <p>${section.school.extra}</p>
      </div>
      <p class="meta">Current focus</p>
      <div class="chips">${section.focus.map((item) => `<span>${item}</span>`).join("")}</div>`;
  }
  if (section.id === "experience") {
    return section.jobs
      .map(
        (job) => `
        <article class="job">
          <p class="meta">${job.dates}${job.place ? ` · ${job.place}` : ""}</p>
          <h3>${job.role}</h3>
          <p>${job.company}</p>
          <ul>${job.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
          <div class="chips">${job.tech.map((t) => `<span>${t}</span>`).join("")}</div>
        </article>`,
      )
      .join("");
  }
  if (section.id === "projects") {
    return section.items
      .map(
        (item) => `
        <article class="project">
          <p class="meta">${item.category} · ${item.result}</p>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
          <div class="chips">${item.tech.map((t) => `<span>${t}</span>`).join("")}</div>
        </article>`,
      )
      .join("");
  }
  if (section.id === "skills") {
    return section.categories
      .map(
        (cat) => `
        <div class="skill-cat">
          <h3>${cat.title}</h3>
          <div class="chips">${cat.skills.map((s) => `<span>${s}</span>`).join("")}</div>
        </div>`,
      )
      .join("");
  }
  if (section.id === "contact") {
    return `
      <p>${section.note}</p>
      ${section.links
        .map(
          (link) => `
        <div class="contact-link">
          <span class="meta">${link.label}</span>
          <div><a href="${link.href}" target="_blank" rel="noreferrer">${link.display}</a></div>
        </div>`,
        )
        .join("")}`;
  }
  return "";
}

function openSection(id, fromCoin) {
  const section = SECTIONS.find((s) => s.id === id);
  if (!section) return;
  state.paused = true;
  panel.hidden = false;
  panelKicker.textContent = section.kicker;
  panelTitle.textContent = section.title;
  panelSummary.textContent = fromCoin
    ? `Coin collected · ${section.summary}`
    : section.summary;
  panelBody.innerHTML = sectionHtml(section);
  document.getElementById("panel-continue").textContent = fromCoin ? "Keep hopping" : "Back to the road";
}

function closePanel() {
  panel.hidden = true;
  state.paused = false;
  if (state.unlocked.size === SECTION_IDS.length) {
    showToast("Résumé complete — nice hopping");
  }
}

function startGame() {
  startScreen.hidden = true;
  hud.hidden = false;
  dossier.hidden = false;
  dpad.hidden = false;
  document.body.classList.add("playing");
  state.playing = true;
  ensureAudio();
}

function unlockAllAndBrowse() {
  for (const id of SECTION_IDS) state.unlocked.add(id);
  for (const coin of state.coins) coin.collected = true;
  saveUnlocked();
  renderDossier();
  startGame();
  openSection("about", false);
}

function resize() {
  state.dpr = Math.min(2, window.devicePixelRatio || 1);
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = Math.floor(state.width * state.dpr);
  canvas.height = Math.floor(state.height * state.dpr);
}

function bindInput() {
  const dirs = {
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    w: [0, 1],
    s: [0, -1],
    a: [-1, 0],
    d: [1, 0],
    W: [0, 1],
    S: [0, -1],
    A: [-1, 0],
    D: [1, 0],
  };

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!panel.hidden) closePanel();
      return;
    }
    const dir = dirs[event.key];
    if (!dir) return;
    event.preventDefault();
    tryHop(dir[0], dir[1]);
  });

  let touch = null;
  canvas.addEventListener("pointerdown", (event) => {
    touch = { x: event.clientX, y: event.clientY };
  });
  window.addEventListener("pointerup", (event) => {
    if (!touch) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = null;
    if (Math.hypot(dx, dy) < 24) return;
    if (Math.abs(dy) > Math.abs(dx)) tryHop(0, dy < 0 ? 1 : -1);
    else tryHop(dx > 0 ? 1 : -1, 0);
  });

  dpad.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const map = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
    const dir = map[btn.dataset.dir];
    if (dir) tryHop(dir[0], dir[1]);
  });

  document.getElementById("play-btn").addEventListener("click", startGame);
  document.getElementById("skip-btn").addEventListener("click", unlockAllAndBrowse);
  document.getElementById("panel-close").addEventListener("click", closePanel);
  document.getElementById("panel-continue").addEventListener("click", closePanel);
  document.getElementById("resume-btn").addEventListener("click", () => {
    const first = SECTION_IDS.find((id) => state.unlocked.has(id)) || "about";
    if (!state.unlocked.size) {
      showToast("Collect coins to unlock chapters");
      return;
    }
    openSection(first, false);
  });
  muteBtn.addEventListener("click", () => {
    state.muted = !state.muted;
    muteBtn.textContent = state.muted ? "Sound off" : "Sound on";
  });
  dossierList.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn || btn.disabled) return;
    openSection(btn.dataset.section, false);
  });
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused) update(dt);
  else {
    updateMovers(dt, state.cars, 2);
    updateMovers(dt, state.logs, 3);
    updateMovers(dt, state.trains, 6);
    state.camera.col = lerp(state.camera.col, state.chicken.col, Math.min(1, dt * 4));
    state.camera.row = lerp(state.camera.row, state.chicken.row, Math.min(1, dt * 4));
  }
  draw();
  requestAnimationFrame(loop);
}

loadUnlocked();
buildWorld();
renderDossier();
resize();
bindInput();
window.addEventListener("resize", resize);
requestAnimationFrame(loop);

document.title = `${RESUME.name} — Crossy Résumé`;

const params = new URLSearchParams(window.location.search);
if (params.has("resume") || params.get("skip") === "1") {
  unlockAllAndBrowse();
  const id = params.get("resume");
  if (SECTION_IDS.includes(id)) openSection(id, false);
} else if (params.get("play") === "1") {
  startGame();
}
