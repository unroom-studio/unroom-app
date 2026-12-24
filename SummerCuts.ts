import type { Progress } from "./GameTypes";
import type { Action } from "./Story";
export type Still = [number, string, number];
export function cutsFor(p: Progress, a: Action): Still[] {
  if (p.room === "주방" && a.next === "아침밥")
    return [
      [require("./aug31/scene0-0.jpg"), "", 1150],
      [require("./aug31/scene0-1.jpg"), "", 1350],
      [require("./aug31/scene0-2.jpg"), "할머니, 잘 먹었습니다!", 1800],
    ];
  if (a.set?.air)
    return [
      [require("./aug31/scene2-0.jpg"), "", 550],
      [require("./aug31/scene2-1.jpg"), "", 550],
      [require("./aug31/scene1-0.jpg"), "", 400],
      [require("./aug31/scene1-1.jpg"), "", 500],
      [require("./aug31/scene1-2.jpg"), "이제 손으로 눌러도 단단하다.", 1450],
    ];
  if (a.next === "아지트")
    return [
      [require("./aug31/scene3-0.jpg"), "납작한 돌 하나를 골랐다.", 900],
      [require("./aug31/scene3-1.jpg"), "", 370],
      [require("./aug31/scene3-2.jpg"), "통, 통, 통. 세 번이나 튀었다!", 1700],
    ];
  if (p.room === "우리 사진" && a.next === "정류장")
    return [
      [
        require("./aug31/scene6-0.jpg"),
        "사진 옆에 쪽지를 살며시 내려놓았다.",
        1900,
      ],
      [require("./aug31/scene6-1.jpg"), "", 350],
      [require("./aug31/scene7-0.jpg"), "", 320],
      [
        require("./aug31/scene7-1.jpg"),
        "내년 여름에 우리 셋이 같이 열자.",
        1900,
      ],
    ];
  if (a.label === "하트 그리기")
    return [
      [require("./aug31/wetPane.jpg"), "", 450],
      [require("./aug31/half.jpg"), "", 550],
      [require("./aug31/heart.jpg"), "빗물이 하트를 따라 주르륵 흘렀다.", 1650],
    ];
  if (a.set?.pack === 3) return [[cases[3], "다 챙겼다. 어, 전화 온다!", 1700]];
  return [];
}
export const cases = [
  require("./aug31/scene4-0.jpg"),
  require("./aug31/scene4-1.jpg"),
  require("./aug31/scene4-2.jpg"),
  require("./aug31/scene4-3.jpg"),
];
