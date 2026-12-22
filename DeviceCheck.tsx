import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, AppState } from "react-native";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
const samples = [
  ["설탕으로 만든 집", require("./sugarLoop.wav"), 0.34],
  ["소등", require("./nightLoop.wav"), 0.22],
  ["8월 31일", require("./summerLoop.wav"), 0.34],
  ["버튼", require("./switch.wav"), 1],
  ["아이템 획득", require("./collect.wav"), 1],
  ["입력 오류", require("./miss.wav"), 1],
  ["호출음", require("./call.wav"), 1],
  ["발소리", require("./foot.wav"), 1],
  ["문 두드림", require("./knock.wav"), 1],
  ["클리어", require("./resolve.wav"), 1],
] as const;
export function DeviceCheck({ dark }: { dark: boolean }) {
  const fg = dark ? "#faf9f7" : "#181a19",
    bg = dark ? "#252826" : "white";
  const [status, write] = useState(
    "벨소리 모드를 켜고 작은 음량부터 시작하세요.",
  );
  const player = useAudioPlayer(null);
  const generation = useRef(0);
  function stop() {
    generation.current++;
    player.pause();
    write("재생을 멈췄어요.");
  }
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") stop();
    });
    return () => {
      sub.remove();
      generation.current++;
    };
  }, []);
  function play(index: number) {
    const [label, file, volume] = samples[index];
    try {
      stop();
      player.replace(file);
      player.volume = volume;
      player.loop = index < 3;
      player.play();
      write((index < 3 ? "반복 재생 · " : "효과음 · ") + label);
    } catch {
      write("재생할 수 없어요. 다시 시도해 주세요.");
    }
  }
  async function feel(i: number) {
    const request = ++generation.current;
    try {
      if (i === 0) await Haptics.selectionAsync();
      else
        await Haptics.impactAsync(
          i === 1
            ? Haptics.ImpactFeedbackStyle.Medium
            : Haptics.ImpactFeedbackStyle.Heavy,
        );
      if (request === generation.current)
        write("진동을 요청했어요. 저전력 모드에서는 느껴지지 않을 수 있어요.");
    } catch {
      if (request === generation.current)
        write("이 기기에서 진동을 사용할 수 없어요.");
    }
  }
  const action = (name: string, fn: () => void) => (
    <Pressable
      key={name}
      accessibilityRole="button"
      onPress={fn}
      style={({ pressed }) => ({
        minWidth: 48,
        minHeight: 48,
        padding: 14,
        borderRadius: 12,
        backgroundColor: bg,
        opacity: pressed ? 0.55 : 1,
        flexGrow: 1,
        alignItems: "center",
      })}
    >
      <Text style={{ color: fg, fontSize: 16 }}>{name}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ color: fg, fontSize: 16, lineHeight: 24 }}>{status}</Text>
      {action("소리 정지", stop)}
      <Text style={{ color: fg, fontWeight: "600" }}>진동 체험</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {["선택", "발소리", "문 두드림"].map((s, i) =>
          action(s + " 진동", () => void feel(i)),
        )}
      </View>
      <Text style={{ color: fg, fontWeight: "600" }}>
        배경 음악 · 반복 재생
      </Text>
      {samples.slice(0, 3).map(([s], i) => action(s, () => play(i)))}
      <Text style={{ color: fg, fontWeight: "600" }}>효과음</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        {samples.slice(3).map(([s], i) => action(s, () => play(i + 3)))}
      </View>
      <Text style={{ color: fg, lineHeight: 21 }}>
        이 화면은 게임 설정과 별도로 작동해요. 실제 게임의 진동은 설정에서 켜
        주세요.
      </Text>
    </View>
  );
}
