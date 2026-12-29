import { registerRootComponent } from "expo";
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { deck, ask, match, normalize, guess, pick } from "./game";
const green = "#67d89b",
  gold = "#f1c369",
  gray = "#292d36",
  ink = "#111418";
function Button({
  label,
  on,
  color = gray,
}: {
  label: string;
  on: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={on}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: color,
        borderRadius: 7,
        paddingVertical: 17,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Text
        style={[
          s.bold,
          { textAlign: "center", color: color === gray ? "white" : ink },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
function Game() {
  const [mode, modeTo] = useState<"setup" | "ask" | "duel">("setup");
  const [secret, setSecret] = useState(""),
    [pool, setPool] = useState(deck);
  const [score, setScore] = useState([0, 0]),
    [rows, setRows] = useState<{ text: string; mark: string }[]>([]),
    [value, setValue] = useState(""),
    [error, setError] = useState(""),
    [result, setResult] = useState("");
  const setup = mode === "setup",
    ai = mode === "ask",
    limit = ai || setup ? 6 : 4;
  const q = ask(pool.length ? pool : deck);
  const card = deck.find((c) => c.name === secret);
  const input = !result && !ai;
  function finish(win: boolean) {
    setResult(win ? "You win!" : "You lose!");
    setScore(([a, b]) => (win ? [a + 1, b] : [a, b + 1]));
  }
  function start(next: typeof mode, word = "") {
    modeTo(next);
    setSecret(word);
    setRows([]);
    setValue("");
    setError("");
    setResult("");
    setPool(deck);
  }
  function answer(yes: boolean) {
    if (result) return;
    if (q.name && yes !== (q.name === secret))
      return setError("Check your secret and answer again.");
    setError("");
    const next = yes ? q.yes : q.no;
    setRows([...rows, { text: q.text, mark: yes ? "YES" : "NO" }]);
    if (q.name && yes) finish(false);
    else if (!next.length || rows.length === limit - 1) finish(true);
    else setPool(next);
  }
  function submit(raw = value) {
    const word = match(raw) || raw.trim();
    if (!word) return setError("Type a subject first.");
    if (setup) return start("ask", word);
    if (!card || result) return;
    if (!normalize(word)) return setError("Enter a keyword.");
    const used = rows.flatMap((r) => [r.text, r.mark]);
    if (used.some((x) => normalize(x) === normalize(word)))
      return setError("Already guessed. Try again.");
    setValue("");
    setError("");
    const win = word === secret;
    const bot = win
      ? "—"
      : guess(card.clues.slice(0, rows.length + 1), [...used, word]);
    setRows([...rows, { text: word, mark: bot }]);
    if (win || bot === secret) finish(win);
  }
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: ink }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: 500,
                alignSelf: "center",
                padding: 18,
                gap: 16,
              }}
            >
              <View style={[s.row, { justifyContent: "space-between" }]}>
                <Text style={s.label}>YOU {score[0]}</Text>
                <Text style={[s.bold, { fontSize: 21 }]}>Clue Duel</Text>
                <Text style={[s.label, { color: gold }]}>AI {score[1]}</Text>
              </View>
              <View style={s.row}>
                {"MYSTERY".split("").map((l, i) => {
                  const mark = rows[i]?.mark;
                  const color = setup
                    ? [green, gray, gold, gray, green, gray, green][i]
                    : ai && mark
                      ? mark === "YES"
                        ? green
                        : gold
                      : mark
                        ? green
                        : gray;
                  return (
                    <View
                      key={i}
                      style={{
                        flex: 1,
                        aspectRatio: 1,
                        backgroundColor: color,
                        justifyContent: "center",
                        borderRadius: 4,
                      }}
                    >
                      <Text
                        style={[
                          s.title,
                          {
                            fontSize: 22,
                            color: color === gray ? "white" : ink,
                          },
                        ]}
                      >
                        {l}
                      </Text>
                    </View>
                  );
                })}
              </View>
              {setup ? (
                <>
                  <Text style={s.title}>Pick a secret subject</Text>
                  <Text style={s.note}>
                    Give the AI six yes-or-no questions to guess it. Choose a
                    known subject for a fair match.
                  </Text>
                  <View style={s.row}>
                    {["Tiger", "Paris", "Guitar", "Pizza"].map((v) => (
                      <Button key={v} label={v} on={() => submit(v)} />
                    ))}
                  </View>
                  <Text style={s.note}>
                    Or type your own. The AI knows 32 subjects.
                  </Text>
                </>
              ) : (
                <>
                  <Text style={[s.label, { textAlign: "center" }]}>
                    {result
                      ? "ROUND OVER"
                      : (ai ? "AI ASKS" : "YOUR GUESS") +
                        "   " +
                        (rows.length + 1) +
                        " / " +
                        limit}
                  </Text>
                  <Text accessibilityLiveRegion="polite" style={s.title}>
                    {result || (ai ? q.text : card?.clues[rows.length])}
                  </Text>
                  {(ai || result) && (
                    <Text selectable style={s.note}>
                      {result ? "Answer" : "Your secret"} · {secret}
                    </Text>
                  )}
                  {!ai && <Text style={s.note}>Your guesses / AI guesses</Text>}
                  <View style={{ gap: 6 }}>
                    {Array.from({ length: limit }, (_, i) => {
                      const row = rows[i],
                        active = i === rows.length && !result;
                      return (
                        <View
                          key={i}
                          style={[s.row, { alignItems: "stretch" }]}
                        >
                          <View
                            style={[
                              s.tile,
                              {
                                flex: ai ? 4 : 1,
                                borderColor: active ? "#a0a9bb" : "#373d47",
                              },
                            ]}
                          >
                            <Text style={s.cell}>
                              {row?.text || (active ? "•••" : "")}
                            </Text>
                          </View>
                          <View
                            style={[
                              s.tile,
                              {
                                flex: 1,
                                backgroundColor: row
                                  ? ai
                                    ? row.mark === "YES"
                                      ? green
                                      : gold
                                    : gray
                                  : "transparent",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                s.cell,
                                {
                                  fontWeight: "800",
                                  color: ai ? ink : "white",
                                },
                              ]}
                            >
                              {row?.mark}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </>
              )}
              {error && <Text style={[s.note, { color: gold }]}>{error}</Text>}
              {input && (
                <>
                  <TextInput
                    accessibilityLabel={setup ? "Secret subject" : "Your guess"}
                    style={[
                      s.tile,
                      {
                        color: "white",
                        fontSize: 17,
                        padding: 14,
                        backgroundColor: "#1c2027",
                      },
                    ]}
                    placeholder={
                      setup ? "Enter a subject…" : "Enter your guess…"
                    }
                    placeholderTextColor="#abb1bd"
                    value={value}
                    maxLength={250}
                    onChangeText={(v) => {
                      setError("");
                      setValue(v);
                    }}
                    returnKeyType="go"
                    onSubmitEditing={() => submit()}
                  />
                  <Text
                    style={[s.note, { textAlign: "right", marginTop: -12 }]}
                  >
                    {value.length} / 250
                  </Text>
                  <View style={s.row}>
                    <Button
                      color={green}
                      label={setup ? "Let AI guess" : "Guess"}
                      on={() => submit()}
                    />
                  </View>
                  {setup && (
                    <View style={s.row}>
                      <Button
                        label="Play the original guessing duel"
                        on={() => start("duel", pick(deck).name)}
                      />
                    </View>
                  )}
                </>
              )}
              {ai && !result && (
                <View style={s.row}>
                  <Button color={green} label="Yes" on={() => answer(true)} />
                  <Button color={gold} label="No" on={() => answer(false)} />
                </View>
              )}
              {result && (
                <View style={s.row}>
                  <Button
                    color={green}
                    label="Play again"
                    on={() => start("setup")}
                  />
                </View>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  tile: {
    borderWidth: 1.5,
    borderColor: "#373d47",
    borderRadius: 5,
    minHeight: 40,
    padding: 7,
    justifyContent: "center",
  },
  cell: { fontSize: 15, color: "white", textAlign: "center" },
  note: { color: "#bcc2cc", textAlign: "center", lineHeight: 21, fontSize: 15 },
  bold: { fontWeight: "800", fontSize: 16, color: "white" },
  label: { fontSize: 14, letterSpacing: 2, fontWeight: "800", color: green },
  title: {
    fontWeight: "800",
    fontSize: 28,
    textAlign: "center",
    color: "white",
  },
});
registerRootComponent(Game);
