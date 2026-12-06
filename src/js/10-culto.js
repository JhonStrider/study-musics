// ---------- Culto: pedal, emenda, ajustes ao vivo, editor de repertório, capo, PWA ----------
const SITE="https://jhonstrider.github.io/study-musics/";
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const dlg=document.createElement("dialog");dlg.id="dlg";document.body.appendChild(dlg);
dlg.addEventListener("click",e=>{if(e.target===dlg)closeDlg()});
function closeDlg(){if(dlg.close)dlg.close();else dlg.removeAttribute("open")}
function openDlg(h,bind){dlg.innerHTML='<button type="button" class="x0" aria-label="Fechar">×</button>'+h;dlg.querySelector(".x0").onclick=closeDlg;
 if(!dlg.hasAttribute("open")){if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","")}bind&&bind(dlg)}
const wa=t=>window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener");
const dOf=iso=>iso.slice(8,10)+"/"+iso.slice(5,7)+"/"+iso.slice(2,4);
const salaN=g=>GL[g]||g;
const okey=t=>t.o?t.o+(t.mi?"m":""):"";
const KEYS=NF.map(n=>n=="Gb"?"F#":n);

// pedal / setas para baixo: passa de seção em seção; depois da última, vai para a próxima música
function step(dir){track("pedal");const ss=[...m.querySelectorAll(".sec")];
 if(!ss.length){go(cur+dir);return}
 const n=secI+dir;
 if(n>=ss.length){if(view=="set"&&cur<SETS[li].S.length-1||view=="song")go(cur+1);return}
 if(n<0){if(secI<0)go(cur-1);else{secI=-1;ss.forEach(x=>x.classList.remove("now"));scrollTo({top:0,behavior:"smooth"})}return}
 secI=n;ss.forEach((x,i)=>x.classList.toggle("now",i==n));if(ss[n].scrollIntoView)ss[n].scrollIntoView({block:"center",behavior:"smooth"})}

// músicas que emendam no tom atual (mesmo tom ou relativo), as mais tocadas primeiro
const kIdx=k=>{const r=(k||"").match(/^([A-G][#b]?)(m?)/);return r&&I[r[1]]!=null?{i:I[r[1]],mi:r[2]?1:0}:null};
function emenda(s,d0){const kk=md(I[s.o]+d0),me=idOf(s),here=new Set(view=="set"?SETS[li].S.map(x=>x.b):[]);
 const fit=(i,mi)=>mi==s.mi?i==kk:mi?i==md(kk-3):i==md(kk+3);
 const R=[];
 for(const id of ORDER){if(id==me||here.has(id))continue;const t=BANK[id];if(!t.o||!t.s)continue;let k=null;
  if(fit(I[t.o],t.mi))k=okey(t);else{const p=(PLAYED[id]||[]).find(p=>{const x=kIdx(p.k);return x&&x.mi==t.mi&&fit(x.i,x.mi)});if(p)k=p.k}
  if(k)R.push({id,k,n:(PLAYED[id]||[]).length})}
 if(!R.length)return"";
 R.sort((a,b)=>b.n-a.n||BANK[a.id].t.localeCompare(BANK[b.id].t,"pt"));
 return '<details class="emenda"><summary>Músicas que cabem em <b>'+esc(kn(s,d0))+'</b> <span>('+R.length+')</span></summary><div class="chips2">'+
  R.slice(0,10).map(x=>'<button data-b="'+x.id+'" data-k="'+esc(x.k)+'">'+esc(BANK[x.id].t)+' · <b>'+esc(x.k)+'</b></button>').join("")+'</div>'+
  '<p class="meta">'+(view=="set"?'Toque para colocar logo depois desta música.':'Toque para abrir.')+'</p></details>'}
function emendar(b,k){if(view!="set"){bid=b;view="song";render();scrollTo(0,0);return}addToSet(b,k)}

// guardar mudanças feitas no aparelho
function saveSet(L){try{if(L.loc)localStorage.setItem("ss-sets",JSON.stringify(SETS.filter(x=>x.loc).map(x=>({id:x.id,g:x.g,iso:x.iso,d:x.d,S:x.S}))));
 else{localStorage.setItem("ss-ov-"+L.id,JSON.stringify(L.S));L.ov=1}}catch(e){}}
function addToSet(b,k){track("mais");const L=SETS[li],t=BANK[b],at=L.S.length?cur+1:0;if(k==okey(t))k=null;
 L.S.splice(at,0,{b,k,g:L.S[cur]?.g||"",o:""});saveSet(L);reindex();li=SETS.indexOf(L);cur=at;closeDlg();render();scrollTo(0,0)}

// puxar música: busca por texto ou voz, depois escolhe o tom
function picker(cb,noKey,ttl){openDlg('<h3>'+(ttl||'Puxar música')+'</h3><div class="srch"><input id="pq" class="inp" type="search" placeholder="Nome, trecho ou cantor…" autocomplete="off" autocorrect="off" spellcheck="false">'+(SR?'<button type="button" id="mic" title="Falar o nome da música">🎤</button>':'')+'</div><div id="pl" class="plist"></div>',d=>{
 const pq=d.querySelector("#pq"),pl=d.querySelector("#pl");
 const draw=()=>{const t=nrm(pq.value).trim().split(/\s+/).filter(Boolean);
  const r=ORDER.filter(k=>{const s=BANK[k],h=nrm([s.t,s.n,s.a,(s.al||[]).join(" ")].join(" "));return t.every(w=>h.includes(w))}).slice(0,40);
  const c0=ccHit(pq.value);if(c0&&!r.includes(c0))r.unshift(c0);
  lxHits(pq.value).forEach(k=>{if(!r.includes(k)&&r.length<40)r.push(k)});
  pl.innerHTML=r.map(k=>{const s=BANK[k];return '<button type="button" data-b="'+k+'"><b>'+esc(s.t)+'</b><small>'+esc([s.a,okey(s)].filter(Boolean).join(" · "))+'</small></button>'}).join("")||'<p class="meta">Nada encontrado.</p>';
  if(!noKey&&pq.value.trim())pl.innerHTML+=extHTML(pq.value,false);
  pl.querySelectorAll("button[data-b]").forEach(b=>b.onclick=()=>noKey?(closeDlg(),cb(b.dataset.b)):keyPick(b.dataset.b,cb));bindExt(pl,pq.value)};
 pq.oninput=draw;draw();setTimeout(()=>pq.focus(),60);
 const mic=d.querySelector("#mic");if(mic)mic.onclick=()=>{try{const r=new SR();r.lang="pt-BR";r.interimResults=false;mic.classList.add("on");
  r.onresult=e=>{pq.value=e.results[0][0].transcript;draw()};r.onend=()=>mic.classList.remove("on");r.onerror=()=>mic.classList.remove("on");r.start()}catch(e){mic.classList.remove("on")}}})}
function keyPick(b,cb){const t=BANK[b];if(!t.o){closeDlg();cb(b,null);return}
 const ok=okey(t),cand=[[ok,"Original"]];
 if(view=="set"&&SETS[li].S[cur]){const c=CS();if(c.s.o){const ci=md(I[c.s.o]+c.sh+off),ki=c.s.mi==t.mi?ci:t.mi?md(ci-3):md(ci+3),ck=tn("C",ki,false)+(t.mi?"m":"");if(ck!=ok)cand.push([ck,"No tom da atual"])}}
 openDlg('<h3>'+esc(t.t)+'</h3><p class="meta">Em qual tom?</p><div class="chips2 kp">'+cand.map(([k,l])=>'<button type="button" data-k="'+k+'">'+l+': <b>'+k+'</b></button>').join("")+'</div>'+
  '<label class="lb">Outro tom<select id="ko" class="inp"><option value="">—</option>'+KEYS.map(n=>n+(t.mi?"m":"")).map(k=>'<option>'+k+'</option>').join("")+'</select></label>',d=>{
  const pick=k=>{closeDlg();cb(b,k==ok?null:k)};
  d.querySelectorAll(".kp button").forEach(x=>x.onclick=()=>pick(x.dataset.k));
  d.querySelector("#ko").onchange=e=>{if(e.target.value)pick(e.target.value)}})}

// "Algo errado?" — manda o aviso pronto no WhatsApp do ministério
function fbDlg(s){const id=idOf(s),tipos=["Acorde errado","Tom errado","Outra versão","Falta parte","Outro"];
 openDlg('<h3>Algo errado em “'+esc(s.t)+'”?</h3><div class="chips2 tp">'+tipos.map((t,i)=>'<button type="button" data-t="'+t+'"'+(i?'':' class="on"')+'>'+t+'</button>').join("")+'</div>'+
 (s.s?'<label class="lb">Onde<select id="fbS" class="inp"><option value="">Música toda</option>'+s.s.map(x=>'<option>'+esc(x[0])+'</option>').join("")+'</select></label>':'')+
 '<label class="lb">O que está errado<textarea id="fbT" class="inp" rows="3" placeholder="Ex.: no refrão o 3º compasso é VI, não IV"></textarea></label><div class="acts"><button type="button" class="go" id="fbGo">Enviar</button></div>',d=>{
  d.querySelectorAll(".tp button").forEach(b=>b.onclick=()=>d.querySelectorAll(".tp button").forEach(x=>x.classList.toggle("on",x==b)));
  d.querySelector("#fbGo").onclick=()=>{const t=d.querySelector(".tp .on").dataset.t,se=d.querySelector("#fbS")?.value,tx=d.querySelector("#fbT").value.trim(),base=view=="set"?CS().sh:0;
   const tom=s.o?kn(s,base+off):"";track("erro");
   sendDlg("[correção] "+s.t+": "+t.toLowerCase()+(se?" ("+se+")":""),"**Música:** "+s.t+" (`"+id+"`)\n**Problema:** "+t+(se?"\n**Parte:** "+se:"")+(tom?"\n**Tom em que estava:** "+tom:"")+(tx?"\n\n"+tx:"")+"\n\n"+SITE+"#m/"+id+"\n\n_Enviado pelo app (versão "+APP_VERSION+")._",
    "⚠️ "+t+": "+s.t+(se?" ("+se+")":"")+(tom?"\nTom: "+tom:"")+(tx?"\n"+tx:"")+"\n"+SITE+"#m/"+id)}})}

// "Como foi?" — retorno rápido depois do culto
// "Como foi?" — relatório do culto: serve também para validar o app (beta) com a equipe
function comoFoi(){const L=SETS[li];let nota=0,dnv="";
 openDlg('<h3>Como foi? '+esc(L.d+" · "+salaN(L.g))+'</h3><p class="meta">Nota do louvor</p><div class="chips2 sc">'+[1,2,3,4,5].map(n=>'<button type="button" data-n="'+n+'">'+n+'</button>').join("")+'</div>'+
 '<label class="lb">O que funcionou<textarea id="cfA" class="inp" rows="2"></textarea></label><label class="lb">O que ajustar na próxima<textarea id="cfB2" class="inp" rows="2"></textarea></label>'+
 '<h3 class="sub3">Sobre o app '+BETA+'</h3><label class="lb">Algum mapa estava errado?<select id="cfM" class="inp"><option value="">Nenhum</option>'+L.S.map(x=>'<option>'+esc(BANK[x.b].t)+'</option>').join("")+'</select></label>'+
 '<label class="lb">Algo na tela atrapalhou ou faltou?<textarea id="cfT" class="inp" rows="2" placeholder="Ex.: toquei no botão errado ao passar de música"></textarea></label>'+
 '<p class="lb">Usaria o app de novo no culto?</p><div class="chips2 dn"><button type="button" data-v="Sim">Sim</button><button type="button" data-v="Talvez">Talvez</button><button type="button" data-v="Não">Não</button></div>'+
 '<label class="ckl"><input type="checkbox" id="cfU" checked> Incluir resumo de uso deste aparelho</label>'+
 '<div class="acts"><button type="button" class="go" id="cfGo">Enviar</button></div>',d=>{
  d.querySelectorAll(".sc button").forEach(b=>b.onclick=()=>{nota=+b.dataset.n;d.querySelectorAll(".sc button").forEach(x=>x.classList.toggle("on",+x.dataset.n<=nota))});
  d.querySelectorAll(".dn button").forEach(b=>b.onclick=()=>{dnv=b.dataset.v;d.querySelectorAll(".dn button").forEach(x=>x.classList.toggle("on",x==b))});
  d.querySelector("#cfGo").onclick=()=>{const v=i=>d.querySelector(i).value.trim(),a=v("#cfA"),b=v("#cfB2"),mp=v("#cfM"),tl=v("#cfT"),u=usoTxt();
   const usoL=d.querySelector("#cfU").checked&&u.top.length?"Uso: "+u.top.slice(0,8).map(([k,n])=>usoNome(k)+" "+n).join(", "):"";
   const txt=(nota?"Nota: "+nota+"/5\n":"")+(a?"✅ "+a+"\n":"")+(b?"🔧 "+b+"\n":"")+"\nApp (beta):\n• Mapa errado: "+(mp||"nenhum")+(tl?"\n• Tela: "+tl:"")+(dnv?"\n• Usaria de novo: "+dnv:"")+(usoL?"\n• "+usoL:"")+"\n• Versão "+APP_VERSION;
   sendDlg("[culto] "+L.d+" · "+salaN(L.g),txt,"📋 Como foi: "+salaN(L.g)+" "+L.d+"\n"+txt)}})}

// repertório compartilhável por link (#s=...)
const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b64d=c=>JSON.parse(decodeURIComponent(escape(atob(c.replace(/-/g,"+").replace(/_/g,"/")))));
const encSet=L=>b64e({g:L.g,d:L.iso,S:L.S.map(x=>[x.b,x.k||"",x.g||"",x.o||"",...(x.din?[x.din]:[])])});
function importSet(code){try{const o=b64d(code);if(!o||!/^\d{4}-\d\d-\d\d$/.test(o.d)||!Array.isArray(o.S))return -1;
 const S=o.S.filter(x=>BANK[x[0]]).map(x=>({b:x[0],k:x[1]||null,g:x[2]||"",o:x[3]||"",...(x[4]?{din:x[4]}:{})}));
 const same=SETS.findIndex(L=>L.loc&&L.iso==o.d&&L.g==o.g&&JSON.stringify(L.S)==JSON.stringify(S));if(same>=0)return same;
 const L={id:"local-"+Date.now().toString(36),g:o.g,iso:o.d,d:dOf(o.d),S,loc:1};SETS.push(L);saveSet(L);reindex();return SETS.indexOf(L)}catch(e){return -1}}
function enviar(){const L=SETS[li];let lg=null,t="🎵 Repertório "+salaN(L.g)+" · "+L.d+"\n";
 L.S.forEach((x,i)=>{const s=BANK[x.b];if(x.g&&x.g!=lg){t+="\n*"+x.g+"*\n";lg=x.g}t+=(i+1)+". "+s.t+((x.k||okey(s))?" ("+(x.k||okey(s))+")":"")+(x.o?" · "+x.o:"")+"\n"});
 t+="\n"+SITE+(L.loc||L.ov?"#s="+encSet(L):"#r/"+L.id+"/1");wa(t)}
function repJSON(L){return{id:L.loc?L.iso+"-"+String(L.g).toLowerCase():L.id,sala:L.g,data:L.iso,musicas:L.S.map(x=>{const o={musica:x.b};if(x.k)o.tom=x.k;if(x.g)o.bloco=x.g;if(x.o)o.obs=x.o;if(x.din)o.dinamica=x.din;return o})}}

// criar e editar repertório no próprio app
function novo(){const td=new Date(),iso=new Date(td-td.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 openDlg('<h3>Novo repertório</h3><div class="row2"><label class="lb">Data<input type="date" id="nD" class="inp" value="'+iso+'"></label><label class="lb">Sala<select id="nG" class="inp">'+Object.keys(GL).map(g=>'<option value="'+g+'">'+GL[g]+'</option>').join("")+'</select></label></div><p class="meta">Fica salvo neste aparelho. Depois use “Enviar” para mandar ao grupo com o link.</p><div class="acts"><button type="button" class="go" id="nGo">Criar e puxar a primeira música</button></div>',d=>{
  d.querySelector("#nGo").onclick=()=>{const v=d.querySelector("#nD").value||iso,L={id:"local-"+Date.now().toString(36),g:d.querySelector("#nG").value,iso:v,d:dOf(v),S:[],loc:1};
   SETS.push(L);saveSet(L);reindex();li=SETS.indexOf(L);cur=0;view="set";render();picker(addToSet)}})}
function editor(){const L=SETS[li],W=L.S.map(x=>({...x}));let delArm=false;
 const draw=()=>openDlg('<h3>Editar repertório</h3>'+(L.loc?'<div class="row2"><label class="lb">Data<input type="date" id="eD" class="inp" value="'+L.iso+'"></label><label class="lb">Sala<select id="eG" class="inp">'+Object.keys(GL).map(g=>'<option value="'+g+'"'+(g==L.g?' selected':'')+'>'+GL[g]+'</option>').join("")+'</select></label></div>':'<p class="meta">'+esc(L.d+" · "+salaN(L.g))+'. As mudanças ficam neste aparelho; use “Enviar” para mandar ao grupo.</p>')+
  '<ol class="ed">'+W.map((x,i)=>{const t=BANK[x.b];return '<li data-i="'+i+'"><div class="et"><b>'+esc(t.t)+'</b><span><button type="button" data-a="up"'+(i?'':' disabled')+' aria-label="Subir">↑</button><button type="button" data-a="dn"'+(i<W.length-1?'':' disabled')+' aria-label="Descer">↓</button><button type="button" data-a="rm" aria-label="Tirar">×</button></span></div>'+
   '<div class="ef"><select data-f="k" class="inp" title="Tom">'+["",...KEYS.flatMap(n=>[n,n+"m"])].map(k=>'<option value="'+k+'"'+(k==(x.k||"")?' selected':'')+'>'+(k||"Original"+(t.o?" ("+okey(t)+")":""))+'</option>').join("")+'</select>'+
   '<input data-f="g" class="inp" placeholder="Bloco" value="'+esc(x.g||"")+'"><input data-f="o" class="inp wide" placeholder="Dinâmica (ex.: só teclado no início, sobe no 2º refrão)" value="'+esc(x.o||"")+'"></div></li>'}).join("")+'</ol>'+
  '<div class="acts"><button type="button" id="eAdd">+ Música</button><button type="button" class="go" id="eSv">Salvar</button>'+(L.ov?'<button type="button" id="eUn">Desfazer edições</button>':'')+(L.loc?'<button type="button" id="eDel" class="danger">Apagar</button>':'')+'<button type="button" id="eCp">Gerar texto para o banco</button></div>',d=>{
   const sync=()=>d.querySelectorAll(".ed li").forEach(n=>{const x=W[+n.dataset.i];n.querySelectorAll("[data-f]").forEach(f=>{const v=f.value.trim();x[f.dataset.f]=f.dataset.f=="k"?(v&&v!=okey(BANK[x.b])?v:null):v})});
   d.querySelectorAll(".ed [data-a]").forEach(b=>b.onclick=()=>{sync();const i=+b.closest("li").dataset.i,a=b.dataset.a;
    if(a=="rm")W.splice(i,1);else{const j=a=="up"?i-1:i+1;[W[i],W[j]]=[W[j],W[i]]}draw()});
   d.querySelector("#eAdd").onclick=()=>{sync();picker((b,k)=>{W.push({b,k,g:W.at(-1)?.g||"",o:""});draw()})};
   d.querySelector("#eSv").onclick=()=>{sync();if(L.loc){L.iso=d.querySelector("#eD").value||L.iso;L.d=dOf(L.iso);L.g=d.querySelector("#eG").value}
    L.S=W;saveSet(L);reindex();li=SETS.indexOf(L);cur=Math.min(cur,Math.max(0,W.length-1));closeDlg();render()};
   const un=d.querySelector("#eUn");if(un)un.onclick=()=>{try{localStorage.removeItem("ss-ov-"+L.id)}catch(e){}L.S=L.S0.map(x=>({...x}));delete L.ov;reindex();li=SETS.indexOf(L);cur=0;closeDlg();render()};
   const dl=d.querySelector("#eDel");if(dl)dl.onclick=()=>{if(!delArm){delArm=true;dl.textContent="Toque de novo para apagar";return}
    SETS.splice(SETS.indexOf(L),1);try{localStorage.setItem("ss-sets",JSON.stringify(SETS.filter(x=>x.loc)))}catch(e){}reindex();li=0;cur=0;closeDlg();render()};
   d.querySelector("#eCp").onclick=async e=>{sync();const j=JSON.stringify(repJSON({...L,S:W}),null,2);try{await navigator.clipboard.writeText(j);e.target.textContent="Copiado ✓"}catch(_){e.target.textContent="Não deu para copiar"}}});
 draw()}
function bindSetBar(){const $=i=>document.getElementById(i);$("moreB").onclick=()=>sub.classList.toggle("open");$("addB").onclick=()=>picker(addToSet);$("edB").onclick=editor;$("newB").onclick=novo;$("shB").onclick=enviar;$("cfB").onclick=comoFoi}

// Modo Culto e capo
let culto=false;try{culto=localStorage.getItem("ss-culto")=="1"}catch(e){}
function updCtl(){const cb=document.getElementById("capoB");if(cb){cb.textContent=capo?"Capo "+capo:"Capo";cb.hidden=mode==1;cb.classList.toggle("on",!!capo)}
 document.body.classList.toggle("culto",culto);if(culto)document.documentElement.dataset.theme="dark";else delete document.documentElement.dataset.theme;
 const cu=document.getElementById("culto");if(cu){cu.textContent=culto?"Sair":"Modo Culto";cu.classList.toggle("on",culto)}}
document.getElementById("capoB").onclick=()=>{capo=(capo+1)%8;try{localStorage.setItem("ss-capo",capo)}catch(e){}render()};
document.getElementById("culto").onclick=()=>{culto=!culto;if(culto)track("culto");try{localStorage.setItem("ss-culto",culto?"1":"0")}catch(e){}if(culto){wakeOn();if(kOn)toggleK(false,true);if(view=="bank")view="set"}render();scrollTo(0,0)};

// funciona sem internet depois da primeira visita (GitHub Pages)
// nova versão: o service worker novo assume sozinho; o app só avisa (nunca recarrega no meio do culto)
function toast(h,onTap){let t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";t.setAttribute("role","status");document.body.appendChild(t)}
 t.innerHTML=h;t.hidden=false;t.onclick=()=>{t.hidden=true;onTap&&onTap()};clearTimeout(t.tm);if(!onTap)t.tm=setTimeout(()=>t.hidden=true,4000)}
if("serviceWorker" in navigator&&location.protocol=="https:"&&/github\.io$/.test(location.hostname))addEventListener("load",()=>{
 const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register("sw.js").catch(()=>{});
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had)toast('<b>Nova versão do app.</b> Toque para atualizar.',()=>location.reload())})});
