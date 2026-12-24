const test = require("node:test"),
  assert = require("node:assert/strict");
const ts = require("typescript"),
  fs = require("node:fs");
const React = require("react"),
  { create, act } = require("react-test-renderer");
global.IS_REACT_ACT_ENVIRONMENT = true;
// Render real game components and handlers. Stub only native host views, audio and OS events.
const events = { addEventListener: () => ({ remove() {} }) };
const native = {
  "expo-haptics": { __esModule: true },
  "expo-linear-gradient": { LinearGradient: "LinearGradient" },
  "@expo/vector-icons": { Ionicons: "Icon" },

  "expo-status-bar": { StatusBar: "StatusBar" },
  "react-native-safe-area-context": { SafeAreaView: "SafeAreaView" },
  "expo-audio": {
    useAudioPlayer: () => ({ play() {}, pause() {}, seekTo: async () => {} }),
  },
  "react-native": {
    Animated: { Value: class {}, View: "AnimatedView" },
    AppState: events,
    BackHandler: events,
    Image: Object.assign(() => null, {getSize: (_, done) => done(768,1792)}),
    ImageBackground: "ImageBackground",
    View: "View",
    Pressable: "Pressable",
    Text: "Text",
    ScrollView: "ScrollView",
    Modal: ({ visible, children }) =>
      visible ? React.createElement("modal", null, children) : null,
  },
};
for (const ext of [".tsx", ".ts"])
  require.extensions[ext] = (mod, path) => {
    const original = mod.require.bind(mod);
    mod.require = (id) => native[id] || original(id);
    const js = ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText;
    mod._compile(js, path);
  };
for (const ext of [".jpg", ".png", ".wav"])
  require.extensions[ext] = (m, file) => {
    assert.ok(fs.statSync(file).size > 1024);
    m.exports = file;
  };
const { Night } = require("./Night.tsx");
function mount(t, Game = Night) {
  t.mock.timers.enable({ apis: ["setInterval", "Date"], now: 1000000 });
  let tree, saved, ending;
  function render(initial) {
    act(() => {
      tree = create(
        React.createElement(Game, {
          initial,
          sound: false,
          motion: false,
          save: (p) => (saved = structuredClone(p)),
          finish: (s) => (ending = s),
          leave() {},
        }),
      );
    });
  }
  render();
  t.after(() => act(() => tree.unmount()));
  const buttons = () =>
    (tree.root.findAllByType("modal")[0] || tree.root).findAllByType(
      "Pressable",
    );
  const label = (b) => {
    const value = b.findAllByType("Text")[0]?.props.children;
    return ["▲", "▼", "●", "○"].includes(value)
      ? value
      : b.props.accessibilityLabel || value;
  };
  const hit = (key, n = 0) => {
    const b =
      buttons().filter((b) => label(b) === key)[n] ||
      buttons().filter((b) => label(b)?.startsWith(key))[n];
    assert.ok(b, key + " missing in " + buttons().map(label));
    act(() => {
      (b.props.onPress || b.props.onLongPress)();
    });
  };
  return {
    tap: (...keys) =>
      keys.forEach((k) => (Array.isArray(k) ? hit(...k) : hit(k))),
    wait: (ms) => act(() => t.mock.timers.tick(ms)),
    labels: () => buttons().map(label),
    saved: () => saved,
    ending: () => ending,
    resume() {
      act(() => tree.unmount());
      render(saved);
    },
  };
}
test("소등 · 화면 조작으로 암실부터 탈출까지, 저장 후 재진입과 은신", (t) => {
  const { tap, wait, saved, resume, ending, labels } = mount(t);
  tap("주울까?", "호출기", "호출기");
  assert.ok(!labels().includes("호출기"));
  tap(
    "협탁",
    "쪽지가 붙은 건전지",
    "서랍 바닥의 종이",
    "소지품에 넣기",
    "소지품",
    "손전등",
    "건전지",
    "조합하기",
  );
  assert.equal(saved().flags.charge, 100);
  tap(
    "시계",
    "길게 눌러 시계 뒤집기",
    "건전지 꺼내기",
    "길게 눌러 시계 뒤집기",
    "길게 눌러 시계 뒤집기",
  );
  assert.ok(!labels().includes("건전지 꺼내기"));
  tap("닫기", "공구 상자", "점검 메모", "공구 상자");
  for (const [i, n] of [6, 8, 1, 2].entries())
    for (let j = 0; j < n; j++) tap(["▲", i]);
  tap(
    "걸쇠 당기기",
    "307호 비상 열쇠",
    "소지품에 넣기",
    "307호 입원 병실",
    "문",
    "수동 열쇠 구멍",
    "운반 카트",
    "철제 캐비닛",
  );
  wait(7800);
  tap(
    "나간다",
    "운반 카트",
    "직원 출입카드",
    "소지품에 넣기",
    "병실 복도",
    "창고",
  );
  wait(6000);
  tap("나간다", "앞으로", "전진", "카드 판독기", "카드 대고 문 열기");
  resume();
  tap(
    "야간 인계",
    "환자 호출",
    "309호",
    "차단",
    "311호",
    "차단",
    "308호",
    "확인",
    "닫기",
    "열쇠 반납대",
    "06",
    "소지품에 넣기",
    "진료실 문 열기",
  );
  tap(
    "메모판",
    "소지품에 넣기",
    "장비 가방",
    "소지품에 넣기",
    "소지품",
    "자석",
    "끈",
    "조합하기",
    "책상 틈",
    "자석 끈",
    "소지품에 넣기",
    "기록함",
    "소지품",
    "도면 A",
    "도면 B",
    "조합하기",
    "방화문",
    "B-02",
    "은신",
  );
  wait(4800);
  tap("나간다", "부품함", "24V · 2×3", "닫기", "제어반");
  for (const i of [1, 2, 6]) {
    const list = labels().filter((s) => s === "○" || s === "●");
    tap([list[i], list.slice(0, i).filter((s) => s === list[i]).length]);
  }
  tap("기동 레버", "은신");
  wait(7000);
  tap(
    "나간다",
    "배전반",
    "감지기",
    "보정기",
    "센서 보정",
    "보정기",
    "구동기",
    "구동 시험",
    "닫기",
    "현관 매트",
    "매트 걷기",
    "빗장 들어 올리기",
    "닫기",
    "출입문",
    "출입문",
    "병동을 벗어난다",
  );
  assert.equal(ending(), "소등");
});
function explore(ui, ...keys) {
  for (const key of keys) {
    if (ui.labels().includes("확인")) ui.tap("확인");
    ui.tap(key);
  }
}
test("설탕으로 만든 집 · 탐색 화면에서 숨은 결말 도달", (t) => {
  const ui = mount(t, require("./Sugar.tsx").Sugar);
  explore(
    ui,
    "흰 조약돌",
    "숲길",
    "문",
    "딸기",
    "문",
    "계약서",
    "커튼",
    "2 ·",
    "3 ·",
    "3 ·",
    "잠금쇠",
    "거실",
    "찻상",
    "별",
    "서랍",
    "달",
    "잎",
    "별",
    "서랍",
    "찬장",
    "딸기",
    "딸기",
    "민트",
    "솥",
    "60",
    "80",
    "40",
    "은거울",
    "달 돌",
    "달 돌",
    "달 돌",
    "달 돌",
    "서랍",
    "금형",
    "달빛 선반",
    "정원 문",
    "좌하",
    "모이통",
    "온실",
    "별 화분",
    "제과실",
    "1",
    "4",
    "2",
    "5",
    "3",
    "6",
    "체리",
    "계약서 뒤집기",
    "작은 집을 짓는다",
    "이야기 마치기",
  );
  assert.equal(ui.ending(), "작은 과자집");
});
test("8월 31일 · 휴대폰부터 앨범까지 화면 입력 및 이어하기", (t) => {
  const ui = mount(t, require("./Summer.tsx").Summer);
  explore(
    ui,
    "거실",
    "주방",
    "벽 달력",
    "지난달",
    "덮기",
    "거실",
    "작은 방",
    "휴대폰",
    "암호 입력",
    "0",
    "7",
    "2",
    "1",
    "잠금 해제",
    "엄마",
    "닫기",
    "일기장",
    "봉숭아",
    "다음 장으로",
    "옥수수",
    "불꽃",
    "이불",
    "덮기",
    "거실",
    "주방",
    "아침",
    "심부름",
    "창고",
    "K-27",
    "공기",
    "마당",
    "뒷바퀴",
    "공기",
    "K-27",
    "마당",
    "슈퍼",
    "가게 안",
    "두부",
    "콩나물",
    "달걀",
    "계산대",
    "계산하기",
    "바나나",
  );
  ui.resume();
  explore(
    ui,
    "평상",
    "집으로",
    "문자",
    "운동장",
    "문자 확인",
    "접어 둔 지도",
    "학교 뒤로",
    "빨간 우체통",
    "느티나무",
    "작은 다리",
    "납작한 돌",
    "낮게",
    "일기",
    "양철 상자",
  );
  for (const [i, n] of [9, 1, 3, 5].entries())
    for (let j = 0; j < n; j++) ui.tap(["▲", i]);
  explore(
    ui,
    "걸쇠 당기기",
    "뒷면",
    "학교",
    "윗길",
    "모자",
    "모자 챙기기",
    "방으로",
    "충전기",
    "일기장",
    "옷",
    "충전기 줄",
    "가방",
    "옷과",
    "책과",
    "충전기",
    "옷과",
    "전화",
    "할머니",
    "사진봉투",
    "앨범 덮기",
  );
  assert.equal(ui.ending(), "다음 여름에");
});
for (const platform of ["ios", "android"])
  test(
    platform + " · 소등 새 게임과 이어하기에서 입장 전 안내 확인",
    async (t) => {
      let systemMotion;
      native["react-native"].AccessibilityInfo = {
        isReduceMotionEnabled: async () => false,
        addEventListener: (_, fn) => {
          systemMotion = fn;
          return { remove() {} };
        },
      };
      const db = new Map();
      let confirmRestart;
      native["react-native"].Alert = {
        alert: (_title, _message, choices) => {
          confirmRestart = choices.find((item) => item.text === "계속").onPress;
        },
      };
      native["./Account"] = {
        client: null,
        watchAccount: (fn) => {
          fn("guest");
        },
      };
      native["./CloudPanel"] = { cloudReady: false };
      native["@expo/vector-icons"] = { Ionicons: "Icon" };
      native["@react-native-async-storage/async-storage"] = {
        __esModule: true,
        default: {
          getItem: async (k) => db.get(k) || null,
          setItem: async (k, v) => db.set(k, v),
        },
      };
      native["react-native-safe-area-context"].SafeAreaProvider = "Provider";
      Object.assign(native["react-native"], {
        Image: "Image",
        Switch: "Switch",
        KeyboardAvoidingView: "KeyboardAvoidingView",
        Platform: { OS: platform },
        useColorScheme: () => (platform === "ios" ? "dark" : "light"),
      });
      require.extensions[".png"] = require.extensions[".jpg"];
      delete require.cache[require.resolve("./App.tsx")];
      const App = require("./App.tsx").default;
      let tree;
      await act(async () => {
        tree = create(React.createElement(App));
      });
      t.after(() => act(() => tree.unmount()));
      const hit = async (s) => {
        const buttons = tree.root.findAllByType("Pressable");
        const b = buttons.find(
          (b) =>
            b.props.accessibilityLabel === s ||
            b.findAllByType("Text").some((x) => x.props.children === s),
        );
        assert.ok(
          b,
          s +
            " missing: " +
            tree.root.findAllByType("Text").map((t) => t.props.children),
        );
        await act(async () => b.props.onPress());
        if (["플레이 시작", "이어서 플레이"].includes(s)) {
          const texts = tree.root
            .findAllByType("Text")
            .map((t) => t.props.children);
          assert.ok(texts.includes("공포 연출 주의"));
          assert.ok(
            texts.includes("확인하고 입장") && texts.includes("돌아가기"),
          );
          assert.ok(!texts.includes("주울까?") && !texts.includes("눈을 뜬다"));
          assert.ok(texts.some((t) => String(t).includes("볼륨을 낮추고")));
          assert.equal(tree.root.findAllByType(Night).length, 0);
        }
        if (s === "돌아가기")
          assert.equal(tree.root.findAllByType("Switch").length, 0);
      };
      for (const key of [
        "게스트로 둘러보기",
        "소등",
        "플레이 시작",
        "돌아가기",
        "플레이 시작",
        "확인하고 입장",
        "눈을 뜬다",
        "주울까?",
        "게임 메뉴",
        "저장하고 나가기",
        "이어서 플레이",
        "돌아가기",
        "이어서 플레이",
      ])
        await hit(key);
      assert.deepEqual(
        tree.root
          .findAllByType("Switch")
          .map((s) => s.props.accessibilityLabel),
        ["배경 음악", "효과음", "진동", "화면 흔들림"],
      );
      assert.equal(
        JSON.parse(db.get("player-v1:guest")).saves.night.room,
        "307호 입원 병실",
      );
      await hit("돌아가기");
      await hit("처음부터");
      await act(async () => confirmRestart());
      assert.ok(
        tree.root
          .findAllByType("Text")
          .some((n) => n.props.children === "공포 연출 주의"),
      );
      await hit("돌아가기");
      await hit("이어서 플레이");
      const motion = () =>
        tree.root
          .findAllByType("Switch")
          .find((x) => x.props.accessibilityLabel === "화면 흔들림").props;
      await act(async () => systemMotion(true));
      assert.equal(motion().value, false);
      assert.equal(motion().disabled, true);
      await act(async () => systemMotion(false));
      assert.equal(motion().value, true);
      for (const sw of tree.root.findAllByType("Switch"))
        await act(async () => sw.props.onValueChange(false));
      await hit("확인하고 입장");
      const options = tree.root.findByType(Night).props;
      for (const k of ["music", "sound", "motion", "vibration"])
        assert.equal(options[k], false);
      assert.ok(
        tree.root
          .findAllByType("Text")
          .some((t) => t.props.children === "307호 입원 병실"),
      );
      await hit("게임 메뉴");
      await hit("저장하고 나가기");
      act(() => tree.unmount());
      const key = "player-v1:guest",
        stored = JSON.parse(db.get(key));
      stored.saves.night.room = "병원 밖";
      stored.saves.night.elapsed = 125;
      db.set(key, JSON.stringify(stored));
      await act(async () => {
        tree = create(React.createElement(App));
      });
      for (const label of [
        "게스트로 둘러보기",
        "소등",
        "이어서 플레이",
        "확인하고 입장",
        "병동을 벗어난다",
      ])
        await hit(label);
      const profile = JSON.parse(db.get(key));
      assert.equal(profile.history[0].elapsed, 125);
      assert.equal(profile.saves.night, undefined);
      await hit("홈으로");
      await hit("내 정보");
      const visible = () =>
        tree.root
          .findAllByType("Text")
          .some((t) => String(t.props.children).includes("00:02:05"));
      assert.ok(visible());
      await hit("플레이 기록");
      assert.ok(visible());
    },
  );
test("플레이 시간은 메뉴와 백그라운드를 제외하고 이어하기부터 누적한다", async (t) => {
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: 100000 });
  const { useSession, duration } = require("./Session.ts");
  let state,
    appState,
    saved,
    results = [],
    effects = [];
  const previous = native["react-native"].AppState;
  native["react-native"].AppState = {
    addEventListener: (_, f) => {
      appState = f;
      return { remove() {} };
    },
  };
  const h = native["expo-haptics"];
  const anim = native["react-native"].Animated;
  anim.timing = (_, cfg) => cfg.toValue;
  anim.sequence = (steps) => ({ start: () => effects.push(steps) });
  h.ImpactFeedbackStyle = { Medium: "medium", Heavy: "heavy" };
  h.impactAsync = async (strength) => effects.push(strength);
  h.selectionAsync = async () => effects.push("haptic");
  const audio = native["expo-audio"];
  const old = audio.useAudioPlayer;
  let defer = false,
    release;
  audio.useAudioPlayer = (src) => ({
    play() {
      effects.push(src.split("/").pop());
    },
    pause() {},
    seekTo: () =>
      defer
        ? new Promise((r) => {
            release = r;
          })
        : Promise.resolve(),
  });
  t.after(() => {
    native["react-native"].AppState = previous;
    audio.useAudioPlayer = old;
    delete h.selectionAsync;
    delete h.impactAsync;
    delete h.ImpactFeedbackStyle;
    delete anim.timing;
    delete anim.sequence;
  });
  function Run({ paused = false, enabled = true }) {
    state = useSession(
      {
        save: (p) => (saved = p),
        finish: (e, s) => results.push(s),
        sound: enabled,
        motion: enabled,
        vibration: enabled,
        music: enabled,
      },
      { elapsed: 12 },
      "summer",
      paused,
    );
    return null;
  }
  let root;
  await act(async () => {
    root = create(React.createElement(Run));
  });
  await act(async () => state.cue("find"));
  assert.deepEqual(effects, ["summerLoop.wav", "haptic", "collect.wav"]);
  effects = [];
  await act(async () => state.cue("knock"));
  assert.deepEqual(effects, ["heavy", [7, -7 * 0.8, 0], "knock.wav"]);
  effects = [];
  await act(async () => state.cue("step"));
  assert.deepEqual(effects, ["medium", [4, -4 * 0.8, 0], "foot.wav"]);
  t.mock.timers.tick(2400);
  act(() => root.update(React.createElement(Run, { paused: true })));
  t.mock.timers.tick(40000);
  defer = true;
  state.cue("tap");
  act(() => root.update(React.createElement(Run, { enabled: false })));
  effects = [];
  await act(async () => release());
  assert.deepEqual(effects, []);
  defer = false;
  appState("background");
  assert.equal(saved.elapsed, 14.4);
  t.mock.timers.tick(90000);
  appState("active");
  effects = [];
  await act(async () => state.cue("tap"));
  await act(async () => state.cue("knock"));
  assert.deepEqual(effects, []);
  t.mock.timers.tick(1600);
  state.finish("완료");
  state.finish("완료");
  assert.deepEqual(results, [16]);
  assert.equal(duration(3602), "01:00:02");
  act(() => root.unmount());
});

for (const theme of ["night", "summer", "sugar"]) {
  test(theme + " · 테마 음악, 효과음, 음소거, 메뉴 일시정지", async (t) => {
    const { useSession } = require("./Session.ts"),
      adapter = native["expo-audio"],
      old = adapter.useAudioPlayer;
    const players = new Map(),
      events = [];
    adapter.useAudioPlayer = (src) => {
      const key = src.split("/").pop();
      if (!players.has(key))
        players.set(key, {
          play() {
            events.push(key);
          },
          pause() {
            events.push("pause " + key);
          },
          seekTo: async () => {},
        });
      return players.get(key);
    };
    let session, root;
    t.after(() => {
      if (root) act(() => root.unmount());
      adapter.useAudioPlayer = old;
    });
    function Scene({ paused = false, music = true, sound = true }) {
      session = useSession(
        { music, sound, save() {} },
        { elapsed: 0 },
        theme,
        paused,
      );
      return null;
    }
    const render = async (props) =>
      act(async () => {
        const el = React.createElement(Scene, props);
        if (root) root.update(el);
        else root = create(el);
      });
    await render({});
    const track = theme + "Loop.wav";
    assert.deepEqual(events, [track]);
    assert.ok(players.get(track).loop);
    for (const [cue, file] of Object.entries({
      tap: "switch",
      find: "collect",
      miss: "miss",
      knock: "knock",
      step: "foot",
      call: "call",
    })) {
      await act(async () => session.cue(cue));
      assert.equal(events.at(-1), file + ".wav");
    }
    await render({ paused: true });
    assert.equal(events.at(-1), "pause " + track);
    await render({});
    assert.equal(events.at(-1), track);
    await render({ music: false, sound: false });
    assert.ok(events.includes("pause call.wav"));
    events.length = 0;
    await act(async () => session.cue("knock"));
    assert.deepEqual(events, []);
  });
}
test("아이폰 체험 화면 · 음원 10개, 정지, 진동 3종", async (t) => {
  const { DeviceCheck } = require("./DeviceCheck.tsx");
  const audio = native["expo-audio"],
    old = audio.useAudioPlayer,
    h = native["expo-haptics"],
    events = [];
  const player = {
    pause() {
      events.push("stop");
    },
    replace(src) {
      events.push(src.split("/").pop());
    },
    play() {
      events.push("play");
    },
  };
  audio.useAudioPlayer = () => player;
  h.selectionAsync = async () => events.push("selection");
  h.ImpactFeedbackStyle = { Medium: "medium", Heavy: "heavy" };
  h.impactAsync = async (style) => events.push(style);
  let tree;
  t.after(() => {
    if (tree) act(() => tree.unmount());
    audio.useAudioPlayer = old;
    delete h.selectionAsync;
    delete h.impactAsync;
    delete h.ImpactFeedbackStyle;
  });
  await act(async () => {
    tree = create(React.createElement(DeviceCheck, { dark: false }));
  });
  const tap = async (s) => {
    const control = tree.root
      .findAllByType("Pressable")
      .find((p) => p.findByType("Text").props.children === s);
    assert.ok(control, s);
    await act(async () => control.props.onPress());
  };
  for (const [name, id] of Object.entries({
    소등: "nightLoop",
    "8월 31일": "summerLoop",
    "설탕으로 만든 집": "sugarLoop",
    버튼: "switch",
    "아이템 획득": "collect",
    "입력 오류": "miss",
    호출음: "call",
    발소리: "foot",
    "문 두드림": "knock",
    클리어: "resolve",
  })) {
    await tap(name);
    assert.deepEqual(events.slice(-3), ["stop", id + ".wav", "play"]);
    assert.equal(player.loop, id.endsWith("Loop"));
  }
  for (const name of [
    "소리 정지",
    "선택 진동",
    "발소리 진동",
    "문 두드림 진동",
  ])
    await tap(name);
  assert.deepEqual(events.slice(-4), ["stop", "selection", "medium", "heavy"]);
});

test("탐색 사진의 비율과 터치 범위를 작은 화면과 큰 화면에서 유지한다", () => {
  const {sceneFrame} = require("./Player.tsx");
  const actions = [{spot:[66,86]}, {spot:[83,39]}, {spot:[90,18]}];
  for (const [w,h] of [[353,338],[320,224],[390,540],[430,670],[490,320]]) {
    for (const ratio of [768/1792, 390/844, 1, 1.5]) {
      const frame = sceneFrame(w,h,ratio,actions);
      assert.ok(Math.abs(frame.width/frame.height-ratio)<1e-8);
      for (const {spot:[x,y]} of actions) {
        const cx = frame.left + x*frame.width/100, cy = frame.top + y*frame.height/100;
        assert.ok(cx >= 23.99 && cx <= w-23.99 && cy >= 23.99 && cy <= h-23.99);
      }
    }
  }
});

test("8월 31일 · 화면 전체에 맞추고 상하단 조작 영역을 제외한 곳에 물건 배치", () => {
  const {sceneFrame, phoneBounds, design} = require("./SceneLayout.ts");
  assert.deepEqual([design.width,design.height],[402,874]);
  for (const [w,h] of [[320,568],[353,585],[390,844],[402,874],[430,932],[844,390]]) {
    const phone = phoneBounds(w-40,h-40);
    assert.ok(phone.width<=w-40 && phone.height<=h-40);
    const actions = [{spot:[66,86]}, {spot:[83,39]}];
    const height=h-54-172;
    const r=sceneFrame(w,height,3/7,actions,54,172);
    assert.ok(Math.abs(r.width/r.height-3/7)<0.00001);
    for (const {spot:[x,y]} of actions) {
      const cx=r.left+r.width*x/100, cy=r.top+r.height*y/100;
      assert.ok(cx>=23.99 && cx<=w-23.99 && cy>=23.99 && cy<=height-23.99);
    }
    if (w===402) assert.ok(r.width>=w);
  }
});

test("처음 온 플레이어가 오답 힌트를 읽고 거실을 거쳐 생일을 찾는다", t => {
  const ui = mount(t,require("./Summer.tsx").Summer);
  ui.tap("휴대폰","암호 입력","0","1","0","1","잠금 해제","비밀번호 힌트 보기","확인");
  assert.equal(ui.saved().flags.birthHint,1);
  ui.resume();
  ui.tap("거실","주방","벽 달력","지난달");
  assert.equal(ui.saved().flags.birthday,1);
  ui.tap("덮기","거실","작은 방","휴대폰","암호 입력","0","7","2","1","잠금 해제");
  assert.equal(ui.saved().room,"문자함");
});
