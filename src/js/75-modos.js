// ---------- Modos: Tocar, Estudar e Cuidar do banco (beta) ----------
// Tocar (padrão): repertório, banco e mapa. Estudar: Estúdio, Percepção, Ouvir o mapa.
// Cuidar do banco (ligado nos Ajustes): conferência, fila de correções, repertórios oficiais, uso.
const BETA='<span class="beta" title="Em teste: pode mudar e pode ter erro">beta</span>';

// ---- uso: contado neste aparelho; no GoatCounter só se CONFIG.goatcounter estiver preenchido (sem dados pessoais)
let USO;try{USO=JSON.parse(localStorage.getItem("ss-uso")||"null")}catch(e){}USO=USO||{c:{},d:{},desde:pmDay()};let usoT=0;
function track(ev){USO.c[ev]=(USO.c[ev]||0)+1;USO.d[pmDay()]=1;clearTimeout(usoT);usoT=setTimeout(()=>{try{localStorage.setItem("ss-uso",JSON.stringify(USO))}catch(e){}},800);
 if(CONFIG.goatcounter&&navigator.onLine!==false){try{new Image().src="https://"+CONFIG.goatcounter+".goatcounter.com/count?p="+encodeURIComponent("/"+ev)+"&rnd="+Math.random().toString(36).slice(2)}catch(e){}}}
function usoTxt(){const top=Object.entries(USO.c).sort((a,b)=>b[1]-a[1]);return{dias:Object.keys(USO.d).length,top}}
function usoHTML(){const u=usoTxt();if(!u.top.length)return'<p class="meta">Ainda sem uso registrado.</p>';
 return'<p class="meta">Uso neste aparelho desde '+esc(USO.desde.split("-").reverse().join("/"))+': '+u.dias+' dia'+(u.dias==1?'':'s')+'.</p><div class="chips2 uso">'+u.top.slice(0,12).map(([k,v])=>'<span>'+esc(usoNome(k))+' <b>'+v+'</b></span>').join("")+'</div>'}
const USON={"tela:set":"Repertório","tela:bank":"Banco","tela:song":"Música pelo banco","tela:k":"Qual o tom","tela:estudar":"Estudar","tela:studio":"Estúdio","tela:treino":"Percepção","tela:cuidar":"Cuidar do banco",musica:"Músicas abertas",pedal:"Pedal/teclado",culto:"Modo Culto",mais:"+ Música",emendar:"Mesmo tom",dinamica:"Dinâmica",erro:"Algo errado",enviar:"Envios","busca-letra":"Busca por trecho","ouvir-mapa":"Ouvir o mapa",ajuste:"Ajustar tocando",conferir:"Conferências"};
const usoNome=k=>USON[k]||k;

// ---- selo de conferida
function cfPill(s){if(!s.s)return"";
 if(s.cf)return'<span class="pill ok" title="Conferida tocando'+(s.cf.por?" por "+esc(s.cf.por):"")+(s.cf.em?" em "+esc(s.cf.em.split("-").reverse().join("/")):"")+(s.cfl?". Salva só neste aparelho; falta ir para o banco.":"")+'">'+(s.cfl?"conferida aqui":"conferida")+'</span>';
 return'<span class="pill nc" title="Ninguém conferiu este mapa tocando ainda. Beta: confira antes do culto.">não conferida</span>'}
function confApply(){for(const id in BANK){let o=null;try{o=JSON.parse(localStorage.getItem("ss-conf-"+id)||"null")}catch(e){}if(o)confApply1(id,o,false)}}
function confApply1(id,o,live){const s=BANK[id];if(!s||!s.s)return;
 if(!live&&s.cf&&!s.cfl){try{localStorage.removeItem("ss-conf-"+id)}catch(e){}return}// o banco já tem a conferência
 if(o.nomes&&o.nomes.length==s.s.length){const tb=s.tb||[];o.nomes.forEach((n,i)=>{const old=s.s[i][0];if(n&&n!=old){s.s[i][0]=n;const j=tb.indexOf(old);if(j>=0)tb[j]=n}})}
 if(o.bpm)s.bpm=o.bpm;if(o.ok){s.cf={por:o.por,em:o.em};s.cfl=1}}
function cfPatch(id){const s=BANK[id],raw=s.raw||[];
 return{[id]:{...(s.cf?{conferida:{por:s.cf.por||"",em:s.cf.em}}:{}),...(s.bpm?{bpm:s.bpm}:{}),
  secoes:s.s.map((x,i)=>{const r={...(raw[i]||{})};r.nome=x[0];r.graus=x[2].replace(/;/g," ; ").replace(/\|/g," | ");if(x[4])r.nota=x[4];return r})}}}

// ---- enviar: fila do GitHub (fica registrado), WhatsApp ou copiar
function sendDlg(title,body,waText){track("enviar");
 openDlg('<h3>Enviar</h3><p class="meta">Na fila do GitHub o pedido fica registrado até alguém resolver (precisa de conta grátis no GitHub). No WhatsApp chega no grupo, mas pode se perder.</p>'+
  '<div class="mlist"><button type="button" id="sGh"><b>Registrar na fila (GitHub)</b><small>recomendado</small></button><button type="button" id="sWa"><b>Mandar no WhatsApp</b></button><button type="button" id="sCp"><b>Copiar o texto</b></button></div>',D=>{
  D.querySelector("#sGh").onclick=()=>{window.open("https://github.com/"+CONFIG.repo+"/issues/new?title="+encodeURIComponent(title)+"&body="+encodeURIComponent(body.slice(0,6000)),"_blank","noopener");closeDlg()};
  D.querySelector("#sWa").onclick=()=>{wa(waText||title+"\n"+body);closeDlg()};
  D.querySelector("#sCp").onclick=async e=>{const b=e.currentTarget.querySelector("b");try{await navigator.clipboard.writeText(title+"\n\n"+body);b.textContent="Copiado ✓"}catch(_){b.textContent="Não deu para copiar"}}})}

// ---- menu ⋯ da música: tudo o que não é o mapa fica aqui
function songMenu(s){const id=idOf(s),base=view=="set"?CS().sh:0,d0=base+off,inSet=view=="set",it=[];
 if(inSet&&s.s)it.push(["din","Dinâmica desta música","só voz, cresce, final… por parte, neste repertório"]);
 if(s.o)it.push(["eq","Músicas no mesmo tom","para emendar sem parar"]);
 it.push(["fb","Algo errado nesta música?","avise a equipe"]);
 if(s.s&&s.o)it.push(["mp",MP.show===id?"Esconder o Ouvir o mapa":"Ouvir o mapa","o app toca o mapa com piano e clique (estudo)"]);
 if(s.u)it.push(["cc","Abrir no Cifra Club ↗","cifra completa com letra"]);
 if(s.s)it.push(["nt","Meus riffs e anotações","e quando a música foi tocada"]);
 if(CUIDAR&&s.s&&s.o){it.push(["cf","Conferir esta música","nomes das partes, BPM e selo de conferida"]);it.push(["aj","Ajustar tocando","corrigir acordes pelo microfone"])}
 openDlg('<h3>'+esc(s.t)+'</h3><div class="mlist">'+it.map(([k,t,d])=>'<button type="button" data-k="'+k+'"><b>'+t+'</b>'+(d?'<small>'+d+'</small>':'')+'</button>').join("")+'</div>',D=>{
  D.querySelectorAll(".mlist button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;
   if(k=="mp"){closeDlg();MP.show=MP.show===id?null:id;if(!MP.show&&MP.on)mpStop();if(MP.show)track("ouvir-mapa");render();if(MP.show)setTimeout(()=>document.querySelector(".mpb")?.scrollIntoView?.({block:"center",behavior:"smooth"}),60)}
   else if(k=="eq")sameKeyDlg(s,d0);else if(k=="din")dinDlg(s);else if(k=="fb")fbDlg(s);
   else if(k=="cc"){closeDlg();window.open("https://www.cifraclub.com.br/"+s.u+"/#key="+md(I[s.o]+d0-9),"_blank","noopener")}
   else if(k=="nt"){closeDlg();const mm=document.getElementById("mais");if(mm){mm.open=true;mm.scrollIntoView?.({behavior:"smooth"})}}
   else if(k=="cf")cfDlg(s);else if(k=="aj"){closeDlg();track("ajuste");ajOpen(s,base)}})})}
function sameKeyDlg(s,d0){const h=emenda(s,d0);track("emendar");
 openDlg('<h3>Músicas no mesmo tom</h3>'+(h||'<p class="meta">Nenhuma música do banco cabe neste tom.</p>'),D=>{const det=D.querySelector("details");if(det)det.open=true;
  D.querySelectorAll(".emenda button").forEach(b=>b.onclick=()=>{closeDlg();emendar(b.dataset.b,b.dataset.k)})})}

// ---- dinâmica por parte (fica no item do repertório)
const DTAGS=["Só voz","Entra banda","Suave","Cresce","Para tudo","Repete","Final"];
function dinDlg(s){const L=SETS[li],x=L.S[cur],din=JSON.parse(JSON.stringify(x.din||{}));
 openDlg('<h3>Dinâmica: '+esc(s.t)+'</h3><p class="meta">Marque o que acontece em cada parte neste repertório. Aparece no mapa, também no Modo Culto.</p>'+
  '<label class="lb">Geral<input id="dO" class="inp" value="'+esc(x.o||"")+'" placeholder="Ex.: começa só teclado, sobe no 2º refrão"></label>'+
  s.s.map(([nm])=>'<div class="drow"><b>'+esc(nm)+'</b><div class="chips2">'+DTAGS.map(t=>'<button type="button" data-s="'+esc(nm)+'" data-t="'+t+'" class="'+((din[nm]||[]).includes(t)?"on":"")+'">'+t+'</button>').join("")+'</div></div>').join("")+
  '<div class="acts"><button type="button" class="go" id="dSv">Salvar</button></div>',D=>{
  D.querySelectorAll(".drow button").forEach(b=>b.onclick=()=>{const n=b.dataset.s,t=b.dataset.t,a=new Set(din[n]||[]);a.has(t)?a.delete(t):a.add(t);if(a.size)din[n]=DTAGS.filter(z=>a.has(z));else delete din[n];b.classList.toggle("on")});
  D.querySelector("#dSv").onclick=()=>{x.o=D.querySelector("#dO").value.trim();if(Object.keys(din).length)x.din=din;else delete x.din;saveSet(L);reindex();li=SETS.indexOf(L);closeDlg();track("dinamica");render()}})}

// ---- Estudar
function estView(){sub.innerHTML="";set.hidden=true;document.querySelector("nav.pg").hidden=true;hs("#estudar");
 m.innerHTML='<div class="head"><div><h2>Estudar '+BETA+'</h2><div class="meta">Ferramentas para treinar em casa ou no ensaio. Ficam fora do repertório para não atrapalhar no culto.</div></div></div><div class="esth">'+
  [["studio","🎧","Estúdio","Treine em cima da gravação: velocidade, tom, metrônomo, loop e acordes tirados do áudio."],["treino","👂","Percepção","Treino de ouvido em níveis: acordes em graus (I, IV, V…), progressões, notas e intervalos."],["mapa","🎹","Ouvir o mapa","Escolha uma música e o app toca o mapa com piano e clique, no BPM que você marcar."]]
  .map(([v,i,t,d])=>'<button type="button" class="estc" data-v="'+v+'"><i>'+i+'</i><b>'+t+' '+BETA+'</b><span>'+d+'</span></button>').join("")+'</div>';
 m.querySelectorAll(".estc").forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v=="mapa"){picker(id=>{bid=id;view="song";MP.show=id;track("ouvir-mapa");render();scrollTo(0,0)},true,"Qual música você quer ouvir?");return}view=v;render();scrollTo(0,0)})}

// ---- Cuidar do banco
let GHI=null,GHE="";
function ghLoad(){GHE="";fetch("https://api.github.com/repos/"+CONFIG.repo+"/issues?state=open&per_page=50",{headers:{Accept:"application/vnd.github+json"}})
 .then(r=>r.ok?r.json():Promise.reject(new Error("GitHub respondeu "+r.status)))
 .then(a=>{GHI=a.filter(i=>!i.pull_request&&/^\[(correção|conferência|apelido|repertório|ajuste|culto)\]/i.test(i.title))})
 .catch(e=>{GHE=navigator.onLine===false?"Sem internet agora.":e.message})
 .finally(()=>{const q=document.getElementById("ghq");if(q){q.innerHTML=ghHTML();ghBind(q)}})}
function ghHTML(){if(GHE)return'<p class="note warnt">Não consegui ler a fila: '+esc(GHE)+'</p>';if(GHI==null)return'<p class="meta">Carregando a fila…</p>';
 if(!GHI.length)return'<p class="meta">Nenhum pedido aberto na fila.</p>';
 return'<ul class="ghl">'+GHI.map(i=>{const r=(i.body||"").match(/#m\/([\w-]+)/),bid_=r&&BANK[r[1]]?r[1]:"";
  return'<li><b>'+esc(i.title)+'</b><small>#'+i.number+' · '+esc((i.created_at||"").slice(0,10).split("-").reverse().join("/"))+(i.user?' · '+esc(i.user.login):'')+'</small><span>'+(bid_?'<button type="button" data-b="'+bid_+'">Abrir música</button>':'')+'<a class="btnl" href="'+esc(i.html_url)+'" target="_blank" rel="noopener">Ver ↗</a></span></li>'}).join("")+'</ul>'}
function ghBind(q){q.querySelectorAll("button[data-b]").forEach(b=>b.onclick=()=>{bid=b.dataset.b;view="song";render();scrollTo(0,0)})}
function localChanges(){const ks=[];try{for(let i=0;i<localStorage.length;i++)ks.push(localStorage.key(i))}catch(e){}
 const n=p=>ks.filter(k=>k.startsWith(p)).length,ed=SETS.filter(L=>L.ov).length,lo=SETS.filter(L=>L.loc).length,fx=n("ss-fix-"),cf=n("ss-conf-"),bp=n("ss-bpm-");let al=0;try{al=Object.values(JSON.parse(localStorage.getItem("ss-al")||"{}")).flat().length}catch(e){}
 const p=[];if(lo)p.push(lo+" repertório"+(lo>1?"s":"")+" criado"+(lo>1?"s":""));if(ed)p.push(ed+" repertório"+(ed>1?"s":"")+" editado"+(ed>1?"s":""));if(fx)p.push(fx+" mapa"+(fx>1?"s":"")+" ajustado"+(fx>1?"s":""));if(cf)p.push(cf+" conferência"+(cf>1?"s":""));if(bp)p.push(bp+" BPM");if(al)p.push(al+" apelido"+(al>1?"s":""));
 return{n:lo+ed+fx+cf+bp+al,txt:p.length?"Mudanças salvas só neste aparelho: "+p.join(", ")+".":"",keys:ks.filter(k=>/^ss-(ov-|fix-|conf-|bpm-|al$|sets$)/.test(k))}}
function cuView(){sub.innerHTML="";set.hidden=true;document.querySelector("nav.pg").hidden=true;hs("#cuidar");
 const withMap=Object.keys(BANK).filter(k=>BANK[k].s),top=withMap.slice().sort((a,b)=>(PLAYED[b]||[]).length-(PLAYED[a]||[]).length||BANK[a].t.localeCompare(BANK[b].t,"pt")).slice(0,30);
 const okN=top.filter(k=>BANK[k].cf&&!BANK[k].cfl).length,loN=top.filter(k=>BANK[k].cfl).length,allN=withMap.filter(k=>BANK[k].cf&&!BANK[k].cfl).length,loc=localChanges(),ls=SETS.filter(L=>L.loc||L.ov);
 let h='<div class="head"><div><h2>Cuidar do banco '+BETA+'</h2><div class="meta">Para quem cuida dos mapas e dos repertórios oficiais. Banco de '+(DBDATE?esc(DBDATE.split("-").reverse().join("/")):"data desconhecida")+' · app versão '+APP_VERSION+'.</div></div></div>';
 h+='<section class="sec"><h3>Conferência das 30 mais tocadas</h3><p><b>'+okN+' de 30</b> conferidas no banco'+(loN?' · '+loN+' conferidas neste aparelho, falta enviar':'')+' · '+allN+' de '+withMap.length+' no banco todo.</p><div class="pmbar"><i style="width:'+Math.round(100*okN/30)+'%"></i></div>'+
  '<p class="meta">Conferir é tocar o mapa inteiro (com a banda, ou junto com a gravação usando Ouvir o mapa), dar nome às partes e marcar o BPM. Comece pelo topo: são as que mais aparecem nos cultos.</p><ol class="cflist">'+
  top.map(k=>{const s=BANK[k],sem=s.s.some(x=>/^Parte \d/.test(x[0]));return'<li><button type="button" data-b="'+k+'"><b>'+esc(s.t)+'</b><small>'+(PLAYED[k]||[]).length+'× nos cultos · '+(s.cf?(s.cfl?"conferida aqui":"conferida ✓"):"não conferida")+(sem?" · partes sem nome":"")+(s.bpm?" · "+s.bpm+" BPM":"")+'</small></button></li>'}).join("")+'</ol></section>';
 h+='<section class="sec"><h3>Fila de correções</h3><p class="meta">Pedidos que a equipe registrou pelo app (Algo errado, conferências, apelidos, repertórios).</p><div id="ghq">'+ghHTML()+'</div><div class="acts"><button type="button" id="ghR">Atualizar</button><a class="btnl" href="https://github.com/'+CONFIG.repo+'/issues" target="_blank" rel="noopener">Abrir a fila no GitHub ↗</a></div></section>';
 h+='<section class="sec"><h3>Repertórios feitos neste aparelho</h3>'+(ls.length?'<p class="meta">Só ficam iguais em todos os aparelhos depois de publicados no banco.</p><div class="chips2">'+ls.map(L=>'<button type="button" data-pub="'+SETS.indexOf(L)+'">Publicar '+esc(L.d+" · "+salaN(L.g))+(L.ov?" (editado)":"")+'</button>').join("")+'</div>':'<p class="meta">Nenhum.</p>')+'</section>';
 h+='<section class="sec"><h3>Este aparelho</h3><p>'+(loc.txt||"Nenhuma mudança local: o que aparece aqui é igual ao banco.")+'</p>'+usoHTML()+
  '<div class="acts"><button type="button" id="uWa">Enviar relatório de uso</button>'+(loc.n?'<button type="button" id="lcX" class="danger">Apagar mudanças locais</button>':'')+'</div>'+
  (CONFIG.goatcounter?'<p class="meta">Contagem de uso anônima ligada ('+esc(CONFIG.goatcounter)+'.goatcounter.com).</p>':'<p class="meta">A contagem de uso fica só neste aparelho. Para ver o uso da equipe toda, sem dados pessoais: crie uma conta grátis no GoatCounter e ponha o código em <code>src/js/01-config.js</code>.</p>')+'</section>';
 m.innerHTML=h;ghBind(m.querySelector("#ghq"));
 m.querySelectorAll(".cflist button").forEach(b=>b.onclick=()=>{bid=b.dataset.b;view="song";render();scrollTo(0,0);setTimeout(()=>cfDlg(BANK[bid]),80)});
 document.getElementById("ghR").onclick=()=>{GHI=null;document.getElementById("ghq").innerHTML=ghHTML();ghLoad()};
 m.querySelectorAll("[data-pub]").forEach(b=>b.onclick=()=>{const L=SETS[+b.dataset.pub],j=JSON.stringify(repJSON(L),null,2);
  sendDlg("[repertório] "+L.d+" · "+salaN(L.g),"Repertório para virar oficial. Acrescente (ou troque, se já existir) em db/repertorios.json:\n\n```json\n"+j+"\n```",null)});
 document.getElementById("uWa").onclick=()=>{const u=usoTxt();wa("📊 Uso do Meu Repertório (beta) neste aparelho desde "+USO.desde.split("-").reverse().join("/")+": "+u.dias+" dia(s)\n"+u.top.slice(0,15).map(([k,v])=>"• "+usoNome(k)+": "+v).join("\n"))};
 const lx=document.getElementById("lcX");if(lx)lx.onclick=()=>{if(!lx.dataset.arm){lx.dataset.arm=1;lx.textContent="Toque de novo: apaga "+loc.n+" mudança(s) e recarrega";return}try{loc.keys.forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()};
 if(GHI==null&&!GHE)ghLoad()}

// ---- conferência de uma música
const PNOMES=["Intro","Verso","Pré-refrão","Refrão","Ponte","Interlúdio","Solo","Final","Tag"];
function cfDlg(s){if(!s||!s.s)return;const id=idOf(s);let nome="",taps=[];try{nome=localStorage.getItem("ss-nome")||""}catch(e){}
 const bpm0=s.bpm||(()=>{try{return+localStorage.getItem("ss-bpm-"+id)||""}catch(e){return""}})();
 openDlg('<h3>Conferir: '+esc(s.t)+' '+BETA+'</h3><p class="meta">Toque o mapa inteiro, sozinho ou com a gravação (Ouvir o mapa ajuda). Acorde errado: corrija antes em Ajustar tocando.</p>'+
  '<label class="lb">Seu nome<input id="cN" class="inp" value="'+esc(nome)+'" autocomplete="name"></label>'+
  '<p class="lb">Nome de cada parte</p><datalist id="pnl">'+PNOMES.map(n=>'<option value="'+n+'">').join("")+'</datalist>'+
  s.s.map(([nm,cue,g],i)=>'<div class="cfp"><input class="inp" list="pnl" data-i="'+i+'" value="'+esc(nm)+'"><small>'+esc((cue?cue+" · ":"")+g.split(";")[0].replace(/~\d+/g,"").replace(/[_|%]/g," ").trim().split(/\s+/).filter(isCh).map(w=>simple(w)+(isMinD(w)?"m":"")).join(" ").slice(0,48))+'</small></div>').join("")+
  '<div class="row2"><label class="lb">BPM<input id="cB" class="inp" type="number" inputmode="numeric" min="30" max="220" value="'+bpm0+'"></label><button type="button" id="cT" class="tapb">Toque no tempo</button></div>'+
  '<label class="ckl"><input type="checkbox" id="cOk"'+(s.cf?" checked":"")+'> Toquei o mapa inteiro e está certo</label>'+
  '<div class="acts"><button type="button" class="go" id="cSv">Salvar e enviar para o banco</button><button type="button" id="cLo">Só salvar neste aparelho</button></div>',D=>{
  const $=q=>D.querySelector(q);
  $("#cT").onclick=()=>{const t=performance.now();taps=taps.filter(x=>t-x<2500);taps.push(t);if(taps.length>=3)$("#cB").value=Math.round(60000/((taps[taps.length-1]-taps[0])/(taps.length-1)))};
  const collect=()=>{const nomes=[...D.querySelectorAll(".cfp input")].map(x=>x.value.trim()||x.defaultValue),n=$("#cN").value.trim();try{localStorage.setItem("ss-nome",n)}catch(e){}
   const o={nomes,bpm:+$("#cB").value||null,por:n,em:pmDay(),ok:$("#cOk").checked};try{localStorage.setItem("ss-conf-"+id,JSON.stringify(o));if(o.bpm)localStorage.setItem("ss-bpm-"+id,o.bpm)}catch(e){}
   confApply1(id,o,true);track("conferir");return o};
  $("#cLo").onclick=()=>{collect();closeDlg();render()};
  $("#cSv").onclick=()=>{if(!$("#cOk").checked){$("#cOk").closest("label").classList.add("bad");return}const o=collect(),j=JSON.stringify(cfPatch(id),null,2);render();
   sendDlg("[conferência] "+s.t,"Conferida tocando por "+(o.por||"?")+" em "+o.em.split("-").reverse().join("/")+".\n\nAtualize a entrada `"+id+"` em db/musicas.json com estes campos:\n\n```json\n"+j+"\n```\n\n"+SITE+"#m/"+id,
    "✅ Conferi "+s.t+" ("+id+")"+(o.bpm?" · "+o.bpm+" BPM":"")+"\nPartes: "+o.nomes.join(", ")+"\n"+SITE+"#m/"+id)}})}

// ---- boas-vindas (primeira vez) e "Como usar"
function introHTML(){return'<h3>Meu Repertório '+BETA+'</h3><div class="intro">'+
 [["Tudo aqui é beta","Está em teste e pode ter erro. Mapa com o selo <span class=\"pill ok\">conferida</span> foi tocado e conferido por alguém. Os outros: confira antes do culto."],
  ["No culto","Abra o repertório do dia. <b>Modo Culto</b> deixa a tela escura e a letra grande. Com pedal Bluetooth: ↓ passa as partes, → passa as músicas."],
  ["Achou um erro?","Toque em <b>⋯</b> na música e em <b>Algo errado</b>. O pedido vai para a fila da equipe."],
  ["Só lembra de um trecho?","No <b>Banco</b>, digite uma frase da letra."],
  ["Estudar","Estúdio, Percepção e Ouvir o mapa ficam na aba <b>Estudar</b>, longe do culto."]]
 .map(([t,d])=>'<div><b>'+t+'</b><p>'+d+'</p></div>').join("")+'</div><div class="acts"><button type="button" class="go" id="inOk">Começar</button></div>'}
function intro(force){let seen=false;try{seen=localStorage.getItem("ss-intro")=="1"}catch(e){}if((seen||/jsdom/i.test(navigator.userAgent))&&!force)return;
 openDlg(introHTML(),D=>D.querySelector("#inOk").onclick=()=>{try{localStorage.setItem("ss-intro","1")}catch(e){}closeDlg()})}

// ---- painel de Ajustes: Como usar, Cuido do banco, versão e mudanças locais
{const hb=document.getElementById("helpB"),ct=document.getElementById("cuidarT");
 if(hb)hb.onclick=()=>intro(true);
 if(ct){ct.checked=CUIDAR;ct.onchange=()=>{CUIDAR=ct.checked;try{localStorage.setItem("ss-cuidar",CUIDAR?"1":"0")}catch(e){}if(!CUIDAR&&view=="cuidar")view="set";render()}}}
function updVer(){const v=document.getElementById("verL");if(!v)return;const loc=localChanges();
 v.innerHTML='Beta · versão '+APP_VERSION+(DBDATE?' · banco de '+esc(DBDATE.split("-").reverse().join("/")):'')+(loc.n?' · <b title="'+esc(loc.txt)+'">este aparelho tem '+loc.n+' mudança'+(loc.n>1?'s':'')+' local'+(loc.n>1?'is':'')+'</b>':'')}
