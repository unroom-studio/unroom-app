import React, { useState, useRef, useEffect } from "react";
import { View, Text, Alert, Pressable } from "react-native";
import { client } from "./Account";
import type { Profile } from "./GameTypes";
import { BackupError, exchange, type Snapshot } from "./Backup";
const api = (process.env.EXPO_PUBLIC_UNROOM_API_URL || "").replace(/\/$/, "");
export const cloudReady = !!client && /^https:\/\/[a-z\d.-]+$/i.test(api);
export function CloudPanel({
  uid,
  profile,
  restore,
  ink,
  card,
}: {
  uid: string;
  profile: Profile;
  restore: (p: Profile) => Promise<void>;
  ink: string;
  card: string;
}) {
  const [snapshot, set] = useState<Snapshot>();
  const [message, say] = useState(
    "백업에는 닉네임, 보관함, 감상과 플레이 기록이 포함돼요. 기기의 자동 저장과 별도로 관리해요.",
  );
  const [busy, wait] = useState(false);
  const live = useRef(false),
    lock = useRef(false);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  async function run(op: "GET" | "PUT" | "DELETE" | "restore") {
    if (!client || lock.current || !live.current) return;
    lock.current = true;
    wait(true);
    try {
      const session = (await client.auth.getSession()).data.session;
      if (!live.current) return;
      const data = await exchange(
        api,
        uid,
        session,
        op === "restore" ? "GET" : op,
        snapshot?.revision ?? null,
        op === "PUT" ? profile : undefined,
      );
      if (!live.current) return;
      if (op === "restore") {
        if (!data.profile || snapshot?.revision !== data.revision)
          throw new BackupError(412);
        await restore(data.profile);
      }
      set(data);
      say(
        op === "GET"
          ? data.profile
            ? "백업을 찾았어요."
            : "아직 서버 백업이 없어요."
          : op === "restore"
            ? "이 기기에 복원했어요."
            : op === "DELETE"
              ? "서버 백업만 삭제했어요."
              : "백업을 저장했어요.",
      );
    } catch (e) {
      set(undefined);
      const status = e instanceof BackupError ? e.status : 0;
      say(
        status === 412
          ? "다른 기기에서 백업을 변경했어요. 다시 조회해 주세요."
          : status === 401 || status === 403
            ? "로그인이 만료됐어요. 다시 로그인해 주세요."
            : status === 422
              ? "기록 형식을 확인할 수 없어 중단했어요."
              : status === 413
                ? "백업 용량을 초과했어요."
                : status === 429
                  ? "잠시 후 다시 시도해 주세요."
                  : "처리 결과를 확인할 수 없어요. 기기 용량과 연결을 확인한 뒤 다시 조회해 주세요.",
      );
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  const button = (title: string, fn: () => void) => (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={fn}
      style={{
        minHeight: 46,
        justifyContent: "center",
        borderTopWidth: 1,
        borderColor: ink + "33",
        opacity: busy ? 0.5 : 1,
      }}
    >
      <Text style={{ color: ink, fontSize: 16, fontWeight: "600" }}>
        {title}
      </Text>
    </Pressable>
  );
  const confirm = (
    op: "PUT" | "DELETE" | "restore",
    title: string,
    description: string,
  ) =>
    Alert.alert(title, description, [
      { text: "취소", style: "cancel" },
      { text: "계속", style: "destructive", onPress: () => void run(op) },
    ]);
  return (
    <View
      style={{ backgroundColor: card, padding: 18, gap: 12, borderRadius: 18 }}
    >
      <Text style={{ fontSize: 19, fontWeight: "700", color: ink }}>
        클라우드 백업
      </Text>
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: ink, lineHeight: 22 }}
      >
        {busy ? "처리 중…" : message}
      </Text>
      {snapshot?.profile && (
        <Text style={{ color: ink, lineHeight: 22 }}>
          {new Date(snapshot.savedAt!).toLocaleString()} · 진행{" "}
          {Object.keys(snapshot.profile.saves).length}개 · 완료{" "}
          {snapshot.profile.history.length}회
        </Text>
      )}
      {button("서버 백업 조회", () => void run("GET"))}
      {snapshot &&
        button("이 기기의 기록 백업", () =>
          confirm(
            "PUT",
            "서버에 백업할까요?",
            "현재 기기의 기록을 서버에 전송하고 기존 백업을 교체합니다.",
          ),
        )}
      {snapshot?.profile && (
        <>
          {button("이 기기에 복원", () =>
            confirm(
              "restore",
              "현재 기기 기록을 교체할까요?",
              "이 기기의 닉네임, 보관함, 감상, 진행과 완료 기록이 서버 백업으로 교체됩니다.",
            ),
          )}
          {button("서버 백업 삭제", () =>
            confirm(
              "DELETE",
              "서버 백업을 삭제할까요?",
              "삭제한 서버 백업은 복구할 수 없습니다. 기기 기록은 유지됩니다.",
            ),
          )}
        </>
      )}
    </View>
  );
}
