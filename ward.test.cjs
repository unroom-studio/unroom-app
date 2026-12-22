const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  startWard,
  chase,
  hide,
  emerge,
  retry,
  tick,
  limits,
  circuit,
} = require("./Ward.ts");
const room = () => ({ ...startWard(), room: "병동 복도" });
test("all chase deadlines survive serialized movement", () => {
  limits.forEach((ms, k) => {
    let p = chase(room(), k);
    p = tick(p, ms - 1);
    assert.notEqual(p.room, "실패");
    assert.equal(tick(JSON.parse(JSON.stringify(p)), 1).room, "실패");
  });
});
test("hiding early, both valid routes, spent hiding spots and retry", () => {
  for (const n of [0, 1]) {
    const x = hide(chase(room(), 0), n);
    assert.equal(emerge(x).room, "실패");
    const y = chase(emerge(tick(x, 8000)), 1);
    assert.equal(hide(y, n), y);
    const z = emerge(tick(hide(y, 1 - n), 8000));
    assert.equal(z.flags.second, 1);
    const reset = retry({ ...z, items: ["직원 출입카드", "붕대"] });
    assert.deepEqual(reset.items, ["붕대"]);
    assert.equal(reset.flags.used0 + reset.flags.used1, 0);
  }
});
test("darkness gives time for a spare", () => {
  const x = room();
  x.flags.charge = 0;
  const y = tick(x, 11999);
  assert.notEqual(y.room, "실패");
  assert.equal(tick(y, 2).room, "실패");
});
test("circuit has a solution", () =>
  assert.equal([1, 2, 6].reduce(circuit, 262), 511));
