// Run game logic on Node without mounting the native UI.
const ts = require("typescript");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const test = require("node:test");
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (mod, file) => {
    const src = fs.readFileSync(file, "utf8");
    const js = ts.transpileModule(src, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText;
    mod._compile(js, file);
  };
require.extensions[".jpg"] = (m, file) => {
  assert.ok(fs.statSync(file).size > 1024, file);
  m.exports = 1;
};
require.cache[require.resolve("./Player.tsx")] = {
  exports: { Player: () => null },
};
const { fresh } = require("./GameTypes.ts"),
  { step } = require("./Story.ts");
function play(story, room) {
  let p = fresh(room);
  return {
    get state() {
      return p;
    },
    scene: () => story(p),
    tap(...labels) {
      for (const label of labels) {
        const [name, code] = label.split(":");
        const a = story(p).actions.find(
          (t) => t.label === name || t.label.startsWith(name),
        );
        assert.ok(a, p.room + " / " + label);
        p = JSON.parse(JSON.stringify(step(p, a, code).p));
      }
    },
  };
}
const { sugarStory } = require("./Sugar.tsx");
for (const [last, title] of [
  ["그대로 떠난다", "굳어 버린 약속"],
  ["과자를 남긴다", "집으로 돌아가는 길"],
  ["이야기를 적는다", "이야기가 된 손님"],
  ["작은 집을 짓는다", "작은 과자집"],
]) {
  test(title, () => {
    const x = play(sugarStory, "숲");
    x.tap("흰 조약돌", "숲길", "문");
    assert.equal(x.state.room, "과자집");
    x.tap(
      "딸기",
      "문",
      "계약서",
      "커튼",
      "2 ·",
      "3 ·",
      "3 ·",
      "잠금쇠",
      "거실",
      "찻상",
      "별",
      "서랍",
      "달",
      "잎",
      "별",
      "서랍",
      "찬장",
      "딸기",
      "딸기",
      "민트",
      "솥",
      "60",
      "80",
      "40",
      "은거울",
      "달 돌",
      "달 돌",
      "달 돌",
      "달 돌",
      "서랍",
      "금형",
      "달빛 선반",
      "정원 문",
      "좌하",
      "모이통",
      "온실",
      "별 화분",
      "제과실",
      "1",
      "4",
      "2",
      "5",
      "3",
      "6",
      "체리",
      "계약서 뒤집기",
      last,
    );
    assert.equal(x.scene().actions[0].finish, title);
  });
}
const { summerStory } = require("./Summer.tsx");
const snackNames = ["칠성", "포도바", "블루", "바나나", "후르츠", "월드콘"];
for (const [i, order] of ["012", "021", "102", "120", "201", "210"].entries()) {
  test("8월 31일 · " + order + " · " + snackNames[i], () => {
    const x = play(summerStory, "작은 방");
    x.tap("일기장", "휴대폰:0831");
    assert.equal(x.state.room, "작은 방");
    x.tap(
      "거실",
      "주방",
      "벽 달력",
      "지난달",
      "덮기",
      "거실",
      "작은 방",
      "휴대폰:0721",
      "닫기",
      "일기장",
    );
    assert.equal(x.state.room, "작은 방");
    x.tap(
      "휴대폰:0721",
      "엄마",
      "닫기",
      "일기장",
      "불꽃",
      "봉숭아",
      "다음 장으로",
      "옥수수",
      "불꽃",
      "이불",
      "덮기",
      "거실",
      "주방",
      "아침",
      "심부름",
      "창고",
      "K-17",
      "K-27",
      "공기",
      "마당",
      "뒷바퀴",
      "K-17",
      "공기",
      "K-27",
      "마당",
      "슈퍼",
      "가게 안",
      "대파",
      "두부",
      "두부",
    );
    assert.ok(!x.scene().actions.some((a) => a.label.startsWith("계산대")));
    x.tap(
      ...order.split("").map((k) => ["두부", "콩나물", "달걀"][k]),
      "계산대",
      "계산하기",
      snackNames[i],
    );
    assert.equal(x.state.flags.snack, i);
    x.tap(
      "평상",
      "집으로",
      "문자",
      "운동장",
      "문자 확인",
      "접어 둔 지도",
      "학교 뒤로",
      "빨간 우체통",
      "느티나무",
      "작은 다리",
      "둥근 돌",
      "낮게",
      "납작한 돌",
      "낮게",
      "양철 상자:1111",
    );
    assert.equal(x.state.room, "아지트");
    x.tap(
      "일기",
      "양철 상자:9135",
      "뒷면",
      "강둑",
      "돌아가기",
      "학교",
      "윗길",
      "모자",
      "모자 챙기기",
      "방으로",
      "충전기",
      "일기장",
      "옷",
      "충전기 줄",
      "가방",
      "옷과",
      "책과",
      "충전기",
      "옷과",
      "전화",
      "할머니",
      "사진봉투",
    );
    assert.equal(x.scene().actions[0].finish, "다음 여름에");
  });
}

test("native layouts never render bare strings outside Text", () => {
  for (const file of fs.readdirSync(".").filter((x) => x.endsWith(".tsx"))) {
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    function visit(node) {
      if (
        ts.isJsxElement(node) &&
        node.openingElement.tagName.getText(source) === "Text"
      )
        return;
      if (
        (ts.isJsxText(node) && node.text.trim()) ||
        (ts.isJsxExpression(node) &&
          node.expression &&
          ts.isStringLiteral(node.expression) &&
          node.parent.children?.includes(node))
      ) {
        assert.fail(file + " / " + node.getText(source));
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});

const { exchange, validProfile } = require("./Backup.ts");
const owner = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  revision = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
const api = "https://example.org",
  session = { user: { id: owner }, access_token: "test" };
const profile = {
  name: "",
  saves: { summer: fresh("작은 방") },
  history: [],
  reviews: {},
  likes: ["night"],
};
test("guest, switched accounts and insecure URLs never send tokens", async () => {
  let sent = false;
  for (const [url, id, auth] of [
    [api, "guest", session],
    [api, revision, session],
    ["http://example.org", owner, session],
    [api, owner, null],
  ]) {
    await assert.rejects(
      exchange(url, id, auth, "GET", null, undefined, () => {
        sent = true;
      }),
      { status: 401 },
    );
  }
  assert.equal(sent, false);
});
test("backup uses conditional create, overwrite and delete", async () => {
  const expected = [
    ["PUT", null, "If-None-Match", "*"],
    ["PUT", revision, "If-Match", '"' + revision + '"'],
    ["DELETE", revision, "If-Match", '"' + revision + '"'],
  ];
  for (const [op, rev, key, value] of expected) {
    const result = await exchange(
      api,
      owner,
      session,
      op,
      rev,
      profile,
      async (url, init) => {
        assert.equal(url, api + "/v1/profile");
        assert.equal(init.headers[key], value);
        assert.equal(init.headers["X-Player-ID"], owner);
        return Response.json(
          op === "DELETE"
            ? { profile: null, revision: null }
            : { revision, profile, savedAt: new Date().toISOString() },
        );
      },
    );
    assert.deepEqual(result.profile, op === "DELETE" ? null : profile);
  }
});
test("stale cloud revisions and malformed saves never restore", async () => {
  await assert.rejects(
    exchange(
      api,
      owner,
      session,
      "PUT",
      revision,
      profile,
      async () => new Response(null, { status: 412 }),
    ),
    { status: 412 },
  );
  await assert.rejects(
    exchange(api, owner, session, "GET", null, undefined, async () =>
      Response.json({ revision, profile: {} }),
    ),
    { status: 422 },
  );
  assert.equal(
    validProfile({ ...profile, saves: { summer: fresh("슈퍼 앞") } }),
    false,
  );
  assert.equal(
    validProfile({
      ...profile,
      history: [{ id: "unknown", ending: "x", date: 0 }],
    }),
    false,
  );
});

test("이어하기 시간과 추격 및 은신 상태 검증", () => {
  const save = {
    room: "병동 복도",
    items: [],
    elapsed: 1.25,
    updated: 1,
    flags: { charge: 14.1, noise: 3.6, stage: 1 },
  };
  const snapshot = (patch = {}, flags = {}) => ({
    ...profile,
    saves: { night: { ...save, ...patch, flags: { ...save.flags, ...flags } } },
  });
  for (const flags of [
    { chase: 1, left: 500 },
    { hide: 2, quiet: 0 },
    { charge: 0 },
    { charge: 100 },
  ])
    assert.ok(validProfile(snapshot({}, flags)));
  for (const flags of [
    { chase: 1 },
    { hide: 1 },
    { charge: 101 },
    { chase: 2, left: -1 },
    { hide: 2, quiet: -1 },
    { chase: 2, hide: 1, left: 250, quiet: 800 },
  ])
    assert.equal(validProfile(snapshot({}, flags)), false);
  for (const patch of [
    { room: "" },
    { elapsed: -1 },
    { elapsed: 1e12 },
    { updated: -1 },
  ])
    assert.equal(validProfile(snapshot(patch)), false);
  assert.equal(
    validProfile({
      ...profile,
      history: [{ id: "night", ending: "소등", date: -1 }],
    }),
    false,
  );
});

const { threads, todos, contacts, replies } = require("./August.ts");
test("아침 알림 두 줄과 비 오는 날 대화를 유지하고 저녁 통화는 문자로 넣지 않는다", () => {
  const p = fresh("차 안");
  p.flags.called = 1;
  const m = threads(p).엄마;
  assert.equal(m.length, 4);
  assert.match(m[0].body, /\n할머니 말씀 잘 듣고 있어~/);
  assert.equal(m[m.length - 1].body, "응 정류장에 있어.");
  assert.deepEqual(contacts, ["민준", "엄마", "지우", "할머니"]);
  for (const [reply, label] of replies.entries()) {
    p.flags.reply = reply;
    assert.equal(threads(p)["동네 친구들"].at(-1).body, label);
    assert.ok(todos(p).at(-1)[1]);
  }
});
test("고양이는 얼굴과 앞발의 반응이 다르고 결제 상태에 맞춰 돌아간다", () => {
  for (const snack of [undefined, 0, 5]) {
    const p = fresh("평상의 고양이");
    p.flags.cat = 1;
    if (snack !== undefined) p.flags.snack = snack;
    const [pet, paw, back] = summerStory(p).actions;
    assert.notEqual(pet.set.cat, paw.set.cat);
    assert.equal(back.next, snack === undefined ? "우리슈퍼" : "슈퍼 앞");
    assert.match(summerStory(step(p, paw).p).text, /악수/);
  }
});
test("문자를 읽기 전에는 지도 표시 안 함", () => {
  const p = fresh("학교");
  assert.ok(!summerStory(p).actions.some((x) => x.label.includes("지도")));
  assert.ok(
    summerStory(step(p, summerStory(p).actions[0]).p).actions.some((x) =>
      x.label.includes("지도"),
    ),
  );
});
