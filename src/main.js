import { Story } from "../story.js";
import { approachFor, createWorld, homeStart, maps, nodes, trailNudgeAt, xz } from "./world.js";

const canvas = document.querySelector("#view");
const ui = document.querySelector("#ui");
const hud = document.querySelector("#hud");
const dialogue = document.querySelector("#dialogue");
const hint = document.querySelector("#hint");
const pad = document.querySelector("#pad");
const fadeEl = document.querySelector("#fade");
const world = createWorld(canvas);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const keys = {};
const robeColors = {
  light: 0xe2b83a,
  ice: 0x7ec8ea,
  fire: 0xe15a2a,
  earth: 0x6a8f45,
  water: 0x2f7ea8,
  air: 0xb7aadf,
};

let mode = "menu";
let play = null;
let mapId = "forest";
let hero = { x: 8, z: 43, yaw: 0 };
let segment = null;
let strafe = 0;
let pendingScene = null;
let fade = 0;
let fadeDir = 0;
let fadeNext = null;
let autoWalk = false;
let worldFlags = { frozen: false, doorGrow: 0 };
let lastTime = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

const touchPlay = window.matchMedia("(pointer: coarse), (max-width: 820px)");

function resize() {
  const view = window.visualViewport;
  world.resize(view ? view.width : window.innerWidth, view ? view.height : window.innerHeight);
}

function syncControls() {
  const showPad = mode === "walk" && !autoWalk && touchPlay.matches;
  pad.hidden = !showPad;
  if (mode !== "walk" || autoWalk) return;
  hint.hidden = showPad;
  hint.textContent = "Hold W to walk. A and D step aside.";
}

function showMenu(which) {
  mode = "menu";
  dialogue.hidden = true;
  dialogue.replaceChildren();
  hud.hidden = true;
  hint.hidden = true;
  syncControls();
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
      play = { character: heroCard, magic: null, flags: {}, scene: null };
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
  worldFlags = { frozen: false, doorGrow: 0 };
  mapId = "forest";
  const start = xz(homeStart.x, homeStart.y);
  hero = { x: start.x, z: start.z, yaw: 0.4 };
  strafe = 0;
  world.load("forest");
  ui.hidden = true;
  ui.replaceChildren();
  hud.hidden = false;
  updateHud();
  goTo("forest");
}

function updateHud() {
  hud.replaceChildren(
    el("strong", null, maps[mapId].name),
    el("span", null, play.character.name + " · " + play.magic.name + " · " + play.character.kind),
  );
}

function goTo(sceneId) {
  const node = nodes[sceneId];
  if (!node) throw new Error("No place for " + sceneId);
  pendingScene = sceneId;
  if (sceneId === "human-door") worldFlags.doorGrow = 0;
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
    hint.hidden = true;
    autoWalk = false;
    syncControls();
    const sky = maps[node.map].sky.toString(16).padStart(6, "0");
    fadeEl.style.background = "#" + sky;
    return;
  }
  const target = xz(node.x, node.y);
  const dist = Math.hypot(target.x - hero.x, target.z - hero.z);
  if (reduceMotion || dist < 0.8) {
    hero.x = target.x;
    hero.z = target.z;
    arrive();
    return;
  }
  segment = { x1: hero.x, z1: hero.z, x2: target.x, z2: target.z, progress: 0 };
  const dx = target.x - hero.x;
  const dz = target.z - hero.z;
  hero.yaw = Math.atan2(dx, dz);
  mode = "walk";
  hint.hidden = false;
  syncControls();
}

function arrive() {
  segment = null;
  strafe = 0;
  play.scene = pendingScene;
  mode = "talk";
  hint.hidden = true;
  syncControls();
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
  if (first && !touchPlay.matches) first.focus({ preventScroll: true });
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
  const node = nodes[sceneId];
  mapId = node.map;
  const entrance = approachFor(sceneId);
  const point = xz(entrance.x, entrance.y);
  const target = xz(node.x, node.y);
  hero.x = point.x;
  hero.z = point.z;
  hero.yaw = Math.atan2(target.x - point.x, target.z - point.z);
  world.load(mapId);
  updateHud();
}

function updateWalk(dt) {
  const forward = autoWalk ? 1 : (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const side = autoWalk ? 0 : (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const length = Math.max(0.001, Math.hypot(segment.x2 - segment.x1, segment.z2 - segment.z1));
  segment.progress = clamp(segment.progress + (forward * 8 * dt) / length, 0, 1);
  strafe = clamp(strafe + side * 3.5 * dt, -2.4, 2.4);
  const px = segment.x1 + (segment.x2 - segment.x1) * segment.progress;
  const pz = segment.z1 + (segment.z2 - segment.z1) * segment.progress;
  const yaw = Math.atan2(segment.x2 - segment.x1, segment.z2 - segment.z1);
  const paved = mapId === "sun" || mapId === "kingdom";
  const nudge = trailNudgeAt(px, pz, paved);
  const perpX = Math.cos(yaw);
  const perpZ = -Math.sin(yaw);
  const ahead = Math.min(1, segment.progress + 0.035);
  const ax = segment.x1 + (segment.x2 - segment.x1) * ahead;
  const az = segment.z1 + (segment.z2 - segment.z1) * ahead;
  const aheadNudge = trailNudgeAt(ax, az, paved);
  const nx = px + perpX * nudge;
  const nz = pz + perpZ * nudge;
  hero.yaw = Math.atan2(ax + perpX * aheadNudge - nx, az + perpZ * aheadNudge - nz);
  hero.x = nx + perpX * strafe;
  hero.z = nz + perpZ * strafe;
  if (segment.progress >= 1) {
    autoWalk = false;
    arrive();
  }
}

function updateFade(dt) {
  fade += fadeDir * dt * 0.7;
  if (fadeDir > 0 && fade >= 1) {
    fade = 1;
    switchMap(fadeNext);
    fadeDir = -1;
  } else if (fadeDir < 0 && fade <= 0) {
    fade = 0;
    fadeDir = 0;
    const node = nodes[pendingScene];
    const target = xz(node.x, node.y);
    const dist = Math.hypot(target.x - hero.x, target.z - hero.z);
    if (reduceMotion || dist < 1.2) {
      hero.x = target.x;
      hero.z = target.z;
      arrive();
    } else {
      segment = { x1: hero.x, z1: hero.z, x2: target.x, z2: target.z, progress: 0 };
      autoWalk = true;
      mode = "walk";
      hint.hidden = true;
      syncControls();
    }
  }
  const eased = fade * fade * (3 - 2 * fade);
  fadeEl.style.opacity = String(clamp(eased, 0, 1));
}

function appearance() {
  return {
    robe: play && play.magic ? robeColors[play.magic.id] : 0xe2b83a,
    character: play && play.character ? play.character.id : "zoey",
    seashell: !!(play && play.flags && play.flags.seashell),
    carrying: !!(play && (play.scene === "carry" || pendingScene === "carry")),
  };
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
  if (hero && mapId === "forest" && (pendingScene === "human-door" || (play && play.scene === "human-door"))) {
    const doorPoint = xz(500, 430);
    const doorDist = Math.hypot(hero.x - doorPoint.x, hero.z - doorPoint.z);
    if (doorDist < 24 || (play && play.scene === "human-door")) {
      worldFlags.doorGrow = reduceMotion ? 1 : Math.min(1, (worldFlags.doorGrow || 0) + dt * 0.48);
    }
  }
  const look = appearance();
  world.update({
    time: time / 1000,
    dt,
    flags: worldFlags,
    scene: play ? play.scene : null,
    pending: pendingScene,
    hero,
    showHero: mode !== "menu",
    moving: mode === "walk" && (keys.KeyW || keys.ArrowUp || keys.KeyS || keys.ArrowDown),
    snap: mode === "fade",
    ...look,
  });
  requestAnimationFrame(frame);
}

window.addEventListener("resize", resize);
if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
touchPlay.addEventListener("change", syncControls);

pad.querySelectorAll("button").forEach((button) => {
  const code = button.dataset.key;
  const held = new Set();
  const press = (event) => {
    event.preventDefault();
    held.add(event.pointerId);
    keys[code] = true;
    try { button.setPointerCapture(event.pointerId); } catch (error) { /* pointer already gone */ }
  };
  const release = (event) => {
    if (!held.has(event.pointerId)) return;
    held.delete(event.pointerId);
    if (held.size === 0) keys[code] = false;
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach((code) => {
    keys[code] = false;
  });
});
window.addEventListener("keydown", (event) => {
  keys[event.code] = true;
  if (mode === "walk" && event.code.startsWith("Arrow")) event.preventDefault();
  if (mode !== "talk") return;
  const number = Number(event.key);
  if (!number) return;
  const button = dialogue.querySelector('button[data-index="' + number + '"]');
  if (button) button.click();
});
window.addEventListener("keyup", (event) => {
  keys[event.code] = false;
});

syncControls();
resize();
world.load("forest");
showMenu("title");
requestAnimationFrame(frame);
