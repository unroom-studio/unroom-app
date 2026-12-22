const test = require("node:test"),
  assert = require("node:assert/strict");
const ts = require("typescript"),
  fs = require("node:fs"),
  React = require("react"),
  { create, act } = require("react-test-renderer");
global.IS_REACT_ACT_ENVIRONMENT = true;
// Real Supabase SDK with in-memory native storage and a local response fixture.
process.env.EXPO_PUBLIC_SUPABASE_URL = "https://test-project.invalid";
process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
const vault = new Map(),
  calls = [],
  browser = [];
let result;
const native = {
  "react-native-url-polyfill/auto": {},
  "./PolicyLinks": { PolicyLinks: () => null },
  "react-native": {
    View: "View",
    Pressable: "Pressable",
    Text: "Text",
    TextInput: "Input",
    Image: "Image",
  },
  "@expo/vector-icons": { Ionicons: "Icon" },
  "expo-crypto": { randomUUID: () => crypto.randomUUID() },
  "expo-secure-store": {
    getItemAsync: async (k) => vault.get(k) ?? null,
    setItemAsync: async (k, v) => vault.set(k, v),
    deleteItemAsync: async (k) => vault.delete(k),
  },
  "expo-web-browser": {
    openAuthSessionAsync: async (url, callback) => {
      browser.push([new URL(url), callback]);
      return result;
    },
  },
};
const user = {
  id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  user_metadata: { nickname: "가".repeat(600) },
};
global.fetch = async (url, opts) => {
  const path = new URL(url).pathname;
  calls.push([path, opts.body && JSON.parse(opts.body)]);
  if (path.endsWith("logout")) return new Response(null, { status: 204 });
  if (path.endsWith("recover")) return Response.json({});
  if (path.endsWith("user") || path.endsWith("signup"))
    return Response.json(user);
  return Response.json({
    user,
    access_token: "session-for-local-test",
    refresh_token: "refresh-for-local-test",
    expires_in: 3600,
    token_type: "bearer",
  });
};
require.extensions[".tsx"] = (mod, path) => {
  const original = mod.require.bind(mod);
  mod.require = (id) => native[id] || original(id);
  mod._compile(
    ts.transpileModule(fs.readFileSync(path, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    path,
  );
};
require.extensions[".png"] = (m, f) => (m.exports = f);
const { client, Login, signOut } = require("./Account.tsx");
function form(t, signup = false) {
  let tree;
  act(() => {
    tree = create(
      React.createElement(Login, { guest: () => {}, dark: false, signup }),
    );
  });
  t.after(() => act(() => tree.unmount()));
  return {
    async tap(label) {
      const view = tree.root
        .findAllByType("Pressable")
        .find(
          (p) =>
            p.props.accessibilityLabel === label ||
            p.props.accessibilityRole === label ||
            p.findAllByType("Text").some((t) => t.props.children === label),
        );
      assert.ok(view, label);
      await act(async () => await view.props.onPress());
    },
    type(label, value) {
      act(() =>
        tree.root
          .findAllByType("Input")
          .find((i) => i.props.accessibilityLabel === label)
          .props.onChangeText(value),
      );
    },
  };
}
for (const [id, name] of [
  ["kakao", "카카오"],
  ["apple", "Apple"],
  ["google", "Google"],
])
  test(name + " redirect and session lifecycle", async (t) => {
    const ui = form(t);
    result = { type: "success", url: "unroom://auth/callback?code=test-code" };
    await ui.tap(name + "로 계속하기");
    const [url, cb] = browser.at(-1);
    assert.equal(url.searchParams.get("provider"), id);
    assert.equal(url.searchParams.get("redirect_to"), cb);
    assert.equal(cb, "unroom://auth/callback");
    assert.equal(
      url.searchParams.get("code_challenge_method").toLowerCase(),
      "s256",
    );
    assert.equal(
      (await client.auth.getSession()).data.session?.user.id,
      user.id,
    );
    assert.ok(vault.size > 2);
    await signOut();
    assert.equal((await client.auth.getSession()).data.session, null);
  });
test("cancellation and unrelated callbacks cannot create a session", async (t) => {
  const ui = form(t),
    n = calls.length;
  for (result of [
    { type: "cancel" },
    { type: "success", url: "unroom://other/callback?code=wrong" },
  ])
    await ui.tap("Google로 계속하기");
  assert.equal(calls.length, n);
  assert.equal((await client.auth.getSession()).data.session, null);
});
test("signup validates consent and matching passwords before sending nickname", async (t) => {
  const ui = form(t, true),
    n = calls.length;
  ui.type("닉네임", "여름");
  ui.type("이메일", "test@example.org");
  ui.type("비밀번호", "test-only");
  ui.type("비밀번호 확인", "test-only");
  await ui.tap("가입하기");
  assert.equal(calls.length, n);
  await ui.tap("checkbox");
  ui.type("비밀번호", "test-only");
  ui.type("비밀번호 확인", "test-only");
  await ui.tap("가입하기");
  assert.equal(calls.at(-1)[1].data.nickname, "여름");
});
test("password reset uses an isolated session and signs it out", async (t) => {
  const ui = form(t),
    n = calls.length;
  await ui.tap("비밀번호 재설정");
  ui.type("이메일", "test@example.org");
  await ui.tap("재설정 코드 보내기");
  ui.type("인증번호", "123456");
  ui.type("새 비밀번호", "test-only");
  ui.type("비밀번호 확인", "test-only");
  await ui.tap("비밀번호 변경");
  assert.deepEqual(
    calls.slice(n).map((x) => x[0].split("/").pop()),
    ["recover", "verify", "user", "logout"],
  );
  assert.equal((await client.auth.getSession()).data.session, null);
});
