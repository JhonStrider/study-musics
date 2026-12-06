// ---------- Estúdio: análise do áudio (BPM, tempos, tom, acordes) ----------
// Tudo roda no aparelho, sobre o arquivo que a pessoa escolheu. Nada é enviado.
function stFFT(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a),h=len>>1;for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<h;j++){const k=i+j,l=k+h,tr=re[l]*cr-im[l]*ci,ti=re[l]*ci+im[l]*cr;re[l]=re[k]-tr;im[l]=im[k]-ti;re[k]+=tr;im[k]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr}}}}
const stTick=()=>new Promise(r=>setTimeout(r,0));
// canais -> mono reduzido (~11-12 kHz)
function stMono(chs,sr){const f=Math.max(1,Math.round(sr/11025)),n=Math.floor(chs[0].length/f),o=new Float32Array(n),c=chs.length;
 for(let i=0;i<n;i++){let s=0;const b=i*f;for(let k=0;k<f;k++)for(let ch=0;ch<c;ch++)s+=chs[ch][b+k];o[i]=s/(f*c)}return{x:o,sr:sr/f}}
// envelope de ataques (fluxo espectral), ~10 ms por quadro
async function stOnset(x,sr,prog){const N=1024,H=128,nf=Math.max(0,Math.floor((x.length-N)/H)),env=new Float32Array(nf),win=new Float32Array(N),re=new Float32Array(N),im=new Float32Array(N),kmax=Math.min(N/2,Math.round(4000*N/sr));
 for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);let prev=new Float32Array(kmax),cur=new Float32Array(kmax);
 for(let f=0;f<nf;f++){const b=f*H;for(let i=0;i<N;i++){re[i]=x[b+i]*win[i];im[i]=0}stFFT(re,im);let s=0;
  for(let k=1;k<kmax;k++){const v=Math.log(1+100*Math.hypot(re[k],im[k]));cur[k]=v;const d=v-prev[k];if(d>0)s+=d}env[f]=s;const t=prev;prev=cur;cur=t;
  if(f%2000==0){prog&&prog(.05+.35*f/nf);await stTick()}}
 return{env,fps:sr/H}}
// andamento: autocorrelação do envelope, com preferência por 60-140 BPM
function stTempo(env,fps){const n=env.length;let m=0;for(const v of env)m+=v;m/=n||1;const o=new Float32Array(n);let sd=0;for(let i=0;i<n;i++){o[i]=Math.max(0,env[i]-m);sd+=o[i]*o[i]}sd=Math.sqrt(sd/n)||1;for(let i=0;i<n;i++)o[i]/=sd;
 const lo=Math.floor(fps*60/200),hi=Math.ceil(fps*60/50),ac=new Float32Array(hi+2);
 for(let L=lo;L<=hi+1;L++){let s=0;for(let i=L;i<n;i++)s+=o[i]*o[i-L];ac[L]=s/(n-L)}
 let best=lo,bs=-1;for(let L=lo;L<=hi;L++){const bpm=60*fps/L,w=Math.exp(-.5*Math.pow(Math.log2(bpm/100)/.9,2)),s=ac[L]*w;if(s>bs){bs=s;best=L}}
 const a=ac[best-1]||0,b=ac[best],c=ac[best+1]||0,den=a-2*b+c,off=den?.5*(a-c)/den:0,P=best+Math.max(-.5,Math.min(.5,off));
 return{bpm:60*fps/P,P,o}}
// tempos (programação dinâmica de Ellis)
function stBeats(o,P){const n=o.length,C=new Float32Array(n),B=new Int32Array(n).fill(-1),a=100;
 for(let t=0;t<n;t++){let bv=0,bi=-1;const s=Math.max(0,Math.round(t-2*P)),e=Math.round(t-P/2);
  for(let u=s;u<=e;u++){const l=Math.log((t-u)/P),v=C[u]-a*l*l;if(bi<0||v>bv){bv=v;bi=u}}C[t]=o[t]+(bi>=0?Math.max(0,bv):0);B[t]=bi>=0&&bv>0?bi:-1}
 let t=0,m=-1;for(let i=Math.max(0,n-Math.round(P));i<n;i++)if(C[i]>m){m=C[i];t=i}const out=[];while(t>=0){out.push(t);t=B[t]}return out.reverse()}
// croma (12 notas) e baixo, ~85 ms por quadro
async function stChroma(x,sr,prog){const N=4096,H=1024,nf=Math.max(0,Math.floor((x.length-N)/H)),re=new Float32Array(N),im=new Float32Array(N),mg=new Float32Array(N/2+1),win=new Float32Array(N),ch=[],bs=[],map=[];
 for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
 for(let k=1;k<N/2;k++){const f=k*sr/N;if(f<40||f>1600)continue;map.push([k,((Math.round(12*Math.log2(f/440))+9)%12+12)%12,f<150?1:0])}
 for(let f=0;f<nf;f++){const b=f*H;for(let i=0;i<N;i++){re[i]=x[b+i]*win[i];im[i]=0}stFFT(re,im);const c=new Float32Array(12),d=new Float32Array(12);
  for(let k=0;k<N/2;k++)mg[k]=Math.hypot(re[k],im[k]);
  // só picos (notas); o ruído largo da bateria fica de fora
  for(const[k,pc,lo]of map){const v=mg[k];if(v<=mg[k-1]||v<mg[k+1])continue;let av=0;for(let j=k-8;j<=k+8;j++)av+=mg[j]||0;av/=17;if(v<av*1.8)continue;const e=Math.sqrt(v-av);if(lo)d[pc]+=e;else c[pc]+=e}ch.push(c);bs.push(d);
  if(f%300==0){prog&&prog(.45+.4*f/nf);await stTick()}}
 return{ch,bs,fps:sr/H,N}}
// acordes por tempo, suavizados (Viterbi): troca de acorde custa um pouco
const STQ=["","m","7","m7","7M","4","°"];
const STW={"":1,m:1,"7":.91,m7:.93,"7M":.9,"4":.9,"°":.86};
function stScores(c0,tonic,mk){const c=new Float32Array(12);for(let k=0;k<12;k++)c[k]=Math.max(0,c0[k]-.35*c0[(k+5)%12]); // tira o 3º harmônico (quinta acima)
 const n2=Math.hypot(...c)||1,o=new Float32Array(84);
 for(let r=0;r<12;r++)STQ.forEach((q,qi)=>{const iv=QT[q];let a=0,wn=0;iv.forEach((x,i)=>{a+=c[(r+x)%12]*TW[i];wn+=TW[i]*TW[i]});let sc=a/(n2*Math.sqrt(wn))*STW[q];if(diaQ(md(r-tonic),q,mk))sc+=.04;o[r*7+qi]=sc});return o}
function stChords(bc,tonic,mk){const T=bc.length,S=84,pen=.07;if(!T)return[];const em=bc.map(c=>stScores(c,tonic,mk));let V=Float32Array.from(em[0]);const bp=[];
 for(let t=1;t<T;t++){let bi=0;for(let s=1;s<S;s++)if(V[s]>V[bi])bi=s;const nv=new Float32Array(S),b=new Int16Array(S);
  for(let s=0;s<S;s++){const st=V[s],ch=V[bi]-pen;if(st>=ch){nv[s]=st+em[t][s];b[s]=s}else{nv[s]=ch+em[t][s];b[s]=bi}}bp.push(b);V=nv}
 let s=0;for(let i=1;i<S;i++)if(V[i]>V[s])s=i;const out=new Array(T);out[T-1]=s;for(let t=T-1;t>0;t--){s=bp[t-1][s];out[t-1]=s}return out}
async function stAnalyze(chs,sr,prog){const{x,sr:sr2}=stMono(chs,sr);prog&&prog(.03);await stTick();
 const{env,fps}=await stOnset(x,sr2,prog);const tp=stTempo(env,fps);let bf=stBeats(tp.o,tp.P);
 const beats=bf.map(f=>(f*128+512)/sr2+.024);prog&&prog(.42);await stTick();
 const C=await stChroma(x,sr2,prog);
 // tom pelo croma total
 const tot=new Array(12).fill(0);C.ch.forEach(c=>{for(let i=0;i<12;i++)tot[i]+=c[i]});
 const key=keysFromChroma(tot)[0];
 // croma por tempo
 const tc=i=>(i*1024+2048)/sr2,bc=[],bb=[];
 for(let i=0;i<beats.length;i++){const a=beats[i],b=i+1<beats.length?beats[i+1]:a+60/tp.bpm;const c=new Float32Array(12),d=new Float32Array(12);let n=0;
  for(let f=Math.max(0,Math.floor((a*sr2-2048)/1024));f<C.ch.length&&tc(f)<b;f++){if(tc(f)<a)continue;for(let k=0;k<12;k++){c[k]+=C.ch[f][k];d[k]+=C.bs[f][k]}n++}
  bc.push(c);bb.push(d)}
 prog&&prog(.9);await stTick();
 let seq=stChords(bc,key.t,key.mi?1:0);
 // maior ou relativo menor: fica com o tom cuja tônica mais aparece (primeiro e último acorde desempatam)
 {const tM=key.mi?md(key.t+3):key.t,tm=md(tM+9),isM=s=>STQ[s%7]==""||STQ[s%7]=="7"||STQ[s%7]=="7M",isMn=s=>STQ[s%7]=="m"||STQ[s%7]=="m7";
  const sc=(r,f)=>seq.reduce((a,s,i)=>a+(Math.floor(s/7)==r&&f(s)?1+(i<4||i>=seq.length-4?2:0):0),0),a=sc(tM,isM),b=sc(tm,isMn);
  const mi=b>a?true:a>b?false:!!key.mi,nt=mi?tm:tM;if(nt!=key.t||mi!=!!key.mi){key.t=nt;key.mi=mi;seq=stChords(bc,key.t,key.mi?1:0)}}
 // tempo forte: onde as trocas de acorde caem a cada 4 tempos
 let ph=0,pb=-1;for(let p=0;p<4;p++){let s=0;for(let i=1;i<seq.length;i++)if(seq[i]!=seq[i-1])s+=((i-p)%4==0)?1:-.25;if(s>pb){pb=s;ph=p}}
 // baixo por trecho de mesmo acorde
 const lab=seq.map(s=>({r:Math.floor(s/7),q:STQ[s%7]}));let i=0;
 while(i<lab.length){let j=i;const d=new Float32Array(12);while(j<lab.length&&seq[j]==seq[i]){for(let k=0;k<12;k++)d[k]+=bb[j][k];j++}
  let bi=0;for(let k=1;k<12;k++)if(d[k]>d[bi])bi=k;let b2=0;for(let k=0;k<12;k++)if(k!=bi&&d[k]>b2)b2=d[k];const bass=d[bi]>1.8*b2&&bi!=lab[i].r?bi:null;for(let k=i;k<j;k++)lab[k].b=bass;i=j}
 prog&&prog(1);
 return{bpm:Math.round(tp.bpm*10)/10,beats,phase:ph,key:{t:key.t,mi:key.mi?1:0},ch:lab.map(l=>[l.r,l.q,l.b==null?-1:l.b])}}
