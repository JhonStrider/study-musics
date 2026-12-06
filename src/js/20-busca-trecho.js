// ---------- Achar música por um trecho ----------
// A letra não fica no banco: o app manda o trecho para a busca do Cifra Club ou do Google.
// Quem achar a música pode ligar o trecho a ela (vira apelido neste aparelho).
function ccHit(v){const r=String(v||"").match(/cifraclub\.com\.br\/([^\/?#\s]+\/[^\/?#\s]+)/i);if(!r)return null;const u=r[1].toLowerCase();return Object.keys(BANK).find(k=>(BANK[k].u||"").toLowerCase()==u)||null}
function extHTML(v,link){return '<div class="ext"><p>'+(link?'Lembra só de um trecho? ':'Não achou? ')+'Procure “'+esc(v.trim())+'”:</p><div class="chips2"><button type="button" data-x="cc">No Cifra Club ↗</button><button type="button" data-x="gg">No Google ↗</button>'+(link?'<button type="button" data-x="ln">Já sei qual é</button>':'')+'</div>'+
 '<p class="meta">Achou a música lá? Copie o endereço da página do Cifra Club e cole aqui na busca: se ela estiver no banco, abre direto.</p></div>'}
function bindExt(root,v){const t=String(v||"").trim();if(!t)return;const $=x=>root.querySelector('.ext [data-x="'+x+'"]');
 const cc=$("cc"),gg=$("gg"),ln=$("ln");
 if(cc)cc.onclick=()=>window.open("https://www.cifraclub.com.br/?q="+encodeURIComponent(t),"_blank","noopener");
 if(gg)gg.onclick=()=>window.open("https://www.google.com/search?q="+encodeURIComponent('"'+t+'" cifra'),"_blank","noopener");
 if(ln)ln.onclick=()=>picker(id=>ligar(t,id),true,"Qual música tem “"+esc(t)+"”?")}
function ligar(t,id){const ap=nrm(t).replace(/\s+/g," ").trim(),s=BANK[id];
 try{const al=JSON.parse(localStorage.getItem("ss-al")||"{}");al[id]=[...new Set([...(al[id]||[]),ap])];localStorage.setItem("ss-al",JSON.stringify(al))}catch(e){}
 s.al=[...new Set([...(s.al||[]),ap])];
 openDlg('<h3>Pronto</h3><p>Agora “'+esc(t)+'” acha <b>'+esc(s.t)+'</b> neste aparelho.</p><p class="meta">Para valer para todo mundo, mande para quem cuida do banco: entra em <code>apelidos</code> da música no musicas.json.</p><div class="acts"><button type="button" class="go" id="lnW">Enviar no WhatsApp</button><button type="button" id="lnO">Abrir a música</button></div>',d=>{
  d.querySelector("#lnW").onclick=()=>{wa("🔎 Apelido novo para "+s.t+" ("+id+"): \""+ap+"\"\n"+SITE+"#m/"+id);closeDlg()};
  d.querySelector("#lnO").onclick=()=>{closeDlg();q=t;bid=id;view="song";render();scrollTo(0,0)}})}
