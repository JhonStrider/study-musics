# Banco de dados do Meu Repertório

A aplicação (`index.html`) não tem dados dentro dela: ao abrir, ela lê estes dois arquivos.

| Arquivo | O que guarda |
|---|---|
| `musicas.json` | O banco de músicas: uma entrada por música, com os acordes **em graus** |
| `repertorios.json` | Os repertórios por data: qual música entrou, em que bloco e em que tom |

Para mudar um repertório ou corrigir uma música, edite o JSON e faça o commit. O site atualiza sozinho no GitHub Pages.

## musicas.json

```json
{
  "versao": 1,
  "musicas": {
    "vem-espirito-de-deus": {
      "titulo": "Vem, Espírito de Deus",
      "artista": "Bruna Olly",
      "tom": "E",
      "sustenidos": true,
      "cifraclub": "bruna-olly/vem-espirito-de-deus",
      "secoes": [
        { "nome": "Verso", "deixa": "Aqui eu vim…", "graus": "IV V/VII | I ; IV V/VII | VIm7" },
        { "nome": "Interlúdio", "graus": "I IIIm7 | IV9", "repete": "2x" }
      ],
      "apelidos": ["vem espirito de deus"]
    }
  }
}
```

- `secoes` traz cada parte da música **uma vez só** (Verso, Refrão, Ponte…), sem a ordem da gravação: no culto a ordem é livre. Partes repetidas ou que são um pedaço de outra ficam numa só.
- A chave (`vem-espirito-de-deus`) é o **id** da música. É ele que os repertórios usam.
- `tom` é o tom original da cifra. Em música menor, termina com `m` (ex.: `"Em"`), e o grau `I` é a tônica menor.
- `graus` pode trazer o **tempo estimado** de cada acorde: `IV7M/I~4 I~4` quer dizer que cada acorde ocupa metade da linha (cada linha soma 8). O app mostra cada linha como dois compassos e coloca cada acorde no compasso em que ele entra (`%` = repete o acorde anterior). `_` no começo marca anacruse e é ignorado na tela. O tempo é calculado pela posição dos acordes sobre as sílabas na cifra do Cifra Club, então é uma aproximação. Para corrigir, basta mudar os números.
- `graus` guarda a harmonia em graus relativos ao `tom`: `I`, `IIm`, `IV7M(9)`, `bVII`, `#IV`, `V/VII` (baixo no VII). ` | ` separa compassos e ` ; ` separa linhas. O app transforma em acordes no tom que for pedido.
- Campos opcionais:
  - `nomeOficial`: quando o nome que o grupo usa é diferente do nome da gravação.
  - `sustenidos`: força a grafia com sustenidos.
  - `tomPelosAcordes`: o tom foi deduzido pelos acordes.
  - `tab: true` numa seção: mostra o link da tab.
  - `nota` numa seção: aviso curto que aparece embaixo do nome da seção (ex.: `"só voz e teclado"`).
  - `aConfirmar` e `obs`: versão ainda não confirmada.
  - `semCifra`: ainda não tem mapa de acordes.
  - `bpm`: andamento, usado no **Ouvir o mapa** (sem ele, o app começa em 72 e cada aparelho guarda o que for ajustado).
- `conferida` (opcional): `{"por": "Nome", "em": "2026-12-06"}`. Marca que alguém tocou o mapa inteiro e conferiu. O app mostra o selo **conferida**; sem ele, mostra **não conferida**.
- `bpm` (opcional): andamento, usado no **Ouvir o mapa**.
- `apelidos` serve para a busca. Escreva em minúsculas e sem acento. Pode ser um trecho que o grupo usa para lembrar a música (o botão **Já sei qual é** do app manda esses trechos no WhatsApp).
- Só harmonia, sem letra.

## repertorios.json

```json
{
  "repertorios": [
    {
      "id": "2026-11-25-quarta",
      "sala": "Quarta",
      "data": "2026-11-25",
      "musicas": [
        { "musica": "vem-espirito-de-deus", "tom": "C", "bloco": "Devocional" },
        { "musica": "faz-chover", "tom": "E", "bloco": "Adoração" }
      ]
    }
  ]
}
```

- `sala`: `Quarta`, `Sexta` ou `Geral`.
- `tom`: o tom tocado naquele dia. Sem `tom`, a música fica no tom original.
- `dinamica` (opcional): o que acontece em cada parte naquele dia, pelo nome da parte. Ex.: `{"Verso": ["Só voz"], "Refrão": ["Cresce"]}`. Valores usados pelo app: Só voz, Entra banda, Suave, Cresce, Para tudo, Repete, Final.
- `obs` (opcional): dinâmica daquela música naquele dia (ex.: `"começa só teclado, sobe no 2º refrão"`). Aparece em destaque em cima do mapa.
- A ordem das músicas no arquivo é a ordem no culto.

## Mudanças feitas no próprio app

- **+ Música**, **Emendar** e **Editar** guardam a mudança só no aparelho (o repertório aparece como "editado"). **Desfazer edições** volta ao que está no arquivo.
- **Novo** cria um repertório no aparelho ("criado aqui"). **Enviar** manda a lista no WhatsApp com um link que abre o mesmo repertório em outro aparelho.
- Para tornar oficial: em **Editar**, toque em **Copiar para o banco** e cole o bloco em `repertorios.json`.

## Busca por trecho da letra

As letras não ficam neste repositório. Cada aparelho consulta o [LRCLIB](https://lrclib.net) (base aberta de letras) devagar, em segundo plano, na primeira vez que abre o app com internet, e guarda só um índice de busca no próprio aparelho. Leva uns 4 minutos; as músicas mais tocadas entram primeiro. Música que o LRCLIB não tem é tentada de novo depois de 30 dias. Para essas, use o botão **Já sei qual é** (vira apelido).
