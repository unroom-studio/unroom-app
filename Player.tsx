import { AugustLock } from "./AugustDevice";
import { AugustPhone } from "./AugustPhone";
import { clock, diaryPhotos, morningMessage } from "./August";
import { cutsFor, cases, Still } from "./SummerCuts";
import { useSession } from "./Session";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  ImageBackground,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { GameProps, fresh } from "./GameTypes";
import { Action, Story, step } from "./Story";
import { design, sceneFrame, phoneBounds } from "./SceneLayout";
export { sceneFrame } from "./SceneLayout";

export function Player({
  story,
  first,
  ...props
}: GameProps & { story: Story; first: string }) {
  const [p, update] = useState(() => props.initial || fresh(first)),
    [note, say] = useState(""),
    [panel, open] = useState(""),
    [lock, inspect] = useState<Action>(),
    [digits, dial] = useState("0000");
  const [space, setSpace] = useState<{width: number; height: number}>(design);
  const device = phoneBounds(space.width, space.height);
  const [phone, showPhone] = useState(false);
  const inbox = p.room==="문자함";
  function dismissPhone(){showPhone(false); if(inbox) update(old=>({...old,room:"작은 방"}));}

  const [film, play] = useState<Still[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!film.length) return;
    const timer = setTimeout(
      () => {
        setReady(false);
        play((old) => old.slice(1));
      },
      ready ? film[0][2] : 3500,
    );
    return () => clearTimeout(timer);
  }, [film, ready]);
  const sc = story(p),
    ink = sc.tone || "#49271f",
    cream = sc.tone ? "#fffaee" : "#fff4e7";
  const { save, finish, cue, shake } = useSession(
    props,
    p,
    sc.tone ? "summer" : "sugar",
    panel === "메뉴" || panel === "힌트",
  );
  const notified = useRef(false);
  useEffect(() => {
    if (first !== "작은 방" || props.initial || notified.current) return;
    notified.current = true;
    cue("call");
  }, []);
  const sheet = useRef<React.ElementRef<typeof ScrollView>>(null);
  useEffect(() => {
    save(p);
    sheet.current?.scrollTo({ y: 0, animated: false });
  }, [p]);
  useEffect(() => {
    let b = BackHandler.addEventListener("hardwareBackPress", () => {
      if (phone || inbox) dismissPhone();
      else if (lock) inspect(undefined);
      else open(panel ? "" : "메뉴");
      return true;
    });
    return () => b.remove();
  }, [panel, lock, phone,inbox]);

  const failures = useRef(0);
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  function act(a: Action) {
    if (sc.tone && a.label === "휴대폰" && p.flags.read) {
      showPhone(true);
      return;
    }
    if (a.digits && lock && cooldown) return;
    if (a.finish) {
      finish(a.finish);
      return;
    }
    if (a.code && !lock) {
      cue(a.digits ? "call" : "tap");
      say("");
      inspect(a);
      dial(a.digits ? "" : "0000");
      return;
    }
    const result = step(p, a, digits);
    if (result.p === p) {
      cue("miss");
      say(result.note);
      if (a.digits) {
        dial("");
        say("비밀번호가 맞지 않는다.");
        if (++failures.current === 5) {
          setCooldown(3);
          failures.current = 0;
        }
      }
      return;
    }
    cue(a.give || a.code ? "find" : "tap");
    if (sc.tone && props.motion) play(cutsFor(p, a));
    update(result.p);
    say(result.note);
    inspect(undefined);
    open("");
  }
  const text = (s: string, size = 16, bold = false) => (
    <Text
      style={{
        fontSize: size,
        fontWeight: bold ? "700" : "400",
        color: ink,
        lineHeight: size * 1.5,
      }}
    >
      {s}
    </Text>
  );
  const btn = (
    s: string,
    fn: () => void,
    description?: string,
    scene = false,
  ) => (
    <Pressable
      accessibilityRole="button"
      key={s}
      accessibilityLabel={description}
      onPress={() => {
        if (/^[0-9▲▼⌫]$/.test(s)) cue("tap");
        fn();
      }}
      style={({ pressed }) => ({
        backgroundColor: scene
          ? pressed
            ? "#252021"
            : sc.tone
              ? "#17271db0"
              : "#49252ced"
          : pressed
            ? "#dfbf99"
            : "#fffffff2",
        ...(scene
          ? {
              flexGrow: 1,
              flexBasis: "45%" as const,
              borderWidth: 1,
              borderColor: "#ffecd380",
            }
          : {}),
        borderRadius: sc.tone && scene ? 3 : 13,
        paddingHorizontal: description ? 4 : 12,
        paddingVertical: 12,
        minHeight: 48,
        minWidth: 48,
        alignItems: "center",
        justifyContent: "center",
      })}
    >
      {scene ? (
        <Text
          style={{
            color: "#fff5e7",
            fontSize: 16,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {s}
        </Text>
      ) : (
        text(s, 16, true)
      )}
    </Pressable>
  );
  const shade = sc.tone ? "#0b211e" : "#32141b";
  const menu = () => open("메뉴");
  const [screen, resize] = useState<number>(design.height);
  const room = !!sc.tone && p.room === "작은 방";
  const house = !!sc.tone && ["작은 방","거실","주방","거실 TV"].includes(p.room);
  const map = p.room==="종이 지도";
  const paper = map || p.room==="방학 일기";
  const page = p.flags.page || 0;
  const pasted = page===4 || (page===1 && !p.flags.aug10);
  const index = page===0 ? 0 : pasted ? page : page+1;
  const calendar = !!sc.tone && p.room === "달력";
  const edge = (a: Action) => house && ["작은 방","거실","주방"].includes(a.label);
  const fitSpots = (!house || screen < 730) && !!sc.tone && sc.actions.some((a) => a.spot);
  const [area, measure] = useState({width: 0, height: 0, y: 0, x: 0});

  const [photo, setPhoto] = useState<{source: number; ratio: number}>();
  useEffect(() => {
    if (!fitSpots || !Image) return;
    let active = true;
    const done = (w: number, h: number) => {
      if (active && w > 0 && h > 0) setPhoto({source: sc.art, ratio: w / h});
    };
    if (typeof sc.art === "string") Image.getSize(sc.art, done);
    else {
      const asset = Image.resolveAssetSource(sc.art);
      if (asset?.width && asset.height) done(asset.width, asset.height);
    }
    return () => { active = false; };
  }, [fitSpots, sc.art]);
  const frame = fitSpots && area.width && area.height && photo?.source === sc.art
    ? house
      ? {...sceneFrame(area.width,area.height-96,photo.ratio,sc.actions,48,48),
         top:sceneFrame(area.width,area.height-96,photo.ratio,sc.actions,48,48).top+48}
      : sceneFrame(area.width, area.height, photo.ratio, sc.actions, area.y, Math.max(0, screen - area.height - area.y)) : undefined;
  if (film.length) {
    const [image, line] = film[0];
    return (
      <ImageBackground
        key={String(image)}
        source={image}
        onLoad={() => setReady(true)}
        style={{ flex: 1, backgroundColor: "#14231e" }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="연출 건너뛰기"
          onPress={() => {
            setReady(false);
            play([]);
          }}
          style={{ flex: 1, justifyContent: "flex-end" }}
        >
          <LinearGradient
            colors={["transparent", "#07120dda"]}
            style={{ paddingHorizontal: 18, paddingVertical: 94 }}
          >
            <Text style={{ color: "white", textAlign: "center", fontSize: 17 }}>
              {line}
            </Text>
          </LinearGradient>
        </Pressable>
      </ImageBackground>
    );
  }
  return (
    <Animated.View onLayout={e => resize(e.nativeEvent.layout.height)}
      style={{ flex: 1, overflow: "hidden", transform: [{ translateX: shake }] }}>
      <ImageBackground
        source={
          paper ? (map ? require("./aug31/playground.jpg") : require("./aug31/dayroom.jpg")) : frame
            ? undefined
            : p.room === "여행 가방"
              ? cases[p.flags.pack || 0]
              : sc.art
        }
        style={{ flex: 1, backgroundColor: shade }}
        resizeMode={calendar ? "contain" : "cover"}
      >
        {frame && (
          <ImageBackground pointerEvents="none" source={sc.art} resizeMode="contain"
            style={{ position: "absolute", ...frame, left: frame.left + area.x, top: frame.top + area.y }}>
            <LinearGradient style={{flex: 1}}
              colors={[shade, shade+"00", shade+"00", shade]}
              locations={[0, 0.07, 0.87, 1]} />
          </ImageBackground>
        )}
        <StatusBar style="light" />
        <LinearGradient
          style={{ flex: 1 }}
          colors={paper ? ["#0c1817bb","#0c1817bb","#0c1817bb","#0c1817bb","#0c1817bb"] : calendar ? ["transparent","transparent","transparent","transparent","transparent"] : sc.tone ? ["#00000075","#00000010","#00000000","#07141088","#071410e6"] : [
            shade + "ed",
            shade + "38",
            shade + "00",
            shade + "df",
            shade,
          ]}
          locations={[0, 0.21, 0.48, 0.79, 1]}
        >
          <SafeAreaView style={{ flex: 1, justifyContent: "space-between" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 16,
                minHeight: sc.tone ? 54 : undefined,
                marginTop: sc.tone && screen>735 ? 32 : 0, zIndex:2,
              }}
            >
              <Pressable
                accessibilityLabel={map?"접기":calendar||paper?"덮기":"메뉴"}
                accessibilityRole="button"
                style={{ padding: 13 }}
                onPress={() => {
                  const back = sc.tone && sc.actions.find(a=>["접기","덮기","방으로","내려놓기"].includes(a.label));
                  if(back) act(back); else menu();
                }}
              >
                <Ionicons name={sc.tone ? "chevron-back" : "close"} size={24} color="white" />
              </Pressable>
              <Text
                style={{
                  flex: 1,
                  color: "#fff8ee",
                  textAlign: "center",
                  fontSize: 17,
                  fontWeight: "600",
                  textShadowColor: "#000", textShadowRadius: 5,
                }}
              >
                {map ? "친구가 그려 준 지도" : calendar ? "" : inbox ? "작은 방" : sc.title}
                {sc.tone && !calendar && <Text style={{ fontSize: 13 }}>{"\n"}{clock(p)}</Text>}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={calendar}
                accessibilityLabel="설정"
                onPress={menu}
                style={{ padding: 13, opacity:calendar?0:1 }}
              >
                <Ionicons name="settings-outline" color="#fff8ee" size={23} />
              </Pressable>
            </View>
            {paper ? <View style={{flex:1,marginHorizontal:22,paddingVertical:16,gap:14}}>
              {map ? <>
                <Text style={{fontSize:24,color:"white",fontFamily:"serif"}}>우리 아지트 가는 길</Text>
                <Text style={{color:"white",fontSize:15}}>{sc.text}</Text>
                <View style={{flex:1,alignItems:"center",justifyContent:"center"}}>
                  <Image source={sc.art} style={{height:"94%",aspectRatio:972/1618,maxWidth:"95%",borderRadius:14,transform:[{rotate:"1deg"}]}} resizeMode="contain"/>
                </View>
                <Text style={{color:"white",fontSize:17,textAlign:"center",fontFamily:"serif"}}>길 잃지 말고 잘 찾아오셈 ㅋㅋ</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="학교 뒤로" onPress={()=>act(sc.actions[0])}
                  style={{padding:14,borderWidth:1,borderColor:"#ffffff88",backgroundColor:"#10201a99",borderRadius:3}}>
                  <Text style={{textAlign:"center",color:"white",fontSize:16}}>지도 접기</Text>
                </Pressable>
              </> : <>
                <ImageBackground source={require("./aug31/diaryPaper.jpg")} style={{flex:1,padding:18}}>
                  <ScrollView contentContainerStyle={{flexGrow:1,gap:10}}>
                    <Text style={{fontFamily:"serif",fontSize:23,color:"#353729"}}>8월 {diaryPhotos[index][0]}일</Text>
                    <Text style={{fontFamily:"serif",fontSize:17,lineHeight:27,color:"#353729"}}>{sc.text.replace(/^8월 10일\n|^\d \/ 4 +/,"")}</Text>
                    {pasted ? <View style={{alignSelf:"center",padding:8,paddingBottom:24,width:"80%",backgroundColor:"#fffef7",transform:[{rotate:"2deg"}]}}>
                      <Image source={diaryPhotos[index][1]} style={{width:"100%",aspectRatio:1}}/>
                    </View> : <View style={{flex:1,minHeight:58,borderStyle:"dashed",borderWidth:1,borderColor:"#847b66",justifyContent:"center"}}>
                      <Text style={{color:"#514c3e",textAlign:"center"}}>글에 어울리는 사진을 골라 보자.</Text></View>}
                    {pasted && <Pressable accessibilityRole="button" accessibilityLabel={index===1?"다음 장으로":"덮기"} onPress={()=>act(sc.actions[0])} style={{paddingVertical:14}}>
                      <Text style={{textAlign:"right",fontSize:17,color:"#343529"}}>{index===1?"사진은 벌써 붙여 뒀네. 다음 장으로  ›":"일기장 덮기  ›"}</Text>
                    </Pressable>}
                  </ScrollView>
                </ImageBackground>
                {!pasted && <ImageBackground source={require("./aug31/diaryPaper.jpg")} style={{padding:12,gap:12}}>
                  <Text style={{color:"#353729",fontSize:16}}>{note || "봉투 속 사진"}</Text>
                  <View style={{flexDirection:"row",gap:7,justifyContent:"center"}}>
                    {sc.actions.filter(a=>a.label!=="덮기").map((a,i)=>
                      <Pressable key={a.label} accessibilityRole="button" accessibilityLabel={a.label} onPress={()=>act(a)}
                        style={{width:"23%",padding:4,paddingBottom:12,backgroundColor:"#fffef7",transform:[{rotate:i%2?"3deg":"-3deg"}]}}>
                        <Image source={diaryPhotos[["봉숭아","","옥수수","불꽃놀이","이불집"].indexOf(a.label)][1]} style={{width:"100%",aspectRatio:1}}/>
                      </Pressable>)}
                  </View>
                </ImageBackground>}
              </>}
            </View> : <>
            {calendar && <Pressable accessibilityRole="button" accessibilityLabel={sc.actions[0].label}
              onPress={()=>act(sc.actions[0])}
              style={{position:"absolute",left:0,right:0,top:"15%",bottom:"12%"}}/>}
            <View pointerEvents={calendar?"none":"box-none"} style={house ? {position:"absolute",top:0,bottom:0,left:0,right:0} : { flex: 1, overflow: "hidden" }}
              onLayout={fitSpots ? e => measure(e.nativeEvent.layout) : undefined}>
              <View style={frame ? {position: "absolute", ...frame} : {flex: 1}}>
              {sc.actions.map(
                (a) =>
                  a.spot && (
                    <Pressable
                      key={a.label}
                      accessibilityRole="button"
                      accessibilityLabel={a.label}
                      onPress={() => act(a)}
                      style={{
                        position: "absolute",
                        top: (a.spot[1] + "%") as any,
                        left: (a.spot[0] + "%") as any,
                        margin: -design.target / 2,
                        width: design.target,
                        height: design.target,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          width: 25,
                          height: 25,
                          borderWidth: 1.5,
                          borderColor: "white",
                          borderRadius: 20,
                          backgroundColor: "#1c100bcc",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <View
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 5,
                            backgroundColor: "white",
                          }}
                        />
                      </View>
                    </Pressable>
                  ),
              )}
              </View>
              {house && !note && sc.actions.filter(edge).map(a => {
                const left = a.label === "작은 방" || p.room === "주방";
                return <Pressable key={a.label} accessibilityRole="button" accessibilityLabel={a.label}
                  onPress={() => act(a)}
                  style={{position: "absolute", top: "43%", ...(left ? {left: 6} : {right: 6}),
                    minWidth: 52, minHeight: 56, alignItems: "center", justifyContent: "center"}}>
                  <Text style={{color: "white", fontSize: 14, fontWeight: "600", textAlign:"center",
                    textShadowColor:"#000", textShadowRadius:5, lineHeight:22}}>
                    {left ? "〈" : "〉"}{"\n"}{a.label}
                  </Text>
                </Pressable>
              })}
            </View>
            <View
              style={{
                ...(calendar||inbox?{display:"none" as const}:{}),
                backgroundColor: sc.tone ? "transparent" : shade + "90",
                marginHorizontal: 12,
                padding: house ? 4 : sc.tone ? 9 : 17,
                ...(house ? {position:"absolute", bottom: screen<730?"22%":"19%", left:"8%",right:"8%", backgroundColor: note ? "#101c19de" : "transparent"} as const : {}),
                borderRadius: 20,
                maxHeight: "42%",
              }}
            >
              <ScrollView ref={sheet} contentContainerStyle={{ gap: house && !note ? 0 : 12 }}>
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: sc.tone ? 16 : 17,
                    fontFamily: sc.tone ? "serif" : undefined,
                    lineHeight: 24,
                    color: "#fff8ed",
                    textShadowColor: "#000",
                    textShadowRadius: 5,
                  }}
                >
                  {note || (calendar ? "" : sc.text)}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    justifyContent: "center",
                    flexWrap: "wrap",
                  }}
                >
                  {note
                    ? btn("확인", () => say(""))
                    : sc.actions
                        .filter((a) => !a.spot && !edge(a) && !(house && a.label==="할머니"))
                        .map((a) =>
                          btn(a.label, () => act(a), undefined, true),
                        )}
                </View>
              </ScrollView>
            </View>
            {calendar ? null : sc.tone ? <View pointerEvents="box-none" style={{flexDirection:"row", justifyContent:"space-between",
              paddingHorizontal:18, paddingBottom:screen>730?24:6}}>
              {(["휴대폰","책가방"] as const).map((label,i)=>
                <Pressable key={label} accessibilityRole="button" accessibilityLabel={i?"책가방":"휴대폰 열기"}
                  onPress={()=>{
                    if(i) open("소지품");
                    else if(!p.flags.read) act({label:"휴대폰",digits:true,code:"0721",next:"문자함"});
                    else showPhone(true);
                  }} style={{alignItems:"center",width:68,minHeight:60}}>
                  <Image source={i?require("./aug31/quickBag.png"):require("./aug31/quickPhone.png")}
                    resizeMode="contain" style={{width:50,height:50}}/>
                  {!i && !p.flags.read && <Text style={{position:"absolute",right:6,top:0,
                    color:"white",backgroundColor:"#d92a29",borderRadius:12,borderWidth:1,
                    borderColor:"white",width:23,lineHeight:21,textAlign:"center"}}>1</Text>}
                  <Text style={{color:"white",fontSize:13,textShadowColor:"#000",textShadowRadius:5}}>{label}</Text>
                </Pressable>)}
            </View> : <View style={{flexDirection:"row",justifyContent:"space-around",paddingVertical:6}}>
              {(["기록", "힌트", "조사", "소지품"] as const).map((k) =>
                k === "조사" && !sc.actions.some((a) => a.spot) ? null : (
                  <Pressable
                    key={k}
                    accessibilityRole="button"
                    accessibilityLabel={k === "조사" ? "조사할 곳" : k}
                    style={{
                      flex: 1,
                      minWidth: 48,
                      minHeight: 48,
                      alignItems: "center",
                      gap: 5,
                      paddingVertical: room ? 3 : 10,
                    }}
                    onPress={() => open(k)}
                  >
                    <Ionicons
                      name={
                        (
                          {
                            기록: "book-outline",
                            힌트: "bulb-outline",
                            조사: "search-outline",
                            소지품: "bag-handle-outline",
                          } as const
                        )[k]
                      }
                      color="#ffecd3"
                      size={21}
                    />
                    <Text
                      style={{
                        color: "#ffecd3",
                        fontSize: 14,
                        textAlign: "center",
                      }}
                    >
                      {k === "조사" ? "조사할 곳" : k}
                    </Text>
                  </Pressable>
                ),
              )}
            </View>}
            </>}
            {(phone || inbox) && (
              <Modal
                transparent
                animationType="fade"
                visible
                onRequestClose={dismissPhone}
              >
                <SafeAreaView
                  style={{ flex: 1, padding: 14, backgroundColor: "#0b191990" }}
                >
                  <View style={{flex: 1, justifyContent: "center", alignItems: "center"}}
                    onLayout={e => setSpace(e.nativeEvent.layout)}>
                  <View style={device}>
                  <AugustPhone
                    p={p}
                    close={dismissPhone}
                    mark={(patch) =>
                      update((old) => ({
                        ...old,
                        flags: { ...old.flags, ...patch },
                      }))
                    }
                  />
                  </View></View>
                </SafeAreaView>
              </Modal>
            )}
            <Modal
              transparent
              animationType="fade"
              visible={!!panel || !!lock}
              onRequestClose={() => {
                inspect(undefined);
                open("");
                say("");
              }}
            >
              <View
                style={{
                  flex: 1,
                  backgroundColor: lock?.digits ? "#07141540" : "#16100fc0",
                  justifyContent: "center",
                  padding: lock?.digits ? 10 : 20,
                }}
              >
                <Animated.View
                  style={{
                    transform: [{ translateX: shake }],
                    justifyContent: "center",
                    flex: 1,
                  }}
                >
                  <View onLayout={e => { if (lock?.digits) setSpace(e.nativeEvent.layout); }}
                    style={lock?.digits ? {flex: 1, justifyContent: "center"} : {maxHeight: "100%"}}>
                  {lock?.digits ? <View style={{...device,alignSelf:"center"}}>
                    <AugustLock digits={digits} now={clock(p)} error={note} cooldown={cooldown}
                      dial={value=>{cue("tap");say("");dial(value)}}
                      close={()=>{inspect(undefined); say("")}}
                      hint={()=>{
                        update(old=>({...old,flags:{...old.flags,birthHint:1}}));
                        inspect(undefined);say("");
                      }}
                      unlock={()=>act(lock)}/>
                  </View> : (
                      <View
                        style={{
                          backgroundColor: cream,
                          maxHeight: "100%",
                          padding: lock ? 10 : 20,
                          borderRadius: 22,
                        }}
                      >
                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
                          {text(lock?.label || panel, 21, true)}
                          {lock ? (
                            <>
                              {note ? text(note) : null}
                                <View
                                  style={{
                                    flexDirection: "row",
                                    justifyContent: "space-evenly",
                                  }}
                                >
                                  {digits.split("").map((d, i) => {
                                    const turn = (n: number) =>
                                      dial(
                                        digits.slice(0, i) +
                                          ((Number(d) + n + 10) % 10) +
                                          digits.slice(i + 1),
                                      );
                                    return (
                                      <View
                                        key={i}
                                        style={{ alignItems: "center" }}
                                      >
                                        {btn(
                                          "▲",
                                          () => turn(1),
                                          i + 1 + "번째 자리 " + d + " 올리기",
                                        )}
                                        {text(d, 28, true)}
                                        {btn(
                                          "▼",
                                          () => turn(-1),
                                          i + 1 + "번째 자리 " + d + " 내리기",
                                        )}
                                      </View>
                                    );
                                  })}
                                </View>
                              {btn(
                                "걸쇠 당기기",
                                () => act(lock),
                              )}
                            </>
                          ) : panel === "메뉴" ? (
                            <>
                              {props.controls}
                              {sc.tone && btn("기록", () => open("기록"))}
                              {btn("힌트", () => open("힌트"))}
                              {sc.actions.some((a) => a.spot) &&
                                btn("조사할 곳", () => open("조사"))}
                              {btn("저장하고 나가기", () => {
                                save(p);
                                props.leave();
                              })}
                            </>
                          ) : panel === "기록" ? (
                            text(sc.title + "\n\n" + sc.text)
                          ) : panel === "조사" ? (
                            sc.actions
                              .filter((a) => a.spot)
                              .map((a) =>
                                btn(a.label, () => {
                                  open("");
                                  act(a);
                                }),
                              )
                          ) : panel === "소지품" ? (
                            text(
                              p.items.join("  ·  ") ||
                                "아직 챙긴 물건이 없어요.",
                            )
                          ) : (
                            text(sc.hint)
                          )}
                          {btn("닫기", () => {
                            open("");
                            inspect(undefined);
                            say("");
                          })}
                        </ScrollView>
                      </View>
                    )}
                  </View>
                </Animated.View>
              </View>
            </Modal>
          </SafeAreaView>
        </LinearGradient>
      </ImageBackground>
    </Animated.View>
  );
}
