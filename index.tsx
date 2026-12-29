import { registerRootComponent } from "expo";
import { useState, useEffect, useRef } from "react";
import { ask, build, roll, type Spec } from "./game";
import "./style.css";
type Message = { q: string; a: string; topic: string; h: number };
function fresh(prev?: Spec) {
  return {
    spec: roll(prev),
    logs: [0, 1, 2, 3].map(() => [] as Message[]),
    accused: -1,
  };
}
function load() {
  try {
    return JSON.parse(sessionStorage.getItem("alibi3") || "null") || fresh();
  } catch {
    return fresh();
  }
}
function Face({ i }: { i: number }) {
  return <img src={"./faces/" + i + ".webp"} alt="" />;
}
function App() {
  const [state, save] = useState<ReturnType<typeof fresh>>(load);
  const [i, select] = useState(0),
    [draft, type] = useState(""),
    [modal, show] = useState(""),
    [choice, choose] = useState(-1);
  const game = build(state.spec),
    { cast, brief, scene, time } = game,
    person = cast[i],
    thread = state.logs[i],
    over = state.accused >= 0;
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("alibi3", JSON.stringify(state));
    } catch {}
  }, [state]);
  useEffect(() => {
    const box = chat.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [i, state]);
  function send(q: string) {
    q = q.trim();
    if (!q || over) return;
    const response = ask(game, i, q, thread.at(-1));
    save({
      ...state,
      logs: state.logs.map((l, j) =>
        i === j ? [...l, { q, ...response }] : l,
      ),
    });
    type("");
  }
  function reset() {
    save(fresh(state.spec));
    select(0);
    type("");
    show("");
    choose(-1);
  }
  return (
    <main>
      <header>
        <div>
          <small>S.S. ALIBI　✦　{time}</small>
          <h1>{scene.title}</h1>
        </div>
        <button className="paper" onClick={() => show("file")}>
          Case file
        </button>
      </header>
      <div className="strip">
        <span>INTERVIEW A SUSPECT</span>
        <button
          onClick={() => {
            choose(-1);
            show("accuse");
          }}
        >
          {over ? "Verdict" : "Accuse →"}
        </button>
      </div>
      <nav>
        {cast.map((c, j) => (
          <button
            key={c.n}
            aria-pressed={i === j}
            onClick={() => {
              select(j);
              type("");
            }}
          >
            <Face i={cast[j].id} />
            <b>{c.n}</b>
            <small>{c.job}</small>
          </button>
        ))}
      </nav>
      <div className="chat" role="log" ref={chat}>
        {!thread.length && (
          <aside>
            <strong>
              {time}　 /　 {scene.venue.toUpperCase()}
            </strong>
            {brief}
          </aside>
        )}
        <div className="them">
          <Face i={person.id} />
          <article>
            <b>{person.n}</b>
            {person.intro}
          </article>
        </div>
        {thread.map(({ q, a }, j) => (
          <section key={j}>
            <div className="me">{q}</div>
            <div className="them">
              <Face i={person.id} />
              <article>
                <b>{person.n}</b>
                {a}
              </article>
            </div>
          </section>
        ))}
      </div>
      {!over ? (
        <footer>
          <div className="chips">
            {(thread.length
              ? thread.at(-1)!.h >= 0
                ? ["Can you prove it?", "Next hour", "Earlier"]
                : ["Tell me more", "Your motive?", "Any secrets?"]
              : ["Where were you?", "What did you see?", "Who was with you?"]
            ).map((x) => (
              <button key={x} onClick={() => send(x)}>
                {x}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <input
              aria-label="Question"
              value={draft}
              maxLength={250}
              onChange={(e) => type(e.target.value)}
              placeholder={
                "Ask " + person.n + " about " + game.tag(150).slice(0, 5) + "…"
              }
            />
            <small>{draft.length}/250</small>
            <button disabled={!draft.trim()} aria-label="Send">
              ↑
            </button>
          </form>
        </footer>
      ) : (
        <button className="gold" onClick={reset}>
          New case
        </button>
      )}
      {modal && (
        <div className="shade">
          <div role="dialog" aria-modal="true">
            {modal === "file" ? (
              <>
                <small>
                  {time}　 /　 {scene.venue.toUpperCase()}
                </small>
                <h2>{scene.title}</h2>
                <p>{brief}</p>
                <p>
                  Switch portraits to interview each suspect privately. Follow
                  up on unusual details. People may lie about embarrassing
                  secrets. Ask about any time in the last 24 hours using ship
                  time, for example “Where were you at{" "}
                  {game.tag(150).slice(0, 5)}?” Follow up with “Who was with
                  you?” or “Can you prove it?” Four other passengers were
                  photographed in the crew lounge at the time of death.
                </p>
                <button className="gold" onClick={() => show("")}>
                  Back to interviews
                </button>
              </>
            ) : over ? (
              <>
                <small>CASE CLOSED</small>
                <h2>
                  {state.accused === state.spec.k ? "You win!" : "You lose!"}
                </h2>
                <Face i={cast[state.spec.k].id} />
                <p>
                  You accused {cast[state.accused].n}. The killer was{" "}
                  {cast[state.spec.k].n}.
                </p>
                <p>{game.ending}</p>
                <button className="gold" onClick={reset}>
                  New case
                </button>
                <button onClick={() => show("")}>Review interviews</button>
              </>
            ) : (
              <>
                <small>ONE ACCUSATION ONLY</small>
                <h2>Who killed {scene.victim}?</h2>
                {cast.map((c, j) => (
                  <button
                    className="line"
                    key={j}
                    aria-pressed={choice === j}
                    onClick={() => choose(j)}
                  >
                    <Face i={cast[j].id} />
                    {c.n} · {c.job}
                  </button>
                ))}
                <button
                  className="gold"
                  disabled={choice < 0}
                  onClick={() => {
                    save({ ...state, accused: choice });
                    type("");
                  }}
                >
                  Confirm accusation
                </button>
                <button onClick={() => show("")}>Keep investigating</button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
registerRootComponent(App);
