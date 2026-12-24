import { AugustPhone } from "./AugustPhone";
import { clock, morningMessage } from "./August";
import { cutsFor, cases, Still } from "./SummerCuts";
import { useSession } from "./Session";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  ImageBackground,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { GameProps, fresh } from "./GameTypes";
import { Action, Story, step } from "./Story";
// 사진과 터치 지점에 같은 배율을 적용한다. 화면 가장자리의 물건도 누를 수 있어야 한다.
export function sceneFrame(width: number, height: number, ratio: number, actions: Action[]) {
  let w = Math.max(width, height * ratio);
  for (const { spot } of actions) {
    if (!spot) continue;
    const dx = Math.abs(spot[0] - 50), dy = Math.abs(spot[1] - 50);
    if (dx) w = Math.min(w, Math.max(1, width - 48) * 50 / dx);
    if (dy) w = Math.min(w, Math.max(1, height - 48) * 50 * ratio / dy);
  }
  // 과도한 확대를 피하고, 원본의 중앙 80% 이상을 남긴다.
  w = Math.min(w, 1.25 * width, 1.25 * height * ratio);
  const h = w / ratio;
  return { width: w, height: h, left: (width-w)/2, top: (height-h)/2 };
}

export function Player({
  story,
  first,
  ...props
}: GameProps & { story: Story; first: string }) {
  const [p, update] = useState(() => props.initial || fresh(first)),
    [note, say] = useState(""),
    [panel, open] = useState(""),
    [lock, inspect] = useState<Action>(),
    [digits, dial] = useState("0000");
  const [phone, showPhone] = useState(false);
  const startY = useRef(0);
  const [film, play] = useState<Still[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!film.length) return;
    const timer = setTimeout(
      () => {
        setReady(false);
        play((old) => old.slice(1));
      },
      ready ? film[0][2] : 3500,
    );
    return () => clearTimeout(timer);
  }, [film, ready]);
  const sc = story(p),
    ink = sc.tone || "#49271f",
    cream = sc.tone ? "#fffaee" : "#fff4e7";
  const { save, finish, cue, shake } = useSession(
    props,
    p,
    sc.tone ? "summer" : "sugar",
    panel === "메뉴" || panel === "힌트",
  );
  const notified = useRef(false);
  useEffect(() => {
    if (first !== "작은 방" || props.initial || notified.current) return;
    notified.current = true;
    cue("call");
  }, []);
  const sheet = useRef<React.ElementRef<typeof ScrollView>>(null);
  useEffect(() => {
    save(p);
    sheet.current?.scrollTo({ y: 0, animated: false });
  }, [p]);
  useEffect(() => {
    let b = BackHandler.addEventListener("hardwareBackPress", () => {
      if (phone) showPhone(false);
      else if (lock) inspect(undefined);
      else open(panel ? "" : "메뉴");
      return true;
    });
    return () => b.remove();
  }, [panel, lock, phone]);
  const [lockedScreen, setLockedScreen] = useState(true);
  const failures = useRef(0);
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  function act(a: Action) {
    if (sc.tone && a.label === "휴대폰" && p.flags.read) {
      showPhone(true);
      return;
    }
    if (a.digits && lock && cooldown) return;
    if (a.finish) {
      finish(a.finish);
      return;
    }
    if (a.code && !lock) {
      cue(a.digits ? "call" : "tap");
      setLockedScreen(true);
      inspect(a);
      dial(a.digits ? "" : "0000");
      return;
    }
    const result = step(p, a, digits);
    if (result.p === p) {
      cue("miss");
      say(result.note);
      if (a.digits) {
        dial("");
        say("비밀번호가 맞지 않는다.");
        if (++failures.current === 5) {
          setCooldown(3);
          failures.current = 0;
        }
      }
      return;
    }
    cue(a.give || a.code ? "find" : "tap");
    if (sc.tone && props.motion) play(cutsFor(p, a));
    update(result.p);
    say(result.note);
    inspect(undefined);
    open("");
  }
  const text = (s: string, size = 16, bold = false) => (
    <Text
      style={{
        fontSize: size,
        fontWeight: bold ? "700" : "400",
        color: ink,
        lineHeight: size * 1.5,
      }}
    >
      {s}
    </Text>
  );
  const btn = (
    s: string,
    fn: () => void,
    description?: string,
    scene = false,
  ) => (
    <Pressable
      accessibilityRole="button"
      key={s}
      accessibilityLabel={description}
      onPress={() => {
        if (/^[0-9▲▼⌫]$/.test(s)) cue("tap");
        fn();
      }}
      style={({ pressed }) => ({
        backgroundColor: scene
          ? pressed
            ? "#252021"
            : sc.tone
              ? "#143832ed"
              : "#49252ced"
          : pressed
            ? "#dfbf99"
            : "#fffffff2",
        ...(scene
          ? {
              flexGrow: 1,
              flexBasis: "45%" as const,
              borderWidth: 1,
              borderColor: "#ffecd380",
            }
          : {}),
        borderRadius: 13,
        paddingHorizontal: description ? 4 : 12,
        paddingVertical: 12,
        minHeight: 48,
        minWidth: 48,
        alignItems: "center",
        justifyContent: "center",
      })}
    >
      {scene ? (
        <Text
          style={{
            color: "#fff5e7",
            fontSize: 16,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {s}
        </Text>
      ) : (
        text(s, 16, true)
      )}
    </Pressable>
  );
  const shade = sc.tone ? "#0b211e" : "#32141b";
  const menu = () => open("메뉴");
  const fitSpots = !!sc.tone && sc.actions.some((a) => a.spot);
  const [area, measure] = useState({width: 0, height: 0});
  const [photo, setPhoto] = useState<{source: number; ratio: number}>();
  useEffect(() => {
    if (!fitSpots || !Image) return;
    let active = true;
    const done = (w: number, h: number) => {
      if (active && w > 0 && h > 0) setPhoto({source: sc.art, ratio: w / h});
    };
    if (typeof sc.art === "string") Image.getSize(sc.art, done);
    else {
      const asset = Image.resolveAssetSource(sc.art);
      if (asset?.width && asset.height) done(asset.width, asset.height);
    }
    return () => { active = false; };
  }, [fitSpots, sc.art]);
  const frame = fitSpots && area.width && area.height && photo?.source === sc.art
    ? sceneFrame(area.width, area.height, photo.ratio, sc.actions) : undefined;
  if (film.length) {
    const [image, line] = film[0];
    return (
      <ImageBackground
        key={String(image)}
        source={image}
        onLoad={() => setReady(true)}
        style={{ flex: 1, backgroundColor: "#14231e" }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="연출 건너뛰기"
          onPress={() => {
            setReady(false);
            play([]);
          }}
          style={{ flex: 1, justifyContent: "flex-end" }}
        >
          <LinearGradient
            colors={["transparent", "#07120dda"]}
            style={{ paddingHorizontal: 18, paddingVertical: 94 }}
          >
            <Text style={{ color: "white", textAlign: "center", fontSize: 17 }}>
              {line}
            </Text>
          </LinearGradient>
        </Pressable>
      </ImageBackground>
    );
  }
  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake }] }}>
      <ImageBackground
        source={
          fitSpots
            ? undefined
            : p.room === "여행 가방"
              ? cases[p.flags.pack || 0]
              : sc.art
        }
        style={{ flex: 1, backgroundColor: shade }}
        resizeMode="cover"
      >
        <StatusBar style="light" />
        <LinearGradient
          style={{ flex: 1 }}
          colors={[
            shade + "ed",
            shade + "38",
            shade + "00",
            shade + "df",
            shade,
          ]}
          locations={[0, 0.21, 0.48, 0.79, 1]}
        >
          <SafeAreaView style={{ flex: 1, justifyContent: "space-between" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
              }}
            >
              <Pressable
                accessibilityLabel="메뉴"
                accessibilityRole="button"
                style={{ padding: 13 }}
                onPress={menu}
              >
                <Ionicons name="close" size={24} color="white" />
              </Pressable>
              <Text
                style={{
                  flex: 1,
                  color: "#fff8ee",
                  textAlign: "center",
                  fontSize: 17,
                  fontWeight: "600",
                }}
              >
                {sc.title}
                {sc.tone ? "   " + clock(p) : ""}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="설정"
                onPress={menu}
                style={{ padding: 13 }}
              >
                <Ionicons name="settings-outline" color="#fff8ee" size={23} />
              </Pressable>
            </View>
            <View style={{ flex: 1, overflow: "hidden" }}
              onLayout={fitSpots ? e => measure(e.nativeEvent.layout) : undefined}>
              <View style={frame ? {position: "absolute", ...frame} : {flex: 1}}>
              {fitSpots && (
                <ImageBackground
                  source={sc.art}
                  resizeMode="contain"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                  }}
                >
                  <LinearGradient
                    colors={[shade, shade + "00", shade + "00", shade]}
                    locations={[0, 0.09, 0.9, 1]}
                    style={{ flex: 1 }}
                  />
                </ImageBackground>
              )}
              {sc.actions.map(
                (a) =>
                  a.spot && (
                    <Pressable
                      key={a.label}
                      accessibilityRole="button"
                      accessibilityLabel={a.label}
                      onPress={() => act(a)}
                      style={{
                        position: "absolute",
                        top: (a.spot[1] + "%") as any,
                        left: (a.spot[0] + "%") as any,
                        margin: -24,
                        width: 48,
                        height: 48,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          width: 25,
                          height: 25,
                          borderWidth: 1.5,
                          borderColor: "white",
                          borderRadius: 20,
                          backgroundColor: "#1c100bcc",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <View
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 5,
                            backgroundColor: "white",
                          }}
                        />
                      </View>
                    </Pressable>
                  ),
              )}
              </View>
            </View>
            <View
              style={{
                backgroundColor: shade + "90",
                marginHorizontal: 12,
                padding: 17,
                borderRadius: 20,
                maxHeight: "42%",
              }}
            >
              <ScrollView ref={sheet} contentContainerStyle={{ gap: 12 }}>
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 17,
                    lineHeight: 26,
                    color: "#fff8ed",
                    textShadowColor: "#000",
                    textShadowRadius: 5,
                  }}
                >
                  {note || sc.text}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  {note
                    ? btn("확인", () => say(""))
                    : sc.actions
                        .filter((a) => !a.spot)
                        .map((a) =>
                          btn(a.label, () => act(a), undefined, true),
                        )}
                </View>
              </ScrollView>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                paddingVertical: 6,
              }}
            >
              {sc.tone && p.flags.read && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="휴대폰 열기"
                  onPress={() => showPhone(true)}
                  style={{
                    flex: 1,
                    minWidth: 48,
                    alignItems: "center",
                    paddingVertical: 10,
                    gap: 5,
                  }}
                >
                  <Ionicons
                    name="phone-portrait-outline"
                    color="#ffecd3"
                    size={21}
                  />
                  <Text style={{ color: "#ffecd3", fontSize: 14 }}>휴대폰</Text>
                </Pressable>
              )}
              {(["기록", "힌트", "조사", "소지품"] as const).map((k) =>
                k === "조사" && !sc.actions.some((a) => a.spot) ? null : (
                  <Pressable
                    key={k}
                    accessibilityRole="button"
                    accessibilityLabel={k === "조사" ? "조사할 곳" : k}
                    style={{
                      flex: 1,
                      minWidth: 48,
                      minHeight: 48,
                      alignItems: "center",
                      gap: 5,
                      paddingVertical: 10,
                    }}
                    onPress={() => open(k)}
                  >
                    <Ionicons
                      name={
                        (
                          {
                            기록: "book-outline",
                            힌트: "bulb-outline",
                            조사: "search-outline",
                            소지품: "bag-handle-outline",
                          } as const
                        )[k]
                      }
                      color="#ffecd3"
                      size={21}
                    />
                    <Text
                      style={{
                        color: "#ffecd3",
                        fontSize: 14,
                        textAlign: "center",
                      }}
                    >
                      {k === "조사" ? "조사할 곳" : k}
                    </Text>
                  </Pressable>
                ),
              )}
            </View>
            {phone && (
              <Modal
                transparent
                animationType="fade"
                visible
                onRequestClose={() => showPhone(false)}
              >
                <SafeAreaView
                  style={{ flex: 1, padding: 14, backgroundColor: "#0b191990" }}
                >
                  <AugustPhone
                    p={p}
                    close={() => showPhone(false)}
                    mark={(patch) =>
                      update((old) => ({
                        ...old,
                        flags: { ...old.flags, ...patch },
                      }))
                    }
                  />
                </SafeAreaView>
              </Modal>
            )}
            <Modal
              transparent
              animationType="fade"
              visible={!!panel || !!lock}
              onRequestClose={() => {
                inspect(undefined);
                open("");
                say("");
              }}
            >
              <View
                style={{
                  flex: 1,
                  backgroundColor: "#16100fc0",
                  justifyContent: "center",
                  padding: 20,
                }}
              >
                <Animated.View
                  style={{
                    transform: [{ translateX: shake }],
                    justifyContent: "center",
                    flex: 1,
                  }}
                >
                  <ImageBackground
                    source={lock?.digits ? require("./phone.jpg") : undefined}
                    imageStyle={
                      lock?.digits
                        ? { borderRadius: 46, transform: [{ scale: 1.02 }] }
                        : undefined
                    }
                    resizeMode="stretch"
                    style={
                      lock?.digits
                        ? {
                            width: "100%",
                            maxWidth: 340,
                            alignSelf: "center",
                            height: "96%",
                            maxHeight: 660,
                            overflow: "hidden",
                            borderRadius: 46,
                            paddingVertical: 66,
                            paddingHorizontal: 18,
                          }
                        : { maxHeight: "90%" }
                    }
                  >
                    {lock?.digits && lockedScreen ? (
                      <ImageBackground
                        source={require("./august.jpg")}
                        style={{
                          flex: 1,
                          borderRadius: 10,
                          overflow: "hidden",
                        }}
                      >
                        <LinearGradient
                          colors={["#071524cf", "#0715246e", "#02140bd9"]}
                          style={{ flex: 1 }}
                        >
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="닫기"
                            style={{ alignSelf: "flex-start", padding: 14 }}
                            onPress={() => {
                              inspect(undefined);
                              say("");
                            }}
                          >
                            <Ionicons name="close" color="white" size={23} />
                          </Pressable>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="암호 입력"
                            onTouchStart={(e) => {
                              startY.current = e.nativeEvent.pageY;
                            }}
                            onTouchEnd={(e) => {
                              if (startY.current - e.nativeEvent.pageY > 32)
                                setLockedScreen(false);
                            }}
                            onPress={() => {
                              cue("tap");
                              setLockedScreen(false);
                            }}
                            style={{
                              flex: 1,
                              alignItems: "center",
                              justifyContent: "space-between",
                              paddingBottom: 16,
                            }}
                          >
                            <View style={{ alignItems: "center", gap: 5 }}>
                              <Text style={{ fontSize: 15, color: "white" }}>
                                8월 31일
                              </Text>
                              <Text
                                style={{
                                  fontSize: 48,
                                  color: "white",
                                  fontWeight: "300",
                                }}
                              >
                                09:12
                              </Text>
                            </View>
                            <View
                              style={{
                                padding: 14,
                                borderRadius: 6,
                                backgroundColor: "#152331ed",
                                width: "91%",
                                gap: 8,
                              }}
                            >
                              <Text style={{ color: "#c3ddef", fontSize: 13 }}>
                                새 문자메시지 (1)　　 오전 9:12
                              </Text>
                              <Text
                                style={{ color: "white", fontWeight: "bold" }}
                              >
                                엄마
                              </Text>
                              <Text style={{ color: "white", lineHeight: 20 }}>
                                {morningMessage}
                              </Text>
                            </View>
                            <View style={{ alignItems: "center", gap: 12 }}>
                              <Text style={{ color: "white" }}>
                                위로 쓸어올려 열기
                              </Text>
                              <View
                                style={{
                                  height: 4,
                                  width: 90,
                                  borderRadius: 3,
                                  backgroundColor: "white",
                                }}
                              />
                            </View>
                          </Pressable>
                        </LinearGradient>
                      </ImageBackground>
                    ) : (
                      <View
                        style={{
                          backgroundColor: lock?.digits ? "#e6ebe2" : cream,
                          maxHeight: "100%",
                          padding: lock ? 10 : 20,
                          borderRadius: 22,
                        }}
                      >
                        <ScrollView contentContainerStyle={{ gap: 14 }}>
                          {lock?.digits ? (
                            <ImageBackground source={require("./august.jpg")}>
                              <View
                                style={{
                                  backgroundColor: "#03182990",
                                  alignItems: "center",
                                  padding: 10,
                                }}
                              >
                                <Text style={{ fontSize: 32, color: "white" }}>
                                  09:12
                                </Text>
                                <Text style={{ color: "white" }}>8월 31일</Text>
                              </View>
                            </ImageBackground>
                          ) : (
                            text(lock?.label || panel, 21, true)
                          )}
                          {lock ? (
                            <>
                              {cooldown && lock.digits
                                ? text(cooldown + "초 뒤에 다시 시도해 주세요.")
                                : note
                                  ? text(note)
                                  : null}
                              {lock.digits ? (
                                <>
                                  <Text
                                    style={{
                                      textAlign: "center",
                                      letterSpacing: 8,
                                      fontSize: 25,
                                      color: ink,
                                    }}
                                  >
                                    {"●".repeat(digits.length) +
                                      "○".repeat(4 - digits.length)}
                                  </Text>
                                  <View
                                    style={{
                                      flexDirection: "row",
                                      flexWrap: "wrap",
                                    }}
                                  >
                                    {"123456789⌫0".split("").map((d) => (
                                      <View
                                        key={d}
                                        style={{ width: "33%", padding: 4 }}
                                      >
                                        {btn(d, () => {
                                          say("");
                                          dial(
                                            d === "⌫"
                                              ? digits.slice(0, -1)
                                              : (digits + d).slice(0, 4),
                                          );
                                        })}
                                      </View>
                                    ))}
                                  </View>
                                </>
                              ) : (
                                <View
                                  style={{
                                    flexDirection: "row",
                                    justifyContent: "space-evenly",
                                  }}
                                >
                                  {digits.split("").map((d, i) => {
                                    const turn = (n: number) =>
                                      dial(
                                        digits.slice(0, i) +
                                          ((Number(d) + n + 10) % 10) +
                                          digits.slice(i + 1),
                                      );
                                    return (
                                      <View
                                        key={i}
                                        style={{ alignItems: "center" }}
                                      >
                                        {btn(
                                          "▲",
                                          () => turn(1),
                                          i + 1 + "번째 자리 " + d + " 올리기",
                                        )}
                                        {text(d, 28, true)}
                                        {btn(
                                          "▼",
                                          () => turn(-1),
                                          i + 1 + "번째 자리 " + d + " 내리기",
                                        )}
                                      </View>
                                    );
                                  })}
                                </View>
                              )}
                              {btn(
                                lock.digits ? "잠금 해제" : "걸쇠 당기기",
                                () => act(lock),
                              )}
                            </>
                          ) : panel === "메뉴" ? (
                            <>
                              {props.controls}
                              {btn("힌트", () => open("힌트"))}
                              {sc.actions.some((a) => a.spot) &&
                                btn("조사할 곳", () => open("조사"))}
                              {btn("저장하고 나가기", () => {
                                save(p);
                                props.leave();
                              })}
                            </>
                          ) : panel === "기록" ? (
                            text(sc.title + "\n\n" + sc.text)
                          ) : panel === "조사" ? (
                            sc.actions
                              .filter((a) => a.spot)
                              .map((a) =>
                                btn(a.label, () => {
                                  open("");
                                  act(a);
                                }),
                              )
                          ) : panel === "소지품" ? (
                            text(
                              p.items.join("  ·  ") ||
                                "아직 챙긴 물건이 없어요.",
                            )
                          ) : (
                            text(sc.hint)
                          )}
                          {btn("닫기", () => {
                            open("");
                            inspect(undefined);
                            say("");
                          })}
                        </ScrollView>
                      </View>
                    )}
                  </ImageBackground>
                </Animated.View>
              </View>
            </Modal>
          </SafeAreaView>
        </LinearGradient>
      </ImageBackground>
    </Animated.View>
  );
}
