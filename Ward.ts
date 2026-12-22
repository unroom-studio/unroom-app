import type { Progress } from "./GameTypes";
export const rooms = [
  "307호 입원 병실",
  "병동 복도",
  "간호사실",
  "진료실",
  "지하 계단",
  "발전기실",
  "중앙 로비",
];
export const limits = [8300, 6500, 7900, 7400, 6800, 5900];
export const safeRoom = [
  "병동 복도",
  "병동 복도",
  "간호사실",
  "발전기실",
  "중앙 로비",
  "병원 밖",
];
export const hiding = [
  "철제 캐비닛",
  "물품 창고",
  "데스크 아래",
  "청소 도구함",
  "정비용 캐비닛",
];
export const wait = [7400, 5500, 4360, 4300, 6740];
export function startWard(): Progress {
  return {
    room: "암실",
    items: [],
    elapsed: 0,
    updated: Date.now(),
    flags: { charge: 18, spare: 0, noise: 0, stage: 0 },
  };
}
export function tick(p: Progress, dt: number): Progress {
  const f = { ...p.flags };
  let room = p.room;
  if (["암실", "병원 밖", "실패"].includes(room)) return p;
  if (f.chase) {
    f.left = Math.max(0, f.left - dt);
    if (f.left === 0) room = "실패";
  } else if (f.hide) {
    f.quiet = Math.max(0, f.quiet - dt);
  } else {
    f.charge = Math.max(0, f.charge - dt / 5200);
    f.noise = Math.max(0, f.noise + (f.charge === 0 ? dt / 120 : -dt / 900));
    if (f.noise >= 100) {
      room = "실패";
      f.ghost = 6;
    }
  }
  return { ...p, room, flags: f, elapsed: p.elapsed + dt / 1000 };
}
export function chase(p: Progress, k: number): Progress {
  return {
    ...p,
    flags: {
      ...p.flags,
      chase: k + 1,
      left: limits[k],
      noise: 0,
      ghost: [0, 0, 2, 3, 4, 5][k],
    },
  };
}
export function hide(p: Progress, slot: number): Progress {
  const f = p.flags;
  if (
    !f.chase ||
    f.chase === 6 ||
    f["used" + slot] ||
    !(f.chase <= 2 ? slot <= 1 : slot === f.chase - 1)
  )
    return p;
  return {
    ...p,
    room: hiding[slot],
    flags: {
      ...f,
      hide: f.chase,
      chase: 0,
      quiet: wait[slot],
      ghost: slot === 0 ? 1 : f.ghost,
      ["used" + slot]: 1,
    },
  };
}
export function emerge(p: Progress): Progress {
  const f = p.flags;
  if (!f.hide) return p;
  if (f.quiet > 0) return { ...p, room: "실패" };
  const room = safeRoom[f.hide - 1];
  const stage =
    f.hide === 1
      ? 1
      : f.hide === 2
        ? 1
        : f.hide === 3
          ? 2
          : f.hide === 4
            ? 5
            : 6;
  return {
    ...p,
    room,
    flags: {
      ...f,
      stage,
      hide: 0,
      noise: 0,
      first: 1,
      second: f.hide === 2 ? 1 : f.second || 0,
      calls: 0,
    },
  };
}
export function retry(p: Progress): Progress {
  const f = { ...p.flags, chase: 0, hide: 0, noise: 0, charge: 50, calls: 0 };
  const stage = p.flags.stage;
  if (stage === 1)
    return {
      ...p,
      room: rooms[1],
      items: p.items.filter((x) => x !== "직원 출입카드"),
      flags: { ...f, used0: 0, used1: 0, first: 0, second: 0 },
    };
  return {
    ...p,
    room: rooms[stage],
    flags: {
      ...f,
      ["used" + stage]: 0,
      ...(stage === 5 ? { used4: 0 } : stage === 4 ? { used3: 0 } : {}),
    },
  };
}
export function circuit(bits: number, tile: number) {
  const masks = [11, 23, 38, 89, 186, 308, 200, 464, 416];
  return bits ^ masks[tile];
}
