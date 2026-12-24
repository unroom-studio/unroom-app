import { morningMessage } from "./August";
import React from "react";
import type { GameProps } from "./GameTypes";
import { Player } from "./Player";
import type { Action, Story, Scene } from "./Story";
const pictures = {
  lunch: require("./aug31/lunch.jpg"),
  shop: require("./aug31/shop.jpg"),
  cat: require("./aug31/cat.jpg"),
  sniff: require("./aug31/sniff.jpg"),
  pet: require("./aug31/pet.jpg"),
  pawA: require("./aug31/pawA.jpg"),
  stretch: require("./aug31/stretch.jpg"),
  soda: require("./aug31/soda.jpg"),
  shopping: require("./aug31/shopping.jpg"),
  roadkid: require("./aug31/roadkid.jpg"),
  worn: require("./aug31/worn.jpg"),
  kid: require("./aug31/kid.jpg"),
  deskView: require("./aug31/deskView.jpg"),
  tallerFan: require("./aug31/tallerFan.jpg"),
  empty: require("./aug31/empty.jpg"),

  diary10: require("./aug31/stream.jpg"),
  morning: require("./aug31/dayroom.jpg"),
  living: require("./aug31/dayLiving.jpg"),
  kitchen: require("./aug31/daykitchen.jpg"),
  july: require("./aug31/july.jpg"),
  august: require("./aug31/augustCal.jpg"),
  tea: require("./tea.jpg"),
  table: require("./table.jpg"),
  yard: require("./aug31/dayYard.jpg"),
  shed: require("./aug31/dayShed.jpg"),
  market: require("./aug31/market.jpg"),
  bench: require("./bench.jpg"),
  road: require("./road.jpg"),
  school: require("./aug31/playground.jpg"),
  creek: require("./creek.jpg"),
  hideout: require("./hideout.jpg"),
  stop: require("./stop.jpg"),
  evening: require("./evening.jpg"),
  gate: require("./aug31/roadHome.jpg"),
  car: require("./aug31/end.jpg"),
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
  ["칠성사이다", "한 모금에 코끝이 톡! 나도 모르게 딸꾹질이 났다."],
  ["포도바", "한 입 베어 무니 이가 시리다. 녹기 전에 한 입 더!"],
  ["블루슬러시", "쪼오옥. 아, 머리야! 혀가 파래졌나 슬쩍 내밀어 봤다."],
  ["바나나우유", "쪼로록, 쪼록. 병 바닥에 남은 한 모금까지 쪽!"],
  ["후르츠캔디", "빨간 건 내 거! 나머지는 친구들이랑 나눠 먹어야지."],
  [
    "월드콘",
    "한 입 와삭. 고소한 땅콩이 씹힌다. 콘 끝에 든 초콜릿은 맨 마지막에!",
  ],
];
const treats = [
  [require("./aug31/snack0-0.jpg"), require("./aug31/snack0-1.jpg")],
  [require("./aug31/snack1-0.jpg"), require("./aug31/snack1-1.jpg")],
  [require("./aug31/snack2-0.jpg"), require("./aug31/snack2-1.jpg")],
  [require("./aug31/snack3-0.jpg"), require("./aug31/snack3-1.jpg")],
  [require("./aug31/snack4-0.jpg"), require("./aug31/snack4-1.jpg")],
  [require("./aug31/snack5-0.jpg"), require("./aug31/snack5-1.jpg")],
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
        f.read ? "책상 위에 일기장이 펼쳐져 있다." :
          f.birthday ? "생일을 찾았다. 휴대폰을 다시 열어 보자." :
          f.birthHint ? "오른쪽 화살표를 눌러 거실로 가 보자." :
          "머리맡의 휴대폰이 켜졌다.\n휴대폰 위 동그라미를 눌러 보자.",
        "비밀번호는 내 생일이었지. 집 안을 둘러보자.",
        [
          pt(
            "휴대폰",
            64.6,
            89,
            f.read
              ? { next: "문자함" }
              : { code: "0721", digits: true, next: "문자함" },
          ),
          pt(
            "일기장",
            78,
            37,
            f.read
              ? { next: "방학 일기" }
              : { note: "엄마의 메시지부터 확인하자." },
          ),
          pt("창문",34,22.5,{next:"창가"}),
          go("거실","거실"),
        ],
      );
    case "창가":
      return scene("morning","창문 틈으로 더운 바람이 들어온다.","",[
        go("방으로","작은 방"),go("선풍기","선풍기")]);
    case "거실":
      return scene("living", f.birthHint && !f.birthday
        ? "생일을 적어 둔 달력이 어디 있더라?\n주방 쪽을 살펴보자."
        : "주방에서 그릇을 내려놓는 소리가 들린다.",
        "양옆 화살표를 누르면 다른 방으로 갈 수 있어.",[
        go("작은 방","작은 방"),go("주방","주방"),
        pt("TV 보기",46,35,{next:"거실 TV"})]);
    case "거실 TV":
      return scene("living","아침 방송이 흘러나온다.","",[pt("TV 끄기",46,35,{next:"거실"})]);
    case "보리차":
      return scene("tea","시원한 보리차 한 잔을 마셨다.","",[go("내려놓기","주방")]);
    case "선풍기":
      return scene("tallerFan", "이불 끝이 바람에 살짝 들썩인다.", "", [
        go("작은 방", "작은 방"),
      ]);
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
        "kitchen",
        f.birthday && !f.read ? "거실을 지나 작은 방으로 돌아가자." :
          f.birthHint && !f.birthday ? "벽에 달력이 걸려 있다. 지난달도 넘겨 보자." :
          page === 4 ? "식탁 위에 아침상이 차려져 있다." : "할머니: 일기부터 마저 쓰고 와.\n밥은 그때 먹자.",
        "지난달 달력까지 넘겨 보자.",
        [
          pt("벽 달력", 71, 19, { next: "달력" }),
          pt("보리차", 83, 57, {next:"보리차"}),
          go("거실","거실"),
          page === 4
            ? go("아침 먹기", "아침밥")
            : {
                label: "할머니",
                note: "할머니: 일기부터 마저 쓰고 와. 밥은 그때 먹자.",
              },
        ],
      );
    case "달력":
      return scene(
        f.july ? "july" : "august",
        f.july ? "7월 21일  ◎ 우리 손주 생일" : "8월 31일  ◎ 딸 오는 날",
        "생일은 월과 일 두 자리씩.",
        [
          {
            label: f.july ? "다음 달" : "지난달",
            set: { july: f.july ? 0 : 1, birthday: 1 },
          },
          go("덮기", "주방"),
        ],
      );
    case "방학 일기":
      if (page === 1 && !f.aug10)
        return scene(
          "diary10",
          "8월 10일\n아홉 시에 만나서 냇가로 갔다. 한 시에 김밥을 다 먹었다. 세 시엔 소나기가 와서 다리 밑에 숨었다. 다섯 시가 돼서야 집에 갔다.",
          "사진은 벌써 붙여 뒀네.",
          [{ label: "다음 장으로", set: { aug10: 1 } }, go("덮기", "작은 방")],
        );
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
          pt("뒷바퀴", 87, 51, { next: "자전거" }),
          pt("창고", 15, 44, { next: "창고" }),
          pt("심부름 쪽지", 50, 84, { note: "두부 한 모, 콩나물 한 봉지, 달걀 열 개." }),
          ...(f.air && f.free ? [go("슈퍼로", "우리슈퍼")] : []),
        ],
      );
    case "창고":
      return scene(
        has("K-27") ? "empty" : "shed",
        has("K-27")
          ? "내 열쇠가 걸려 있던 자리만 비었다."
          : "할아버지는 내 열쇠에만 풀빛 실을 묶어 두셨다.",
        "K-27 열쇠와 공기 펌프가 필요하다.",
        [
          ...["K-17", "K-27", "공기 펌프"]
            .filter((i) => !has(i))
            .map((i) =>
              pt(
                i,
                i === "K-27" ? 50 : i === "K-17" ? 20 : 80,
                i === "공기 펌프" ? 68 : 32,
                {
                  give: i,
                  note: i + "을 챙겼다.",
                },
              ),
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
            .map(
              (label): Action => ({
                label,
                ...(label === "K-17"
                  ? { note: "반 바퀴도 돌지 않는다." }
                  : label === "K-27"
                    ? { set: { free: 1 } }
                    : { set: { air: 1 } }),
              }),
            ),
          go("마당", "마당"),
        ],
      );
    case "우리슈퍼": {
      if (!f.inside)
        return scene(
          "shop",
          "가게 앞 평상에서 고양이가 자고 있다.",
          "열린 문 안으로 들어가자.",
          [
            pt("가게 안", 45, 54, { set: { inside: 1 } }),
            pt("고양이", 85, 65, { next: "평상의 고양이" }),
          ],
        );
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
                [76, 26, 23, 20, 74][j],
                [18, 76, 18, 46, 46][j],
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
          ...(cart.length === 3 ? [go("계산대 · 6,600원", "장바구니")] : []),
        ],
      );
    }
    case "장바구니":
      return scene(
        "shopping",
        "두부 한 모, 콩나물 한 봉지, 달걀 열 알.",
        "빠진 게 없는지 보자.",
        [go("계산하기", "간식 하나"), go("다시 보기", "우리슈퍼")],
      );
    case "간식 하나":
      return scene(
        "soda",
        "잔돈으로 먹고 싶은 거 하나 골라.",
        "간식을 골라 보자.",
        snacks.map(([label], i) =>
          pt(label, i % 2 ? 73 : 25, [19, 43, 72][Math.floor(i / 2)], {
            set: { snack: i },
            next: "간식 고르기",
          }),
        ),
      );
    case "간식 고르기":
      return {
        ...scene(
          "shop",
          snacks[f.snack][0] + " 하나 주세요!",
          "평상에서 먹자.",
          [go("평상으로", "슈퍼 앞"), go("다시 고르기", "간식 하나")],
        ),
        art: treats[f.snack][0],
      };
    case "슈퍼 앞":
      return {
        ...scene("bench", snacks[f.snack][1], "집에 갈 시간이다.", [
          go("고양이", "평상의 고양이"),
          go("집으로", "점심"),
        ]),
        art: treats[f.snack][1],
      };
    case "평상의 고양이": {
      const back = {
        label: "돌아가기",
        next: f.snack === undefined ? "우리슈퍼" : "슈퍼 앞",
        set: { cat: 0 },
      };
      if (f.cat === 1)
        return scene(
          "sniff",
          "가만히 있으니 손끝에 코를 댔다.",
          "얼굴이나 앞발을 눌러 보자.",
          [
            pt("얼굴", 46, 46, { set: { cat: 2 } }),
            pt("앞발", 25, 70, { set: { cat: 3 } }),
            back,
          ],
        );
      if (f.cat === 2)
        return scene(
          "pet",
          "손바닥에 뺨을 꾹 밀어 온다.",
          "한 번 더 쓰다듬자.",
          [pt("쓰다듬기", 48, 44, { set: { cat: 4 } }), back],
        );
      if (f.cat === 3)
        return scene(
          "pawA",
          "손바닥 위에 하얀 앞발이 톡. 우리, 악수한 거야?",
          "",
          [back],
        );
      if (f.cat === 4)
        return scene("stretch", "눈을 꼭 감고 앞발을 쭈우욱 뻗는다.", "", [
          back,
        ]);
      return scene(
        "cat",
        "평상 그늘에 먼저 자리를 잡은 녀석.",
        "다가가 보자.",
        [pt("고양이", 45, 53, { set: { cat: 1 } }), back],
      );
    }
    case "점심":
      return scene(
        "lunch",
        "콩나물국을 다 먹을 때쯤 문자가 왔다.",
        "친구의 문자를 읽자.",
        [
          {
            label: "문자 · 11:48",
            note: "민준: 한 시 반까지 와 ㅋㅋ",
            next: "학교 가는 길",
            set: { meet: 1 },
            take: "심부름 쪽지",
          },
        ],
      );
    case "학교 가는 길":
      return scene(
        "roadkid",
        "논길 끝에 학교가 보인다. 오늘은 운동장이 유난히 조용하다.",
        "학교로 가자.",
        [go("운동장", "학교")],
      );
    case "학교":
      return scene(
        "school",
        f.school ? "학교 뒤로 난 길이 보인다." : "친구들 문자를 먼저 확인하자.",
        "친구가 그려 준 지도를 보자.",
        [
          f.school
            ? pt("접어 둔 지도", 49, 69, {
                next: "종이 지도",
                give: "종이 지도",
              })
            : {
                label: "문자 확인",
                set: { school: 1 },
                note: "민준: 우리 너무 더워서 개울로 먼저 왔어 ㅋㅋ\n지우: 학교 뒤로 와. 저번에 그려 준 지도 있잖아.",
              },
          go("철봉", "철봉"),
        ],
      );
    case "철봉":
      return scene("kid", "손바닥이 뜨끈하다. 몇 초나 버틸 수 있을까?", "", [
        go("내려오기", "학교"),
      ]);
    case "종이 지도":
      return scene(
        "worn",
        "여러 번 접어서 모서리가 닳았다.",
        "빨간 점선을 따라가자.",
        [go("학교 뒤로", "골목"), go("접기", "학교")],
      );
    case "골목":
      return scene(
        "road",
        [
          "세 갈래 길이 나왔다.",
          "우체통을 지나니 두 길이 보인다.",
          "나무 그늘 아래로 물소리가 들린다.",
        ][f.lane || 0],
        "친구들 지도를 다시 보자.",
        [
          ...["빨간 우체통", "느티나무", "작은 다리"].map((label, i) => ({
            label,
            ...(i === (f.lane || 0)
              ? i === 2
                ? { next: "냇가" }
                : { set: { lane: i + 1 } }
              : { note: "이쪽은 막다른 길이다." }),
          })),
          go("지도 보기", "종이 지도"),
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
        "처음 같이 놀았던 다리다. 그날도 수박을 먹었지.",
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
          { label: "하트 그리기", set: { heart: 1 } },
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
      const list = ["일기장", "사진봉투", "옷", "모자", "충전기", "충전기 줄"];
      return scene(
        "deskView",
        "가방 옆 준비물 목록\n" +
          list
            .map(
              (i) =>
                (has(i) || (i === "충전기 줄" && has("세면도구"))
                  ? "✓ "
                  : "□ ") + i,
            )
            .join("  "),
        "방 안 다섯 곳에서 남은 물건을 찾자.",
        [
          ...list.flatMap((i, j): Action[] =>
            has(i) || (i === "충전기 줄" && has("세면도구"))
              ? []
              : i === "모자"
                ? [go("모자 찾으러 마당으로", "저녁 마당")]
                : i.startsWith("충전기")
                  ? [{ label: i, give: i }]
                  : [
                      pt(
                        i,
                        [33, 0, 90, 70, 84, 50][j],
                        [60, 0, 28, 28, 58, 45][j],
                        { give: i },
                      ),
                    ],
          ),
          ...(list.every(
            (i) => has(i) || (i === "충전기 줄" && has("세면도구")),
          )
            ? [go("가방 열기", "여행 가방")]
            : []),
        ],
      );
    }
    case "저녁 마당":
      return scene(
        "yard",
        has("모자") ? "다 챙겼다. 방으로 가자." : "평상에 모자가 있다.",
        "",
        [
          ...(has("모자") ? [] : [{ label: "모자 챙기기", give: "모자" }]),
          go("방으로", "짐 챙기기"),
        ],
      );
    case "여행 가방": {
      const n = f.pack || 0;
      return scene(
        "evening",
        "가방에 넣은 짐  " + n + " / 3",
        "일기장과 사진부터 넣고 충전기 줄을 감자.",
        [
          ...["옷과 모자", "책과 사진", "충전기와 줄"]
            .filter((_, i) => [2, 0, 1][i] >= n)
            .map(
              (label): Action =>
                label === ["책과 사진", "충전기와 줄", "옷과 모자"][n]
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
        f.called
          ? "할머니: 이거 엄마랑 먹어. 다음 방학에도 놀러 와."
          : "오후 6:24   엄마에게 전화가 왔다.",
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
