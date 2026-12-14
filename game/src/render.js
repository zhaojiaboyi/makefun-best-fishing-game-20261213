// Painting Emberwater: sky by the hour, hills, water with a living
// surface, the dock, the angler, and whatever is on the end of the line.

import { drawFish, fishLengthPx } from "./fish-art.js";
import { phaseOfDay } from "./species.js";

export const W = 884;
export const H = 600;
export const WATER_Y = 292;
export const DOCK_Y = 372;
export const ANGLER_X = 148;

const PALETTES = {
  dawn:  { sky: ["#2e4a6b", "#c97b5a", "#f6c177"], sun: "#ffd9a0", sunY: 238,
           hillFar: "#4a5d7a", hillNear: "#33475c", water: ["#7d9db0", "#2e5a6e"],
           glint: "rgba(255,205,150,", tree: "#24382f" },
  day:   { sky: ["#6fb7d9", "#a8d8e8", "#e8f4ee"], sun: "#fff3c4", sunY: 92,
           hillFar: "#7ba7a0", hillNear: "#4e7d6b", water: ["#5fa8b8", "#1f5f74"],
           glint: "rgba(255,255,240,", tree: "#2f5d43" },
  dusk:  { sky: ["#3a3a6e", "#b3546e", "#f09a5a"], sun: "#ffb37a", sunY: 252,
           hillFar: "#55486e", hillNear: "#3a3454", water: ["#7a7fa8", "#2c3e63"],
           glint: "rgba(255,170,120,", tree: "#232c38" },
  night: { sky: ["#0b1626", "#16283f", "#27435c"], sun: "#eef2ff", sunY: 84,
           hillFar: "#1d2f42", hillNear: "#142434", water: ["#2c4a63", "#0f2739"],
           glint: "rgba(200,220,255,", tree: "#0d1c26" },
};

function seeded(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function drawSky(ctx, pal, phase, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, pal.sky[0]);
  g.addColorStop(0.62, pal.sky[1]);
  g.addColorStop(1, pal.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  if (phase === "night") {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 90; i++) {
      const x = seeded(i * 3 + 1) * W;
      const y = seeded(i * 7 + 2) * WATER_Y * 0.72;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.globalAlpha = tw * 0.9;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon, with a halo.
  const sunX = phase === "day" ? 660 : phase === "night" ? 700 : 620;
  const halo = ctx.createRadialGradient(sunX, pal.sunY, 4, sunX, pal.sunY, 130);
  halo.addColorStop(0, pal.glint + "0.55)");
  halo.addColorStop(1, pal.glint + "0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, pal.sunY - 140, 280, 280);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, pal.sunY, phase === "night" ? 26 : 34, 0, Math.PI * 2); ctx.fill();
  if (phase === "night") {
    ctx.fillStyle = "#1b2f47";
    ctx.beginPath(); ctx.arc(sunX + 15, pal.sunY - 6, 21, 0, Math.PI * 2); ctx.fill();
  }
  // Drifting cloud bands.
  ctx.fillStyle = phase === "night" ? "rgba(30,50,75,.42)" : "rgba(255,246,235,.34)";
  for (let i = 0; i < 7; i++) {
    const cx = ((seeded(i * 13) * (W + 300) + t * (4 + i * 1.6)) % (W + 300)) - 150;
    const cy = 34 + seeded(i * 17) * 120;
    for (let puff = 0; puff < 5; puff++) {
      ctx.beginPath();
      ctx.ellipse(
        cx + (puff - 2) * 30 + seeded(i * 7 + puff) * 14,
        cy + Math.sin(puff * 1.9 + i) * 5,
        30 + seeded(i + puff * 3) * 26,
        9 + seeded(i + puff) * 6,
        0, 0, Math.PI * 2,
      );
      ctx.fill();
    }
  }
  // Birds at first and last light.
  if (phase === "dawn" || phase === "dusk") {
    ctx.strokeStyle = "rgba(30,35,50,.75)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const bx = ((t * 22 + i * 130) % (W + 120)) - 60;
      const by = 84 + i * 22 + Math.sin(t * 2 + i) * 5;
      const flap = Math.sin(t * 7 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
}

function ridge(ctx, baseY, amp, seed, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 2);
  for (let x = 0; x <= W; x += 22) {
    const y = baseY - Math.abs(Math.sin(x * 0.006 + seed)) * amp
      - Math.sin(x * 0.021 + seed * 3) * amp * 0.22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y + 2);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, y, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x - 2, y - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const wdt = h * (0.34 - i * 0.08);
    const top = y - h * (0.32 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - wdt / 2, top + h * 0.3);
    ctx.lineTo(x, top);
    ctx.lineTo(x + wdt / 2, top + h * 0.3);
    ctx.closePath();
    ctx.fill();
  }
}

function drawShore(ctx, pal, spot) {
  ridge(ctx, WATER_Y - 46, 74, 1.7 + spot.hue * 0.01, pal.hillFar);
  ridge(ctx, WATER_Y - 8, 40, 4.2 + spot.hue * 0.01, pal.hillNear);
  for (let i = 0; i < 26; i++) {
    const x = 8 + seeded(i * 31 + spot.hue) * (W - 16);
    const h = 30 + seeded(i * 7) * 46;
    pine(ctx, x, WATER_Y + 4, h, pal.tree);
  }
}

function drawWater(ctx, pal, spot, t) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, pal.water[0]);
  g.addColorStop(0.25, pal.water[1]);
  g.addColorStop(1, "#0a2233");
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Sun glitter path.
  for (let i = 0; i < 70; i++) {
    const row = seeded(i * 11 + 5);
    const y = WATER_Y + 8 + row * (H - WATER_Y - 26);
    const spread = 26 + row * 150;
    const x = 648 + (seeded(i * 19 + Math.floor(t * 1.4)) - 0.5) * spread * 2;
    const len = 8 + seeded(i * 23) * 30 * (0.4 + row);
    ctx.fillStyle = pal.glint + (0.12 + row * 0.3) + ")";
    ctx.fillRect(x - len / 2, y, len, 2.2);
  }
  // Rolling surface lines.
  ctx.lineWidth = 2;
  for (let r = 0; r < 9; r++) {
    const y = WATER_Y + 18 + r * 34;
    ctx.strokeStyle = `rgba(255,255,255,${0.16 - r * 0.012})`;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.6 + r * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Depth shading toward the drop, and zone buoys an angler can read.
  const deep = ctx.createLinearGradient(430, 0, W, 0);
  deep.addColorStop(0, "rgba(4,24,40,0)");
  deep.addColorStop(1, `rgba(4,24,40,${0.16 + spot.depth * 0.3})`);
  ctx.fillStyle = deep;
  ctx.fillRect(430, WATER_Y, W - 430, H - WATER_Y);
  drawBuoy(ctx, 452, WATER_Y + 66 + Math.sin(t * 1.8) * 3, "mid");
  drawBuoy(ctx, 688, WATER_Y + 52 + Math.sin(t * 1.8 + 2) * 3, "deep");
  // Reeds and rocks dress each spot differently.
  if (spot.reeds > 0.1) {
    const count = Math.floor(spot.reeds * 46);
    for (let i = 0; i < count; i++) {
      const x = 268 + seeded(i * 41 + spot.hue) * 560;
      const h = 34 + seeded(i * 3) * 44;
      const sway = Math.sin(t * 1.3 + i) * 4;
      ctx.strokeStyle = i % 3 ? "#3d6b45" : "#557f4a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 46);
      ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y + 46 - h * 0.6, x + sway, WATER_Y + 46 - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = "#6b4a2f";
        ctx.beginPath();
        ctx.ellipse(x + sway, WATER_Y + 40 - h, 3.4, 9, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (spot.rocks > 0.1) {
    const count = Math.floor(spot.rocks * 9);
    for (let i = 0; i < count; i++) {
      const x = 560 + seeded(i * 53 + spot.hue) * 300;
      const y = WATER_Y + 30 + seeded(i * 7) * 60;
      const r = 14 + seeded(i * 11) * 26;
      ctx.fillStyle = "#5c6a72";
      ctx.beginPath();
      ctx.moveTo(x - r, y + 8);
      ctx.lineTo(x - r * 0.4, y - r * 0.62);
      ctx.lineTo(x + r * 0.35, y - r * 0.8);
      ctx.lineTo(x + r, y + 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.28)";
      ctx.beginPath();
      ctx.moveTo(x - r * 0.4, y - r * 0.62);
      ctx.lineTo(x + r * 0.35, y - r * 0.8);
      ctx.lineTo(x + r * 0.1, y - r * 0.2);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawBuoy(ctx, x, y, label) {
  ctx.fillStyle = "#c94f3d";
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f6ead2";
  ctx.fillRect(x - 8, y - 2.5, 16, 5);
  ctx.fillStyle = "rgba(240,248,248,.85)";
  ctx.font = "italic 13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(label, x, y + 26);
}

function drawDock(ctx, t) {
  // Posts going into the water, then the plank deck.
  ctx.fillStyle = "#4a3626";
  for (const x of [26, 118, 212]) ctx.fillRect(x, DOCK_Y + 8, 13, 128 + Math.sin(t + x) * 1.5);
  for (let i = 0; i < 7; i++) {
    const y = DOCK_Y + i * 9;
    ctx.fillStyle = i % 2 ? "#7a5a3c" : "#86664a";
    ctx.fillRect(0, y, 252 - i * 3, 8);
    ctx.fillStyle = "rgba(40,26,16,.5)";
    for (let x = 18; x < 240; x += 44) ctx.fillRect(x, y + 3, 3, 3);
  }
  ctx.fillStyle = "#5d4430";
  ctx.fillRect(0, DOCK_Y + 62, 232, 10);
  // A creel basket and a lantern waiting on the boards.
  ctx.fillStyle = "#a87f4a";
  ctx.beginPath();
  ctx.moveTo(38, DOCK_Y - 2); ctx.lineTo(46, DOCK_Y - 34); ctx.lineTo(84, DOCK_Y - 34); ctx.lineTo(92, DOCK_Y - 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,60,30,.65)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(40 + i * 2, DOCK_Y - i * 8);
    ctx.lineTo(90 - i * 2, DOCK_Y - i * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = "#7a5a30";
  ctx.beginPath(); ctx.arc(65, DOCK_Y - 36, 17, Math.PI, 0); ctx.stroke();
  const glow = ctx.createRadialGradient(222, DOCK_Y - 26, 2, 222, DOCK_Y - 26, 52);
  glow.addColorStop(0, "rgba(255,196,110,.75)");
  glow.addColorStop(1, "rgba(255,196,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(166, DOCK_Y - 82, 112, 112);
  ctx.fillStyle = "#2e2a26";
  ctx.fillRect(214, DOCK_Y - 44, 16, 6);
  ctx.fillRect(214, DOCK_Y - 12, 16, 6);
  ctx.fillStyle = "#ffc46e";
  ctx.fillRect(217, DOCK_Y - 38, 10, 26);
}

// The angler: hat, coat, arms to the rod grip. `lean` sells the fight.
function drawAngler(ctx, state, t) {
  const x = ANGLER_X;
  const feetY = DOCK_Y - 2;
  const lean = state.lean || 0;
  const bob = Math.sin(t * 1.7) * 1.6;
  const hipY = feetY - 62 + bob;
  const shoulderX = x + lean * 16;
  const shoulderY = hipY - 56;
  ctx.lineCap = "round";
  // Legs and boots.
  ctx.strokeStyle = "#3c4a52";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x - 4, hipY); ctx.lineTo(x - 14, feetY - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, hipY); ctx.lineTo(x + 18, feetY - 6); ctx.stroke();
  ctx.fillStyle = "#2a2019";
  ctx.fillRect(x - 26, feetY - 8, 24, 8);
  ctx.fillRect(x + 8, feetY - 8, 26, 8);
  // Coat.
  ctx.fillStyle = "#b3542e";
  ctx.beginPath();
  ctx.moveTo(shoulderX - 17, shoulderY);
  ctx.quadraticCurveTo(shoulderX + 20, shoulderY + 4, x + 19, hipY + 12);
  ctx.lineTo(x - 19, hipY + 12);
  ctx.quadraticCurveTo(shoulderX - 22, shoulderY + 30, shoulderX - 17, shoulderY);
  ctx.fill();
  ctx.fillStyle = "#93431f";
  ctx.fillRect(x - 19, hipY + 2, 38, 7);
  // Head and hat.
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(shoulderX + 3, shoulderY - 17, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5d4430";
  ctx.beginPath(); ctx.ellipse(shoulderX + 3, shoulderY - 27, 24, 6, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(shoulderX + 3, shoulderY - 28, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#c94f3d";
  ctx.fillRect(shoulderX - 10, shoulderY - 31, 26, 4.5);
  // Arms reaching to the grip; the grip point comes from the rod maths.
  const grip = state.grip;
  ctx.strokeStyle = "#b3542e";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 10, shoulderY + 10);
  ctx.quadraticCurveTo(shoulderX + 34, shoulderY + 30, grip.x, grip.y);
  ctx.stroke();
  ctx.strokeStyle = "#9c4826";
  ctx.beginPath();
  ctx.moveTo(shoulderX + 4, shoulderY + 16);
  ctx.quadraticCurveTo(shoulderX + 26, shoulderY + 44, grip.x - 14, grip.y + 9);
  ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 14, grip.y + 9, 6, 0, Math.PI * 2); ctx.fill();
}

function drawRodAndLine(ctx, state, t) {
  const { grip, tip, lineEnd, tension } = state;
  // Rod bends toward the fish as tension rises.
  const bend = (tension || 0) * 46 + (state.charge || 0) * -26;
  ctx.strokeStyle = "#4a3423";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(grip.x - 26, grip.y + 14);
  ctx.quadraticCurveTo(
    grip.x + (tip.x - grip.x) * 0.55,
    grip.y + (tip.y - grip.y) * 0.55 + bend * 0.4,
    tip.x, tip.y + bend * 0.55,
  );
  ctx.stroke();
  ctx.strokeStyle = "#6e4f30";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(
    grip.x + (tip.x - grip.x) * 0.6,
    grip.y + (tip.y - grip.y) * 0.6 + bend * 0.42,
    tip.x, tip.y + bend * 0.55,
  );
  ctx.stroke();
  // Reel.
  ctx.fillStyle = "#8c97a0";
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#39434a";
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 13, 3.4, 0, Math.PI * 2); ctx.fill();
  if (!lineEnd) {
    // At rest the lure dangles from the tip, swinging a little.
    if (state.phase === "aim" || state.phase === "charging") {
      const tipY0 = tip.y + bend * 0.55;
      const swing = Math.sin(t * 2.1) * 7 - (state.charge || 0) * 30;
      const lureX = tip.x + swing;
      const lureY = tipY0 + 58;
      ctx.strokeStyle = "rgba(245,248,240,.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tip.x, tipY0);
      ctx.quadraticCurveTo(tip.x + swing * 0.4, tipY0 + 30, lureX, lureY);
      ctx.stroke();
      ctx.fillStyle = "#e8b64c";
      ctx.beginPath(); ctx.ellipse(lureX, lureY + 5, 4.5, 8, swing * 0.02, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c94f3d";
      ctx.beginPath(); ctx.arc(lureX, lureY - 2, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // When a fish is on, the line ends at its mouth, not its middle.
  let end = lineEnd;
  if (lineEnd.fish) {
    const len = fishLengthPx(lineEnd.kg);
    end = {
      x: lineEnd.x + Math.cos(lineEnd.angle) * lineEnd.facing * len * 0.47,
      y: lineEnd.y + Math.sin(lineEnd.angle) * lineEnd.facing * len * 0.47,
    };
  }
  // Line: slack catenary when waiting, straight and trembling under load.
  const tipY = tip.y + bend * 0.55;
  const slack = state.phase === "waiting" || state.phase === "bite" ? 34 : 4;
  const tremble = (tension || 0) > 0.65 ? Math.sin(t * 46) * 2.2 : 0;
  ctx.strokeStyle = (tension || 0) > 0.82 ? "rgba(255,120,90,.95)" : "rgba(245,248,240,.92)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tipY);
  ctx.quadraticCurveTo(
    (tip.x + end.x) / 2 + tremble,
    (tipY + end.y) / 2 + slack,
    end.x, end.y,
  );
  ctx.stroke();
}

function drawBobber(ctx, state, t) {
  if (!state.bobber) return;
  const { x, y } = state.bobber;
  const dip = state.phase === "bite" ? 9 : state.phase === "nibble" ? 3.5 : 0;
  const bobY = y + Math.sin(t * 2.6 + x) * 2.4 + dip;
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const r = 12 + ((t * 16 + i * 15) % 42);
    ctx.globalAlpha = Math.max(0, 0.5 - r / 90);
    ctx.beginPath();
    ctx.ellipse(x, y + 5, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#f6ead2";
  ctx.beginPath(); ctx.arc(x, bobY, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c94f3d";
  ctx.beginPath(); ctx.arc(x, bobY, 8, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 1.6, bobY - 17, 3.2, 11);
  ctx.beginPath(); ctx.arc(x, bobY - 18, 3.6, 0, Math.PI * 2); ctx.fill();
  if (state.phase === "bite") {
    ctx.fillStyle = "#ffd23e";
    ctx.strokeStyle = "#7a4d12";
    ctx.lineWidth = 2;
    ctx.font = "bold 44px Georgia";
    ctx.textAlign = "center";
    const pop = 1 + Math.sin(t * 14) * 0.1;
    ctx.save();
    ctx.translate(x, bobY - 44);
    ctx.scale(pop, pop);
    ctx.strokeText("!", 0, 0);
    ctx.fillText("!", 0, 0);
    ctx.restore();
  }
}

function drawShadowFish(ctx, state, t) {
  // Fish shadows cruising under the surface hint where the life is.
  ctx.fillStyle = "rgba(8,34,48,.4)";
  for (let i = 0; i < 5; i++) {
    const speed = 9 + i * 3;
    const x = 300 + ((seeded(i * 61) * 560 + t * speed * (i % 2 ? 1 : -1)) % 580 + 580) % 580;
    const y = WATER_Y + 66 + seeded(i * 29) * 150;
    const len = 34 + seeded(i * 13) * 40;
    ctx.save();
    ctx.translate(x, y);
    if (i % 2 === 0) ctx.scale(-1, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, len / 2, len * 0.13, 0, 0, Math.PI * 2);
    ctx.moveTo(-len / 2, 0);
    ctx.lineTo(-len / 2 - len * 0.24, -len * 0.16);
    ctx.lineTo(-len / 2 - len * 0.24, len * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMeters(ctx, state) {
  if (state.phase === "charging") {
    const x = 300, y = H - 44, w = 360, h = 17;
    ctx.fillStyle = "rgba(10,30,40,.72)";
    ctx.beginPath(); ctx.roundRect(x - 12, y - 30, w + 24, h + 44, 10); ctx.fill();
    ctx.fillStyle = "#ffeec2";
    ctx.font = "bold 15px Georgia";
    ctx.textAlign = "left";
    ctx.fillText("CAST POWER — farther reaches deeper water", x, y - 10);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#7fc46a");
    grad.addColorStop(0.62, "#ffd23e");
    grad.addColorStop(1, "#e2692e");
    ctx.fillStyle = "rgba(255,255,255,.18)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w * (state.charge || 0), h);
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 1.5;
    for (const frac of [0.38, 0.72]) {
      ctx.beginPath();
      ctx.moveTo(x + w * frac, y - 3);
      ctx.lineTo(x + w * frac, y + h + 3);
      ctx.stroke();
    }
    ctx.fillStyle = "#cfe6ea";
    ctx.font = "13px Georgia";
    ctx.fillText("shallows", x + 4, y + h + 15);
    ctx.fillText("mid", x + w * 0.5, y + h + 15);
    ctx.fillText("deep drop", x + w * 0.78, y + h + 15);
  }
  if (state.phase === "reeling") {
    const x = 300, y = H - 44, w = 360, h = 17;
    ctx.fillStyle = "rgba(10,30,40,.72)";
    ctx.beginPath(); ctx.roundRect(x - 12, y - 30, w + 24, h + 44, 10); ctx.fill();
    ctx.fillStyle = "#ffeec2";
    ctx.font = "bold 15px Georgia";
    ctx.textAlign = "left";
    ctx.fillText(state.surging ? "IT'S RUNNING — EASE OFF!" : "LINE TENSION — hold to reel, feather the red", x, y - 10);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#7fc46a");
    grad.addColorStop(0.6, "#ffd23e");
    grad.addColorStop(0.85, "#e2692e");
    grad.addColorStop(1, "#d63a2a");
    ctx.fillStyle = "rgba(255,255,255,.18)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w * Math.min(1, state.tension || 0), h);
    // Fish stamina: the second bar that makes the fight readable.
    ctx.fillStyle = "#cfe6ea";
    ctx.font = "13px Georgia";
    ctx.fillText("fish stamina", x, y + h + 15);
    ctx.fillStyle = "rgba(255,255,255,.18)";
    ctx.fillRect(x + 96, y + h + 4, w - 96, 9);
    ctx.fillStyle = "#7fc4d9";
    ctx.fillRect(x + 96, y + h + 4, (w - 96) * Math.max(0, state.stamina ?? 1), 9);
  }
}

export function drawScene(ctx, state, t) {
  const phase = phaseOfDay(state.hour);
  const pal = PALETTES[phase];
  drawSky(ctx, pal, phase, t);
  drawShore(ctx, pal, state.spot);
  drawWater(ctx, pal, state.spot, t);
  drawShadowFish(ctx, state, t);
  // The hooked fish, leaping or thrashing at the surface.
  if (state.hooked) {
    const h = state.hooked;
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(h.angle);
    if (h.facing < 0) ctx.scale(-1, 1);
    drawFish(ctx, h.fish, 0, 0, fishLengthPx(h.kg), t * 1.6, h.seed);
    ctx.restore();
    if (h.y > WATER_Y + 6) {
      ctx.strokeStyle = "rgba(255,255,255,.75)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(h.x, WATER_Y + 34, 44 + Math.sin(t * 9) * 7, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  drawDock(ctx, t);
  drawAngler(ctx, state, t);
  drawRodAndLine(ctx, state, t);
  drawBobber(ctx, state, t);
  drawParticles(ctx, state.particles || []);
  drawMeters(ctx, state);
  if (phase === "night") {
    ctx.fillStyle = "rgba(6,14,30,.16)";
    ctx.fillRect(0, 0, W, H);
  }
}
