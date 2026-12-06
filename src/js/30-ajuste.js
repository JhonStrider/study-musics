// ---------- Modo Ajuste: tocar e corrigir o mapa de acordes ----------
// Passo a passo: o app mostra o que ouviu e você confirma (toque ou pedal) acorde por acorde.
// Corrido: você toca a música e, a cada troca de acorde, ele grava no lugar e avança.
// Quando o acorde ouvido tem o mesmo grau (e maior/menor) do que já está escrito, mantém o que está escrito (com 7M, 9 etc.).
let aj=null;
const QT={"":[0,4,7],m:[0,3,7],"7":[0,4,7,10],m7:[0,3,7,10],"7M":[0,4,7,11],"4":[0,5,7],"°":[0,3,6]};
const QW={"":1,m:1,"7":.95,m7:.96,"7M":.95,"4":.93,"°":.9},TW=[1,.85,.8,.6];
const isMinD=w=>/^(b|#)?(VII|VI|V|IV|III|II|I)(m(?!aj)|°)/.test(w);
const bassOf=w=>{const r=w.match(/\/((b|#)?(VII|VI|V|IV|III|II|I))/);return r?r[1]:""};
function diaQ(dg,q,mk){const M3=q==""||q=="7"||q=="7M",m3=q=="m"||q=="m7";
 return mk?({0:m3,3:M3,5:m3,7:M3||m3,8:M3,10:M3})[dg]||false:({0:M3,2:m3,4:m3,5:M3,7:M3,9:m3,11:q=="°"})[dg]||false}
function detectChord(ch,bs,tonic,mk,useBass){const n2=Math.hypot(...ch)||1;let best=null,sec=0;
 for(let r=0;r<12;r++)for(const q in QT){const iv=QT[q];let a=0,wn=0;iv.forEach((x,i)=>{a+=ch[(r+x)%12]*TW[i];wn+=TW[i]*TW[i]});
  let sc=a/(n2*Math.sqrt(wn))*QW[q];if(diaQ(md(r-tonic),q,mk))sc+=.03;
  if(!best||sc>best.sc){if(best&&best.r!=r)sec=Math.max(sec,best.sc);best={r,q,sc}}else if(r!=best.r)sec=Math.max(sec,sc)}
 let bass=null;if(useBass){const bsum=bs.reduce((x,y)=>x+y,0)||1;let bi=0;bs.forEach((v,i)=>{if(v>bs[bi])bi=i});if(bs[bi]/bsum>.45&&bi!=best.r)bass=bi}
 const dg=R[md(best.r-tonic)]+best.q+(bass!=null?"/"+R[md(bass-tonic)]:"");
 return{...best,bass,dg,gap:best.sc-sec,label:best.r+best.q+"/"+bass}}
// mapa <-> tokens editáveis
function ajParse(g){return g.replace(/\|/g," | ").split(/\s*;\s*/).filter(l=>l.trim()).map(l=>{
 if(/→/.test(l))return[{c:l.trim(),fx:1}];
 return l.trim().split(/\s+/).map(t=>{if(t=="_")return{c:"_",fx:1};const r=t.match(/^(.*)~(\d+)$/),c=r?r[1]:t;return isCh(c)?{c,w:r?+r[2]:null}:{c:t,fx:1}})})}
function ajBal(line){const ch=line.filter(t=>!t.fx);if(!ch.length||!ch.some(t=>t.w!=null)&&!line.rw)return;
 const tot=ch.reduce((a,t)=>a+(t.w||0),0);
 if(!tot||line.rw){const b=Math.floor(8/ch.length);ch.forEach((t,i)=>t.w=Math.max(1,b));let rest=8-ch.reduce((a,t)=>a+t.w,0);for(let i=ch.length-1;rest>0&&i>=0;i--,rest--)ch[i].w++;return}
 if(tot!=8){let acc=0;ch.forEach((t,i)=>{t.w=i==ch.length-1?Math.max(1,8-acc):Math.max(1,Math.round(t.w*8/tot));acc+=t.w})}}
function ajSer(lines){return lines.filter(l=>l.length).map(l=>{ajBal(l);return l.map(t=>t.fx?t.c:t.c+(t.w!=null?"~"+t.w:"")).join(" ").replace(/ \| /g," | ")}).join(" ; ")}
const ajFlat=si=>{const o=[];aj.S[si].lines.forEach((l,li)=>l.forEach((t,ti)=>{if(!t.fx)o.push([li,ti])}));return o};
const ajTok=()=>{const f=ajFlat(aj.sec)[aj.tok];return f?aj.S[aj.sec].lines[f[0]][f[1]]:null};
function ajOpen(s,base){const id=idOf(s);
 aj={id,s,d:base+off,sec:0,tok:0,mode:"passo",bass:true,dirty:false,det:null,last:null,cand:null,on:false,arm:false,
  S:s.s.map(([nm,,g])=>({nm,lines:ajParse(g)}))};
 aj.tonic=md(I[s.o]+aj.d);aj.sh=sharpOf(s,aj.d);render();scrollTo(0,0)}
function ajName(dg){return fromDeg(dg,aj.s.o,aj.d,aj.sh)}
function ajChip(t,si,li,ti,cur){const c=ajName(t.c),g=simple(t.c)+(isMinD(t.c)?"m":"");
 return '<button type="button" class="ajt'+(cur?" cur":"")+(t.ch?" chg":t.ok?" okd":"")+'" data-s="'+si+'" data-l="'+li+'" data-t="'+ti+'">'+esc(mode==1?simple(t.c):c)+(mode!=1?'<small>'+esc(g)+'</small>':'')+'</button>'}
function ajHTML(){const s=aj.s,cur=ajTok();
 let h='<div class="head"><div style="flex:1 1 300px"><h2>Ajustar: '+esc(s.t)+' '+BETA+'</h2><div class="meta">Toque no tom <b>'+esc(kn(s,aj.d))+'</b>. Verde = conferido, laranja = mudou.</div></div></div>'+
 '<div class="ajp"><div class="ajm"><button type="button" data-m="passo" class="'+(aj.mode=="passo"?"on":"")+'">Passo a passo</button><button type="button" data-m="corrido" class="'+(aj.mode=="corrido"?"on":"")+'">Corrido</button>'+
 '<button type="button" id="ajL" class="go">'+(aj.on?"Pausar":"Escutar")+'</button><label class="ajb"><input type="checkbox" id="ajB"'+(aj.bass?" checked":"")+'> baixo</label></div>'+
 '<div class="ajh"><span class="lbl">Ouvi</span><b id="ajHeard">'+(aj.det?esc(ajName(aj.det.dg)):"–")+'</b><small id="ajHd">'+(aj.det?esc(simple(aj.det.dg)+(isMinD(aj.det.dg)?"m":"")):(aj.on?"toque um acorde":"toque em Escutar"))+'</small><div class="lvl"><i id="ajLv"></i></div></div>'+
 '<p class="meta ajtip">'+(aj.mode=="passo"?'Toque o acorde marcado e confirme (pedal, espaço ou o botão). Sem acorde ouvido, confirmar mantém o que está escrito.':'Toque a música: a cada troca de acorde ele grava no lugar marcado e avança. Acorde repetido: aperte o pedal para pular.')+'</p>'+
 '<div class="ajx"><button type="button" class="go" id="ajOk">'+(aj.mode=="passo"?"Confirmar":"Avançar")+'</button><button type="button" id="ajBk">‹ Voltar</button><button type="button" id="ajIn">+ Inserir depois</button><button type="button" id="ajDel">Apagar</button><button type="button" id="ajNl">Quebrar linha aqui</button>'+
 '<span class="ajman"><input id="ajMan" class="inp" placeholder="Corrigir: VI, IV, bVII, Am…" autocomplete="off" autocapitalize="off"><button type="button" id="ajManB">OK</button></span></div></div>'+
 '<div class="grid">'+aj.S.map((S,si)=>'<section class="sec'+(si==aj.sec?" now":"")+'"><h3>'+esc(S.nm)+'<button type="button" class="ajrw" data-s="'+si+'">'+(S.rw?"Regravando…":"Regravar do zero")+'</button></h3>'+
  S.lines.map((l,li)=>'<div class="ln ajln">'+l.map((t,ti)=>t.fx?(t.c=="_"?'':'<span class="x">'+esc(t.c)+'</span>'):ajChip(t,si,li,ti,cur===t)).join("")+(S.rw&&si==aj.sec&&li==S.lines.length-1?'<span class="x">…</span>':'')+'</div>').join("")+'</section>').join("")+'</div>'+
 '<div class="acts ajf"><button type="button" class="go" id="ajSv">Salvar ajuste</button><button type="button" id="ajCp">Gerar texto para o banco</button><button type="button" id="ajWa">Enviar para o banco</button>'+(s.fx?'<button type="button" id="ajUn">Voltar ao original do banco</button>':'')+'<button type="button" id="ajX">Sair</button></div>';
 return h}
function ajView(){sub.innerHTML='<button id="ajBack">‹ Sair do ajuste</button>';document.getElementById("ajBack").onclick=ajExit;
 set.hidden=true;document.querySelector("nav.pg").hidden=true;m.innerHTML=ajHTML();
 const $=i=>document.getElementById(i);
 m.querySelectorAll(".ajm [data-m]").forEach(b=>b.onclick=()=>{aj.mode=b.dataset.m;aj.last=null;ajView()});
 $("ajL").onclick=()=>aj.on?ajStop(true):ajStart();$("ajB").onchange=e=>aj.bass=e.target.checked;
 m.querySelectorAll(".ajt").forEach(b=>b.onclick=()=>{aj.sec=+b.dataset.s;const f=ajFlat(aj.sec);aj.tok=f.findIndex(x=>x[0]==+b.dataset.l&&x[1]==+b.dataset.t);aj.last=null;ajView()});
 m.querySelectorAll(".ajrw").forEach(b=>b.onclick=()=>{const si=+b.dataset.s,S=aj.S[si];if(S.rw){ajEndRw(si);ajView();return}
  S.rw=true;S.lines=[[]];S.lines[0].rw=1;aj.sec=si;aj.tok=0;aj.last=null;aj.dirty=true;ajView()});
 $("ajOk").onclick=()=>ajAdv(true);$("ajBk").onclick=()=>ajBack();$("ajIn").onclick=ajIns;$("ajDel").onclick=ajDel;$("ajNl").onclick=ajNl;
 const man=$("ajMan");const doMan=()=>{const v=man.value.trim();if(!v)return;const dg=ajParseMan(v);if(!dg){man.classList.add("bad");return}ajPut(dg,true);ajAdv(false)};
 $("ajManB").onclick=doMan;man.onkeydown=e=>{if(e.key=="Enter"){e.preventDefault();doMan()}};
 $("ajSv").onclick=ajSave;$("ajCp").onclick=ajCopy;$("ajWa").onclick=ajWa;$("ajX").onclick=ajExit;const un=$("ajUn");if(un)un.onclick=ajUndo;
 m.querySelector(".ajt.cur")?.scrollIntoView?.({block:"center",behavior:"smooth"})}
// "6m", "b7", "4/1", "2m7" ou nome de acorde no tom tocado ("Am", "F/A")
function ajParseMan(v){v=v.replace(/\s+/g,"");if(/^(b|#)?(VII|VI|V|IV|III|II|I)/.test(v))return isCh(v)?v:null;const RN=["","I","II","III","IV","V","VI","VII"];
 if(/^(b|#)?[1-7]/.test(v))return v.replace(/(^|\/)(b|#)?([1-7])/g,(m,p,a,n)=>p+(a||"")+RN[+n]);
 if(/^[A-G][#b]?/.test(v)){const r=deg(v,tn(aj.s.o,aj.d,aj.sh));return isCh(r)?r:null}return null}
function ajPut(dg,force){const S=aj.S[aj.sec];
 if(S.rw){const l=S.lines[S.lines.length-1];l.push({c:dg,w:null,ch:1,ok:1});aj.tok=ajFlat(aj.sec).length-1;aj.dirty=true;return}
 const t=ajTok();if(!t)return;
 const same=simple(t.c)==simple(dg)&&isMinD(t.c)==isMinD(dg)&&(!bassOf(dg)||bassOf(dg)==bassOf(t.c));
 if(same&&!force){t.ok=1;return}
 if(t.c!=dg){t.c=dg;t.ch=1;aj.dirty=true}t.ok=1}
function ajAdv(useDet){const S=aj.S[aj.sec];
 if(useDet&&aj.mode=="passo"){if(aj.det)ajPut(aj.det.dg,false);else if(!S.rw){const t=ajTok();if(t)t.ok=1}}
 if(S.rw){if(!useDet||aj.mode=="corrido")ajView();else ajView();return}
 const n=ajFlat(aj.sec).length;
 if(aj.tok<n-1)aj.tok++;else if(aj.sec<aj.S.length-1){aj.sec++;aj.tok=0}
 aj.det=aj.mode=="passo"?null:aj.det;ajView()}
function ajBack(){if(aj.tok>0)aj.tok--;else if(aj.sec>0){aj.sec--;aj.tok=Math.max(0,ajFlat(aj.sec).length-1)}aj.last=null;ajView()}
function ajIns(){const S=aj.S[aj.sec],f=ajFlat(aj.sec)[aj.tok];if(!f){if(S.rw)return;return}
 const l=S.lines[f[0]],t=l[f[1]],nw={c:aj.det?aj.det.dg:t.c,w:null,ch:1,ok:0};
 if(t.w!=null){if(t.w>=2){nw.w=Math.floor(t.w/2);t.w-=nw.w}else{nw.w=1;l.rw=0}}
 l.splice(f[1]+1,0,nw);aj.tok++;aj.dirty=true;ajView()}
function ajDel(){const S=aj.S[aj.sec],f=ajFlat(aj.sec)[aj.tok];if(!f)return;const l=S.lines[f[0]],t=l[f[1]];
 const ch=l.filter(x=>!x.fx);if(ch.length>1&&t.w!=null){const i=ch.indexOf(t),o=ch[i>0?i-1:i+1];o.w=(o.w||0)+t.w}
 l.splice(f[1],1);if(!l.some(x=>!x.fx))S.lines.splice(f[0],1);if(!S.lines.length)S.lines=[[]];
 aj.tok=Math.max(0,Math.min(aj.tok,ajFlat(aj.sec).length-1));aj.dirty=true;ajView()}
function ajNl(){const S=aj.S[aj.sec];if(S.rw){const L=[];L.rw=1;S.lines.push(L);ajView();return}
 const f=ajFlat(aj.sec)[aj.tok];if(!f)return;const l=S.lines[f[0]];if(!l.slice(0,f[1]).some(t=>!t.fx))return;const nl=l.splice(f[1]);
 if(l.some(t=>t.w!=null)){l.rw=0;nl.rw=0;const sc=(L)=>{const ch=L.filter(t=>!t.fx),tt=ch.reduce((a,t)=>a+(t.w||1),0);let acc=0;ch.forEach((t,i)=>{t.w=i==ch.length-1?Math.max(1,8-acc):Math.max(1,Math.round((t.w||1)*8/tt));acc+=t.w})};sc(l);sc(nl)}
 S.lines.splice(f[0]+1,0,nl);aj.dirty=true;ajView()}
function ajEndRw(si){const S=aj.S[si];S.rw=false;S.lines=S.lines.filter(l=>l.some(t=>!t.fx));S.lines.forEach(l=>{l.rw=1;ajBal(l);l.rw=0});aj.tok=0}
function ajGraus(){aj.S.forEach((S,si)=>{if(S.rw)ajEndRw(si)});return aj.S.map(S=>ajSer(S.lines))}
function ajSave(){const G=ajGraus(),s=aj.s;try{localStorage.setItem("ss-fix-"+aj.id,JSON.stringify(G))}catch(e){}
 s.s=s.s.map((c,i)=>[c[0],c[1],G[i].replace(/\s*;\s*/g,";").replace(/\s*\|\s*/g,"|"),c[3],c[4]]);s.fx=1;aj.dirty=false;
 const b=document.getElementById("ajSv");ajView();const b2=document.getElementById("ajSv");if(b2)b2.textContent="Salvo neste aparelho ✓"}
function ajUndo(){try{localStorage.removeItem("ss-fix-"+aj.id)}catch(e){}const s=aj.s;s.s=s.s0.map(c=>c.slice());delete s.fx;ajOpen(s,aj.d-off)}
function ajJSON(){const G=ajGraus(),raw=aj.s.raw||[];return JSON.stringify({[aj.id]:{secoes:raw.map((c,i)=>({...c,graus:G[i]}))}},null,2)}
async function ajCopy(e){const j=ajJSON(),b=document.getElementById("ajCp");try{await navigator.clipboard.writeText(j);b.textContent="Copiado ✓ (troque as secoes no musicas.json)"}catch(_){b.textContent="Não deu para copiar"}}
function ajWa(){const G=ajGraus();sendDlg("[ajuste] "+aj.s.t,"Mapa corrigido tocando (Ajustar tocando). Atualize a entrada `"+aj.id+"` em db/musicas.json:\n\n```json\n"+ajJSON()+"\n```\n\n"+SITE+"#m/"+aj.id,"🎸 Ajuste em "+aj.s.t+" ("+aj.id+")\n"+aj.S.map((S,i)=>S.nm+": "+G[i]).join("\n")+"\n"+SITE+"#m/"+aj.id)}
function ajExit(){if(aj.dirty&&!aj.arm){aj.arm=true;const b=document.getElementById("ajX");if(b){b.textContent="Sair sem salvar? Toque de novo";b.classList.add("danger")}return}
 ajStop(false);const id=aj.id;aj=null;if(view!="set"){view="song";bid=id}render();scrollTo(0,0)}
function ajKey(e){const k=e.key;
 if(k=="PageDown"||k=="ArrowDown"||k==" "||k=="ArrowRight"||k=="Enter"){e.preventDefault();ajAdv(true)}
 else if(k=="PageUp"||k=="ArrowUp"||k=="ArrowLeft"){e.preventDefault();ajBack()}
 else if(k=="Escape"){e.preventDefault();ajExit()}}
// microfone
async function ajStart(){if(!navigator.mediaDevices?.getUserMedia){document.getElementById("ajHd").textContent="Este navegador não libera o microfone aqui.";return}
 try{aj.ac=new (window.AudioContext||window.webkitAudioContext)();await aj.ac.resume();aj.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){document.getElementById("ajHd").textContent="Sem acesso ao microfone. Permita o microfone para este site.";return}
 const an=aj.ac.createAnalyser();an.fftSize=16384;an.smoothingTimeConstant=0;aj.ac.createMediaStreamSource(aj.st).connect(an);
 const sr=aj.ac.sampleRate,N=an.fftSize,fd=new Float32Array(N/2),td=new Float32Array(N),hi=[],lo=[];
 for(let b=1;b<N/2;b++){const f=b*sr/N,pc=md(Math.round(12*Math.log2(f/440))+9);if(f>=110&&f<=1800)hi.push([b,pc]);else if(f>=50&&f<110)lo.push([b,pc])}
 const ch=new Array(12).fill(0),bs=new Array(12).fill(0),dt=.1,a=Math.exp(-dt/.35);let ra=0;
 aj.on=true;wakeOn();ajView();
 aj.tm=setInterval(()=>{if(!aj||!aj.on)return;an.getFloatTimeDomainData(td);let r=0;for(let i=0;i<N;i+=4)r+=td[i]*td[i];r=Math.sqrt(r/(N/4));
  const lv=document.getElementById("ajLv");if(lv)lv.style.width=Math.min(100,r*400)+"%";
  if(r<.004){aj.cand=null;ra=ra*.9;return}
  an.getFloatFrequencyData(fd);const fc=new Array(12).fill(0),fb=new Array(12).fill(0);
  for(const[b,pc]of hi){const v=fd[b];if(v>-85)fc[pc]+=Math.pow(10,v/20)}for(const[b,pc]of lo){const v=fd[b];if(v>-85)fb[pc]+=Math.pow(10,v/20)}
  const onset=ra>0&&r>ra*2.2;ra=ra?ra*.8+r*.2:r;
  for(let i=0;i<12;i++){ch[i]=onset?fc[i]:ch[i]*a+fc[i]*(1-a);bs[i]=onset?fb[i]:bs[i]*a+fb[i]*(1-a)}
  const d=detectChord(ch,bs,aj.tonic,aj.s.mi,aj.bass);
  if(aj.cand&&aj.cand.label==d.label)aj.cand.n++;else aj.cand={label:d.label,n:1};
  if(aj.cand.n<5||d.sc<.55)return;
  const ch0=!aj.det||aj.det.label!=d.label;aj.det=d;
  if(ch0){const h=document.getElementById("ajHeard"),hd=document.getElementById("ajHd");if(h)h.textContent=ajName(d.dg);if(hd)hd.textContent=simple(d.dg)+(isMinD(d.dg)?"m":"")}
  if(aj.mode=="corrido"&&(!aj.last||aj.last!=d.label)){aj.last=d.label;ajPut(d.dg,false);
   if(aj.S[aj.sec].rw){ajView();return}const n=ajFlat(aj.sec).length;if(aj.tok<n-1)aj.tok++;else if(aj.sec<aj.S.length-1){aj.sec++;aj.tok=0}ajView()}},100)}
function ajStop(re){if(!aj)return;aj.on=false;clearInterval(aj.tm);aj.st?.getTracks().forEach(t=>t.stop());try{aj.ac?.close()}catch(e){}if(re)ajView()}
