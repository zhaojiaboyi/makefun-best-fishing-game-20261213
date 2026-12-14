// Emberwater — a day on the dock.
// Cast by power into a distance zone, read the bobber, hook on the dip,
// then work the tension: reel hard in the green, feather it in the red,
// and ease right off when the fish runs. What you land fills the log,
// and the log pays for better gear.

import { SPOTS, LURES, FISH, GEAR, ZONES, bitingFish, pickFish, rollWeight, fishWorth, phaseOfDay } from "./species.js";
import { drawScene, W, H, WATER_Y, DOCK_Y, ANGLER_X } from "./render.js";
import { ensureAudio, toggleMute, sfx } from "./audio.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const $ = (id) => document.getElementById(id);

const state = {
  phase: "aim",            // aim | charging | flying | waiting | nibble | bite | reeling | caught
  spot: SPOTS[0],
  lure: LURES[0],
  hour: 6.2,
  day: 1,
  coins: 0,
  dayWorth: 0,
  caughtCount: 0,
  speciesSeen: new Set(),
  bestKg: {},
  log: [],
  gear: { rod: 0, line: 0, reel: 0, basket: 0 },
  aimAngle: -0.72,
  charge: 0,
  chargeDir: 1,
  grip: { x: ANGLER_X + 52, y: DOCK_Y - 108 },
  tip: { x: ANGLER_X + 168, y: DOCK_Y - 196 },
  lean: 0,
  bobber: null,
  lineEnd: null,
  lureFlight: null,
  waitTimer: 0,
  biteTimer: 0,
  nibblesLeft: 0,
  hooked: null,
  tension: 0,
  stamina: 1,
  surging: false,
  surgeTimer: 0,
  strain: 0,
  particles: [],
  messageTimer: 0,
  demo: null,
};

let lastTime = performance.now();
let elapsed = 0;
let pointerHeld = false;
let spaceHeld = false;

function prompt(text) { $("prompt").textContent = text; }

function clockText() {
  const h = Math.floor(state.hour) % 24;
  const m = Math.floor((state.hour % 1) * 60);
  return `${phaseOfDay(state.hour)} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function refreshHud() {
  $("stat-day").textContent = `Day ${state.day}`;
  $("stat-clock").textContent = clockText();
  $("stat-caught").textContent = `${state.caughtCount} caught`;
  $("stat-species").textContent = `${state.speciesSeen.size} / ${FISH.length} species`;
  $("stat-coins").textContent = `${state.coins} coins`;
  $("stat-worth").textContent = `day worth ${state.dayWorth}`;
  $("log-total").textContent = `worth ${state.dayWorth} coins`;
  $("shop-coins").textContent = `${state.coins} coins`;
}

function refreshLog() {
  const ul = $("log");
  if (!state.log.length) {
    ul.innerHTML = `<li class="empty">Nothing yet — the lake is patient.</li>`;
    return;
  }
  ul.innerHTML = state.log.slice(0, 6).map((entry) =>
    `<li><span>${entry.fish.name} · ${entry.kg.toFixed(2)} kg</span>` +
    `<span class="worth">+${entry.worth}</span></li>`).join("");
}

function refreshPickers() {
  $("spots").innerHTML = SPOTS.map((spot) =>
    `<button data-spot="${spot.id}" class="${spot === state.spot ? "on" : ""}">` +
    `${spot.name}<small>${spot.blurb}</small></button>`).join("");
  $("lures").innerHTML = LURES.map((lure) =>
    `<button data-lure="${lure.id}" class="${lure === state.lure ? "on" : ""}">` +
    `${lure.name}<small>${lure.blurb}</small></button>`).join("");
  for (const btn of document.querySelectorAll("[data-spot]")) {
    btn.onclick = () => { ensureAudio(); chooseSpot(btn.dataset.spot); };
  }
  for (const btn of document.querySelectorAll("[data-lure]")) {
    btn.onclick = () => { ensureAudio(); chooseLure(btn.dataset.lure); };
  }
}

function refreshShop() {
  $("shop").innerHTML = GEAR.map((item) => {
    const level = state.gear[item.id];
    const maxed = level >= item.levels.length - 1;
    const cost = maxed ? null : item.costs[level + 1];
    const pips = "●".repeat(level + 1) + "○".repeat(item.levels.length - level - 1);
    return `<div class="shop-item"><div><b>${item.name}</b> <span class="pips">${pips}</span>` +
      `<small>${item.levels[level]} — ${item.blurb}</small></div>` +
      (maxed
        ? `<button disabled>best</button>`
        : `<button data-buy="${item.id}" ${state.coins < cost ? "disabled" : ""}>${cost} coins</button>`) +
      `</div>`;
  }).join("");
  for (const btn of document.querySelectorAll("[data-buy]")) {
    btn.onclick = () => { ensureAudio(); buyGear(btn.dataset.buy); };
  }
}

function refreshGuide() {
  const active = [0, 1, 2].flatMap((zone) =>
    bitingFish(state.spot.id, zone, state.hour, state.lure).map((e) => e.fish));
  const names = [...new Set(active.map((f) => f.name))];
  const phase = phaseOfDay(state.hour);
  $("guide").innerHTML = names.length
    ? `At <b>${state.spot.name}</b> this ${phase}, feeding fish: <b>${names.join(", ")}</b>. ` +
      `Cast farther for deeper water; swap lures to tempt the heavy ones.`
    : `Nothing is feeding at <b>${state.spot.name}</b> this ${phase}. ` +
      `Try another spot, or cast anyway and let the hour pass.`;
}

function refreshAll() {
  refreshHud();
  refreshLog();
  refreshPickers();
  refreshShop();
  refreshGuide();
}

function chooseSpot(id) {
  if (state.phase === "reeling" || state.phase === "flying") return;
  state.spot = SPOTS.find((s) => s.id === id) || state.spot;
  resetToAim(`Fishing ${state.spot.name}. Hold to charge your cast.`);
  refreshAll();
}

function chooseLure(id) {
  state.lure = LURES.find((l) => l.id === id) || state.lure;
  if (state.phase === "aim") prompt(`${state.lure.name} tied on. Hold to charge your cast.`);
  refreshAll();
}

function buyGear(id) {
  const item = GEAR.find((g) => g.id === id);
  const level = state.gear[id];
  if (level >= item.levels.length - 1) return;
  const cost = item.costs[level + 1];
  if (state.coins < cost) { sfx.denied(); return; }
  state.coins -= cost;
  state.gear[id] += 1;
  sfx.buy();
  prompt(`${item.levels[level + 1]} — ${item.blurb}.`);
  refreshAll();
}

function splash(x, y, count, colour = "rgba(235,248,250,.9)", spread = 130) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * spread,
      vy: -(40 + Math.random() * 150),
      r: 1.6 + Math.random() * 3.2,
      life: 0.55 + Math.random() * 0.6,
      colour,
    });
  }
}

function resetToAim(message) {
  state.phase = "aim";
  state.bobber = null;
  state.lineEnd = null;
  state.hooked = null;
  state.charge = 0;
  state.tension = 0;
  state.lean = 0;
  state.surging = false;
  if (message) prompt(message);
}

function zoneOfX(x) {
  if (x < 452) return 0;
  if (x < 688) return 1;
  return 2;
}

function castDistance(power) {
  const rodReach = 1 + state.gear.rod * 0.09;
  return 322 + power * 500 * rodReach;
}

function startCharge() {
  if (state.phase !== "aim") return;
  state.phase = "charging";
  state.charge = 0;
  state.chargeDir = 1;
  prompt("Release to cast — farther is deeper…");
}

function releaseCast() {
  if (state.phase !== "charging") return;
  const targetX = Math.min(W - 26, castDistance(state.charge));
  state.phase = "flying";
  state.lureFlight = {
    t: 0,
    fromX: state.tip.x, fromY: state.tip.y,
    toX: targetX, toY: WATER_Y + 58 + (targetX - 322) * 0.05,
    height: 120 + state.charge * 130,
  };
  state.charge = 0;
  sfx.cast();
  prompt("Away it goes…");
}

function landLure() {
  const flight = state.lureFlight;
  state.lureFlight = null;
  state.bobber = { x: flight.toX, y: flight.toY };
  state.lineEnd = state.bobber;
  const zone = zoneOfX(flight.toX);
  const pool = bitingFish(state.spot.id, zone, state.hour, state.lure);
  state.pool = pool;
  state.zone = zone;
  splash(flight.toX, flight.toY + 4, 16);
  sfx.plop();
  if (!pool.length) {
    state.phase = "waiting";
    state.waitTimer = 3.2;
    state.nibblesLeft = 0;
    prompt(`Quiet in ${ZONES[zone]} — nothing feeds here this ${phaseOfDay(state.hour)}.`);
    return;
  }
  state.phase = "waiting";
  const eagerness = Math.min(1.6, pool.length / 3) * state.lure.pull;
  state.waitTimer = (2.2 + Math.random() * 4.2) / eagerness;
  state.nibblesLeft = Math.floor(Math.random() * 3);
  prompt(`Bobber down in ${ZONES[zone]}. Watch it… click only on the !`);
}

function beginBite() {
  state.phase = "bite";
  state.biteTimer = 0.9;
  splash(state.bobber.x, state.bobber.y + 2, 12);
  sfx.bite();
  prompt("NOW — click or SPACE to hook it!");
}

function hookFish() {
  const fish = pickFish(state.pool, Math.random());
  const kg = rollWeight(fish, Math.random());
  state.hooked = {
    fish, kg,
    x: state.bobber.x, y: WATER_Y + 66,
    angle: 0, facing: -1,
    seed: 1 + Math.floor(Math.random() * 90),
    runPhase: Math.random() * Math.PI * 2,
  };
  state.lineEnd = state.hooked;
  state.bobber = null;
  state.phase = "reeling";
  state.stamina = 1;
  state.tension = 0.34;
  state.strain = 0;
  state.surging = false;
  state.surgeTimer = 1.4 + Math.random() * 1.6;
  splash(state.hooked.x, WATER_Y + 40, 26);
  sfx.splash(true);
  prompt("Hooked! Hold to reel — feather the tension, ease off on a run.");
}

function missBite() {
  sfx.splash();
  advanceHour(0.35);
  resetToAim("Too slow — it spat the hook. Cast again.");
  refreshAll();
}

function landFish() {
  const { fish, kg } = state.hooked;
  const worth = fishWorth(fish, kg, state.gear.basket);
  const isNew = !state.speciesSeen.has(fish.id);
  const isBest = kg > (state.bestKg[fish.id] || 0);
  state.speciesSeen.add(fish.id);
  state.bestKg[fish.id] = Math.max(state.bestKg[fish.id] || 0, kg);
  state.caughtCount += 1;
  state.coins += worth;
  state.dayWorth += worth;
  state.log.unshift({ fish, kg, worth });
  splash(272, WATER_Y + 30, 34);
  sfx.caught(fish.rarity === "rare" || fish.rarity === "legendary");
  sfx.coin();
  const card = $("caught-card");
  card.innerHTML =
    (fish.rarity === "rare" || fish.rarity === "legendary"
      ? `<div class="rare">✦ ${fish.rarity.toUpperCase()} ✦</div>` : "") +
    `<h2>${fish.name}</h2>` +
    `<p>${kg.toFixed(2)} kg · sold for <b>${worth} coins</b>` +
    (isNew ? ` · <b>new species!</b>` : isBest ? ` · <b>personal best!</b>` : "") + `</p>` +
    `<p>catch #${state.caughtCount} · day worth ${state.dayWorth} coins</p>`;
  card.style.display = "block";
  state.phase = "caught";
  state.messageTimer = 3.0;
  advanceHour(0.6);
  prompt("In the creel. The log grows…");
  refreshAll();
}

function loseFish(reason) {
  sfx.snap();
  splash(state.hooked ? state.hooked.x : 500, WATER_Y + 40, 20);
  advanceHour(0.45);
  resetToAim(reason);
  refreshAll();
}

function advanceHour(by) {
  state.hour += by;
  if (state.hour >= 30) {
    state.hour -= 24;
    state.day += 1;
    state.dayWorth = 0;
    prompt(`Day ${state.day} dawns over Emberwater. Yesterday's log stands.`);
  }
}

function updateReeling(dt) {
  const h = state.hooked;
  const holding = pointerHeld || spaceHeld;
  const lineStrength = 1 + state.gear.line * 0.16;
  const reelPower = 1 + state.gear.reel * 0.22;

  // Surge cycle: the fish telegraphs, then runs. Reeling through a run
  // is how lines snap; easing off lets it tire itself out.
  state.surgeTimer -= dt;
  if (state.surgeTimer <= 0) {
    state.surging = !state.surging;
    state.surgeTimer = state.surging
      ? 0.8 + Math.random() * 0.9
      : (2.0 + Math.random() * 2.2) / (0.6 + h.fish.surge);
    if (state.surging) sfx.splash();
  }

  const fishPull = h.fish.strength * (0.55 + h.kg * 0.09);
  if (holding) {
    state.tension += dt * (0.5 + fishPull * 0.55) / reelPower;
    if (Math.random() < dt * 14) sfx.reelTick();
  } else {
    state.tension -= dt * 0.85;
  }
  if (state.surging) state.tension += dt * fishPull * 0.85;
  state.tension = Math.max(0.04, Math.min(1.25, state.tension));

  // Distance: reeling in the green gains line, a run takes it back.
  let velocity = 0;
  if (holding && state.tension < 0.92) velocity -= 62 * reelPower * (1.15 - state.tension * 0.5);
  if (state.surging) velocity += 74 * fishPull * (holding ? 0.45 : 1);
  else if (!holding) velocity += 12 * fishPull;
  h.x = Math.max(268, Math.min(W - 40, h.x + velocity * dt));

  // Stamina drains fastest under honest tension.
  const drain = holding
    ? 0.045 + state.tension * 0.11
    : state.surging ? 0.05 : 0.012;
  state.stamina -= dt * drain * (1.25 - h.fish.strength * 0.45);

  // Strain: time spent past the red is what actually parts the line.
  if (state.tension > 0.94) {
    state.strain += dt / lineStrength;
    if (state.strain > 0.55) {
      loseFish("The line parted with a crack. Stronger line lives in the shop.");
      return;
    }
  } else {
    state.strain = Math.max(0, state.strain - dt * 0.8);
  }

  // The fish shows itself: leaps when fresh, wallows when spent.
  h.runPhase += dt * (2.2 + state.stamina * 2.4);
  const leap = Math.max(0, Math.sin(h.runPhase)) * (26 + state.stamina * 74);
  h.y = WATER_Y + 64 - leap;
  h.angle = Math.cos(h.runPhase) * 0.55 * (leap > 6 ? 1 : 0.25);
  h.facing = velocity > 4 ? 1 : -1;
  state.lean = Math.min(1, state.tension) * 0.9;
  if (leap < 4 && Math.random() < dt * 5) splash(h.x, WATER_Y + 38, 5);

  if (h.x <= 272 || state.stamina <= 0) landFish();
}

function updateRod() {
  state.grip = { x: ANGLER_X + 52, y: DOCK_Y - 108 };
  let angle = state.aimAngle;
  if (state.phase === "charging") angle = -0.72 - state.charge * 0.5;
  if (state.phase === "reeling") angle = -0.62 - state.tension * 0.34;
  if (state.phase === "waiting" || state.phase === "bite") angle = -0.58;
  const rodLen = 196 + state.gear.rod * 16;
  state.tip = {
    x: state.grip.x + Math.cos(angle) * rodLen,
    y: state.grip.y + Math.sin(angle) * rodLen,
  };
}

function update(dt) {
  elapsed += dt;
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.demo) { updateRod(); return; }

  switch (state.phase) {
    case "charging":
      state.charge += state.chargeDir * dt * 0.85;
      if (state.charge >= 1) { state.charge = 1; state.chargeDir = -1; }
      if (state.charge <= 0) { state.charge = 0; state.chargeDir = 1; }
      break;
    case "flying": {
      const f = state.lureFlight;
      f.t += dt / 0.85;
      const t = Math.min(1, f.t);
      const x = f.fromX + (f.toX - f.fromX) * t;
      const y = f.fromY + (f.toY - f.fromY) * t - Math.sin(t * Math.PI) * f.height;
      state.lineEnd = { x, y };
      if (f.t >= 1) landLure();
      break;
    }
    case "waiting":
      state.waitTimer -= dt;
      if (state.waitTimer <= 0) {
        if (!state.pool || !state.pool.length) {
          advanceHour(0.4);
          resetToAim("Reeled in empty. Another spot, another hour?");
          refreshAll();
        } else if (state.nibblesLeft > 0) {
          state.nibblesLeft -= 1;
          state.phase = "nibble";
          state.biteTimer = 0.55;
          sfx.nibble();
          prompt("A nibble… not yet. Wait for the !");
        } else {
          beginBite();
        }
      }
      break;
    case "nibble":
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) {
        state.phase = "waiting";
        state.waitTimer = 0.7 + Math.random() * 1.8;
        prompt("Just tasting it. Patience…");
      }
      break;
    case "bite":
      state.biteTimer -= dt;
      if (state.biteTimer <= 0) missBite();
      break;
    case "reeling":
      updateReeling(dt);
      break;
    case "caught":
      state.messageTimer -= dt;
      if (state.messageTimer <= 0) {
        $("caught-card").style.display = "none";
        resetToAim("Hold to charge your next cast.");
      }
      break;
  }
  updateRod();
}

function press() {
  ensureAudio();
  if (state.demo) return;
  if (state.phase === "aim") startCharge();
  else if (state.phase === "bite") hookFish();
  else if (state.phase === "nibble") {
    advanceHour(0.3);
    resetToAim("Struck at a nibble — scared it clean off.");
    refreshAll();
  } else if (state.phase === "waiting") {
    advanceHour(0.25);
    resetToAim("Reeled in. Pick a new cast.");
    refreshAll();
  }
}

function release() {
  if (state.demo) return;
  if (state.phase === "charging") releaseCast();
}

canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointerHeld = true;
  press();
});
canvas.addEventListener("pointerup", () => { pointerHeld = false; release(); });
canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (W / rect.width);
  const my = (e.clientY - rect.top) * (H / rect.height);
  if (state.phase === "aim") {
    const angle = Math.atan2(my - state.grip.y, mx - state.grip.x);
    state.aimAngle = Math.max(-1.25, Math.min(-0.18, angle));
  }
});

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  ensureAudio();
  if (e.code === "Space") {
    e.preventDefault();
    spaceHeld = true;
    press();
  } else if (e.key >= "1" && e.key <= "4") {
    chooseSpot(SPOTS[Number(e.key) - 1].id);
  } else if (e.key === "q" || e.key === "Q" || e.key === "e" || e.key === "E") {
    const i = LURES.indexOf(state.lure);
    const next = (i + (e.key.toLowerCase() === "e" ? 1 : LURES.length - 1)) % LURES.length;
    chooseLure(LURES[next].id);
  } else if (e.key === "m" || e.key === "M") {
    prompt(toggleMute() ? "Sound off. Just the lake." : "Sound on.");
  }
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    spaceHeld = false;
    release();
  }
});

// Staged scenes for the entry screenshots: real game states, frozen at
// their best moment so the cover shows water, line, fish, log and shop.
function stageDemo(name) {
  const byId = (id) => FISH.find((f) => f.id === id);
  const seedLog = (entries) => {
    state.log = entries.map(([id, kg]) => ({
      fish: byId(id), kg, worth: fishWorth(byId(id), kg, state.gear.basket),
    }));
    state.caughtCount = entries.length + 4;
    state.speciesSeen = new Set(entries.map(([id]) => id));
    state.dayWorth = state.log.reduce((s, e) => s + e.worth, 0) + 96;
  };
  state.demo = name;
  if (name === "cover") {
    state.spot = SPOTS[1];
    state.lure = LURES[2];
    state.hour = 17.9;
    state.coins = 214;
    state.gear = { rod: 1, line: 1, reel: 0, basket: 1 };
    seedLog([["pike", 1.84], ["bass", 1.26], ["sunny", 0.31], ["carp", 2.9], ["minnow", 0.06]]);
    state.phase = "reeling";
    state.tension = 0.58;
    state.stamina = 0.46;
    state.lean = 0.55;
    state.hooked = { fish: byId("bass"), kg: 1.9, x: 596, y: WATER_Y - 34, angle: -0.42, facing: -1, seed: 7 };
    state.lineEnd = state.hooked;
    prompt("Hooked! Hold to reel — feather the tension, ease off on a run.");
  } else if (name === "cast") {
    state.spot = SPOTS[2];
    state.lure = LURES[1];
    state.hour = 6.7;
    state.coins = 88;
    seedLog([["trout", 0.94], ["sunny", 0.22], ["catfish", 1.7]]);
    state.phase = "charging";
    state.charge = 0.74;
    prompt("Release to cast — farther is deeper…");
  } else if (name === "reel") {
    state.spot = SPOTS[2];
    state.lure = LURES[1];
    state.hour = 10.4;
    state.coins = 342;
    state.gear = { rod: 2, line: 1, reel: 1, basket: 1 };
    seedLog([["sturgeon", 5.6], ["trout", 1.32], ["bass", 0.88], ["carp", 3.4], ["sunny", 0.35]]);
    state.phase = "reeling";
    state.tension = 0.8;
    state.stamina = 0.62;
    state.surging = true;
    state.lean = 0.85;
    state.hooked = { fish: byId("sturgeon"), kg: 6.4, x: 668, y: WATER_Y + 26, angle: 0.18, facing: 1, seed: 12 };
    state.lineEnd = state.hooked;
    prompt("IT'S RUNNING — ease off, then reel it back!");
  } else if (name === "shop") {
    state.spot = SPOTS[3];
    state.lure = LURES[3];
    state.hour = 21.3;
    state.coins = 486;
    state.gear = { rod: 2, line: 2, reel: 1, basket: 1 };
    seedLog([["moonfish", 1.08], ["eel", 0.72], ["koi", 1.54], ["bass", 1.1], ["catfish", 2.3], ["sunny", 0.28]]);
    state.phase = "aim";
    const card = $("caught-card");
    card.innerHTML = `<div class="rare">✦ LEGENDARY ✦</div><h2>Moonfish</h2>` +
      `<p>1.08 kg · sold for <b>267 coins</b> · <b>new species!</b></p>` +
      `<p>catch #${state.caughtCount} · day worth ${state.dayWorth} coins</p>`;
    card.style.display = "block";
    prompt("Night pays best in the cove. Spend the winnings, cast again.");
  }
  refreshAll();
  updateRod();
}

const shot = new URLSearchParams(location.hash.slice(1)).get("shot");
if (shot) stageDemo(shot);
else refreshAll();
updateRod();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  drawScene(ctx, state, elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
