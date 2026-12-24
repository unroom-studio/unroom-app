import { morningMessage } from "./August";
import React from "react";
import type { GameProps } from "./GameTypes";
import { Player } from "./Player";
import type { Action, Story, Scene } from "./Story";
const pictures = {
  diary10: require("./aug31/stream.jpg"),
  morning: require("./morning.jpg"),
  table: require("./table.jpg"),
  yard: require("./yard.jpg"),
  shed: require("./shed.jpg"),
  market: require("./market.jpg"),
  bench: require("./bench.jpg"),
  road: require("./road.jpg"),
  school: require("./school.jpg"),
  creek: require("./creek.jpg"),
  hideout: require("./hideout.jpg"),
  stop: require("./stop.jpg"),
  evening: require("./evening.jpg"),
  gate: require("./gate.jpg"),
  car: require("./car.jpg"),
};
const memories = ["봉숭아", "옥수수", "불꽃놀이", "이불집"];
const diary = [
  "왼손 새끼손가락만 아직 주황색이다.",
  "솥뚜껑이 들썩였다. 할머니랑 한 줄씩 떼어 먹었다.",
  "마지막 한 발이 터질 때 귀를 막는 걸 깜빡했다.",
  "비누 냄새 나는 지붕 아래서 잠이 들었다.",
];
const groceries = ["두부 한 모", "콩나물 한 봉지", "달걀 10개"];
const snacks = [
  [
    "유리병 탄산음료",
    "병 안에서 유리 구슬이 달그락거린다. 끝까지 꺼내진 못했다.",
  ],
  ["포도맛 아이스바", "입술이 보라색이다. 슈퍼 유리에 비친 내 얼굴이 웃긴다."],
  ["슬러시", "급하게 한 모금. 이마 한가운데가 찡하다."],
  ["바나나우유", "짧은 빨대를 돌려 가며 마지막 한 방울까지 마셨다."],
  ["과일 사탕", "제일 좋아하는 귤 맛은 할머니 드리려고 주머니에 넣었다."],
  ["아이스크림 콘", "콘 끝에 모인 초콜릿을 한 입에 톡."],
];
const go = (label: string, next: string): Action => ({ label, next });
const pt = (
  label: string,
  x: number,
  y: number,
  a: Partial<Action>,
): Action => ({ label, spot: [x, y], ...a });
export const summerStory: Story = (p) => {
  const f = p.flags,
    has = (i: string) => p.items.includes(i);
  const scene = (
    pic: keyof typeof pictures,
    text: string,
    hint: string,
    actions: Action[],
  ): Scene => ({
    art: pictures[pic],
    tone: "#2d463a",
    title: p.room,
    text,
    hint,
    actions,
  });
  const page = f.page || 0;
  switch (p.room) {
    case "작은 방":
      return scene(
        "morning",
        "8월 31일  오전 9:12\n머리맡의 휴대폰이 켜졌다.",
        "휴대폰 뒷면에 쓴 말. ‘내 생일!!’ 주방 달력에 동그라미가 있었다.",
        [
          pt(
            "휴대폰",
            66,
            86,
            f.read
              ? { next: "문자함" }
              : { code: "0721", digits: true, next: "문자함" },
          ),
          pt(
            "일기장",
            83,
            39,
            f.read
              ? { next: "방학 일기" }
              : { note: "엄마의 메시지부터 확인하자." },
          ),
          go("주방", "주방"),
        ],
      );
    case "문자함":
      return scene(
        "morning",
        "받은 문자  1건",
        "문자 제목을 눌러 내용을 읽자.",
        [
          {
            label: "엄마 · 09:12",
            set: { read: 1 },
            note: morningMessage,
          },
          go("닫기", "작은 방"),
        ],
      );
    case "주방":
      return scene(
        "table",
        "식탁 위에 아침상이 차려져 있다.",
        "지난달 달력까지 넘겨 보자.",
        [
          pt("벽 달력", 72, 20, { next: "달력" }),
          go("작은 방", "작은 방"),
          page === 4
            ? go("아침 먹기", "아침밥")
            : { label: "할머니", note: "할머니: 일기부터 마저 쓰고 와. 밥은 그때 먹자." },
        ],
      );
    case "달력":
      return scene(
        "table",
        f.july ? "7월 21일  ◎ 우리 손주 생일" : "8월 31일  ◎ 딸 오는 날",
        "생일은 월과 일 두 자리씩.",
        [
          {
            label: f.july ? "다음 달" : "지난달",
            set: { july: f.july ? 0 : 1 },
          },
          go("덮기", "주방"),
        ],
      );
    case "방학 일기":
      if(page===1 && !f.aug10)return scene("diary10","8월 10일\n아홉 시에 만나서 냇가로 갔다. 한 시에 김밥을 다 먹었다. 세 시엔 소나기가 와서 다리 밑에 숨었다. 다섯 시가 돼서야 집에 갔다.","사진은 벌써 붙여 뒀네.",[{label:"다음 장으로", set:{aug10:1}},go("덮기","작은 방")]);
      return scene(
        "morning",
        page === 4
          ? "마지막 사진까지 꾹 눌러 붙였다."
          : page + 1 + " / 4   " + diary[page],
        "글과 맞는 사진을 고르자.",
        [
          ...[2, 0, 3, 1]
            .filter((i) => i >= page)
            .map((i) => ({
              label: memories[i],
              ...(i === page
                ? { set: { page: page + 1 } }
                : { note: "사진 뒷면의 날짜가 다르다." }),
            })),
          go("덮기", "작은 방"),
        ],
      );
    case "아침밥":
      return scene(
        "table",
        "할머니: 두부 한 모, 콩나물 한 봉지, 달걀 열 개. 남는 돈으론 너 먹을 거 하나 사.",
        "자전거는 마당에 있다.",
        [{ label: "심부름 쪽지 챙기기", give: "심부름 쪽지", next: "마당" }],
      );
    case "마당":
      return scene(
        "yard",
        "자전거에 올라타자 뒷바퀴가 푹 가라앉는다.",
        "뒷바퀴에 적힌 번호와 창고 열쇠를 비교하자.",
        [
          pt("뒷바퀴", 40, 64, { next: "자전거" }),
          pt("창고", 16, 34, { next: "창고" }),
          pt("평상", 74, 68, { note: "고양이가 기지개를 켜고 도로 잠들었다." }),
          ...(f.air && f.free ? [go("슈퍼로", "우리슈퍼")] : []),
        ],
      );
    case "창고":
      return scene(
        "shed",
        has("K-27")?"내 열쇠가 걸려 있던 자리만 비었다.":"할아버지는 내 열쇠에만 풀빛 실을 묶어 두셨다.",
        "K-27 열쇠와 공기 펌프가 필요하다.",
        [
          ...["K-17", "K-27", "공기 펌프"]
            .filter((i) => !has(i))
            .map((i) =>
              pt(i, i==="K-27"?50:i==="K-17"?20:80, i==="공기 펌프"?68:32, {
                give: i,
                note: i + "을 챙겼다.",
              }),
            ),
          go("마당", "마당"),
        ],
      );
    case "자전거":
      return scene(
        "yard",
        (f.free ? "잠금이 풀렸다." : "잠금쇠 옆 각인 K-27") +
          "  " +
          (f.air ? "타이어가 단단하다." : "타이어가 납작하다."),
        "풀빛 실이 달린 열쇠와 펌프가 필요하다.",
        [
          ...p.items
            .filter((i) =>
              i.startsWith("K-") ? !f.free : i === "공기 펌프" && !f.air,
            )
            .map((label): Action => ({
              label,
              ...(label === "K-17"
                ? { note: "반 바퀴도 돌지 않는다." }
                : label === "K-27"
                  ? { set: { free: 1 } }
                  : { set: { air: 1 } }),
            })),
          go("마당", "마당"),
        ],
      );
    case "우리슈퍼": {
      const cart = groceries.filter((i) => f[i]);
      return scene(
        "market",
        "장바구니  " + cart.length + " / 3\n" + cart.join(" · "),
        "심부름 쪽지를 다시 펼쳐 보자.",
        [
          ...["우유", groceries[2], groceries[0], "대파", groceries[1]].map(
            (i, j) =>
              pt(
                i,
                [18, 74, 27, 80, 48][j],
                [27, 36, 56, 69, 82][j],
                groceries.includes(i)
                  ? {
                      set: { [i]: f[i] ? 0 : 1 },
                      note:
                        i +
                        (f[i]
                          ? " 꺼냈다."
                          : cart.length === 2
                            ? "까지 다 담았다."
                            : " 담았다."),
                    }
                  : { note: i + "는 집에 있다." },
              ),
          ),
          { label: "쪽지", note: groceries.join(" · ") },
          ...(cart.length === 3 ? [go("계산대 · 6,600원", "간식 하나")] : []),
        ],
      );
    }
    case "간식 하나":
      return scene(
        "market",
        "“하나만 골라 봐.”",
        "하나를 골라 밖으로 나가자.",
        snacks.map(([label], i) => ({
          label,
          set: { snack: i },
          next: "슈퍼 앞",
        })),
      );
    case "슈퍼 앞":
      return scene(
        "bench",
        "평상 끝에 앉아 " + snacks[f.snack][0] + " 포장을 뜯었다.",
        "평상을 눌러 잠깐 쉬자.",
        [pt("평상", 42, 72, { note: snacks[f.snack][1], next: "점심" })],
      );
    case "점심":
      return scene(
        "table",
        "콩나물국을 다 먹을 때쯤 문자가 왔다.",
        "친구의 문자를 읽자.",
        [
          {
            label: "문자 · 13:10",
            note: "학교 뒤 큰 나무에서 보자! 우체통에 넣어 둔 거 챙겨 와.",
            next: "학교 가는 길",
            take: "심부름 쪽지",
          },
        ],
      );
    case "학교 가는 길":
      return scene(
        "road",
        "논길 끝에 학교 지붕이 보인다.",
        "학교에 가기 전에 우체통을 보자.",
        [
          pt(
            "우체통",
            78,
            43,
            has("종이 지도")
              ? { note: "비었다." }
              : {
                  give: "종이 지도",
                  note: "학교 뒤 큰 나무에서 냇가까지 파란 선이 이어져 있다.",
                },
          ),
          go("운동장", "학교"),
        ],
      );
    case "학교":
      return scene(
        "school",
        "텅 빈 운동장. 그네가 혼자 흔들린다.",
        "지도를 들고 큰 나무 그늘로 가자.",
        [
          pt(
            "큰 나무",
            26,
            40,
            has("종이 지도")
              ? { note: "새 문자 한 통. “먼저 냇가에 와 있어!”", next: "냇가" }
              : { note: "우체통에 뭘 두고 왔더라." },
          ),
          go("논길", "학교 가는 길"),
        ],
      );
    case "냇가":
      return scene(
        "creek",
        "“물수제비 세 번 넘기면 우리 비밀 하나 알려 줄게.”",
        "납작한 돌을 수면과 거의 평행하게 던지자.",
        [
          pt("둥근 돌", 23, 74, { set: { stone: 1 } }),
          pt("납작한 돌", 70, 79, { set: { stone: 2 } }),
          ...(f.stone
            ? [
                { label: "높이", note: "퐁당.", set: { stone: 0 } },
                f.stone === 2
                  ? {
                      label: "낮게",
                      next: "아지트",
                      note: "톡, 톡, 톡. 친구들이 다리 아래로 손짓한다.",
                    }
                  : {
                      label: "낮게",
                      note: "한 번 튀더니 가라앉았다.",
                      set: { stone: 0 },
                    },
              ]
            : []),
        ],
      );
    case "아지트":
      return scene(
        "hideout",
        "평상 밑에 양철 상자가 있다. 뚜껑에 적힌 글씨.\n아침 · 점심 · 비 · 비 그친 뒤",
        "8월 10일 일기의 시각을 순서대로 읽자.",
        [
          pt("일기", 31, 66, {
            note: "8월 10일  아홉 시에 만나서 냇가로 갔다. 한 시에 김밥을 다 먹었다. 세 시엔 소나기가 와서 다리 밑에 숨었다. 다섯 시가 돼서야 집에 갔다.",
          }),
          pt("나무", 20, 26, { note: "큰 바늘 빼고 작은 바늘만." }),
          pt("양철 상자", 67, 81, { code: "9135", next: "우리 사진" }),
        ],
      );
    case "우리 사진":
      return scene(
        "hideout",
        "작년 여름의 우리가 웃고 있다. 올해 찍은 사진을 옆에 나란히 놓았다.",
        "한 장은 남기고 한 장은 가져가자.",
        [
          {
            label: "뒷면에 약속 쓰기",
            note: "내년 이맘때, 여기서 또 만나자.",
            next: "정류장",
            give: "사진봉투",
          },
        ],
      );
    case "정류장":
      return scene(
        "stop",
        "햇볕은 그대로인데 비가 쏟아진다.",
        "공사 안내에서 물이 차지 않은 길을 찾자.",
        [
          pt("공사 안내", 54, 45, {
            note: "하천변 통행 금지 · 학교 담장을 따라 윗길로 우회하세요.",
          }),
          go("강둑", "강둑"),
          go("학교 담장", "갈림길"),
        ],
      );
    case "강둑":
      return scene(
        "creek",
        "징검다리가 물에 잠겼다.",
        "정류장의 공사 안내를 읽자.",
        [go("돌아가기", "정류장")],
      );
    case "갈림길":
      return scene(
        "road",
        "건너편 기와집에 노을이 내려앉는다.",
        "높은 길을 따라가자.",
        [go("내리막", "강둑"), go("윗길", "짐 챙기기")],
      );
    case "짐 챙기기": {
      const list = ["일기장", "사진봉투", "옷", "모자", "충전기", "세면도구"];
      return scene(
        "evening",
        "가방 옆 준비물 목록\n" +
          list.map((i) => (has(i) ? "✓ " : "□ ") + i).join("  "),
        "방 안 다섯 곳에서 남은 물건을 찾자.",
        [
          ...list.flatMap((i, j) =>
            has(i)
              ? []
              : [
                  pt(
                    i,
                    [22, 0, 36, 70, 84, 50][j],
                    [58, 0, 82, 28, 58, 45][j],
                    { give: i },
                  ),
                ],
          ),
          ...(list.every(has) ? [go("가방 열기", "여행 가방")] : []),
        ],
      );
    }
    case "여행 가방": {
      const n = f.pack || 0;
      return scene(
        "evening",
        "가방에 넣은 짐  " + n + " / 3",
        "바닥에 단단한 것, 맨 위에 구겨지면 안 되는 것.",
        [
          ...["모자", "책과 사진", "옷과 파우치"]
            .filter((_, i) => [2, 0, 1][i] >= n)
            .map((label): Action =>
              label === ["책과 사진", "옷과 파우치", "모자"][n]
                ? {
                    label,
                    next: n === 2 ? "대문 앞" : undefined,
                    set: { pack: n + 1 },
                  }
                : { label, note: "이대로 넣으면 아래쪽이 눌릴 것 같다." },
            ),
        ],
      );
    }
    case "대문 앞":
      return scene(
        "gate",
        f.called?"할머니: 이거 엄마랑 먹어. 다음 방학에도 놀러 와.":"오후 6:24   엄마에게 전화가 왔다.",
        "전화를 받고 할머니께 인사하자.",
        [
          f.called
            ? go("할머니를 꼭 안는다", "차 안")
            : {
                label: "전화 받기",
                set: { called: 1 },
                note: "엄마: 거의 다 왔어. 할머니한테 말씀드리고 나와.",
              },
        ],
      );
    case "차 안":
      return scene(
        "car",
        "모퉁이를 돌 때까지 할머니가 손을 흔들었다. 차창에 비친 내 새끼손가락에 아직 주황색이 남아 있다.",
        "사진봉투를 열자.",
        [go("사진봉투", "8월 31일")],
      );
    default:
      return scene(
        "car",
        "방학 마지막 날의 일기\n내년엔 내가 먼저 와서 기다려야지.",
        "앨범을 덮자.",
        [{ label: "앨범 덮기", finish: "다음 여름에" }],
      );
  }
};
export function Summer(props: GameProps) {
  return <Player {...props} story={summerStory} first="작은 방" />;
}
