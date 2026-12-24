import React, { useRef, useState } from "react";
import {
  View,
  Text,
  ImageBackground,
  ScrollView,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { clock, contacts, replies, threads, todos } from "./August";
import { AugustGallery, places } from "./AugustGallery";
import type { Progress } from "./GameTypes";
type Props = {
  p: Progress;
  mark: (changes: Record<string, number>) => void;
  close: () => void;
};
const apps = [
  "메시지",
  "오늘 할 일",
  "갤러리",
  "카메라",
  "전화",
  "지도",
] as const;
const icons = [
  "chatbubble-ellipses",
  "checkbox",
  "images",
  "camera",
  "call",
  "map",
] as const;
const colors = [
  "#6c9a28",
  "#d99432",
  "#6b729c",
  "#546473",
  "#278956",
  "#3c83ac",
];
export function AugustPhone({ p, mark, close }: Props) {
  const [page, go] = useState("홈"),
    [draft, choose] = useState(-1),
    [calling, call] = useState(""),
    [tab, tabs] = useState("연락처");
  const history = useRef<React.ElementRef<typeof ScrollView>>(null),
    now = clock(p),
    list = threads(p),
    f = p.flags;
  const chat =
    page === "엄마" || page === "동네 친구들" ? list[page] : undefined;
  const final = page === "동네 친구들" && now === "18:36" && !replies[f.reply];
  const enter = (name: string) => {
    go(name);
    if (name === "엄마") mark(now >= "15:56" ? { shelter: 1 } : { read: 1 });
    if (name === "동네 친구들")
      mark(
        now >= "18:36"
          ? { lastRead: 1 }
          : now >= "13:32"
            ? { school: 1 }
            : { meet: 1 },
      );
  };
  const unread =
    !f.read ||
    (now >= "11:48" && !f.meet) ||
    (now >= "13:32" && !f.school) ||
    (now >= "15:56" && !f.shelter) ||
    (now >= "18:36" && !f.lastRead);
  const key = (label: string, fn: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ paddingHorizontal: 14, minHeight: 48, justifyContent: "center" }}
      onPress={fn}
    >
      <Text style={{ color: "white", fontSize: 18 }}>{label}</Text>
    </Pressable>
  );
  const current = places[p.room],
    photo = "photo:" + p.room;
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#101113",
        padding: 9,
        borderColor: "#65676a",
        borderWidth: 2,
        borderRadius: 24,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          padding: 7,
        }}
      >
        {["SKT   3G", now, "◢   86%  ▮"].map((x) => (
          <Text key={x} style={{ color: "#f6f6f6", fontSize: 13 }}>
            {x}
          </Text>
        ))}
      </View>
      <View style={{ flex: 1, backgroundColor: "#faf7ec" }}>
        {page !== "홈" && (
          <LinearGradient
            colors={["#8697af", "#485973"]}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {chat ? (
              key("‹", () => {
                choose(-1);
                go("메시지");
              })
            ) : (
              <View style={{ width: 44 }} />
            )}
            <Text style={{ color: "white", fontWeight: "700", fontSize: 17 }}>
              {page}
            </Text>
            {key("×", () => {
              call("");
              choose(-1);
              go("홈");
            })}
          </LinearGradient>
        )}
        {page === "홈" && (
          <ImageBackground source={require("./august.jpg")} style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{
                backgroundColor: "#09244955",
                flexGrow: 1,
              }}
            >
              <View style={{ alignSelf: "flex-end" }}>{key("×", close)}</View>
              <Text
                style={{
                  fontSize: 52,
                  textAlign: "center",
                  color: "white",
                  fontWeight: "300",
                }}
              >
                {now}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  textAlign: "center",
                  color: "white",
                  marginBottom: 30,
                }}
              >
                8월 31일
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {apps.map((x, i) => (
                  <Pressable
                    key={x}
                    accessibilityRole="button"
                    accessibilityLabel={x}
                    onPress={() => go(x)}
                    style={{
                      width: "33.33%",
                      alignItems: "center",
                      paddingVertical: 12,
                    }}
                  >
                    <LinearGradient
                      colors={["#ffffffbf", colors[i], colors[i]]}
                      style={{
                        padding: 13,
                        borderRadius: 13,
                        borderWidth: 1,
                        borderColor: "#ffffffae",
                      }}
                    >
                      <Ionicons name={icons[i]} size={30} color="white" />
                      {i === 0 && unread && (
                        <Text
                          style={{
                            position: "absolute",
                            right: -6,
                            top: -6,
                            color: "white",
                            borderRadius: 12,
                            backgroundColor: "#be3432",
                            width: 23,
                            height: 23,
                            textAlign: "center",
                            lineHeight: 23,
                          }}
                        >
                          1
                        </Text>
                      )}
                    </LinearGradient>
                    <Text
                      style={{
                        color: "white",
                        marginTop: 6,
                        fontSize: 14,
                        textShadowColor: "#000",
                        textShadowRadius: 4,
                      }}
                    >
                      {x}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </ImageBackground>
        )}
        {page === "메시지" && (
          <ScrollView>
            {(Object.keys(list) as (keyof typeof list)[])
              .filter((k) => list[k].length)
              .sort((a, b) =>
                list[b][list[b].length - 1].time.localeCompare(
                  list[a][list[a].length - 1].time,
                ),
              )
              .map((k) => {
                const last = list[k][list[k].length - 1];
                return (
                  <Pressable
                    key={k}
                    accessibilityRole="button"
                    accessibilityLabel={k}
                    onPress={() => enter(k)}
                    style={{
                      padding: 19,
                      backgroundColor: "#fafbfc",
                      borderBottomWidth: 1,
                      borderColor: "#bfc6ce",
                    }}
                  >
                    <Text
                      style={{
                        color: "#202935",
                        fontSize: 17,
                        fontWeight: "bold",
                      }}
                    >
                      {k}　
                      <Text style={{ fontSize: 12, fontWeight: "400" }}>
                        {last.time}
                      </Text>
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={{ color: "#59616c", marginTop: 8 }}
                    >
                      {last.body}
                    </Text>
                  </Pressable>
                );
              })}
          </ScrollView>
        )}
        {chat && (
          <View style={{ flex: 1, backgroundColor: "#d9e0eb" }}>
            <ScrollView
              ref={history}
              onLayout={() => history.current?.scrollToEnd({ animated: false })}
              onContentSizeChange={() =>
                history.current?.scrollToEnd({ animated: false })
              }
              contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
            >
              {chat.map((m, i) => (
                <View key={i}>
                  {chat[i - 1]?.time !== m.time && (
                    <Text
                      style={{
                        textAlign: "center",
                        color: "#455670",
                        marginVertical: 10,
                      }}
                    >
                      8월 31일　{m.time}
                    </Text>
                  )}
                  <View
                    style={{
                      alignSelf: m.who === "나" ? "flex-end" : "flex-start",
                      maxWidth: "90%",
                      marginTop: 9,
                    }}
                  >
                    <Text
                      style={{
                        textAlign: m.who === "나" ? "right" : "left",
                        color: "#3e4b5b",
                        marginBottom: 4,
                      }}
                    >
                      {m.who}
                    </Text>
                    <LinearGradient
                      colors={
                        m.who === "나"
                          ? ["#e5f9a6", "#9dc762"]
                          : ["white", "#d2d6db"]
                      }
                      style={{
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: "#989fab",
                        padding: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 15,
                          lineHeight: 23,
                          color: "#202938",
                        }}
                      >
                        {m.body}
                      </Text>
                    </LinearGradient>
                  </View>
                </View>
              ))}
            </ScrollView>
            {final && (
              <View style={{ flexDirection: "row", padding: 5, gap: 4 }}>
                {replies.map((x, i) => (
                  <Pressable
                    key={x}
                    onPress={() => choose(i)}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      backgroundColor: draft === i ? "#c0db95" : "#f6f7fa",
                      borderRadius: 7,
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        textAlign: "center",
                        color: "#24374d",
                      }}
                    >
                      {x}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            <View
              style={{
                flexDirection: "row",
                padding: 9,
                backgroundColor: "#c4ccd9",
                gap: 6,
              }}
            >
              <Text
                style={{
                  flex: 1,
                  padding: 11,
                  backgroundColor: "white",
                  color: draft < 0 ? "#74797f" : "#152431",
                  borderRadius: 24,
                }}
              >
                {draft < 0
                  ? final
                    ? "답장을 골라 주세요"
                    : "메시지 입력"
                  : replies[draft]}
              </Text>
              <Pressable
                disabled={!final || draft < 0}
                onPress={() => {
                  mark({ reply: draft });
                  choose(-1);
                }}
                style={{
                  backgroundColor: final && draft >= 0 ? "#39689d" : "#929eb0",
                  justifyContent: "center",
                  paddingHorizontal: 16,
                  borderRadius: 9,
                }}
              >
                <Text style={{ color: "white" }}>전송</Text>
              </Pressable>
            </View>
          </View>
        )}
        {page === "오늘 할 일" && (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={{ color: "#41534a", fontSize: 16 }}>8월 31일</Text>
            {todos(p).map(([x, done]) => (
              <View
                key={x}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 18,
                  borderBottomWidth: 1,
                  borderColor: "#d8d6c9",
                }}
              >
                <Text style={{ color: "#27745d", width: 26 }}>
                  {done ? "✓" : "○"}
                </Text>
                <Text
                  style={{
                    color: done ? "#696969" : "#203e40",
                    textDecorationLine: done ? "line-through" : "none",
                    fontSize: 16,
                  }}
                >
                  {x}
                </Text>
              </View>
            ))}
          </ScrollView>
        )}
        {page === "갤러리" && <AugustGallery p={p} />}
        {page === "카메라" && (
          <ImageBackground
            source={current || require("./morning.jpg")}
            style={{ flex: 1, justifyContent: "flex-end" }}
          >
            <View style={{ backgroundColor: "#0009", alignItems: "center" }}>
              {key(
                !current
                  ? "여기서는 찍을 수 없다"
                  : f[photo]
                    ? "갤러리에 저장됨"
                    : "사진 찍기",
                () => {
                  if (current && !f[photo]) mark({ [photo]: Date.now() });
                },
              )}
            </View>
          </ImageBackground>
        )}
        {page === "지도" && (
          <ImageBackground
            source={require("./aug31/worn.jpg")}
            resizeMode="contain"
            style={{ flex: 1 }}
          >
            <View style={{ marginTop: "auto", backgroundColor: "#15281feb" }}>
              {key("지금은 지도로 이동할 수 없다", () => go("홈"))}
            </View>
          </ImageBackground>
        )}
        {page === "전화" && (
          <View style={{ flex: 1, backgroundColor: "#0c1823" }}>
            {calling ? (
              <View style={{ alignItems: "center", marginTop: 65 }}>
                <Text style={{ color: "white", fontSize: 27 }}>{calling}</Text>
                <Text style={{ marginVertical: 20, color: "#b3cde7" }}>
                  연결 중…
                </Text>
                <View style={{ borderRadius: 24, backgroundColor: "#ac4032" }}>
                  {key("통화 종료", () => call(""))}
                </View>
              </View>
            ) : (
              <>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-evenly",
                  }}
                >
                  {["최근기록", "연락처"].map((x) => (
                    <Pressable
                      key={x}
                      onPress={() => tabs(x)}
                      style={{
                        flex: 1,
                        padding: 16,
                        backgroundColor: tab === x ? "#226284" : "#263543",
                      }}
                    >
                      <Text style={{ textAlign: "center", color: "white" }}>
                        {x}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <ScrollView>
                  {(tab === "연락처"
                    ? contacts
                    : f.called
                      ? ["엄마", "민준", "할머니"]
                      : ["민준", "할머니"]
                  ).map((name) => (
                    <Pressable
                      key={name}
                      accessibilityRole="button"
                      accessibilityLabel={name + "에게 전화"}
                      onPress={() => call(name)}
                    >
                      <LinearGradient
                        colors={["#26333f", "#16232e"]}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          padding: 18,
                          gap: 15,
                        }}
                      >
                        <Ionicons name="person" color="#b0cfdf" size={23} />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              color: "white",
                              fontWeight: "bold",
                              fontSize: 18,
                            }}
                          >
                            {name}
                          </Text>
                          <Text style={{ marginTop: 6, color: "#c6d8e3" }}>
                            {tab === "연락처"
                              ? "휴대전화"
                              : name === "엄마"
                                ? "수신 전화  오늘 오후 6:24"
                                : name === "민준"
                                  ? "발신 전화  8월 29일"
                                  : "수신 전화  8월 28일"}
                          </Text>
                        </View>
                        <Ionicons name="call" size={23} color="#9ed7ff" />
                      </LinearGradient>
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}
          </View>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="휴대폰 내려놓기"
        onPress={close}
        style={{ height: 44, alignItems: "center", justifyContent: "center" }}
      >
        <View
          style={{
            width: 80,
            height: 24,
            borderColor: "#afaead",
            borderWidth: 2,
            borderRadius: 16,
          }}
        />
      </Pressable>
    </View>
  );
}
