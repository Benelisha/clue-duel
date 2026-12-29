import {
  crew,
  scenes,
  meetings,
  stops,
  methods,
  plots,
  business,
  witnesses,
  incidents,
  challenges,
} from "./knowledge.ts";
const mod = (n: number, d: number) => ((n % d) + d) % d;
const clock = (n: number) =>
  Math.floor(mod(n, 1440) / 60)
    .toString()
    .padStart(2, "0") +
  ":" +
  mod(n, 60).toString().padStart(2, "0");
function shuffle<T>(items: T[], rng: () => number) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function roll(previous?: ReturnType<typeof draw>) {
  return draw(
    Math.random,
    previous?.scene,
    previous?.time,
    previous?.ids[previous.k],
    previous?.weapon,
    previous?.ids,
  );
}
export function draw(
  rng: () => number,
  last = -1,
  when = -1,
  prior = -1,
  priorWeapon = -1,
  priorIds: number[] = [],
) {
  const rand = (n: number) => Math.floor(rng() * n);
  const scene = shuffle(
    scenes.map((_, i) => i).filter((i) => i !== last),
    rng,
  )[0];
  const pool = shuffle(
    crew.map((c) => c.id),
    rng,
  );
  const ids = pool.slice(0, 4);
  if (ids.every((id) => priorIds.includes(id))) ids[rand(4)] = pool[4];
  const [k, w, t, b] = shuffle([0, 1, 2, 3], rng);
  if (ids[k] === prior) [ids[k], ids[w]] = [ids[w], ids[k]];
  const [base, ampm] = scenes[scene].time.split(" ");
  const [h, m] = base.split(":").map(Number);
  const time = mod(
    ((h % 12) + (ampm === "PM" ? 12 : 0)) * 60 + m + rand(111) - 55,
    1440,
  );
  return {
    scene,
    ids,
    k,
    w,
    t,
    b,
    time: time === when ? mod(time + 1, 1440) : time,
    method: rand(methods.length),
    link: rand(3),
    hour: 2 + rand(16),
    meeting: rand(meetings.length),
    seed: rand(1000000),
    weapon:
      rand(3) && scene !== priorWeapon
        ? scene
        : shuffle(
            scenes
              .map((_, i) => i)
              .filter((i) => i !== scene && i !== priorWeapon),
            rng,
          )[0],
  };
}
export type Spec = ReturnType<typeof draw>;
export function build(s: Spec) {
  const scene = scenes[s.scene],
    weapon = scenes[s.weapon].weapon;
  const cast = s.ids.map((i) => crew[i]);
  const killer = cast[s.k],
    witness = cast[s.w],
    trace = cast[s.t],
    other = cast[s.b];
  const [method, pattern, hook, reveal, why] = methods[s.method];
  const { victim, venue, spot, event, incident, bell, light, mirror } = scene;
  const time = clock(s.time),
    meeting = meetings[s.meeting];
  const pairs = s.link === 1 ? [witness.id, other.id] : [killer.id, trace.id];
  const tag = (m: number) =>
    clock(s.time - m) + (m > s.time ? " yesterday" : "");
  const minute = mod(s.time, 60);
  const intro = scene.opening;
  const brief =
    intro +
    " " +
    victim +
    ", " +
    scene.job +
    ", was killed with the " +
    weapon +
    " at " +
    spot +
    ". Eight passengers aboard the S.S. Alibi. Four were in " +
    venue +
    ". One accusation.";
  const station = [
    "the entrance",
    "the folding screen",
    "the sideboard",
    "the coat stand",
    "the service arch",
    "the far pillar",
  ][Math.floor(s.seed / 17) % 6];
  const off = crew.filter((x) => !cast.includes(x));
  const incidentHour = 18 + (s.seed % 5);
  const [shop, purchase, policy, connection, lie, receipt] =
    incidents[Math.floor(s.seed / 19) % incidents.length];
  const clerk = off[Math.floor(s.seed / 5) % off.length];
  const invoice = receipt.replace("#", String(201 + killer.id));
  const file = crew.map((c) => {
    const id = c.id,
      guilty = c === killer,
      active = cast.includes(c),
      position = pairs.indexOf(id);
    const partner =
      s.link && position >= 0 ? crew[pairs[1 - position]] : undefined;
    const [job, prop, note, rumor, authority, odd] = business[id];
    const motive = c.motives[mod(s.seed + id * 7, 3)];
    const [threat, where, proof, want, stakes] =
      plots[mod(Math.floor(s.seed / 7) + id * 3, plots.length)];
    const heading = c.voice + " ";
    const story = (position === 0 ? meeting.first : meeting.second).replace(
      "@",
      partner?.n || "",
    );
    const linkTime = tag(s.hour * 60 + 25);
    const joint = partner
      ? linkTime +
        " at " +
        meeting.place +
        " with " +
        partner.n +
        ". " +
        story +
        " We split up before the next bell."
      : "";

    const tracePlace = [
      "along the side",
      "inside a fresh crack",
      "in a dent on the underside",
      "on the inner edge of the base",
    ][s.seed % 4];
    const path = scene.path;
    const alibi = guilty
      ? "I was beside " +
        station +
        " in " +
        venue +
        " when I heard " +
        bell +
        ". " +
        c.task +
        ". You can check " +
        c.item +
        "."
      : c === witness
        ? "I was at the side rail in " +
          venue +
          ", facing " +
          spot +
          ". " +
          c.task +
          "."
        : c === trace
          ? "I was by the display in " +
            venue +
            ". I ducked at " +
            bell +
            ". When I stood up the weapon was on the floor."
          : active
            ? "I was taking names at the entrance to " +
              venue +
              ". I kept the attendance slip. The other side is more interesting."
            : "I was attending roll call in the crew lounge. The duty officer took a signed photograph.";
    const sight = guilty
      ? "I only caught a blur by " +
        spot +
        ". Must have been someone coming in from outside. I was too busy with " +
        c.item +
        "."
      : c === witness
        ? hook + " I got a clear look thanks to " + light + "."
        : c === trace
          ? "A hand let go of the " +
            weapon +
            ". Something stuck to it. Ask about the residue before housekeeping gets here."
          : active
            ? "One place by " +
              station +
              " stood empty at the signal. I wrote down what I could hear."
            : "I saw the roll-call photographer trip over a life belt.";
    const detail =
      c === witness
        ? reveal.replace("@", killer.n) + " " + why
        : c === trace
          ? "There was " +
            killer.trace +
            " " +
            tracePlace +
            " of the " +
            weapon +
            ". It was pressed into fresh polish. It had to get there after the display was cleaned."
          : guilty
            ? "People handle my things all day. You can’t pin anything on me just because of " +
              c.trace +
              "."
            : active
              ? "At " +
                time +
                " I heard " +
                killer.sound +
                " by " +
                spot +
                ", then again coming BACK to " +
                station +
                ". I turned over the slip and noted it down."
              : "The duty officer still has the photograph.";
    const clue =
      c === witness
        ? method
        : c === trace
          ? "residue"
          : guilty
            ? "equipment"
            : "attendance slip";
    const equipment =
      c.task +
      ". I carry " +
      c.item +
      ". " +
      c.proof +
      " My calling card is " +
      c.trace +
      ".";
    const secret =
      c.secret +
      " There’s also " +
      note +
      " in my locker. I’d appreciate some discretion.";
    const privateLife =
      "Before sailing, " +
      victim +
      " found out " +
      motive +
      ". Then came " +
      threat +
      ", " +
      where +
      ". " +
      stakes;
    const appointment = 50 - 9 * cast.indexOf(c);
    const last =
      "At " +
      tag(appointment) +
      " I spoke to " +
      victim +
      " near the entrance. I wanted " +
      want +
      ". " +
      proof;
    const route =
      "At " +
      tag(12) +
      " I checked in at " +
      venue +
      " for " +
      event +
      ". " +
      path;
    const prep = guilty
      ? "I put " +
        c.item +
        " by " +
        station +
        " at " +
        tag(4) +
        ". I stepped away for a moment. That was before " +
        incident +
        ", mind you."
      : c === witness
        ? "At " +
          tag(4) +
          " I tried the sight line from the rail. I could see " +
          spot +
          " and " +
          mirror +
          "."
        : c === trace
          ? "At " +
            tag(4) +
            " I polished the " +
            weapon +
            ". There was absolutely nothing on it then."
          : "At " +
            tag(4) +
            " I took my place by the door. All four names were on the list. Nobody else came through.";
    const end = guilty
      ? "I went to pick up " +
        c.item +
        " from " +
        station +
        ". I mean, I already had it with me. Is that important?"
      : c === witness
        ? "I made a sketch before the scene changed. Start with the " +
          method +
          ". " +
          why
        : c === trace
          ? "I kept people away from the weapon and called for a clean envelope. There was something on the surface."
          : "I shut the door and called the bridge. Nobody left. The four on my list were " +
            cast.map((x) => x.n).join(", ") +
            ".";
    const timeline = Array.from({ length: 24 }, (_, h) => {
      const start = tag(60 * (h + 1)),
        finish = tag(60 * h);
      const boundary = start + " – " + finish;
      const index = mod(
        s.seed +
          id * 5 -
          h * [1, 5, 7, 11, 13, 17, 19, 23][Math.floor(s.seed / 31) % 8],
        24,
      );
      const [place, action, record, lead] = stops[index];
      const memory = witnesses[id][mod(h + Math.floor(s.seed / 11), 6)];
      const asleep = mod(h + id * 3 + Math.floor(s.seed / 13), 19) < 5 && h > 2;
      const rest = [
        "I turned in with a paperback and lost my place.",
        "I woke to a trolley rattling past and checked the clock.",
        "I dozed through a very public argument between two gulls.",
        "I rang for water. The glass is still by the bunk.",
        "I tried to sleep. The pipes had other plans.",
      ][h % 5];
      if (h === 0 && active)
        return {
          boundary,
          place: venue,
          text: last + " " + route,
          record: prep,
          lead: alibi,
        };
      if (h === 0)
        return {
          boundary,
          place: "the crew lounge",
          text: alibi,
          record: "The officer checked every signature twice.",
          lead: "The lounge is two decks away.",
        };
      if (partner && h === s.hour)
        return {
          boundary,
          place: meeting.place,
          text: joint,
          record: meeting.check,
          lead:
            "Ask " +
            partner.n +
            " about " +
            meeting.object +
            ". That was hours before the murder.",
        };
      if (h === 1 && active)
        return {
          boundary,
          place: "the cabin corridor",
          text:
            "In the cabin corridor I found " +
            threat +
            " " +
            where +
            ". " +
            proof +
            " I passed the other passengers heading to roll call.",
          record: "I kept it next to " + prop + ".",
          lead: "That’s why I asked for a meeting with " + victim + ".",
        };
      if (h === 1 && !active)
        return {
          boundary,
          place: "the cabin corridor",
          text:
            "I was in the cabin corridor carrying " +
            prop +
            ". I passed the four guests on my way to roll call.",
          record: "The duty officer has the names.",
          lead: "Someone was passing notes under the doors.",
        };
      if (h === 2 + mod(s.hour + 4, 16) && active) {
        const observation = guilty
          ? "I never studied the layout of " + venue + ". Why would I?"
          : c === witness
            ? "Somebody asked how well you could see " +
              spot +
              " from " +
              station +
              ". I noticed " +
              killer.jewel +
              "."
            : c === trace
              ? "The display was delivered with a clean cloth. I checked the loan card for the " +
                weapon +
                "."
              : "I caught a glimpse of " +
                killer.look +
                " bent over a plan of " +
                venue +
                ".";
        return {
          boundary,
          place: "the ship’s print room",
          text: "I stopped in the print room for the programme. " + observation,
          record: guilty
            ? "I signed for a programme, nothing else."
            : "There was a spare floor plan on the press. The printer numbered every copy.",
          lead:
            "The copy signed out to " +
            killer.n +
            " has a pencil line running from " +
            station +
            " to " +
            spot +
            ".",
        };
      }
      if (h === incidentHour && (active || c === clerk)) {
        const text =
          c === clerk
            ? "I was covering the desk at " + shop + ". " + policy
            : guilty
              ? "I did stop at " + shop + ". " + lie
              : c === trace
                ? "I saw someone collecting " +
                  purchase +
                  " at " +
                  shop +
                  ". I couldn’t see the face."
                : "I took a number at " +
                  shop +
                  ". " +
                  clerk.n +
                  " was covering the desk. Someone ahead of me wanted " +
                  purchase +
                  ".";
        return {
          boundary,
          place: shop,
          text,
          record: guilty
            ? "I didn’t keep a receipt. Check with " + clerk.n + "."
            : policy + " " + invoice,
          lead: connection + " The cabin directory is at reception.",
        };
      }
      if (asleep)
        return {
          boundary,
          place: "cabin " + (201 + id),
          text: "In cabin " + (201 + id) + ". " + rest,
          record:
            "My cabin key was in the inside lock. No witness, just a very thin pillow.",
          lead: c.habit,
        };
      return {
        boundary,
        place,
        text: "At " + place + " I " + action + ". " + memory,
        record,
        lead,
      };
    });
    const discussion = crew.map((x) => {
      if (x === c) return c.past + " " + c.habit;
      if (x === partner) return joint + " Ask about " + meeting.object + ".";
      if (x === clerk)
        return (
          x.n +
          " was covering " +
          shop +
          " at " +
          tag(incidentHour * 60 + 30) +
          ". " +
          (guilty
            ? "I didn’t expect anyone to keep the receipts."
            : invoice + " " + connection)
        );
      if (!cast.includes(x))
        return (
          x.n +
          " was at the crew lounge roll call when it happened. Check the group photograph. Earlier, at " +
          tag(85) +
          ", I saw " +
          x.n +
          " in the corridor carrying " +
          business[x.id][1] +
          "."
        );
      if (x === killer && c === other)
        return (
          "I saw " +
          x.n +
          " leave " +
          x.item +
          " by " +
          station +
          ". When the signal sounded, the object was still there. Its owner wasn’t."
        );
      if (x === killer && c === trace)
        return (
          x.n +
          " often leaves " +
          x.trace +
          " behind. I saw some on " +
          x.item +
          " earlier. Now ask me about the weapon."
        );
      if (x === killer && c === witness)
        return (
          x.n +
          "? I know that " +
          x.look +
          " anywhere. I’d rather describe the " +
          method +
          " than guess."
        );
      if (x === other && guilty)
        return (
          x.n +
          " was fussing over that list. I wouldn’t put much faith in a scrap of paper."
        );
      return (
        x.n +
        " came aboard with " +
        business[x.id][5] +
        ". I recognised the " +
        x.look +
        ". I heard " +
        x.motives[mod(s.seed + x.id * 7, 3)] +
        ". Ask about the motive."
      );
    });
    return {
      c,
      heading,
      privateLife,
      secret,
      motive,
      threat,
      stakes,
      where,
      want,
      proof,
      job,
      prop,
      note,
      rumor,
      authority,
      odd,
      appointment,
      last,
      route,
      prep,
      alibi,
      sight,
      detail,
      equipment,
      end,
      partner,
      joint,
      timeline,
      discussion,
      clue,
    };
  });
  const planTime = tag((2 + mod(s.hour + 4, 16)) * 60 + 30);
  const ending =
    killer.n +
    " left " +
    killer.item +
    " as a decoy by " +
    station +
    " and went to " +
    spot +
    ". " +
    victim +
    " knew " +
    file[killer.id].motive +
    ". " +
    witness.n +
    " identified the attacker through the " +
    method +
    " evidence. " +
    trace.n +
    " found " +
    killer.trace +
    " on the " +
    weapon +
    ". " +
    other.n +
    " heard " +
    killer.sound +
    " on the way back. Earlier, " +
    clerk.n +
    " handled " +
    purchase +
    ". " +
    invoice +
    " " +
    connection;
  return {
    shop,
    incidentHour,
    clerk,
    invoice,
    connection,
    purchase,
    s,
    cast,
    file,
    brief,
    ending,
    scene,
    time,
    weapon,
    pattern,
    method,
    meeting,
    minute,
    tag,
    planTime,
  };
}
export type Game = ReturnType<typeof build>;
export function elapsed(g: Game, text: string) {
  const t = text
    .toLowerCase()
    .replace(/(a|p)\.m\.?/g, "$1m")
    .replace(
      /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,
      (x) =>
        String(
          "zero one two three four five six seven eight nine ten eleven twelve"
            .split(" ")
            .indexOf(x),
        ),
    );
  const rel = t.match(/(\d+)\s*(hour|hr|min)/);
  if (rel) return Math.min(1439, Number(rel[1]) * (rel[2] === "min" ? 1 : 60));
  if (/half an hour/.test(t)) return 30;
  if (/an hour|hour before/.test(t)) return 60;
  const m = t.match(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm|oclock|o.clock)?\b/);
  let exact = /noon|midday/.test(t)
    ? 720
    : /midnight/.test(t)
      ? 0
      : /morning|breakfast/.test(t)
        ? 480
        : /afternoon|lunch/.test(t)
          ? 810
          : /evening|dinner/.test(t)
            ? 1140
            : /last night/.test(t)
              ? 1320
              : -1;
  if (m && (m[2] || m[3] || /\bat |\baround |\bby |^\d/.test(t))) {
    let hour = Number(m[1]),
      min = Number(m[2] || 0);
    if (hour > 23 || min > 59) return;
    if (m[3] === "am" || m[3] === "pm")
      hour = (hour % 12) + (m[3] === "pm" ? 12 : 0);
    else if (hour > 0 && hour <= 12 && m[1][0] !== "0" && !m[2]) {
      const a = (hour % 12) * 60 + min;
      hour =
        mod(g.s.time - a, 1440) < mod(g.s.time - a - 720, 1440)
          ? hour % 12
          : (hour % 12) + 12;
    }
    exact = hour * 60 + min;
  }
  if (exact >= 0) return mod(g.s.time - exact, 1440);
}
export function ask(
  g: Game,
  i: number,
  raw: string,
  prev = { topic: "", h: -1 },
) {
  const c = g.cast[i],
    f = g.file[c.id],
    v = g.scene;
  const t = raw.trim().toLowerCase().replace(/[’']/g, "");
  const guilty = i === g.s.k;
  const challenge = challenges[c.id];
  const reply = (topic: string, text: string, h = -1) => ({
    topic,
    h,
    a:
      (topic === "detail" || topic === "motive"
        ? f.heading.replace(/, $/, ". ")
        : "") + text,
  });
  const mins = elapsed(g, t);
  const named = crew.find(
    (x) => new RegExp("\\b" + x.n.toLowerCase() + "\\b").test(t) && x !== c,
  );
  if (/cabin (?:number |#)?2|directory|who.*cabin|room number/.test(t)) {
    const target = crew[Number(t.match(/20[1-8]/)?.[0]) - 201] || named || c;
    return reply(
      "directory",
      "The passenger list puts " +
        target.n +
        " in cabin " +
        (201 + target.id) +
        ". " +
        target.job +
        ", travelling with " +
        business[target.id][5] +
        ".",
    );
  }
  if (!named && /^(?:what |which )?(?:time|when).*(?:die|death|murder)/.test(t))
    return reply(
      "clock",
      "It was " + g.time + " by the ship’s clock. " + f.alibi,
    );
  if (named && mins !== undefined) {
    const h = Math.floor(mins / 60),
      other = g.file[named.id];
    if (!h && mins <= 12)
      return reply(
        "who",
        g.cast.includes(named)
          ? named.n + " was inside " + v.venue + ". " + f.discussion[named.id]
          : named.n + " was photographed in the crew lounge during roll call.",
      );
    if (f.partner === named && h === g.s.hour) return reply("joint", f.joint);
    const place = other.timeline[h].place;
    return reply(
      "who",
      g.tag(mins) +
        " · " +
        named.n +
        " was listed at " +
        (h === 0 && g.cast.includes(named)
          ? "the passage outside " + v.venue
          : place) +
        ". " +
        (f.timeline[h].place === place
          ? "That matches my stop."
          : "That’s from the ship’s log. I can’t swear to it personally."),
    );
  }
  const row = (h: number) => f.timeline[h];
  const history = (h: number) =>
    reply("time", row(h).boundary + " · " + row(h).text, h);
  const more =
    /^(and |tell me |give me )?(more|next|go on|then|continue|what else|what happened next|details|explain|why|how so|elaborate|keep going|carry on|more details)[?. !]*$/.test(
      t,
    );
  const direct = () => reply("detail", f.detail);
  const together = () =>
    reply(
      "joint",
      f.partner
        ? f.joint + " Ask about " + g.meeting.object + "."
        : "I had no private appointment with any of the other three. Check the duty log by hour.",
    );
  if (mins !== undefined) {
    if (/who.*with|alone|together/.test(t)) {
      const h = Math.floor(mins / 60);
      if (h === g.s.hour && f.partner) return together();
      if (h === 0)
        return reply(
          "alibi",
          mins <= 12
            ? "The four of us were in " + v.venue + ". " + f.alibi
            : f.last,
        );
      return reply(
        "proof",
        row(h).boundary + " · " + row(h).text + " " + row(h).record,
        h,
      );
    }
    if (mins === 0) return reply("alibi", g.time + " · " + f.alibi);
    if (mins <= 7) return reply("prep", f.prep + " " + f.alibi);
    if (mins <= 12) return reply("route", f.route + " " + f.prep);
    if (mins < 60)
      return reply(
        "time",
        g.tag(mins) +
          " · " +
          (mins > f.appointment + 3
            ? "I was waiting in the passage outside " + v.venue + ". "
            : mins < f.appointment - 3
              ? "I was in the passage getting ready for " + v.event + ". "
              : "I was at the entrance to " + v.venue + ". ") +
          f.last,
        0,
      );
    return history(Math.floor(mins / 60));
  }
  if (
    !named &&
    /\b(crew|everyone|manifest|passengers?|aboard|ship|roll call)\b/.test(t) &&
    !t.includes("ship time")
  )
    return reply(
      "crew",
      "In " +
        v.venue +
        " with me: " +
        g.cast
          .filter((x) => x !== c)
          .map((x) => x.n)
          .join(", ") +
        ". At roll call in the crew lounge: " +
        crew
          .filter((x) => !g.cast.includes(x))
          .map((x) => x.n)
          .join(", ") +
        ".",
    );
  if (
    !named &&
    /confront|explain yourself|your (?:trace|fingerprint)|caught you|your story|contradict|lying|liar|doesn.t add up|dont believe|not believe|prove your innocence/.test(
      t,
    )
  )
    return reply("challenge", challenge[guilty ? 0 : 1]);
  if (!named && /press harder|admit it|come clean|tell the truth/.test(t))
    return reply("pressure", challenge[guilty ? 2 : 3]);
  if (prev.h >= 0 && !named && !/murder|killer|weapon|alibi|crime/.test(t)) {
    const h = prev.h;
    if (/earlier|before that|previous hour/.test(t))
      return history(Math.min(23, h + 1));
    if (/next hour|after that|later|then what/.test(t))
      return h ? history(h - 1) : reply("alibi", f.alibi);
    if (/together|who.*with|alone|with you|companion/.test(t))
      return reply(
        "proof",
        f.partner && h === g.s.hour
          ? f.joint + " " + g.meeting.check
          : h === 0
            ? "The other three were there by the signal. " + f.alibi
            : "I had no arrangement to meet another suspect then. " +
              row(h).record,
        h,
      );
    if (
      more ||
      /verify|check|confirm|prove|proof|witness|evidence|record|receipt/.test(t)
    ) {
      if (prev.topic === "extra")
        return h ? history(h - 1) : reply("alibi", f.alibi);
      return prev.topic === "proof"
        ? reply("extra", row(h).lead, h)
        : reply("proof", row(h).record, h);
    }
  }
  if (more) {
    switch (prev.topic) {
      case "challenge":
        return reply("pressure", challenge[guilty ? 2 : 3]);
      case "pressure":
        return reply("equipment", f.equipment);
      case "motive":
        return reply("last", f.last);
      case "last":
        return reply(
          "threat",
          f.stakes + " I kept " + f.threat + " with " + f.prop + ".",
        );
      case "threat":
        return reply("secret", f.secret);
      case "joint":
        if (f.partner)
          return reply(
            "check",
            g.meeting.check + " Verify it with " + f.partner.n + ".",
          );
        return history(3);
      case "alibi":
        return reply("prep", f.prep);
      case "prep":
        return reply("sight", f.sight);
      case "sight":
        return reply(
          "hint",
          "Ask me specifically about the " + f.clue + ". " + v.path,
        );
      case "red":
        return reply("clear", v.clear);
      case "secret":
        return reply(
          "business",
          "I’m still worried that " +
            f.rumor +
            ". Imagine explaining that to " +
            f.authority +
            ".",
        );
      case "detail":
        return reply("end", f.end);
      case "equipment":
        return reply("habit", c.habit);
      case "habit":
        return reply(
          "print",
          "We all went to the print room around " +
            g.planTime +
            ". Ask about the floor plan.",
        );
      case "route":
        return reply("prep", f.prep);
      case "business":
        return reply(
          "receipt",
          "The interesting transaction was at " +
            g.shop +
            " around " +
            g.tag(g.incidentHour * 60 + 30) +
            ". Ask for a receipt.",
        );
      case "receipt":
        return history(g.incidentHour);
      case "look":
        return reply("equipment", f.equipment);
      case "job":
        return reply(
          "business",
          "I brought " +
            f.odd +
            ". I don’t want " +
            f.authority +
            " looking into it.",
        );
      case "crew":
        return reply(
          "receipt",
          "Try " +
            g.clerk.n +
            ". Earlier in the voyage there was an unusual order at " +
            g.shop +
            ".",
        );
      case "deny":
        return reply("alibi", f.alibi);
      case "clear":
        return history(g.incidentHour);
      case "tool":
        return reply("sight", f.sight);
      case "end":
        return reply("red", v.red);
      case "who":
        return reply("sight", f.sight);
      case "hint":
        return reply("sight", f.sight);
      default:
        return reply("route", f.route);
    }
  }
  if (/photo booth|passport photo/.test(t) && f.partner && g.s.meeting === 4)
    return reply("check", f.joint + " " + g.meeting.check);
  if (
    !(i === g.s.w && new RegExp(g.pattern).test(t)) &&
    f.partner &&
    g.meeting.object
      .split(" ")
      .slice(-1)
      .some((x) => t.includes(x.replace(/s$/, "")))
  )
    return reply("check", f.joint + " " + g.meeting.check);
  if (i === g.s.w && new RegExp("\\b(" + g.pattern + ")", "i").test(t))
    return direct();
  if (
    i === g.s.t &&
    /residue|trace|polish|fingerprint|mark|stain|grip|stuck|metal|weapon|clean|envelope|sample/.test(
      t,
    )
  )
    return direct();
  if (
    i === g.s.b &&
    /hear|heard|noise|slip|attendance|sound|list|note|back of|signal/.test(t)
  )
    return direct();
  if (
    /who was with|with whom|together|who else|who were you with|meet up|alone|companion|partner|who did you meet|paired/.test(
      t,
    )
  )
    return together();
  if (
    /who.*(wear|own|has|have|uses|carries|makes|made|leaves|sounds|belong)|whose/.test(
      t,
    )
  ) {
    const match = g.cast.find((x) =>
      [x.trace, x.look, x.jewel, x.sound, x.item].some((desc) =>
        desc
          .toLowerCase()
          .split(" ")
          .some(
            (w) =>
              w.length > 3 &&
              ![
                "little",
                "with",
                "from",
                "tiny",
                "pair",
                "click",
                "small",
                "sharp",
                "streak",
              ].includes(w) &&
              t.includes(w),
          ),
      ),
    );
    if (match)
      return reply(
        "who",
        match.n +
          " would be my guess. Look for the " +
          match.look +
          " and " +
          match.jewel +
          ". " +
          match.n +
          " carries " +
          match.item +
          ".",
      );
  }
  const who = named;
  if (who && who.id !== c.id)
    return reply(who === f.partner ? "joint" : "who", f.discussion[who.id]);
  if (
    /shop|receipt|invoice|bought|buy|purchase|order book|bill|shopping|counterfeit|paid|transaction/.test(
      t,
    ) ||
    t.includes(g.shop.replace(/^the /, ""))
  )
    return history(g.incidentHour);
  if (/floor plan|layout|print room|map|programme|program|plan of/.test(t))
    return history(2 + mod(g.s.hour + 4, 16));
  if (
    /24 hour|whole day|timeline|schedule|yesterday|start of|daily log|last day/.test(
      t,
    )
  )
    return history(23);
  const at = f.timeline.findIndex((r) =>
    t.includes(r.place.replace(/^the /, "")),
  );
  if (at >= 0) return history(at);
  if (/time of death|during the murder/.test(t))
    return reply("alibi", g.time + " · " + f.alibi);
  if (
    /where|which deck/.test(t) &&
    stops.some(([place]) => t.includes(place.slice(4)))
  )
    return reply(
      "route",
      "That stop isn’t in my log for this voyage. " + f.route,
    );
  if (
    /did you (kill|murder|strike|hit)|are you (the )?(killer|murderer)|you killed/.test(
      t,
    )
  )
    return reply("deny", c.deny);
  if (
    prev.topic === "red" &&
    v.red
      .toLowerCase()
      .split(/[^a-z]+/)
      .some((w) => w.length >= 5 && t.includes(w))
  )
    return reply("clear", v.clear);
  if (
    /motive|why|grudge|hate|revenge|relationship|argument|angry|blackmail|dispute|reason|upset|feel about/.test(
      t,
    )
  )
    return reply("motive", f.privateLife);
  if (
    /last (speak|see|saw|met|conversation|talk)|victim|talk to|conversation|spoke|wanted|demand|letter|threat|contract/.test(
      t,
    ) ||
    t.includes(v.victim.split(" ")[0].toLowerCase())
  )
    return reply("last", f.last);
  if (/before|arriv|check in|earlier|route|path|corridor|way in/.test(t))
    return reply("route", f.route);
  if (/after|next|body|later|corpse/.test(t)) return reply("end", f.end);
  if (/\b(ship time|time of death|what time|when.*die|when.*murder)\b/.test(t))
    return reply(
      "clock",
      "The ship’s clock read " +
        g.time +
        " at " +
        v.incident +
        ". The signal was " +
        v.bell +
        ".",
    );
  if (/what.*(evidence|hint|clue)|lead|investigate|where.*start/.test(t))
    return reply(
      "receipt",
      "Start with " +
        g.shop +
        " at " +
        g.tag(g.incidentHour * 60 + 30) +
        ". Then check the floor plan from " +
        g.planTime +
        ".",
    );
  if (
    /where|alibi|doing|when|time|during|location|were you|blackout|position|prove/.test(
      t,
    )
  )
    return reply("alibi", g.time + " · " + f.alibi);
  if (
    /equipment|carry|tool|stuff|belong|trace|item|object|prop|sound|gear|leave behind/.test(
      t,
    )
  )
    return reply(
      "equipment",
      f.equipment + " You might recognise " + c.sound + ".",
    );
  if (/wear|dress|clothes|outfit|look like|jewel|accessor/.test(t))
    return reply(
      "look",
      "I wore my " +
        c.look +
        " and " +
        c.jewel +
        ". I had " +
        f.prop +
        " with me.",
    );
  if (
    /brought|bring|aboard with|smuggl|cargo|luggage|baggage/.test(t) ||
    t.includes(f.odd.split(" ").at(-1)!)
  )
    return reply(
      "business",
      "I brought " +
        f.odd +
        " aboard. If anyone asks, it’s for " +
        f.authority +
        ". " +
        c.secret,
    );
  if (/secret|hid|lie|lying|guilt|confess|truth|embarrass|locker/.test(t))
    return reply("secret", f.secret);
  if (/cabin|room key|staying|sleep|bedroom/.test(t))
    return reply(
      "directory",
      "My cabin is " +
        (201 + c.id) +
        ". Check the passenger directory by number. " +
        c.habit,
    );
  if (/past|child|background|history|born|grew/.test(t))
    return reply("past", c.past);
  if (/work|job|occupation|profession|routine|hobby|habit|role/.test(t))
    return reply(
      "job",
      "I’m the " + c.job.toLowerCase() + ". Today I " + f.job + ". " + c.habit,
    );
  if (/red herring|unusual|strange|odd|weird|rumou?r|out of place/.test(t))
    return reply("red", v.red);
  if (/explain|innocent|mislead|decoy/.test(t)) return reply("clear", v.clear);
  if (
    /weapon|killed with|cause|how did|fatal/.test(t) ||
    t.includes(g.weapon.split(" ").at(-1)!.toLowerCase())
  )
    return reply(
      "tool",
      "The " +
        g.weapon +
        ". " +
        (g.s.scene === g.s.weapon
          ? v.tool
          : "It was borrowed from " +
            scenes[g.s.weapon].venue +
            " for the ship’s travelling display. The loan card is still attached.") +
        " " +
        f.sight,
    );
  if (
    /who|see|saw|hear|heard|noise|notice|watch|hint|clue|susp|happen|kill|murder|evidence|witness|light|anything|crime|help/.test(
      t,
    )
  )
    return reply("sight", f.sight);
  if (/hello|^hi\b|name|yourself/.test(t))
    return reply("intro", c.intro + " " + c.past);
  return reply(
    "hint",
    "I can’t place that. Ask me about " +
      f.clue +
      ", my whereabouts at " +
      g.planTime.slice(0, 5) +
      " or " +
      f.odd +
      ".",
  );
}
