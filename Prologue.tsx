import React from "react";
import {
  ImageBackground,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
const scenes = {
  sugar: {
    image: require("./forest.jpg"),
    title: "설탕으로 만든 집",
    line: "새들이 빵 부스러기를 모두 먹어 버렸다.\n이제 우리에게 남은 길은 하나였다.",
    action: "숲으로 들어가기  →",
    shade: "#2b1014",
  },
  summer: {
    image: require("./aug31/cover.jpg"),
    title: "8월 31일",
    line: "감성   ·   자유 탐색",
    action: "그때로 돌아가기",
    shade: "#122422",
  },
  night: {
    image: require("./blackout.jpg"),
    title: "소 등",
    line: "새벽 두 시 십칠 분, 병동의 불이 꺼졌다.\n비어 있는 옆 침대에서 호출음이 울렸다.",
    action: "눈을 뜬다",
    shade: "#030508",
  },
};
export function Prologue({
  id,
  leave,
  start,
  settings,
}: {
  id: string;
  leave: () => void;
  start: () => void;
  settings: () => void;
}) {
  const night = id === "night",
    summer = id === "summer",
    sugar = id === "sugar";
  const s = scenes[night ? "night" : summer ? "summer" : "sugar"];
  const fontFamily =
    Platform.OS === "ios" ? "AppleSDGothicNeo-Regular" : "serif";
  return (
    <ImageBackground
      source={s.image}
      style={{ flex: 1, backgroundColor: s.shade }}
    >
      <StatusBar style="light" />
      <LinearGradient
        colors={summer ? ["#00000010","#00000000","#00000000","#0d1b18aa","#0b1614dd"] : [
          s.shade + "cf",
          s.shade + "18",
          s.shade + "42",
          s.shade + "dd",
          s.shade,
        ]}
        locations={[0, 0.18, 0.4, 0.83, 1]}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <View
            style={{
              minHeight: summer ? 100 : 54,
              flexDirection: "row",
              paddingHorizontal: 8,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="나가기"
              onPress={leave}
              style={{ padding: 13 }}
            >
              <Ionicons name="close" size={24} color="white" />
            </Pressable>
            <Text
              style={{
                color: "#fff",
                fontSize: 13,
                flexShrink: 1,
                fontWeight: "600",
                letterSpacing: 5,
              }}
            >
              UNROOM
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="설정"
              onPress={settings}
              style={{ padding: 13 }}
            >
              <Ionicons name="settings-outline" size={22} color="white" />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "flex-end",
              alignItems: "center",
              paddingHorizontal: 20,
              paddingBottom: night || summer ? 52 : 32,
            }}
          >
            {night && (
              <Text
                style={{ color: "#cad0d4", letterSpacing: 6, fontSize: 15 }}
              >
                제 3 병 동
              </Text>
            )}
            <Text
              style={{
                fontFamily,
                fontWeight: "600",
                color: "#fff8e9",
                fontSize: night ? 76 : summer ? 46 : 34,
                textAlign: "center",
                marginVertical: 15,
                textShadowColor: "#0009",
                textShadowRadius: 9,
              }}
            >
              {s.title}
            </Text>
            {summer && (
              <Text
                style={{
                  letterSpacing: 4,
                  fontSize: 13,
                  color: "#fff",
                  marginBottom: 70,
                }}
              >
                AUGUST 31
              </Text>
            )}
            <Text
              style={{
                fontFamily,
                color: "#fff9ef",
                fontSize: 16,
                lineHeight: 26,
                textAlign: "center",
                marginBottom: summer ? 20 : 38,
                textShadowColor: "#000",
                textShadowRadius: 5,
              }}
            >
              {s.line}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={start}
              style={({ pressed }) => ({
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                opacity: pressed ? 0.6 : 1,
                minHeight: summer ? 50 : 56,
                paddingHorizontal: 14,
                width: summer ? "100%" : undefined,
                borderColor: summer ? "#ffffff70" : "#dabb86",
                borderWidth: summer ? 1 : 0,
                borderBottomWidth: night ? 0 : 1,
                borderRadius: summer ? 3 : 0,
                backgroundColor: summer ? "#10211d80" : "transparent",
              })}
            >
              {night && (
                <Ionicons name="eye-outline" size={28} color="#f29995" />
              )}
              <Text
                style={{
                  fontFamily,
                  fontSize: night ? 23 : 18,
                  color: sugar ? "#ffdb9d" : "#fff",
                  letterSpacing: night ? 3 : 1,
                }}
              >
                {s.action}
              </Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}
