import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const themes = [
  ['소등', '공포', '병동 전체가 암전됐다. 손끝에 차가운 금속이 닿는다.'],
  ['설탕으로 만든 집', '판타지', '숲 한가운데, 설탕으로 만든 집의 문이 열려 있다.'],
  ['8월 31일', '감성', '여름방학의 마지막 날, 친구에게서 문자가 왔다.'],
  ['탐정의 서재', '추리', '잠긴 서재에 남은 단서를 따라 출구를 찾아야 한다.'],
] as const;

export default function App() {
  const dark = useColorScheme() === 'dark';
  const color = dark ? '#F3F3EF' : '#191B1C';
  const backgroundColor = dark ? '#131516' : '#F8F8F5';
  const muted = { color: dark ? '#B4B9BC' : '#585F62' };
  const [selected, select] = useState<number | null>(null);
  return <ScrollView style={{backgroundColor}} contentContainerStyle={s.page}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <Text style={[s.logo,{color}]}>UNROOM</Text>
    <Text style={[s.sub,muted]}>테마 둘러보기</Text>
    {themes.map(([title, genre, intro], i) => {
      const expanded = selected === i;
      return <View key={title} style={[s.row,{borderColor:dark?'#383C3F':'#DADDDC'}]}>
        <Pressable accessibilityRole="button" accessibilityState={{expanded}}
          onPress={()=>select(expanded ? null : i)} style={s.button}>
          <Text style={[s.title,{color}]}>{title}</Text>
          <Text style={muted}>{genre}   {expanded ? '−' : '+'}</Text>
        </Pressable>
        {expanded && <Text style={[s.body,muted]}>{intro}</Text>}
      </View>;
    })}
  </ScrollView>;
}
const s=StyleSheet.create({
  page:{paddingHorizontal:24,paddingTop:88,paddingBottom:64},
  logo:{fontSize:28,fontWeight:'900',letterSpacing:2},
  sub:{fontSize:16,marginTop:12,marginBottom:40},
  row:{borderTopWidth:StyleSheet.hairlineWidth},
  button:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:24},
  title:{fontSize:21,fontWeight:'600',flex:1},
  body:{fontSize:16,lineHeight:26,marginBottom:26}
});
