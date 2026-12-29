import { registerRootComponent } from "expo";
import { useState, useEffect, useRef } from "react";
import { answer, build, brief, cast, endings } from "./game";
import "./style.css";
type Message = { q: string; a: string };
function fresh() {
  return {
    k: Math.floor(Math.random() * 4),
    logs: cast.map(() => [] as Message[]),
    accused: -1,
  };
}
function load() {
  try {
    return JSON.parse(sessionStorage.getItem("plume1") || "null") || fresh();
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
  const game = build(state.k),
    person = cast[i],
    thread = state.logs[i],
    over = state.accused >= 0;
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("plume1", JSON.stringify(state));
    } catch {}
  }, [state]);
  useEffect(() => {
    const box = chat.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [i, state]);
  function send(q: string) {
    q = q.trim();
    if (!q || over) return;
    const a = answer(game, i, q, thread.at(-1)?.a);
    save({
      ...state,
      logs: state.logs.map((l, j) => (i === j ? [...l, { q, a }] : l)),
    });
    type("");
  }
  function reset() {
    save(fresh());
    select(0);
    type("");
    show("");
    choose(-1);
  }
  return (
    <main>
      <header>
        <div>
          <small>THE GRAND PLUME　✦　CASE 01</small>
          <h1>Death by Duck</h1>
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
            <Face i={j} />
            <b>{c.n}</b>
            <small>{c.job}</small>
          </button>
        ))}
      </nav>
      <div className="chat" role="log" ref={chat}>
        {!thread.length && (
          <aside>
            <strong>9:00 PM　 /　 BALLROOM</strong>
            {brief}
          </aside>
        )}
        <div className="them">
          <Face i={i} />
          <article>
            <b>{person.n}</b>
            {person.intro}
          </article>
        </div>
        {thread.map(({ q, a }, j) => (
          <section key={j}>
            <div className="me">{q}</div>
            <div className="them">
              <Face i={i} />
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
              ? ["Tell me more", "Your alibi?", "Any secrets?"]
              : ["Where were you?", "What did you see?", "Why hate Hector?"]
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
              placeholder={"Ask " + person.n + " anything…"}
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
                <small>CONFIDENTIAL　 /　 01</small>
                <h2>Death by Duck</h2>
                <p>{brief}</p>
                <p>
                  Switch portraits to interview each suspect privately. Follow
                  up on unusual details. People may lie about embarrassing
                  secrets. Look for a witness who can place someone at the
                  table.
                </p>
                <button className="gold" onClick={() => show("")}>
                  Back to interviews
                </button>
              </>
            ) : over ? (
              <>
                <small>CASE CLOSED</small>
                <h2>{state.accused === state.k ? "You win!" : "You lose!"}</h2>
                <Face i={state.k} />
                <p>
                  You accused {cast[state.accused].n}. The killer was{" "}
                  {cast[state.k].n}.
                </p>
                <p>{endings[state.k]}</p>
                <button className="gold" onClick={reset}>
                  New case
                </button>
                <button onClick={() => show("")}>Review interviews</button>
              </>
            ) : (
              <>
                <small>ONE ACCUSATION ONLY</small>
                <h2>Who killed Hector?</h2>
                {cast.map((c, j) => (
                  <button
                    className="line"
                    key={j}
                    aria-pressed={choice === j}
                    onClick={() => choose(j)}
                  >
                    <Face i={j} />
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
