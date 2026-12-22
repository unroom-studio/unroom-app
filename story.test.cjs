// Run game logic on Node without mounting the native UI.
const ts = require('typescript');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const test = require('node:test');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>{
 const src=fs.readFileSync(file,'utf8');
 const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 mod._compile(js,file);
};
require.extensions['.jpg']=(m,file)=>{assert.ok(fs.statSync(file).size>1024,file);m.exports=1};
require.cache[require.resolve('./Player.tsx')]={exports:{Player:()=>null}};
const {fresh}=require('./GameTypes.ts'),{step}=require('./Story.ts');
function play(story,room){
 let p=fresh(room);
 return {get state(){return p},scene:()=>story(p),tap(...labels){
 for(const label of labels){
 const [name,code]=label.split(':');
 const a=story(p).actions.find(t=>t.label===name||t.label.startsWith(name));
 assert.ok(a,p.room+' / '+label);
 p=JSON.parse(JSON.stringify(step(p,a,code).p));
 }
 }};
}
const {sugarStory}=require('./Sugar.tsx');
for(const [last,title] of [['그대로 떠난다','굳어 버린 약속'],['과자를 남긴다','집으로 돌아가는 길'],['이야기를 적는다','이야기가 된 손님'],['작은 집을 짓는다','작은 과자집']]){
 test(title,()=>{
 const x=play(sugarStory,'숲');
 x.tap('흰 조약돌','숲길','문');assert.equal(x.state.room,'과자집');
 x.tap('딸기','문','계약서','커튼','2 ·','3 ·','3 ·','잠금쇠','거실','찻상','별','서랍','달','잎','별','서랍','찬장','딸기','딸기','민트','솥','60','80','40','은거울','달 돌','달 돌','달 돌','달 돌','서랍','금형','달빛 선반','정원 문','좌하','모이통','온실','별 화분','제과실','1','4','2','5','3','6','체리','계약서 뒤집기',last);
 assert.equal(x.scene().actions[0].finish,title);
 });
}
