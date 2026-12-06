// ---------- Percepção: treino de ouvido em níveis, com XP, estrelas, sequência e conquistas ----------
const PMA={ctx:null,bus:null};
function pmCtx(){if(!PMA.ctx)PMA.ctx=new (window.AudioContext||window.webkitAudioContext)();PMA.ctx.resume?.();return PMA.ctx}
function pmHush(){if(PMA.bus){const g=PMA.bus,t=PMA.ctx.currentTime;try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.05)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},150)}PMA.bus=null}
const mf=n=>440*Math.pow(2,(n-69)/12);
function pmNote(bus,n,at,dur,vol){const c=PMA.ctx;[[1,"triangle",1],[2,"sine",.22],[3,"sine",.07]].forEach(([h,ty,a])=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=mf(n)*h;
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol*a,at+.008);g.gain.exponentialRampToValueAtTime(vol*a*.3,at+.35);g.gain.exponentialRampToValueAtTime(.0003,at+dur+.3);o.connect(g);g.connect(bus);o.start(at);o.stop(at+dur+.35)})}
function pmPlay(evs){pmHush();const c=pmCtx(),bus=c.createGain();bus.gain.value=1;bus.connect(c.destination);PMA.bus=bus;const t0=c.currentTime+.08;
 evs.forEach(e=>{const v=e.v||.42/Math.sqrt(e.n.length);e.n.forEach(n=>pmNote(bus,n,t0+e.t,e.d,v))})}
function pmVoic(root,iv,bass){const ns=iv.map(x=>{let m=60+md(root)+x;while(m>72)m-=12;while(m<57)m+=12;return m}).sort((a,b)=>a-b);let b=36+md(bass==null?root:bass);if(b<40)b+=12;return[b,...ns]}
const pmCad=k=>[[0,[0,4,7]],[5,[0,4,7]],[7,[0,4,7]],[0,[0,4,7]]].map(([r,iv],i)=>({t:i*.55,d:.5,n:pmVoic(k+r,iv)}));
const pmRnd=a=>a[Math.floor(Math.random()*a.length)];
const pmShuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// graus de acorde no tom maior: [distância da tônica, intervalos, baixo]
const PDEG={"1":[0,[0,4,7]],"2":[2,[0,3,7]],"3":[4,[0,3,7]],"4":[5,[0,4,7]],"5":[7,[0,4,7]],"6":[9,[0,3,7]],"7":[11,[0,3,6]],"b7":[10,[0,4,7]],"4m":[5,[0,3,7]],"b6":[8,[0,4,7]],"5/7":[7,[0,4,7],11],"1/3":[0,[0,4,7],4],"4/1":[5,[0,4,7],0]};
const pmCh=(k,d)=>{const[x,iv,b]=PDEG[d];return pmVoic(k+x,iv,b==null?null:k+b)};
const PSC={"1":0,"2":2,"b3":3,"3":4,"4":5,"5":7,"6":9,"b7":10,"7":11};
const PQ={maior:[0,4,7],menor:[0,3,7],diminuto:[0,3,6],"7":[0,4,7,10],"7M":[0,4,7,11],m7:[0,3,7,10],sus4:[0,5,7]};
const PIN={1:"2ª menor",2:"2ª maior",3:"3ª menor",4:"3ª maior",5:"4ª justa",6:"trítono",7:"5ª justa",8:"6ª menor",9:"6ª maior",10:"7ª menor",11:"7ª maior",12:"oitava"};
const PPROG=["1 5 6 4","1 4 6 5","6 4 1 5","1 6 4 5","4 1 5 6","1 4 1 5","2 5 1 1","1 3 4 5","4 5 3 6","1 5 4 5","6 5 4 5","1 2 4 5","4 5 6 6","1 4 5 4"];
// geradores: cada pergunta tem o som, a resposta, as opções e o som de cada opção (para comparar quando erra)
function qAcorde(L){const k=Math.floor(Math.random()*12),d=pmRnd(L);return{cad:k,ans:d,opts:L,snd:o=>[...pmCad(k),{t:2.6,d:1.2,n:pmCh(k,o)}],only:o=>[{t:0,d:1.2,n:pmCh(k,o)}]}}
function qGrau(L){const k=Math.floor(Math.random()*12),d=pmRnd(L),tn=n=>{let m=60+md(k);if(m>66)m-=12;return m+PSC[n]};return{cad:k,ans:d,opts:L,snd:o=>[...pmCad(k),{t:2.6,d:1.1,n:[tn(o)],v:.5}],only:o=>[{t:0,d:1.1,n:[tn(o)],v:.5}]}}
function qQual(L){const r=Math.floor(Math.random()*12),d=pmRnd(L),ch=o=>pmVoic(r,PQ[o]);return{ans:d,opts:L,snd:o=>{const n=ch(o);return[...n.slice(1).map((x,i)=>({t:i*.28,d:.9,n:[x],v:.4})),{t:n.length*.28+.1,d:1.4,n}]},only:null}}
function qInt(L,lvl){const st=pmRnd(L),lo=55+Math.floor(Math.random()*10),dir=lvl>=3?pmRnd(["sobe","desce","junto"]):"sobe";
 const s=o=>{const a=dir=="desce"?lo+o:lo,b=dir=="desce"?lo:lo+o;return dir=="junto"?[{t:0,d:1.4,n:[a,b],v:.35}]:[{t:0,d:.8,n:[a],v:.45},{t:.85,d:1,n:[b],v:.45}]};
 return{ans:String(st),opts:L.map(String),lab:o=>PIN[o],snd:o=>s(+o),only:null,hint:dir=="sobe"?"":dir=="desce"?"descendo":"as duas juntas"}}
function qProg(cfg){const k=Math.floor(Math.random()*12),p=pmRnd(PPROG),snd=o=>[{t:0,d:.9,n:pmCh(k,"1"),v:.25},...o.split(" ").map((d,i)=>({t:1.3+i*1.05,d:1,n:pmCh(k,d)}))];
 if(cfg.dit)return{cad:k,ans:p,dit:["1","2","3","4","5","6"],snd,only:snd};
 const opts=pmShuf([p,...pmShuf(PPROG.filter(x=>x!=p)).slice(0,cfg.k-1)]);return{cad:k,ans:p,opts,snd,only:snd}}
const PT=[
 {id:"acordes",nm:"Acordes em graus",ic:"🎹",ds:"Ouça o tom e diga o grau do acorde",lv:[["1","4","5"],["1","4","5","6"],["1","2","4","5","6"],["1","2","3","4","5","6"],["1","4","5","6","b7","4m"],["1","5/7","6","4","1/3","2"]],gen:qAcorde},
 {id:"prog",nm:"Progressões",ic:"🔁",ds:"Reconheça a sequência de 4 acordes",lv:[{k:2},{k:3},{k:4},{dit:1}],gen:qProg,lvn:["Escolha entre 2","Escolha entre 3","Escolha entre 4","Ditado: monte os 4 acordes"]},
 {id:"graus",nm:"Notas na escala",ic:"🎵",ds:"Ouça o tom e diga o grau da nota",lv:[["1","3","5"],["1","2","3","4","5"],["1","2","3","4","5","6","7"],["1","2","b3","3","4","5","6","b7","7"]],gen:qGrau},
 {id:"qual",nm:"Maior ou menor",ic:"🙂",ds:"Diga o tipo do acorde",lv:[["maior","menor"],["maior","menor","diminuto"],["maior","menor","7","7M"],["maior","menor","7","7M","m7","sus4"]],gen:qQual},
 {id:"int",nm:"Intervalos",ic:"↕️",ds:"A distância entre duas notas",lv:[[4,7,12],[2,4,5,7,12],[2,3,4,5,7,9,12],[1,2,3,4,5,6,7,8,9,10,11,12]],gen:qInt}];
const PRANK=[[0,"Iniciante"],[200,"Aprendiz"],[600,"Músico"],[1500,"Veterano"],[3000,"Mestre"]];
const PACH=[["primeiro","Primeiro passo","Termine uma rodada"],["perfeito","Perfeito","3 estrelas em um nível"],["145","Ouvido de 1-4-5","2 estrelas no nível 1 de Acordes"],["combo10","Combo 10","10 acertos seguidos"],["fogo3","Em chamas","3 dias seguidos"],["semana","Uma semana","7 dias seguidos"],["cem","Cem acertos","100 respostas certas"],["desafio","Desafio do dia","Complete um desafio do dia"],["ditado","Ditado","2 estrelas no ditado de progressões"],["completo","Músico completo","Nível 3 liberado em todas as trilhas"]];
let PS;try{PS=JSON.parse(localStorage.getItem("ss-pm")||"null")}catch(e){}PS=PS||{xp:0,best:{},days:{},streak:0,last:"",ach:[],ok:0,cmax:0,dd:""};
const pmSave=()=>{try{localStorage.setItem("ss-pm",JSON.stringify(PS))}catch(e){}};
const pmDay=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const pmStars=(t,l)=>(PS.best[t]||{})[l]||0;
const pmOpen=(t,l)=>l==0||pmStars(t,l-1)>=2;
function pmRank(){let r=PRANK[0],n=null;for(let i=0;i<PRANK.length;i++)if(PS.xp>=PRANK[i][0]){r=PRANK[i];n=PRANK[i+1]||null}return{r,n}}
let PR=null;// rodada atual
function pmStart(ti,li,daily){const qs=[];const N=daily?10:PT[ti].id=="prog"&&PT[ti].lv[li].dit?6:10;
 for(let i=0;i<N;i++){let a=ti,b=li;if(daily){const op=[];PT.forEach((T,x)=>T.lv.forEach((_,y)=>{if(pmOpen(T.id,y))op.push([x,y])}));[a,b]=pmRnd(op)}const T=PT[a];qs.push({...T.gen(T.lv[b],b),ti:a,li:b})}
 PR={ti,li,daily,qs,i:0,ok:0,xp:0,combo:0,done:false,pick:null,dit:[],newAch:[]};pmView();pmQ(true)}
function pmQ(play){const q=PR.qs[PR.i];PR.pick=null;PR.dit=[];if(play)setTimeout(()=>pmPlay(q.snd(q.ans)),150)}
function pmAnswer(o){const q=PR.qs[PR.i];if(PR.pick!=null)return;PR.pick=o;const ok=o==q.ans;
 if(ok){PR.ok++;PR.combo++;let g=10+(PR.combo>=3?5:0);if(PR.daily)g*=2;PR.xp+=g;PS.ok++;if(PR.combo>PS.cmax)PS.cmax=PR.combo;pmFx(true)}else{PR.combo=0;pmFx(false)}
 pmView();if(ok)PR.tm=setTimeout(()=>pmNext(),1100)}
function pmFx(ok){const c=pmCtx(),t=c.currentTime+.02,bus=c.createGain();bus.gain.value=.12;bus.connect(c.destination);(ok?[76,83]:[52,51]).forEach((n,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=ok?"sine":"square";o.frequency.value=mf(n);g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(1,t+i*.09+.01);g.gain.exponentialRampToValueAtTime(.001,t+i*.09+.2);o.connect(g);g.connect(bus);o.start(t+i*.09);o.stop(t+i*.09+.25)})}
function pmNext(){clearTimeout(PR.tm);if(PR.i<PR.qs.length-1){PR.i++;pmView();pmQ(true)}else pmEnd()}
function pmEnd(){PR.done=true;pmHush();const r=PR.ok/PR.qs.length,st=r==1?3:r>=.8?2:r>=.6?1:0;PR.st=st;const T=PT[PR.ti];
 if(!PR.daily){PS.best[T.id]=PS.best[T.id]||{};PR.unl=st>=2&&pmStars(T.id,PR.li)<2&&PR.li<T.lv.length-1;if(st>pmStars(T.id,PR.li))PS.best[T.id][PR.li]=st}
 else if(PS.dd!=pmDay()){PS.dd=pmDay();PR.xp+=30;PR.bonus=30}
 PS.xp+=PR.xp;const d=pmDay(),y=pmDay(new Date(Date.now()-864e5));PS.days[d]=(PS.days[d]||0)+PR.xp;
 if(PS.last!=d){PS.streak=PS.last==y?PS.streak+1:1;PS.last=d}
 const has=a=>PS.ach.includes(a),give=a=>{if(!has(a)){PS.ach.push(a);PR.newAch.push(a)}};
 give("primeiro");if(st==3)give("perfeito");if(pmStars("acordes",0)>=2)give("145");if(PS.cmax>=10)give("combo10");if(PS.streak>=3)give("fogo3");if(PS.streak>=7)give("semana");if(PS.ok>=100)give("cem");if(PR.daily)give("desafio");if(pmStars("prog",3)>=2)give("ditado");
 if(PT.every(T=>pmOpen(T.id,2)))give("completo");pmSave();pmView()}
function pmLab(q,o){if(q.lab)return q.lab(o);return ["acordes","prog","graus"].includes(PT[q.ti].id)?toRom(o):o}
function pmView(){if(view!="treino")return;set.hidden=true;document.querySelector("nav.pg").hidden=true;hs("#percepcao");
 if(!PR){sub.innerHTML='';m.innerHTML=pmHome();pmBindHome();return}
 sub.innerHTML='<button id="pmX">‹ Sair da rodada</button>';document.getElementById("pmX").onclick=()=>{clearTimeout(PR.tm);pmHush();PR=null;pmView()};
 if(PR.done){m.innerHTML=pmEndHTML();pmBindEnd();return}
 const q=PR.qs[PR.i],T=PT[q.ti],pk=PR.pick,ok=pk!=null&&pk==q.ans;
 let h='<div class="pmr"><div class="pmt"><b>'+(PR.daily?"⚡ Desafio do dia":T.ic+" "+esc(T.nm)+" · Nível "+(PR.li+1))+'</b><span class="pmcb">'+(PR.combo>=2?"🔥 "+PR.combo+" seguidas":"")+'</span><span class="pmxp">+'+PR.xp+' XP</span></div>'+
  '<div class="pmdots">'+PR.qs.map((_,i)=>'<i class="'+(i<PR.i?"d":i==PR.i?"c":"")+'"></i>').join("")+'</div>'+
  '<p class="pmq">'+(PR.daily?T.ic+" "+esc(T.ds):esc(T.ds))+(q.hint?' <small>('+q.hint+')</small>':'')+'</p>'+
  '<div class="strow pmplay"><button type="button" class="go big" id="pmPl">▶ Ouvir de novo</button>'+(q.cad!=null?'<button type="button" id="pmCd">Ouvir o tom</button>':'')+'</div>';
 if(q.dit){const sl=[0,1,2,3].map(i=>PR.dit[i]||"?");h+='<div class="pmslots">'+sl.map((x,i)=>'<span class="'+(pk!=null?(q.ans.split(" ")[i]==x?"okd":"bad"):"")+'">'+(x=="?"?x:toRom(x))+'</span>').join("")+'</div>';
  if(pk==null)h+='<div class="pmopts">'+q.dit.map((o,i)=>'<button type="button" data-d="'+o+'"><b>'+toRom(o)+'</b><small>'+(i+1)+'</small></button>').join("")+'<button type="button" id="pmUndo">⌫</button></div>'}
 else h+='<div class="pmopts'+(q.opts.some(o=>String(o).length>4)?' wide':'')+'">'+q.opts.map((o,i)=>'<button type="button" data-o="'+esc(o)+'" class="'+(pk!=null?(o==q.ans?"okd":o==pk?"bad":"dim"):"")+'"><b>'+esc(pmLab(q,o))+'</b><small>'+(i+1)+'</small></button>').join("")+'</div>';
 if(pk!=null){h+='<div class="pmfb '+(ok?"ok":"no")+'">'+(ok?pmRnd(["Isso!","Mandou bem!","Certo!","Ouvido afiado!"]):'Era <b>'+esc(q.dit?toRom(q.ans):pmLab(q,q.ans))+'</b>.')+'</div>';
  if(!ok){h+='<div class="strow pmcmp"><button type="button" id="pmHa">Ouvir o certo</button>'+(!q.dit?'<button type="button" id="pmHb">Ouvir o que marquei</button>':'')+'<button type="button" class="go" id="pmNx">Próxima ›</button></div>'}}
 h+='</div>';m.innerHTML=h;pmBindQ()}
function pmBindQ(){const q=PR.qs[PR.i],$=i=>document.getElementById(i);
 $("pmPl").onclick=()=>pmPlay(q.snd(q.ans));const cd=$("pmCd");if(cd)cd.onclick=()=>pmPlay(pmCad(q.cad));
 m.querySelectorAll(".pmopts [data-o]").forEach(b=>b.onclick=()=>pmAnswer(b.dataset.o));
 m.querySelectorAll(".pmopts [data-d]").forEach(b=>b.onclick=()=>{if(PR.dit.length<4){PR.dit.push(b.dataset.d);pmPlay((q.only||q.snd)(PR.dit.join(" ")).filter((e,i)=>i==PR.dit.length).map(e=>({...e,t:0})));if(PR.dit.length==4){const a=PR.dit.join(" ");PR.pick=null;pmAnswer(a)}else pmView()}});
 const u=$("pmUndo");if(u)u.onclick=()=>{PR.dit.pop();pmView()};
 const ha=$("pmHa");if(ha)ha.onclick=()=>pmPlay((q.only||q.snd)(q.ans));const hb=$("pmHb");if(hb)hb.onclick=()=>pmPlay((q.only||q.snd)(PR.pick));
 const nx=$("pmNx");if(nx)nx.onclick=pmNext}
function pmEndHTML(){const T=PT[PR.ti],st=PR.st;
 return '<div class="pmend"><div class="pmstars">'+[1,2,3].map(i=>'<span class="'+(i<=st?"on":"")+'">★</span>').join("")+'</div><h2>'+PR.ok+' de '+PR.qs.length+'</h2>'+
  '<p class="pmgain">+'+PR.xp+' XP'+(PR.bonus?' (com bônus do desafio)':'')+'</p>'+
  (PR.unl?'<p class="pmunl">🔓 Nível '+(PR.li+2)+' liberado!</p>':(!PR.daily&&st<2?'<p class="meta">Faça 8 de 10 para liberar o próximo nível.</p>':''))+
  PR.newAch.map(a=>{const x=PACH.find(z=>z[0]==a);return'<p class="pmach">🏅 Conquista: <b>'+x[1]+'</b></p>'}).join("")+
  '<div class="acts">'+(PR.daily?'':'<button type="button" class="go" id="pmAg">Jogar de novo</button>')+(PR.unl?'<button type="button" class="go" id="pmNl">Próximo nível ›</button>':'')+'<button type="button" id="pmHm">Voltar às trilhas</button></div></div>'}
function pmBindEnd(){const $=i=>document.getElementById(i),ti=PR.ti,li=PR.li;const ag=$("pmAg");if(ag)ag.onclick=()=>pmStart(ti,li);const nl=$("pmNl");if(nl)nl.onclick=()=>pmStart(ti,li+1);$("pmHm").onclick=()=>{PR=null;pmView()}}
function pmHome(){const{r,n}=pmRank(),today=PS.days[pmDay()]||0,goal=60,alive=PS.last==pmDay()||PS.last==pmDay(new Date(Date.now()-864e5));
 let h='<div class="head"><div><h2>Percepção '+BETA+'</h2><div class="meta">Treine o ouvido em níveis. 8 de 10 libera o próximo nível.</div></div></div>'+
 '<div class="pmhud"><div class="pmrk"><b>'+r[1]+'</b><span>'+PS.xp+' XP'+(n?' · faltam '+(n[0]-PS.xp)+' para '+n[1]:'')+'</span><div class="pmbar"><i style="width:'+(n?Math.round(100*(PS.xp-r[0])/(n[0]-r[0])):100)+'%"></i></div></div>'+
  '<div class="pmst"><span class="big">🔥 '+(alive?PS.streak:0)+'</span><span>dia'+((alive?PS.streak:0)==1?'':'s')+' seguido'+((alive?PS.streak:0)==1?'':'s')+'</span></div>'+
  '<div class="pmst"><span class="big">'+Math.min(today,goal)+'/'+goal+'</span><span>meta de hoje</span><div class="pmbar"><i style="width:'+Math.min(100,Math.round(100*today/goal))+'%"></i></div></div></div>'+
 '<button type="button" class="pmdaily'+(PS.dd==pmDay()?' done':'')+'" id="pmDy"><b>⚡ Desafio do dia</b><span>'+(PS.dd==pmDay()?'Feito hoje ✓ (pode jogar de novo, sem bônus)':'10 perguntas misturadas · XP em dobro + 30 de bônus')+'</span></button>'+
 '<div class="pmtracks">'+PT.map((T,ti)=>'<section class="pmtrack"><h3>'+T.ic+' '+esc(T.nm)+'</h3><p class="meta">'+esc(T.ds)+'</p><div class="pmlv">'+T.lv.map((L,li)=>{const op=pmOpen(T.id,li),s=pmStars(T.id,li);
   return '<button type="button" data-t="'+ti+'" data-l="'+li+'"'+(op?'':' disabled')+' title="'+esc(T.lvn?T.lvn[li]:L.map(x=>T.id=="int"?PIN[x]:["acordes","graus"].includes(T.id)?toRom(x):x).join(", "))+'"><b>'+(op?li+1:'🔒')+'</b><small>'+(op?'★★★'.slice(0,s)+'<em>'+'★★★'.slice(s)+'</em>':'&nbsp;')+'</small></button>'}).join("")+'</div>'+
   '<p class="pmnext meta">'+(()=>{let li=T.lv.findIndex((_,i)=>pmOpen(T.id,i)&&pmStars(T.id,i)<2);if(li<0)li=T.lv.length-1;return'Nível '+(li+1)+': '+esc(T.lvn?T.lvn[li]:T.lv[li].map(x=>T.id=="int"?PIN[x]:["acordes","graus"].includes(T.id)?toRom(x):x).join(", "))})()+'</p></section>').join("")+'</div>'+
 '<section class="sec"><h3>Conquistas <span class="meta">'+PS.ach.length+' de '+PACH.length+'</span></h3><div class="pmachs">'+PACH.map(([id,nm,ds])=>'<div class="'+(PS.ach.includes(id)?"on":"")+'"><b>'+(PS.ach.includes(id)?"🏅":"🔒")+' '+nm+'</b><small>'+ds+'</small></div>').join("")+'</div></section>'+
 '<div class="acts"><button type="button" id="pmSh">Enviar meu progresso</button><button type="button" id="pmRs" class="danger">Zerar progresso</button></div>';return h}
function pmBindHome(){m.querySelectorAll(".pmlv button").forEach(b=>b.onclick=()=>pmStart(+b.dataset.t,+b.dataset.l));
 document.getElementById("pmDy").onclick=()=>pmStart(0,0,true);
 document.getElementById("pmSh").onclick=()=>{const{r}=pmRank();wa("🎧 Percepção: "+r[1]+" · "+PS.xp+" XP · 🔥 "+PS.streak+(PS.streak==1?" dia":" dias")+"\n"+PT.map(T=>T.ic+" "+T.nm+": "+T.lv.map((_,i)=>pmStars(T.id,i)).filter(Boolean).length+"/"+T.lv.length+" níveis").join("\n")+"\nConquistas: "+PS.ach.length+"/"+PACH.length+"\n"+SITE+"#percepcao")};
 const rs=document.getElementById("pmRs");rs.onclick=()=>{if(!rs.dataset.arm){rs.dataset.arm=1;rs.textContent="Toque de novo para zerar";return}PS={xp:0,best:{},days:{},streak:0,last:"",ach:[],ok:0,cmax:0,dd:""};pmSave();pmView()}}
function pmKey(e){if(!PR||PR.done)return;const k=e.key,q=PR.qs[PR.i];
 if(k==" "){e.preventDefault();pmPlay(q.snd(q.ans))}else if(k=="Enter"&&PR.pick!=null){e.preventDefault();pmNext()}
 else if(/^[1-9]$/.test(k)&&PR.pick==null){e.preventDefault();const b=m.querySelectorAll(".pmopts button[data-o],.pmopts button[data-d]")[+k-1];b&&b.click()}}
