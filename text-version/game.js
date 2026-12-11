const app = document.querySelector("#app");

let state;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function start() {
  state = {
    screen: "title",
    character: null,
    magic: null,
    flags: {},
    scene: null,
  };
  render();
}

function setPlace(place) {
  document.body.dataset.place = place;
}

function render() {
  app.replaceChildren();
  if (state.screen === "title") {
    renderTitle();
    return;
  }
  if (state.screen === "character") {
    renderCharacters();
    return;
  }
  if (state.screen === "magic") {
    renderMagics();
    return;
  }
  renderStory();
}

function renderTitle() {
  setPlace("title");
  app.dataset.screen = "title";
  delete app.dataset.scene;
  const card = el("article", "card");
  card.append(
    el("p", "eyebrow", "A story of crystals, glitter, and suns"),
    el("h1", "title", "The Legend of Magic World"),
    el("p", "lede", "Choose a hero. Choose a magic. Home is the crystal forest, and the journey starts there, then leads through the Glitter Swamp and the light ocean."),
  );
  const actions = el("div", "choices");
  const begin = el("button", "choice", "Begin");
  begin.type = "button";
  begin.addEventListener("click", () => {
    state.screen = "character";
    render();
  });
  actions.append(begin);
  card.append(actions);
  app.append(card);
}

function renderCharacters() {
  setPlace("title");
  app.dataset.screen = "character";
  delete app.dataset.scene;
  const card = el("article", "card");
  card.append(
    el("p", "eyebrow", "The heroes"),
    el("h1", "title", "Who walks into the forest?"),
    el("p", "lede", "The names are already written. Pick one."),
  );
  const grid = el("div", "grid characters");
  Story.characters.forEach((hero) => {
    const button = el("button", "pick");
    button.type = "button";
    button.append(
      el("span", "pick-name", hero.name),
      el("span", "pick-meta", hero.kind + " · " + hero.subject + "/" + hero.object),
      el("span", "pick-blurb", hero.blurb),
    );
    button.addEventListener("click", () => {
      state.character = hero;
      state.screen = "magic";
      render();
    });
    grid.append(button);
  });
  card.append(grid);
  app.append(card);
}

function renderMagics() {
  setPlace("title");
  app.dataset.screen = "magic";
  delete app.dataset.scene;
  const card = el("article", "card");
  card.append(
    el("p", "eyebrow", state.character.name),
    el("h1", "title", "What magic does " + state.character.name + " use?"),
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
    button.addEventListener("click", () => {
      state.magic = magic;
      state.flags = {};
      state.scene = "forest";
      state.screen = "story";
      render();
    });
    grid.append(button);
  });
  card.append(grid);
  const back = el("button", "text-button", "Choose a different hero");
  back.type = "button";
  back.addEventListener("click", () => {
    state.character = null;
    state.screen = "character";
    render();
  });
  card.append(back);
  app.append(card);
}

function renderStory() {
  const scene = Story.scenes[state.scene](state);
  setPlace(scene.place);
  app.dataset.screen = "story";
  app.dataset.scene = state.scene;
  const card = el("article", "card");
  const status = el(
    "p",
    "status",
    state.character.name + " · " + state.magic.name + " magic",
  );
  card.append(status, el("h1", "kicker", scene.title));
  const prose = el("div", "prose");
  scene.paragraphs.forEach((paragraph) => {
    prose.append(el("p", null, Story.fill(state, paragraph)));
  });
  card.append(prose);
  const choices = el("div", "choices");
  scene.choices.forEach((choice) => {
    const button = el("button", "choice", Story.fill(state, choice.label));
    button.type = "button";
    button.addEventListener("click", () => choose(choice));
    choices.append(button);
  });
  card.append(choices);
  app.append(card);
}

function choose(choice) {
  if (choice.apply) choice.apply(state);
  if (choice.next === "restart") {
    start();
    return;
  }
  state.scene = choice.next;
  state.screen = "story";
  render();
}

start();
