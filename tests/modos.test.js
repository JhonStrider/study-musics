const ROOT=require("path").resolve(__dirname,"..");
const {JSDOM}=require("jsdom");const fs=require("fs");
const html=fs.readFileSync(ROOT+"/index.html","utf8");const errs=[],opened=[];
const issues=[{number:7,title:"[correção] Teu Toque: acorde errado (Refrão)",body:"**Música:** Teu Toque\n\nhttps://x/#m/teu-toque",created_at:"2026-12-06T10:00:00Z",html_url:"https://github.com/x/7",user:{login:"ana"}},{number:8,title:"Outra coisa",body:"",created_at:"2026-12-06T10:00:00Z",html_url:"https://github.com/x/8"}];
const dom=new JSDOM(html,{runScripts:"dangerously",url:"https://x.test/#r/2026-11-25-quarta/1",beforeParse(w){
 w.fetch=(u)=>u.startsWith("https://api.github.com")?Promise.resolve({ok:true,json:()=>Promise.resolve(issues)}):u.startsWith("http")?Promise.resolve({ok:true,status:200,json:()=>Promise.resolve([])}):Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(ROOT+"/"+u,"utf8")))});
 w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.onerror=(m,a,b,c,e)=>errs.push(m+" "+(e&&e.stack));w.open=u=>opened.push(decodeURIComponent(u));
 w.navigator.clipboard={writeText:t=>{w.__clip=t;return Promise.resolve()}}}});
const w=dom.window,d=w.document,t=s=>d.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{
 console.log("tabs",[...d.querySelectorAll("#tabs button")].map(b=>b.dataset.v+(b.hidden?"(oculta)":"")).join(","));
 console.log("selo",t("#m h2 .pill")?.textContent,"| menu",!!t("#smBtn"),"| emenda na pagina",!!t("#m .emenda"),"| mais",!!t("details.mais"));
 console.log("versao",t("#verL").textContent);
 // dinâmica por parte
 t("#smBtn").click();console.log("menu itens",[...d.querySelectorAll(".mlist b")].map(b=>b.textContent).join(" | "));
 d.querySelector('.mlist [data-k="din"]').click();const sec0=d.querySelector(".drow b").textContent;d.querySelector('.drow button[data-t="Só voz"]').click();d.querySelector('.drow button[data-t="Cresce"]').click();t("#dSv").click();
 console.log("dtags",sec0,"→",[...d.querySelectorAll(".sec h3 .dtags b")].map(b=>b.textContent).join(","),"| set editado",t("#pick").selectedOptions[0].textContent.includes("editado"));
 t("#shB").click();console.log("link com dinamica",/#s=/.test(opened.at(-1)));
 // Estudar
 t('#tabs [data-v="estudar"]').click();console.log("estudar",[...d.querySelectorAll(".estc b")].map(b=>b.textContent.replace(/beta/,"").trim()).join(","),"| beta",d.querySelectorAll(".estc .beta").length);
 d.querySelector('.estc[data-v="treino"]').click();console.log("percepcao tab on",t('#tabs [data-v="estudar"]').classList.contains("on"));
 // Cuidar do banco
 const ct=t("#cuidarT");ct.checked=true;ct.dispatchEvent(new w.Event("change"));console.log("aba cuidar visivel",!t('#tabs [data-v="cuidar"]').hidden);
 t('#tabs [data-v="cuidar"]').click();await sleep(50);
 console.log("cuidar:",t("#m h2").textContent.replace("beta","").trim(),"| top30",d.querySelectorAll(".cflist li").length,"| fila",[...d.querySelectorAll(".ghl b")].map(b=>b.textContent).join(" / "),"| local",d.querySelectorAll("#m .sec")[3].querySelector("p").textContent.slice(0,60));
 // conferir a primeira
 d.querySelector(".cflist button").click();await sleep(120);console.log("conferir dlg",!!t("#cN"),"partes",d.querySelectorAll(".cfp input").length);
 t("#cN").value="João";d.querySelector(".cfp input").value="Verso";t("#cB").value="74";t("#cSv").click();console.log("sem marcar bloqueia",!t("#sGh"));
 t("#cOk").checked=true;t("#cSv").click();console.log("envio",!!t("#sGh"));t("#sGh").click();const iss=opened.at(-1);console.log("issue",/\[conferência\]/.test(iss),/"conferida"/.test(iss),/"bpm": 74/.test(iss),/"nome": "Verso"/.test(iss));
 console.log("selo agora",t("#m h2 .pill.ok")?.textContent,"| 1a parte",t(".sec h3").textContent.slice(0,6));
 // menu da musica no modo cuidar
 t("#smBtn").click();console.log("menu cuidar",[...d.querySelectorAll(".mlist b")].map(b=>b.textContent).filter(x=>/Conferir|Ajustar/.test(x)).join(","));
 // volta e confere contagem de mudanças locais
 t('#tabs [data-v="cuidar"]').click();await sleep(30);console.log("conferidas aqui",/conferidas neste aparelho/.test(t("#m").textContent),"| verL",/mudança/.test(t("#verL").textContent));
 console.log("errs",errs);process.exit(0)},900);
