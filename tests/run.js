// Roda os testes (navegador simulado com jsdom) e confere a saída de cada um.
// Uso: npm test   (ou node tests/run.js)
const {execFileSync}=require("child_process"),path=require("path");
const T=[
 ["repertorio.test.js",[/errs \[\]/,/H2: \S/]],
 ["culto.test.js",[/errs \[\]/,/emenda Emendar|emenda Músicas/]],
 ["busca-trecho.test.js",[/errs \[\]/,/picker ext true/]],
 ["ajuste.test.js",[/errs \[\]/,/saved: \[/]],
 ["estudio.test.js",[/errs \[\]/,/bpm 7[5-7]/]],
 ["percepcao.test.js",[/errs \[\]/,/end: \d+ de 10/]],
 ["ditado.test.js",[/errs \[\]/,/unlocked true/]],
 ["modos.test.js",[/errs \[\]/,/aba cuidar visivel true/,/issue true true true true/,/selo agora conferida aqui/,/fila \[correção\] Teu Toque/]],
 ["analise.test.js",[/bpm 7[5-7](\.\d)? \(real 76\)/,/\| G G G G \| D\/F# D\/F# D\/F# D\/F# \| Em Em Em Em \| C C C C/],["76"]],
];
let fail=0;
for(const [f,ex,args] of T){let out="";try{out=execFileSync("node",[path.join(__dirname,f),...(args||[])],{encoding:"utf8",timeout:120000})}catch(e){out=(e.stdout||"")+(e.stderr||"")+"\n[saiu com erro]"}
 const miss=ex.filter(r=>!r.test(out));if(miss.length){fail++;console.log("FALHOU",f,"→ esperava",miss.map(String).join(", "));console.log(out.split("\n").slice(0,12).join("\n"))}else console.log("ok",f)}
if(fail){console.log(fail+" teste(s) falharam");process.exit(1)}console.log("Todos os testes passaram");
