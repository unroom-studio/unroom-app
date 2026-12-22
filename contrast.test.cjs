const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
// Opaque foreground and background pairs only. Image overlays need visual review.
const pairs = {
  App: [
    ["181a19", "faf9f7"],
    ["f8f8f6", "191b1a"],
    ["636864", "faf9f7"],
    ["b7bbb9", "191b1a"],
    ["636864", "efeeeb"],
    ["b7bbb9", "252826"],
  ],
  Account: [
    ["565c58", "efeeeb"],
    ["a7aaa8", "292c2b"],
  ],
  Night: [
    ["e1e8e9", "192124"],
    ["e1e8e9", "394c52"],
    ["ffbaa9", "37494a"],
    ["afe5d7", "37494a"],
    ["191918", "c9c5b3"],
    ["ff9d8f", "344040", 3],
  ],
  Player: [["49271f", "fff4e7"]],
};
function l(hex) {
  const rgb = hex
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
for (const [file, list] of Object.entries(pairs))
  test(file + " · 주요 고정 배경 명도 대비", () => {
    const code = fs.readFileSync(__dirname + "/" + file + ".tsx", "utf8");
    for (const [fg, bg, goal = 4.5] of list) {
      for (const color of [fg, bg])
        assert.ok(
          code.includes("#" + color),
          file + " palette changed — check " + color,
        );
      const [a, b] = [l(fg), l(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      assert.ok(ratio >= goal, fg + "/" + bg + " contrast " + ratio);
    }
  });
