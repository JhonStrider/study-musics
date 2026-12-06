// ---------- Busca dentro da letra ----------
// As letras NÃO ficam no banco nem no site. Cada aparelho consulta o LRCLIB (base aberta de letras, lrclib.net)
// devagar, em segundo plano, e guarda só um índice de busca (texto minúsculo, sem acento) no próprio aparelho.
let LXM=new Set(),LX={v:1,d:{}},lxRun=false;
try{const o=JSON.parse(localStorage.getItem("ss-lx")||"null");if(o&&o.v==1)LX=o}catch(e){}
const lxN=s=>nrm(s).replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
function lxSave(){try{localStorage.setItem("ss-lx",JSON.stringify(LX))}catch(e){}}
function lxHits(v){const ph=lxN(v);if(ph.length<8||ph.split(" ").length<2)return[];const tk=ph.split(" ").filter(w=>w.length>2),A=[],B=[];
 for(const id of ORDER){const x=LX.d[id];if(!x||!x.l)continue;if(x.l.includes(ph))A.push(id);else if(tk.length>=3&&tk.every(w=>x.l.includes(w)))B.push(id)}return A.concat(B)}
function lxStatus(){const n=ORDER.length,f=ORDER.filter(k=>LX.d[k]&&LX.d[k].l).length,c=ORDER.filter(k=>LX.d[k]).length;
 if(!n)return"";if(c<n)return"Busca por trecho da letra: preparando neste aparelho ("+c+" de "+n+")…"+(navigator.onLine===false?" (sem internet agora)":"");
 return"Busca por trecho da letra (beta): "+f+" de "+n+" músicas."}
async function lxOne(id){const s=BANK[id],t=lxN((s.n||s.t).replace(/\(.*?\)/g,"")),a=lxN(s.a||""),w2=t.split(" ").slice(0,2).join(" ");
 const r=await fetch("https://lrclib.net/api/search?q="+encodeURIComponent(t+" "+a));if(r.status==429)return"wait";if(!r.ok)return"err";
 const L=(await r.json()).filter(y=>y.plainLyrics&&lxN(y.trackName).startsWith(w2));
 const h=L.find(y=>a&&lxN(y.artistName).includes(a.split(" ")[0]))||L[0];
 LX.d[id]=h?{l:lxN(h.plainLyrics),at:Date.now()}:{l:"",at:Date.now()};return"ok"}
function lxStart(){if(lxRun)return;if(!ORDER.length){setTimeout(lxStart,3000);return}
 const old=Date.now()-30*864e5,todo=ORDER.filter(k=>!LX.d[k]||(!LX.d[k].l&&LX.d[k].at<old)).sort((a,b)=>(PLAYED[b]||[]).length-(PLAYED[a]||[]).length);if(!todo.length)return;lxRun=true;let i=0,wait=1200;
 const tick=async()=>{if(i>=todo.length||navigator.onLine===false){lxRun=false;lxSave();return}
  let r;try{r=await lxOne(todo[i])}catch(e){r="err"}
  if(r=="wait"){wait=Math.min(wait*2,20000)}else{i++;wait=1200;if(i%5==0)lxSave()}
  const el=document.getElementById("lxs");if(el)el.textContent=lxStatus();
  if(i>=todo.length){lxRun=false;lxSave();if(el)el.textContent=lxStatus();return}setTimeout(tick,wait)};
 tick()}
addEventListener("online",()=>lxStart());
setTimeout(lxStart,4000);
