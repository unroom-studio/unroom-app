import { Summer } from "./Summer";
import { Night } from "./Night";
import { Sugar } from "./Sugar";
import type { Theme } from "./GameTypes";
export const catalog: Theme[] = [
  {
    id: "night",
    game: Night,
    name: "소등",
    genre: "공포",
    minutes: 40,
    level: "어려움",
    image: require("./night.jpg"),
    story: "불이 꺼진 병동. 마지막 불빛이 사라지기 전에 출구를 찾아야 한다.",
  },
  {
    id: "sugar",
    game: Sugar,
    name: "설탕으로 만든 집",
    genre: "판타지",
    minutes: 35,
    level: "보통",
    image: require("./sugar.jpg"),
    story:
      "숲속에서 길을 잃은 남매 앞에 과자집이 나타났다. 식탁에는 두 사람의 이름이 적힌 계약서가 놓여 있다.",
  },
  {
    id: "summer",
    game: Summer,
    name: "8월 31일",
    genre: "드라마",
    minutes: 30,
    level: "보통",
    image: require("./summer.jpg"),
    story:
      "내일이면 개학이다. 할머니 댁에서 보내는 마지막 하루, 친구와의 약속을 지킬 수 있을까?",
  },
];
