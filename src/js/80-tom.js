// ---------- Identificador de tom ----------
const K=document.getElementById("k");let kOn=false,kCh=[],kMin=false;
const KN=i=>NF[md(i)]=="Gb"?"F#":NF[md(i)];
const kname=(t,mi)=>{let n=KN(t);if(mi)n=({Db:"C#",Ab:"G#"})[n]||n;return n+(mi?"m":"")};
const parseCh=w=>{const r=w.match(/^([A-G][#b]?)(.*)$/);if(!r||I[r[1]]==null)return null;const q=r[2];const min=/^(m(?!aj)|min|-)/.test(q)&&!/^maj/.test(q);const dim=/^(dim|°|º|m7\(b5\)|m7b5)/.test(q);return{r:I[r[1]],q:dim?"d":min?"m":"M",txt:w}};
const DIA={M:[[0,"M"],[2,"m"],[4,"m"],[5,"M"],[7,"M"],[9,"m"],[11,"d"]],m:[[0,"m"],[2,"d"],[3,"M"],[5,"m"],[7,"m"],[7,"M"],[8,"M"],[10,"M"],[11,"d"]]};
function scoreKeys(cs){const out=[];for(let t=0;t<12;t++)for(const mo of["M","m"]){let sc=0;cs.forEach((c,i)=>{const iv=md(c.r-t);const ok=DIA[mo].some(([a,q])=>a==iv&&(q==c.q||(c.q=="M"&&q=="M")));
 if(ok){sc+=1;if(iv==0)sc+=1.5;if(iv==5||iv==7)sc+=.5;if(iv==0&&i==0)sc+=1;if(iv==0&&i==cs.length-1)sc+=1.5}else sc-=1});
 out.push({t,mi:mo=="m",sc:sc+(mo=="M"?.01:0)})}
 out.sort((a,b)=>b.sc-a.sc);const mx=out[0].sc||1;return out.slice(0,3).map(o=>({...o,p:Math.max(5,Math.round(100*o.sc/mx))}))}
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
function corr(a,b){const n=12,ma=a.reduce((x,y)=>x+y)/n,mb=b.reduce((x,y)=>x+y)/n;let s=0,sa=0,sb=0;for(let i=0;i<n;i++){s+=(a[i]-ma)*(b[i]-mb);sa+=(a[i]-ma)**2;sb+=(b[i]-mb)**2}return s/Math.sqrt(sa*sb||1)}
function keysFromChroma(ch){const out=[];for(let t=0;t<12;t++){const rot=[...Array(12)].map((_,i)=>ch[md(i+t)]);out.push({t,mi:false,sc:corr(rot,KMAJ)},{t,mi:true,sc:corr(rot,KMIN)})}out.sort((a,b)=>b.sc-a.sc);return out.slice(0,3).map(o=>({...o,p:Math.max(5,Math.round(100*Math.max(0,o.sc)))}))}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const k=i+j,l=k+len/2,tr=re[l]*cr-im[l]*ci,ti=re[l]*ci+im[l]*cr;re[l]=re[k]-tr;im[l]=im[k]-ti;re[k]+=tr;im[k]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr}}}}
async function analyzeAudio(file,st){
 st.textContent="Lendo o arquivo…";const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();
 const buf=await new Promise((res,rej)=>{file.arrayBuffer().then(ab=>{const p=ac.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)},rej)});
 const sr=buf.sampleRate,len=Math.min(buf.length,Math.floor(sr*150));const x=new Float32Array(len);
 for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)x[i]+=d[i]/buf.numberOfChannels}
 const N=8192,ch=new Array(12).fill(0),win=new Float32Array(N).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/(N-1)));
 const bins=[];for(let b=1;b<N/2;b++){const f=b*sr/N;if(f<80||f>2000)continue;bins.push([b,md(Math.round(12*Math.log2(f/440))+9)])}
 const frames=Math.floor((len-N)/(N/2));
 for(let fr=0;fr<frames;fr++){const re=new Float32Array(N),im=new Float32Array(N),o=fr*N/2;for(let i=0;i<N;i++)re[i]=x[o+i]*win[i];fft(re,im);
  const fc=new Array(12).fill(0);for(const[b,pc]of bins)fc[pc]+=Math.log1p(10*Math.hypot(re[b],im[b]));const s=fc.reduce((a,b)=>a+b)||1;for(let i=0;i<12;i++)ch[i]+=fc[i]/s;
  if(fr%25==0){st.textContent="Analisando… "+Math.round(100*fr/frames)+"%";await new Promise(r=>setTimeout(r))}}
 try{ac.close()}catch(e){}
 if(!frames)throw new Error("curto");return{ch,secs:Math.round(len/sr)}}
function resHTML(rs,cs,alt){const s=CS().s;return rs.map((r,i)=>{const tonic=KN(r.t),rel=r.mi?kname(r.t+3,false):kname(r.t+9,true);
 const degs=cs?'<div class="chips">'+cs.map(c=>'<span>'+esc(c.txt)+'<small>'+esc(deg(c.txt,tonic))+'</small></span>').join("")+'</div>':"";
 const can=!!s.o&&!!s.mi==r.mi;
 return '<div class="rk"><b>'+kname(r.t,r.mi)+'</b><div class="mt"><i style="width:'+r.p+'%"></i></div>'+(i==0&&can&&!alt?'<button data-go="'+r.t+'">Levar “'+esc(s.t)+'” para '+kname(r.t,r.mi)+'</button>':'')+
 '<small>'+(i==0&&!alt?'Mais provável':'Alternativa')+' · relativo: '+rel+'</small>'+(i==0?degs:'')+'</div>'}).join("")}
function renderK(){
 const roots=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];
 K.innerHTML='<div class="head"><div style="flex:1 1 300px"><h2>Qual o tom?</h2><div class="meta">Pelos acordes ou por uma gravação</div></div><button id="kback">‹ Voltar ao repertório</button></div><div class="kt">'+
 '<section class="sec live"><h3>Ao vivo (microfone)</h3><div class="lkey" id="lkey">'+(live.k||"–")+'</div><div class="meta" id="lsub">'+(live.on?"Escutando…":"Toque em Escutar e deixe a banda tocar")+'</div><div class="res" id="lres" style="text-align:left"></div>'+
 '<div class="ctl" style="justify-content:center;margin-top:12px;align-items:center"><button class="go" id="lgo">'+(live.on?"Pausar":"Escutar")+'</button><button id="lrst">Recomeçar</button><select id="lwin" class="inp" style="width:auto;min-height:44px"><option value="8">Rápido (8s)</option><option value="20" selected>Normal (20s)</option><option value="45">Estável (45s)</option></select><div class="lvl"><i id="llvl"></i></div><span class="meta" id="ltime"></span></div>'+
 '<div class="chroma" id="lch">'+NF.map(()=>"<div></div>").join("")+'</div><div class="cnames">'+NF.map(n=>"<span>"+(n=="Gb"?"F#":n)+"</span>").join("")+'</div></section>'+
 '<section class="sec"><h3>Pelos acordes</h3><input class="inp" id="kin" placeholder="Ex.: G D Em C" value="'+esc(kCh.join(" "))+'" autocapitalize="characters" autocorrect="off" spellcheck="false">'+
 '<div class="pad">'+roots.map(r=>'<button class="'+(kMin?"m":"")+'" data-r="'+r+'">'+r+(kMin?"m":"")+'</button>').join("")+'</div>'+
 '<div class="ctl"><button id="kmin">'+(kMin?"Menores ✓":"Menores")+'</button><button id="kdel">Apagar último</button><button id="kclr">Limpar</button></div><div class="res" id="kres1"></div></section>'+
 '<section class="sec"><h3>Por áudio</h3><p class="note" style="margin-top:0">Envie uma gravação (Gravador do iPhone/iPad, vídeo do ensaio, MP3). Analiso até 2min30 do início. Funciona melhor com a banda tocando e pouca conversa.</p>'+
 '<input type="file" id="kfile" accept="audio/*,video/*" class="inp" style="font-size:16px"><p class="note" id="kst"></p><div class="res" id="kres2"></div></section></div>';
 const upd=()=>{const cs=kCh.map(parseCh).filter(Boolean);document.getElementById("kres1").innerHTML=cs.length>=2?resHTML(scoreKeys(cs),cs):'<p class="note" style="margin:0">Coloque pelo menos 2 acordes, na ordem em que aparecem.</p>';bindGo()};
 const kin=document.getElementById("kin");kin.oninput=()=>{kCh=kin.value.trim().split(/[\s,|]+/).filter(Boolean);upd()};
 K.querySelector(".pad").onclick=e=>{const b=e.target.closest("button");if(!b)return;kCh.push(b.dataset.r+(kMin?"m":""));kin.value=kCh.join(" ");upd()};
 document.getElementById("kmin").onclick=()=>{kMin=!kMin;renderK()};
 document.getElementById("kdel").onclick=()=>{kCh.pop();kin.value=kCh.join(" ");upd()};
 document.getElementById("kclr").onclick=()=>{kCh=[];kin.value="";upd()};
 document.getElementById("kback").onclick=()=>toggleK(false);
 document.getElementById("lgo").onclick=()=>live.on?liveStop():liveStart();
 document.getElementById("lrst").onclick=()=>{live.acc.fill(0);live.t=0;live.k="";document.getElementById("lkey").textContent="–";document.getElementById("lres").innerHTML="";document.getElementById("ltime").textContent=""};
 document.getElementById("lwin").value=live.win;document.getElementById("lwin").onchange=e=>live.win=+e.target.value;
 document.getElementById("kfile").onchange=async e=>{const f=e.target.files[0];if(!f)return;const st=document.getElementById("kst"),out=document.getElementById("kres2");out.innerHTML="";
  try{const{ch,secs}=await analyzeAudio(f,st);st.textContent="Analisados "+secs+"s de “"+f.name+"”.";out.innerHTML=resHTML(keysFromChroma(ch));bindGo()}
  catch(err){st.textContent="Não consegui ler esse arquivo. Tente um .m4a, .mp3 ou .wav."}};
 upd()}
function bindGo(){K.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const c=CS();off=md(+b.dataset.go-(I[c.s.o]+c.sh));if(off>6)off-=12;save();toggleK(false)})}

const live={on:false,acc:new Array(12).fill(0),t:0,k:"",win:20,ac:null,st:null,tm:null};
async function liveStart(){const sub=document.getElementById("lsub");
 if(!navigator.mediaDevices?.getUserMedia){sub.textContent="Este navegador não libera o microfone aqui. Abra pelo Safari no endereço do GitHub.";return}
 try{live.ac=new (window.AudioContext||window.webkitAudioContext)();await live.ac.resume();
  live.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){sub.textContent="Sem acesso ao microfone. Permita o microfone para este site (Ajustes › Safari › Microfone).";return}
 const an=live.ac.createAnalyser();an.fftSize=16384;an.smoothingTimeConstant=0;live.ac.createMediaStreamSource(live.st).connect(an);
 const sr=live.ac.sampleRate,N=an.fftSize,fd=new Float32Array(N/2),td=new Float32Array(N),bins=[];
 for(let b=1;b<N/2;b++){const f=b*sr/N;if(f>=80&&f<=2000)bins.push([b,md(Math.round(12*Math.log2(f/440))+9)])}
 live.on=true;wakeOn();const dt=.15;
 const g=id=>document.getElementById(id);g("lgo").textContent="Pausar";sub.textContent="Escutando…";
 live.tm=setInterval(()=>{an.getFloatTimeDomainData(td);let r=0;for(let i=0;i<N;i+=4)r+=td[i]*td[i];r=Math.sqrt(r/(N/4));
  if(g("llvl"))g("llvl").style.width=Math.min(100,r*400)+"%";if(r<.004)return;
  an.getFloatFrequencyData(fd);const fc=new Array(12).fill(0);for(const[b,pc]of bins){const v=fd[b];if(v>-90)fc[pc]+=Math.pow(10,v/20)}
  const sm=fc.reduce((a,b)=>a+b)||1,dc=Math.exp(-dt/live.win);for(let i=0;i<12;i++)live.acc[i]=live.acc[i]*dc+fc[i]/sm;live.t+=dt;
  if(!kOn||!g("lkey"))return;const mx=Math.max(...live.acc)||1;[...g("lch").children].forEach((d,i)=>d.style.height=(100*live.acc[i]/mx)+"%");
  g("ltime").textContent=Math.round(live.t)+"s";if(live.t<3)return;
  const rs=keysFromChroma(live.acc);live.k=kname(rs[0].t,rs[0].mi);g("lkey").textContent=live.k;
  const gap=rs[0].sc-rs[1].sc;g("lsub").textContent=(rs[0].sc>.75&&gap>.04?"Bem provável":rs[0].sc>.55?"Provável":"Ainda incerto")+" · relativo: "+(rs[0].mi?kname(rs[0].t+3,false):kname(rs[0].t+9,true));
  if(Math.round(live.t/dt)%7==0){g("lres").innerHTML='<div class="rk" style="justify-content:center"><button data-go="'+rs[0].t+'" '+(CS().s.o&&!!CS().s.mi==rs[0].mi?'':'hidden')+'>Levar “'+esc(CS().s.t)+'” para '+live.k+'</button></div>'+resHTML(rs.slice(1),null,true);bindGo()}
 },dt*1000)}
function liveStop(){live.on=false;clearInterval(live.tm);live.st?.getTracks().forEach(t=>t.stop());try{live.ac?.close()}catch(e){}
 const b=document.getElementById("lgo");if(b)b.textContent="Escutar";const l=document.getElementById("llvl");if(l)l.style.width="0"}
let wl=null;async function wakeOn(){try{wl=await navigator.wakeLock?.request("screen")}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")wakeOn()});
addEventListener("click",()=>{if(!wl)wakeOn()},{once:true});
function toggleK(on,quiet){if(!on&&live.on)liveStop();kOn=on;K.hidden=!on;m.hidden=on;document.getElementById("sub").hidden=on;set.hidden=on||view!="set";document.querySelector("nav.pg").hidden=on;document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",on?b.dataset.v=="k":b.dataset.v==(view=="song"?"bank":view)));if(on)renderK();else if(!quiet)render();scrollTo(0,0)}
