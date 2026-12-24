import type { Action } from "./Story";

export const design = { width: 402, height: 874, target: 48 } as const;

// 위아래 조작 영역 뒤까지 사진을 확장하되, 물건은 눌러야 하는 범위 안에 둔다.
export function sceneFrame(
  width: number, height: number, ratio: number, actions: Action[],
  above = 0, below = 0,
) {
  const margin = design.target / 2;
  const xs: number[] = [], ys: number[] = [];
  for (const a of actions) {
    if (!a.spot) continue;
    xs.push(a.spot[0] / 100);
    ys.push(a.spot[1] / 100);
  }
  const limit = (size: number, points: number[]) => {
    const span = Math.max(...points) - Math.min(...points);
    return span > 0 ? Math.max(1, size - 2 * margin) / span : Infinity;
  };
  const total = height + above + below;
  const w = Math.min(Math.max(width, total * ratio), limit(width, xs), limit(height, ys) * ratio);
  const h = w / ratio;
  function origin(size: number, length: number, points: number[], center: number) {
    return Math.max(margin - Math.min(...points) * length,
      Math.min(center - length / 2, size - margin - Math.max(...points) * length));
  }
  return { width: w, height: h, left: origin(width, w, xs, width / 2),
    top: origin(height, h, ys, total / 2 - above) };
}
