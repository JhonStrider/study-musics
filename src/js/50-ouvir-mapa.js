// ---------- Ouvir o mapa: o app toca o mapa (piano simples + clique) no BPM escolhido ----------
// Cada linha do mapa = 8 tempos (2 compassos de 4). "~n" = quantos tempos o acorde dura.
const MP={on:false,ctx:null,ev:[],i:0,t0:0,bpm:72,sec:-1,loop:false,click:true,piano:true,tm:null,taps:[],id:null,line:null};
function mpBpm(id){try{const v=+localStorage.getItem("ss-bpm-"+id);if(v)return v}catch(e){}const s=BANK[id];return s&&s.bpm||72}
function mpEvents(s,secSel){const ev=[];let t=0;
 s.s.forEach(([nm,,g],si)=>{if(secSel>=0&&si!=secSel)return;if(/→/.test(g))return;
  g.split(";").forEach((l,li)=>{l=l.trim();if(!l)return;
   if(/~\d/.test(l)){l.split(/\s+/).forEach(tk=>{const r=tk.match(/^(.*)~(\d+)$/);if(r&&isCh(r[1])){ev.push({t,d:+r[2],c:r[1],si,li});t+=+r[2]}})}
   else l.split("|").forEach(b=>{const cs=b.trim().split(/\s+/).filter(isCh);if(!cs.length){if(b.trim()=="%"&&ev.length){const p=ev[ev.length-1];ev.push({...p,t,d:4,si,li});t+=4}return}const d=4/cs.length;cs.forEach(c=>{ev.push({t,d,c,si,li});t+=d})})})});
 return{ev,len:t}}
// notas do acorde a partir do grau
function mpNotes(w,tonic){const r=w.match(/^(b|#)?(VII|VI|V|IV|III|II|I)(.*)$/);if(!r)return null;const root=md(tonic+RB[r[2]]+(r[1]=="b"?-1:r[1]=="#"?1:0));let q=r[3].replace(/\/.*/,"");
 let iv=/^m(?!aj)/.test(q)?[0,3,7]:/^°/.test(q)?[0,3,6]:/^4|sus/.test(q)?[0,5,7]:/^2/.test(q)?[0,2,7]:[0,4,7];
 if(/7M|maj/.test(q))iv.push(11);else if(/7/.test(q))iv.push(10);if(/9/.test(q))iv.push(14);
 const b=w.match(/\/((b|#)?(VII|VI|V|IV|III|II|I))/);const bass=b?md(tonic+RB[b[3]]+(b[2]=="b"?-1:b[2]=="#"?1:0)):root;return{root,iv,bass}}
function mpVoice(ctx,f,at,dur,vol,type){const o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();o.type=type;o.frequency.value=f;lp.type="lowpass";lp.frequency.value=2200;
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.01);g.gain.exponentialRampToValueAtTime(vol*.35,at+.4);g.gain.exponentialRampToValueAtTime(.0005,at+Math.max(.5,dur));
 o.connect(lp);lp.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+Math.max(.5,dur)+.05)}
function mpChord(ev,at,spb){const s=BANK[MP.id],tonic=md(I[s.o]+MP.d),n=mpNotes(ev.c,tonic);if(!n)return;const dur=ev.d*spb;
 if(MP.piano){const base=60;n.iv.forEach(x=>{let m=base+md(n.root-0)+x;while(m>71)m-=12;while(m<55)m+=12;mpVoice(MP.ctx,440*Math.pow(2,(m-69)/12),at,dur,.09,"triangle")});
  mpVoice(MP.ctx,440*Math.pow(2,(36+n.bass-69)/12),at,dur,.16,"sine")}}
function mpClick(at,acc){const ctx=MP.ctx,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=acc?1760:1100;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(acc?.4:.25,at+.002);g.gain.exponentialRampToValueAtTime(.001,at+.05);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.06)}
function mpStart(s,base){mpStop();const id=idOf(s);MP.id=id;MP.d=base+off;MP.bpm=mpBpm(id);const E=mpEvents(s,MP.sec);if(!E.ev.length)return;MP.ev=E.ev;MP.len=E.len;
 MP.ctx=MP.ctx||new (window.AudioContext||window.webkitAudioContext)();MP.ctx.resume();MP.on=true;MP.i=0;MP.b=0;const spb=60/MP.bpm;MP.t0=MP.ctx.currentTime+.15+(MP.click?4*spb:0);
 if(MP.click)for(let k=0;k<4;k++)mpClick(MP.ctx.currentTime+.15+k*spb,k==0);
 MP.tm=setInterval(mpTick,25);wakeOn();mpUI()}
function mpTick(){if(!MP.on)return;const ctx=MP.ctx,spb=60/MP.bpm,now=ctx.currentTime,ahead=now+.12;
 while(MP.i<MP.ev.length&&MP.t0+MP.ev[MP.i].t*spb<ahead){const e=MP.ev[MP.i];mpChord(e,MP.t0+e.t*spb,spb);MP.i++}
 while(MP.b<Math.ceil(MP.len)&&MP.t0+MP.b*spb<ahead){if(MP.click)mpClick(MP.t0+MP.b*spb,MP.b%4==0);MP.b++}
 // destaque da linha e do acorde que está soando
 const pos=(now-MP.t0)/spb;let cur=null;for(let k=Math.max(0,MP.i-6);k<MP.ev.length;k++){const e=MP.ev[k];if(e.t<=pos&&pos<e.t+e.d){cur=e;break}}
 if(cur&&cur!==MP.line){MP.line=cur;const sec=m.querySelectorAll(".grid .sec")[cur.si];m.querySelectorAll(".ln.play").forEach(x=>x.classList.remove("play"));
  const ln=sec?.querySelectorAll(".ln")[cur.li];if(ln){ln.classList.add("play");ln.scrollIntoView?.({block:"center",behavior:"smooth"})}
  const s=BANK[MP.id],sh=sharpOf(s,MP.d),nx=MP.ev[MP.ev.indexOf(cur)+1],nm=c=>{const ch=fromDeg(c,s.o,MP.d,sh),g=simple(c)+(isMinD(c)?"m":"");return mode==1?g:mode==2?ch+" · "+g:ch};
  const el=document.getElementById("mpNow");if(el)el.innerHTML='<b>'+esc(nm(cur.c))+'</b>'+(nx?' <span>depois: '+esc(nm(nx.c))+'</span>':'')}
 if(pos>=MP.len){if(MP.loop){MP.t0=MP.t0+MP.len*spb;MP.i=0;MP.b=0}else if(pos>=MP.len+.5)mpStop()}}
function mpStop(){MP.on=false;clearInterval(MP.tm);MP.line=null;m.querySelectorAll(".ln.play").forEach(x=>x.classList.remove("play"));mpUI()}
function mpUI(){const b=document.getElementById("mpGo");if(b)b.textContent=MP.on?"■ Parar":"▶ Ouvir o mapa";const n=document.getElementById("mpNow");if(n&&!MP.on)n.innerHTML=""}
function mpHTML(s){const id=idOf(s),bpm=mpBpm(id);if(MP.id!=id){MP.sec=-1}
 return '<div class="mpb"><button type="button" id="mpGo" class="go">'+(MP.on&&MP.id==id?"■ Parar":"▶ Ouvir o mapa")+'</button>'+
  '<button type="button" id="mpOpt" class="mpo" aria-label="Opções do Ouvir o mapa">'+bpm+' BPM ▾</button><span class="mpx"><span class="mpt"><button type="button" id="mpDn">−</button><b id="mpBpm">'+bpm+'</b> BPM<button type="button" id="mpUp">+</button><button type="button" id="mpTap">Toque no tempo</button></span>'+
  '<select id="mpSec" class="inp"><option value="-1">Tudo</option>'+s.s.map((x,i)=>'<option value="'+i+'"'+(MP.sec==i?' selected':'')+'>'+esc(x[0])+'</option>').join("")+'</select>'+
  '<label class="ajb"><input type="checkbox" id="mpLp"'+(MP.loop?' checked':'')+'> repetir</label><label class="ajb"><input type="checkbox" id="mpCk"'+(MP.click?' checked':'')+'> clique</label><label class="ajb"><input type="checkbox" id="mpPi"'+(MP.piano?' checked':'')+'> piano</label></span>'+
  '<span class="mpnow" id="mpNow"></span></div>'}
function mpBind(s,base){const id=idOf(s),$=i=>document.getElementById(i);if(!$("mpGo"))return;
 const setB=v=>{v=Math.max(30,Math.min(220,Math.round(v)));try{localStorage.setItem("ss-bpm-"+id,v)}catch(e){}
  if(MP.on&&MP.id==id){const ctx=MP.ctx,pos=(ctx.currentTime-MP.t0)*MP.bpm/60;MP.t0=ctx.currentTime-pos*60/v}MP.bpm=v;$("mpBpm").textContent=v;$("mpOpt").textContent=v+" BPM ▾"};
 $("mpOpt").onclick=()=>{const b=$("mpOpt").closest(".mpb");b.classList.toggle("open")};
 $("mpGo").onclick=()=>MP.on&&MP.id==id?mpStop():mpStart(s,base);
 $("mpDn").onclick=()=>setB(mpBpm(id)-2);$("mpUp").onclick=()=>setB(mpBpm(id)+2);
 $("mpTap").onclick=()=>{const t=performance.now();MP.taps=MP.taps.filter(x=>t-x<2500);MP.taps.push(t);if(MP.taps.length>=3){const d=(MP.taps[MP.taps.length-1]-MP.taps[0])/(MP.taps.length-1);setB(60000/d)}if(MP.taps.length>8)MP.taps.shift()};
 $("mpSec").onchange=e=>{MP.sec=+e.target.value;if(MP.on&&MP.id==id)mpStart(s,base)};
 $("mpLp").onchange=e=>MP.loop=e.target.checked;$("mpCk").onchange=e=>MP.click=e.target.checked;$("mpPi").onchange=e=>MP.piano=e.target.checked}
