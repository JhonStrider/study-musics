const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");const errs=[],opened=[];let played=0;
const node=()=>({connect(){},disconnect(){},start(){played++},stop(){},frequency:{value:0},type:"",gain:{value:1,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}}});
class FakeCtx{constructor(){this.currentTime=0;this.sampleRate=44100;this.destination={}}resume(){return Promise.resolve()}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}}
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#percepcao",beforeParse(w){w.fetch=(u)=>u.startsWith("https://lrclib")?Promise.resolve({ok:true,status:200,json:()=>Promise.resolve([])}):Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.open=u=>opened.push(decodeURIComponent(u));w.AudioContext=FakeCtx}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{
 console.log("home:",t(".pmrk b").textContent,"| tracks",d.querySelectorAll(".pmtrack").length,"| open lvls",d.querySelectorAll(".pmlv button:not([disabled])").length,"| ach",d.querySelectorAll(".pmachs div").length);
 // play acordes nivel 1: answer by peeking: correct answer unknown -> click options; we cheat by trying all? Instead answer first option each time and count
 d.querySelector('.pmlv button[data-t="0"][data-l="0"]').click();await sleep(300);console.log("round:",t(".pmt b").textContent,"| opts",[...d.querySelectorAll(".pmopts b")].map(b=>b.textContent).join(","),"| played>0",played>0);
 for(let i=0;i<10;i++){const b=d.querySelector(".pmopts button");b.click();await sleep(50);const nx=t("#pmNx");if(nx){if(i==0)console.log("wrong fb:",t(".pmfb").textContent,"cmp",!!t("#pmHa"),!!t("#pmHb"));nx.click()}else await sleep(1200)}
 await sleep(200);console.log("end:",t(".pmend h2")?.textContent,t(".pmgain")?.textContent,"stars",d.querySelectorAll(".pmstars .on").length,[...d.querySelectorAll(".pmach")].map(x=>x.textContent));
 t("#pmHm").click();console.log("home xp",t(".pmrk span").textContent,"streak",t(".pmst .big").textContent,"meta",d.querySelectorAll(".pmst .big")[1].textContent);
 // ditado: unlock by forcing state
 const st=JSON.parse(w.localStorage.getItem("ss-pm"));st.best.prog={0:2,1:2,2:2};w.localStorage.setItem("ss-pm",JSON.stringify(st));
 console.log("prog lvl4 locked in current view?",d.querySelector('.pmlv button[data-t="1"][data-l="3"]').disabled);
 // daily
 t("#pmDy").click();await sleep(200);console.log("daily title",t(".pmt b").textContent,"q",t(".pmq").textContent.slice(0,40));
 for(let i=0;i<10;i++){const q=t(".pmslots");if(q){for(let k=0;k<4;k++)d.querySelector(".pmopts button[data-d]").click()}else d.querySelector(".pmopts button").click();await sleep(30);const nx=t("#pmNx");if(nx)nx.click();else await sleep(1200)}
 await sleep(100);console.log("daily end",t(".pmgain")?.textContent,[...d.querySelectorAll(".pmach")].map(x=>x.textContent));
 // keyboard
 t("#pmHm").click();d.querySelector('.pmlv button[data-t="4"][data-l="0"]').click();await sleep(200);d.body.dispatchEvent(new w.KeyboardEvent("keydown",{key:"2",bubbles:true}));await sleep(50);console.log("key answered",!!t(".pmfb"),"intervals opts",[...d.querySelectorAll(".pmopts b")].map(b=>b.textContent).join(","));
 t("#pmX").click();t("#pmSh").click();console.log(opened.at(-1));
 console.log("errs",errs);process.exit(0)},900);
