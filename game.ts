export type Card = { name: string; aliases: string[]; clues: string[] };
export const deck: Card[] = [];
function group(first: string, second: string, pairs: string[][]) {
  for (const [third, ...items] of pairs)
    for (const item of items) {
      const [names, last] = item.split("|");
      const [name, ...aliases] = names.split("/");
      deck.push({ name, aliases, clues: [first, second, third, last] });
    }
}
const animal = "I’m an animal.";
group(animal, "I spend much of my life in the ocean.", [
  [
    "I breathe air through a blowhole.",
    "Dolphin|I whistle and often ride the bow waves of boats.",
    "Blue whale/whale|I’m the largest animal on Earth.",
  ],
  [
    "I have no bones.",
    "Octopus|I have eight arms lined with suckers.",
    "Jellyfish|My bell pulses and my tentacles sting.",
  ],
]);
group(animal, "I’m a mammal that lives on land.", [
  [
    "I’m a big cat.",
    "Tiger|My orange coat has black stripes.",
    "Lion|The males of my species often grow a mane.",
  ],
  [
    "I carry my young in a pouch.",
    "Kangaroo|I hop on two powerful hind legs.",
    "Koala|I sleep in trees and eat eucalyptus leaves.",
  ],
]);
const place = "I’m a city.";
group(place, "I’m a European capital.", [
  [
    "My landmarks include a famous arch.",
    "Paris|The Eiffel Tower stands beside my river.",
    "Rome|Gladiators once fought in my Colosseum.",
  ],
  [
    "I’m on an island in the North Atlantic.",
    "London|Big Ben rings beside my river.",
    "Dublin|I’m the capital of Ireland.",
  ],
]);
group(place, "I’m in the Americas.", [
  [
    "I’m in Brazil.",
    "Recife|I’m the capital of Pernambuco.",
    "Rio de Janeiro/Rio|Copacabana is one of my beaches.",
  ],
  [
    "I’m in the United States.",
    "New York/New York City/NYC|I’m known as the Big Apple.",
    "San Francisco/SF|My Golden Gate Bridge is painted orange.",
  ],
]);
const object = "I’m something people make.";
group(object, "I’m used to make music.", [
  [
    "I have strings.",
    "Guitar|I usually have six strings and frets.",
    "Violin|I rest under your chin as you draw a bow.",
  ],
  [
    "You blow air into me.",
    "Trumpet|I have three piston valves and a flared brass bell.",
    "Flute|You hold me sideways and blow across a hole.",
  ],
]);
group(object, "I’m a way to get around.", [
  [
    "I usually have two wheels.",
    "Bicycle/bike|You turn my pedals with your feet.",
    "Motorcycle/motorbike|I have an engine and a twist throttle.",
  ],
  [
    "I travel through the air.",
    "Helicopter/chopper|My spinning rotor lets me hover.",
    "Hot air balloon/balloon|A burner lifts my basket into the sky.",
  ],
]);
const food = "I’m something you can eat.";
group(food, "I’m a fruit.", [
  [
    "I have a single large stone.",
    "Avocado|Mash my green flesh to make guacamole.",
    "Peach|I have fuzzy skin and sweet juicy flesh.",
  ],
  [
    "I’m a citrus fruit.",
    "Lemon|I’m sour and bright yellow.",
    "Orange|I share my name with a color between red and yellow.",
  ],
]);
group(food, "I’m a prepared dish.", [
  [
    "I’m associated with Italy.",
    "Pizza|I’m often cut into triangles and topped with mozzarella.",
    "Lasagna/lasagne|I have layers of flat pasta and sauce.",
  ],
  [
    "I’m associated with Japan.",
    "Sushi|My vinegared rice is often wrapped in seaweed.",
    "Ramen|I’m served as noodles in a bowl of broth.",
  ],
]);
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/^(a|an|the) /, "")
    .replace(/[^a-z0-9]/g, "");
export function match(s: string) {
  return deck.find((c) =>
    [c.name, ...c.aliases].some((n) => normalize(n) === normalize(s)),
  )?.name;
}
export function pick<T>(pool: T[]) {
  return pool[Math.floor(Math.random() * pool.length)];
}
export function guess(clues: string[], used: string[]) {
  return pick(
    deck.filter(
      (c) => !used.includes(c.name) && clues.every((v, i) => v === c.clues[i]),
    ),
  ).name;
}

// The opponent sees only the remaining candidates, never the secret.
export function ask(pool: Card[]) {
  const prompts: Record<string, string> = {
    [animal]: "Is it an animal?",
    [place]: "Is it a city?",
    [food]: "Is it a food?",
    [object]: "Is it a manufactured object?",
    "I spend much of my life in the ocean.": "Does it live in the ocean?",
    "I breathe air through a blowhole.": "Does it breathe through a blowhole?",
    "I’m a big cat.": "Is it a big cat?",
    "I’m a European capital.": "Is it a European capital?",
    "My landmarks include a famous arch.": "Is it Paris or Rome?",
    "I’m in Brazil.": "Is it in Brazil?",
    "I’m used to make music.": "Is it a musical instrument?",
    "I have strings.": "Does it have strings?",
    "I usually have two wheels.": "Does it usually have two wheels?",
    "I’m a fruit.": "Is it a fruit?",
    "I have a single large stone.": "Does it have one large pit?",
    "I’m associated with Italy.": "Is it an Italian dish?",
  };
  for (const [trait, text] of Object.entries(prompts)) {
    const yes = pool.filter((c) => c.clues.includes(trait));
    if (yes.length && yes.length < pool.length)
      return { text, yes, no: pool.filter((c) => !yes.includes(c)), name: "" };
  }
  const name = pool[0].name;
  const article =
    pool[0].clues[0] === place ||
    ["Pizza", "Lasagna", "Sushi", "Ramen"].includes(name)
      ? ""
      : /^[aeiou]/i.test(name)
        ? "an "
        : "a ";
  return {
    text:
      "Is it " +
      article +
      (pool[0].clues[0] === place ? name : name.toLowerCase()) +
      "?",
    name,
    yes: pool.slice(0, 1),
    no: pool.slice(1),
  };
}
