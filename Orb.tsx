import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  View,
} from "react-native";
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  RadialGradient,
  Stop,
  Circle,
} from "react-native-svg";

// Draw one oval, then rotate copies around the center like a spirograph.
// https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Basic_shapes
// An ellipse repeats after half a turn, so space 24 copies across 180 degrees.
const rings: number[] = [];
for (let angle = 0; angle < 180; angle += 7.5) rings.push(angle);

export function Orb({ busy, compact }: { busy: boolean; compact: boolean }) {
  const size = compact ? 108 : 280;
  const turn = useRef(new Animated.Value(0)).current;
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduce,
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (reduce) return;
    const spin = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: busy ? 4500 : 24000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
        isInteraction: false,
      }),
    );
    spin.start();
    return () => spin.stop();
  }, [turn, reduce, busy]);

  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  return (
    <View style={{ alignSelf: "center", width: size, height: size }}>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Svg width={size} height={size} viewBox="0 0 300 300">
          <Defs>
            <RadialGradient id="halo">
              <Stop offset="0" stopColor="#7743e5" stopOpacity={0.12} />
              <Stop offset="0.6" stopColor="#974bff" stopOpacity={0.35} />
              <Stop offset="1" stopColor="#914bff" stopOpacity={0} />
            </RadialGradient>
            <LinearGradient id="silk" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#69dcff" />
              <Stop offset="0.45" stopColor="#a277ff" />
              <Stop offset="0.8" stopColor="#ff81db" />
              <Stop offset="1" stopColor="#ffbc93" />
            </LinearGradient>
          </Defs>
          <Circle cx={150} cy={150} r={150} fill="url(#halo)" />
          {rings.map((angle) => (
            <Ellipse
              key={angle}
              cx={150}
              cy={150}
              rx={119}
              ry={53}
              transform={`rotate(${angle} 150 150)`}
              fill="none"
              stroke="url(#silk)"
              strokeWidth={compact ? 2.5 : 1.6}
              opacity={0.85}
            />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}
