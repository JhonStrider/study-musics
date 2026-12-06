const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");const html=fs.readFileSync(ROOT+"/index.html","utf8");const errs=[];
const node=()=>({connect(){},disconnect(){},start(){},stop(){},frequency:{value:0},type:"",gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}}});
class FakeCtx{constructor(){this.currentTime=0;this.destination={}}resume(){return Promise.resolve()}createGain(){return node()}createOscillator(){return node()}}
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#percepcao",beforeParse(w){w.fetch=(u)=>Promise.resolve({ok:true,status:200,json:()=>Promise.resolve(u.startsWith("http")?[]:JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});w.scrollTo=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.AudioContext=FakeCtx;
 w.localStorage.setItem("ss-pm",JSON.stringify({xp:0,best:{prog:{0:2,1:2,2:2}},days:{},streak:0,last:"",ach:[],ok:0,cmax:0,dd:""}))}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{const b=d.querySelector('.pmlv button[data-t="1"][data-l="3"]');console.log("unlocked",!b.disabled);b.click();await sleep(200);
 console.log("slots",[...d.querySelectorAll(".pmslots span")].map(s=>s.textContent).join(" "),"btns",d.querySelectorAll(".pmopts [data-d]").length);
 ["1","5"].forEach(x=>d.querySelector('.pmopts [data-d="'+x+'"]').click());console.log("after 2",[...d.querySelectorAll(".pmslots span")].map(s=>s.textContent).join(" "));t("#pmUndo").click();
 ["5","6","4"].forEach(x=>d.querySelector('.pmopts [data-d="'+x+'"]').click());await sleep(50);console.log("result",[...d.querySelectorAll(".pmslots span")].map(s=>s.textContent+(s.className?"("+s.className+")":"")).join(" "),"|",t(".pmfb").textContent);
 console.log("errs",errs);process.exit(0)},900);
