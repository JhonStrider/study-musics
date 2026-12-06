const fs=require("fs"),ROOT=require("path").resolve(__dirname,"..");const orig=fs.readFileSync(ROOT+"/src/js/80-tom.js","utf8");
const md=x=>((x%12)+12)%12,R=["I","bII","II","bIII","III","IV","#IV","V","bVI","VI","bVII","VII"];
const grab=(src,start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
let code="";
for(const l of orig.split("\n")){if(/KMAJ=|KMIN=|^function corr|^const corr|^function keysFromChroma/.test(l.trim()))code+=l+"\n"}
const aj=fs.readFileSync(ROOT+"/src/js/30-ajuste.js","utf8");code+=grab(aj,"const QT=","const isMinD")+grab(aj,"function diaQ","function detectChord");
code+=fs.readFileSync(ROOT+"/src/js/40-estudio-analise.js","utf8");
code=code.replace(/^const /gm,"var ").replace(/^let /gm,"var ");
eval(code+";global.stAnalyze=stAnalyze;");
// synth: progression in G at given bpm, beats with click, chords change on bar lines (with one mid-bar change)
const sr=44100,bpm=+process.argv[2]||76,beat=60/bpm,NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11,"F#":6};
const prog=[["G",["G","B","D"],"G"],["D",["D","F#","A"],"F#"],["Em",["E","G","B"],"E"],["C",["C","E","G"],"C"]];// 1 bar each (4 beats)
const bars=24,N=Math.floor(bars*4*beat*sr)+sr,L=new Float32Array(N);
const f=(n,o)=>440*Math.pow(2,(NN[n]-9)/12+o);
for(let b=0;b<bars;b++){const [nm,tones,bass]=prog[b%4];for(let k=0;k<4;k++){const t0=Math.floor((b*4+k)*beat*sr);
  const fr=[...tones.map(n=>f(n,0)),f(bass,-2)];
  for(let i=0;i<beat*sr&&t0+i<N;i++){const t=i/sr,env=Math.exp(-t*2.5);let s=0;fr.forEach((q,j)=>{s+=(j==3?0.5:0.25)*(Math.sin(2*Math.PI*q*t)+.4*Math.sin(4*Math.PI*q*t)+.2*Math.sin(6*Math.PI*q*t))});
   L[t0+i]+=s*env*0.3; if(i<sr*0.03)L[t0+i]+=(Math.random()*2-1)*0.5*Math.exp(-i/(sr*0.005))*(k==0?1:0.6)}}}
for(let i=0;i<N;i++)L[i]+=(Math.random()*2-1)*0.01;
const KN=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
(async()=>{const t=Date.now();const r=await stAnalyze([L,L],sr);console.log("ms",Date.now()-t,"bpm",r.bpm,"(real",bpm+")","key",KN[r.key.t]+(r.key.mi?"m":""),"phase",r.phase,"beats",r.beats.length,"first",r.beats.slice(0,3).map(x=>x.toFixed(2)));
 const lab=r.ch.map(([a,q,b])=>KN[a]+q+(b>=0?"/"+KN[b]:""));let s="";for(let i=r.phase;i<Math.min(lab.length,r.phase+32);i+=4)s+="| "+lab.slice(i,i+4).join(" ")+" ";console.log(s);
 // beat accuracy
 let err=0;r.beats.forEach(b=>{const k=Math.round(b/beat);err+=Math.abs(b-k*beat)});console.log("mean beat err ms",(1000*err/r.beats.length).toFixed(1))})();
setTimeout(async()=>{const {x,sr:s2}=stMono([L,L],sr);const C=await stChroma(x,s2);const f0=Math.round((4*beat+0.3)*s2/1024);console.log("bass D bar",Array.from(C.bs[f0]).map(v=>v.toFixed(1)).join(" "));console.log("ch D bar",Array.from(C.ch[f0]).map(v=>v.toFixed(1)).join(" "))},3000);
