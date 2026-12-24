import { AugustEnd } from "./AugustEnd";
import { DeviceCheck } from "./DeviceCheck";
import { duration as formatElapsed } from "./Session";
import { useAudioPlayer } from "expo-audio";
import { Prologue } from "./Prologue";
import { PolicyLinks } from "./PolicyLinks";
import { CloudPanel, cloudReady } from "./CloudPanel";
import { client, Login, watchAccount, signOut } from "./Account";
import React, { useState, useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  Alert,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { catalog } from "./catalog";
import { empty, Profile, Theme } from "./GameTypes";

import type { Progress } from "./GameTypes";
const deviceTest = process.env.EXPO_PUBLIC_DEVICE_TEST === "1";
const defaults = {
  mode: "시스템",
  music: true,
  vibration: false,
  sound: true,
  motion: true,
};
type Settings = typeof defaults;
const tabs = ["홈", "탐색", "보관함", "내 정보"];
const icons = ["home", "search", "bookmark", "person"] as const;
type Icon = React.ComponentProps<typeof Ionicons>["name"];
export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}
function Shell() {
  const summerSnapshot = useRef<Progress | undefined>(undefined);
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    if (!AccessibilityInfo?.isReduceMotionEnabled) return;
    let live = true,
      changed = false;
    const listener = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (value) => {
        changed = true;
        setReduceMotion(value);
      },
    );
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (live && !changed) setReduceMotion(value);
      })
      .catch(() => {});
    return () => {
      live = false;
      listener.remove();
    };
  }, []);
  const [settings, setSettings] = useState(defaults),
    [data, setData] = useState<Profile>(empty);
  const [stack, route] = useState(["시작"]),
    [theme, pick] = useState(catalog[0]);
  const [ready, boot] = useState(false),
    [error, fail] = useState(false);
  const [genre, filter] = useState("전체"),
    [query, search] = useState(""),
    [sort, order] = useState(false);
  const [shelf, section] = useState("저장"),
    [input, edit] = useState(""),
    [resume, continueGame] = useState(false);
  const [uid, account] = useState("guest");
  const page = stack[stack.length - 1],
    id = theme.id,
    guest = uid === "guest";
  const system = useColorScheme(),
    dark =
      settings.mode === "시스템" ? system === "dark" : settings.mode === "다크";
  const bg = dark ? "#191b1a" : "#faf9f7",
    fg = dark ? "#f8f8f6" : "#181a19",
    sub = dark ? "#b7bbb9" : "#636864",
    line = dark ? "#383b39" : "#e2e3df",
    card = dark ? "#252826" : "#ffffff";
  const go = (p: string) => route((s) => [...s, p]),
    home = () => route(["홈"]),
    back = () => route((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const pending = useRef(Promise.resolve());
  const persist = (key: string, value: unknown) => {
    pending.current = pending.current
      .then(() => AsyncStorage.setItem(key, JSON.stringify(value)))
      .catch(() => fail(true));
  };
  const latest = useRef(data);
  function change(p: Partial<Profile>) {
    const next = { ...latest.current, ...p };
    latest.current = next;
    setData(next);
    persist("player-v1:" + uid, next);
  }
  function config(p: Partial<Settings>) {
    const next = { ...settings, ...p };
    setSettings(next);
    persist("options-v1", next);
  }
  const generation = useRef(0);
  const livePage = useRef(page);
  livePage.current = page;
  async function restoreBackup(profile: Profile) {
    if (
      guest ||
      latest.current !== data ||
      livePage.current !== "저장 데이터 관리"
    )
      throw Error();
    const epoch = generation.current;
    const write = pending.current.then(async () => {
      if (
        epoch !== generation.current ||
        latest.current !== data ||
        livePage.current !== "저장 데이터 관리"
      )
        throw Error();
      await AsyncStorage.setItem("player-v1:" + uid, JSON.stringify(profile));
      if (epoch === generation.current && latest.current === data) {
        latest.current = profile;
        setData(profile);
        fail(false);
      }
    });
    pending.current = write.catch(() => {});
    await write;
  }
  async function load(user: string) {
    const epoch = ++generation.current;
    account(user);
    fail(false);
    boot(false);
    try {
      await pending.current;
      const raw = await AsyncStorage.getItem("player-v1:" + user);
      const prefs = await AsyncStorage.getItem("options-v1");
      const profile = { ...empty(), ...JSON.parse(raw || "{}") };
      if (!raw && user !== "guest" && client) {
        const session = (await client.auth.getSession()).data.session;
        const nick = session?.user.user_metadata?.nickname;
        if (session?.user.id === user && typeof nick === "string")
          profile.name = nick.slice(0, 18);
      }
      if (
        !Array.isArray(profile.likes) ||
        !Array.isArray(profile.history) ||
        !profile.saves
      )
        throw Error();
      if (epoch !== generation.current) return;
      latest.current = profile;
      setData(profile);

      setSettings({ ...defaults, ...JSON.parse(prefs || "{}") });
      boot(true);
      fail(false);
    } catch {
      if (epoch === generation.current) fail(true);
    }
  }
  useEffect(
    () =>
      watchAccount((user) => {
        void load(user);
        route([user === "guest" ? "시작" : "홈"]);
      }),
    [],
  );
  useEffect(() => {
    const h = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page === "게임") return false;
      if (stack.length > 1) {
        back();
        return true;
      }
      if (tabs.includes(page) && page !== "홈") {
        home();
        return true;
      }
      return false;
    });
    return () => h.remove();
  }, [page, stack.length]);
  const target = {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  } as const;
  const icon = (name: Icon, size = 22, color = fg) => (
    <Ionicons name={name} size={size} color={color} />
  );
  const txt = (s: string, size = 16, bold = false, color = fg) => (
    <Text
      style={{
        color,
        flexShrink: 1,
        fontSize: size,
        fontWeight: bold ? "700" : "400",
        lineHeight: Math.round(size * 1.5),
      }}
    >
      {s}
    </Text>
  );
  const button = (label: string, act: () => void, primary = true) => (
    <Pressable
      accessibilityRole="button"
      key={label}
      onPress={act}
      style={({ pressed }) => ({
        padding: 16,
        borderRadius: Platform.OS === "android" ? 28 : 12,
        alignItems: "center",
        backgroundColor: primary ? fg : card,
        borderWidth: 1,
        borderColor: primary ? fg : line,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      {txt(label, 16, true, primary ? bg : fg)}
    </Pressable>
  );
  const row = (label: string, act: () => void, tail = "") => (
    <Pressable
      key={label}
      accessibilityRole="button"
      onPress={act}
      style={{
        flexDirection: "row",
        alignItems: "center",
        minHeight: 56,
        borderBottomWidth: 1,
        borderColor: line,
        gap: 8,
      }}
    >
      <View style={{ flex: 1 }}>{txt(label)}</View>
      {tail ? txt(tail, 14, false, sub) : null}
      {icon("chevron-forward", 18, sub)}
    </Pressable>
  );
  const chips = (xs: string[], sel: string, set: (x: string) => void) => (
    <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
      {xs.map((x) => (
        <Pressable
          key={x}
          accessibilityRole="button"
          accessibilityState={{ selected: sel === x }}
          onPress={() => set(x)}
          style={{
            paddingHorizontal: 11,
            flexGrow: 1,
            alignItems: "center",
            borderWidth: 1,
            borderColor: x === sel ? fg : line,
            minHeight: 48,
            justifyContent: "center",
            borderRadius: 12,
            backgroundColor: x === sel ? fg : card,
          }}
        >
          {txt(x, 14, true, x === sel ? bg : fg)}
        </Pressable>
      ))}
    </View>
  );
  const toggle = (
    label: string,
    key: "sound" | "motion" | "music" | "vibration",
  ) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: page === "입장 전 안내" ? 48 : 52,
      }}
    >
      <View style={{ flex: 1 }}>
        {txt(label)}
        {key === "motion" &&
          reduceMotion &&
          txt("기기의 동작 줄이기 적용 중", 14, false, sub)}
      </View>
      <Switch
        accessibilityRole="button"
        style={target}
        accessibilityLabel={label}
        trackColor={{ false: dark ? "#777e79" : "#858883", true: fg }}
        thumbColor={bg}
        disabled={key === "motion" && reduceMotion}
        value={key === "motion" && reduceMotion ? false : settings[key]}
        onValueChange={(v) => config({ [key]: v })}
      />
    </View>
  );
  const field = (
    hint: string,
    value: string,
    onChangeText: (s: string) => void,
    multi = false,
  ) => (
    <TextInput
      accessibilityLabel={hint}
      placeholder={hint}
      value={value}
      placeholderTextColor={sub}
      onChangeText={onChangeText}
      multiline={multi}
      maxLength={multi ? 500 : 18}
      style={{
        backgroundColor: card,
        color: fg,
        borderColor: line,
        borderWidth: 1,
        padding: 14,
        fontSize: 16,
        borderRadius: 12,
        minHeight: multi ? 140 : 50,
      }}
    />
  );
  const show = (t: Theme) => {
    pick(t);
    go("테마 정보");
  };
  const games = catalog.filter((t) => t.game),
    last = games
      .filter((t) => data.saves[t.id])
      .sort((a, b) => data.saves[b.id].updated - data.saves[a.id].updated)[0];
  const lead = last || games[0] || catalog[0];
  const [level, setLevel] = useState("전체"),
    [duration, setDuration] = useState("전체");
  const reset = () => {
    setLevel("전체");
    setDuration("전체");
    filter("전체");
    search("");
    order(false);
  };
  const matches = catalog.filter(
    (t) =>
      (genre === "전체" || genre === t.genre) &&
      (level === "전체" || level === t.level) &&
      (duration === "전체" ||
        (duration === "30분 이하" ? t.minutes <= 30 : t.minutes >= 31)) &&
      (t.name + t.genre).replace(/\s/g, "").includes(query.replace(/\s/g, "")),
  );
  if (sort) matches.sort((a, b) => a.minutes - b.minutes);
  const tile = (t: Theme, wide = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.name}
      onPress={() => show(t)}
      key={t.id}
      style={{ width: wide ? "100%" : "48%" }}
    >
      <Image
        source={t.image}
        style={{
          width: "100%",
          aspectRatio: wide ? 1.56 : page === "홈" ? 1.32 : 1.12,
          borderRadius: wide ? 16 : 12,
          marginBottom: wide ? 12 : 8,
        }}
      />
      {wide &&
        txt([t.genre, t.level, t.minutes + "분"].join(" · "), 14, false, sub)}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: wide ? 6 : 0,
        }}
      >
        {txt(t.name, wide ? 28 : 18, true)}
        {wide && icon("chevron-forward", 21, sub)}
      </View>
      {!wide &&
        txt([t.genre, t.level, t.minutes + "분"].join(" · "), 13, false, sub)}
      {data.saves[t.id] &&
        txt("진행 중 · " + data.saves[t.id].room, 13, false, sub)}
    </Pressable>
  );
  const grid = (ts: Theme[], message: string) => (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        rowGap: 18,
        justifyContent: "space-between",
      }}
    >
      {ts.length ? ts.map((t) => tile(t)) : txt(message, 16, false, sub)}
    </View>
  );
  const saved = data.saves[id],
    like = data.likes.includes(id);
  const remember = () =>
    change({
      likes: like ? data.likes.filter((k) => k !== id) : [...data.likes, id],
    });
  const launch = (useSave: boolean) => {
    continueGame(useSave);
    go(id === "night" ? "입장 전 안내" : "플레이 준비");
  };
  const Game = theme.game;
  const fanfare = useAudioPlayer(require("./resolve.wav"));
  const recent = data.history[0];
  const times = data.history
    .filter((h) => h.id === recent?.id && h.elapsed !== undefined)
    .map((h) => h.elapsed!);
  const best = times.reduce((a, b) => Math.min(a, b), Infinity);
  const played = useRef<Profile["history"][number] | undefined>(undefined);
  useEffect(() => {
    if (
      page !== "플레이 완료" ||
      !recent ||
      !settings.sound ||
      !fanfare.seekTo ||
      played.current === recent
    )
      return;
    let active = true;
    void fanfare
      .seekTo(0)
      .then(() => {
        if (active) {
          played.current = recent;
          fanfare.play();
        }
      })
      .catch(() => {});
    return () => {
      active = false;
      fanfare.pause?.();
    };
  }, [page, recent, settings.sound]);

  const exit = () => route((s) => s.slice(0, -2));
  const erase = (key: string) =>
    Alert.alert("진행 기록 삭제", "이 테마의 이어하기 데이터가 삭제됩니다.", [
      { text: "취소" },
      {
        text: "삭제",
        style: "destructive",
        onPress: () => {
          const saves = { ...data.saves };
          delete saves[key];
          change({ saves });
        },
      },
    ]);
  const screen = () => {
    switch (page) {
      case "소리와 진동 테스트":
        return deviceTest ? <DeviceCheck dark={dark} /> : null;
      case "시작":
        return (
          <View style={{ flexGrow: 1, gap: 12 }}>
            <View
              style={{
                flex: 1,
                minHeight: 245,
                alignItems: "center",
                justifyContent: "center",
                gap: 25,
              }}
            >
              <Image
                source={require("./unroom.png")}
                style={{ width: 128, height: 128, borderRadius: 30 }}
              />
              <Text
                allowFontScaling={false}
                style={{ fontSize: 44, fontWeight: "700", color: fg }}
              >
                UNROOM
              </Text>
            </View>
            {client ? (
              <>
                {button("로그인", () => go("로그인"))}
                <Pressable
                  onPress={() => go("회원가입")}
                  style={{ alignItems: "center", padding: 15 }}
                >
                  {txt("회원가입", 16, true)}
                </Pressable>
              </>
            ) : (
              button("게스트로 둘러보기", home)
            )}
            {deviceTest &&
              button(
                "소리와 진동 테스트",
                () => go("소리와 진동 테스트"),
                false,
              )}
            {!client && <PolicyLinks ink={sub} />}
          </View>
        );
      case "회원가입":
      case "로그인":
        return <Login signup={page === "회원가입"} guest={home} dark={dark} />;
      case "플레이 완료":
        return (
          recent && (
            <>
              <Image
                source={theme.image}
                style={{ width: "100%", aspectRatio: 1.5, borderRadius: 16 }}
              />
              <View
                style={{ alignItems: "center", gap: 12, paddingVertical: 18 }}
              >
                {txt(theme.name, 16, false, sub)}
                {txt(
                  recent.id === "night" ? "병동 탈출" : recent.ending,
                  24,
                  true,
                )}
                {txt(formatElapsed(recent.elapsed ?? 0), 36, true)}
                {txt(
                  times.length === 1
                    ? "첫 클리어"
                    : recent.elapsed === best
                      ? "개인 최고 기록"
                      : "개인 최고  " + formatElapsed(best),
                  15,
                  false,
                  sub,
                )}
              </View>
              <View style={{ flexGrow: 1 }} />
              {button("플레이 기록", () => go("플레이 기록"))}
              {button("홈으로", home, false)}
            </>
          )
        );
      case "홈":
        return (
          <>
            <View
              style={{
                flexDirection: "row",
                gap: 9,
                alignItems: "center",
                minHeight: 48,
              }}
            >
              <Image
                source={require("./unroom.png")}
                style={{ width: 34, height: 34, borderRadius: 8 }}
              />
              <View style={{ flex: 1 }}>{txt("UNROOM", 23, true)}</View>
              <Pressable
                accessibilityRole="button"
                style={target}
                accessibilityLabel="검색"
                onPress={() => route(["탐색"])}
              >
                {icon("search-outline", 25, sub)}
              </Pressable>
            </View>
            {txt(last ? "이어서 플레이" : "오늘의 추천", 28, true)}
            {tile(lead, true)}
            <View
              style={{
                borderTopWidth: 1,
                borderColor: line,
                paddingTop: 14,
                flexWrap: "wrap",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {txt("새로운 테마", 21, true)}
              <Pressable
                accessibilityRole="button"
                style={target}
                onPress={() => route(["탐색"])}
              >
                {txt("전체 보기", 15, true, sub)}
              </Pressable>
            </View>
            {grid(
              catalog.filter((t) => t !== lead),
              "",
            )}
          </>
        );
      case "테마 필터":
        return (
          <>
            {txt("테마 필터", 28, true)}
            {txt("장르", 14, false, sub)}
            {chips(["전체", "공포", "판타지", "드라마"], genre, filter)}
            {txt("난이도", 14, false, sub)}
            {chips(["전체", "쉬움", "보통", "어려움"], level, setLevel)}
            {txt("예상 플레이 시간", 14, false, sub)}
            {chips(["전체", "30분 이하", "31분 이상"], duration, setDuration)}
            {txt("정렬", 14, false, sub)}
            {chips(
              ["기본순", "짧은 시간순"],
              sort ? "짧은 시간순" : "기본순",
              (v) => order(v === "짧은 시간순"),
            )}
            <View style={{ flex: 1 }} />
            <View
              style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
            >
              <Pressable
                accessibilityRole="button"
                style={{ padding: 15, minHeight: 48 }}
                onPress={reset}
              >
                {txt("초기화")}
              </Pressable>
              <View style={{ flex: 1 }}>
                {button("테마 " + matches.length + "개 보기", back)}
              </View>
            </View>
          </>
        );
      case "탐색":
        return (
          <>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 14 }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  borderRadius: 12,
                  backgroundColor: dark ? card : "#efeeeb",
                  paddingHorizontal: 12,
                  gap: 8,
                }}
              >
                {icon("search-outline", 22, sub)}
                <TextInput
                  value={query}
                  onChangeText={search}
                  accessibilityLabel="테마 이름, 장르 검색"
                  placeholder="테마 이름, 장르 검색"
                  placeholderTextColor={sub}
                  style={{ flex: 1, minHeight: 48, color: fg, fontSize: 16 }}
                />
                {!!query && (
                  <Pressable
                    accessibilityRole="button"
                    style={target}
                    accessibilityLabel="검색어 지우기"
                    onPress={() => search("")}
                  >
                    {icon("close-circle", 20, sub)}
                  </Pressable>
                )}
              </View>
              <Pressable
                accessibilityRole="button"
                style={target}
                accessibilityLabel="필터"
                onPress={() => go("테마 필터")}
              >
                {icon("options-outline", 27)}
              </Pressable>
            </View>
            {chips(["전체", "공포", "판타지", "드라마"], genre, filter)}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {txt(
                matches.length === catalog.length
                  ? "전체 테마"
                  : "검색 결과 " + matches.length + "개",
                19,
                true,
              )}
              <Pressable
                accessibilityRole="button"
                style={target}
                onPress={() => go("테마 필터")}
              >
                {txt((sort ? "짧은 시간순" : "기본순") + " ▾", 14, false, sub)}
              </Pressable>
            </View>
            {grid(matches, "검색 결과가 없어요.")}
            {(!matches.length || level !== "전체" || duration !== "전체") &&
              button("필터 초기화", reset, false)}
          </>
        );
      case "보관함": {
        const savedList = catalog.filter((t) =>
          shelf === "저장" ? data.likes.includes(t.id) : !!data.saves[t.id],
        );
        return (
          <>
            <View style={{ flexDirection: "row" }}>
              {["저장", "진행 중"].map((k) => (
                <Pressable
                  key={k}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: shelf === k }}
                  onPress={() => section(k)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    padding: 12,
                    borderBottomWidth: 2,
                    borderColor: shelf === k ? fg : line,
                  }}
                >
                  {txt(
                    k === "저장" ? "저장한 테마" : k,
                    16,
                    k === shelf,
                    shelf === k ? fg : sub,
                  )}
                </Pressable>
              ))}
            </View>
            {savedList.length ? (
              grid(savedList, "")
            ) : (
              <View
                style={{
                  alignItems: "center",
                  gap: 16,
                  flexGrow: 1,
                  justifyContent: "center",
                  paddingVertical: 28,
                }}
              >
                <View
                  style={{
                    backgroundColor: dark ? card : "#efeeeb",
                    padding: 22,
                    borderRadius: 44,
                  }}
                >
                  {icon(
                    shelf === "저장" ? "bookmark-outline" : "time-outline",
                    28,
                  )}
                </View>
                {txt(
                  shelf === "저장"
                    ? "아직 저장한 테마가 없어요"
                    : "진행 중인 게임이 없어요",
                  21,
                  true,
                )}
                <Text
                  style={{
                    textAlign: "center",
                    color: sub,
                    fontSize: 15,
                    lineHeight: 23,
                  }}
                >
                  {shelf === "저장"
                    ? "마음에 드는 테마를 저장하고\n나중에 플레이해 보세요."
                    : "테마를 시작하면 여기서 이어갈 수 있어요."}
                </Text>
                <View style={{ marginTop: 14, width: "74%" }}>
                  {button("테마 둘러보기", () => route(["탐색"]), false)}
                </View>
              </View>
            )}
          </>
        );
      }
      case "테마 정보":
        return (
          <>
            <Image
              source={theme.image}
              style={{ width: "100%", aspectRatio: 1.3, borderRadius: 18 }}
            />
            {txt(theme.genre, 14, false, sub)}
            {txt(theme.name, 27, true)}
            <View
              style={{
                flexDirection: "row",
                borderWidth: 1,
                borderColor: line,
                borderRadius: 12,
                padding: 14,
                backgroundColor: card,
              }}
            >
              {[
                ["예상 시간", theme.minutes + "분"],
                ["난이도", theme.level],
              ].map(([label, value], i) => (
                <View
                  key={label}
                  style={{
                    flex: 1,
                    paddingHorizontal: 12,
                    borderColor: line,
                    borderLeftWidth: i,
                  }}
                >
                  {txt(label, 13, false, sub)}
                  {txt(value, 18, true)}
                </View>
              ))}
            </View>
            {txt("스토리", 19, true)}
            {txt(theme.story)}
            <View style={{ flex: 1 }} />
            {Game ? (
              <>
                {saved && button("이어서 플레이", () => launch(true))}
                {button(
                  saved ? "처음부터" : "플레이 시작",
                  () =>
                    saved
                      ? Alert.alert(
                          "새로 시작할까요?",
                          "새 게임을 시작하면 이전 진행 상황을 덮어씁니다.",
                          [
                            { text: "취소" },
                            { text: "계속", onPress: () => launch(false) },
                          ],
                        )
                      : launch(false),
                  !saved,
                )}
              </>
            ) : (
              txt("출시 준비 중", 16, true, sub)
            )}
            {data.history.some((h) => h.id === id) &&
              row("나의 감상", () => {
                edit(data.reviews[id] || "");
                go("감상 기록");
              })}
          </>
        );
      case "입장 전 안내":
      case "플레이 준비":
        return (
          <>
            {txt(theme.name, 26, true)}
            <Image
              source={theme.image}
              style={{
                width: "100%",
                aspectRatio: id === "night" ? 2.8 : 1.5,
                borderRadius: 16,
              }}
            />
            {txt(
              [theme.genre, theme.level, theme.minutes + "분"].join(" · "),
              14,
              false,
              sub,
            )}
            {txt(
              id === "night" ? "공포 연출 주의" : "플레이 전 확인",
              21,
              true,
            )}
            {txt(
              id === "night"
                ? "갑작스러운 소리와 추격, 위협적인 형체, 화면 흔들림과 진동이 있어요. 볼륨을 낮추고 불편하면 즉시 중단하세요."
                : "진행 상황은 이 기기에 자동 저장됩니다.",
            )}
            {id === "night" && (
              <>
                <View
                  style={{
                    backgroundColor: card,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: line,
                  }}
                >
                  {toggle("배경 음악", "music")}
                  {toggle("효과음", "sound")}
                  {toggle("진동", "vibration")}
                  {toggle("화면 흔들림", "motion")}
                </View>
              </>
            )}
            <View style={{ flex: 1 }} />
            {button(id === "night" ? "확인하고 입장" : "시작하기", () =>
              go(resume ? "게임" : "프롤로그"),
            )}
            {button("돌아가기", back, false)}
          </>
        );
      case "내 정보":
        return (
          <>
            <View
              style={{ alignItems: "center", gap: 16, paddingVertical: 34 }}
            >
              <View
                style={{
                  backgroundColor: dark ? card : "#efeeeb",
                  padding: 22,
                  borderRadius: 50,
                }}
              >
                {icon("person-outline", 30)}
              </View>
              {txt(
                data.name || (guest ? "게스트로 이용 중" : "내 계정"),
                22,
                true,
              )}
              {guest &&
                txt("이 기기에 플레이 기록을 저장해요.", 15, false, sub)}
            </View>
            {guest
              ? client && button("로그인 또는 회원가입", () => go("로그인"))
              : button(
                  "로그아웃",
                  () =>
                    Alert.alert(
                      "로그아웃할까요?",
                      "이 기기의 플레이 기록은 유지됩니다.",
                      [
                        { text: "취소" },
                        { text: "로그아웃", onPress: () => void signOut() },
                      ],
                    ),
                  false,
                )}
            {recent && (
              <Pressable
                accessibilityRole="button"
                onPress={() => go("플레이 기록")}
                style={{
                  backgroundColor: card,
                  borderColor: line,
                  borderWidth: 1,
                  borderRadius: 14,
                  padding: 17,
                  gap: 8,
                }}
              >
                {txt(
                  "최근 완료  ·  " +
                    catalog.find((t) => t.id === recent.id)?.name,
                  14,
                  false,
                  sub,
                )}
                {txt(
                  recent.id === "night" ? "병동 탈출" : recent.ending,
                  18,
                  true,
                )}
                {recent.elapsed !== undefined &&
                  txt(
                    formatElapsed(recent.elapsed) +
                      "   ·   최고 " +
                      formatElapsed(best),
                    16,
                    true,
                  )}
              </Pressable>
            )}
            {row("프로필 편집", () => {
              edit(data.name);
              go("프로필 편집");
            })}
            {row(
              "플레이 기록",
              () => go("플레이 기록"),
              data.history.length + "회",
            )}
            {row("설정", () => go("설정"))}
            {row("저장 데이터 관리", () => go("저장 데이터 관리"))}
            {row("데이터 안내", () => go("데이터 안내"))}
            <PolicyLinks ink={sub} account={!guest} />
          </>
        );
      case "데이터 안내":
        return txt(
          "닉네임, 보관함, 감상과 진행 기록은 기기에 자동 저장됩니다. 앱 삭제 시 기기 기록이 사라질 수 있습니다. 로그인 후 클라우드 백업을 선택하면 계정별로 서버에 한 벌을 보관합니다. 기기 초기화와 서버 백업 삭제는 별개입니다.",
        );
      case "설정":
        return (
          <>
            {txt("설정", 28, true)}
            {deviceTest &&
              row("소리와 진동 테스트", () => go("소리와 진동 테스트"))}
            {txt("게임 환경", 14, false, sub)}
            <View
              style={{
                backgroundColor: card,
                borderColor: line,
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 16,
              }}
            >
              {toggle("배경 음악", "music")}
              {toggle("효과음", "sound")}
              {toggle("진동", "vibration")}
              <View style={{ height: 1, backgroundColor: line }} />
              {toggle("화면 흔들림", "motion")}
            </View>
            {txt("앱 환경", 14, false, sub)}
            <View
              style={{
                backgroundColor: card,
                borderColor: line,
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 16,
              }}
            >
              {row("화면 모드", () => go("화면 모드"), settings.mode)}
              {row("저장 데이터 관리", () => go("저장 데이터 관리"))}
            </View>
            {txt("정보", 14, false, sub)}
            <View
              style={{
                backgroundColor: card,
                borderColor: line,
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 16,
              }}
            >
              {row("데이터 안내", () => go("데이터 안내"))}
              <View
                style={{
                  minHeight: 54,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {txt("앱 버전")}
                {txt(require("./app.json").expo.version, 15, false, sub)}
              </View>
            </View>
            <PolicyLinks ink={sub} account={!guest} />
          </>
        );
      case "화면 모드":
        return (
          <>
            <View
              style={{
                backgroundColor: card,
                borderRadius: 12,
                paddingHorizontal: 16,
              }}
            >
              {["시스템", "라이트", "다크"].map((mode) => (
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: settings.mode === mode }}
                  key={mode}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    minHeight: 56,
                    borderColor: line,
                    borderBottomWidth: 1,
                  }}
                  onPress={() => config({ mode })}
                >
                  {txt(mode === "시스템" ? "시스템 설정" : mode)}
                  {settings.mode === mode && icon("checkmark", 22)}
                </Pressable>
              ))}
            </View>
          </>
        );
      case "저장 데이터 관리":
        return (
          <>
            {!guest && cloudReady && (
              <CloudPanel
                key={uid}
                uid={uid}
                profile={data}
                restore={restoreBackup}
                ink={fg}
                card={card}
              />
            )}
            {games
              .filter((t) => data.saves[t.id])
              .map((t) => row(t.name, () => erase(t.id), "진행 삭제"))}
            {!last && txt("진행 중인 저장 데이터가 없어요.")}
            {button(
              "이 기기의 내 기록 초기화",
              () =>
                Alert.alert(
                  "전체 기록 초기화",
                  "진행 정보와 보관함, 감상과 닉네임도 지워집니다.",
                  [
                    { text: "취소" },
                    {
                      text: "초기화",
                      style: "destructive",
                      onPress: () => change(empty()),
                    },
                  ],
                ),
              false,
            )}
          </>
        );
      case "플레이 기록":
        return (
          <>
            {!data.history.length && txt("아직 완료한 테마가 없어요.")}
            {data.history.map((h, i) => (
              <View
                key={i}
                style={{
                  backgroundColor: card,
                  borderColor: line,
                  borderWidth: 1,
                  borderRadius: 14,
                  padding: 17,
                  gap: 8,
                }}
              >
                {txt(
                  (catalog.find((t) => t.id === h.id)?.name || h.id) +
                    " · " +
                    (h.id === "night" ? "병동 탈출" : h.ending),
                  17,
                  true,
                )}
                {h.elapsed !== undefined &&
                  txt("플레이 시간  " + formatElapsed(h.elapsed), 16, true)}
                {txt(new Date(h.date).toLocaleString("ko-KR"), 14, false, sub)}
              </View>
            ))}
          </>
        );
      case "프로필 편집":
      case "감상 기록":
        return (
          <>
            {field(
              page === "프로필 편집" ? "닉네임" : "나만의 감상을 남겨보세요",
              input,
              edit,
              page === "감상 기록",
            )}
            {button("저장", () => {
              if (page === "프로필 편집")
                change({ name: input.trim().slice(0, 18) });
              else change({ reviews: { ...data.reviews, [id]: input.trim() } });
              back();
            })}
          </>
        );
    }
  };
  if (!ready)
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: bg,
          justifyContent: "center",
          padding: 24,
        }}
      >
        {txt(error ? "저장 정보를 읽을 수 없습니다." : "UNROOM", 22, true)}
        {error && button("다시 읽기", () => void load(uid))}
      </SafeAreaView>
    );
  if (page === "플레이 완료" && recent?.id === "summer")
    return (
      <AugustEnd
        snapshot={summerSnapshot.current}
        seconds={recent.elapsed ?? 0}
        home={home}
        replay={() => {
          continueGame(false);
          route(["홈", "프롤로그"]);
        }}
      />
    );
  if (page === "프롤로그")
    return (
      <Prologue
        id={id}
        leave={exit}
        settings={() => go("설정")}
        start={() => route((s) => [...s.slice(0, -1), "게임"])}
      />
    );
  if (page === "게임" && Game)
    return (
      <Game
        initial={resume ? saved : undefined}
        leave={exit}
        controls={
          <View
            style={{
              backgroundColor: card,
              paddingHorizontal: 14,
              borderRadius: 12,
            }}
          >
            {toggle("배경 음악", "music")}
            {toggle("효과음", "sound")}
            {toggle("진동", "vibration")}
            {toggle("화면 흔들림", "motion")}
          </View>
        }
        music={settings.music}
        vibration={settings.vibration}
        sound={settings.sound}
        motion={settings.motion && !reduceMotion}
        save={(p) => change({ saves: { ...latest.current.saves, [id]: p } })}
        finish={(ending, elapsed) => {
          if (id === "summer")
            summerSnapshot.current = latest.current.saves[id];
          const saves = { ...latest.current.saves };
          delete saves[id];
          change({
            saves,
            history: [
              { id, ending, elapsed, date: Date.now() },
              ...latest.current.history,
            ],
          });
          route(["홈", "플레이 완료"]);
        }}
      />
    );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar style={dark ? "light" : "dark"} />
      {error && txt("저장 실패 · 기기 여유 공간을 확인해 주세요.", 14, true)}
      {stack.length > 1 ? (
        <View
          style={{
            minHeight: 54,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
          }}
        >
          <Pressable
            accessibilityRole="button"
            style={target}
            accessibilityLabel="뒤로"
            onPress={back}
          >
            {icon(Platform.OS === "ios" ? "chevron-back" : "arrow-back")}
          </Pressable>
          {txt(
            ["로그인", "회원가입", "테마 필터", "설정"].includes(page)
              ? ""
              : page,
            16,
            true,
          )}
          {page === "테마 정보" ? (
            <Pressable
              accessibilityRole="button"
              style={target}
              accessibilityState={{ selected: like }}
              accessibilityLabel="테마 저장 전환"
              onPress={remember}
            >
              {icon(like ? "bookmark" : "bookmark-outline")}
            </Pressable>
          ) : (
            <View style={{ width: 48 }} />
          )}
        </View>
      ) : null}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          key={page}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            gap: page === "입장 전 안내" ? 10 : page === "홈" ? 10 : 16,
            paddingHorizontal: 24,
            paddingTop: stack.length > 1 ? 6 : 18,
            paddingBottom: tabs.includes(page) ? 18 : 22,
          }}
        >
          {tabs.includes(page) && page !== "홈" && txt(page, 27, true)}
          {screen()}
        </ScrollView>
      </KeyboardAvoidingView>
      {tabs.includes(page) && (
        <View
          style={{
            flexDirection: "row",
            borderTopWidth: 1,
            borderColor: line,
            paddingVertical: 3,
          }}
        >
          {tabs.map((t, i) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: t === page }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                minHeight: 50,
              }}
              onPress={() => route([t])}
            >
              {t === page && (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    height: 2,
                    width: 24,
                    backgroundColor: fg,
                  }}
                />
              )}
              {icon((icons[i] + "-outline") as Icon, 22, t === page ? fg : sub)}
              {txt(t, 13, t === page, t === page ? fg : sub)}
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}
