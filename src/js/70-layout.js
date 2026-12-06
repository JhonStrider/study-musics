// ---------- Layout: painel de ajustes que abre, topo que some ao rolar ----------
{const hd=document.querySelector("header"),cb=document.getElementById("cfgB");
 cb.onclick=()=>{const o=hd.classList.toggle("open");cb.setAttribute("aria-expanded",o);cb.textContent=o?"Ajustes ▴":"Ajustes ▾";hd.classList.remove("hide")};
 let ly=scrollY,acc=0;addEventListener("scroll",()=>{const y=scrollY,d=y-ly;ly=y;if(hd.classList.contains("open")||dlg.open)return;
  acc=(d>0)==(acc>0)?acc+d:d;if(y<80||acc<-24)hd.classList.remove("hide");else if(acc>36)hd.classList.add("hide")},{passive:true});
 const ro=new (window.ResizeObserver||function(){this.observe=()=>{}})(()=>document.documentElement.style.setProperty("--hh",hd.offsetHeight+"px"));ro.observe(hd)}

// no celular a barra de abas fica fora do topo (o topo some ao rolar; as abas ficam)
{const tb=document.getElementById("tabs"),top=document.querySelector("header .top"),mq=window.matchMedia?matchMedia("(max-width:700px)"):{matches:false,addListener(){}};
 const place=()=>{if(mq.matches){if(tb.parentNode!==document.body)document.body.appendChild(tb)}else if(tb.parentNode!==top)top.insertBefore(tb,top.querySelector(".ctl"))};
 place();mq.addEventListener?mq.addEventListener("change",place):mq.addListener(place)}
