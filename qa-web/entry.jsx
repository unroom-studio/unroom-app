import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Summer} from '../Summer'
import {Prologue} from '../Prologue'
import {AugustEnd} from '../AugustEnd'
import {fresh} from '../GameTypes'
import progress from './progress.cjs'
function App(){
 const [page,set]=useState(typeof location!=='undefined'&&new URLSearchParams(location.search).has('play')?'start':'menu'),[initial,seed]=useState(),[seconds,time]=useState(0)
 const current=useRef(null),practice=useRef(false)
 const [error,warn]=useState(false)
 function save(p, restart=false){
   current.current=p
   if(practice.current)return
   try{progress.save(p,restart)}catch{warn(true)}
 }
 function home(){set('menu')}
 function play(p,test=false,restart=false){
   practice.current=test
   seed(p)
   save(p,restart)
   set('play')
 }
 function start(){play(fresh('작은 방'),false,true)}
 if(page==='start')return <Prologue id="summer" leave={home} start={start} settings={home}/>
 if(page==='play')return <Summer initial={initial} save={save} leave={home} motion sound={false} music={false} vibration={false} finish={(_,s)=>{time(s);set('end')}}/>
 if(page==='end')return <AugustEnd snapshot={current.current} seconds={seconds} replay={start} home={home}/>
 const {current:last,previous}=progress.load()
 return <main><small>UNROOM　 /　개발 QA</small><h1>8월 31일</h1>
 {last?.room&&<button onClick={()=>play(last)}>이어하기 · {last.room}</button>}
 <button onClick={()=>set('start')}>그때로 돌아가기</button>
 {previous?.room&&<button onClick={()=>play(previous,false,true)}>이전 기록 이어하기 · {previous.room}</button>}
 {error&&<p role="alert">기록을 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.</p>}
 <h3>장면 바로 확인</h3><section>{['작은 방','간식 고르기','평상의 고양이','정류장','아지트','차 안'].map(room=><button key={room} onClick={()=>play({...fresh(room),flags:{read:1,...(room==='차 안'?{school:1,meet:1,shelter:1,pack:3,called:1}:{})}},true)}>{room}</button>)}</section>
 <p>연락처는 작은 방에서 휴대폰 → 전화 → 연락처 순서로 확인해 주세요. 장면 바로 확인은 진행 기록에 저장되지 않아요.</p>
 <small>웹 테스트에서는 소리와 진동이 꺼져 있어요.</small></main>
}
createRoot(document.getElementById('root')).render(<App/>)
