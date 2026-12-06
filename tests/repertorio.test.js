const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");
const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#r/2026-11-25-quarta/1",beforeParse(w){w.fetch=(u)=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m)=>errs.push(m)}});
const w=dom.window,d=w.document;
setTimeout(()=>{
 const t=s=>d.querySelector(s);
 console.log("errs",errs);
 console.log("H2:",t("#m h2").textContent,"| tom",t(".tom b")?.textContent,"| chips",d.querySelectorAll("#set button").length);
 console.log("opts",d.querySelectorAll("#pick option").length, t("#pick option").textContent);
 t('#tabs [data-v="bank"]').click();
 console.log("bank cards",d.querySelectorAll(".card").length);
 const q=t("#q");q.value="bruna";q.dispatchEvent(new w.Event("input"));
 console.log("search bruna",d.querySelectorAll(".card").length,[...d.querySelectorAll(".card b")].map(x=>x.textContent));
 q.value="tu es";q.dispatchEvent(new w.Event("input"));console.log("tu es",[...d.querySelectorAll(".card b")].map(x=>x.textContent).join(" / "));
 t(".card").click();console.log("song:",t("#m h2").textContent,"hash",w.location.hash,"played",d.querySelectorAll(".played button").length);
 t(".played button")?.click();console.log("-> set",t("#pick")?.selectedOptions[0].textContent,t("#m h2").textContent,t(".tom b")?.textContent);
 // go through all sets & songs
 let n=0;for(let i=0;i<d.querySelectorAll("#pick option").length;i++){const p=t("#pick");p.value=i;p.dispatchEvent(new w.Event("change"));
   const k=d.querySelectorAll("#set button").length;for(let j=0;j<k;j++){d.querySelectorAll("#set button")[j].click();n++}}
 console.log("rendered",n,"errs",errs);
 t('#tabs [data-v="k"]').click();console.log("K visible",!t("#k").hidden, t("#k h2").textContent);
 t('#tabs [data-v="set"]').click();console.log("back",t("#m").hidden,t("#m h2").textContent);
 w.location.hash="#quarta-3";setTimeout(()=>{console.log("old hash",t("#m h2").textContent);process.exit(0)},50);
},800);
