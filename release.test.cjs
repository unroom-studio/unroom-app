const check = require("./release.cjs"),
  assert = require("node:assert/strict"),
  test = require("node:test");
test("release requires configured endpoints, public keys, both app IDs and opaque icons", () => {
  const config = {
    EXPO_PUBLIC_SUPABASE_URL: "https://db.example.org",
    EXPO_PUBLIC_UNROOM_API_URL: "https://api.example.org",
    EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    UNROOM_IOS_ID: require("./app.json").expo.ios.bundleIdentifier,
    UNROOM_ANDROID_ID: require("./app.json").expo.android.package,
  };
  for (const k of ["PRIVACY", "TERMS", "ACCOUNT_DELETE"])
    config["EXPO_PUBLIC_" + k + "_URL"] = "https://example.org/" + k;
  assert.deepEqual(check(config), []);
  for (const key of Object.keys(config))
    assert.ok(check({ ...config, [key]: "" }).includes(key));
  assert.ok(check({ ...config, EXPO_PUBLIC_SERVICE_ROLE: "x" }).length);
  assert.ok(
    check({ ...config, EXPO_PUBLIC_PRIVACY_URL: "http://example.org" }).length,
  );
});
