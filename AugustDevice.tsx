import React, {useState} from "react";
import {ImageBackground, Text, View, Pressable, ScrollView} from "react-native";
import {LinearGradient} from "expo-linear-gradient";
import {morningMessage} from "./August";

type BodyProps = {children:React.ReactNode; now:string; close:()=>void};
export function AugustDevice({children,now,close}:BodyProps){
  return <ImageBackground source={require("./aug31/casePhone.png")} resizeMode="contain" style={{flex:1,borderRadius:36,overflow:"hidden"}}>
    <View style={{position:"absolute",left:"6%",right:"6%",top:"9%",bottom:"11.3%",backgroundColor:"#111317",overflow:"hidden"}}>
      <View style={{flexDirection:"row",justifyContent:"space-between",paddingHorizontal:7,paddingVertical:4}}>
        {["SKT   3G",now,"◢   86%  ▮"].map(t=><Text key={t} style={{color:"white",fontSize:12}}>{t}</Text>)}
      </View>
      {children}
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="휴대폰 내려놓기" onPress={close}
      style={{position:"absolute",left:"28%",width:"44%",bottom:0,height:"11%"}}/>
  </ImageBackground>
}

type LockProps = {digits:string; dial:(v:string)=>void; close:()=>void; unlock:()=>void;
  hint:()=>void; error:string; cooldown:number; now:string;};
export function AugustLock({digits,dial,close,unlock,hint,error,cooldown,now}:LockProps){
  const [page,set]=useState("알림");
  const start=React.useRef(0);
  const white={color:"white",textAlign:"center" as const};
  const letters=["","ABC","DEF","GHI","JKL","MNO","PQRS","TUV","WXYZ"];
  return <AugustDevice now={now} close={close}>
    <ImageBackground source={require("./august.jpg")} style={{flex:1}}>
      <LinearGradient colors={["#0a1c3180","#11213175","#041423df"]} style={{flex:1}}>
        {page==="알림" ? <ScrollView contentContainerStyle={{flexGrow:1}}>
          <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} style={{width:46,height:42,justifyContent:"center"}}>
            <Text style={{...white,fontSize:22}}>×</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="암호 입력"
            onTouchStart={e=>{start.current=e.nativeEvent.pageY}}
            onTouchEnd={e=>{if(start.current-e.nativeEvent.pageY>30)set("입력")}}
            onPress={()=>set("입력")} style={{flexGrow:1,alignItems:"center",justifyContent:"space-between",paddingBottom:18,gap:12}}>
            <View><Text style={{...white,fontWeight:"600"}}>8월 31일</Text>
              <Text style={{...white,fontSize:46,fontWeight:"300"}}>{now}</Text></View>
            <View style={{width:"90%",borderColor:"#b5c5cf",borderWidth:1,borderRadius:5,overflow:"hidden",backgroundColor:"#121e2cf5",marginBottom:"8%"}}>
              <View style={{flexDirection:"row",justifyContent:"space-between",padding:7,backgroundColor:"#374e62"}}>
                <Text style={{color:"white",fontSize:12}}>✉  새 문자메시지 (1)</Text><Text style={{color:"white",fontSize:11}}>오전 9:12</Text>
              </View>
              <View style={{padding:10,gap:6}}><Text style={{color:"white",fontWeight:"bold"}}>엄마</Text>
              <Text style={{color:"white",fontSize:13,lineHeight:19}}>{morningMessage}</Text></View>
            </View>
            <View style={{alignItems:"center",gap:14}}><Text style={{...white,fontSize:12}}>위로 쓸어올려 열기</Text>
            <View style={{backgroundColor:"white",height:4,width:84,borderRadius:3}}/></View>
          </Pressable>
        </ScrollView> : page==="힌트" ?
          <View style={{flex:1,justifyContent:"center",paddingHorizontal:"8%"}}>
            <LinearGradient colors={["#405975","#132335"]} style={{padding:14,gap:19,borderRadius:8}}>
              <Text style={{...white,fontWeight:"bold"}}>비밀번호 힌트</Text>
              <Text style={{...white,lineHeight:21}}>내 생일!! 까먹지 말자 ㅋㅋ{"\n\n"}집 안을 둘러보며 생일을 찾아보자.</Text>
              <Pressable accessibilityRole="button" onPress={hint} style={{backgroundColor:"#dbe8da",borderRadius:5,padding:12}}>
                <Text style={{textAlign:"center"}}>확인</Text>
              </Pressable>
            </LinearGradient>
          </View> :
          <ScrollView contentContainerStyle={{flexGrow:1,justifyContent:"space-evenly",padding:9,gap:6}}>
            <Text style={{...white,fontSize:18}}>비밀번호 입력</Text>
            <Text style={{...white,letterSpacing:6,fontSize:21}}>{"●".repeat(digits.length)+"○".repeat(Math.max(0,4-digits.length))}</Text>
            {!!error && <View><Text style={{...white,fontSize:12}}>{cooldown?cooldown+"초 뒤 다시 시도해 주세요.":error}</Text>
            <Pressable accessibilityRole="button" onPress={()=>set("힌트")} style={{padding:10}}><Text style={{...white,textDecorationLine:"underline"}}>비밀번호 힌트 보기</Text></Pressable></View>}
            <View style={{flexDirection:"row",flexWrap:"wrap",justifyContent:"center"}}>
              {Array.from("123456789⌫0").map((d,i)=><Pressable key={d} accessibilityRole="button" accessibilityLabel={d}
                onPress={()=>dial(d==="⌫"?digits.slice(0,-1):(digits+d).slice(0,4))}
                style={{width:"30%",margin:"1%",minHeight:44}}>
                <LinearGradient colors={["#556677db","#11171fee"]} style={{flex:1,justifyContent:"center",borderWidth:1,borderColor:"#ffffff66",borderRadius:4}}>
                  <Text style={{...white,fontSize:18}}>{d}</Text>
                  {!!letters[i]&&<Text style={{...white,fontSize:9}}>{letters[i]}</Text>}
                </LinearGradient>
              </Pressable>)}
            </View>
            <View style={{flexDirection:"row",justifyContent:"space-between"}}>
              <Pressable accessibilityRole="button" onPress={unlock} style={{padding:12}}><Text style={white}>잠금 해제</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={close} style={{padding:12}}><Text style={white}>취소</Text></Pressable>
            </View>
          </ScrollView>}
      </LinearGradient>
    </ImageBackground>
  </AugustDevice>
}
