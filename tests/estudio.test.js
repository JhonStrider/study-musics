const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");
const errs=[],opened=[];
// synthetic audio
const sr=44100,bpm=76,beat=60/bpm,NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11,"F#":6};
const prog=[["G",["G","B","D"],"G"],["D",["D","F#","A"],"F#"],["Em",["E","G","B"],"E"],["C",["C","E","G"],"C"]];
const bars=16,N=Math.floor(bars*4*beat*sr)+sr,L=new Float32Array(N);const f=(n,o)=>440*Math.pow(2,(NN[n]-9)/12+o);
for(let b=0;b<bars;b++){const [nm,tones,bass]=prog[b%4];for(let k=0;k<4;k++){const t0=Math.floor((b*4+k+0.5)*beat*sr);const fr=[...tones.map(n=>f(n,0)),f(bass,-2)];
 for(let i=0;i<beat*sr&&t0+i<N;i++){const t=i/sr,env=Math.exp(-t*2.5);let s=0;fr.forEach((q,j)=>{s+=(j==3?.5:.25)*(Math.sin(2*Math.PI*q*t)+.4*Math.sin(4*Math.PI*q*t))});L[t0+i]+=s*env*.3;if(i<sr*.03)L[t0+i]+=(Math.random()*2-1)*.5*Math.exp(-i/(sr*.005))}}}
const R2=L.map((v,i)=>v*0.9);
const node=()=>({connect(){},disconnect(){},start(){},stop(){},frequency:{value:0},type:"",gain:{value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}});
class FakeCtx{constructor(){this.currentTime=0;this.sampleRate=44100;this.destination={}}resume(){return Promise.resolve()}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}
 createBuffer(c,l,r){const d=[new Float32Array(l),new Float32Array(l)];return{numberOfChannels:c,length:l,sampleRate:r,duration:l/r,getChannelData:i=>d[i]}}
 decodeAudioData(ab){return Promise.resolve({numberOfChannels:2,length:N,sampleRate:sr,duration:N/sr,getChannelData:i=>i?R2:L})}}
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#estudio",beforeParse(w){w.fetch=(u)=>u.startsWith("https://lrclib")?Promise.resolve({ok:true,status:200,json:()=>Promise.resolve([])}):Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.open=u=>opened.push(decodeURIComponent(u));w.AudioContext=FakeCtx;
 w.navigator.clipboard={writeText:t=>{w.__clip=t;return Promise.resolve()}};}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s);
setTimeout(async()=>{
 console.log("tab on",t('#tabs [data-v="estudar"]').className,"| intro:",!!t(".stl"));
 const inp=t("#stF");const file=new w.File([new Uint8Array(10)],"Teste Música.mp3");Object.defineProperty(inp,"files",{value:[file]});inp.dispatchEvent(new w.Event("change"));
 await new Promise(r=>setTimeout(r,8000));
 console.log("errs",errs.slice(0,3),"m:",t("#m").textContent.slice(0,200));
 console.log("bpm",t(".bpm")?.textContent,"| tom",t(".stc b")?.textContent,"| key sel",t("#stK")?.selectedOptions[0].textContent);
 console.log("grid:",[...d.querySelectorAll("#stG .ln")].slice(0,4).map(l=>l.textContent).join(" / "));
 t("#mode").click();console.log("graus:",[...d.querySelectorAll("#stG .ln")].slice(0,2).map(l=>[...l.querySelectorAll(".bar")].map(b=>b.textContent).join("|")).join(" / "));
 t("#stPm").click();d.querySelector("#stPn").value="Refrão";t("#stSk").value=500;t("#stSk").dispatchEvent(new w.Event("input"));t("#stPm").click();console.log("marks",[...d.querySelectorAll(".stmk [data-go]")].map(b=>b.textContent));
 t("#stCp").click();await new Promise(r=>setTimeout(r,50));console.log("mapa:\n"+w.__clip);
 t("#stLs").click();const bs=d.querySelectorAll("#stG .bar");bs[1].click();bs[2].click();console.log("loop btn",t("#stLa").textContent,t("#stLb").textContent,d.querySelectorAll("#stG .bar.lp").length);
 t("#stPu").click();t("#stPu").click();console.log("tom +2:",t(".stc:nth-child(2) b").textContent);t("#mode").click();t("#mode").click();console.log("chords +2:",d.querySelector("#stG .ln").textContent);
 t("#stD").click();console.log("x2 bpm",t(".bpm").textContent);t("#stH").click();console.log("/2 bpm",t(".bpm").textContent);
 // map player on a song
 t('#tabs [data-v="bank"]').click();const q=t("#q");q.value="quao formoso";q.dispatchEvent(new w.Event("input"));t(".card").click();
 t("#smBtn").click();d.querySelector('.mlist [data-k="mp"]').click();console.log("mp bar",!!t(".mpb"),t("#mpBpm").textContent);t("#mpUp").click();console.log("bpm+",t("#mpBpm").textContent);t("#mpGo").click();console.log("playing btn",t("#mpGo").textContent);
 console.log("errs",errs);process.exit(0)},900);
