import React, { useState } from "react";
import {
  ImageBackground,
  View,
  Text,
  Pressable,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AugustGallery } from "./AugustGallery";
import { fresh, Progress } from "./GameTypes";
export function AugustEnd({
  seconds,
  replay,
  home,
  snapshot,
}: {
  seconds: number;
  replay: () => void;
  home: () => void;
  snapshot?: Progress;
}) {
  const [open, set] = useState(false);
  function button(name: string, click: () => void) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={click}
        style={{
          alignItems: "center",
          minHeight: 48,
          justifyContent: "center",
          borderRadius: 5,
          borderColor: "#fff9",
          borderWidth: 1,
          backgroundColor: "#132f28a8",
        }}
      >
        <Text style={{ fontSize: 16, color: "#fffcf4" }}>{name}</Text>
      </Pressable>
    );
  }
  if (open)
    return (
      <View style={{ flex: 1, backgroundColor: "#faf7ec", paddingTop: 32 }}>
        {button("앨범 닫기", () => set(false))}
        <AugustGallery p={snapshot || fresh("8월 31일")} />
      </View>
    );
  return (
    <ImageBackground source={require("./aug31/end.jpg")} style={{ flex: 1 }}>
      <LinearGradient
        colors={["#13152518", "#1b212790", "#081610ed"]}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            padding: 24,
            paddingBottom: 52,
            gap: 12,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              color: "white",
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            내년에는 더 오래 있다 가야지.
          </Text>
          <Text
            style={{
              fontSize: 46,
              textAlign: "center",
              fontWeight: "600",
              color: "white",
            }}
          >
            8월 31일
          </Text>
          <Text
            style={{ letterSpacing: 3, textAlign: "center", color: "white" }}
          >
            AUGUST 31
          </Text>
          <Text
            style={{
              fontSize: 16,
              textAlign: "center",
              color: "#fff5e2",
              marginVertical: 22,
            }}
          >
            클리어 시간　{Math.floor(seconds / 60)}분 {seconds % 60}초
          </Text>
          {button("앨범 다시 보기", () => set(true))}
          {button("처음으로", replay)}
          {button("일상으로 돌아가기", home)}
        </ScrollView>
      </LinearGradient>
    </ImageBackground>
  );
}
