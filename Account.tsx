import { PolicyLinks } from "./PolicyLinks";
import "react-native-url-polyfill/auto";
import React, { useState, useEffect } from "react";
import {
  Text,
  Image,
  View,
  Pressable,
  TextInput,
  AppState,
  Alert,
} from "react-native";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import { Ionicons } from "@expo/vector-icons";
import * as Crypto from "expo-crypto";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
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
  url &&
  /^https:\/\/[a-z0-9.-]+$/i.test(url) &&
  key?.startsWith("sb_publishable_")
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
export function Login({
  guest,
  dark,
  signup,
}: {
  guest: () => void;
  dark: boolean;
  signup?: boolean;
}) {
  const [mode, setMode] = useState(signup ? "회원가입" : "로그인"),
    [nick, nickname] = useState(""),
    [again, repeat] = useState(""),
    [otp, setOtp] = useState(""),
    [agree, consent] = useState(false),
    [visible, reveal] = useState(false),
    [email, setEmail] = useState(""),
    [pass, setPass] = useState(""),
    [busy, wait] = useState(false),
    [note, msg] = useState("");
  const fg = dark ? "#fafafa" : "#181a19",
    bg = dark ? "#191b1a" : "#fff";
  const joining = mode === "회원가입",
    login = mode === "로그인",
    recover = mode === "비밀번호 재설정",
    verify = mode === "인증번호 확인";
  function switchMode(s: string) {
    setMode(s);
    msg("");
    setPass("");
    repeat("");
    reveal(false);
    consent(false);
    setOtp("");
  }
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
      const address = email.trim();
      if (joining && !agree) {
        msg("이용약관과 개인정보 처리방침을 확인하고 동의해 주세요.");
        return;
      }
      if (!provider) {
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) {
          msg("이메일 주소를 확인해 주세요.");
          return;
        }
        if ((joining || verify) && (pass.length < 8 || pass !== again)) {
          msg("8자 이상의 동일한 비밀번호를 두 번 입력해 주세요.");
          return;
        }
        if (joining && !nick.trim()) {
          msg("닉네임을 입력해 주세요.");
          return;
        }
        if (recover) {
          const r = await auth.resetPasswordForEmail(address);
          if (r.error) throw r.error;
          switchMode("인증번호 확인");
          return;
        }
        if (verify) {
          if (!/^\d{6,10}$/.test(otp)) {
            msg("이메일의 인증번호를 입력해 주세요.");
            return;
          }
          const recovery = createClient(url!, key!, {
            auth: {
              persistSession: false,
              autoRefreshToken: false,
              detectSessionInUrl: false,
              storageKey: "unroom-recovery",
            },
          }).auth;
          const check = await recovery.verifyOtp({
            email: address,
            token: otp,
            type: "recovery",
          });
          if (check.error || !check.data.session) throw Error();
          try {
            const updated = await recovery.updateUser({ password: pass });
            if (updated.error) throw updated.error;
          } finally {
            await recovery.signOut({ scope: "local" });
          }
          switchMode("로그인");
          msg("비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요.");
          return;
        }
      }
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
            ? await auth.signUp({
                ...input,
                options: { data: { nickname: nick.trim() } },
              })
            : await auth.signInWithPassword(input);
        if (r.error) throw Error();
        if (!r.data.session) {
          switchMode("로그인");
          msg("이메일 인증 후 로그인해 주세요.");
        }
      }
    } catch {
      msg("인증을 완료할 수 없어요. 입력 내용과 네트워크를 확인해 주세요.");
    } finally {
      wait(false);
      setPass("");
      repeat("");
    }
  }
  const caption = (s: string, size = 14, bold = false) => (
    <Text
      style={{
        flexShrink: 1,
        fontSize: size,
        lineHeight: size * 1.35,
        fontWeight: bold ? "700" : "400",
        color: fg,
      }}
    >
      {s}
    </Text>
  );
  const link = (s: string, act: () => void) => (
    <Pressable
      disabled={busy}
      accessibilityRole="button"
      onPress={act}
      style={{
        alignItems: "center",
        justifyContent: "center",
        minHeight: 48,
        paddingHorizontal: 8,
      }}
    >
      {caption(s, 15, true)}
    </Pressable>
  );
  function field(
    label: string,
    value: string,
    update: (s: string) => void,
    placeholder: string,
    secret = false,
  ) {
    return (
      <View style={{ gap: 7 }}>
        {caption(label, 13, true)}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: dark ? "#292c2b" : "#efeeeb",
            borderRadius: 11,
            alignItems: "center",
          }}
        >
          <TextInput
            value={value}
            onChangeText={update}
            accessibilityLabel={label}
            placeholder={placeholder}
            placeholderTextColor={dark ? "#a7aaa8" : "#565c58"}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType={
              label === "이메일"
                ? "email-address"
                : label === "인증번호"
                  ? "number-pad"
                  : "default"
            }
            editable={!busy}
            maxLength={
              label === "닉네임" ? 18 : label === "인증번호" ? 10 : 254
            }
            secureTextEntry={secret && !visible}
            autoComplete={
              secret
                ? login
                  ? "current-password"
                  : "new-password"
                : label === "이메일"
                  ? "email"
                  : "off"
            }
            style={{
              flex: 1,
              fontSize: 16,
              padding: 15,
              minHeight: 54,
              color: fg,
            }}
          />
          {secret && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={visible ? "비밀번호 숨기기" : "비밀번호 표시"}
              hitSlop={8}
              style={{ padding: 13 }}
              onPress={() => reveal(!visible)}
            >
              <Ionicons
                name={visible ? "eye-off-outline" : "eye-outline"}
                size={24}
                color={fg}
              />
            </Pressable>
          )}
        </View>
      </View>
    );
  }
  const providers = [
    {
      id: "kakao",
      label: "카카오",
      src: require("./kakao.png"),
      size: 30,
      color: "#fee500",
    },
    {
      id: "google",
      label: "Google",
      src: require("./google.png"),
      size: 27,
      color: "#fff",
    },
    {
      id: "apple",
      label: "Apple",
      src: require("./apple.png"),
      size: 25,
      color: "#000",
    },
  ] as const;
  return (
    <View style={{ flexGrow: 1, gap: 12 }}>
      {login ? (
        <View style={{ alignItems: "center", gap: 7 }}>
          <Image
            source={require("./unroom.png")}
            style={{ width: 62, height: 62, borderRadius: 14 }}
          />
          {caption("UNROOM", 29, true)}
        </View>
      ) : (
        caption(recover ? "비밀번호를\n잊으셨나요?" : mode, 28, true)
      )}
      {recover && caption("가입한 이메일로 인증번호를 보내 드려요.")}
      {verify &&
        caption(email.trim() + " 주소로 받은 인증번호를 입력해 주세요.")}
      {joining && field("닉네임", nick, nickname, "사용할 닉네임")}
      {verify
        ? field("인증번호", otp, setOtp, "이메일 인증번호")
        : field("이메일", email, setEmail, "name@example.com")}
      {!recover &&
        field(
          verify ? "새 비밀번호" : "비밀번호",
          pass,
          setPass,
          login ? "비밀번호 입력" : "8자 이상 입력",
          true,
        )}
      {(joining || verify) &&
        field("비밀번호 확인", again, repeat, "한 번 더 입력", true)}
      {joining && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agree }}
          onPress={() => consent(!agree)}
          style={{
            flexDirection: "row",
            gap: 8,
            minHeight: 48,
            alignItems: "center",
          }}
        >
          <Ionicons
            name={agree ? "checkbox" : "square-outline"}
            size={23}
            color={fg}
          />
          <View style={{ flex: 1 }}>
            {caption("서비스 이용약관 및 개인정보 처리방침 동의", 14)}
          </View>
        </Pressable>
      )}
      {!!(busy || note) && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ fontSize: 14, lineHeight: 21, color: fg }}
        >
          {busy ? "처리 중…" : note}
        </Text>
      )}
      {button(
        joining
          ? "가입하기"
          : recover
            ? "재설정 코드 보내기"
            : verify
              ? "비밀번호 변경"
              : "로그인",
        () => submit(),
        true,
      )}
      {login ? (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-around",
          }}
        >
          {link("비밀번호 재설정", () => switchMode("비밀번호 재설정"))}
          {link("회원가입", () => switchMode("회원가입"))}
        </View>
      ) : (
        link("로그인으로 돌아가기", () => switchMode("로그인"))
      )}
      {(login || joining) && (
        <>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: "#8884" }} />
            {caption(joining ? "간편 회원가입" : "간편 로그인 · 회원가입", 13)}
            <View style={{ flex: 1, height: 1, backgroundColor: "#8884" }} />
          </View>
          <View
            style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}
          >
            {providers.map((o) => (
              <Pressable
                key={o.id}
                accessibilityRole="button"
                accessibilityLabel={o.label + "로 계속하기"}
                disabled={busy}
                onPress={() => submit(o.id)}
                style={{
                  borderRadius: 28,
                  width: 56,
                  height: 56,
                  backgroundColor: o.color,
                  alignItems: "center",
                  justifyContent: "center",
                  borderColor: "#8885",
                  borderWidth: o.id === "kakao" ? 0 : 1,
                }}
              >
                <Image
                  source={o.src}
                  style={{ width: o.size, height: o.size }}
                />
              </Pressable>
            ))}
          </View>
          {login && link("게스트로 둘러보기", guest)}
        </>
      )}
      <View style={{ flex: 1 }} />
      <PolicyLinks ink={fg} />
    </View>
  );
}
