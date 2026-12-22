import { PolicyLinks } from "./PolicyLinks";
import "react-native-url-polyfill/auto";
import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  Pressable,
  TextInput,
  AppState,
  Alert,
} from "react-native";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import * as Crypto from "expo-crypto";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const callback = "unroom://auth/callback";
// Split UTF-8 payloads below the native per-entry size limit. Publish the index last.
async function parts(k: string) {
  const m = await SecureStore.getItemAsync(k + ".parts");
  if (!m) return [];
  const [id, n] = m.split(":");
  return Array.from({ length: Number(n) }, (_, i) => k + "." + id + "." + i);
}
const storage = {
  async getItem(k: string) {
    const ks = await parts(k);
    if (!ks.length) return null;
    const vs = await Promise.all(ks.map((x) => SecureStore.getItemAsync(x)));
    return vs.some((x) => x === null) ? null : vs.join("");
  },
  async setItem(k: string, v: string) {
    const prev = await parts(k),
      id = Crypto.randomUUID(),
      chunks = v.match(/.{1,450}/gsu) || [];
    for (let i = 0; i < chunks.length; i++)
      await SecureStore.setItemAsync(k + "." + id + "." + i, chunks[i], {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    await SecureStore.setItemAsync(k + ".parts", id + ":" + chunks.length);
    await Promise.all(prev.map((x) => SecureStore.deleteItemAsync(x)));
  },
  async removeItem(k: string) {
    const prev = await parts(k);
    await SecureStore.deleteItemAsync(k + ".parts");
    await Promise.all(prev.map((x) => SecureStore.deleteItemAsync(x)));
  },
};
export const client =
  url?.startsWith("https://") && key?.startsWith("sb_publishable_")
    ? createClient(url, key, {
        auth: {
          storage,
          flowType: "pkce",
          detectSessionInUrl: false,
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;
export function watchAccount(fn: (id: string) => void) {
  if (!client) {
    fn("guest");
    return;
  }
  const auth = client.auth;
  let last = "";
  const { data } = auth.onAuthStateChange((event, session) => {
    const id = session?.user.id || "guest";
    if (id !== last) {
      last = id;
      fn(id);
    }
  });
  const sub = AppState.addEventListener("change", (s) =>
    s === "active" ? auth.startAutoRefresh() : auth.stopAutoRefresh(),
  );
  return () => {
    sub.remove();
    data.subscription.unsubscribe();
    auth.stopAutoRefresh();
  };
}
export async function signOut() {
  const res = await client?.auth.signOut({ scope: "local" });
  if (res?.error) Alert.alert("로그아웃할 수 없습니다. 연결을 확인해 주세요.");
}
export function Login({ guest, dark }: { guest: () => void; dark: boolean }) {
  const [mode, setMode] = useState(""),
    [email, setEmail] = useState(""),
    [pass, setPass] = useState(""),
    [busy, wait] = useState(false),
    [note, msg] = useState("");
  const fg = dark ? "#fafafa" : "#181a19",
    bg = dark ? "#191b1a" : "#fff";
  const button = (title: string, act: () => void, primary = false) => (
    <Pressable
      accessibilityRole="button"
      key={title}
      disabled={busy}
      onPress={act}
      style={{
        backgroundColor: primary ? fg : bg,
        borderColor: "#8886",
        borderWidth: 1,
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
        opacity: busy ? 0.55 : 1,
      }}
    >
      <Text
        style={{ fontSize: 16, color: primary ? bg : fg, fontWeight: "600" }}
      >
        {title}
      </Text>
    </Pressable>
  );
  async function submit(provider?: "apple" | "google" | "kakao") {
    if (!client) {
      msg(
        "이 빌드에는 인증 서비스가 설정되지 않았습니다. 게스트로 플레이할 수 있어요.",
      );
      return;
    }
    if (busy) return;
    wait(true);
    msg("");
    try {
      const auth = client.auth;
      if (provider) {
        const { data, error } = await auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: callback,
            skipBrowserRedirect: true,
            ...(provider === "kakao" ? { scopes: "account_email" } : {}),
          },
        });
        if (error || !data.url) throw Error();
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          callback,
        );
        if (result.type !== "success") {
          msg("로그인을 취소했습니다.");
          return;
        }
        const target = new URL(result.url),
          code = target.searchParams.get("code");
        if (
          target.protocol !== "unroom:" ||
          target.host !== "auth" ||
          target.pathname !== "/callback" ||
          !code
        )
          throw Error();
        const token = await auth.exchangeCodeForSession(code);
        if (token.error || !token.data.session) throw Error();
      } else {
        const input = { email: email.trim(), password: pass };
        if (!input.email.includes("@") || !pass) {
          msg("이메일과 비밀번호를 입력해 주세요.");
          return;
        }
        const r =
          mode === "회원가입"
            ? await auth.signUp(input)
            : await auth.signInWithPassword(input);
        if (r.error) throw Error();
        if (!r.data.session) msg("이메일 인증 후 로그인해 주세요.");
      }
    } catch {
      msg("인증을 완료할 수 없어요. 입력 내용과 네트워크를 확인해 주세요.");
    } finally {
      wait(false);
      setPass("");
    }
  }
  return (
    <View style={{ gap: 14 }}>
      <Text
        style={{
          fontSize: 30,
          color: fg,
          fontWeight: "800",
          marginVertical: 22,
        }}
      >
        {mode || "언룸에 오신 걸\n환영해요"}
      </Text>
      {mode ? (
        <>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="이메일"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            placeholderTextColor="#888"
            style={{
              color: fg,
              padding: 16,
              borderColor: "#8886",
              borderWidth: 1,
              borderRadius: 10,
            }}
          />
          <TextInput
            value={pass}
            onChangeText={setPass}
            placeholder="비밀번호"
            secureTextEntry
            autoCapitalize="none"
            placeholderTextColor="#888"
            style={{
              color: fg,
              padding: 16,
              borderColor: "#8886",
              borderWidth: 1,
              borderRadius: 10,
            }}
          />
          {button(mode, () => submit(), true)}
          {button("다른 방법 선택", () => {
            setMode("");
            setPass("");
            msg("");
          })}
        </>
      ) : (
        <>
          {button("Apple로 계속하기", () => submit("apple"), true)}
          {button("Google로 계속하기", () => submit("google"))}
          {button("카카오로 계속하기", () => submit("kakao"))}
          {button("이메일 로그인", () => setMode("로그인"))}
          {button("회원가입", () => setMode("회원가입"))}
          {button("게스트로 둘러보기", guest)}
        </>
      )}
      <PolicyLinks ink={fg} />
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: fg, lineHeight: 22 }}
      >
        {busy ? "인증 중…" : note}
      </Text>
    </View>
  );
}
