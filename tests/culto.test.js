const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");
const errs=[],opened=[];
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#r/2026-11-25-quarta/1",beforeParse(w){w.fetch=(u)=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});w.scrollTo=()=>{};w.scrollBy=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.open=u=>opened.push(u.includes("text=")?decodeURIComponent(u.split("text=")[1]):decodeURIComponent(u))}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s),key=k=>d.body.dispatchEvent(new w.KeyboardEvent("keydown",{key:k,bubbles:true}));
setTimeout(()=>{
 console.log("errs0",errs);
 const h0=t("#m h2").textContent;key("PageDown");key("PageDown");console.log("now sec",[...d.querySelectorAll(".sec")].findIndex(x=>x.classList.contains("now")));
 const ns=d.querySelectorAll(".sec").length;for(let i=0;i<ns;i++)key("PageDown");console.log("moved song:",h0,"->",t("#m h2").textContent);
 key("PageUp");console.log("back song?",t("#m h2").textContent);
 // emenda
 t("#smBtn").click();d.querySelector('.mlist [data-k="eq"]').click();const em=d.querySelector("dialog .emenda");console.log("emenda",em?em.querySelector("summary").textContent:"none");
 const n0=d.querySelectorAll("#set button").length;em.querySelector("button").click();console.log("after emendar chips",n0,"->",d.querySelectorAll("#set button").length,t("#m h2").textContent,t("#pick").selectedOptions[0].textContent);
 // + Música
 t("#addB").click();const pq=t("#pq");pq.value="rei";pq.dispatchEvent(new w.Event("input"));console.log("picker",d.querySelectorAll("#pl button").length);t("#pl button").click();
 console.log("keypick",[...d.querySelectorAll(".kp button")].map(x=>x.textContent));d.querySelectorAll(".kp button")[d.querySelectorAll(".kp button").length-1].click();
 console.log("added:",t("#m h2").textContent,t(".tom b").textContent,d.querySelectorAll("#set button").length);
 // editor
 t("#edB").click();console.log("editor rows",d.querySelectorAll(".ed li").length);d.querySelector('.ed li [data-f="o"]').value="Só teclado no início";d.querySelector('.ed li [data-a="dn"]').click();t("#eSv").click();
 console.log("saved; first song",d.querySelector("#set button").textContent);w.document.querySelectorAll("#set button")[1].click();console.log("dyn",t(".dyn")?.textContent);
 t("#edB").click();console.log("undo btn",!!t("#eUn"));t("#eUn").click();console.log("after undo",d.querySelectorAll("#set button").length,t("#pick").selectedOptions[0].textContent);
 // feedback, enviar, como foi
 t("#smBtn").click();d.querySelector('.mlist [data-k="fb"]').click();t("#fbT").value="refrão errado";t("#fbGo").click();const ghBtn=!!t("#sGh");t("#sGh").click();console.log("fila github:",ghBtn,decodeURIComponent(opened.at(-1)).slice(0,90));
 t("#shB").click();t("#cfB").click();d.querySelectorAll(".sc button")[3].click();d.querySelectorAll(".dn button")[0].click();t("#cfGo").click();t("#sWa").click();
 console.log("WA msgs:\n"+opened.map(x=>x.slice(0,160)).join("\n---\n"));
 // novo
 t("#newB").click();t("#nGo").click();console.log("novo -> picker open",!!t("#pq"));const p2=t("#pq");p2.value="bondade";p2.dispatchEvent(new w.Event("input"));t("#pl button").click();t(".kp button").click();
 console.log("local set",t("#pick").selectedOptions[0].textContent,t("#m h2").textContent);
 t("#shB").click();const link=opened.at(-1).split("\n").at(-1);console.log("link",link.slice(0,80));
 // capo + culto
 t("#mode").click();t("#mode").click();t("#mode").click();t("#capoB").click();t("#capoB").click();console.log("capo",t(".capo")?.textContent,t("#capoB").textContent);
 t("#culto").click();console.log("culto",d.body.className,d.documentElement.style.getPropertyValue("--fs"));t("#culto").click();
 console.log("ls sets",w.localStorage.getItem("ss-sets").slice(0,100));
 // import via hash in a new window
 const dom2=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/"+link.slice(link.indexOf("#")),beforeParse(w2){w2.fetch=(u)=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});w2.HTMLElement.prototype.scrollIntoView=()=>{};w2.scrollTo=()=>{};w2.onerror=(m,a,b,c,e)=>errs.push("W2 "+m+(e&&e.stack))}});
 setTimeout(()=>{console.log("imported:",dom2.window.document.querySelector("#pick").selectedOptions[0].textContent,dom2.window.document.querySelector("#m h2").textContent);console.log("errs",errs);process.exit(0)},600);
},800);
