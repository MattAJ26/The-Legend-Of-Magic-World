const canvas = document.querySelector("#view");
const ctx = canvas.getContext("2d");
const ui = document.querySelector("#ui");
const hud = document.querySelector("#hud");
const dialogue = document.querySelector("#dialogue");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const walkSpeed = 240;

let viewW = 1;
let viewH = 1;
let lastTime = 0;
let mode = "menu";
let menu = "title";
let play = null;
let mapId = "forest";
let hero = { x: World.homeStart.x, y: World.homeStart.y, facing: 1 };
let camera = { x: 0, y: 0 };
let path = [];
let pendingScene = null;
let fade = 0;
let fadeDir = 0;
let fadeNext = null;
let worldFlags = { frozen: false, doorVisible: false };
let moving = false;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function resize() {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(viewW * dpr);
  canvas.height = Math.floor(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function showMenu(which) {
  mode = "menu";
  menu = which;
  dialogue.hidden = true;
  dialogue.replaceChildren();
  hud.hidden = true;
  ui.hidden = false;
  ui.replaceChildren();
  if (which === "title") renderTitle();
  else if (which === "character") renderCharacters();
  else renderMagics();
}

function renderTitle() {
  const card = el("article", "card");
  card.append(
    el("p", "eyebrow", "A story of crystals, glitter, and suns"),
    el("h1", null, "The Legend of Magic World"),
    el("p", "lede", "Choose a hero. Choose a magic. Home is the Crystal Forest, and the journey starts there."),
  );
  const actions = el("div", "choices");
  const begin = el("button", "choice", "Begin");
  begin.type = "button";
  begin.addEventListener("click", () => showMenu("character"));
  actions.append(begin);
  card.append(actions);
  ui.append(card);
}

function renderCharacters() {
  const card = el("article", "card");
  card.append(
    el("p", "eyebrow", "The heroes"),
    el("h1", null, "Who walks into the Crystal Forest?"),
    el("p", "lede", "The names are already written. Pick one."),
  );
  const grid = el("div", "grid characters");
  Story.characters.forEach((heroCard) => {
    const button = el("button", "pick");
    button.type = "button";
    button.append(
      el("span", "pick-name", heroCard.name),
      el("span", "pick-meta", heroCard.kind + " · " + heroCard.subject + "/" + heroCard.object),
      el("span", "pick-blurb", heroCard.blurb),
    );
    button.addEventListener("click", () => {
      play = {
        character: heroCard,
        magic: null,
        flags: {},
        scene: null,
      };
      showMenu("magic");
    });
    grid.append(button);
  });
  card.append(grid);
  ui.append(card);
}

function renderMagics() {
  const card = el("article", "card");
  card.append(
    el("p", "eyebrow", play.character.name),
    el("h1", null, "What magic does " + play.character.name + " use?"),
    el("p", "lede", "Light, ice, fire, earth, water, or air. The path will answer it."),
  );
  const grid = el("div", "grid magics");
  Story.magics.forEach((magic) => {
    const button = el("button", "pick magic magic-" + magic.id);
    button.type = "button";
    button.append(
      el("span", "pick-name", magic.name),
      el("span", "pick-blurb", magic.blurb),
    );
    button.addEventListener("click", () => beginJourney(magic));
    grid.append(button);
  });
  card.append(grid);
  const back = el("button", "text-button", "Choose a different hero");
  back.type = "button";
  back.addEventListener("click", () => showMenu("character"));
  card.append(back);
  ui.append(card);
}

function beginJourney(magic) {
  play.magic = magic;
  play.flags = {};
  play.scene = null;
  worldFlags = { frozen: false, doorVisible: false };
  mapId = "forest";
  hero.x = World.homeStart.x;
  hero.y = World.homeStart.y;
  hero.facing = 1;
  snapCamera();
  ui.hidden = true;
  ui.replaceChildren();
  hud.hidden = false;
  updateHud();
  goTo("forest");
}

function updateHud() {
  const map = World.maps[mapId];
  hud.replaceChildren(
    el("strong", null, map.name),
    el("span", null, play.character.name + " · " + play.magic.name + " · " + play.character.kind),
  );
}

function goTo(sceneId) {
  const node = World.nodes[sceneId];
  if (!node) throw new Error("No place for " + sceneId);
  pendingScene = sceneId;
  if (sceneId === "human-door") worldFlags.doorVisible = true;
  if (sceneId === "ice-elves" || sceneId === "ice-kingdom") {
    worldFlags.frozen = true;
    worldFlags.thaw = null;
  }
  if (sceneId === "home-saved" && worldFlags.frozen && typeof worldFlags.thaw !== "number") {
    worldFlags.thaw = 0;
  }
  hideDialogue();
  if (node.map !== mapId) {
    fade = 0;
    fadeDir = 1;
    fadeNext = sceneId;
    mode = "fade";
    moving = false;
    return;
  }
  const dist = Math.hypot(node.x - hero.x, node.y - hero.y);
  if (reduceMotion || dist < 24) {
    hero.x = node.x;
    hero.y = node.y;
    arrive();
    return;
  }
  path = [{ x: node.x, y: node.y }];
  mode = "walk";
  moving = true;
}

function arrive() {
  moving = false;
  path = [];
  play.scene = pendingScene;
  mode = "talk";
  showDialogue();
  updateHud();
}

function hideDialogue() {
  dialogue.hidden = true;
  dialogue.replaceChildren();
}

function showDialogue() {
  const scene = Story.scenes[play.scene](play);
  dialogue.hidden = false;
  dialogue.replaceChildren();
  const panel = el("article", "panel");
  panel.append(el("p", "status", play.character.name + " · " + play.magic.name + " magic"));
  panel.append(el("h2", null, scene.title));
  const prose = el("div", "prose");
  scene.paragraphs.forEach((paragraph) => {
    prose.append(el("p", null, Story.fill(play, paragraph)));
  });
  panel.append(prose);
  const choices = el("div", "choices");
  scene.choices.forEach((choice, index) => {
    const button = el("button", "choice", Story.fill(play, choice.label));
    button.type = "button";
    button.addEventListener("click", () => choose(choice));
    button.dataset.index = String(index + 1);
    choices.append(button);
  });
  panel.append(choices);
  dialogue.append(panel);
  const first = panel.querySelector("button");
  if (first) first.focus({ preventScroll: true });
}

function choose(choice) {
  if (choice.apply) choice.apply(play);
  if (choice.next === "restart") {
    play = null;
    showMenu("title");
    return;
  }
  goTo(choice.next);
}

function switchMap(sceneId) {
  const node = World.nodes[sceneId];
  mapId = node.map;
  hero.x = node.x;
  hero.y = node.y;
  snapCamera();
  updateHud();
}

function snapCamera() {
  const map = World.maps[mapId];
  camera.x = clamp(hero.x - viewW / 2, 0, Math.max(0, map.width - viewW));
  camera.y = clamp(hero.y - viewH / 2, 0, Math.max(0, map.height - viewH));
}

function updateWalk(dt) {
  const point = path[0];
  const dx = point.x - hero.x;
  const dy = point.y - hero.y;
  const dist = Math.hypot(dx, dy);
  if (dx !== 0) hero.facing = dx < 0 ? -1 : 1;
  if (dist < 4) {
    hero.x = point.x;
    hero.y = point.y;
    path.shift();
    if (!path.length) arrive();
    return;
  }
  const step = Math.min(dist, walkSpeed * dt);
  hero.x += (dx / dist) * step;
  hero.y += (dy / dist) * step;
}

function updateFade(dt) {
  fade += fadeDir * dt * 1.8;
  if (fadeDir > 0 && fade >= 1) {
    fade = 1;
    switchMap(fadeNext);
    fadeDir = -1;
  } else if (fadeDir < 0 && fade <= 0) {
    fade = 0;
    fadeDir = 0;
    arrive();
  }
}

function updateCamera(dt) {
  const map = World.maps[mapId];
  let targetX = hero.x - viewW / 2;
  let targetY = hero.y - viewH / 2;
  if (mode === "menu") {
    targetX = 280 + Math.sin(lastTime * 0.00015) * 60;
    targetY = 420;
  }
  const maxX = Math.max(0, map.width - viewW);
  const maxY = Math.max(0, map.height - viewH);
  targetX = clamp(targetX, 0, maxX);
  targetY = clamp(targetY, 0, maxY);
  const follow = mode === "menu" ? 1 : Math.min(1, dt * 4);
  camera.x += (targetX - camera.x) * follow;
  camera.y += (targetY - camera.y) * follow;
}

function carryingMermaid() {
  return play && play.scene === "carry";
}

function drawHero(time) {
  const color = {
    light: "#e2b83a",
    ice: "#7ec8ea",
    fire: "#e15a2a",
    earth: "#6a8f45",
    water: "#2f7ea8",
    air: "#b7aadf",
  }[play && play.magic ? play.magic.id : "light"];
  const longHair = play && (play.character.id === "zoey" || play.character.id === "morgan");
  const carrying = carryingMermaid();
  const seconds = time / 1000;
  Sprites.person(ctx, {
    x: hero.x,
    y: hero.y,
    facing: hero.facing,
    time: seconds,
    bob: moving ? 2 : 0,
    robe: color,
    glow: play && play.flags && play.flags.seashell ? 0.55 : 0.28,
    hair: "#3a2a22",
    hairStyle: longHair ? "long" : "short",
    skin: "#f0c9a8",
    carry: carrying,
  });
  if (carrying) {
    ctx.save();
    ctx.translate(hero.x, hero.y - 18);
    ctx.scale(hero.facing, 1);
    ctx.rotate(0.65);
    Sprites.mermaid(ctx, {
      x: 18,
      y: 4,
      facing: 1,
      scale: 0.86,
      bob: 0,
      time: seconds,
    });
    ctx.restore();
  }
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
  lastTime = time;
  if (mode === "walk") updateWalk(dt);
  if (mode === "fade") updateFade(dt);
  if (typeof worldFlags.thaw === "number") {
    if (reduceMotion) {
      worldFlags.thaw = null;
      worldFlags.frozen = false;
    } else {
      worldFlags.thaw = Math.min(1, worldFlags.thaw + dt * 0.16);
      if (worldFlags.thaw >= 1) {
        worldFlags.thaw = null;
        worldFlags.frozen = false;
      }
    }
  }
  updateCamera(dt);

  ctx.clearRect(0, 0, viewW, viewH);
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  World.drawMap(ctx, mapId, time / 1000, worldFlags, mode === "menu" ? null : {
    x: hero.x,
    y: hero.y,
    draw: () => drawHero(time),
  });
  ctx.restore();

  if (fade > 0) {
    ctx.fillStyle = "rgba(8, 16, 20, " + fade + ")";
    ctx.fillRect(0, 0, viewW, viewH);
  }
  requestAnimationFrame(frame);
}

window.addEventListener("resize", () => {
  resize();
  if (mode !== "menu") snapCamera();
});

window.addEventListener("keydown", (event) => {
  if (mode !== "talk") return;
  const number = Number(event.key);
  if (!number) return;
  const button = dialogue.querySelector('button[data-index="' + number + '"]');
  if (button) button.click();
});

resize();
showMenu("title");
requestAnimationFrame(frame);
