import type { Progress } from "./GameTypes";
export type Action = {
  label: string;
  next?: string;
  give?: string;
  take?: string;
  note?: string;
  set?: Record<string, number>;
  need?: string;
  spot?: [number, number];
  code?: string;
  finish?: string;
  digits?: boolean;
};
export type Scene = {
  art: number;
  title: string;
  text: string;
  hint: string;
  actions: Action[];
  tone?: string;
};
export type Story = (p: Progress) => Scene;
export function step(p: Progress, a: Action, code = "") {
  if (a.need && !p.items.includes(a.need))
    return { p, note: "필요한 물건이 없다." };
  if (a.code !== undefined && a.code !== code)
    return { p, note: "딸깍. 잠금쇠가 다시 걸렸다." };
  const items = p.items.filter((t) => t !== a.take);
  if (a.give && !items.includes(a.give)) items.push(a.give);
  return {
    p: {
      ...p,
      room: a.next || p.room,
      items,
      flags: { ...p.flags, ...a.set },
      updated: Date.now(),
    },
    note: a.note || "",
  };
}
