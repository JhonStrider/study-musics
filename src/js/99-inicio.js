m.innerHTML='<p class="note">Carregando o banco de músicas…</p>';
Promise.all([DB_MUSICAS,DB_REPERTORIOS].map(u=>fetch(u,{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(u+" "+r.status);return r.json()})))
 .then(([M,Rp])=>{load(M,Rp);bl=ORDER;fromHash();render();intro()})
 .catch(e=>{m.innerHTML='<p class="note warnt">Não consegui ler o banco de dados ('+esc(e.message)+'). Abra pelo endereço do GitHub Pages; aberto direto do arquivo o navegador bloqueia a leitura do JSON.</p>'});
