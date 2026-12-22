import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState, useEffect } from "react";
import {
  AppState,
  BackHandler,
  ImageBackground,
  View,
  Pressable,
  Text,
  ScrollView,
  Animated,
  Modal,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "./Session";
import type { GameProps, Progress } from "./GameTypes";
import {
  tick,
  hide,
  emerge,
  chase,
  limits,
  rooms,
  startWard,
  retry,
  circuit,
} from "./Ward";
const backgrounds: Record<string, number> = {
  "307호 입원 병실": require("./ward.jpg"),
  "공구 상자": require("./caseBox.jpg"),
  "병동 복도": require("./hall.jpg"),
  "병실 복도": require("./corridor.jpg"),
  "간호사실 앞": require("./office.jpg"),
  간호사실: require("./nurse.jpg"),
  진료실: require("./exam.jpg"),
  "지하 계단": require("./stairs.jpg"),
  발전기실: require("./generator.jpg"),
  "중앙 로비": require("./lobby.jpg"),
  "병원 밖": require("./out.jpg"),
};
const ghosts = [
  require("./ghost0.jpg"),
  require("./ghost1.jpg"),
  require("./ghost2.jpg"),
  require("./ghost3.jpg"),
  require("./ghost4.jpg"),
  require("./ghost5.jpg"),
  require("./ghost6.jpg"),
];
const hints = [
  "서랍에서 찾은 접수증과 상자 위 메모를 비교하자.",
  "카트 안쪽을 살피자. 같은 은신처를 다시 쓸 수 없다.",
  "인계 일지의 시간 순서대로 빈 병상은 차단하고 환자가 있는 병상은 확인하자.",
  "금속 고리에 닿으려면 두 물건을 조합해야 한다.",
  "찢어진 설비 도면을 이어 보자.",
  "각 스위치는 상하좌우의 접점까지 반전한다.",
  "센서 전원은 유지하고 보정이 끝나면 구동기로 전환하자. 문 아래도 확인하자.",
];
type Point = [number, number, string, () => void];
export function Night(props: GameProps) {
  const [p, paint] = useState(() => props.initial || startWard()),
    ref = useRef(p),
    [panel, show] = useState(""),
    [msg, say] = useState(""),
    [sel, select] = useState<string[]>([]),
    [digits, dial] = useState("0000");
  const f = p.flags,
    r = p.room,
    has = (s: string) => p.items.includes(s),
    dead = r === "실패",
    done = r === "병원 밖",
    dark = f.charge <= 0 && !f.chase && !f.hide && !dead && !done;
  const {
    cue,
    save: checkpoint,
    finish,
    shake,
    clock,
  } = useSession(
    props,
    p,
    "night",
    dead || done || panel === "메뉴" || panel === "힌트",
  );
  const store = (n: Progress, save = true) => {
    ref.current = n;
    paint(n);
    if (save) checkpoint(n);
  };
  function patch(
    set: Record<string, number>,
    room = r,
    add = "",
    take: string[] = [],
  ) {
    const items = p.items.filter((i) => !take.includes(i));
    if (add && !items.includes(add)) {
      items.push(add);
      cue("find");
    }
    store({ ...p, room, items, flags: { ...f, ...set } });
  }
  const go = (room: string) => {
    show("");
    say("");
    patch({}, room);
  };
  const pulse = () => cue("step");
  const menu = () => {
    select([]);
    show("메뉴");
  };
  useEffect(() => {
    checkpoint(ref.current);
    const b = BackHandler.addEventListener("hardwareBackPress", () => {
      menu();
      return true;
    });
    const a = AppState.addEventListener("change", (s) => {
      if (s !== "active") {
        checkpoint(ref.current);
        menu();
      }
    });
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  useEffect(() => {
    if (dead || done || r === "암실" || panel === "메뉴" || panel === "힌트")
      return;
    let last = Date.now(),
      beat = 0,
      saved = last;
    const timer = setInterval(() => {
      if (!clock.active) {
        last = Date.now();
        return;
      }
      const now = Date.now(),
        old = ref.current,
        n = tick(old, now - last);
      last = now;
      if (n.room === "실패") {
        show("");
        say("");
        pulse();
      }
      if (n.flags.charge === 0 && old.flags.charge > 0) {
        show("");
        say("");
      }
      if (
        (n.flags.chase || (n.flags.hide && n.flags.quiet > 0)) &&
        now > beat
      ) {
        pulse();
        beat = now + (n.flags.chase ? 340 + n.flags.left / 16 : 850);
      }
      const save = now - saved > 3000 || n.room === "실패";
      store(n, save);
      if (save) saved = now;
    }, 120);
    return () => clearInterval(timer);
  }, [dead, done, panel, r, f.hide, f.chase]);
  function trigger(k: number) {
    show("");
    say("");
    store(chase(p, k));
  }
  function shelter(slot: number) {
    const h = hide(p, slot);
    if (h === p) {
      say(slot === 0 ? "문고리가 헛돈다." : "먼지 때문에 기침이 터진다.");
      return;
    }
    say("");
    store(h);
  }
  function battery(k: string) {
    if (f[k]) return say("비어 있다.");
    cue("find");
    patch({ [k]: 1, spare: f.spare + 1 });
    say(
      k === "drawer"
        ? "건전지에 쪽지가 붙었다. “소지품에서 손전등과 건전지를 함께 골라.” 시설 점검 접수증도 남아 있다."
        : "여분 건전지를 챙겼다.",
    );
  }
  const text = (s: string, size = 16, color = "#e1e8e9") => (
    <Text
      style={{
        flexShrink: 1,
        fontSize: size,
        lineHeight: size * 1.5,
        color,
        fontWeight: size >= 19 ? "700" : "400",
      }}
    >
      {s}
    </Text>
  );
  const btn = (s: string, fn: () => void, on = false, description?: string) => (
    <Pressable
      accessibilityRole="button"
      key={s}
      accessibilityState={on ? { selected: true } : undefined}
      accessibilityLabel={description}
      onPress={() => {
        cue("tap");
        fn();
      }}
      style={({ pressed }) => ({
        borderWidth: 1,
        borderColor: on ? "#c5e2e1" : "#3c484c",
        borderRadius: 9,
        backgroundColor: pressed || on ? "#394c52" : "#192124",
        paddingVertical: 12,
        alignItems: "center",
        minWidth: 48,
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: description ? 5 : 14,
      })}
    >
      {text(s, 16)}
      {on && s !== "●" && (
        <Text style={{ position: "absolute", right: 8, top: 5, color: "#fff" }}>
          ✓
        </Text>
      )}
    </Pressable>
  );
  const bag = () => {
    select([]);
    show("소지품");
  };
  const combine = () => {
    const pair = (a: string, b: string) => sel.includes(a) && sel.includes(b);
    if (pair("손전등", "건전지") && f.spare > 0) {
      patch({ spare: f.spare - 1, charge: 100, noise: 0 });
      say("빛이 돌아왔다.");
    } else if (pair("자석", "끈")) {
      patch({}, r, "자석 끈", sel);
      say("끈 끝에 자석을 묶었다.");
    } else if (pair("도면 A", "도면 B")) {
      patch({}, r, "설비 도면", sel);
      say("B-02 · 비상 발전기실. 제어 계전기 K2.");
    } else return say("이 조합은 사용할 수 없다.");
    select([]);
    show("");
  };
  const noise = () => {
    cue("knock");
    if (f.noise >= 60 && !f.first) trigger(0);
    else {
      patch({ noise: Math.min(95, f.noise + 35) });
      say("덜컹. 잠긴 병실이다.");
    }
  };
  let points: Point[] = [],
    actions: React.ReactNode[] = [],
    line = "",
    page: React.ReactNode = null;
  const move = (s: string) => btn(s, () => go(s));
  const pickup = (s: string) => {
    if (has(s)) return say("이미 챙겼다.");
    show("획득 " + s);
  };
  if (dead) {
    line = "마지막 발소리가 내 앞에서 멈췄다.";
    actions = [
      btn("다시 시도", () => {
        say("");
        store(retry(p));
      }),
    ];
  } else if (done) {
    line =
      "차가운 새벽 공기. 등 뒤에서 병원 문이 닫혔다.\n307호의 불이 마지막으로 꺼졌다.";
    actions = [btn("병동을 벗어난다", () => finish("소등"))];
  } else if (r === "암실") {
    line = "아무것도 보이지 않는다. 손끝에 무언가 차갑고 단단한 것이 닿았다.";
    actions = [btn("주울까?", () => patch({}, rooms[0], "손전등"))];
  } else if (f.hide) {
    line =
      f.quiet > 3300
        ? "바로 앞에서 숨소리가 들린다."
        : f.quiet > 0
          ? "발소리가 멀어진다."
          : "…복도가 조용해졌다.";
    actions = [btn("나간다", () => store(emerge(p)))];
  } else if (f.chase) {
    line = "발소리가 빠르게 가까워진다.";
    if (f.chase <= 2)
      points =
        r === "병동 복도"
          ? [
              [90, 37, "철제 캐비닛", () => shelter(0)],
              [50, 31, "병실 복도", () => go("병실 복도")],
            ]
          : [
              [90, 44, "창고", () => shelter(1)],
              [16, 68, "병동 복도", () => go("병동 복도")],
            ];
    else if (f.chase === 6) points = [[51, 45, "출입문", () => go("병원 밖")]];
    else
      points = [
        [
          f.chase === 3 ? 49 : 76,
          f.chase === 3 ? 66 : 50,
          "은신",
          () => shelter(f.chase - 1),
        ],
      ];
  } else if (dark) line = "불이 꺼졌다. 가방만 손으로 더듬을 수 있다.";
  else
    switch (r) {
      case "307호 입원 병실":
        line = "침대 옆 협탁이 희미하게 보인다.";
        points = [
          [13, 60, "협탁", () => show("협탁")],
          [20, 19, "시계", () => show("벽시계")],
          [
            31,
            42,
            "호출기",
            () => {
              cue(f.call ? "knock" : "call");
              patch({ call: (f.call || 0) + 1 });
              say(
                f.call
                  ? "쾅! 쾅! 철제문이 흔들렸다. 더는 누르지 말자."
                  : "음성 없는 잡음만 흐른다.",
              );
            },
          ],
          [75, 65, "공구 상자", () => show("공구 상자")],
          [
            66,
            44,
            "전등 스위치",
            () => say("딸깍. 전등이 켜지지 않는다. 정전인 것 같다."),
          ],
          [80, 32, "문", () => show("출입문")],
        ];
        if (f.call >= 2) points.splice(2, 1);
        break;
      case "공구 상자":
        line = "철제 상자 바닥에 오래된 공구가 흩어져 있다.";
        actions = [
          ...["펜치", "일자 드라이버", "접힌 메모", "307호 비상 열쇠"]
            .filter((x) => !has(x))
            .map((x) => btn(x, () => pickup(x))),
          move(rooms[0]),
        ];
        break;
      case "병동 복도":
        line = "바퀴가 한쪽으로 돌아간 카트가 서 있다.";
        points = [
          [
            12,
            60,
            "운반 카트",
            () => (f.first ? show("운반 카트") : trigger(0)),
          ],
          [12, 39, "잠긴 문", noise],
          [50, 30, "앞으로", () => go("병실 복도")],
        ];
        break;
      case "병실 복도":
        line = "문 너머에서 침대가 끌리는 소리가 난다.";
        points = [
          [50, 30, "전진", () => go("간호사실 앞")],
          [12, 43, "309호", noise],
          [72, 34, "310호", () => say("손잡이에 검은 얼룩이 묻어 있다.")],
          [
            90,
            50,
            "창고",
            () => say("두꺼운 먼지 아래 무엇이 있는지 알 수 없다."),
          ],
          [34, 36, "벽장", () => battery("hall")],
        ];
        actions = [move("병동 복도")];
        break;
      case "간호사실 앞":
        points = [
          [
            90,
            42,
            "카드 판독기",
            () =>
              has("직원 출입카드") && f.second
                ? show("판독기")
                : say("직원 전용. 출입카드가 필요하다."),
          ],
          [
            12,
            31,
            "피난 안내도",
            () => say("3층 병동 — 비상계단 — 지하 발전기실 — 중앙 로비"),
          ],
        ];
        actions = [move("병실 복도")];
        break;
      case "간호사실":
        line = "환자가 없는 병실에서 호출이 들어온다.";
        points = [
          [
            25,
            58,
            "야간 인계",
            () =>
              say(
                "01:12 309호 전실. 01:46 311호 퇴원. 02:15 308호 수액 교체 요청. 접수순 처리. 공실은 차단.",
              ),
          ],
          [57, 40, "환자 호출", () => show("환자 호출")],
          [
            81,
            26,
            "열쇠 반납대",
            () =>
              f.calls === 3
                ? show("열쇠 반납대")
                : say("미처리 호출이 남아 있다."),
          ],
          [80, 65, "서랍", () => battery("nurse")],
        ];
        if (has("진료실 열쇠"))
          actions = [
            btn("진료실 문 열기", () =>
              patch({ stage: 3 }, "진료실", "도면 A"),
            ),
          ];
        break;
      case "진료실":
        line =
          "두 손가락만 겨우 들어가는 틈. 가로대 한참 아래에 쇠고리가 보인다.";
        points = [
          [
            18,
            35,
            "메모판",
            () => (has("자석 끈") ? say("비어 있다.") : pickup("자석")),
          ],
          [
            75,
            55,
            "장비 가방",
            () =>
              has("자석 끈") ? say("절연 테이프만 남았다.") : pickup("끈"),
          ],
          [45, 65, "책상 틈", () => show("책상 틈")],
          [
            83,
            35,
            "기록함",
            () =>
              has("비상 열쇠")
                ? patch({ stage: 4 }, "지하 계단", "도면 B")
                : say("작은 자물쇠가 걸려 있다."),
          ],
        ];
        break;
      case "지하 계단":
        line = "낡은 방화문이 안쪽으로 휘어 있다.";
        points = [
          [20, 50, "시설 설비함", () => battery("stairs")],
          [
            54,
            39,
            "방화문",
            () =>
              has("설비 도면")
                ? show("방화문")
                : say("도면 두 조각을 이어 보면 길을 알 수 있을 것 같다."),
          ],
        ];
        break;
      case "발전기실":
        line = "낡은 제어반에 표시등이 하나도 들어오지 않는다.";
        points = [
          [
            23,
            38,
            "제어반",
            () =>
              f.relay
                ? show("회로 연결")
                : say("제어 계전기 하나가 빠져 있다."),
          ],
          [78, 52, "부품함", () => show("부품함")],
          [53, 64, "공구 선반", () => battery("gen")],
          [48, 22, "정비 명판", () => say("K2 · DC 24V · 2×3 접점")],
        ];
        break;
      case "중앙 로비":
        line = "유리문 아래에서 무언가 걸린다.";
        points = [
          [22, 41, "배전반", () => show("전력 분배")],
          [80, 43, "응급 보관함", () => show("응급 보관함")],
          [50, 70, "현관 매트", () => show("문턱")],
          [
            51,
            35,
            "출입문",
            () =>
              f.bolt && f.power === 2
                ? trigger(5)
                : say("빗장과 자동문 구동 전원을 확인하자."),
          ],
        ];
        break;
    }
  const info: Record<string, string> = {
    "접힌 메모": "밖이 조용해질 때까지 기다렸다가 나갈 것.",
    "시설 점검 접수증": "307호 / 비상 잠금장치 수리 · 작업번호 307-6812",
    "설비 도면": "B-02 · 발전기실 · K2 제어 계전기",
    손전등: "예비 건전지와 조합해 전원을 복구한다.",
  };
  if (panel === "메뉴")
    page = (
      <>
        {props.controls}
        {btn("계속하기", () => show(""))}
        {btn("힌트", () => show("힌트"))}
        {btn("저장하고 나가기", () => {
          checkpoint(ref.current);
          props.leave();
        })}
      </>
    );
  if (panel === "힌트")
    page = text(
      f.chase ? "발소리가 멈추기 전에 주변을 살펴보자." : hints[f.stage],
    );
  if (panel === "소지품")
    page = (
      <>
        {[...p.items, ...(f.spare ? ["건전지"] : [])].map((x) =>
          btn(
            x,
            () => {
              select(
                sel.includes(x)
                  ? sel.filter((v) => v !== x)
                  : [...sel.slice(-1), x],
              );
              say(info[x] || x);
            },
            sel.includes(x),
          ),
        )}
        {sel.length === 2 && btn("조합하기", combine)}
      </>
    );
  if (panel === "협탁")
    page = (
      <>
        {!f.drawer && btn("쪽지가 붙은 건전지", () => battery("drawer"))}
        {!has("시설 점검 접수증") &&
          btn("서랍 바닥의 종이", () => pickup("시설 점검 접수증"))}
      </>
    );
  if (panel === "벽시계")
    page = (
      <>
        <Pressable
          onLongPress={() => patch({ flip: f.flip ? 0 : 1 })}
          delayLongPress={450}
          accessibilityRole="button"
          accessibilityActions={[{ name: "activate", label: "시계 뒤집기" }]}
          onAccessibilityAction={() => patch({ flip: f.flip ? 0 : 1 })}
          accessibilityLabel="길게 눌러 시계 뒤집기"
          accessibilityValue={{
            text: f.flip
              ? f.clock
                ? "뒷면, 빈 전지함"
                : "뒷면, 건전지 있음"
              : "앞면, 두 시 십칠 분",
          }}
          style={{ alignItems: "center", padding: 40 }}
        >
          {text(
            !f.flip ? "◷  02:17" : f.clock ? "−  빈 전지함  ＋" : "−  ▰▰▰  ＋",
            26,
          )}
        </Pressable>
        {f.flip && !f.clock && btn("건전지 꺼내기", () => battery("clock"))}
      </>
    );
  if (panel.startsWith("획득 ")) {
    const s = panel.slice(3);
    page = (
      <>
        {text(info[s] || s)}
        {btn("소지품에 넣기", () => {
          if (s === "직원 출입카드") {
            show("");
            say("");
            store(chase({ ...p, items: [...p.items, s] }, 1));
            return;
          }
          patch({}, r, s);
          say(s + " 획득");
          show("");
        })}
        {btn("그대로 두기", () => show(""))}
      </>
    );
  }
  if (panel === "공구 상자")
    page = (
      <>
        {btn("점검 메모", () =>
          say("이번에 접수한 작업 번호 끝 네 자리로 맞춰 뒀음."),
        )}
        {btn("공구 상자", () =>
          f.unlocked ? go("공구 상자") : show("번호 다이얼"),
        )}
      </>
    );
  if (panel === "번호 다이얼")
    page = (
      <>
        <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
          {digits.split("").map((d, i) => {
            const turn = (x: number) =>
              dial(
                digits.slice(0, i) +
                  ((Number(d) + x + 10) % 10) +
                  digits.slice(i + 1),
              );
            return (
              <View key={i} style={{ alignItems: "center" }}>
                {btn(
                  "▲",
                  () => turn(1),
                  false,
                  i + 1 + "번째 자리 " + d + " 올리기",
                )}
                {text(d, 30)}
                {btn(
                  "▼",
                  () => turn(-1),
                  false,
                  i + 1 + "번째 자리 " + d + " 내리기",
                )}
              </View>
            );
          })}
        </View>
        {btn("걸쇠 당기기", () => {
          if (digits !== "6812") return say("열리지 않는다.");
          show("");
          patch({ unlocked: 1 }, "공구 상자");
        })}
      </>
    );
  if (panel === "출입문")
    page = (
      <>
        {btn("전등 스위치", () => say("딸깍. 정전인 모양이다."))}
        {btn("수동 열쇠 구멍", () => {
          if (!has("307호 비상 열쇠")) return say("열쇠가 필요하다.");
          show("");
          patch({ stage: 1 }, rooms[1]);
        })}
      </>
    );
  if (panel === "운반 카트")
    page = (
      <>
        {!has("직원 출입카드") &&
          btn("직원 출입카드", () => pickup("직원 출입카드"))}
        {!f.cart && btn("건전지", () => battery("cart"))}
        {!has("붕대") && btn("압박 붕대", () => pickup("붕대"))}
      </>
    );
  if (panel === "판독기")
    page = btn("카드 대고 문 열기", () => {
      show("");
      patch({ stage: 2 }, rooms[2]);
    });
  if (panel === "환자 호출")
    page = (
      <>
        {text("처리 " + (f.calls || 0) + " / 3")}
        {f.calls === 3 ? (
          text("진료실 열쇠 인계 번호 06")
        ) : (
          <>
            <ImageBackground
              source={require("./station.jpg")}
              resizeMode="stretch"
              style={{
                paddingTop: 84,
                paddingHorizontal: 20,
                paddingBottom: 32,
                gap: 6,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  padding: 6,
                  backgroundColor: "#222829",
                }}
              >
                {text("병동  03", 13)}
                {text("미처리  " + (3 - (f.calls || 0)) + "건", 13, "#ffae90")}
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingHorizontal: 6,
                }}
              >
                {["병실", "접수 시각", "처리 상태"].map((k) => (
                  <Text key={k} style={{ fontSize: 12, color: "#d2d4cc" }}>
                    {k}
                  </Text>
                ))}
              </View>
              {[308, 309, 311].map((x, i) => {
                const cleared = [309, 311, 308]
                  .slice(0, f.calls || 0)
                  .includes(x);
                return (
                  <Pressable
                    key={x}
                    accessibilityRole="button"
                    accessibilityLabel={x + "호"}
                    accessibilityValue={{
                      text:
                        ["02:15", "01:12", "01:46"][i] +
                        (cleared ? " 처리됨" : " 호출 중"),
                    }}
                    accessibilityState={{
                      selected: f.target === x,
                      disabled: cleared,
                    }}
                    disabled={cleared}
                    onPress={() => {
                      cue("call");
                      patch({ target: x });
                    }}
                    style={{
                      padding: 7,
                      minHeight: 48,
                      flexWrap: "wrap",
                      gap: 4,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: f.target === x ? "#37494a" : "#111a1c",
                      borderWidth: 1,
                      borderColor: f.target === x ? "#bee3df" : "#384244",
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: "#c9c5b3",
                        borderRadius: 3,
                        padding: 5,
                      }}
                    >
                      {text(x + "호", 13, "#191918")}
                    </View>
                    {text(["02:15", "01:12", "01:46"][i], 15, "#afe5d7")}
                    {text(
                      cleared
                        ? "처리됨"
                        : f.target === x
                          ? "✓ 선택"
                          : "● 호출 중",
                      13,
                      cleared ? "#ccc" : "#ffbaa9",
                    )}
                  </Pressable>
                );
              })}
              <View style={{ flexDirection: "row", gap: 7 }}>
                {["확인", "차단"].map((s, i) => (
                  <View key={s} style={{ flex: 1 }}>
                    {btn(s, () => {
                      const n = f.calls || 0;
                      if (!f.target) return say("호출을 먼저 선택하자.");
                      if (
                        f.target !== [309, 311, 308][n] ||
                        i !== (n === 2 ? 0 : 1)
                      )
                        return trigger(2);
                      patch({ calls: n + 1, target: 0 });
                      say("호출이 멎었다.");
                    })}
                  </View>
                ))}
              </View>
            </ImageBackground>
          </>
        )}
      </>
    );
  if (panel === "열쇠 반납대")
    page = ["02", "03", "06", "08", "11"].map((x) =>
      btn(x, () =>
        x === "06" ? pickup("진료실 열쇠") : say("다른 병실의 열쇠다."),
      ),
    );
  if (panel === "책상 틈")
    page = [
      "손을 뻗는다",
      ...p.items.filter((k) => ["자석", "끈", "자석 끈"].includes(k)),
    ].map((x) =>
      btn(x, () =>
        x === "자석 끈"
          ? pickup("비상 열쇠")
          : say(
              x === "끈"
                ? "고리 옆으로 미끄러진다."
                : "가로대 너머로는 닿지 않는다.",
            ),
      ),
    );
  if (panel === "방화문")
    page = ["B-01", "B-02", "B-03"].map((x) =>
      btn(x, () =>
        x === "B-02" ? trigger(3) : say("두꺼운 철문이 잠겨 있다."),
      ),
    );
  if (panel === "부품함")
    page = ["24V · 2×2", "12V · 2×3", "24V · 2×3"].map((s, i) =>
      btn(s, () => {
        if (i !== 2) return say("접점이나 전압이 맞지 않는다.");
        patch({ relay: 1 });
        say("계전기를 소켓에 끼웠다.");
      }),
    );
  if (panel === "회로 연결") {
    const bits = f.bits ?? 262;
    page = (
      <>
        {text("접점 하나와 이웃한 상하좌우가 동시에 전환된다.")}
        {[0, 3, 6].map((n) => (
          <View
            key={n}
            style={{ flexDirection: "row", justifyContent: "space-evenly" }}
          >
            {[n, n + 1, n + 2].map((i) => (
              <View key={i}>
                {btn(
                  bits & (1 << i) ? "●" : "○",
                  () => patch({ bits: circuit(bits, i) }),
                  !!(bits & (1 << i)),
                  Math.floor(i / 3) +
                    1 +
                    "행 " +
                    ((i % 3) + 1) +
                    "열 접점 " +
                    (bits & (1 << i) ? "연결" : "끊김"),
                )}
              </View>
            ))}
          </View>
        ))}
        {btn("기동 레버", () =>
          bits === 511 ? trigger(4) : say("전류가 끊기는 접점이 남았다."),
        )}
      </>
    );
  }
  if (panel === "전력 분배") {
    const b = f.grid || 0;
    page = (
      <>
        {text(
          "동시 공급 2회선. 감지기는 상시 유지. 보정 후 보정기를 구동기로 전환한다.",
        )}
        {["구동기", "감지기", "보정기", "방송"].map((x, i) =>
          btn(x, () => patch({ grid: b ^ (1 << i) }), !!(b & (1 << i))),
        )}
        {btn(f.power ? "구동 시험" : "센서 보정", () => {
          if (b !== (f.power ? 3 : 6)) return say("과부하 또는 회선 오류.");
          patch({ power: f.power ? 2 : 1 });
          say(f.power ? "전원 공급 완료." : "보정 완료.");
        })}
      </>
    );
  }
  if (panel === "문턱")
    page = f.bolt
      ? text("쇠막대가 빠졌다.")
      : btn(f.mat ? "빗장 들어 올리기" : "매트 걷기", () =>
          patch(f.mat ? { bolt: 1 } : { mat: 1 }),
        );
  if (panel === "응급 보관함")
    page = f.aid
      ? text("비어 있다.")
      : btn("여분 건전지", () => battery("aid"));
  const close = () => {
    say("");
    show("");
    if (
      has("직원 출입카드") &&
      !f.second &&
      r === "병동 복도" &&
      !f.chase &&
      !dead
    )
      trigger(1);
  };
  const danger = f.chase ? 1 - f.left / limits[f.chase - 1] : f.noise / 100;
  return (
    <View style={{ flex: 1, backgroundColor: "#030506" }}>
      <StatusBar style="light" />
      <Animated.View style={{ flex: 1, transform: [{ translateX: shake }] }}>
        <ImageBackground
          style={{ flex: 1 }}
          source={
            dead
              ? ghosts[f.ghost || 0]
              : dark || r === "암실"
                ? undefined
                : f.hide
                  ? ghosts[f.ghost]
                  : backgrounds[r]
          }
          resizeMode="cover"
        >
          <SafeAreaView style={{ flex: 1 }}>
            <View
              style={{
                backgroundColor: "#040608d9",
                paddingHorizontal: 14,
                paddingBottom: 5,
                gap: 4,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ width: 48 }} />
                {text(dead ? "GAME OVER" : r === "암실" ? "" : r, 16)}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="게임 메뉴"
                  accessibilityHint="설정과 저장 메뉴 열기"
                  onPress={menu}
                  style={{ padding: 13 }}
                >
                  <Ionicons name="settings-outline" size={22} color="#eeeeec" />
                </Pressable>
              </View>
              {!dead && !done && r !== "암실" && (
                <View
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityLabel={f.chase ? "추격 위험도" : "위험도"}
                  accessibilityValue={{
                    min: 0,
                    max: 100,
                    now: Math.min(100, Math.max(0, Math.round(danger * 100))),
                  }}
                >
                  {(f.chase || danger >= 0.6) && (
                    <Text
                      style={{
                        color: "#ffcdc1",
                        fontWeight: "600",
                        fontSize: 14,
                        textAlign: "center",
                        paddingBottom: 4,
                      }}
                    >
                      {f.chase ? "!  추격 중" : "!  위험도 높음"}
                    </Text>
                  )}
                  <View style={{ height: 4, backgroundColor: "#344040" }}>
                    <View
                      style={{
                        width: (Math.max(0, Math.min(1, danger)) * 100 +
                          "%") as any,
                        height: 4,
                        backgroundColor: "#ff9d8f",
                      }}
                    />
                  </View>
                </View>
              )}
            </View>
            <View style={{ flex: 1 }}>
              {r === "암실" && (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    paddingHorizontal: 32,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 17,
                      lineHeight: 32,
                      textAlign: "center",
                      color: "#d2d6db",
                    }}
                  >
                    {line.replace(". ", ".\n\n")}
                  </Text>
                </View>
              )}
              {points.map(([x, y, s, fn]) => (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  accessibilityLabel={s}
                  onPress={() => {
                    if (s !== "호출기") cue("tap");
                    say("");
                    fn();
                  }}
                  style={{
                    position: "absolute",
                    left: (x + "%") as any,
                    top: (y + "%") as any,
                    margin: -24,
                    width: 48,
                    height: 48,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 12,
                      borderColor: "#fff",
                      borderWidth: 1,
                      backgroundColor: "#000b",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 4,
                        backgroundColor: "white",
                      }}
                    />
                  </View>
                </Pressable>
              ))}
            </View>
            <LinearGradient
              colors={["#03050818", "#030508ee", "#030508"]}
              locations={[0, 0.17, 1]}
              style={{ maxHeight: "42%", paddingTop: 32 }}
            >
              <ScrollView contentContainerStyle={{ padding: 18, gap: 10 }}>
                {r !== "암실" &&
                  text(
                    dead || done ? line : msg || line,
                    16,
                    f.chase ? "#ffafa0" : "#ebefef",
                  )}
                {actions}
                {!f.chase && !f.hide && !done && !dead && r !== "암실" && (
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    {text(
                      "손전등  " +
                        Math.ceil(f.charge) +
                        "%   ·   예비 " +
                        f.spare,
                      14,
                    )}
                    {btn("소지품", bag)}
                  </View>
                )}
              </ScrollView>
            </LinearGradient>
          </SafeAreaView>
        </ImageBackground>
      </Animated.View>
      <Modal
        visible={!!panel}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            backgroundColor: "#000b",
            padding: 18,
          }}
        >
          <View
            style={{
              maxHeight: "88%",
              backgroundColor: "#10171a",
              borderRadius: 18,
              padding: 20,
            }}
          >
            <ScrollView contentContainerStyle={{ gap: 12 }}>
              {text(panel, 21)}
              {msg && text(msg, 15, "#c1dcd7")}
              {page}
              {btn("닫기", close)}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
