export const cast = [
  {
    n: "Mabel",
    job: "Pastry chef",
    intro: "Mind the custard, love. I’ve already lost one judge in it.",
    motive:
      "Hector called my soufflé a bungalow. Tomorrow he was printing my secret recipe. It starts with “open packet”.",
    secret: "The missing rum? In the trifle. The other bottle? In the chef.",
    deny: "If I wanted Hector dead, love, I’d have offered seconds.",
    odd: "Can’t help you there, sugar. Try me on the cake trolley or the judges’ table.",
  },
  {
    n: "Basil",
    job: "Illusionist",
    intro:
      "Behold! A room full of suspects and precisely one underpaid magician.",
    motive:
      "Hector had photographs of my trapdoor. A career in ruins, for the price of a glossy eight by ten.",
    secret:
      "My rabbit resigned in March. The ears in my hat belong to a very patient turnip.",
    deny: "I make volunteers disappear. Returning them is in my contract.",
    odd: "Beyond my repertoire, alas. Ask about the blackout or the stage mirror.",
  },
  {
    n: "Dot",
    job: "Bird trainer",
    intro:
      "Quietly, please. Pickles repeats everything. Especially things said by sailors.",
    motive:
      "Hector disqualified Pickles for lip-syncing. He’s a canary. Whose lips, exactly?",
    secret:
      "Fine. I whistle the high notes. Pickles does his own choreography.",
    deny: "No. And before you ask, Pickles couldn’t lift a teaspoon.",
    odd: "Nothing on that perch. Ask what Pickles heard or what I saw from the balcony.",
  },
  {
    n: "Pip",
    job: "Bellhop",
    intro:
      "Evening, detective. Luggage, gossip, traumatic memories? All included.",
    motive:
      "Hector caught me charging guests for the sea view. We’re in Leeds. He wanted me fired.",
    secret:
      "I rent the honeymoon suite to a chess club. They bring their own mates.",
    deny: "No, sir. Murder’s above my pay grade. So is carrying a piano, apparently.",
    odd: "No record of that, sorry. I can check the service door or my camera.",
  },
];
export const brief =
  "At 9 sharp, the lights went out at the Grand Plume talent final. Six seconds later, judge Hector Crumb lay dead at his table. Someone had struck him with the solid brass Golden Duck. Four others were in the room. One accusation.";
// Each case is ordered by speaker. The third line is available only on a specific follow-up topic.
type Part = [string, string, string];
const scripts: Part[][] = [
  [
    [
      "In the pantry whipping cream, start to finish. Six seconds is a lifetime in dairy.",
      "The duck? Clean as a whistle. Well, except for a little pink icing under its left wing.",
      "I put the duck on display before dinner, love. I’d remember a mark on it. Especially one underneath.",
    ],
    [
      "On stage. My illuminated cuffs were performing a rather beautiful solo.",
      "The stage mirror caught a white blur gliding toward Hector. A ghost with excellent posture.",
      "In the mirror, a tall white hat bent over the judge. Both luminous cuffs were still in frame. Mine, naturally.",
    ],
    [
      "Balcony rail. Pickles had a splendid view. I had his backside.",
      "Heard a little squeak, a thump and a squeak going back. Not bird work.",
      "Pickles copied a squeaky wheel. Same B flat as the chef’s cake trolley. Dreadful pitch.",
    ],
    [
      "By the service door, taking the official photo. Apparently that’s my job now.",
      "My flash went off halfway through. There’s something odd on the negative.",
      "Zoom in on the negative. Mabel’s red glasses, her hands on the duck, Hector still upright. That’s a very expensive print.",
    ],
  ],
  [
    [
      "At the trolley. I was piping a swan. It’s a worm now.",
      "Two pretty little lights stayed on stage. Funny how neither moved an inch.",
      "The glowing cuffs were pinned to the curtain, love. I took them down myself. No arms attached.",
    ],
    [
      "Centre stage! My glowing cuffs were visible throughout. Ask anyone with eyes.",
      "The mirror? A modest accessory. Certainly no shortcut to the judges’ table.",
      "Yes, it swivels. No, the purple silk caught in the hinge isn’t necessarily from my sleeve.",
    ],
    [
      "Balcony. Counting feathers. We’re down one since the fan incident.",
      "There was a flash in that enormous mirror. For once I saw more than my own hat.",
      "In the mirror I saw Basil swing the duck at Hector. His cuffs were on stage. The rest of him wasn’t.",
    ],
    [
      "At the door. No one came through. Not even the wind, which usually tips.",
      "There’s a streak of purple on the judge’s chair. Could be jam.",
      "Silk thread on the chair matches a tear in Basil’s jacket. Jam would’ve been easier to invoice.",
    ],
  ],
  [
    [
      "Beside Hector with the cake trolley. Close enough to hear the last thing he said.",
      "He said something about a whistle. Then my sponge got a terrible fright.",
      "His exact last words? “Dot, put that duck down.” Then the crunch. I dropped my piping bag.",
    ],
    [
      "On stage, sawing my assistant in half. A solo act since the divorce.",
      "Something green swept down the little balcony steps just before darkness.",
      "The mirror showed a green beret at table height. Rather low for someone claiming to be upstairs.",
    ],
    [
      "On the balcony. Never moved. You could hear Pickles singing up there, surely.",
      "Green feather by the duck? Feathers travel. That’s a bird’s entire business model.",
      "Yes, that whistle was a recording. For vocal rest. I was right next to the cage. Obviously.",
    ],
    [
      "Service door. Watching the balcony, actually. Guests keep dropping forks.",
      "The song upstairs skipped. Twice. That bird needs a mechanic.",
      "A little gramophone behind the cage played the same four notes. The balcony was empty in my photo.",
    ],
  ],
  [
    [
      "By the cake trolley. I had to fish a button out of my buttercream.",
      "Someone brushed past my trolley on the way back to the door. Smelled like shoe polish.",
      "The button in my icing has the hotel crest. Pip’s jacket is one short. I checked before washing up.",
    ],
    [
      "Stage left. I was preparing to levitate an unpaid bill.",
      "My mirror caught a glint of brass. Two sorts, actually.",
      "The mirror showed a row of uniform buttons moving away from Hector. One bounced into the cake.",
    ],
    [
      "On the balcony. Pickles was watching the bellhop’s little camera.",
      "Flash went off all by itself. Clever gadget. Shame about what it caught.",
      "Look at the timed photo. Pip’s got the duck above Hector’s head. Both his hands are busy. Who took it?",
    ],
    [
      "By the service door taking the picture. Can’t be in two places, can I?",
      "The camera stays on its tripod. I had my finger on the shutter the whole time.",
      "Self-timer? Broken for months, sir. That ticking was probably a very small guest.",
    ],
  ],
];
const leads = [
  /icing|wing|pantry|frosting|buttercream|button|last words|what did (he|hector|crumb|the judge) say|whistle|cuff|light|glow/,
  /mirror|reflection|silk|hinge|shortcut|glass|button/,
  /pickles|heard|sound|wheel|squeak|noise|mirror|reflection|record|whistl|song|camera|photo|picture|timer/,
  /camera|negative|photo|picture|film|flash|zoom|thread|silk|purple|jam|song|gramophone|record|timer|shutter/,
];
const keys = [
  [
    /icing|wing|pantry|frosting/,
    /mirror|reflection/,
    /wheel|squeak|pickles|sound/,
    /negative|photo|picture|film|camera|zoom/,
  ],
  [
    /cuff|glow|light/,
    /mirror|silk|hinge|shortcut/,
    /mirror|reflection/,
    /thread|silk|purple|jam/,
  ],
  [
    /last words|what did (he|hector|crumb|the judge) say|final words|whistle/,
    /mirror|reflection|green|beret/,
    /record|whistl|song/,
    /song|gramophone|record|photo|picture/,
  ],
  [
    /button|icing|buttercream/,
    /mirror|reflection|button/,
    /photo|picture|timer|camera|flash/,
    /timer|shutter|ticking/,
  ],
];
export const endings = [
  "Mabel rolled her trolley to the table to silence Hector before he published her packet recipe. Pip’s flash caught her red glasses above the duck. She even knew about the icing under its wing.",
  "Basil left his luminous cuffs pinned to the curtain and slipped behind the mirror to save his act. Dot saw the blow reflected in the glass. Purple silk snagged on the way back.",
  "Dot left a recording on the balcony and came down to avenge Pickles. The song skipped, the balcony was empty and Mabel heard Hector address Dot by name.",
  "Pip set the camera timer and left his post to save his job. The flash caught him mid-swing. On his way back he lost a uniform button in the cake.",
];
export function build(k: number) {
  return {
    k,
    people: cast.map((c, i) => ({
      ...c,
      lines: scripts[k][i],
      key: keys[k][i],
    })),
  };
}
const nudges = [
  [
    "Someone ought to check under the duck’s wing before the icing sets.",
    "A mirror never forgets a costume. Ask about the reflection.",
    "Pickles can do the noise again. Name the bird and I’ll oblige.",
    "We call the original strip a negative, sir. Much sharper than the print.",
  ],
  [
    "If you’re trying to place a magician, start with what he wears on his wrists. Those cuffs.",
    "I object to this fascination with my mirror. It has a perfectly ordinary hinge.",
    "You’re looking straight at the stage. Try looking in the mirror instead.",
    "A tailor could tell you whether that purple stuff is silk.",
  ],
  [
    "Ask me his last words, love. I’ve got a good ear under this hat.",
    "Colour matters, detective. Particularly green.",
    "You want to know about that song, don’t you?",
    "Have a look behind the cage. There’s a gramophone.",
  ],
  [
    "Ask about that button before I send the cake out.",
    "I recommend counting buttons. A surprisingly revealing exercise.",
    "The trick is in the timing. Ask me about the photo.",
    "If you’re asking about the timer, I can explain.",
  ],
];
const flavor = [
  "That trolley has three good wheels and one aspiring opera singer. I keep it beside the judges’ table.",
  "The blackout was scheduled. Six seconds, precisely. My cue to produce a rabbit, not a corpse.",
  "Pickles knows two tunes and the hotel manager’s private opinion of tourists. The cage is on the balcony.",
  "Service door goes to the pantry. I had the only key to the corridor, but anyone in the ballroom could reach the table.",
];
export function answer(
  game: ReturnType<typeof build>,
  i: number,
  raw: string,
  previous = "",
) {
  const c = game.people[i],
    [alibi, saw, detail] = c.lines;
  const t = raw.toLowerCase().replace(/[’']/g, "").trim();
  if (
    /^(tell me more|more|go on|explain|elaborate|and then|what else|continue|how so|why)[ ?. !]*$/.test(
      t,
    ) &&
    previous
  )
    return previous === saw
      ? nudges[game.k][i]
      : previous === c.motive
        ? c.secret
        : previous === detail
          ? alibi
          : saw;
  if (c.key.test(t)) return detail;
  if (
    /what.*(see|hear)|did you (see|hear)|who (was|did|came)|can you describe/.test(
      t,
    )
  )
    return saw;
  if (
    /^(hi|hey|hello|good evening)\b|your name|your job|about yourself|who are you/.test(
      t,
    )
  )
    return c.job + ". " + c.intro;
  if (
    /what.*(duck|weapon)|how did (he|hector) die/.test(t) &&
    !/(see|hear|saw|notice|under)/.test(t)
  )
    return [
      "Solid brass, love. Heavy enough to flatten a wedding cake.",
      "The Golden Duck. A prize of astonishing weight and negligible taste.",
      "Brass duck. Not a relative, before you ask.",
      "Golden Duck trophy, sir. Brass underneath. I polish it.",
    ][i];
  if (
    [
      /trolley|cake|dessert|custard|rum|kitchen/,
      /trick|rabbit|\bhat\b|show|stage/,
      /bird|canary|cage|pickles/,
      /door|key|corridor|pantry/,
    ][i].test(t) &&
    !/(see|saw|hear|where|when|alibi)/.test(t)
  )
    return flavor[i];
  const other = cast.findIndex((x) =>
    t.split(/[^a-z]+/).includes(x.n.toLowerCase()),
  );
  if (other >= 0 && other !== i)
    return (
      [
        "Mabel’s trolley has one wheel that sings.",
        "Basil wears luminous cuffs for the blackout.",
        "Dot usually watches from the balcony with Pickles.",
        "Pip always sets up a camera by the door.",
      ][other] +
      " " +
      saw
    );
  if (
    /why|motive|hate|reason|revenge|grudge|relationship|argument|angry|upset|feel about|know hector/.test(
      t,
    )
  )
    return c.motive;
  if (
    /secret|hid(e|ing)|confess|lie|lying|truth|guilty|suspicious about you/.test(
      t,
    )
  )
    return c.secret;
  if (
    /did you (kill|murder|hit)|are you (the )?(killer|murderer)|you killed/.test(
      t,
    )
  )
    return c.deny;
  if (
    /where|alibi|doing|were you|9|nine|time|blackout|location|during|when|dark|prove/.test(
      t,
    )
  )
    return alibi;
  if (
    leads[i].test(t) ||
    /see|saw|hear|notice|odd|strange|evidence|witness|clue|happen|duck|weapon|table|body|blood|murder|kill|suspect|who|death|suspicious|anything|hector|judge|room|light|sound/.test(
      t,
    )
  )
    return saw;
  if (/hello|^hi\b|name|job|yourself|work/.test(t))
    return c.job + ". " + c.intro;
  return c.odd;
}
