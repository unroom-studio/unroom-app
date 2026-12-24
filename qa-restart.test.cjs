const test=require('node:test')
const assert=require('node:assert/strict')
const React=require('react')
const {act,create}=require('react-test-renderer')
const ts=require('typescript')
const fs=require('node:fs')
test('웹 QA · 확인창 없이 새로 시작하고 직전 저장으로 돌아간다',t=>{
  global.IS_REACT_ACT_ENVIRONMENT=true
  const old={room:'냇가',elapsed:385,flags:{read:1}}
  let data=JSON.stringify(old), tree
  Object.defineProperty(global,'localStorage',{configurable:true,value:{
    getItem:()=>data,setItem:(_,value)=>{data=value}
  }})
  t.after(()=>{if(tree)act(()=>tree.unmount());delete global.localStorage})
  const modules={
    react:React,'react-dom/client':{createRoot:()=>({render(el){tree=create(el)}})},
    '../Summer':{Summer:'game'},'../AugustEnd':{AugustEnd:'ending'},
    '../Prologue':{Prologue:'intro'},'../GameTypes':{fresh:room=>({room,elapsed:0})},
    './progress.cjs':require('./qa-web/progress.cjs')
  }
  const src=fs.readFileSync('./qa-web/entry.jsx','utf8')
  const js=ts.transpileModule(src,{compilerOptions:{
    module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true,target:ts.ScriptTarget.ES2022
  }}).outputText
  act(()=>{new Function('require','exports','document','confirm',js)(id=>modules[id],{},{getElementById:()=>null},()=>false)})
  const click=label=>act(()=>tree.root.findAllByType('button').find(b=>b.children.join('').startsWith(label)).props.onClick())
  const props=kind=>tree.root.findByType(kind).props
  click('그때로 돌아가기')
  act(()=>props('intro').leave())
  assert.deepEqual(JSON.parse(data),old)
  click('그때로 돌아가기')
  act(()=>props('intro').start())
  assert.equal(props('game').initial.room,'작은 방')
  act(()=>props('game').save({room:'주방'}))
  act(()=>props('game').leave())
  click('이전 기록 이어하기')
  assert.deepEqual(props('game').initial,old)
  assert.equal(JSON.parse(data).previous.room,'주방')
})
