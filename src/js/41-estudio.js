// ---------- Estúdio: ferramentas de treino sobre um arquivo de áudio ----------
// Velocidade sem mudar o tom e mudança de tom: SoundTouchJS (vendor/soundtouch.js, LGPL-2.1).
const ST={buf:null,bufV:null,name:"",fk:"",an:null,sh:null,ctx:null,gain:null,playing:false,pos:0,tempo:1,pitch:0,met:false,cnt:false,loop:null,lsel:null,mk:[],voz:false,linked:null,busy:-1,msg:"",kt:null,lastB:0,cbar:-1};
let STmod=null;try{ST.mo=+localStorage.getItem("ss-st-mo")||0}catch(e){ST.mo=0}
const stKN=t=>KEYS[md(t)];
async function stLib(){if(!STmod)STmod=await import("./vendor/soundtouch.js");return STmod}
function stCtx(){if(!ST.ctx){ST.ctx=new (window.AudioContext||window.webkitAudioContext)();ST.gain=ST.ctx.createGain();ST.gain.connect(ST.ctx.destination)}return ST.ctx}
const stFmt=t=>{t=Math.max(0,t||0);return Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0")};
function stSaveCache(){if(!ST.fk||!ST.an)return;try{localStorage.setItem("ss-st-"+ST.fk,JSON.stringify({an:ST.an,mk:ST.mk,kt:ST.kt,linked:ST.linked}))}catch(e){}}
async function stLoad(file){stStop();ST.name=file.name.replace(/\.[^.]+$/,"");ST.fk=file.name+"|"+file.size;ST.buf=null;ST.bufV=null;ST.an=null;ST.mk=[];ST.loop=null;ST.pos=0;ST.pitch=0;ST.tempo=1;ST.voz=false;ST.kt=null;ST.linked=null;ST.msg="";ST.busy=0;stView();
 try{const ctx=stCtx(),ab=await (file.arrayBuffer?file.arrayBuffer():new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsArrayBuffer(file)}));ST.buf=await new Promise((res,rej)=>{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)})}
 catch(e){ST.busy=-1;ST.msg="Não consegui abrir esse arquivo. Tente MP3, M4A ou WAV.";stView();return}
 ST.busy=.02;stView();
 let c=null;try{c=JSON.parse(localStorage.getItem("ss-st-"+ST.fk)||"null")}catch(e){}
 if(c&&c.an){ST.an=c.an;ST.mk=c.mk||[];ST.kt=c.kt??null;ST.linked=c.linked||null;ST.busy=-1;stView();return}
 const chs=[];for(let i=0;i<ST.buf.numberOfChannels;i++)chs.push(ST.buf.getChannelData(i));
 try{ST.an=await stAnalyze(chs,ST.buf.sampleRate,p=>{ST.busy=p;const b=document.getElementById("stPr");if(b)b.style.width=Math.round(p*100)+"%"});ST.an.beats=ST.an.beats.map(x=>Math.round(x*1000)/1000)}
 catch(e){ST.msg="A análise falhou ("+e.message+"). O player continua funcionando."}
 ST.busy=-1;stSaveCache();stView()}
// voz no centro: esquerda menos direita (tira o que está no meio: geralmente a voz, mas também baixo e bumbo)
function stVoz(){if(ST.bufV)return ST.bufV;const b=ST.buf;if(b.numberOfChannels<2)return null;const ctx=stCtx(),o=ctx.createBuffer(2,b.length,b.sampleRate),L=b.getChannelData(0),R=b.getChannelData(1),A=o.getChannelData(0),B=o.getChannelData(1);
 for(let i=0;i<b.length;i++){const s=(L[i]-R[i])*.9;A[i]=s;B[i]=s}ST.bufV=o;return o}
async function stMake(){const {PitchShifter}=await stLib(),ctx=stCtx();if(ST.sh){try{ST.sh.disconnect()}catch(e){}try{ST.sh.off()}catch(e){}}
 const b=ST.voz&&stVoz()||ST.buf;ST.sh=new PitchShifter(ctx,b,2048,()=>{if(ST.playing){stPause();ST.pos=0;stSeek(0);stView()}});
 ST.sh.tempo=ST.tempo;ST.sh.pitchSemitones=ST.pitch;ST.sh.percentagePlayed=ST.pos/ST.buf.duration;ST.sh.on("play",d=>{ST.pos=d.timePlayed;stOnPos()})}
async function stPlay(){if(!ST.buf)return;const ctx=stCtx();await ctx.resume();if(!ST.sh)await stMake();
 const go=()=>{ST.sh.connect(ST.gain);ST.playing=true;stBtn()};ST.lastB=stBeatIdx(ST.pos);
 if(ST.cnt&&ST.an){const iv=60/(ST.an.bpm*ST.tempo),t0=ctx.currentTime+.08;for(let k=0;k<4;k++)stClick(t0+k*iv,k==0);ST.playing=true;stBtn();setTimeout(()=>{if(ST.playing)go()},Math.round((4*iv+.08)*1000)-60)}else go();wakeOn()}
function stPause(){if(ST.sh)try{ST.sh.disconnect()}catch(e){}ST.playing=false;stBtn()}
function stStop(){stPause();if(ST.sh){try{ST.sh.off()}catch(e){}ST.sh=null}}
function stSeek(t){t=Math.max(0,Math.min(t,(ST.buf?.duration||0)-.05));ST.pos=t;if(ST.sh)ST.sh.percentagePlayed=t/ST.buf.duration;ST.lastB=stBeatIdx(t);stOnPos(true)}
function stBeatIdx(t){const b=ST.an?.beats||[];let lo=0,hi=b.length;while(lo<hi){const m=(lo+hi)>>1;if(b[m]<t)lo=m+1;else hi=m}return lo}
function stClick(at,acc){const ctx=ST.ctx,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=acc?1760:1100;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(acc?.55:.35,at+.002);g.gain.exponentialRampToValueAtTime(.001,at+.05);o.connect(g);g.connect(ST.ctx.destination);o.start(at);o.stop(at+.06)}
function stOnPos(force){const t=ST.pos;
 if(ST.loop&&ST.playing&&t>=ST.loop[1]){stSeek(ST.loop[0]);return}
 if(ST.met&&ST.playing&&ST.an&&ST.ctx){const lat=2048/ST.ctx.sampleRate+(ST.ctx.outputLatency||ST.ctx.baseLatency||.02)+.06+ST.mo/1000,h=t-lat*ST.tempo,b=ST.an.beats,now=ST.ctx.currentTime;
  while(ST.lastB<b.length&&b[ST.lastB]<h)ST.lastB++;
  while(ST.lastB<b.length&&(b[ST.lastB]-h)/ST.tempo<.16){const i=ST.lastB;stClick(now+(b[i]-h)/ST.tempo,(i-ST.an.phase)%4==0);ST.lastB++}}
 const tm=document.getElementById("stT");if(tm)tm.textContent=stFmt(t);const sk=document.getElementById("stSk");if(sk&&!sk.matches(":active"))sk.value=Math.round(1000*t/(ST.buf?.duration||1));
 if(ST.an){const bi=stBeatIdx(t+.02)-1,bar=bi<ST.an.phase?-1:Math.floor((bi-ST.an.phase)/4);if(bar!=ST.cbar||force){const g=document.getElementById("stG");if(g){g.querySelector(".bar.now")?.classList.remove("now");const e=g.querySelector('.bar[data-bar="'+bar+'"]');if(e){e.classList.add("now");if(ST.playing&&ST.follow!==false)e.scrollIntoView?.({block:"nearest",behavior:"smooth"})}}ST.cbar=bar;
  const pr=document.getElementById("stNow");if(pr&&bi>=0)pr.textContent=stChName(bi)}}
 const mi=document.getElementById("stMini");if(mi)mi.querySelector("span").textContent=ST.name+" · "+stFmt(t)}
function stBtn(){const b=document.getElementById("stPl");if(b)b.textContent=ST.playing?"⏸ Pausar":"▶ Tocar";stMini()}
function stMini(){let el=document.getElementById("stMini");if(!el){el=document.createElement("div");el.id="stMini";el.innerHTML='<button type="button"></button><span></span>';document.body.appendChild(el);el.querySelector("button").onclick=()=>ST.playing?stPause():stPlay();el.querySelector("span").onclick=()=>{view="studio";if(kOn)toggleK(false,true);render()}}
 el.hidden=!(ST.buf&&view!="studio"&&(ST.playing||ST.pos>0));el.querySelector("button").textContent=ST.playing?"⏸":"▶";el.querySelector("span").textContent=ST.name+" · "+stFmt(ST.pos)}
// acordes: grau relativo ao tom (detectado ou escolhido), nome no tom que está tocando (com a mudança de tom)
function stTon(){const k=ST.kt??(ST.an?ST.an.key.t*2+ST.an.key.mi:0);return{t:k>>1,mi:k&1}}
function stDeg(i){const c=ST.an.ch[i];if(!c)return"";const K=stTon();return R[md(c[0]-K.t)]+(K.mi&&c[1]=="m"&&md(c[0]-K.t)==0?"m":c[1])+(c[2]>=0?"/"+R[md(c[2]-K.t)]:"")}
function stChName(i){const K=stTon(),dg=stDeg(i),o=stKN(K.t),sh=[7,2,9,4,11,6,1].includes(md(K.t+ST.pitch+(K.mi?3:0)));const c=fromDeg(dg,o,ST.pitch,sh),g=simple(dg)+(isMinD(dg)?"m":"");return mode==1?g:mode==2?c+" · "+g:c}
function stGrid(){const A=ST.an,n=A.beats.length,ph=A.phase,bars=[];
 for(let s=ph-4*Math.ceil(ph/4);s<n;s+=4){const bi=bars.length-(ph>0?1:0);const it=[];for(let k=s;k<s+4;k++){if(k<0||k>=n)continue;const d=stDeg(k);if(!it.length||it[it.length-1].d!=d)it.push({d,i:k})}bars.push({bar:bi,s,it})}
 let h='',line=[];bars.forEach((B,j)=>{line.push(B);if(line.length==2||j==bars.length-1){h+='<div class="ln">'+line.map(B=>'<span class="bar'+(ST.loop&&A.beats[Math.max(0,B.s)]>=ST.loop[0]-.01&&A.beats[Math.max(0,B.s)]<ST.loop[1]-.01?" lp":"")+'" data-bar="'+B.bar+'" data-s="'+Math.max(0,B.s)+'">'+(B.it.length?B.it.map(x=>'<span class="c">'+esc(stChName(x.i))+'</span>').join(""):'<span class="x">·</span>')+'</span>').join("")+'</div>';line=[]}});
 return h}
// mapa no formato do banco: 8 tempos por linha, ~n = tempos de cada acorde
function stMapa(a,b){const A=ST.an,n=A.beats.length,ph=A.phase,lines=[];let s=ph;
 if(a!=null){s=stBeatIdx(a);s=Math.max(0,s-((s-ph)%4+4)%4)}const end=b!=null?stBeatIdx(b):n;
 for(;s<end;s+=8){const run=[];for(let k=s;k<s+8;k++){const d=k<0||k>=end?null:stDeg(k);if(run.length&&run[run.length-1].d==d)run[run.length-1].w++;else run.push({d,w:1})}
  const body=run.filter(r=>r.d);if(body.reduce((a,r)=>a+r.w,0)<3)continue;lines.push(body.map(r=>r.d+"~"+r.w).join(" "))}
 // linhas iguais seguidas viram uma só com repetição
 const out=[];lines.forEach(l=>{const p=out[out.length-1];if(p&&p.l==l)p.n++;else out.push({l,n:1})});
 return out.map(o=>o.l+(o.n>1?" (×"+o.n+")":"")).join(" ; ")}
function stMapaTxt(){const mk=ST.mk.slice().sort((a,b)=>a.t-b.t);if(!mk.length)return"Música: "+stMapa();
 return mk.map((m,i)=>m.n+": "+stMapa(m.t,mk[i+1]?mk[i+1].t:null)).join("\n")}
const STPARTS=["Intro","Verso","Pré-Refrão","Refrão","Ponte","Solo","Interlúdio","Final"];
function stView(){if(view!="studio")return;
 sub.innerHTML='<label class="filebtn">'+(ST.buf?'Trocar música':'Escolher música')+'<input type="file" id="stF" accept="audio/*,video/*,.mp3,.m4a,.wav,.aac" hidden></label>'+(ST.buf?'<b class="stn">'+esc(ST.name)+'</b><button id="stLk">'+(ST.linked&&BANK[ST.linked]?'Mapa: '+esc(BANK[ST.linked].t):'Ligar ao mapa do banco')+'</button>':'');
 set.hidden=true;document.querySelector("nav.pg").hidden=true;hs("#estudio");
 const f=document.getElementById("stF");f.onchange=()=>{if(f.files[0])stLoad(f.files[0])};
 const lk=document.getElementById("stLk");if(lk)lk.onclick=()=>{if(ST.linked&&BANK[ST.linked]){bid=ST.linked;view="song";render();scrollTo(0,0)}else picker(id=>{ST.linked=id;const s=BANK[id];if(s&&s.o&&ST.an){const K=stTon();if(!!s.mi!=!!K.mi)ST.kt=s.mi?md(K.t+9)*2+1:md(K.t+3)*2}stSaveCache();stView()},true,"Qual música do banco é esta?")};
 if(!ST.buf){m.innerHTML='<div class="head"><div><h2>Estúdio '+BETA+'</h2><div class="meta">Ferramentas de treino em cima da gravação.</div></div></div>'+(ST.msg?'<p class="note warnt">'+esc(ST.msg)+'</p>':'')+(ST.busy>=0?'<div class="stprog"><i id="stPr"></i></div><p class="meta">Abrindo o arquivo…</p>':'')+
  '<p class="note">Toque em <b>Escolher música</b> e pegue um arquivo de áudio (MP3, M4A, WAV) do app Arquivos. Tudo roda aqui no aparelho; nada é enviado.</p>'+
  '<ul class="stl"><li><b>Velocidade</b> sem mudar o tom</li><li><b>Tom</b> em semitons, sem mudar a velocidade</li><li><b>BPM</b> e <b>metrônomo</b> em sincronia com a música, com contagem</li><li><b>Acordes por compasso</b> em graus ou acordes, e o <b>mapa</b> pronto no formato do banco</li><li><b>Partes</b> marcadas por você, para pular e repetir</li><li><b>Loop</b> de qualquer trecho</li><li><b>Tirar a voz</b> (aproximado)</li></ul>';return}
 const A=ST.an,K=stTon(),dur=ST.buf.duration;
 let h='<div class="stp"><div class="strow"><button type="button" id="stPl" class="go big">'+(ST.playing?"⏸ Pausar":"▶ Tocar")+'</button><button type="button" id="stB5">−5s</button><button type="button" id="stF5">+5s</button><span class="stt"><b id="stT">'+stFmt(ST.pos)+'</b> / '+stFmt(dur)+'</span><span class="stnow" id="stNow"></span></div>'+
  '<input type="range" id="stSk" min="0" max="1000" value="'+Math.round(1000*ST.pos/dur)+'"></div>';
 if(ST.busy>=0)h+='<div class="stprog"><i id="stPr" style="width:'+Math.round(ST.busy*100)+'%"></i></div><p class="meta">Analisando andamento e acordes… (só na primeira vez)</p>';
 if(ST.msg)h+='<p class="note warnt">'+esc(ST.msg)+'</p>';
 h+='<div class="sttools">'+
  '<section class="stc"><h3>Velocidade</h3><div class="strow"><input type="range" id="stV" min="50" max="150" step="5" value="'+Math.round(ST.tempo*100)+'"><b id="stVl">'+Math.round(ST.tempo*100)+'%</b><button type="button" id="stV0">100%</button></div>'+(A?'<p class="meta">'+Math.round(A.bpm*ST.tempo)+' BPM agora</p>':'')+'</section>'+
  '<section class="stc"><h3>Tom</h3><div class="strow"><button type="button" id="stPd">−½</button><b>'+(A?esc(stKN(K.t+ST.pitch)+(K.mi?"m":"")):(ST.pitch>0?"+":"")+ST.pitch)+'</b><button type="button" id="stPu">+½</button><button type="button" id="stP0">Original</button></div><p class="meta">'+(ST.pitch?(ST.pitch>0?"+":"")+ST.pitch+" semitom"+(Math.abs(ST.pitch)>1?"s":""):"Tom da gravação")+(A?' · gravação em '+esc(stKN(K.t)+(K.mi?"m":"")):'')+'</p></section>'+
  '<section class="stc"><h3>Metrônomo</h3><div class="strow"><button type="button" id="stM" class="'+(ST.met?"on":"")+'">'+(ST.met?"Clique ligado":"Ligar clique")+'</button><button type="button" id="stC" class="'+(ST.cnt?"on":"")+'">Contagem 4</button></div>'+
   (A?'<div class="strow"><b class="bpm">'+A.bpm+' BPM</b><button type="button" id="stH" title="Se o BPM veio dobrado">BPM pela metade</button><button type="button" id="stD" title="Se o BPM veio pela metade">BPM em dobro</button><button type="button" id="stMo1" title="Clique mais cedo">◀</button><span class="meta">ajuste '+ST.mo+' ms</span><button type="button" id="stMo2" title="Clique mais tarde">▶</button></div>':'<p class="meta">Esperando a análise.</p>')+'</section>'+
  '<section class="stc"><h3>Loop</h3><div class="strow"><button type="button" id="stLa">A '+(ST.loop?stFmt(ST.loop[0]):"")+'</button><button type="button" id="stLb">B '+(ST.loop?stFmt(ST.loop[1]):"")+'</button><button type="button" id="stLs" class="'+(ST.lsel!=null?"on":"")+'">'+(ST.lsel!=null?"Toque no último compasso":"Escolher compassos")+'</button><button type="button" id="stL0"'+(ST.loop?'':' disabled')+'>Sem loop</button></div></section>'+
  '<section class="stc"><h3>Partes</h3><div class="strow"><select id="stPn" class="inp">'+STPARTS.map(p=>'<option>'+p+'</option>').join("")+'</select><button type="button" id="stPm">Marcar aqui</button></div>'+
   '<div class="chips2 stmk">'+ST.mk.slice().sort((a,b)=>a.t-b.t).map((x,i,arr)=>'<span class="mkc"><button type="button" data-go="'+x.t+'">'+esc(x.n)+' · '+stFmt(x.t)+'</button><button type="button" data-lp="'+i+'" title="Repetir esta parte">⟲</button><button type="button" data-rm="'+x.t+'" title="Apagar">×</button></span>').join("")+'</div></section>'+
  '<section class="stc"><h3>Tirar voz <span class="exp">experimental</span></h3><div class="strow"><button type="button" id="stVz" class="'+(ST.voz?"on":"")+'">'+(ST.voz?"Voz tirada":"Tirar voz")+'</button></div><p class="meta">Aproximado: tira o que está no centro da mixagem (voz, mas também um pouco de baixo e bumbo).</p></section>'+
 '</div>';
 if(A){h+='<section class="sec stchords"><h3>Acordes por compasso '+BETA+' <select id="stK" class="inp ksel" title="Tom para os graus">'+KEYS.flatMap((n,i)=>[[i*2,n],[i*2+1,n+"m"]]).map(([v,l])=>'<option value="'+v+'"'+(v==K.t*2+K.mi?' selected':'')+'>'+l+'</option>').join("")+'</select><label class="ajb"><input type="checkbox" id="stFw"'+(ST.follow!==false?' checked':'')+'> seguir</label></h3>'+
  '<p class="meta">Detectado pelo áudio: confira de ouvido. Toque num compasso para ir até ele. Modo '+MODES[mode].toLowerCase()+' (troque no botão do topo).</p><div id="stG">'+stGrid()+'</div>'+
  '<div class="acts"><button type="button" id="stCp">Copiar como mapa</button><button type="button" id="stWa">Enviar no WhatsApp</button></div></section>'}
 m.innerHTML=h;stBind();ST.cbar=-2;stOnPos(true);stMini()}
function stBind(){const $=i=>document.getElementById(i),on=(i,f)=>{const e=$(i);if(e)e.onclick=f};
 on("stPl",()=>ST.playing?stPause():stPlay());on("stB5",()=>stSeek(ST.pos-5));on("stF5",()=>stSeek(ST.pos+5));
 const sk=$("stSk");if(sk)sk.oninput=()=>stSeek(sk.value/1000*ST.buf.duration);
 const v=$("stV");if(v)v.oninput=()=>{ST.tempo=v.value/100;$("stVl").textContent=v.value+"%";if(ST.sh)ST.sh.tempo=ST.tempo};if(v)v.onchange=()=>stView();
 on("stV0",()=>{ST.tempo=1;if(ST.sh)ST.sh.tempo=1;stView()});
 const P=d=>{ST.pitch=d==0?0:Math.max(-7,Math.min(7,ST.pitch+d));if(ST.sh)ST.sh.pitchSemitones=ST.pitch;stView()};on("stPd",()=>P(-1));on("stPu",()=>P(1));on("stP0",()=>P(0));
 on("stM",()=>{ST.met=!ST.met;ST.lastB=stBeatIdx(ST.pos);stView()});on("stC",()=>{ST.cnt=!ST.cnt;stView()});
 const mo=d=>{ST.mo+=d;try{localStorage.setItem("ss-st-mo",ST.mo)}catch(e){}stView()};on("stMo1",()=>mo(-20));on("stMo2",()=>mo(20));
 on("stH",()=>{const A=ST.an;if(A.beats.length<8)return;A.beats=A.beats.filter((_,i)=>i%2==A.phase%2);A.ch=A.ch.filter((_,i)=>i%2==A.phase%2);A.phase=Math.floor(A.phase/2);A.bpm=Math.round(A.bpm*5)/10;stSaveCache();stView()});
 on("stD",()=>{const A=ST.an,b=[],c=[];A.beats.forEach((t,i)=>{b.push(t);c.push(A.ch[i]);const nx=A.beats[i+1];if(nx!=null){b.push(Math.round((t+nx)/2*1000)/1000);c.push(A.ch[i])}});A.beats=b;A.ch=c;A.phase*=2;A.bpm=Math.round(A.bpm*20)/10;stSaveCache();stView()});
 on("stLa",()=>{ST.loop=[ST.pos,ST.loop?Math.max(ST.loop[1],ST.pos+1):Math.min(ST.buf.duration,ST.pos+8)];stView()});
 on("stLb",()=>{if(!ST.loop)ST.loop=[Math.max(0,ST.pos-8),ST.pos];else ST.loop[1]=Math.max(ST.loop[0]+.5,ST.pos);stView()});
 on("stL0",()=>{ST.loop=null;ST.lsel=null;stView()});on("stLs",()=>{ST.lsel=ST.lsel!=null?null:-1;stView()});
 on("stPm",()=>{const n=$("stPn").value,t=Math.round(ST.pos*100)/100,c=ST.mk.filter(x=>x.n.replace(/ \d+$/,"")==n).length;ST.mk.push({n:c?n+" "+(c+1):n,t});stSaveCache();stView()});
 m.querySelectorAll(".stmk [data-go]").forEach(b=>b.onclick=()=>stSeek(+b.dataset.go));
 m.querySelectorAll(".stmk [data-rm]").forEach(b=>b.onclick=()=>{ST.mk=ST.mk.filter(x=>x.t!=+b.dataset.rm);stSaveCache();stView()});
 m.querySelectorAll(".stmk [data-lp]").forEach(b=>b.onclick=()=>{const s=ST.mk.slice().sort((a,b)=>a.t-b.t),i=+b.dataset.lp;ST.loop=[s[i].t,s[i+1]?s[i+1].t:ST.buf.duration];stSeek(s[i].t);stView()});
 on("stVz",async()=>{if(ST.buf.numberOfChannels<2){ST.msg="Esse arquivo é mono: não dá para tirar a voz.";stView();return}ST.voz=!ST.voz;const was=ST.playing;stPause();await stMake();if(was)stPlay();stView()});
 const ks=$("stK");if(ks)ks.onchange=()=>{ST.kt=+ks.value;stSaveCache();stView()};const fw=$("stFw");if(fw)fw.onchange=()=>{ST.follow=fw.checked};
 const g=$("stG");if(g)g.querySelectorAll(".bar").forEach(b=>b.onclick=()=>{const s=+b.dataset.s,t=ST.an.beats[s];
  if(ST.lsel!=null){if(ST.lsel<0){ST.lsel=t;b.classList.add("lp");return}const a=Math.min(ST.lsel,t),z=Math.max(ST.lsel,t),zi=stBeatIdx(z+.01)+3;ST.loop=[a,ST.an.beats[zi]??ST.buf.duration];ST.lsel=null;stSeek(a);stView();return}
  stSeek(t-.02)});
 on("stCp",async e=>{const t=stMapaTxt();try{await navigator.clipboard.writeText(t);e.target.textContent="Copiado ✓"}catch(_){e.target.textContent="Não deu para copiar"}});
 on("stWa",()=>{const K=stTon();wa("🎧 Mapa tirado do áudio: "+ST.name+(ST.linked&&BANK[ST.linked]?" ("+ST.linked+")":"")+"\nTom: "+stKN(K.t)+(K.mi?"m":"")+" · "+ST.an.bpm+" BPM\n"+stMapaTxt())})}
function stKey(e){const k=e.key;if(k==" "){e.preventDefault();ST.playing?stPause():stPlay()}else if(k=="ArrowLeft"){e.preventDefault();stSeek(ST.pos-5)}else if(k=="ArrowRight"){e.preventDefault();stSeek(ST.pos+5)}}
