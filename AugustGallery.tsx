import React, { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { diaryPhotos } from "./August";
import type { Progress } from "./GameTypes";
export const places: Record<string, number> = {
  "작은 방": require("./aug31/dayroom.jpg"),
  주방: require("./aug31/daykitchen.jpg"),
  마당: require("./aug31/dayYard.jpg"),
  창고: require("./aug31/dayShed.jpg"),
  우리슈퍼: require("./aug31/shop.jpg"),
  점심: require("./aug31/lunch.jpg"),
  "학교 가는 길": require("./aug31/roadkid.jpg"),
  학교: require("./aug31/playground.jpg"),
  냇가: require("./creek.jpg"),
  아지트: require("./hideout.jpg"),
  정류장: require("./stop.jpg"),
  "짐 챙기기": require("./aug31/deskView.jpg"),
  "대문 앞": require("./aug31/roadHome.jpg"),
  "차 안": require("./aug31/end.jpg"),
};
export function gallery(p: Progress) {
  return [
    ...diaryPhotos.map(([day, src]) => ({
      name: "8. " + day,
      date: "2011년 8월 " + day + "일",
      src,
    })),
    ...Object.keys(places)
      .filter((k) => p.flags["photo:" + k])
      .sort((a, b) => p.flags["photo:" + a] - p.flags["photo:" + b])
      .map((name) => ({
        name,
        date: "2011년 8월 31일 · " + name,
        src: places[name],
      })),
  ];
}
export function AugustGallery({ p }: { p: Progress }) {
  const photos = gallery(p),
    [selected, select] = useState(-1),
    [width, resize] = useState(0);
  const grid = (start: number, end: number) => (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginVertical: 16,
      }}
    >
      {photos.slice(start, end).map((x, i) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={x.date}
          key={x.date}
          onPress={() => select(start + i)}
          style={{ width: "22%" }}
        >
          <Image
            source={x.src}
            style={{ width: "100%", aspectRatio: 1, borderRadius: 3 }}
          />
          <Text
            style={{
              textAlign: "center",
              fontSize: 12,
              marginTop: 5,
              color: "#47534b",
            }}
          >
            {x.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
  if (selected < 0)
    return (
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <Text style={{ color: "#253931", fontSize: 16 }}>
          8월 · 여름방학 일기
        </Text>
        {grid(0, 5)}
        <Text style={{ color: "#253931", fontSize: 16 }}>
          8월 31일 · 오늘 찍은 사진
        </Text>
        {grid(5, photos.length)}
        {photos.length === 5 && (
          <Text style={{ color: "#656c67" }}>아직 찍은 사진이 없다.</Text>
        )}
      </ScrollView>
    );
  return (
    <View
      style={{ flex: 1, backgroundColor: "#090a0a" }}
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="사진 목록으로"
        onPress={() => select(-1)}
        style={{ width: 52, height: 48, alignItems: "center" }}
      >
        <Text style={{ color: "white", fontSize: 33 }}>‹</Text>
      </Pressable>
      {width > 0 && (
        <ScrollView
          key={width}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          ref={(ref) => {
            if (ref) ref.scrollTo({ x: selected * width, animated: false });
          }}
          onMomentumScrollEnd={(e) =>
            select(
              Math.max(
                0,
                Math.min(
                  photos.length - 1,
                  Math.round(e.nativeEvent.contentOffset.x / width),
                ),
              ),
            )
          }
        >
          {photos.map((x) => (
            <View key={x.date} style={{ width, paddingBottom: 32 }}>
              <Image
                resizeMode="contain"
                source={x.src}
                style={{ width, flex: 1 }}
              />
              <Text
                style={{ color: "white", textAlign: "center", marginTop: 16 }}
              >
                {x.date}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
