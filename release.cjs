const { expo } = require("./app.json");
const fs = require("node:fs");
function check(env) {
  const problems = [];
  const url = /^https:\/\/[a-z0-9.-]+\/?$/i;
  for (const k of ["EXPO_PUBLIC_SUPABASE_URL", "EXPO_PUBLIC_UNROOM_API_URL"]) {
    if (!url.test(env[k] || "")) problems.push(k);
  }
  for (const k of [
    "EXPO_PUBLIC_PRIVACY_URL",
    "EXPO_PUBLIC_TERMS_URL",
    "EXPO_PUBLIC_ACCOUNT_DELETE_URL",
  ]) {
    try {
      const u = new URL(env[k]);
      if (u.protocol !== "https:" || u.username || u.password || !u.host)
        problems.push(k);
    } catch {
      problems.push(k);
    }
  }
  if (!env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_"))
    problems.push("EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (
    !expo.ios.bundleIdentifier ||
    env.UNROOM_IOS_ID !== expo.ios.bundleIdentifier
  )
    problems.push("UNROOM_IOS_ID");
  if (!expo.android.package || env.UNROOM_ANDROID_ID !== expo.android.package)
    problems.push("UNROOM_ANDROID_ID");
  for (const k of Object.keys(env))
    if (
      /^EXPO_PUBLIC_.*(SECRET|PRIVATE_KEY|SERVICE_ROLE|ADMIN_KEY|PASSWORD)/i.test(
        k,
      ) ||
      (/^EXPO_PUBLIC_/.test(k) && env[k]?.startsWith("sb_secret_"))
    )
      problems.push(k);
  for (const file of [expo.icon, expo.android.adaptiveIcon.foregroundImage]) {
    const data = fs.readFileSync(file);
    if (
      data.readUInt32BE(16) !== 1024 ||
      data.readUInt32BE(20) !== 1024 ||
      data[25] !== 2
    )
      problems.push(file);
  }
  return problems;
}
module.exports = check;
if (
  require.main === module &&
  (process.argv.includes("--strict") ||
    process.env.EAS_BUILD_PROFILE === "production")
) {
  const errors = check(process.env);
  if (errors.length) {
    console.error("배포 설정 확인 필요\n" + errors.join("\n"));
    process.exitCode = 1;
  } else
    console.log(
      "Configuration checks passed. Device QA and signing still required.",
    );
}
