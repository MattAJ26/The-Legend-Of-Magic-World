function mulberry32(seed) {
  let a = seed;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const maps = {
  forest: { id: "forest", name: "Crystal Forest", width: 2400, height: 1500 },
  swamp: { id: "swamp", name: "Glitter Swamp", width: 2200, height: 1400 },
  glitterforest: { id: "glitterforest", name: "Glitter Forest", width: 1800, height: 1200 },
  ocean: { id: "ocean", name: "Light Ocean", width: 3000, height: 1600 },
  sun: { id: "sun", name: "Sun City", width: 2400, height: 1400 },
  kingdom: { id: "kingdom", name: "Ocean Kingdom", width: 1600, height: 1200 },
};

const nodes = {
  forest: { map: "forest", x: 420, y: 760 },
  "forest-after": { map: "forest", x: 980, y: 700 },
  "forest-return": { map: "forest", x: 520, y: 820 },
  "forest-healed": { map: "forest", x: 680, y: 760 },
  "forest-dust": { map: "forest", x: 1280, y: 640 },
  "forest-dusted": { map: "forest", x: 1680, y: 760 },
  "ice-elves": { map: "forest", x: 860, y: 480 },
  "home-saved": { map: "forest", x: 1120, y: 460 },
  "ice-kingdom": { map: "forest", x: 1120, y: 520 },
  "human-door": { map: "forest", x: 560, y: 380 },
  swamp: { map: "swamp", x: 360, y: 720 },
  "frog-swamp": { map: "swamp", x: 900, y: 620 },
  "swamp-return": { map: "swamp", x: 480, y: 980 },
  "swamp-tricksters": { map: "swamp", x: 1300, y: 680 },
  "swamp-cheer": { map: "swamp", x: 1760, y: 760 },
  "false-foxy": { map: "swamp", x: 1100, y: 460 },
  "glitter-forest": { map: "glitterforest", x: 980, y: 640 },
  shore: { map: "ocean", x: 420, y: 420 },
  carry: { map: "ocean", x: 1400, y: 860 },
  directions: { map: "ocean", x: 2460, y: 1180 },
  frog: { map: "ocean", x: 760, y: 300 },
  "mermaid-again": { map: "ocean", x: 1080, y: 640 },
  signs: { map: "ocean", x: 340, y: 1080 },
  kingdom: { map: "kingdom", x: 860, y: 640 },
  "sun-city": { map: "sun", x: 420, y: 700 },
  "sun-alley": { map: "sun", x: 1180, y: 640 },
  "sun-clear": { map: "sun", x: 1960, y: 760 },
  "sun-tricked": { map: "sun", x: 1560, y: 920 },
};

const homeStart = { map: "forest", x: 160, y: 860 };

function scatter(mapId, count, pad) {
  const map = maps[mapId];
  const rand = mulberry32(mapId.length * 997 + count * 13);
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push({
      x: pad + rand() * (map.width - pad * 2),
      y: pad + rand() * (map.height - pad * 2),
      s: 0.7 + rand() * 0.8,
      spin: rand() * Math.PI,
      kind: Math.floor(rand() * 4),
    });
  }
  return items;
}

const scenery = {
  forest: {
    trees: scatter("forest", 48, 90),
    crystals: scatter("forest", 22, 120),
    flowers: scatter("forest", 110, 40),
    ferns: scatter("forest", 54, 50),
    mushrooms: scatter("forest", 26, 60),
    logs: scatter("forest", 10, 140),
    stones: scatter("forest", 28, 70),
    bushes: scatter("forest", 16, 100),
  },
  swamp: {
    pools: scatter("swamp", 16, 110),
    reeds: scatter("swamp", 70, 30),
    pads: scatter("swamp", 28, 70),
    sparkles: scatter("swamp", 260, 16),
    moss: scatter("swamp", 30, 40),
    stones: scatter("swamp", 14, 80),
  },
  glitterforest: {
    trees: scatter("glitterforest", 34, 80),
    bushes: scatter("glitterforest", 24, 60),
    flowers: scatter("glitterforest", 64, 40),
    sparkles: scatter("glitterforest", 90, 20),
    mushrooms: scatter("glitterforest", 18, 50),
  },
  ocean: {
    dunes: scatter("ocean", 16, 80).map((dune) => ({ ...dune, y: 140 + (dune.y % 300) })),
    shells: scatter("ocean", 42, 40).map((shell) => ({ ...shell, y: 430 + (shell.y % 560) })),
    driftwood: scatter("ocean", 10, 100).map((wood) => ({ ...wood, y: 560 + (wood.y % 420) })),
    rocks: scatter("ocean", 16, 80).map((rock) => ({ ...rock, y: 180 + (rock.y % 420) })),
    stars: scatter("ocean", 96, 24).map((star, index) => ({
      ...star,
      y: index < 28 ? 1096 + (star.y % 90) : 1120 + (star.y % 450),
      s: index < 28 ? 0.9 + star.s * 0.35 : 0.45 + star.s * 0.4,
    })),
    starfish: scatter("ocean", 26, 40).map((item) => ({ ...item, y: 340 + (item.y % 700) })),
    tidepools: scatter("ocean", 9, 120).map((item) => ({ ...item, y: 520 + (item.y % 460) })),
    pebbles: scatter("ocean", 48, 20).map((item) => ({ ...item, y: 280 + (item.y % 760) })),
  },
  sun: {
    buildings: [180, 520, 860, 1240, 1600, 1980].map((x, i) => ({
      x,
      y: i % 2 === 0 ? 430 : 980,
      w: 160 + (i % 3) * 24,
      h: 200 + (i % 4) * 30,
    })),
    banners: scatter("sun", 18, 50),
    pots: scatter("sun", 16, 70),
    lanterns: [240, 480, 760, 1040, 1320, 1640, 1900].map((x, i) => ({ x, y: i % 2 ? 600 : 820 })),
  },
  kingdom: {
    towers: [260, 520, 980, 1280].map((x, i) => ({ x, y: 380 + (i % 2) * 300, h: 210 + i * 24 })),
    coral: scatter("kingdom", 34, 40),
    seaweed: scatter("kingdom", 28, 30),
    pearls: scatter("kingdom", 22, 50),
    anemones: scatter("kingdom", 14, 60),
  },
};

function drawGround(ctx, map, time, frozen) {
  const width = map.width;
  const height = map.height;
  if (map.id === "forest") {
    ctx.fillStyle = frozen ? "#d7e7f0" : "#174a2e";
    ctx.fillRect(0, 0, width, height);
    const patches = frozen ? ["#e7f3f8", "#f4fbff", "#c5dbe8"] : ["#22643a", "#2f7a48", "#143e28", "#3d8a52"];
    for (let i = 0; i < 140; i += 1) {
      ctx.fillStyle = patches[i % patches.length];
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse((i * 97) % width, (i * 53) % height, 22 + (i % 5) * 8, 10 + (i % 4) * 4, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 160; i += 1) {
      drawTuft(ctx, (i * 149) % width, (i * 87) % height, frozen ? "#f7fbff" : "#1d5c34");
    }
    ctx.strokeStyle = frozen ? "#f7fbff" : "#c6a15a";
    ctx.lineWidth = 58;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(80, 900);
    ctx.lineTo(420, 760);
    ctx.lineTo(980, 700);
    ctx.lineTo(1680, 760);
    ctx.moveTo(860, 700);
    ctx.lineTo(860, 460);
    ctx.lineTo(560, 380);
    ctx.stroke();
    ctx.strokeStyle = frozen ? "#ffffff" : "#e6d2a2";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = frozen ? "rgba(255,255,255,0.7)" : "rgba(120, 80, 40, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 16]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (map.id === "swamp") {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#1a2614");
    grad.addColorStop(0.5, "#2a3820");
    grad.addColorStop(1, "#3e4a22");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    const muds = ["#243018", "#4a3a22", "#2c4a28", "#5a6840", "#1e2418"];
    for (let i = 0; i < 160; i += 1) {
      ctx.fillStyle = muds[i % muds.length];
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse((i * 131) % width, (i * 89) % height, 26 + (i % 6) * 10, 12 + (i % 4) * 5, i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#5c4630";
    ctx.lineWidth = 70;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(120, 760);
    ctx.lineTo(360, 720);
    ctx.lineTo(1100, 500);
    ctx.lineTo(1760, 760);
    ctx.stroke();
    ctx.strokeStyle = "#8a6a42";
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 220, 150, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 14]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (map.id === "glitterforest") {
    ctx.fillStyle = "#163e2e";
    ctx.fillRect(0, 0, width, height);
    const greens = ["#1f5a38", "#2f7a48", "#245c34", "#3d8a4a"];
    for (let i = 0; i < 90; i += 1) {
      ctx.fillStyle = greens[i % greens.length];
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.ellipse((i * 130) % width, (i * 90) % height, 36 + (i % 4) * 8, 16, i * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 80; i += 1) {
      drawTuft(ctx, (i * 157) % width, (i * 91) % height, "#2f8a4e");
    }
    ctx.strokeStyle = "#c6a15a";
    ctx.lineWidth = 48;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(200, 700);
    ctx.lineTo(980, 640);
    ctx.lineTo(1500, 760);
    ctx.stroke();
    ctx.strokeStyle = "#ffe08a";
    ctx.lineWidth = 8;
    ctx.stroke();
  } else if (map.id === "ocean") {
    ctx.fillStyle = "#e7c98a";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#f3ddb0";
    for (let i = 0; i < 28; i += 1) {
      ctx.beginPath();
      ctx.ellipse((i * 190) % width, 180 + (i % 5) * 48, 80, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 70; i += 1) {
      drawTuft(ctx, (i * 173) % width, 180 + (i % 9) * 48, "#8a9a48");
    }
    ctx.strokeStyle = "rgba(186, 142, 78, 0.55)";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(260, 520);
    ctx.lineTo(420, 430);
    ctx.lineTo(1400, 860);
    ctx.lineTo(2460, 1120);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 236, 196, 0.45)";
    ctx.lineWidth = 4;
    ctx.setLineDash([3, 16]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#d7b56a";
    ctx.fillRect(0, 960, width, 130);
    ctx.fillStyle = "rgba(180, 140, 70, 0.35)";
    for (let i = 0; i < 18; i += 1) {
      ctx.beginPath();
      ctx.ellipse(80 + i * 170, 1000 + (i % 3) * 24, 50, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const water = ctx.createLinearGradient(0, 1000, 0, height);
    water.addColorStop(0, "#2a8eb4");
    water.addColorStop(0.4, "#14607e");
    water.addColorStop(1, "#071424");
    ctx.fillStyle = water;
    ctx.fillRect(0, 1080, width, height);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath();
    for (let x = 0; x <= width; x += 18) {
      const wave = Math.sin(x * 0.04 + time * 1.6) * 6;
      if (x === 0) ctx.moveTo(x, 1074 + wave);
      else ctx.lineTo(x, 1074 + wave);
    }
    ctx.lineTo(width, 1100);
    ctx.lineTo(0, 1100);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      const y = 1140 + i * 58;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const wave = Math.sin(x * 0.02 + time * 1.5 + i) * 7;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  } else if (map.id === "sun") {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#f6b15a");
    grad.addColorStop(1, "#a34912");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255, 220, 150, 0.25)";
    for (let i = 0; i < 40; i += 1) {
      ctx.beginPath();
      ctx.ellipse((i * 160) % width, (i * 97) % height, 50, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f3d7a2";
    ctx.fillRect(40, 640, width - 80, 150);
    ctx.strokeStyle = "#e7c48a";
    ctx.lineWidth = 2;
    for (let y = 648; y < 790; y += 22) {
      ctx.beginPath();
      const shift = (y / 22) % 2 === 0 ? 0 : 14;
      for (let x = 40 + shift; x < width; x += 28) {
        ctx.strokeRect(x, y, 24, 16);
      }
    }
    ctx.fillStyle = "#ffe08a";
    ctx.beginPath();
    ctx.arc(1180, 710, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e08a1e";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1180 + Math.cos(angle) * 32, 710 + Math.sin(angle) * 32);
      ctx.lineTo(1180 + Math.cos(angle) * 44, 710 + Math.sin(angle) * 44);
      ctx.stroke();
    }
  } else if (map.id === "kingdom") {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#14648a");
    grad.addColorStop(1, "#07182c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 2;
    for (let y = 40; y < height; y += 36) {
      ctx.beginPath();
      for (let x = 0; x <= width; x += 28) {
        const wave = Math.sin(x * 0.03 + time + y) * 4;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    for (let i = 0; i < 30; i += 1) {
      const rise = ((time * 20 + i * 40) % (height + 40)) - 20;
      ctx.beginPath();
      ctx.arc((i * 97) % width, rise, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#d9c4a0";
    ctx.beginPath();
    ctx.ellipse(width / 2, 640, width * 0.38, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#efe0c4";
    ctx.beginPath();
    ctx.ellipse(width / 2, 632, width * 0.22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTuft(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 4, y - 8);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 1, y - 11);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 5, y - 7);
  ctx.stroke();
}

function drawTree(ctx, tree, frozen, glitter) {
  ctx.save();
  ctx.translate(tree.x, tree.y);
  ctx.scale(tree.s, tree.s);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath();
  ctx.ellipse(0, 18, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5c3b22";
  ctx.fillRect(-7, -8, 14, 34);
  ctx.fillStyle = frozen ? "#f4fbff" : glitter ? "#8dca6a" : "#1f6a3c";
  ctx.beginPath();
  ctx.arc(0, -18, 26, 0, Math.PI * 2);
  ctx.arc(-16, -4, 16, 0, Math.PI * 2);
  ctx.arc(16, -6, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = frozen ? "#ffffff" : glitter ? "#d7f0a8" : "#2f8a4e";
  ctx.beginPath();
  ctx.arc(-4, -24, 10, 0, Math.PI * 2);
  ctx.fill();
  if (glitter) {
    ctx.fillStyle = "#ffe08a";
    ctx.fillRect(-6, -20, 3, 3);
    ctx.fillRect(8, -8, 3, 3);
  }
  ctx.restore();
}

function drawCrystal(ctx, crystal, frozen) {
  ctx.save();
  ctx.translate(crystal.x, crystal.y);
  ctx.rotate(crystal.spin || 0);
  ctx.scale(crystal.s || 1, crystal.s || 1);
  ctx.fillStyle = frozen ? "rgba(186, 224, 245, 0.95)" : "rgba(186, 140, 255, 0.95)";
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(14, 0);
  ctx.lineTo(0, 28);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(5, -2);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFlower(ctx, flower) {
  const colors = ["#f4d35e", "#e7a0c4", "#ffffff", "#c9b6ff", "#ff8a5b"];
  ctx.strokeStyle = "#245c34";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(flower.x, flower.y + 9);
  ctx.lineTo(flower.x, flower.y);
  ctx.moveTo(flower.x, flower.y + 5);
  ctx.lineTo(flower.x - 4, flower.y + 7);
  ctx.moveTo(flower.x, flower.y + 4);
  ctx.lineTo(flower.x + 4, flower.y + 6);
  ctx.stroke();
  ctx.fillStyle = colors[flower.kind % colors.length];
  for (let i = 0; i < 5; i += 1) {
    const angle = (flower.spin || 0) + (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(flower.x + Math.cos(angle) * 3.4, flower.y + Math.sin(angle) * 3.4, 2.6, 1.5, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath();
  ctx.arc(flower.x, flower.y, 1.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawFern(ctx, fern) {
  ctx.strokeStyle = "#1e5a34";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fern.x, fern.y);
  ctx.lineTo(fern.x, fern.y - 14);
  ctx.moveTo(fern.x, fern.y - 4);
  ctx.lineTo(fern.x - 7, fern.y - 10);
  ctx.moveTo(fern.x, fern.y - 8);
  ctx.lineTo(fern.x + 7, fern.y - 14);
  ctx.stroke();
}

function drawMushroom(ctx, mushroom) {
  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(mushroom.x, mushroom.y - 6, 3, 8);
  ctx.fillStyle = mushroom.kind % 2 === 0 ? "#c4475a" : "#f2d48a";
  ctx.beginPath();
  ctx.ellipse(mushroom.x + 1, mushroom.y - 7, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLog(ctx, log) {
  ctx.save();
  ctx.translate(log.x, log.y);
  ctx.rotate(log.spin);
  ctx.fillStyle = "#6b4423";
  ctx.fillRect(-18, -5, 36, 10);
  ctx.fillStyle = "#c4a574";
  ctx.beginPath();
  ctx.arc(16, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPool(ctx, pool, time) {
  const rx = 42 * pool.s;
  const ry = 20 * pool.s;
  ctx.fillStyle = "rgba(20, 40, 28, 0.45)";
  ctx.beginPath();
  ctx.ellipse(pool.x + 4, pool.y + 4, rx, ry, pool.spin, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#245848";
  ctx.beginPath();
  ctx.ellipse(pool.x, pool.y, rx, ry, pool.spin, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(120, 190, 170, 0.55)";
  ctx.beginPath();
  ctx.ellipse(pool.x - rx * 0.2, pool.y - ry * 0.25, rx * 0.45, ry * 0.35, pool.spin, 0, Math.PI * 2);
  ctx.fill();
  const glitter = 0.35 + Math.sin(time * 2 + pool.x) * 0.25;
  ctx.strokeStyle = "rgba(255, 220, 140, " + glitter + ")";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(pool.x, pool.y, rx * 0.72, ry * 0.55, pool.spin, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 240, 200, " + glitter + ")";
  ctx.fillRect(pool.x - 2, pool.y - 3, 3, 3);
  ctx.fillRect(pool.x + rx * 0.3, pool.y + 2, 2, 2);
  for (let i = 0; i < 6; i += 1) {
    const angle = time * 0.7 + i * 1.2 + pool.spin;
    drawGlint(
      ctx,
      pool.x + Math.cos(angle) * rx * 0.55,
      pool.y + Math.sin(angle) * ry * 0.55,
      2.5 + (i % 2),
      0.35 + Math.abs(Math.sin(time * 4 + i)) * 0.65,
      i % 2 ? "#ffd0ea" : "#fff6c4"
    );
  }
}

function drawGlint(ctx, x, y, size, alpha, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.28, -size * 0.28);
  ctx.lineTo(size, 0);
  ctx.lineTo(size * 0.28, size * 0.28);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.28, size * 0.28);
  ctx.lineTo(-size, 0);
  ctx.lineTo(-size * 0.28, -size * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStarCrystal(ctx, star, time) {
  const pulse = 0.4 + Math.abs(Math.sin(time * 2.4 + star.spin * 6 + star.x)) * 0.6;
  const size = (star.s || 1) * (8 + pulse * 6);
  ctx.save();
  ctx.translate(star.x, star.y);
  ctx.globalAlpha = 0.28 + pulse * 0.35;
  ctx.fillStyle = "#b9e4ff";
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = pulse > 0.7 ? "#fff4c4" : "#f4fbff";
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.32, 0);
  ctx.lineTo(0, size * 1.15);
  ctx.lineTo(-size * 0.32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-size * 1.4, 0);
  ctx.lineTo(size * 1.4, 0);
  ctx.moveTo(0, -size * 1.4);
  ctx.lineTo(0, size * 1.4);
  ctx.stroke();
  ctx.restore();
}

function drawReed(ctx, reed) {
  for (let i = 0; i < 3; i += 1) {
    const x = reed.x + (i - 1) * 5;
    const lean = (i - 1) * 3;
    ctx.strokeStyle = i === 1 ? "#7aa04a" : "#5a7a38";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, reed.y);
    ctx.quadraticCurveTo(x + 4 + lean, reed.y - 14, x + lean, reed.y - 24 - i * 2);
    ctx.stroke();
    ctx.fillStyle = i === 1 ? "#e6d2a2" : "#c6a15a";
    ctx.beginPath();
    ctx.ellipse(x + lean, reed.y - 26 - i * 2, 3, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBuilding(ctx, building) {
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(building.x + 10, building.y - 6, building.w, 14);
  ctx.fillStyle = "#f6e2b8";
  ctx.fillRect(building.x, building.y - building.h, building.w, building.h);
  ctx.fillStyle = "rgba(180, 120, 60, 0.18)";
  for (let y = building.y - building.h + 8; y < building.y - 20; y += 16) {
    ctx.fillRect(building.x, y, building.w, 2);
  }
  ctx.fillStyle = "#8a3d10";
  ctx.fillRect(building.x + building.w / 2 - 10, building.y - 36, 20, 36);
  ctx.fillStyle = "#f2d48a";
  ctx.beginPath();
  ctx.arc(building.x + building.w / 2 + 4, building.y - 18, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c45a1a";
  ctx.fillRect(building.x - 6, building.y - building.h + 18, building.w + 12, 10);
  ctx.fillStyle = "#a24a16";
  ctx.beginPath();
  ctx.moveTo(building.x - 12, building.y - building.h);
  ctx.lineTo(building.x + building.w / 2, building.y - building.h - 48);
  ctx.lineTo(building.x + building.w + 12, building.y - building.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e08a1e";
  ctx.fillStyle = "#fff4c4";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(building.x + building.w / 2, building.y - building.h + 40, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(building.x + building.w / 2 + Math.cos(angle) * 14, building.y - building.h + 40 + Math.sin(angle) * 14);
    ctx.lineTo(building.x + building.w / 2 + Math.cos(angle) * 20, building.y - building.h + 40 + Math.sin(angle) * 20);
    ctx.stroke();
  }
  ctx.fillStyle = "#9fd4ea";
  ctx.fillRect(building.x + 16, building.y - building.h + 78, 18, 20);
  ctx.fillRect(building.x + building.w - 34, building.y - building.h + 78, 18, 20);
  ctx.strokeStyle = "#8a3d10";
  ctx.strokeRect(building.x + 16, building.y - building.h + 78, 18, 20);
  ctx.strokeRect(building.x + building.w - 34, building.y - building.h + 78, 18, 20);
  ctx.fillStyle = "#6a8f45";
  ctx.fillRect(building.x + 8, building.y - 16, 22, 10);
  ctx.fillStyle = "#e7a0c4";
  ctx.beginPath();
  ctx.arc(building.x + 12, building.y - 16, 3, 0, Math.PI * 2);
  ctx.arc(building.x + 20, building.y - 18, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawStone(ctx, stone) {
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.beginPath();
  ctx.ellipse(stone.x + 2, stone.y + 3, 10 * stone.s, 6 * stone.s, stone.spin, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8d8478";
  ctx.beginPath();
  ctx.ellipse(stone.x, stone.y, 10 * stone.s, 6 * stone.s, stone.spin, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c4beb4";
  ctx.beginPath();
  ctx.ellipse(stone.x - 3, stone.y - 2, 4 * stone.s, 2 * stone.s, stone.spin, 0, Math.PI * 2);
  ctx.fill();
}

function drawStarfish(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin || 0);
  ctx.fillStyle = item.kind % 2 ? "#e07a5a" : "#e7a0c4";
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const outer = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const inner = outer + Math.PI / 5;
    const size = 8 * (item.s || 1);
    ctx.lineTo(Math.cos(outer) * size, Math.sin(outer) * size);
    ctx.lineTo(Math.cos(inner) * size * 0.4, Math.sin(inner) * size * 0.4);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBush(ctx, bush, glitter) {
  ctx.save();
  ctx.translate(bush.x, bush.y);
  ctx.scale(bush.s, bush.s);
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.beginPath();
  ctx.ellipse(2, 8, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = glitter ? "#3d9a55" : "#1f6a3c";
  ctx.beginPath();
  ctx.arc(-8, 0, 10, 0, Math.PI * 2);
  ctx.arc(8, 1, 11, 0, Math.PI * 2);
  ctx.arc(0, -4, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = glitter ? "#d7f0a8" : "#2f8a4e";
  ctx.beginPath();
  ctx.arc(-2, -6, 6, 0, Math.PI * 2);
  ctx.fill();
  const berries = glitter ? ["#ffe08a", "#f4b6dc", "#fff"] : ["#c4475a", "#f2d48a"];
  berries.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(-6 + index * 6, -2 + (index % 2) * 4, 2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawDoor(ctx, x, y) {
  ctx.fillStyle = "#4e3018";
  ctx.fillRect(x - 34, y - 86, 68, 100);
  ctx.fillStyle = "#f2d48a";
  ctx.fillRect(x - 22, y - 72, 44, 78);
  ctx.fillStyle = "#fff6d0";
  ctx.beginPath();
  ctx.arc(x + 10, y - 34, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 230, 160, 0.8)";
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 40, y - 96, 80, 116);
}

function drawSigns(ctx, x, y) {
  ["Crystal Forest", "Glitter Swamp", "Sun City"].forEach((label, index) => {
    const sx = x + (index - 1) * 42;
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(sx, y - 42, 5, 48);
    ctx.fillStyle = "#f4e2b8";
    ctx.fillRect(sx - 18, y - 58, 42, 18);
    ctx.fillStyle = "#8a3d10";
    ctx.font = "9px Nunito, sans-serif";
    ctx.fillText(label.split(" ")[0], sx - 14, y - 46);
  });
}

function drawFountain(ctx, x, y) {
  ctx.fillStyle = "#f6e2b8";
  ctx.beginPath();
  ctx.ellipse(x, y, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7ec8ea";
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 24, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e7eef2";
  ctx.fillRect(x - 4, y - 28, 8, 24);
}

function drawGate(ctx, x, y) {
  ctx.strokeStyle = "#ffe08a";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 36, y);
  ctx.lineTo(x - 36, y - 70);
  ctx.quadraticCurveTo(x, y - 110, x + 36, y - 70);
  ctx.lineTo(x + 36, y);
  ctx.stroke();
}

function actorsFor(mapId, time, flags) {
  const props = scenery[mapId];
  const actors = [];
  const add = (y, draw) => actors.push({ y, draw });

  if (mapId === "forest") {
    props.trees.forEach((tree) => add(tree.y, () => drawTree(ctxActor, tree, flags.frozen, false)));
    props.bushes.forEach((bush) => add(bush.y, () => drawBush(ctxActor, bush, false)));
    props.crystals.forEach((crystal) => add(crystal.y, () => drawCrystal(ctxActor, crystal, flags.frozen)));
    add(790, () => drawCrystal(ctxActor, { x: 520, y: 790, s: 1.7, spin: 0.2 }, flags.frozen));
    add(360, () => Sprites.person(ctxActor, { x: 800, y: 360, robe: "#d7e7f2", skin: "#e7f2f8", hair: "#f7fbff", hairStyle: "point", ears: true, cape: "#eaf6ff", staff: "ice", time }));
    add(430, () => Sprites.person(ctxActor, { x: 920, y: 430, robe: "#c5dbe8", skin: "#e7f2f8", hair: "#ffffff", hairStyle: "long", ears: true, cape: "#d5e8f4", staff: "ice", time }));
    add(400, () => Sprites.person(ctxActor, { x: 1040, y: 400, robe: "#b7d0e0", skin: "#d5e8f2", hair: "#eaf4fb", hairStyle: "point", ears: true, cape: "#eaf6ff", staff: "ice", time }));
    if (flags.doorVisible) {
      add(340, () => drawDoor(ctxActor, 560, 340));
      add(360, () => Sprites.person(ctxActor, { x: 470, y: 360, robe: "#6a8f45", skin: "#d7b08a", hair: "#2f5a32", hairStyle: "wild", ears: true, leaf: true, staff: "wood", time }));
      add(420, () => Sprites.person(ctxActor, { x: 660, y: 420, robe: "#8d6b4a", skin: "#f0c9a8", hair: "#4a3428", hairStyle: "long", satchel: true, time }));
    }
  } else if (mapId === "swamp") {
    add(600, () => Sprites.person(ctxActor, { x: 980, y: 600, robe: "#f4e2b8", skin: "#f0c9a8", hair: "#6b4423", hairStyle: "short", crown: true, trim: "#6ea84a", cape: "#3e6b45", time }));
    add(430, () => Sprites.dragon(ctxActor, 1180, 430, time));
    add(500, () => Sprites.person(ctxActor, { x: 1040, y: 500, robe: "#8d6b4a", skin: "#f0c9a8", hair: "#4a3428", hairStyle: "long", satchel: true, time }));
    [[1240, 640], [1380, 720], [1460, 600]].forEach(([x, y]) => {
      add(y, () => Sprites.person(ctxActor, { x, y, robe: "#e7c4ef", skin: "#f0c9a8", hair: "#f2d48a", hairStyle: "wild", grin: true, trim: "#ffe08a", cape: "#c47ad4", scale: 0.95, time }));
    });
    [[1680, 820], [1820, 700], [1900, 840], [1720, 660]].forEach(([x, y], index) => {
      add(y, () => Sprites.creature(ctxActor, x, y, time, index % 2 ? "#f2b6d8" : "#ffe08a"));
    });
  } else if (mapId === "glitterforest") {
    props.trees.forEach((tree) => add(tree.y, () => drawTree(ctxActor, tree, false, true)));
    props.bushes.forEach((bush) => add(bush.y, () => drawBush(ctxActor, bush, true)));
    add(580, () => Sprites.fox(ctxActor, 1080, 580));
    add(660, () => Sprites.person(ctxActor, { x: 900, y: 660, robe: "#8d6b4a", skin: "#f0c9a8", hair: "#4a3428", hairStyle: "long", satchel: true, time }));
    [[860, 540], [1120, 520], [1000, 480], [1160, 620]].forEach(([x, y]) => {
      add(y, () => Sprites.person(ctxActor, { x, y, robe: "#ffe08a", skin: "#fff6d8", hair: "#fff", hairStyle: "point", ears: true, wings: true, wing: "rgba(255, 230, 160, 0.92)", scale: 0.72, bob: 3, time }));
    });
  } else if (mapId === "ocean") {
    add(380, () => Sprites.mermaid(ctxActor, { x: 520, y: 380, time }));
    add(280, () => Sprites.frog(ctxActor, 820, 280, time));
    add(1040, () => drawSigns(ctxActor, 340, 1040));
  } else if (mapId === "sun") {
    props.buildings.forEach((building) => add(building.y, () => drawBuilding(ctxActor, building)));
    add(760, () => drawGate(ctxActor, 1960, 760));
    add(620, () => drawFountain(ctxActor, 1180, 620));
    add(760, () => Sprites.person(ctxActor, { x: 560, y: 760, robe: "#f6d98a", skin: "#f2c48a", hair: "#fff3c4", hairStyle: "short", sun: true, cape: "#e08a1e", scale: 1.85, time }));
    add(900, () => Sprites.person(ctxActor, { x: 860, y: 900, robe: "#e7b84a", skin: "#e7b07a", hair: "#ffe08a", hairStyle: "wild", sun: true, cape: "#c45a1a", scale: 1.7, time }));
    [[500, 560], [720, 600], [1500, 580], [1760, 820]].forEach(([x, y]) => {
      add(y, () => Sprites.person(ctxActor, { x, y, robe: "#ffe9a8", skin: "#fff1c9", hair: "#fff", hairStyle: "point", ears: true, wings: true, sun: true, scale: 0.72, bob: 3, time }));
    });
    add(560, () => Sprites.person(ctxActor, { x: 1320, y: 560, robe: "#f2c14e", skin: "#f0c9a8", hair: "#6b3a12", hairStyle: "wild", grin: true, sun: true, cape: "#c4477a", time }));
    add(590, () => Sprites.person(ctxActor, { x: 1100, y: 590, robe: "#d7eef8", skin: "#e7f4fb", hair: "#ffffff", hairStyle: "point", ears: true, staff: "ice", scale: 0.85, time }));
    add(610, () => Sprites.person(ctxActor, { x: 1260, y: 610, robe: "#3aa0c8", skin: "#b7e4f4", hair: "#7ec8ea", hairStyle: "long", trim: "#9ee0f2", scale: 0.85, time }));
  } else if (mapId === "kingdom") {
    props.towers.forEach((tower) => add(tower.y, () => {
      ctxActor.fillStyle = "#e7d3ae";
      ctxActor.fillRect(tower.x, tower.y - tower.h, 56, tower.h);
      ctxActor.fillStyle = "#f7ead0";
      for (let y = tower.y - tower.h + 16; y < tower.y - 20; y += 22) {
        ctxActor.fillRect(tower.x + 6, y, 44, 4);
      }
      ctxActor.fillStyle = "#7ec8ea";
      ctxActor.fillRect(tower.x + 10, tower.y - tower.h + 36, 12, 14);
      ctxActor.fillRect(tower.x + 34, tower.y - tower.h + 36, 12, 14);
      ctxActor.fillStyle = "#f3e2c0";
      ctxActor.beginPath();
      ctxActor.arc(tower.x + 28, tower.y - tower.h, 30, Math.PI, 0);
      ctxActor.fill();
      ctxActor.strokeStyle = "#e7c48a";
      ctxActor.lineWidth = 2;
      ctxActor.beginPath();
      ctxActor.arc(tower.x + 28, tower.y - tower.h, 16, Math.PI, 0);
      ctxActor.stroke();
      ctxActor.fillStyle = "rgba(255,255,255,0.9)";
      ctxActor.fillRect(tower.x + 25, tower.y - tower.h - 18, 6, 16);
    }));
    add(700, () => Sprites.mermaid(ctxActor, { x: 760, y: 700, time, hair: "#f2d48a" }));
    add(560, () => Sprites.mermaid(ctxActor, { x: 1040, y: 560, time, tail: "#3a7ea0", hair: "#7ec8ea", crown: false }));
  }
  return actors;
}

let ctxActor = null;

let meltCanvas = null;

function meltLayer(width, height) {
  if (!meltCanvas) meltCanvas = document.createElement("canvas");
  if (meltCanvas.width !== width || meltCanvas.height !== height) {
    meltCanvas.width = width;
    meltCanvas.height = height;
  }
  return meltCanvas;
}

function drawMeltRing(ctx, x, y, radius, time) {
  for (let i = 0; i < 28; i += 1) {
    const angle = (i / 28) * Math.PI * 2 + time * 0.4;
    const wobble = Math.sin(time * 3 + i) * 18;
    const px = x + Math.cos(angle) * (radius * 0.82 + wobble);
    const py = y + Math.sin(angle) * (radius * 0.82 + wobble);
    drawGlint(ctx, px, py, 4 + (i % 3), 0.45 + Math.abs(Math.sin(time * 5 + i)) * 0.5, i % 2 ? "#e7f6ff" : "#fff");
    ctx.fillStyle = "rgba(126, 200, 234, 0.8)";
    ctx.fillRect(px - 1, py + 6, 2, 6 + (i % 4));
  }
}

function paintMap(ctx, mapId, time, flags, hero) {
  const map = maps[mapId];
  const props = scenery[mapId];
  drawGround(ctx, map, time, flags.frozen);
  if (mapId === "forest") {
    props.stones.forEach((stone) => drawStone(ctx, stone));
    props.ferns.forEach((fern) => drawFern(ctx, fern));
    props.flowers.forEach((flower) => drawFlower(ctx, flower));
    props.mushrooms.forEach((mushroom) => drawMushroom(ctx, mushroom));
    props.logs.forEach((log) => drawLog(ctx, log));
  } else if (mapId === "swamp") {
    props.moss.forEach((moss) => {
      ctx.fillStyle = "rgba(90, 150, 70, 0.4)";
      ctx.beginPath();
      ctx.ellipse(moss.x, moss.y, 22 * moss.s, 10 * moss.s, moss.spin, 0, Math.PI * 2);
      ctx.fill();
    });
    props.stones.forEach((stone) => drawStone(ctx, stone));
    props.pools.forEach((pool) => drawPool(ctx, pool, time));
    [
      { x: 420, y: 860, s: 1.5, spin: 0.2 },
      { x: 860, y: 760, s: 1.7, spin: 0.6 },
      { x: 1240, y: 800, s: 1.9, spin: 0.15 },
      { x: 1520, y: 540, s: 1.35, spin: 1 },
      { x: 1760, y: 920, s: 1.6, spin: 0.4 },
      { x: 1080, y: 360, s: 1.25, spin: 0.8 },
    ].forEach((pool) => drawPool(ctx, pool, time));
    props.reeds.forEach((reed) => drawReed(ctx, reed));
    props.pads.forEach((pad) => {
      ctx.fillStyle = "#3f6a32";
      ctx.beginPath();
      ctx.ellipse(pad.x, pad.y, 16 * pad.s, 9 * pad.s, pad.spin, 0.4, Math.PI * 1.85);
      ctx.fill();
      ctx.strokeStyle = "#8fbf62";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.x - 6, pad.y);
      ctx.lineTo(pad.x + 8, pad.y - 2);
      ctx.stroke();
      if (pad.kind % 2 === 0) {
        ctx.fillStyle = "#f4b6dc";
        ctx.beginPath();
        ctx.arc(pad.x + 5, pad.y - 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff3c4";
        ctx.beginPath();
        ctx.arc(pad.x + 5, pad.y - 2, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const colors = ["#fff6c4", "#ffd0ea", "#ffffff", "#ffe08a"];
    props.sparkles.forEach((spark) => {
      const driftX = Math.sin(time * 0.8 + spark.spin) * 8;
      const driftY = ((time * 14 + spark.y) % 28) - 14;
      const twinkle = 0.3 + Math.abs(Math.sin(time * 3.2 + spark.spin * 4)) * 0.7;
      drawGlint(ctx, spark.x + driftX, spark.y + driftY, spark.kind % 3 === 0 ? 5 : 3, twinkle, colors[spark.kind]);
    });
    for (let i = 0; i < 180; i += 1) {
      const x = (i * 149) % map.width;
      const y = (i * 97) % map.height;
      const twinkle = 0.2 + Math.abs(Math.sin(time * 4 + i)) * 0.8;
      drawGlint(ctx, x + Math.sin(time + i) * 6, y, i % 4 === 0 ? 4 : 2.2, twinkle, colors[i % 4]);
    }
  } else if (mapId === "glitterforest") {
    props.flowers.forEach((flower) => drawFlower(ctx, flower));
    props.mushrooms.forEach((mushroom) => drawMushroom(ctx, mushroom));
    props.sparkles.forEach((spark) => {
      const twinkle = 0.35 + Math.sin(time * 4 + spark.x) * 0.45;
      ctx.fillStyle = spark.kind % 2 ? "rgba(255, 182, 214, " + twinkle + ")" : "rgba(255, 230, 150, " + twinkle + ")";
      ctx.fillRect(spark.x, spark.y, 3, 3);
    });
  } else if (mapId === "ocean") {
    props.dunes.forEach((dune) => {
      ctx.fillStyle = "#efd7a4";
      ctx.beginPath();
      ctx.ellipse(dune.x, dune.y, 50 * dune.s, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    props.rocks.forEach((rock) => {
      ctx.fillStyle = "#b7a48e";
      ctx.beginPath();
      ctx.ellipse(rock.x, rock.y, 16 * rock.s, 9 * rock.s, rock.spin, 0, Math.PI * 2);
      ctx.fill();
    });
    props.shells.forEach((shell) => {
      ctx.save();
      ctx.translate(shell.x, shell.y);
      ctx.rotate(shell.spin);
      ctx.fillStyle = shell.kind % 2 ? "#f7e7c8" : "#e7b7c4";
      ctx.beginPath();
      ctx.arc(0, 0, 7 * shell.s, Math.PI, 0);
      ctx.lineTo(0, 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(120, 80, 60, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-4, -6);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -7);
      ctx.moveTo(0, 0);
      ctx.lineTo(4, -6);
      ctx.stroke();
      ctx.restore();
    });
    props.pebbles.forEach((pebble) => {
      ctx.fillStyle = pebble.kind % 2 ? "#b7a48e" : "#8d8478";
      ctx.beginPath();
      ctx.ellipse(pebble.x, pebble.y, 4 * pebble.s, 2.4 * pebble.s, pebble.spin, 0, Math.PI * 2);
      ctx.fill();
    });
    props.tidepools.forEach((pool) => {
      const rx = 28 * pool.s;
      const ry = 12 * pool.s;
      ctx.fillStyle = "#c6a15a";
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, rx + 6, ry + 4, pool.spin, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a8eb4";
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, rx, ry, pool.spin, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(pool.x - rx * 0.2, pool.y - ry * 0.2, rx * 0.35, ry * 0.3, pool.spin, 0, Math.PI * 2);
      ctx.fill();
    });
    props.starfish.forEach((item) => drawStarfish(ctx, item));
    [
      { x: 640, y: 500, s: 0.55, spin: 0.4 },
      { x: 980, y: 680, s: 0.42, spin: 1.1 },
      { x: 1560, y: 920, s: 0.5, spin: 0.2 },
      { x: 2140, y: 1040, s: 0.48, spin: 0.7 },
    ].forEach((crystal) => drawCrystal(ctx, crystal, false));
    props.driftwood.forEach((wood) => drawLog(ctx, wood));
    props.stars.forEach((star) => drawStarCrystal(ctx, star, time));
    for (let i = 0; i < 220; i += 1) {
      const x = (i * 137) % map.width;
      const y = 1092 + ((i * 71) % (map.height - 1110));
      const twinkle = 0.15 + Math.abs(Math.sin(time * 2.2 + i * 0.7));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = i % 5 === 0 ? "#fff4c4" : "#f7fbff";
      const spec = i % 6 === 0 ? 3 : 1.6;
      ctx.fillRect(x, y, spec, spec);
    }
    ctx.globalAlpha = 1;
  } else if (mapId === "sun") {
    props.banners.forEach((banner) => {
      ctx.fillStyle = "#8a3d10";
      ctx.fillRect(banner.x, banner.y - 28, 3, 30);
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(banner.x + 3, banner.y - 26, 12, 16);
    });
    props.pots.forEach((pot) => {
      ctx.fillStyle = "#a24a16";
      ctx.beginPath();
      ctx.moveTo(pot.x, pot.y);
      ctx.lineTo(pot.x + 12, pot.y);
      ctx.lineTo(pot.x + 10, pot.y + 8);
      ctx.lineTo(pot.x + 2, pot.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#6a8f45";
      ctx.beginPath();
      ctx.arc(pot.x + 6, pot.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e7a0c4";
      ctx.beginPath();
      ctx.arc(pot.x + 3, pot.y - 2, 2, 0, Math.PI * 2);
      ctx.arc(pot.x + 8, pot.y - 1, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    props.lanterns.forEach((lantern) => {
      ctx.fillStyle = "#6b4423";
      ctx.fillRect(lantern.x, lantern.y - 34, 4, 38);
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(lantern.x - 4, lantern.y - 46, 12, 14);
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(lantern.x + 2, lantern.y - 39, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  } else if (mapId === "kingdom") {
    props.coral.forEach((coral) => {
      ctx.strokeStyle = coral.kind % 2 ? "#e7a0c4" : "#f2d48a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(coral.x, coral.y);
      ctx.lineTo(coral.x - 6, coral.y - 14);
      ctx.moveTo(coral.x, coral.y);
      ctx.lineTo(coral.x + 7, coral.y - 16);
      ctx.stroke();
    });
    props.seaweed.forEach((weed) => {
      ctx.strokeStyle = "#2f8f6a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(weed.x, weed.y);
      ctx.quadraticCurveTo(weed.x + 8, weed.y - 16, weed.x, weed.y - 30);
      ctx.stroke();
    });
    props.pearls.forEach((pearl) => {
      ctx.fillStyle = "#f7f3ea";
      ctx.beginPath();
      ctx.arc(pearl.x, pearl.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(pearl.x - 1, pearl.y - 1, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
    props.anemones.forEach((item) => {
      ctx.strokeStyle = item.kind % 2 ? "#e7a0c4" : "#f2d48a";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) {
        const angle = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(item.x, item.y);
        ctx.quadraticCurveTo(
          item.x + Math.cos(angle) * 8,
          item.y - 8,
          item.x + Math.cos(angle) * 10,
          item.y - 16
        );
        ctx.stroke();
      }
      ctx.fillStyle = item.kind % 2 ? "#c4477a" : "#e08a1e";
      ctx.beginPath();
      ctx.arc(item.x, item.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (flags.frozen && mapId === "forest") {
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fillRect(0, 0, map.width, map.height);
  }

  ctxActor = ctx;
  const actors = actorsFor(mapId, time, flags);
  if (hero) actors.push(hero);
  actors.sort((a, b) => a.y - b.y);
  actors.forEach((actor) => actor.draw());
}

function drawMap(ctx, mapId, time, flags, hero) {
  const thawing = mapId === "forest" && flags && typeof flags.thaw === "number" && flags.thaw < 1 && hero;
  if (!thawing) {
    paintMap(ctx, mapId, time, flags, hero);
    return;
  }
  const thawed = { frozen: false, doorVisible: flags.doorVisible, thaw: null };
  const frozen = { frozen: true, doorVisible: flags.doorVisible, thaw: null };
  paintMap(ctx, mapId, time, thawed, hero);
  const map = maps[mapId];
  const layer = meltLayer(map.width, map.height);
  const melt = layer.getContext("2d");
  melt.setTransform(1, 0, 0, 1, 0, 0);
  melt.clearRect(0, 0, map.width, map.height);
  paintMap(melt, mapId, time, frozen, null);
  const radius = 70 + flags.thaw * flags.thaw * 2800;
  const glow = melt.createRadialGradient(hero.x, hero.y, radius * 0.42, hero.x, hero.y, radius);
  glow.addColorStop(0, "rgba(0,0,0,1)");
  glow.addColorStop(0.72, "rgba(0,0,0,0.9)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  melt.globalCompositeOperation = "destination-out";
  melt.fillStyle = glow;
  melt.beginPath();
  melt.arc(hero.x, hero.y, radius, 0, Math.PI * 2);
  melt.fill();
  melt.globalCompositeOperation = "source-over";
  ctx.drawImage(layer, 0, 0);
  drawMeltRing(ctx, hero.x, hero.y, radius, time);
}

globalThis.World = {
  maps,
  nodes,
  homeStart,
  scenery,
  drawMap,
};
