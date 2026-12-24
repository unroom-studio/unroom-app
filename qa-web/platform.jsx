import React from "react"
import {View,Text} from "react-native"
import glyphs from "../node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json"
import font from "../node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"
const sheet=document.createElement('style')
sheet.textContent='@font-face{font-family:Ionicons;src:url("'+font+'")}'
document.head.append(sheet)
export function Ionicons({name,size,color,style}){return <Text style={[{fontFamily:'Ionicons',fontSize:size,color},style]}>{String.fromCodePoint(glyphs[name]||9675)}</Text>}
export const SafeAreaView=View,StatusBar=()=>null
export const useAudioPlayer=()=>React.useRef({pause(){},play(){},seekTo:async()=>{}}).current
export const ImpactFeedbackStyle={},selectionAsync=async()=>{},impactAsync=selectionAsync
export function LinearGradient({colors,style,children,locations,pointerEvents}){
return <View style={style} pointerEvents={pointerEvents}><div style={{position:'absolute',inset:0,borderRadius:'inherit',pointerEvents:'none',background:'linear-gradient('+colors.map((c,i)=>c+(locations?' '+locations[i]*100+'%':'')).join(',')+')'}}/>{children}</View>
}
