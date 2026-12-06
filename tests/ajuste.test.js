const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");
const errs=[],opened=[];
const M=JSON.parse(fs.readFileSync(ROOT+"/db/musicas.json")).musicas;const qid=Object.keys(M).find(k=>M[k].titulo=="Quão Formoso És");
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#m/"+qid,beforeParse(w){w.localStorage.setItem("ss-cuidar","1");w.fetch=(u)=>u.startsWith("https://lrclib")?Promise.resolve({ok:true,status:200,json:()=>Promise.resolve([])}):Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.open=u=>opened.push(decodeURIComponent(u))}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s),key=k=>d.body.dispatchEvent(new w.KeyboardEvent("keydown",{key:k,bubbles:true}));
const sec0=()=>[...d.querySelectorAll(".sec")[0].querySelectorAll(".ajln")].map(l=>[...l.querySelectorAll(".ajt")].map(b=>b.firstChild.textContent).join(" ")).join(" ; ");
setTimeout(()=>{
 t("#smBtn").click();console.log("song",t("#m h2").textContent,"btn",!!d.querySelector('.mlist [data-k="aj"]'));d.querySelector('.mlist [data-k="aj"]').click();
 console.log("aj:",t("#m h2").textContent,"| sec0:",sec0());
 key(" ");key(" ");console.log("cur after 2 confirms",d.querySelector(".ajt.cur").textContent, d.querySelectorAll(".ajt.okd").length);
 const man=t("#ajMan");man.value="6m";t("#ajManB").click();console.log("after 6m:",sec0(),"chg",d.querySelectorAll(".ajt.chg").length);
 t("#ajIn").click();console.log("insert:",sec0());t("#ajDel").click();console.log("del:",sec0());
 t("#ajNl").click();console.log("newline:",sec0());
 const m2=t("#ajMan");m2.value="Am";t("#ajManB").click();
 // rewrite section 2
 d.querySelectorAll(".ajrw")[1].click();for(const v of ["1","5","6m","4"]){const x=t("#ajMan");x.value=v;t("#ajManB").click()}t("#ajNl").click();for(const v of ["2m","5/7"]){const x=t("#ajMan");x.value=v;t("#ajManB").click()}
 t("#ajSv").click();console.log("saved:",w.localStorage.getItem("ss-fix-"+qid));
 t("#ajWa").click();t("#sWa").click();console.log(opened.at(-1).slice(0,300));
 t("#ajX").click();console.log("back to song",t("#m h2").textContent,[...d.querySelectorAll(".sec")[1].querySelectorAll(".ln")].map(l=>l.textContent).join(" / "));
 t("#mode").click();console.log("degrees sec2:",[...d.querySelectorAll(".sec")[1].querySelectorAll(".ln")].map(l=>l.textContent).join(" / "));
 t("#smBtn").click();d.querySelector('.mlist [data-k="aj"]').click();console.log("undo btn",!!t("#ajUn"));t("#ajUn").click();t("#ajX").click();console.log("undone",!t(".pill.lx"),w.localStorage.getItem("ss-fix-"+qid));
 console.log("errs",errs);process.exit(0)},900);
