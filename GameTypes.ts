import type { ComponentType } from "react";
export type Progress = {
  room: string;
  items: string[];
  flags: Record<string, number>;
  elapsed: number;
  updated: number;
};
export type GameProps = {
  initial?: Progress;
  save: (p: Progress) => void;
  finish: (ending: string, elapsed: number) => void;
  leave: () => void;
  controls?: import("react").ReactNode;
  music?: boolean;
  vibration?: boolean;
  sound: boolean;
  motion: boolean;
};
export type Theme = {
  id: string;
  name: string;
  genre: string;
  minutes: number;
  level: string;
  image: number;
  story: string;
  game?: ComponentType<GameProps>;
};
export type RecordEntry = {
  id: string;
  ending: string;
  date: number;
  elapsed?: number;
};
export type Profile = {
  name: string;
  likes: string[];
  saves: Record<string, Progress>;
  history: RecordEntry[];
  reviews: Record<string, string>;
};
export const empty = (): Profile => ({
  name: "",
  likes: [],
  saves: {},
  history: [],
  reviews: {},
});
export const fresh = (room: string): Progress => ({
  room,
  items: [],
  flags: {},
  elapsed: 0,
  updated: Date.now(),
});
