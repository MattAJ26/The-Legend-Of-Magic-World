const characters = [
  {
    id: "zoey",
    name: "Zoey",
    subject: "she",
    object: "her",
    possessive: "her",
    reflexive: "herself",
    blurb: "She listens for magic in ordinary trees.",
    kind: "witch",
  },
  {
    id: "dave",
    name: "Dave",
    subject: "he",
    object: "him",
    possessive: "his",
    reflexive: "himself",
    blurb: "He keeps a steady pace and a kind word.",
    kind: "warlock",
  },
  {
    id: "morgan",
    name: "Morgan",
    subject: "she",
    object: "her",
    possessive: "her",
    reflexive: "herself",
    blurb: "She goes first when the path splits.",
    kind: "witch",
  },
  {
    id: "lyis",
    name: "Lyis",
    subject: "he",
    object: "him",
    possessive: "his",
    reflexive: "himself",
    blurb: "He notices what the shine is hiding.",
    kind: "warlock",
  },
];

const magics = [
  { id: "light", name: "Light", blurb: "Shows the true path through a glare." },
  { id: "ice", name: "Ice", blurb: "Freezes a soft place so you can cross." },
  { id: "fire", name: "Fire", blurb: "Warms, firms, and keeps the wind off." },
  { id: "earth", name: "Earth", blurb: "Raises the ground to meet your feet." },
  { id: "water", name: "Water", blurb: "Parts, flows, and finds the sea." },
  { id: "air", name: "Air", blurb: "Lifts what is too heavy to carry alone." },
];

function hasCrystal(state) {
  return Boolean(state.flags.blessed || state.flags.attuned);
}

function isColdMagic(state) {
  return state.magic.id === "ice" || state.magic.id === "water";
}

function fill(state, text) {
  const hero = state.character;
  const magicName = state.magic ? state.magic.name : "";
  const tokens = [
    ["{Possessive}", capitalize(hero.possessive)],
    ["{possessive}", hero.possessive],
    ["{Subject}", capitalize(hero.subject)],
    ["{subject}", hero.subject],
    ["{reflexive}", hero.reflexive],
    ["{object}", hero.object],
    ["{Name}", hero.name],
    ["{name}", hero.name],
    ["{Magic}", magicName],
    ["{magic}", magicName.toLowerCase()],
    ["{kind}", hero.kind],
  ];
  return tokens.reduce((line, [token, value]) => line.split(token).join(value), text);
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function byMagic(state, lines) {
  const line = lines[state.magic.id];
  if (!line) {
    throw new Error("Missing line for " + state.magic.id);
  }
  return line;
}

function shellBoost(state, line) {
  if (!state.flags.seashell) return "";
  return line;
}

function crystalComfort(state) {
  if (state.flags.attuned) {
    return "The shard from the Crystal Forest hums with healing and with {magic}, a small steady light.";
  }
  if (state.flags.blessed) {
    return "The healing crystal from the forest glows warm, a small steady light.";
  }
  return "";
}

const swampCrossing = {
  light: "{Name} lets light pour from {possessive} hands. The glitter dims where it falls, and a true path shows through.",
  ice: "{Name} freezes the glitter into solid panes. {Subject} walks across them while they crackle softly.",
  fire: "{Name} warms a glittering crust until it firms into a walkway that holds {possessive} weight.",
  earth: "{Name} asks the ground to rise. A ridge of earth lifts out of the glitter, and {subject} follows it.",
  water: "{Name} moves like water. The glitter parts around {object} and closes again behind {object}.",
  air: "{Name} calls the air. It lifts {object} just above the glitter until the far side is under {possessive} feet.",
};

const carryLine = {
  light: "{Name} holds a little light ahead so the long beach does not all look the same. The star-crystals grow nearer one step at a time.",
  ice: "{Name} firms the loose sand with a sheet of ice, just thick enough to walk. The long way gets smoother underfoot.",
  fire: "Fire magic keeps the wind off the mermaid's scales. A small warmth stays in {possessive} shoulders while the beach stretches on.",
  earth: "{Name} raises a packed path over the soft sand. The walk is still long, but {possessive} feet stop sinking.",
  water: "Water magic tugs {object} toward the nearest surf, not the long drift along the foam.",
  air: "Air slips under the princess mermaid and takes some of her weight. {Name} still walks every step. The wave left her that far. {Possessive} arms do not give out.",
};

const cheerCreatures = {
  light: "{Name} lets a soft light fall so the glitter creatures can see the tricks are gone.",
  ice: "{Name} firms a cool path, and the glitter creatures come out without sinking.",
  fire: "A gentle warmth dries the tears in their glitter, and they creep closer.",
  earth: "{Name} raises a firm little island so the glitter creatures can sit together.",
  water: "{Name} opens a clear pool, and the glitter creatures wash the last tricks away.",
  air: "A breeze lifts the leftover glitter out of their eyes, and they blink up at {name}.",
};

const stopIce = {
  light: "{Name} shines a light through the freeze. The ice elves flinch, and the frost pulls back from the trees.",
  ice: "{Name} meets their ice with {possessive} own. {Possessive} ice is stronger here, at home, and it pushes theirs off the bark.",
  fire: "{Name} warms the trunks until the ice lets go. The elves step back from the heat.",
  earth: "{Name} asks the roots to rise. They break the ice, and the ground will not hold an elf's freeze.",
  water: "{Name} washes the frost off the crystals and the leaves, and the melt carries the cold away.",
  air: "{Name} calls a wind through the branches. It blows the freeze out of the forest.",
};

const leadSprites = {
  light: "Light marks a clear path to the gate, so the cold cannot hide in a corner.",
  fire: "Fire warms the street just enough that the sprites hurry toward the cooler air outside.",
  earth: "Earth lifts a low stone curb. Their frost and water stay in one ribbon that leads out.",
  air: "{Name} calls a breeze. It gathers the mist and guides the sprites toward the gate.",
};

const scenes = {
  forest(state) {
    return {
      place: "forest",
      title: "The Crystal Forest",
      paragraphs: [
        "{Name} starts at home. {Subject} is a {kind}. {Subject} looks human, but {subject} is not. The Crystal Forest is {possessive} home, which is why the journey begins here. It is a regular forest of oaks and pines, with crystals growing through the bark, the roots, and the moss.",
        "The crystals hum. One of them, clear as rain, pulses beside the path. Its light is healing magic. It can mend tired legs and small hurts.",
      ],
      choices: [
        { label: "Let the crystal heal you", next: "forest-after", apply: (s) => { s.flags.blessed = true; } },
        { label: "Touch the crystal with your {magic} magic", next: "forest-after", apply: (s) => { s.flags.attuned = true; } },
        { label: "Walk on", next: "forest-after", apply: (s) => { s.flags.hurried = true; } },
      ],
    };
  },

  "forest-after"(state) {
    let gift;
    if (state.flags.blessed) {
      gift = "The crystal's healing settles into {name}. Warmth knits the tiredness out of {possessive} legs. A small shard breaks free, and {subject} keeps it.";
    } else if (state.flags.attuned) {
      gift = "{Name} lays {possessive} {magic} magic against the crystal. The two lights twist together. Healing still spills out, tinted with {magic}. A shard comes away in {possessive} hand, humming with both lights.";
    } else {
      gift = "{Name} walks on. The crystals keep humming behind {object}.";
    }
    return {
      place: "forest",
      title: "The Crystal Forest",
      paragraphs: [
        gift,
        "The trees thin. Glitter dusts the ground ahead. The Glitter Swamp waits, shining hard enough to sting.",
      ],
      choices: [
        { label: "Enter the Glitter Swamp", next: "swamp" },
      ],
    };
  },

  swamp(state) {
    let eyes;
    if (hasCrystal(state)) {
      eyes = "The crystal shard clears the glitter from {possessive} eyes. The safe line through the shine is easy to see.";
    } else if (state.flags.hurried) {
      eyes = "Glitter sticks to {possessive} lashes. {Subject} did not take the forest's healing, and {subject} has to squint to find the way.";
    } else {
      eyes = "";
    }
    return {
      place: "swamp",
      title: "The Glitter Swamp",
      paragraphs: [
        "The Glitter Swamp is made of glitter. It sticks, shines, and shifts. Paths sink if you trust them.",
        byMagic(state, swampCrossing),
        eyes,
        "On the far side the glitter thins. Beyond it, a brightness like stars lies on the water.",
      ].filter(Boolean),
      choices: [
        { label: "Walk on to the light ocean", next: "shore" },
      ],
    };
  },

  shore() {
    return {
      place: "ocean",
      title: "The Light Ocean",
      paragraphs: [
        "The light ocean spreads out, dark and gentle. Crystals under the water shine like stars.",
        "The beach is wide. A big wave has been here. Foam and shining pebbles lie far up the sand, a long way from the sea.",
        "A princess mermaid lies among them. Sand scrapes her tail. She is lost. She needs to go back to her ocean kingdom, and she cannot get there alone.",
        "\"Please,\" she says. \"The wave carried me in. Will you help me?\"",
      ],
      choices: [
        { label: "Help the princess mermaid", next: "carry" },
        { label: "Leave her on the beach", next: "frog" },
      ],
    };
  },

  carry(state) {
    return {
      place: "ocean",
      title: "The Long Walk",
      paragraphs: [
        "{Name} lifts the princess mermaid. She is not heavy at first. Then the beach keeps going.",
        "She came in on a big wave, so the water is a long walk from here. Sand pulls at {possessive} boots. The star-crystals in the shallows still look small.",
        byMagic(state, carryLine),
        crystalComfort(state),
        hasCrystal(state) ? "" : "{Name} has no crystal to ease the walk. {Subject} keeps going anyway.",
      ].filter(Boolean),
      choices: [
        { label: "Carry her all the way to the water", next: "directions" },
      ],
    };
  },

  directions() {
    return {
      place: "ocean",
      title: "The Princess's Directions",
      paragraphs: [
        "At last the surf touches {possessive} ankles. The princess mermaid slides into the water and breathes as if she has come home.",
        "\"You carried me the whole way,\" she says. \"Follow the star-crystals that make a crown. They lead to my ocean kingdom.\"",
        "She looks back up the sand. \"If you go back, there are signs near the end of the beach. You can continue your journey from there.\"",
      ],
      choices: [
        { label: "Go back and continue your journey", next: "signs" },
        { label: "Follow her directions to the ocean kingdom", next: "kingdom" },
      ],
    };
  },

  kingdom(state) {
    const flourish = {
      light: "{Possessive} own light answers the crystals, and the gate shines brighter.",
      ice: "Frost laces the shell towers and does not melt.",
      fire: "Warm light runs along the water, and the merfolk laugh.",
      earth: "A path of smooth stone rises to meet the gate.",
      water: "The sea opens a clear road, and {name} walks it.",
      air: "A bubble of air carries {object} down among the towers.",
    };
    return {
      place: "ocean",
      title: "The Ocean Kingdom",
      paragraphs: [
        "{Name} follows the crown of star-crystals. They open into halls of light under the waves.",
        "The princess mermaid's kingdom is there: towers of shell and crystal, and a shore no wave can steal. She is home. She waves from the gate.",
        byMagic(state, flourish),
        "The princess mermaid presses a magic seashell into {possessive} hand. \"Take this,\" she says. The shell gives {possessive} {magic} magic a power boost. It feels stronger at once.",
      ],
      choices: [
        {
          label: "Go on to the Sun City",
          next: "sun-city",
          apply: (s) => { s.flags.seashell = true; },
        },
      ],
    };
  },

  frog() {
    return {
      place: "ocean",
      title: "A Frog Problem",
      paragraphs: [
        "{Name} turns away. The princess mermaid watches {object} go and does not call out again.",
        "Before {subject} reaches the dunes, something cold and damp hops onto the path. A frog wears a tiny bent crown. He will not move.",
        "This is the frog problem. The beach will not let {name} pass until the frog prince is helped.",
        "\"I need to be kissed,\" he says. \"That is the only way I can be a prince again. It has to be in the Glitter Swamp, or it will not work.\"",
      ],
      choices: [
        { label: "Take him to the Glitter Swamp", next: "frog-swamp" },
      ],
    };
  },

  "frog-swamp"() {
    return {
      place: "swamp",
      title: "The Glitter Swamp",
      paragraphs: [
        "{Name} carries the frog prince into the Glitter Swamp. Glitter sticks to his tiny crown. He looks around and nods.",
        "\"Here,\" he says. \"Kiss me here.\"",
        "{Name} kisses him. The glitter flares. Where the frog sat, a prince stands, tall now, his crown straight and shining.",
        "\"I am a prince again,\" he says. \"Thank you. The frog problem is over.\" The path out of the Glitter Swamp leads on toward the Sun City.",
      ],
      choices: [
        { label: "Continue on", next: "mermaid-again", apply: (s) => { s.flags.frogHelped = true; } },
      ],
    };
  },

  "mermaid-again"() {
    return {
      place: "ocean",
      title: "The Princess Again",
      paragraphs: [
        "On the path out of the Glitter Swamp, {name} runs across the princess mermaid again. Foam from the big wave still clings to her tail. She is still lost.",
        "\"Please,\" she says. \"Help me this time. I still cannot get back to my kingdom alone.\"",
      ],
      choices: [
        { label: "Help the princess mermaid", next: "carry" },
      ],
    };
  },

  signs() {
    return {
      place: "ocean",
      title: "The Signs",
      paragraphs: [
        "{Name} walks back along the beach. Near the end of it, where the sand gives way to a path, three signs stand together.",
        "One sign says Crystal Forest. One says Glitter Swamp. One says Sun City.",
        "The Sun City sign is the closest. Buildings it points to are already bright on the near horizon. The Sun City is nearby.",
      ],
      choices: [
        { label: "Follow the sign to the Sun City", next: "sun-city" },
        { label: "Follow the sign to the Crystal Forest", next: "forest-return" },
        { label: "Follow the sign to the Glitter Swamp", next: "swamp-return" },
      ],
    };
  },

  "forest-return"(state) {
    if (hasCrystal(state)) {
      return {
        place: "forest",
        title: "The Crystal Forest",
        paragraphs: [
          "The Crystal Forest is as {name} left it. Ordinary trees. Crystals through the bark. A healing hum.",
          crystalComfort(state),
          "Nothing here is new. The signs are still at the end of the beach.",
        ].filter(Boolean),
        choices: [
          { label: "Return to the signs", next: "signs" },
        ],
      };
    }
    return {
      place: "forest",
      title: "The Crystal Forest",
      paragraphs: [
        "The Crystal Forest is as {name} left it. Ordinary trees. Crystals through the bark. A healing hum.",
        "The clear crystal still offers its healing magic. {Subject} walked past it once.",
      ],
      choices: [
        { label: "Let the crystal heal you", next: "forest-healed", apply: (s) => { s.flags.blessed = true; } },
        { label: "Return to the signs", next: "signs" },
      ],
    };
  },

  "forest-healed"() {
    return {
      place: "forest",
      title: "The Crystal Forest",
      paragraphs: [
        "Healing settles in late, and it still works. A shard breaks free. {Name} keeps it.",
        "The signs wait back at the end of the beach.",
      ],
      choices: [
        { label: "Return to the signs", next: "signs" },
      ],
    };
  },

  "swamp-return"() {
    return {
      place: "swamp",
      title: "The Glitter Swamp",
      paragraphs: [
        "The Glitter Swamp glitters the same way. It is still made of glitter, still shifting, still bright.",
        "{Name} knows the crossing now. The signs are the way onward.",
      ],
      choices: [
        { label: "Return to the signs", next: "signs" },
      ],
    };
  },

  "sun-city"(state) {
    const coldNote = isColdMagic(state)
      ? "The pixie looks at {possessive} hands. {Magic} answers her, plain as day. \"That includes you,\" she says, not unkindly. \"Your {magic} magic has to leave the city too.\""
      : "";
    const arrival = state.flags.seashell
      ? "{Name} comes up from the ocean kingdom. The magic seashell boosts {possessive} {magic} magic, stronger with every step. The Sun City waits just past the beach. It has a lot of buildings, and every wall, door, and roof tile carries a sun symbol. Rays are painted in gold, carved in stone, and stitched on banners."
      : "The Sun City is nearby, just past the end of the beach. It has a lot of buildings, and every wall, door, and roof tile carries a sun symbol. Rays are painted in gold, carved in stone, and stitched on banners.";
    return {
      place: "sun",
      title: "The Sun City",
      paragraphs: [
        arrival,
        "A lot of sun creatures fill the streets. Sun giants walk slowly, shoulders level with the roofs, sun marks glowing on their arms. Sun pixies dart in the light, small and quick, leaving sparks. Sun tricksters keep to the edges. They wear the same sun symbols, and they watch for a back to turn.",
        "A sun pixie lands on a signpost. \"The city needs help,\" she says. \"Please get rid of the ice and water magic. If you see any magic causing ice and water, get them out of the city. And be careful of the tricksters. Even the sun tricksters. They might sneak up on you.\"",
        coldNote,
      ].filter(Boolean),
      choices: [
        {
          label: isColdMagic(state)
            ? "Look for the ice and water magic, and for a way out"
            : "Look for the ice and water magic",
          next: "sun-alley",
        },
      ],
    };
  },

  "sun-alley"(state) {
    const cold = isColdMagic(state);
    const finding = cold
      ? "In an alley the light has gone thin. An ice sprite sits in a fountain, painting frost over a carved sun. A water sprite pours along the cracks, and the gold paint dulls where she touches. They brighten when they feel {possessive} {magic} magic. A sun giant folds his arms. \"All of that,\" he says. \"Out of the city.\""
      : "In an alley the light has gone thin. An ice sprite sits in a fountain, painting frost over a carved sun. A water sprite pours along the cracks, and the gold paint dulls where she touches. They look lost, not mean. They are simply in the wrong city.";
    const method = cold
      ? "The sprites draw close. They know {possessive} {magic} magic, and they will follow {name} out."
      : byMagic(state, leadSprites);
    const sneak = cold
      ? "Then something taps {possessive} shoulder. No one was there a moment ago. A sun trickster has snuck up, a painted sun on his cheek and a grin too wide. \"Don't go,\" he whispers. \"Hide in the cellar. Bring the sprites. The giants are too tall to look down.\""
      : "Then something taps {possessive} shoulder. No one was there a moment ago. A sun trickster has snuck up, a painted sun on his cheek and a grin too wide. \"Not them,\" he whispers. \"That pixie by the fountain is the water magic. Get her out. I'll watch these two.\"";
    return {
      place: "sun",
      title: "The Sun City",
      paragraphs: [
        finding,
        method,
        shellBoost(state, "The magic seashell boosts {possessive} {magic} magic. The power jumps, stronger than it was before the ocean kingdom."),
        crystalComfort(state),
        sneak,
        cold
          ? "The cellar door is a dark crack between sun-marked stones. The city gate is still bright at the end of the street. The pixie mending the fountain is only mending a sun."
          : "The pixie by the fountain is only mending a sun symbol. The ice sprite and the water sprite are still in the bowl.",
      ].filter(Boolean),
      choices: cold
        ? [
            { label: "Take the sprites and your {magic} magic out the gate", next: "sun-clear" },
            { label: "Slip into the cellar with the trickster", next: "sun-tricked" },
          ]
        : [
            { label: "Lead the ice sprite and the water sprite out", next: "sun-clear" },
            { label: "Go after the sun pixie, as the trickster says", next: "sun-tricked" },
          ],
    };
  },

  "sun-clear"(state) {
    const closing = isColdMagic(state)
      ? "{Name} walks out, and the ice sprite and the water sprite come too. {Possessive} {magic} magic leaves a cool trail that fades in the true sunlight. Outside the gate, the beach is cool enough for all three of them. Behind {object}, the sun symbols blaze. The city is bright because the ice and water magic has gone."
      : "{Name} keeps the ice sprite and the water sprite moving. The trickster hisses, disappointed, and slips back into the crowd. At the gate the sunlight is too true for their magic to hold, and they slip out onto the cool beach, safe and away. The fountain behind {object} runs clear and warm. Sun giants bow. Sun pixies ring the streets with sparks. The sun symbols blaze.";
    const fit = isColdMagic(state)
      ? "A pixie calls from the wall, \"Thank you for taking it all out. Watch the roofs. Tricksters like a goodbye.\" The roof is empty. {Name} already chose the gate."
      : "A pixie calls, \"You watched for the trickster. Thank you.\" {Name}'s {magic} fits here, warm beside the suns.";
    return {
      place: "sun",
      title: "Out of the Sun City",
      paragraphs: [
        closing,
        fit,
        "Just past the gate, a sign points back the way {name} came. It says Crystal Forest.",
      ],
      choices: [
        { label: "Follow the sign back to the Crystal Forest", next: "forest-dust" },
      ],
    };
  },

  "sun-tricked"(state) {
    const body = isColdMagic(state)
      ? [
          "{Name} follows the trickster into a narrow cellar. The sprites hop after {object}, because {possessive} {magic} magic calls them. The cellar is cold, and the trickster grins. \"See? Stay.\"",
          "Then he slips out. He only wanted the fun of the turn. Footsteps of a sun giant shake the street above.",
          "{Name} climbs back into the light, sprites in tow, and goes to the gate anyway. The trickster waves from a roof, delighted he snuck up at all. The giants watch until every bit of ice and water magic is past the wall.",
          "The city is clear. The sprites settle in a shady pool by the beach. {Name} is out, which is what the city needed.",
        ]
      : [
          "{Name} turns on the pixie. She squeaks and flies up, a sun symbol still wet in her hands. The trickster laughs and gives the fountain a little kick. Ice and water run farther down the alley, deeper into the city.",
          "{Name} sees it in time. {Subject} leaves the pixie alone, catches the ice sprite and the water sprite, and walks them back out. It takes longer. The trickster is already gone. Only a sun symbol chalked on the gate remains, like a joke.",
          "The ice and water magic is out. The city is safe. The pixies are a little warier now, and {name} is too.",
        ];
    return {
      place: "sun",
      title: "The Trickster",
      paragraphs: body.concat([
        "Just past the gate, a sign points back the way {name} came. It says Crystal Forest.",
      ]),
      choices: [
        { label: "Follow the sign back to the Crystal Forest", next: "forest-dust" },
      ],
    };
  },

  "forest-dust"() {
    return {
      place: "forest",
      title: "The Crystal Forest",
      paragraphs: [
        "The sign leads true. The Crystal Forest is here again: ordinary trees, crystals through the bark and the moss.",
        "{Name} can pick up a few crystals. They hum, the way healing crystals do, and they crumble into dust if you pinch them.",
      ],
      choices: [
        {
          label: "Pick up a few crystals",
          next: "forest-dusted",
          apply: (s) => { s.flags.crystalDust = true; },
        },
      ],
    };
  },

  "forest-dusted"() {
    return {
      place: "forest",
      title: "The Crystal Forest",
      paragraphs: [
        "{Name} fills a pocket with crystals. A few already dust {possessive} fingers.",
        "From the edge of the trees, the Glitter Swamp shines too bright. Glitter tricksters are in there, playing tricks.",
      ],
      choices: [
        { label: "Go to the Glitter Swamp", next: "swamp-tricksters" },
      ],
    };
  },

  "swamp-tricksters"(state) {
    const dust = state.flags.crystalDust
      ? "The crystals in {possessive} pocket crumble into dust at a pinch. Crystal dust is the thing that can make a glitter trickster disappear."
      : "{Name} has no crystals to throw. The tricksters laugh and keep playing tricks.";
    const choices = state.flags.crystalDust
      ? [{ label: "Throw crystal dust at the glitter tricksters", next: "swamp-cheer" }]
      : [{ label: "Go back and pick up crystals", next: "forest-dust" }];
    return {
      place: "swamp",
      title: "Glitter Tricksters",
      paragraphs: [
        "Glitter tricksters dart through the Glitter Swamp. They are made of glitter, and they are playing tricks. They switch the paths, toss glitter into eyes, and laugh when someone slips.",
        "The glitter creatures who live here hide under the shine. They are small, and they look unhappy.",
        dust,
      ],
      choices,
    };
  },

  "swamp-cheer"(state) {
    return {
      place: "swamp",
      title: "The Glitter Creatures",
      paragraphs: [
        "{Name} throws a handful of crystal dust. It sticks to the glitter tricksters. They disappear, one by one, until the Glitter Swamp is only glitter again.",
        "The glitter creatures creep out. They are shy, and still sad from the tricks.",
        byMagic(state, cheerCreatures),
        shellBoost(state, "The magic seashell boosts the cheer. {Possessive} {magic} magic reaches every glitter creature at once."),
        "{Name} stays until they laugh. The Glitter Swamp shines the way it should, and the creatures who live there are glad.",
        "The other problems are solved. Home is the Crystal Forest, and the way back starts here.",
      ].filter(Boolean),
      choices: [
        { label: "Head home to the Crystal Forest", next: "ice-elves" },
      ],
    };
  },

  "ice-elves"() {
    return {
      place: "forest",
      title: "Ice Elves",
      paragraphs: [
        "{Name} walks home. The Crystal Forest should be green and humming. Instead, ice covers the oaks, the pines, and the crystals in the bark.",
        "Ice elves move between the trees. They are freezing everything they touch. If {name} does not stop them, they will freeze the whole forest, and it will become their ice kingdom.",
        "This is {possessive} home. Protecting it is {possessive} job.",
      ],
      choices: [
        { label: "Stop the ice elves", next: "home-saved" },
        { label: "Let them keep freezing the forest", next: "ice-kingdom" },
      ],
    };
  },

  "home-saved"(state) {
    return {
      place: "forest",
      title: "Home",
      paragraphs: [
        byMagic(state, stopIce),
        shellBoost(state, "The magic seashell boosts {possessive} {magic} magic, and the power rolls through the whole forest at once."),
        hasCrystal(state) ? "The healing crystal warms the trees the ice had bitten, and the bark hums again." : "",
        "The ice elves retreat. They cannot hold a forest that is defended. The Crystal Forest is home, and {name} protected it.",
      ].filter(Boolean),
      choices: [
        { label: "Turn toward the door", next: "human-door" },
      ],
    };
  },

  "ice-kingdom"() {
    return {
      place: "forest",
      title: "The Ice Kingdom",
      paragraphs: [
        "{Name} does not stop them. The ice spreads from tree to tree until nothing green is left.",
        "The whole Crystal Forest freezes. The ice elves raise a pale banner from the tallest pine. The forest is their ice kingdom now.",
        "{Name}'s home is gone, because {subject} did not protect it.",
      ],
      choices: [
        { label: "Play again", next: "restart" },
      ],
    };
  },

  "human-door"() {
    return {
      place: "forest",
      title: "The Door",
      paragraphs: [
        "A door appears in the Crystal Forest. It was not there a moment ago. It opens, and a human steps out.",
        "An earth elf emerges through the trees. \"A human,\" the earth elf says. \"No human has been seen in ten thousand years.\" The elf turns to {name}. \"You are not a human. You are a {kind}. You look like one, but that is the magic.\"",
        "\"I am just looking for my pet fox,\" the human says. \"She ran off through the door that appeared here. Now I have to find her.\"",
        "The earth elf blinks. \"I don't know what a fox is.\"",
        "The human runs off to look for her pet fox.",
      ],
      choices: [
        { label: "Follow the human", next: "false-foxy" },
      ],
    };
  },

  "false-foxy"() {
    return {
      place: "swamp",
      title: "The Glitter Swamp",
      paragraphs: [
        "{Name} follows her into the Glitter Swamp. She stops. Something small and quick is moving in the glitter. It looks like Foxy.",
        "It is not Foxy. A small dragon lifts its head, shakes the glitter off its wings, and slips away.",
        "\"That is not her,\" the human says, and she runs on.",
      ],
      choices: [
        { label: "Keep following her", next: "glitter-forest" },
      ],
    };
  },

  "glitter-forest"() {
    return {
      place: "swamp",
      title: "The Glitter Forest",
      paragraphs: [
        "Later, somewhere else in the glitter forest, she finds Foxy. The fox is surrounded by pixies.",
        "\"Ahh! A human!\" the pixies say, and they run off.",
        "Foxy barks and squeaks. The human and Foxy run back to the door.",
        "\"Goodbye,\" Mira says. {Name} says goodbye as well. Then they are gone.",
        "The end.",
      ],
      choices: [
        { label: "Play again", next: "restart" },
      ],
    };
  },
};

export const Story = {
  characters,
  magics,
  scenes,
  fill,
  hasCrystal,
  isColdMagic,
};
