# Meu Repertório (beta)

> **Tudo aqui é beta.** O app está em teste com a equipe e pode ter erro. Mapas com o selo **conferida** foram tocados e conferidos por alguém; os outros devem ser conferidos antes do culto.

Repertório do ministério com mapa de acordes em graus (I, IV, V…) ou acordes, transposição, Modo Culto, pedal Bluetooth e funcionamento sem internet.

Acesse: https://jhonstrider.github.io/study-musics/

## Três modos

| Modo | Onde | Para quem | O que tem |
| --- | --- | --- | --- |
| Tocar | Abas Repertório, Banco e Tom | Todo mundo, no culto e no ensaio | Repertório do dia, mapa, tom, Modo Culto, pedal, busca por nome ou trecho da letra, menu ⋯ da música (dinâmica, músicas no mesmo tom, Algo errado) |
| Estudar | Aba Estudar | Quem quer treinar em casa | Estúdio (gravação com velocidade, tom, metrônomo, loop, acordes do áudio), Percepção (treino de ouvido em níveis), Ouvir o mapa |
| Cuidar do banco | Ajustes → Cuido do banco | Quem cuida dos mapas | Conferência das 30 mais tocadas, fila de correções, repertórios oficiais, uso neste aparelho, Ajustar tocando |

## Como as correções chegam ao banco

1. Alguém toca em **⋯ → Algo errado** (ou faz uma conferência, um ajuste, um repertório) e escolhe **Registrar na fila (GitHub)**. Abre uma issue já preenchida, com título começando por `[correção]`, `[conferência]`, `[ajuste]`, `[repertório]` ou `[culto]`. Quem não tem conta no GitHub manda pelo WhatsApp.
2. A aba **Cuidar do banco** lista essas issues abertas.
3. Quem cuida do banco aplica o JSON da issue em `db/musicas.json` ou `db/repertorios.json`, faz o commit e fecha a issue. O GitHub Pages publica em cerca de 1 minuto, e cada aparelho pega o banco novo ao abrir o app com internet.

O que alguém muda no próprio aparelho (repertório editado, ajuste, conferência, BPM) fica só naquele aparelho até chegar ao banco. O rodapé dos Ajustes avisa quando o aparelho tem mudanças locais.

## Conferência

Conferir é tocar o mapa inteiro, dar nome às partes (Verso, Refrão…) e marcar o BPM. A aba Cuidar do banco mostra as 30 músicas mais tocadas e quantas já foram conferidas. A conferência grava no banco o campo `conferida: {"por": "...", "em": "AAAA-MM-DD"}`.

## Código

O GitHub Pages serve `index.html` e `sw.js` da raiz, que são **gerados**. Edite em `src/` e monte:

```
src/index.html        modelo (marcadores /*@CSS*/ e //@JS)
src/css/app.css       estilos
src/js/NN-*.js        lógica, por função, juntada em ordem de nome:
  00-nucleo           banco, mapa, repertório, render
  01-config           repositório da fila e contador de uso opcional
  10-culto            Modo Culto, pedal, editor de repertório, capo, envio
  20/21-busca-*       busca por trecho (Cifra Club/Google e índice de letras)
  30-ajuste           Ajustar tocando
  40/41-estudio       Estúdio (análise do áudio e tela)
  50-ouvir-mapa       Ouvir o mapa
  60-percepcao        Percepção
  70-layout           layout de celular
  75-modos            Estudar, Cuidar do banco, conferência, dinâmica, fila, boas-vindas, uso
  80-tom              Qual o tom?
  99-inicio           carga do banco
src/sw.js             modo offline (a versão entra sozinha no nome do cache)
tools/build.py        monta index.html e sw.js
tests/                testes em navegador simulado (jsdom)
```

```
npm install
npm run build    # monta
npm test         # testa
npm run check    # confere se index.html está em dia com src/ (o CI roda isso)
```

O GitHub Actions roda `check` e `test` a cada push. Toda mudança publicada troca a versão; quem está com o app aberto vê "Nova versão: toque para atualizar" (o app nunca recarrega sozinho no meio do culto).

## Uso

O app conta, só no aparelho, quais telas e botões são usados (Cuidar do banco → Este aparelho → Enviar relatório de uso). Para ver o uso da equipe toda sem dados pessoais, crie uma conta grátis no [GoatCounter](https://www.goatcounter.com) e ponha o código em `src/js/01-config.js`.

## Origem dos dados

Os mapas começaram a partir das cifras públicas do Cifra Club, transformados em graus e simplificados por regra automática. A conferência tocando é o que torna cada mapa do ministério. A letra das músicas não fica no repositório: a busca por trecho consulta o [LRCLIB](https://lrclib.net) no próprio aparelho.

## Detalhes das ferramentas de estudo

### Estúdio

Aba para treinar em cima de uma gravação (arquivo de áudio do aparelho; nada é enviado):
velocidade sem mudar o tom, mudança de tom, BPM e metrônomo sincronizado com contagem, acordes por compasso
(em graus ou acordes) com o mapa pronto no formato do banco, partes marcadas, loop e "tirar voz" aproximado.

A mudança de velocidade e de tom usa o [SoundTouchJS](https://github.com/cutterbl/SoundTouchJS) (`vendor/soundtouch.js`),
licença LGPL-2.1 (`vendor/SOUNDTOUCH-LICENSE.txt`).

### Ouvir o mapa

Pelo menu ⋯ da música (ou em Estudar), **Ouvir o mapa** toca o mapa com piano simples e clique, no BPM escolhido
(botões − / + ou **Toque no tempo**). O BPM fica salvo no aparelho.

### Percepção

Treino de ouvido em níveis, com XP, estrelas, sequência de dias, meta diária, desafio do dia e conquistas
(progresso salvo no aparelho). Trilhas: acordes em graus (I, IV, V, VI…), progressões (incluindo ditado),
notas na escala, maior ou menor e intervalos. 8 de 10 acertos liberam o próximo nível.
