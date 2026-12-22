import { PolicyLinks } from "./PolicyLinks";
import { CloudPanel, cloudReady } from "./CloudPanel";
import { client, Login, watchAccount, signOut } from "./Account";
import React, { useState, useEffect, useRef } from "react";
import {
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

const defaults = { mode: "시스템", sound: true, motion: true };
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
  const icon = (name: Icon, size = 22, color = fg) => (
    <Ionicons name={name} size={size} color={color} />
  );
  const txt = (s: string, size = 16, bold = false, color = fg) => (
    <Text
      style={{
        color,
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
            paddingHorizontal: 15,
            minHeight: 44,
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
  const toggle = (label: string, key: "sound" | "motion") => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 52,
      }}
    >
      {txt(label)}
      <Switch
        accessibilityLabel={label}
        value={settings[key]}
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
      maxLength={multi ? 500 : 60}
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
  const tile = (t: Theme, wide = false) => (
    <Pressable
      accessibilityRole="button"
      onPress={() => show(t)}
      key={t.id}
      style={{ width: wide ? "100%" : "48%", gap: 7, marginBottom: 12 }}
    >
      <Image
        source={t.image}
        style={{
          width: "100%",
          aspectRatio: wide ? 1.45 : 1.16,
          borderRadius: 16,
        }}
      />
      {txt([t.genre, t.level, t.minutes + "분"].join(" · "), 13, false, sub)}
      {txt(t.name, wide ? 22 : 16, true)}
      {data.saves[t.id]
        ? txt("진행 중 · " + data.saves[t.id].room, 13, false, sub)
        : null}
    </Pressable>
  );
  const grid = (ts: Theme[], message: string) => (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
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
      case "시작":
        return (
          <View style={{ gap: 16, paddingTop: 48 }}>
            <Image
              source={require("./unroom.png")}
              style={{ width: 82, height: 82, borderRadius: 19 }}
            />
            {txt("UNROOM", 38, true)}
            {txt("언룸에 오신 걸 환영해요", 24, true)}
            {txt("플레이 기록은 이 기기에 저장됩니다.", 15, false, sub)}
            <View style={{ height: 56 }} />
            {button("게스트로 둘러보기", home)}
            {client &&
              button("로그인 또는 회원가입", () => go("로그인"), false)}
            <PolicyLinks ink={sub} />
          </View>
        );
      case "로그인":
        return <Login guest={home} dark={dark} />;
      case "홈":
        return (
          <>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {txt("UNROOM", 23, true)}
              <Pressable
                hitSlop={12}
                accessibilityLabel="검색"
                onPress={() => route(["탐색"])}
              >
                {icon("search-outline")}
              </Pressable>
            </View>
            {txt(last ? "이어서 플레이" : "오늘의 추천", 25, true)}
            {tile(lead, true)}
            {row("전체 테마", () => route(["탐색"]), "전체 보기")}
            {grid(
              catalog.filter((t) => t !== lead),
              "",
            )}
          </>
        );
      case "탐색": {
        const list = catalog.filter(
          (t) =>
            (genre === "전체" || t.genre === genre) &&
            (t.name + t.genre)
              .replace(/\s/g, "")
              .includes(query.trim().replace(/\s/g, "")),
        );
        if (sort) list.sort((a, b) => a.minutes - b.minutes);
        return (
          <>
            {field("테마 이름, 장르 검색", query, search)}
            {chips(["전체", "공포", "판타지", "드라마"], genre, filter)}
            {row(
              "테마 " + list.length + "개",
              () => order(!sort),
              sort ? "짧은 시간순" : "기본순",
            )}
            {grid(list, "검색 결과가 없어요.")}
            {!list.length &&
              button(
                "필터 초기화",
                () => {
                  search("");
                  filter("전체");
                },
                false,
              )}
          </>
        );
      }
      case "보관함":
        return (
          <>
            {chips(["저장", "진행 중"], shelf, section)}
            {grid(
              catalog.filter((t) =>
                shelf === "저장"
                  ? data.likes.includes(t.id)
                  : !!data.saves[t.id],
              ),
              shelf === "저장"
                ? "저장한 테마가 없어요."
                : "진행 중인 게임이 없어요.",
            )}
            {button("테마 탐색", () => route(["탐색"]), false)}
          </>
        );
      case "테마 정보":
        return (
          <>
            <Image
              source={theme.image}
              style={{ width: "100%", aspectRatio: 1.3, borderRadius: 18 }}
            />
            {txt(theme.genre, 14, false, sub)}
            {txt(theme.name, 27, true)}
            {txt(
              "예상 시간  " + theme.minutes + "분     난이도  " + theme.level,
              16,
              true,
            )}
            {txt("스토리", 19, true)}
            {txt(theme.story)}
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
            {button(
              like ? "보관함에서 삭제" : "보관함에 저장",
              remember,
              false,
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
            {icon(id === "night" ? "warning-outline" : "headset-outline", 38)}
            {txt(theme.name, 26, true)}
            {txt(
              id === "night"
                ? "어두운 폐병동에서 갑작스러운 소리와 추격, 위협적인 실루엣, 화면 흔들림이 나타납니다. 공포 연출에 민감하다면 입장을 피해주세요. 볼륨을 먼저 낮추고 불편하면 언제든 중단하세요."
                : "진행 상황은 이 기기에 자동 저장됩니다.",
            )}
            {id === "night" && (
              <>
                {toggle("효과음", "sound")}
                {toggle("화면 흔들림", "motion")}
              </>
            )}
            {button(id === "night" ? "확인하고 입장" : "시작하기", () =>
              go("게임"),
            )}
            {button("돌아가기", back, false)}
          </>
        );
      case "내 정보":
        return (
          <>
            {icon("person-circle-outline", 62, sub)}
            {txt(
              data.name || (guest ? "게스트로 이용 중" : "내 계정"),
              22,
              true,
            )}
            {guest
              ? client && button("로그인 또는 회원가입", () => go("로그인"))
              : button("로그아웃", () => void signOut(), false)}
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
            {txt("화면 모드", 18, true)}
            {chips(["시스템", "라이트", "다크"], settings.mode, (mode) =>
              config({ mode }),
            )}
            {toggle("효과음", "sound")}
            {toggle("화면 흔들림", "motion")}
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
              <View key={i}>
                {txt(
                  catalog.find((t) => t.id === h.id)!.name + " · " + h.ending,
                  17,
                  true,
                )}
                {txt(new Date(h.date).toLocaleString(), 14, false, sub)}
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
  if (page === "게임" && Game)
    return (
      <Game
        initial={resume ? saved : undefined}
        leave={exit}
        sound={settings.sound}
        motion={settings.motion}
        save={(p) => change({ saves: { ...latest.current.saves, [id]: p } })}
        finish={(ending) => {
          const saves = { ...latest.current.saves };
          delete saves[id];
          change({
            saves,
            history: [
              { id, ending, date: Date.now() },
              ...latest.current.history,
            ],
          });
          home();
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
            height: 54,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
          }}
        >
          <Pressable hitSlop={12} accessibilityLabel="뒤로" onPress={back}>
            {icon(Platform.OS === "ios" ? "chevron-back" : "arrow-back")}
          </Pressable>
          {txt(page, 16, true)}
          {page === "테마 정보" ? (
            <Pressable
              hitSlop={12}
              accessibilityLabel="테마 저장 전환"
              onPress={remember}
            >
              {icon(like ? "bookmark" : "bookmark-outline")}
            </Pressable>
          ) : (
            <View style={{ width: 22 }} />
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
          contentContainerStyle={{ gap: 17, padding: 22, paddingBottom: 50 }}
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
            paddingVertical: 9,
          }}
        >
          {tabs.map((t, i) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: t === page }}
              style={{ flex: 1, alignItems: "center", minHeight: 48 }}
              onPress={() => route([t])}
            >
              {icon(
                t === page ? icons[i] : ((icons[i] + "-outline") as Icon),
                22,
                t === page ? fg : sub,
              )}
              {txt(t, 12, t === page, t === page ? fg : sub)}
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}
