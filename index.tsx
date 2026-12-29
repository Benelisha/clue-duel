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
import { Orb } from "./Orb";
import { deck, match, normalize, guess, pick } from "./game";
const mint = "#7cf6cf",
  purple = "#c4afff",
  muted = "#aaaabe";
function Game() {
  const [card, setCard] = useState(() => pick(deck)),
    [remaining, setRemaining] = useState(deck);
  const [score, setScore] = useState([0, 0]),
    [history, setHistory] = useState<string[][]>([]),
    [value, setValue] = useState(""),
    [error, setError] = useState(""),
    [result, setResult] = useState("");
  const clues = card.clues.slice(0, history.length + 1);
  function submit() {
    if (result) return;
    const name = match(value) || value.trim();
    if (!normalize(name)) return setError("Enter a keyword to guess.");
    if (history.flat().some((x) => normalize(x) === normalize(name)))
      return setError("Already guessed. Try another keyword.");
    setError("");
    setValue("");
    const win = name === card.name;
    const ai = win ? "" : guess(clues, [...history.flat(), name]);
    if (win || ai === card.name) {
      setResult(win ? "You win!" : "You lose!");
      setScore(([a, b]) => (win ? [a + 1, b] : [a, b + 1]));
    } else setHistory([...history, [name, ai]]);
  }
  function next() {
    const pool = (remaining.length === 1 ? deck : remaining).filter(
      (x) => x !== card,
    );
    setRemaining(pool);
    setCard(pick(pool));
    setHistory([]);
    setResult("");
  }
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0c0b16" }}>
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
                maxWidth: 540,
                alignSelf: "center",
                padding: 20,
                gap: 16,
              }}
            >
              <View style={[s.row, { justifyContent: "space-between" }]}>
                <Text style={[s.bold, { fontSize: 22 }]}>
                  Clue<Text style={{ color: purple }}> Duel</Text>
                </Text>
                <Text style={s.label}>
                  ROUND {score[0] + score[1] + (result ? 0 : 1)}
                </Text>
              </View>
              <View style={[s.row, { justifyContent: "space-around" }]}>
                {["YOU", "AI"]
                  .map((name, i) => (
                    <View
                      key={name}
                      style={{ width: 80, alignItems: "center" }}
                    >
                      <Text style={[s.label, { color: i ? purple : mint }]}>
                        {name}
                      </Text>
                      <Text style={s.title}>{score[i]}</Text>
                    </View>
                  ))
                  .reduce((a, b) => (
                    <>
                      {a}
                      <Orb compact busy={false} />
                      {b}
                    </>
                  ))}
              </View>
              <View accessibilityLiveRegion="polite" style={{ gap: 8 }}>
                <Text style={s.title}>{result || "Who am I?"}</Text>
                <Text
                  style={{
                    color: result ? mint : muted,
                    textAlign: "center",
                    fontSize: 16,
                  }}
                >
                  {result
                    ? (result === "You win!" ? "You guessed " : "AI guessed ") +
                      card.name +
                      "!"
                    : "Guess the secret word before the AI. You go first."}
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: "#1c192e",
                  borderRadius: 22,
                  padding: 18,
                  gap: 14,
                  borderWidth: 1,
                  borderColor: "#393451",
                }}
              >
                <Text style={[s.label, { color: purple }]}>
                  CLUE {clues.length} / 4
                </Text>
                {clues.map((c, i) => (
                  <View key={c} style={{ gap: 6 }}>
                    <Text
                      style={
                        i === clues.length - 1
                          ? [s.bold, { fontSize: 21, lineHeight: 28 }]
                          : { color: "#d7d4e7", fontSize: 16 }
                      }
                    >
                      {c}
                    </Text>
                    {history[i] && (
                      <Text style={{ color: muted, lineHeight: 20 }}>
                        × You · {history[i][0]} × AI · {history[i][1]}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
              <View style={s.row}>
                {!result && (
                  <TextInput
                    accessibilityLabel="Your guess"
                    style={{
                      flex: 1,
                      fontSize: 16,
                      color: "white",
                      backgroundColor: "#141222",
                      borderWidth: 1,
                      borderColor: "#504866",
                      paddingHorizontal: 16,
                      height: 56,
                      borderRadius: 16,
                    }}
                    placeholder="Type a keyword…"
                    placeholderTextColor={muted}
                    value={value}
                    maxLength={36}
                    onChangeText={(v) => {
                      setError("");
                      setValue(v);
                    }}
                    returnKeyType="go"
                    onSubmitEditing={submit}
                  />
                )}
                <Pressable
                  accessibilityRole="button"
                  onPress={result ? next : submit}
                  style={({ pressed }) => ({
                    flex: result ? 1 : undefined,
                    backgroundColor: pressed ? "white" : mint,
                    borderRadius: 16,
                    paddingHorizontal: 20,
                    height: 56,
                    justifyContent: "center",
                  })}
                >
                  <Text
                    style={[s.bold, { textAlign: "center", color: "#10231f" }]}
                  >
                    {result ? "Play again" : "Guess →"}
                  </Text>
                </Pressable>
              </View>
              <Text
                style={{
                  color: error ? "#ffaeaf" : muted,
                  textAlign: "center",
                  lineHeight: 20,
                }}
              >
                {error ||
                  "After each miss, the AI guesses from the same clues.\nFirst correct guess wins the round."}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  bold: { fontWeight: "700", fontSize: 16, color: "white" },
  label: { fontSize: 12, letterSpacing: 2, fontWeight: "700", color: muted },
  title: {
    fontWeight: "800",
    fontSize: 36,
    textAlign: "center",
    color: "white",
  },
});
registerRootComponent(Game);
