import type { Progress } from "./GameTypes";
export const morningMessage =
  "오늘 저녁 여섯 시 반쯤 데리러 갈게.\n할머니 말씀 잘 듣고 있어~";
export const replies = ["당연하지", "내년에 보자", "ㅇㅇ ㅋㅋ"];
export const contacts = ["민준", "엄마", "지우", "할머니"];
export const diaryPhotos = [
  [3, require("./aug31/flowerNew.jpg")],
  [10, require("./aug31/stream.jpg")],
  [12, require("./aug31/maize.jpg")],
  [19, require("./aug31/sparksNew.jpg")],
  [24, require("./aug31/laundry.jpg")],
] as const;
export const times: Record<string, string> = {
  "작은 방": "09:12",
  거실: "09:12", 창가: "09:12", "거실 TV": "09:12", 보리차: "09:12", 선풍기: "09:12",
  주방: "09:12",
  달력: "09:12",
  문자함: "09:12",
  "방학 일기": "09:12",
  아침밥: "10:04",
  마당: "10:24",
  창고: "10:24",
  자전거: "10:36",
  우리슈퍼: "11:38",
  "간식 하나": "11:48",
  "슈퍼 앞": "11:48",
  점심: "12:52",
  "학교 가는 길": "13:12",
  학교: "13:32",
  냇가: "14:18",
  아지트: "14:37",
  "우리 사진": "15:32",
  정류장: "15:56",
  강둑: "16:22",
  갈림길: "16:30",
  "짐 챙기기": "17:42",
  "여행 가방": "18:04",
  "대문 앞": "18:24",
  "차 안": "18:36",
  "8월 31일": "18:36",
};
export function clock(p: Progress) {
  return p.flags.called && p.room === "대문 앞"
    ? "18:34"
    : (times[p.room] ?? "09:12");
}
export type Message = { who: string; time: string; body: string };
export function threads(p: Progress) {
  const now = clock(p),
    f = p.flags;
  const mother: Message[] = [
    { who: "엄마", time: "09:12", body: morningMessage },
  ];
  const friends: Message[] = [];
  if (now >= "11:48") {
    friends.push({ who: "민준", time: "11:48", body: "한 시 반까지 와 ㅋㅋ" });
    if (f.meet || now >= "13:12")
      friends.push({ who: "나", time: "11:48", body: "ㅇㅇ 이따 봐" });
  }
  if (now >= "13:32")
    friends.push(
      {
        who: "민준",
        time: "13:32",
        body: "우리 너무 더워서 개울로 먼저 왔어 ㅋㅋ",
      },
      {
        who: "지우",
        time: "13:32",
        body: "학교 뒤로 와. 저번에 그려 준 지도 있잖아.",
      },
    );
  if (now >= "15:56") {
    mother.push(
      { who: "엄마", time: "15:56", body: "거기 비 많이 온다는데 괜찮아?" },
      { who: "엄마", time: "15:56", body: "비 그치면 움직여. 서두르지 말고." },
    );
    if (f.shelter || now > "15:56")
      mother.push({ who: "나", time: "15:56", body: "응 정류장에 있어." });
  }
  if (now >= "18:36") {
    friends.push(
      { who: "지우", time: "18:36", body: "다음 방학에도 와." },
      { who: "민준", time: "18:36", body: "그때 또 개울 가자." },
    );
    if (replies[f.reply])
      friends.push({ who: "나", time: "18:36", body: replies[f.reply] });
  }
  return { 엄마: mother, "동네 친구들": friends };
}
export function todos(p: Progress): [string, boolean][] {
  const f = p.flags,
    t = clock(p);
  if (t < "10:24")
    return [
      ["엄마 문자 읽기", !!f.read],
      ["방학 일기 마무리하기", f.page === 4],
      ["아침 먹기", false],
    ];
  if (t < "12:52")
    return [
      ["자전거 열쇠 찾기", p.items.includes("K-27")],
      ["타이어에 바람 넣기", !!f.air],
      ["심부름하고 계산하기", t >= "11:48"],
    ];
  if (t < "17:42")
    return [
      ["할머니 심부름 다녀오기", true],
      ["친구들이랑 만나기", t >= "14:18"],
      ["비밀 상자 살펴보기", t >= "15:56"],
      ["집으로 돌아가기", false],
    ];
  return [
    ["짐 챙기기", f.pack === 3],
    ["할머니께 인사하기", t >= "18:36"],
    ["친구들에게 답장하기", !!replies[f.reply]],
  ];
}
