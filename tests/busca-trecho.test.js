const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");
const errs=[],opened=[];
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#banco",beforeParse(w){w.fetch=(u)=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.open=u=>opened.push(decodeURIComponent(u))}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s);
setTimeout(()=>{
 const q=t("#q");q.value="frase que ninguém lembra";q.dispatchEvent(new w.Event("input"));
 console.log("cards",d.querySelectorAll(".card").length,"| ext:",t(".ext p").textContent);
 t('.ext [data-x="cc"]').click();t('.ext [data-x="gg"]').click();console.log(opened);
 t('.ext [data-x="ln"]').click();console.log("dlg:",t("dialog h3").textContent);const pq=t("#pq");pq.value="bondade";pq.dispatchEvent(new w.Event("input"));t("#pl button").click();
 console.log("ligado:",t("dialog p").textContent);t("#lnW").click();console.log(opened.at(-1));t("#lnO").click();console.log("song",t("#m h2").textContent);
 t("#bk").click();const q2=t("#q");q2.value="ninguem lembra";q2.dispatchEvent(new w.Event("input"));console.log("search alias ->",[...d.querySelectorAll(".card b")].map(x=>x.textContent));
 const u=JSON.parse(fs.readFileSync(ROOT+"/db/musicas.json")).musicas["teu-toque"]?.cifraclub;
 q2.value="https://www.cifraclub.com.br/"+u+"/";q2.dispatchEvent(new w.Event("input"));console.log("url ->",t("#m h2")?.textContent,w.location.hash);
 t('#tabs [data-v="set"]').click();t("#addB").click();const p3=t("#pq");p3.value="xyz trecho";p3.dispatchEvent(new w.Event("input"));console.log("picker ext",!!t("#pl .ext"),!!t('#pl [data-x="ln"]'));
 console.log("errs",errs);process.exit(0)},800);
