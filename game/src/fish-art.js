// Drawing the twelve fish. Each species is one silhouette family with its
// own colours and pattern, so a catch reads at a glance — in the water,
// on the line, and in the log's little portraits.

function bodyPath(ctx, len, deep) {
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.bezierCurveTo(-len * 0.34, -deep * 0.82, -len * 0.05, -deep * 1.02, len * 0.24, -deep * 0.86);
  ctx.bezierCurveTo(len * 0.42, -deep * 0.62, len * 0.52, -deep * 0.28, len / 2, 0);
  ctx.bezierCurveTo(len * 0.46, deep * 0.5, len * 0.18, deep * 0.86, -len * 0.14, deep * 0.82);
  ctx.bezierCurveTo(-len * 0.34, deep * 0.66, -len * 0.46, deep * 0.34, -len / 2, 0);
  ctx.closePath();
}

function tailFin(ctx, len, deep, wag) {
  const tx = -len / 2 + 3;
  ctx.beginPath();
  ctx.moveTo(tx, -deep * 0.3);
  ctx.quadraticCurveTo(tx - len * 0.17, -deep * (0.72 + wag), tx - len * 0.21, -deep * 0.92);
  ctx.quadraticCurveTo(tx - len * 0.1, -deep * 0.1, tx - len * 0.13, 0);
  ctx.quadraticCurveTo(tx - len * 0.1, deep * 0.1, tx - len * 0.21, deep * 0.92);
  ctx.quadraticCurveTo(tx - len * 0.17, deep * (0.72 - wag), tx, deep * 0.3);
  ctx.closePath();
  ctx.fill();
}

function dorsalFin(ctx, len, deep) {
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, -deep * 0.86);
  ctx.quadraticCurveTo(len * 0.04, -deep * 1.24, len * 0.22, -deep * 0.84);
  ctx.quadraticCurveTo(len * 0.02, -deep * 0.7, -len * 0.16, -deep * 0.86);
  ctx.fill();
}

function pectoralFin(ctx, len, deep, flap) {
  ctx.save();
  ctx.translate(len * 0.14, deep * 0.28);
  ctx.rotate(0.7 + flap * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, deep * 0.34, len * 0.07, deep * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintPattern(ctx, fish, len, deep, seed) {
  ctx.save();
  bodyPath(ctx, len, deep);
  ctx.clip();
  const rand = (n) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  if (fish.pattern === "bars") {
    ctx.fillStyle = "rgba(90,50,20,.45)";
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.34 + i * len * 0.17, -deep, len * 0.07, deep * 2);
  } else if (fish.pattern === "stripe") {
    ctx.fillStyle = "rgba(40,60,25,.55)";
    ctx.fillRect(-len / 2, -deep * 0.16, len, deep * 0.34);
  } else if (fish.pattern === "spots" || fish.pattern === "speckle") {
    ctx.fillStyle = fish.pattern === "spots" ? "rgba(240,240,200,.75)" : "rgba(60,50,50,.6)";
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc((rand(i) - 0.5) * len * 0.92, (rand(i + 40) - 0.5) * deep * 1.5,
        1.6 + rand(i + 80) * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === "scales") {
    ctx.strokeStyle = "rgba(90,60,25,.4)";
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 9; c++) {
        ctx.beginPath();
        ctx.arc(-len * 0.42 + c * len * 0.11 + (r % 2) * 5, -deep * 0.55 + r * deep * 0.36,
          len * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (fish.pattern === "patches") {
    ctx.fillStyle = "#e2692e";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse((rand(i + 7) - 0.5) * len * 0.8, (rand(i + 21) - 0.5) * deep,
        len * (0.1 + rand(i + 3) * 0.09), deep * 0.42, rand(i) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === "glowdots") {
    ctx.fillStyle = "#b8ffe9";
    ctx.shadowColor = "#7dfcd8";
    ctx.shadowBlur = 7;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.42 + i * len * 0.12, deep * 0.18, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === "plates") {
    ctx.fillStyle = "rgba(215,226,230,.55)";
    for (let i = 0; i < 6; i++) {
      const x = -len * 0.34 + i * len * 0.14;
      ctx.beginPath();
      ctx.moveTo(x, -deep * 0.34); ctx.lineTo(x + 6, -deep * 0.08); ctx.lineTo(x - 6, -deep * 0.08);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.arc(x + len * 0.05, deep * 0.24, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === "crescent") {
    ctx.fillStyle = "#f6e7b8";
    ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(len * 0.05, -deep * 0.1, deep * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = fish.body;
    ctx.beginPath(); ctx.arc(len * 0.05 + deep * 0.24, -deep * 0.22, deep * 0.38, 0, Math.PI * 2); ctx.fill();
  } else if (fish.pattern === "shine") {
    const g = ctx.createLinearGradient(0, -deep, 0, deep);
    g.addColorStop(0, "rgba(255,255,255,.85)");
    g.addColorStop(0.5, "rgba(255,255,255,.05)");
    g.addColorStop(1, "rgba(120,180,190,.5)");
    ctx.fillStyle = g;
    ctx.fillRect(-len / 2, -deep, len, deep * 2);
  }
  ctx.restore();
}

function whiskers(ctx, len, deep) {
  ctx.strokeStyle = "rgba(230,235,230,.85)";
  ctx.lineWidth = 1.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(len / 2 - 3, deep * 0.12 * side);
    ctx.quadraticCurveTo(len / 2 + len * 0.16, deep * 0.5 * side, len / 2 + len * 0.2, deep * 0.95 * side);
    ctx.stroke();
  }
}

function crownSpikes(ctx, len, deep) {
  ctx.fillStyle = "#e8b64c";
  for (let i = 0; i < 4; i++) {
    const x = len * 0.16 + i * len * 0.09;
    ctx.beginPath();
    ctx.moveTo(x, -deep * 0.72);
    ctx.lineTo(x + len * 0.035, -deep * 1.35);
    ctx.lineTo(x + len * 0.07, -deep * 0.72);
    ctx.closePath(); ctx.fill();
  }
}

// Draw one fish centred at (x, y), head pointing +x, `len` pixels long.
// `t` animates the tail; `seed` fixes the pattern so a fish keeps its spots.
export function drawFish(ctx, fish, x, y, len, t, seed = 1) {
  const deep = len * (fish.id === "eel" ? 0.11 : fish.id === "sturgeon" ? 0.2 : 0.26);
  const wag = Math.sin(t * 9 + seed) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fish.fin;
  tailFin(ctx, len, deep, wag);
  dorsalFin(ctx, len, deep);
  const grad = ctx.createLinearGradient(0, -deep, 0, deep);
  grad.addColorStop(0, fish.body);
  grad.addColorStop(0.62, fish.body);
  grad.addColorStop(1, fish.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, deep);
  ctx.fill();
  paintPattern(ctx, fish, len, deep, seed);
  ctx.fillStyle = fish.fin;
  pectoralFin(ctx, len, deep, Math.sin(t * 7 + seed));
  if (fish.pattern === "whiskers") whiskers(ctx, len, deep);
  if (fish.pattern === "crown") crownSpikes(ctx, len, deep);
  // Gill curve and eye: the two marks that make it read as a fish.
  ctx.strokeStyle = "rgba(30,40,40,.35)";
  ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.2, 0, deep * 0.72, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#16232a";
  ctx.beginPath(); ctx.arc(len * 0.36, -deep * 0.22, Math.max(2, len * 0.035), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.beginPath(); ctx.arc(len * 0.375, -deep * 0.3, Math.max(0.8, len * 0.013), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function fishLengthPx(kg) {
  return 46 + Math.min(150, Math.pow(kg, 0.42) * 62);
}
