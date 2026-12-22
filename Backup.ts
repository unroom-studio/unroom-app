import type { Profile } from "./GameTypes";
export type Snapshot = {
  revision: string | null;
  profile: Profile | null;
  savedAt?: string;
};
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const isMap = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === "object" && !Array.isArray(x);
const text = (x: unknown, n: number) => typeof x === "string" && x.length <= n;
const game = (x: unknown) => x === "night" || x === "sugar" || x === "summer";
const inRange = (x: unknown, max: number) =>
  typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= max;
export function validProfile(p: unknown): p is Profile {
  if (
    !isMap(p) ||
    Object.keys(p).length !== 5 ||
    !text(p.name, 18) ||
    !Array.isArray(p.likes) ||
    !p.likes.every(game) ||
    !isMap(p.reviews) ||
    !isMap(p.saves) ||
    !Array.isArray(p.history)
  )
    return false;
  if (
    !Object.entries(p.reviews).every(([k, v]) => game(k) && text(v, 500)) ||
    !p.history.every(
      (h) =>
        isMap(h) &&
        game(h.id) &&
        text(h.ending, 120) &&
        inRange(h.date, 999999999999999) &&
        (h.elapsed === undefined ||
          (Number.isSafeInteger(h.elapsed) &&
            typeof h.elapsed === "number" &&
            h.elapsed >= 0 &&
            h.elapsed < 1e12)),
    )
  )
    return false;
  return Object.entries(p.saves).every(([k, v]) => {
    if (
      !game(k) ||
      !isMap(v) ||
      !text(v.room, 100) ||
      !inRange(v.updated, 999999999999999) ||
      !v.room ||
      typeof v.elapsed !== "number" ||
      !Number.isFinite(v.elapsed) ||
      v.elapsed < 0 ||
      v.elapsed >= 1e12 ||
      !Array.isArray(v.items) ||
      !v.items.every((i) => text(i, 100)) ||
      !isMap(v.flags) ||
      !Object.values(v.flags).every(Number.isFinite)
    )
      return false;
    const f = v.flags;
    if (k === "night")
      return (
        inRange(f.stage, 6) &&
        typeof f.charge === "number" &&
        typeof f.noise === "number" &&
        inRange(f.chase ?? 0, 6) &&
        inRange(f.hide ?? 0, 5) &&
        inRange(f.ghost ?? 0, 6) &&
        f.charge >= 0 &&
        f.charge <= 100 &&
        f.noise >= 0 &&
        !(f.chase && f.hide) &&
        (!f.chase || (typeof f.left === "number" && f.left >= 0)) &&
        (!f.hide || (typeof f.quiet === "number" && f.quiet >= 0))
      );
    if (k === "summer")
      return (
        inRange(f.page ?? 0, 4) &&
        inRange(f.pack ?? 0, 3) &&
        (v.room !== "슈퍼 앞" || inRange(f.snack, 5))
      );
    return true;
  });
}
export class BackupError extends Error {
  constructor(public status: number) {
    super("Backup error");
  }
}
export async function exchange(
  origin: string,
  uid: string,
  session: { user: { id: string }; access_token: string } | null,
  method: "GET" | "PUT" | "DELETE",
  revision: string | null,
  profile?: Profile,
  request = fetch,
): Promise<Snapshot> {
  if (
    !/^https:\/\/[a-z\d.-]+$/i.test(origin) ||
    !uuid.test(uid) ||
    session?.user.id !== uid ||
    !session.access_token
  )
    throw new BackupError(401);
  if (
    (revision !== null && !uuid.test(revision)) ||
    (method === "DELETE" && !revision) ||
    (method === "PUT" && !validProfile(profile))
  )
    throw new BackupError(422);
  const headers: Record<string, string> = {
    Authorization: "Bearer " + session.access_token,
    "X-Player-ID": uid,
    "Content-Type": "application/json",
  };
  if (method !== "GET") {
    if (revision) headers["If-Match"] = '"' + revision + '"';
    else headers["If-None-Match"] = "*";
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const r = await request(origin + "/v1/profile", {
      method,
      headers,
      redirect: "error",
      signal: controller.signal,
      body: method === "PUT" ? JSON.stringify(profile) : undefined,
    });
    if (!r.ok) throw new BackupError(r.status);
    const value = await r.json();
    if (value?.revision === null && value.profile === null && method !== "PUT")
      return { revision: null, profile: null };
    if (
      method === "DELETE" ||
      !uuid.test(value?.revision) ||
      !validProfile(value.profile) ||
      !Number.isFinite(Date.parse(value.savedAt))
    )
      throw new BackupError(422);
    return value;
  } finally {
    clearTimeout(timer);
  }
}
