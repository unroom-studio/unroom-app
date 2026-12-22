import React from "react";
import { GameProps } from "./GameTypes";
import { Player } from "./Player";
import type { Story, Action, Scene } from "./Story";
const art = {
  forest: require("./forest.jpg"),
  house: require("./house.jpg"),
  living: require("./living.jpg"),
  tea: require("./tea.jpg"),
  kitchen: require("./kitchen.jpg"),
  pot: require("./pot.jpg"),
  study: require("./study.jpg"),
  mirror: require("./mirror.jpg"),
  garden: require("./garden.jpg"),
  plant: require("./plant.jpg"),
  oven: require("./oven.jpg"),
  library: require("./library.jpg"),
  final: require("./final.jpg"),
  normal: require("./normalEnd.jpg"),
  secret: require("./secretEnd.jpg"),
  true: require("./trueEnd.jpg"),
  bad: require("./badEnd.jpg"),
};
const walk = (label: string, next: string): Action => ({ label, next });
const see = (
  label: string,
  x: number,
  y: number,
  note: string,
  a: Partial<Action> = {},
): Action => ({ label, spot: [x, y], note, ...a });
const ends = {
  normal: [
    "집으로 돌아가는 길",
    "두 아이가 남긴 과자에서 작은 길이 자라났다. 숲 너머로 익숙한 굴뚝이 보인다.",
  ],
  bad: [
    "굳어 버린 약속",
    "뒤에서 문이 닫혔다. 창 안쪽에 두 아이를 닮은 설탕 인형이 나란히 섰다.",
  ],
  true: [
    "이야기가 된 손님",
    "남매가 남긴 이야기의 마지막 장에서 숲길이 펼쳐졌다. 이제 길을 잃는 아이는 없을 것이다.",
  ],
  secret: [
    "작은 과자집",
    "조약돌 길 끝에 조그만 과자집을 남겼다. 이번에는 안에서 문을 열 수 있도록 손잡이를 두 개 달았다.",
  ],
};
export const sugarStory: Story = (p) => {
  const f = p.flags,
    has = (name: string) => p.items.includes(name);
  const scene = (
    img: keyof typeof art,
    title: string,
    text: string,
    hint: string,
    ...actions: Action[]
  ): Scene => ({ art: art[img], title, text, hint, actions });
  const r = p.room;
  if (Object.hasOwn(ends, r)) {
    const k = r as keyof typeof ends;
    return scene(k, ...(ends[k] as [string, string]), "이야기의 끝입니다.", {
      label: "이야기 마치기",
      finish: ends[k][0],
    });
  }
  switch (r) {
    case "숲":
      return scene(
        "forest",
        r,
        "“그레텔, 우리가 뿌린 빵이 다 사라졌어.” 새 한 마리가 길 위에서 고개를 갸웃했다.",
        "새가 먹을 수 없는 표식을 찾아봐.",
        see(
          "부스러기",
          29,
          71,
          "쪼아 먹다 남은 빵. 흰 가루 사이로 단단한 것이 반짝인다.",
        ),
        see(
          "흰 조약돌",
          68,
          82,
          has("흰 조약돌")
            ? "돌이 있던 자리가 비었다."
            : "매끄러운 흰 조약돌을 주머니에 넣었다.",
          { give: "흰 조약돌" },
        ),
        walk("숲길을 따라간다", "과자집"),
      );
    case "과자집":
      return scene(
        "house",
        r,
        "문손잡이 자리에는 동그란 홈만 남았다.",
        "문 위 장식을 살펴봐.",
        see("딸기 사탕", 52, 37, "딸기 사탕이 손에 쏙 빠진다.", {
          give: "딸기 사탕",
        }),
        see("창문", 77, 55, "컵 세 개가 달그락거린다."),
        see(
          "문",
          49,
          71,
          has("딸기 사탕") ? "" : "빈 축이 헛돈다.",
          has("딸기 사탕") ? { next: "거실", set: { door: 1 } } : {},
        ),
        walk("숲으로", "숲"),
      );
    case "거실":
      return scene(
        "living",
        r,
        "식탁 위에 아직 마르지 않은 잉크가 번진다.",
        "진열장의 무늬를 왼쪽부터 기억해.",
        see(
          "계약서",
          45,
          66,
          "먼저 먹은 사람은 반드시 새 과자를 남길 것. 마지막 줄이 찢겨 있다.",
          { give: "계약서" },
        ),
        see(
          "진열장",
          79,
          32,
          "왼쪽부터 밤에 차오르는 것, 봄에 돋는 것, 밤에 반짝이는 것.",
        ),
        see("커튼", 18, 36, "", { next: "별관 서재" }),
        walk("찻상", "찻잔"),
        ...(f.tea ? [walk("주방", "주방")] : []),
        walk("현관", "과자집"),
      );
    case "찻잔": {
      const names = ["달", "잎", "별"],
        seq = f.seq || 0;
      return scene(
        "tea",
        r,
        String(seq || "")
          .split("")
          .map((x) => names[+x - 1])
          .join("  ·  ") || "받침에는 세 개의 자리가 있다.",
        "유리 진열장에 적힌 세 수수께끼를 떠올려 봐.",
        ...names
          .map((n, i) => ({ label: n, set: { seq: seq * 10 + i + 1 } }))
          .filter((_, i) => !String(seq).includes(String(i + 1))),
        {
          label: "서랍 당기기",
          ...(seq === 123
            ? {
                give: "조리 기록",
                next: "주방",
                note: "서랍에서 조리 기록을 꺼내자 주방이 열렸다.",
                set: { tea: 1 },
              }
            : { note: "컵이 흔들릴 뿐이다.", set: { seq: 0 } }),
        },
        { label: "다시 놓기", set: { seq: 0 } },
        walk("거실", "거실"),
      );
    }
    case "별관 서재":
      return scene(
        "library",
        r,
        "황동 고리가 세 개 달린 작은 상자다.",
        "창틀 문양과 거울에 비친 두 글자를 순서대로 맞춰 봐.",
        see("창틀", 17, 37, "유리창에 새긴 장미."),
        see("거울", 79, 38, "거울 안 글자는 별, 달. 화살표는 왼쪽을 향한다."),
        ...[0, 1, 2].map((i) => ({
          label: i + 1 + " · " + ["장미", "달", "별"][f["l" + i] || 0],
          set: { ["l" + i]: ((f["l" + i] || 0) + 1) % 3 },
        })),
        {
          label: "잠금쇠 들기",
          ...(!f.l0 && f.l1 === 1 && f.l2 === 2
            ? {
                give: "그레텔의 편지",
                note: "계약서 뒷면에 우리 이야기를 적자. 길을 기억하는 돌이 있다면 작은 집을 만들어 줘.",
              }
            : { note: "황동 고리가 맞물리지 않는다." }),
        },
        walk("거실", "거실"),
      );
    case "주방": {
      const a = f.berry || 0,
        b = f.mint || 0;
      return scene(
        "kitchen",
        r,
        "딸기 " + a + "개  ·  민트 " + b + "개  /  " + (a * 3 + b * 2) + "g",
        "세 알로 8g을 만들자. 한 종류는 두 알까지만 담긴다.",
        see(
          "찬장",
          22,
          40,
          "달빛 시럽을 챙겼다. 병에는 약 40°, 중 60°, 강 80°라고 적혀 있다.",
          { give: "달빛 시럽" },
        ),
        see(
          "조리 기록",
          65,
          59,
          "사탕 세 알, 총 8g. 처음엔 중불, 다음엔 가장 뜨겁게, 끝에는 가장 약하게.",
        ),
        { label: "딸기 +3g", set: { berry: (a + 1) % 3 } },
        { label: "민트 +2g", set: { mint: (b + 1) % 3 } },
        {
          label: "솥에 붓기",
          ...(a === 2 && b === 1 && has("달빛 시럽")
            ? { next: "구리 솥" }
            : { note: "시럽 병과 저울의 눈금을 확인하자." }),
        },
        ...(f.cooked ? [walk("작업실", "작업실")] : []),
        walk("거실", "거실"),
      );
    }
    case "구리 솥": {
      const k = f.heat || 0;
      return scene(
        "pot",
        r,
        "기포가 올라온다. 불 조절 " + k + " / 3",
        "기록의 화력과 시럽 병 눈금을 비교해.",
        ...[40, 60, 80].map((t): Action => ({
          label: t + "°C",
          ...([60, 80, 40][k] === t
            ? k === 2
              ? {
                  give: "초승달 금형",
                  next: "작업실",
                  set: { cooked: 1, heat: 0 },
                  note: "솥 바닥에서 초승달 금형이 떠올랐다.",
                }
              : { set: { heat: k + 1 } }
            : { note: "시럽이 탁해졌다. 불을 다시 붙였다.", set: { heat: 0 } }),
        })),
        walk("주방", "주방"),
      );
    }
    case "작업실":
      return scene(
        "study",
        r,
        "차가운 선반 위로 달빛이 내려앉았다.",
        "거울을 맞추고 금형에 달 결정을 녹여 달빛 선반에 올려.",
        see(
          "작업 일지",
          23,
          66,
          "별빛 셋, 달빛 넷. 결정과 시럽을 녹여 금형에 붓는다. 그늘에서는 굳지 않는다.",
        ),
        walk("은거울", "은거울"),
        {
          label: "금형에 붓기",
          need: "달 결정",
          give: "사탕 틀",
          note: "달 결정이 시럽 속에 녹았다.",
        },
        {
          label: "그늘 선반",
          need: "사탕 틀",
          note: "끈적거리는 시럽이 손끝에 묻는다.",
        },
        {
          label: "달빛 선반",
          need: "사탕 틀",
          give: "사탕 열쇠",
          note: "차갑고 단단한 사탕 열쇠가 완성됐다.",
        },
        { label: "정원 문", need: "사탕 열쇠", next: "설탕 정원" },
        walk("주방", "주방"),
      );
    case "은거울": {
      const x = f.star || 0,
        y = f.moon || 0;
      return scene(
        "mirror",
        r,
        "별 " + x + "  ·  달 " + y + "    눈금은 4 다음 0으로 돌아간다.",
        "별을 돌리면 달은 두 칸, 달을 돌리면 별은 두 칸 움직여.",
        { label: "별 돌리기", set: { star: (x + 1) % 5, moon: (y + 2) % 5 } },
        { label: "달 돌리기", set: { star: (x + 2) % 5, moon: (y + 1) % 5 } },
        {
          label: "서랍 열기",
          ...(x === 3 && y === 4
            ? {
                give: "달 결정",
                next: "작업실",
                note: "손바닥에 차가운 달 결정이 떨어졌다.",
              }
            : { note: "거울 안쪽에 서리가 낀다." }),
        },
        walk("작업실", "작업실"),
      );
    }
    case "설탕 정원": {
      const bits = f.bits ?? 13;
      return scene(
        "garden",
        r,
        "새의 발에 묶인 실  " +
          [0, 1, 2, 3].map((i) => (bits & (1 << i) ? "●" : "○")).join("  "),
        "고리 하나를 당기면 대각선만 그대로야. 네 매듭을 모두 비워 봐.",
        ...["좌상", "우상", "좌하", "우하"].map((label, i) => ({
          label,
          set: { bits: bits ^ [7, 11, 13, 14][i] },
        })),
        {
          label: "모이통",
          ...(bits === 0
            ? {
                give: "황금 씨앗",
                note: "새가 두고 간 씨앗에 별이 새겨져 있다.",
              }
            : { note: "새가 실에 걸려 꼼짝도 못 한다." }),
        },
        walk("온실", "온실"),
        walk("작업실", "작업실"),
      );
    }
    case "온실":
      return scene(
        "plant",
        r,
        "햇빛이 화분 세 개를 비춘다.",
        "씨앗에 있는 무늬와 같은 화분을 골라.",
        ...["달", "별", "잎"].map((label) => ({
          label: label + " 화분",
          need: "황금 씨앗",
          ...(label === "별"
            ? { give: "황금 체리", note: "줄기가 자라며 체리가 열렸다." }
            : { note: "흙이 너무 마르다." }),
        })),
        { label: "제과실", next: "제과실", need: "황금 체리" },
        walk("정원", "설탕 정원"),
      );
    case "제과실": {
      const mask = f.dough || 0,
        sel = f.sel || 0;
      return scene(
        "oven",
        r,
        "반죽 위 잼이 하나씩 들어가도록 이웃한 두 칸을 한 쌍으로 잘라야 한다.",
        "1–3이 윗줄, 4–6이 아랫줄이야. 대각선은 안 돼.",
        ...[1, 2, 3, 4, 5, 6].map((n): Action => {
          let jam = (v: number) => [1, 3, 5].includes(v);
          let ok =
            (Math.abs(n - sel) === 3 ||
              (Math.abs(n - sel) === 1 && Math.min(n, sel) !== 3)) &&
            jam(n) !== jam(sel);
          return {
            label:
              n +
              (mask & (1 << n)
                ? " ✓"
                : n === sel
                  ? " ◉"
                  : jam(n)
                    ? " ◆"
                    : " ◇"),
            ...(mask & (1 << n)
              ? { note: "이미 자른 조각이다." }
              : !sel
                ? { set: { sel: n } }
                : ok
                  ? { set: { sel: 0, dough: mask | (1 << sel) | (1 << n) } }
                  : { note: "두 칸이 맞지 않는다.", set: { sel: 0 } }),
          };
        }),
        { label: "다시 펴기", set: { dough: 0, sel: 0 } },
        {
          label: "체리를 얹어 굽기",
          ...(mask === 126
            ? { next: "마지막 방", give: "체리 과자" }
            : { note: "반죽이 남아 있다." }),
        },
        walk("온실", "온실"),
      );
    }
    default:
      return scene(
        "final",
        "마지막 방",
        "약속을 지킬 것인가. 문은 이미 열려 있다.",
        "편지를 읽었다면 계약서 뒷면도 확인해 봐.",
        walk("그대로 떠난다", "bad"),
        walk("과자를 남긴다", "normal"),
        {
          label: "계약서 뒤집기",
          need: "계약서",
          set: { flip: 1 },
          note: "새 손님을 위해 남길 것. 아래에는 H와 G의 서명이 있다.",
        },
        ...(f.flip && has("그레텔의 편지")
          ? [
              walk("이야기를 적는다", "true"),
              { label: "작은 집을 짓는다", need: "흰 조약돌", next: "secret" },
            ]
          : []),
        walk("제과실", "제과실"),
      );
  }
};
export function Sugar(props: GameProps) {
  return <Player {...props} first="숲" story={sugarStory} />;
}
