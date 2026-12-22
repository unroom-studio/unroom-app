import React from "react";
import { Alert, Linking, Pressable, Text, View } from "react-native";
export function PolicyLinks({
  ink,
  account = false,
}: {
  ink: string;
  account?: boolean;
}) {
  const links = [
    ["개인정보 처리방침", process.env.EXPO_PUBLIC_PRIVACY_URL],
    ["이용약관", process.env.EXPO_PUBLIC_TERMS_URL],
    [
      "회원 탈퇴 요청",
      account ? process.env.EXPO_PUBLIC_ACCOUNT_DELETE_URL : undefined,
    ],
  ];
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      {links.map(([label, url]) =>
        url?.startsWith("https://") ? (
          <Pressable
            accessibilityRole="link"
            key={label}
            style={{ minHeight: 48, justifyContent: "center" }}
            onPress={() =>
              void Linking.openURL(url).catch(() =>
                Alert.alert("페이지를 열지 못했어요. 연결을 확인해 주세요."),
              )
            }
          >
            <Text style={{ color: ink, textDecorationLine: "underline" }}>
              {label}
            </Text>
          </Pressable>
        ) : null,
      )}
    </View>
  );
}
