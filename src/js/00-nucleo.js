// Os dados ficam em db/musicas.json (banco, acordes em graus) e db/repertorios.json (repertórios por data).
// A aplicação só lê esses arquivos; para editar o repertório, edite o JSON.
const DB_MUSICAS="db/musicas.json",DB_REPERTORIOS="db/repertorios.json";
let BANK={},SETS=[],PLAYED={},ORDER=[],LASTW=null,LASTV="",DBDATE="",CUIDAR=false;try{CUIDAR=localStorage.getItem("ss-cuidar")=="1"}catch(e){}
const NF=["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"],NS=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],I={C:0,"B#":0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,Fb:4,F:5,"E#":5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11,Cb:11};
const md=x=>((x%12)+12)%12;
const tn=(n,d,sh)=>{const i=md(I[n]+d);return sh?NS[i]:(i==6?"F#":NF[i])};
const tr=(c,d,sh)=>c.replace(/(^|\/)([A-G][#b]?)/g,(m,p,n)=>I[n]==null?m:p+tn(n,d,sh));
const R=["I","bII","II","bIII","III","IV","#IV","V","bVI","VI","bVII","VII"];
const deg=(c,k)=>c.replace(/(^|\/)([A-G][#b]?)/g,(m,p,n)=>I[n]==null?m:p+R[md(I[n]-I[k])]);
const MODES=["Acordes","Graus","Acordes + graus"];
const RX=/(^|\/)(b|#)?(VII|VI|V|IV|III|II|I)/g,RB={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
const isCh=w=>/^(b|#)?(VII|VI|V|IV|III|II|I)(?![a-z])/.test(w)||/^(b|#)?(VII|VI|V|IV|III|II|I)m/.test(w);
// grau -> acorde no tom (tônica s.o deslocada de d semitons)
const fromDeg=(w,o,d,sh)=>w.replace(RX,(m,p,a,r)=>p+tn(o,RB[r]+(a=="b"?-1:a=="#"?1:0)+d,sh));
const nrm=s=>(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const GL={Quarta:"Sala de Quarta",Sexta:"Sala de Sexta",Geral:"Sala de Oração (Geral)"};
function load(M,Rp){
 for(const [id,x] of Object.entries(M.musicas)){const tom=x.tom||"",mi=/m$/.test(tom);
  BANK[id]={t:x.titulo,n:x.nomeOficial,a:x.artista,o:tom?tom.replace(/m$/,""):null,mi:mi?1:0,od:x.tomPelosAcordes,sp:x.sustenidos,u:x.cifraclub,
   s:x.secoes?x.secoes.map(c=>[c.nome,c.deixa||"",c.graus.replace(/\s*;\s*/g,";").replace(/\s*\|\s*/g,"|"),c.repete,c.nota||""]):null,
   tb:(x.secoes||[]).filter(c=>c.tab).map(c=>c.nome),raw:x.secoes||null,cf:x.conferida||null,bpm:x.bpm||null,nc:x.semCifra,p:x.aConfirmar,pn:x.obs,al:x.apelidos||[]}}
 SETS=Rp.repertorios.slice().sort((a,b)=>b.data.localeCompare(a.data)).map(r=>{const[y,mo,da]=r.data.split("-");
  return{id:r.id,g:r.sala,iso:r.data,d:da+"/"+mo+"/"+y.slice(2),S:r.musicas.filter(i=>BANK[i.musica]).map(i=>({b:i.musica,k:i.tom||null,g:i.bloco||"",o:i.obs||"",...(i.dinamica?{din:i.dinamica}:{})}))}});
 DBDATE=M.atualizado||"";confApply();
 // edições feitas no aparelho (músicas puxadas na hora) e repertórios criados no app
 SETS.forEach(L=>{L.S0=L.S.map(x=>({...x}));try{const ov=localStorage.getItem("ss-ov-"+L.id);if(ov){L.S=JSON.parse(ov).filter(x=>BANK[x.b]);L.ov=1}}catch(e){}});
 try{JSON.parse(localStorage.getItem("ss-sets")||"[]").forEach(L=>{L.S=L.S.filter(x=>BANK[x.b]);L.loc=1;SETS.push(L)})}catch(e){}
 reindex();
 for(const id in BANK){const B=BANK[id];if(!B.s)continue;B.s0=B.s.map(c=>c.slice());try{const f=JSON.parse(localStorage.getItem("ss-fix-"+id)||"null");if(f&&f.length==B.s.length){B.s=B.s.map((c,i)=>f[i]!=null?[c[0],c[1],f[i].replace(/\s*;\s*/g,";").replace(/\s*\|\s*/g,"|"),c[3],c[4]]:c);B.fx=1}}catch(e){}}
 try{const al=JSON.parse(localStorage.getItem("ss-al")||"{}");for(const k in al)if(BANK[k])BANK[k].al=[...new Set([...(BANK[k].al||[]),...al[k]])]}catch(e){}
 ORDER=Object.keys(BANK).sort((a,b)=>BANK[a].t.localeCompare(BANK[b].t,"pt"))}
function reindex(){SETS.sort((a,b)=>b.iso.localeCompare(a.iso)||(b.loc?1:0)-(a.loc?1:0));PLAYED={};SETS.forEach((L,li)=>L.S.forEach((x,i)=>(PLAYED[x.b]=PLAYED[x.b]||[]).push({li,i,k:x.k})))}
let view="set",li=0,cur=0,secI=-1,capo=0,bid=null,q="",bl=[],off=0,fs=1,mode=0;
try{off=+localStorage.getItem("ss-off")||0;capo=+localStorage.getItem("ss-capo")||0;fs=+localStorage.getItem("ss-fs")||1;mode=+localStorage.getItem("ss-mode")||0}catch(e){}
const m=document.getElementById("m"),set=document.getElementById("set"),sub=document.getElementById("sub");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sharpOf=(s,d)=>s.sp?true:[7,2,9,4,11,6,1].includes(md(I[s.o]+d+(s.mi?3:0)));
// tom do repertório -> semitons a partir do tom original
function shOf(s,key){if(!key||!s.o)return 0;const r=key.match(/^([A-G][#b]?)/);if(!r||I[r[1]]==null)return 0;let d=md(I[r[1]]-I[s.o]);if(d>6)d-=12;return d}
const kn=(s,d)=>s.o?tn(s.o,d,sharpOf(s,d))+(s.mi?"m":""):"–";
// música em foco (repertório ou banco)
function CS(){if(view=="bank"||view=="song"){return{s:BANK[bid],sh:0,key:null}}const L=SETS[li],x=L.S[cur],s=BANK[x.b];return{s,sh:shOf(s,x.k),key:x.k,g:x.g,o:x.o}}
// grau simples para o dia a dia: só o número (b7, #4 quando é emprestado), sem baixo nem qualidade
const NUM={I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7};
const simple=w=>{const r=w.match(/^(b|#)?(VII|VI|V|IV|III|II|I)/);return r?(r[1]||"")+r[2]:w};
// números → romanos, para rótulos como "b7", "4m", "5/7" ou "1 5 6 4"
const ROMN=["","I","II","III","IV","V","VI","VII"],toRom=s=>String(s).replace(/(^|[\s\/b#])([1-7])(?![0-9ªº])/g,(m,p,d)=>p+ROMN[d]);
function chip(w,s,d,sh){const c=fromDeg(w,s.o,d,sh),g=simple(w);return '<span class="c">'+esc(mode==1?g:c)+(mode==2?'<small>'+esc(g)+'</small>':'')+'</span>'}
// linha com tempo estimado ("IV~4 I~4"): vira dois compassos, cada acorde no compasso em que entra
function bars(l){const it=l.trim().split(/\s+/).filter(t=>t!="_").map(t=>{const r=t.match(/^(.*)~(\d+)$/);return r?{c:r[1],w:+r[2]}:{c:t,w:0}});
 const U=it.reduce((a,x)=>a+x.w,0),B=[[],[]];let p=0;
 it.forEach(x=>{if(!x.w){(B[1].length?B[1]:B[0]).push(x.c);return}B[p<U/2?0:1].push(x.c);p+=x.w});
 return B.map(b=>b.length?b.join(" "):"%").join(" | ")}
const dedup=ws=>mode==1?ws.filter((w,i)=>!(isCh(w)&&i>0&&isCh(ws[i-1])&&simple(w)===simple(ws[i-1]))):ws;
function line(l,d,s,sh){if(/~\d/.test(l))l=bars(l);
 return '<div class="ln">'+l.split("|").map(b=>'<span class="bar">'+dedup(b.trim().split(/\s+/)).map(w=>(isCh(w)&&(LASTW=w),0)||isCh(w)?chip(w,s,d,sh):w=="%"?(LASTW?'<span class="rpw" title="mesmo acorde do compasso anterior">'+chip(LASTW,s,d,sh)+'</span>':'<span class="x rp">%</span>'):'<span class="x">'+esc(w)+'</span>').join("")+'</span>').join("")+'</div>'}
const pname=L=>L.g+" "+L.d.slice(0,5);
function song(s,base,it){
 const d0=base+off,key=kn(s,d0),cp=mode!=1&&s.o?capo:0,d=d0-cp,sh=s.o?sharpOf(s,d):false;
 const fxp=(s.fx?'<span class="pill lx" title="Mapa corrigido no Modo Ajuste, salvo só neste aparelho">ajustada aqui</span>':'')+cfPill(s);const pend=s.p?'<span class="pill warn" title="'+esc(s.pn||"Versão ainda não confirmada")+'">a confirmar</span>':'';
 let h='<div class="head"><div style="flex:1 1 300px"><h2>'+esc(s.t)+' '+pend+fxp+'</h2><div class="meta">'+esc([s.n?"“"+s.n+"”":"",s.a].filter(Boolean).join(" · "))+(s.o?' · original em '+s.o+(s.mi?"m":"")+(s.od?' (pelos acordes)':''):'')+'</div></div>'+(s.o?'<div class="tom">Tom <b>'+key+'</b>'+(cp?'<span class="capo">capo '+cp+'<br><small>formas de '+kn(s,d)+'</small></span>':'')+'</div>':'')+'<button class="smb" id="smBtn" aria-label="Mais opções desta música">⋯</button></div>';
 if(it&&it.o)h+='<p class="dyn"><b>Dinâmica:</b> '+esc(it.o)+'</p>';
 if(s.pn)h+='<p class="note warnt">'+esc(s.pn)+'</p>';
 if(!s.s){h+='<p class="note">Ainda não tenho o mapa de acordes desta música.</p><div class="foot">'+(s.u?'<a href="https://www.cifraclub.com.br/'+s.u+'/" target="_blank" rel="noopener">Abrir no Cifra Club ↗</a>':'<a href="https://www.cifraclub.com.br/?q='+encodeURIComponent(s.n||s.t)+'" target="_blank" rel="noopener">Procurar no Cifra Club ↗</a>')+'<a href="https://www.youtube.com/results?search_query='+encodeURIComponent((s.n||s.t)+" "+(s.a||""))+'" target="_blank" rel="noopener">Procurar no YouTube ↗</a></div>'}
 else{
 const din=it&&it.din||{};
 h+=(s.o&&(MP.show===idOf(s)||MP.on&&MP.id==idOf(s))?mpHTML(s):'')+'<div class="grid">'+
 s.s.map(([lb,cue,ls,x,nt])=>(LASTW=null,'')+'<section class="sec"><h3>'+esc(lb)+((din[lb]||[]).length?'<span class="dtags">'+din[lb].map(t=>'<b>'+esc(t)+'</b>').join("")+'</span>':'')+(cue?' <i>'+esc(cue)+'</i>':'')+(x?'<em>'+x+'</em>':'')+((s.tb||[]).includes(lb)?'<a class="tb" href="https://www.cifraclub.com.br/'+s.u+'/" target="_blank" rel="noopener" title="Tab no tom original ('+s.o+')">TAB ↗</a>':'')+'</h3>'+(nt?'<div class="nota">'+esc(nt)+'</div>':'')+
   (/→/.test(ls)?'<div class="note" style="margin:0">'+esc(ls.replace(/(\S+)$/,w=>isCh(w)&&mode!=1?fromDeg(w,s.o,d,sh):w))+'</div>':ls.split(";").map(l=>line(l,d,s,sh)).join(""))+'</section>').join("")+'</div>'+
 '<details class="mais" id="mais"><summary>Mais desta música: riffs, Cifra Club, quando foi tocada</summary><div class="riff"><h3>Meus riffs e anotações <span>Escreva ou cole a sua tab aqui; fica salvo neste aparelho.'+(s.tb&&s.tb.length?' A tab do Cifra Club está no tom original ('+s.o+(s.mi?'m':'')+').':'')+'</span><button id="cp">Copiar</button></h3><textarea id="nt" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="e|----------------|&#10;B|----------------|&#10;G|----------------|&#10;D|----------------|&#10;A|----------------|&#10;E|----------------|"></textarea></div>'+
 '<div class="foot"><a href="https://www.cifraclub.com.br/'+s.u+'/#key='+md(I[s.o]+d-9)+'" target="_blank" rel="noopener">Abrir cifra completa com letra no Cifra Club ('+esc(key)+') ↗</a></div>'}
 const pl=PLAYED[idOf(s)]||[];
 if(pl.length)h+=(s.s?'':'<details class="mais" id="mais"><summary>Quando foi tocada</summary>')+'<div class="played"><h3>Tocada em</h3><div class="chips2">'+pl.map(p=>'<button data-li="'+p.li+'" data-i="'+p.i+'">'+esc(pname(SETS[p.li]))+(p.k?' · <b>'+esc(p.k)+'</b>':'')+'</button>').join("")+'</div></div>'+(s.s?'':'</details>');
 if(s.s)h+='</details>';
 if(off)h+='<p class="note">Transposição extra ativa: '+(off>0?"+":"")+off*0.5+' tom. <button id="rst">Zerar</button></p>';
 return h}
const idOf=s=>Object.keys(BANK).find(k=>BANK[k]===s);
function after(s){
 const nt=document.getElementById("nt");if(nt){const nk="ss-note-"+(s.u||idOf(s));try{nt.value=localStorage.getItem(nk)||""}catch(e){}
 nt.oninput=()=>{try{localStorage.setItem(nk,nt.value)}catch(e){}};
 document.getElementById("cp").onclick=async e=>{try{await navigator.clipboard.writeText(nt.value);e.target.textContent="Copiado"}catch(_){nt.select()}}}
 const r=document.getElementById("rst");if(r)r.onclick=()=>{off=0;save();render()};
 m.querySelectorAll(".played button").forEach(b=>b.onclick=()=>{view="set";li=+b.dataset.li;cur=+b.dataset.i;render();scrollTo(0,0)});
 const sm=document.getElementById("smBtn");if(sm)sm.onclick=()=>songMenu(s);
 if(MP.on&&MP.id!=idOf(s))mpStop();if(s.s&&s.o)mpBind(s,view=="set"?CS().sh:0);track("musica");
 secI=-1;
 m.classList.remove("in");void m.offsetWidth;m.classList.add("in")}
const tabOf=v=>v=="song"?"bank":v=="studio"||v=="treino"||v=="estudar"?"estudar":v;
function tabs(){document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.v==tabOf(view)));const c=document.querySelector('#tabs [data-v="cuidar"]');if(c)c.hidden=!CUIDAR;updVer()}
function render(){
 document.documentElement.style.setProperty("--fs",fs*(culto?1.35:1));
 document.getElementById("mode").textContent=MODES[mode];tabs();updCtl();document.body.dataset.v=view;if(view!=LASTV){LASTV=view;track("tela:"+view)}if(MP.on&&view!="set"&&view!="song")mpStop();if(aj){ajView();return}
 const p=document.getElementById("prev"),n=document.getElementById("next");
 if(view=="set"){
  const L=SETS[li],S=L.S;if(cur>=S.length)cur=0;
  sub.innerHTML='<select id="pick" class="inp sel" aria-label="Escolher repertório">'+SETS.map((x,i)=>'<option value="'+i+'"'+(i==li?" selected":"")+'>'+esc(x.d+" · "+(GL[x.g]||x.g)+(x.loc?" · criado aqui":x.ov?" · editado":""))+'</option>').join("")+'</select>'+
   '<button id="addB" title="Puxar uma música agora">+ Música</button><button id="moreB" aria-label="Mais opções do repertório">⋯</button><span class="nc"><button id="edB">Editar</button><button id="newB">Novo</button><button id="shB">Enviar</button><button id="cfB">Como foi?</button></span>';
  document.getElementById("pick").onchange=e=>{li=+e.target.value;cur=0;render();scrollTo(0,0)};
  bindSetBar();
  let lg="";set.innerHTML=S.map((x,i)=>{let h="";if(x.g&&x.g!=lg){h+='<span class="grp">'+esc(x.g)+'</span>';lg=x.g}
   return h+'<button role="tab" aria-selected="'+(i==cur)+'" class="'+(i==cur?"on":"")+'" data-i="'+i+'">'+(i+1)+'. '+esc(BANK[x.b].t)+(x.k?' <small>'+esc(x.k)+'</small>':'')+'</button>'}).join("");
  if(!S.length){set.innerHTML="";set.hidden=true;document.querySelector("nav.pg").hidden=true;m.innerHTML='<p class="note">Repertório vazio. Toque em “+ Música” para puxar a primeira.</p>';hs("#r/"+L.id+"/1");return}
  const{s,sh}=CS();set.hidden=false;
  m.innerHTML=song(s,sh,S[cur]);after(s);
  p.textContent=cur>0?"‹ "+BANK[S[cur-1].b].t:"‹";p.disabled=cur==0;
  n.textContent=cur<S.length-1?BANK[S[cur+1].b].t+" ›":"Fim";n.disabled=cur==S.length-1;
  document.querySelector("nav.pg").hidden=false;
  set.querySelector("button.on")?.scrollIntoView({inline:"center",block:"nearest"});
  hs("#r/"+L.id+"/"+(cur+1));
 }else if(view=="bank"){
  sub.innerHTML='<input id="q" class="inp" type="search" placeholder="Buscar música, cantor ou trecho do nome…" value="'+esc(q)+'" autocomplete="off" autocorrect="off" spellcheck="false">';
  set.hidden=true;document.querySelector("nav.pg").hidden=true;
  const qi=document.getElementById("q");qi.oninput=()=>{q=qi.value;list();if(view=="bank")hs(q?"#banco?q="+encodeURIComponent(q):"#banco")};
  list();if(view=="bank")hs(q?"#banco?q="+encodeURIComponent(q):"#banco");
 }else if(view=="song"){
  const s=BANK[bid],i=bl.indexOf(bid);
  sub.innerHTML='<button id="bk">‹ Banco'+(q?' · “'+esc(q)+'”':'')+'</button>';document.getElementById("bk").onclick=()=>{view="bank";render();scrollTo(0,0)};
  set.hidden=true;m.innerHTML=song(s,0);after(s);
  document.querySelector("nav.pg").hidden=false;
  p.textContent=i>0?"‹ "+BANK[bl[i-1]].t:"‹";p.disabled=i<=0;
  n.textContent=i>=0&&i<bl.length-1?BANK[bl[i+1]].t+" ›":"Fim";n.disabled=i<0||i>=bl.length-1;
  hs("#m/"+bid);
 }else if(view=="studio"){stView()}else if(view=="treino"){pmView()}else if(view=="estudar"){estView()}else if(view=="cuidar"){cuView()}}
function list(){
 const cu=ccHit(q);if(cu){q="";bid=cu;view="song";render();scrollTo(0,0);return}
 const t=nrm(q).trim().split(/\s+/).filter(Boolean);
 bl=ORDER.filter(k=>{if(!t.length)return true;const s=BANK[k],hay=nrm([s.t,s.n,s.a,(s.al||[]).join(" ")].join(" "));return t.every(w=>hay.includes(w))});
 LXM=new Set();if(t.length){const ex=lxHits(q).filter(k=>!bl.includes(k));ex.forEach(k=>LXM.add(k));bl=bl.concat(ex)}
 if(t.length){const ph=t.join(" "),sc=k=>{const s=BANK[k],tt=nrm(s.t+" "+(s.n||""));return tt.startsWith(ph)?0:tt.includes(ph)?1:nrm((s.al||[]).join("|")).includes(ph)?2:3};bl=bl.map(k=>[sc(k),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
 const np=Object.values(BANK).filter(s=>s.p).length;
 m.innerHTML='<div class="head"><div style="flex:1 1 300px"><h2>Banco de músicas</h2><div class="meta">'+bl.length+' de '+ORDER.length+' músicas · '+SETS.length+' repertórios · '+np+' a confirmar</div><div class="meta" id="lxs">'+lxStatus()+'</div></div></div>'+
 '<div class="bank">'+bl.map(k=>{const s=BANK[k],n=(PLAYED[k]||[]).length;return '<button class="card" data-b="'+k+'"><b>'+esc(s.t)+'</b><span>'+esc([s.n?"“"+s.n+"”":"",s.a].filter(Boolean).join(" · ")||" ")+'</span><span class="row">'+(s.o?'<i class="k">'+s.o+(s.mi?"m":"")+'</i>':'')+(n?'<i>'+n+'× tocada</i>':'')+(LXM.has(k)?'<i class="pill lx">achou no trecho</i>':'')+(s.p?'<i class="pill warn">a confirmar</i>':'')+(s.nc?'<i class="pill">sem cifra</i>':'')+'</span></button>'}).join("")+'</div>'+
 (bl.length?'':'<p class="note">Nada no banco com “'+esc(q)+'”.</p>')+(q.trim()?extHTML(q,true):'');
 m.querySelectorAll(".card").forEach(b=>b.onclick=()=>{bid=b.dataset.b;view="song";render();scrollTo(0,0)});bindExt(m,q)}
const hs=h=>{if(location.hash!==h)history.replaceState(null,"",h)};
function save(){try{localStorage.setItem("ss-off",off);localStorage.setItem("ss-fs",fs);localStorage.setItem("ss-mode",mode)}catch(e){}}
function go(i){if(view=="song"){const j=bl.indexOf(bid)+(i-cur);if(j>=0&&j<bl.length){bid=bl[j];render();scrollTo(0,0)}return}
 if(view!="set"||i<0||i>=SETS[li].S.length)return;cur=i;render();scrollTo(0,0)}
set.onclick=e=>{const b=e.target.closest("button");if(b){if(kOn)toggleK(false);go(+b.dataset.i)}};
document.getElementById("tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;const v=b.dataset.v;if(v=="k"){toggleK(!kOn);return}if(kOn)toggleK(false,true);view=v;cur=view=="set"?cur:cur;render();scrollTo(0,0)};
document.getElementById("prev").onclick=()=>go(cur-1);
document.getElementById("next").onclick=()=>go(cur+1);
document.getElementById("mode").onclick=()=>{mode=(mode+1)%3;save();render()};
document.getElementById("tUp").onclick=()=>{off++;save();render()};
document.getElementById("tDn").onclick=()=>{off--;save();render()};
document.getElementById("fUp").onclick=()=>{fs=Math.min(1.8,+(fs+0.1).toFixed(1));save();render()};
document.getElementById("fDn").onclick=()=>{fs=Math.max(0.7,+(fs-0.1).toFixed(1));save();render()};
// teclado e pedal Bluetooth (AirTurn, PageFlip etc. mandam setas ou Page Up/Down)
addEventListener("keydown",e=>{if(kOn||e.target.closest("textarea,input,select")||dlg.open)return;if(aj){ajKey(e);return}if(view=="studio"){stKey(e);return}if(view=="treino"){pmKey(e);return}const k=e.key;
 if(k=="ArrowRight"){e.preventDefault();go(cur+1)}else if(k=="ArrowLeft"){e.preventDefault();go(cur-1)}
 else if(k=="PageDown"||k=="ArrowDown"||k==" "){e.preventDefault();step(1)}else if(k=="PageUp"||k=="ArrowUp"){e.preventDefault();step(-1)}});
let sx=0,sy=0;
addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener("touchend",e=>{if(kOn||aj||view=="bank"||view=="studio"||view=="treino"||dlg.open||e.target.closest("textarea,input,select,.set,dialog"))return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>80&&Math.abs(dx)>Math.abs(dy)*1.5)go(cur+(dx<0?1:-1))},{passive:true});
const fromHash=()=>{const h=decodeURIComponent(location.hash);let r;
 if(r=h.match(/^#r\/([\w-]+)\/(\d+)$/)){const i=SETS.findIndex(x=>x.id==r[1]);if(i>=0){view="set";li=i;cur=Math.max(0,+r[2]-1)}}
 else if(r=h.match(/^#(quarta|sexta)-(\d+)$/)){const i=SETS.findIndex(x=>x.g.toLowerCase()==r[1]);if(i>=0){view="set";li=i;cur=Math.max(0,+r[2]-1)}}
 else if(r=h.match(/^#m\/([\w-]+)$/)){if(BANK[r[1]]){view="song";bid=r[1]}}
 else if(r=h.match(/^#banco(?:\?q=(.*))?$/)){view="bank";q=r[1]||""}
 else if(h=="#estudio"){view="studio"}
 else if(h=="#percepcao"){view="treino"}
 else if(h=="#estudar"){view="estudar"}
 else if(h=="#cuidar"){view=CUIDAR?"cuidar":"set"}
 else if(r=location.hash.match(/^#s=([\w-]+)$/)){const i=importSet(r[1]);if(i>=0){view="set";li=i;cur=0}}};
addEventListener("hashchange",()=>{fromHash();if(kOn)toggleK(false,true);render()});
