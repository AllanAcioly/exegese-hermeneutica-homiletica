# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Sobre este projeto

**Exegese, Hermenêutica e Homilética Bíblica** — projeto pessoal de estudo e
interpretação bíblica do Rev. Allan Acioly, cobrindo qualquer gênero literário
das Escrituras (narrativa, discurso/epístola, poesia, profecia, parábola,
lei, sabedoria, apocalíptica). Não é um repositório de código — não existem
comandos de build, lint ou teste.

## Metodologia de interpretação

Todo estudo segue a hermenêutica **Reformada**, integrando três pilares
metodológicos:

### 1. Charles Simeon Trust — Pathway Exegético

A base exegética vem do Simeon Trust (ver `context/simeon-trust-metodologia.md`
para a referência completa). O caminho de preparação:

1. **Estrutura** — como o autor organizou a passagem; identificar ênfase
2. **Contexto** — literário, histórico, cultural, bíblico (só os relevantes)
3. **Argumento do autor** — uma frase curta: o que ele está persuadindo o
   público original
4. **Conexão com o Evangelho** — seis estratégias (referência explícita,
   cumprimento profético, trajetória histórica, tipologia, temas teológicos
   bíblicos, ensino baseado no evangelho) + faceta do evangelho em vista
5. **Argumento do pregador + aplicações** — a passagem aplicada a nós/agora,
   diferenciando crentes e incrédulos
6. **Título e esboço homilético**

Princípio-mestre: **Permanecer na Linha** — não acrescentar nem subtrair do
que o texto diz. O texto governa os pressupostos.

### 2. Jay Adams — Hermenêutica Télica

Ver `context/adams-hermeneutica-telica.md` para a referência completa. O
conceito central é o **telos**: o propósito que o Espírito Santo tinha ao
incluir aquela passagem na Escritura — "obtenha o telos; de tudo o que
obtiver, obtenha o propósito."

- Nunca pregar sem ter certeza do *porquê* da passagem existir; nunca impor
  o próprio propósito à passagem — a maioria dos sermões, quando têm
  propósito perceptível, expressa o do pregador, não o do Espírito
- Identificar **indícios télicos** (termo de Adams; antes chamados aqui de
  "pistas télicas"): sinais do propósito no próprio texto, como a ocasião
  narrada e a exortação final — ex: Lc 15 não é primariamente
  evangelística, mas expõe o pecado dos fariseus que murmuravam (vv. 1-3);
  1Ts 4.13 informa para que 4.18 anime. Os marcadores "portanto"/"para
  que" são acréscimo nosso, coerente com Adams
- Reduzir o telos a **uma frase nítida** (o "teste das 4 da manhã")
- Três propósitos gerais: informar, convencer (a crer ou a deixar de
  crer), motivar
- **Deus já aplicou Sua Palavra** — a tarefa do pregador não é inventar uma
  aplicação nova, mas descobrir a que Deus já fez (Rm 15.4; 1Co 10.6,11);
  buscar as *constantes* por trás da circunstância original, não
  semelhanças superficiais
- O **"como fazer"** (implementação) é distinto da aplicação — não basta
  dizer o quê, é preciso ensinar como (modelo: o Sermão do Monte, onde cada
  mandamento vem com como obedecer e como não obedecer)
- **Pregar ao coração = pregar telicamente** — são o mesmo projeto: só se
  atinge o coração humano pregando o que está no coração de Deus (o telos)
- Postura de **pregador** (fala *a partir de* Escritura sobre a congregação,
  tempo presente), não de palestrante — marcada por **ousadia** (parresia)
  como contraponto ao tom mais cordial-cultural de Keller

### 3. Timothy Keller — Evangelho ao Coração

Ver `context/keller-evangelho-ao-coracao.md` para a referência completa. Síntese:

- **Duas responsabilidades do pregador**: com a verdade do texto e com as
  pessoas específicas. **Servir a Palavra** (pregar o texto → pregar o
  evangelho sempre → pregar Cristo em toda a Escritura) + **Alcançar as
  pessoas** (pregar à cultura → pregar ao coração) + **em demonstração do
  Espírito**
- **Legalismo e antinomismo são "gêmeos não idênticos do mesmo ventre"**
  (Sinclair Ferguson) — ambos enraizados na mentira da serpente de que Deus
  não é bom. Não se cura um com dose do outro; a única cura é a beleza da
  graça gratuita em Cristo (união com Cristo)
- **Seis formas de pregar Cristo em toda a Escritura**: por gênero, por tema
  bíblico, por personagem, por imagem, por enredo de libertação, pelo
  instinto — introduzidas seguindo o fio, saltando ao cumprimento, ou via
  tensão da narrativa
- **Diagnóstico do salvador funcional / ídolo do coração**: a raiz de todo
  fracasso moral é a incredulidade — confiar em ídolos (salvadores
  funcionais) para segurança e felicidade última, em vez de repousar na
  graça. Tema recorrente: "o Deus verdadeiro contra os ídolos"
- **Seis elementos de pregar ao coração**: afeições verdadeiras, imaginativa,
  maravilhada, memorável, cristocêntrica, prática (aplicação diferenciada)
- **Teste do terceiro texto**: todo sermão tem um subtexto — reforço,
  desempenho, treinamento ou adoração (o único alvo legítimo)

## Workflow: Do Texto ao Sermão

Quando o usuário apresentar uma perícope bíblica para estudo (referência
bíblica, "estude este texto", "prepare um estudo sobre", "vamos estudar"),
seguir o workflow completo de 6 fases definido em
`context/workflow-estudo-biblico.md`.

### Resumo das fases (cada fase pausa para validação do usuário)

| Fase | O que faz | Pilar |
|------|-----------|-------|
| 1. Exegese | Histórico-gramatical: gênero, estrutura, contexto, argumento do autor | Simeon Trust |
| 2. Telos | Consulta `estudos/indice.md` (coerência) → propósito do Espírito Santo nesta passagem, em uma frase | Adams |
| 3. Diagnóstico | Qual o problema/ídolo? Os três níveis do conflito (externo, interno, teológico)? Como Deus resolveu lá? A história e a lição | Adams + Keller |
| 4. Exegese cultural | Manifestação contemporânea: ídolos atuais, desdobramentos, BCNs — horizonte da humanidade comum + o olhar carioca das principais cidades do RJ | Keller |
| 5. Aplicação cristológica | O que é exigido e não cumprimos? Como Jesus cumpre? Implementação | Adams + Keller + Simeon Trust |
| 6. Construção homilética | 6a: triagem (ideia principal → ideias secundárias que a defendem → ordem), arquitetura de tensão e aplicação (6a.1) e esboço → 6b: pesquisa de citações no banco/web → 6c: rascunho na voz pastoral, já com notas de rodapé e com toda citação bíblica conferida na NAA (Bíblia Online / YouVersion) → 6c.3: avaliação final da arquitetura e da aplicação | Os três + banco de citações + skill de voz |
| 7. Entrega | Formato (DOCX/PDF) para sermão/esboço/estudo, com notas de rodapé reais do Word + registra linha em `estudos/indice.md` | Layout IPE |

### Saída

- Estudo em markdown: `estudos/<livro>/<capítulo>-<versículos>.md`
- Documentos formatados (DOCX/PDF) com layout IPE (capa simplificada)
  salvos na mesma pasta, entregues via SendUserFile
- **Notas de rodapé obrigatórias na entrega final**, de três tipos, onde
  forem necessárias: **Grego/Hebraico** (sentido do termo original,
  simples, para consulta rápida no púlpito), **Aprofundamento** (o que
  alongaria demais o sermão) e **Fonte** (de onde vieram ideias e
  citações, em ABNT, sem nunca inventar página ou edição). Padrão
  completo na Fase 6c.1 de `context/workflow-estudo-biblico.md`

### Regra fundamental

O telos é sempre da **perícope selecionada**, independentemente da série de
sermões. Cada fase deve servir ao telos — se se desviou, corrigir antes de
avançar.

### Regra permanente: biblioteca cruzada de autores

Desde 2026-11-13, todo sermão, estudo ou palestra consulta a skill
`biblioteca-cosmovisao-e-cultura` nas Fases 3 a 6c, conforme a seção B de
`context/workflow-estudo-biblico.md`: só depois do telos validado; busca
por passagem, ídolo, narrativa cultural e tema; pelo menos dois autores
cruzados; formadores dão o pressuposto, interlocutores só o diagnóstico;
contribuições distribuídas ao longo do sermão, não só no fim; painel de
autores registrado no estudo e em `estudos/painel-de-autores.md`.

### Regra permanente: arquitetura de tensão e aplicação

Desde 2026-10-24 (crítica ao sermão de Romanos 3.21-28), todo sermão e
todo estudo seguem a Fase 6a.1 de `context/workflow-estudo-biblico.md`,
com avaliação obrigatória na 6c.3:

- **O nó primeiro**: o conflito teológico do texto entra na introdução
  como pergunta (o problema, não a solução), volta ao fim de cada ponto
  e só é desatado no clímax
- **Molduras subordinadas**: tema da igreja, série, data litúrgica ou
  credo ficam como eco; os títulos nascem do texto
- **Aplicação em profundidade (exceção à lista de públicos)**: dois ou
  três movimentos em torno da doença comum (o ídolo da Fase 3), com a
  diferenciação crente × incrédulo *dentro* deles, o "como" e Cristo —
  avaliados como profundos, impactantes e confrontadores
- **Aplicação reflexiva antes da cruz** (desde 2026-11-07, sermão de
  Provérbios 27): nos pontos antes da cruz, só espelho, com retratos e
  perguntas, sem imperativo. As ordens e o "como" vêm depois da cruz, como
  resposta ao que Cristo fez primeiro. A pergunta é feita antes e
  respondida depois

## Princípios hermenêuticos não-negociáveis

- **Escritura interpreta Escritura** — paralelos e esclarecimentos em outras
  passagens antes de fontes externas
- **Método histórico-gramatical** — gênero literário, contexto histórico-cultural
  do primeiro século, intenção do autor/falante
- **Leitura cristocêntrica e redentivo-histórica** — criação → queda → redenção
  → consumação; evitar moralizações
- **Sola Scriptura** como princípio de autoridade final
- **Permanecer na Linha** (Simeon Trust) — não ir além nem aquém do texto

## Estrutura do projeto

```
context/                            — documentos de referência metodológica
  simeon-trust-metodologia.md       — pathway exegético completo (Simeon Trust +
                                      Cavar e Descobrir)
  keller-evangelho-ao-coracao.md    — evangelho sempre, pregar Cristo em toda a
                                      Escritura, pregar à cultura e ao coração,
                                      com seção "Riscos e cuidados"
  adams-hermeneutica-telica.md      — telos, aplicação, "como fazer", pregar ao
                                      coração, pregar segundo o Espírito
  workflow-estudo-biblico.md        — workflow completo de 7 fases: do texto ao
                                      sermão, com entrega formatada e padrão
                                      de notas de rodapé (Fase 6c.1)
  ilustracoes-metodologia.md        — princípio de reuso (fim homilético, não
                                      conveniência), template, regra de direitos
                                      autorais, fontes de alimentação do banco
  citacoes-metodologia.md           — princípio de reuso (fim argumentativo),
                                      escopo amplo (cristãos + seculares, clássicos
                                      + contemporâneos), regra de ≤80 palavras para
                                      citação direta, template do banco

assets/                             — identidade visual e recursos gráficos
  identidade-visual-ipe.md          — especificações de cores, fontes, layout IPE
  farol.png / farol.svg             — logo da IP Esperança

ilustracoes/                        — banco vivo de ilustrações de pregação
  banco-ilustracoes.md              — acervo com fonte, tags, fim homilético e
                                      histórico de usos por entrada; alimentado
                                      manualmente (Fase 6a) e por rotina mensal
                                      automatizada (append-only, nunca remove)

citacoes/                           — banco vivo de citações de grandes pensadores
  banco-citacoes.md                 — acervo com autor, origem, tags, fim
                                      argumentativo e histórico de usos; alimentado
                                      just-in-time na Fase 6b via WebSearch durante
                                      a construção do sermão (append-only)

estudos/                            — estudos bíblicos completos (saída do workflow)
  indice.md                         — tabela mestra: perícope, gênero, telos,
                                      ídolo/tema, data, link — consultada na
                                      Fase 2 (coerência) e atualizada na Fase 7
  <livro>/                          — organizado por livro bíblico
    <capítulo>-<versículos>.md      — estudo completo (markdown)
    <capítulo>-<versículos>.docx    — sermão ou estudo formatado
    <capítulo>-<versículos>-pulpito.docx — esboço de púlpito (se solicitado)
```

Os três pilares metodológicos (Simeon Trust, Adams, Keller) estão
documentados na íntegra desde 2026-09-16. O workflow de estudo integra os
três pilares em um processo de 6 fases com validação interativa.

Projeto versionado em `https://github.com/AllanAcioly/exegese-hermeneutica-homiletica`
(privado). Rotina mensal na nuvem (`trig_017L6avuABu35xSx1cEE39z5`, dia 1 de
cada mês, 08h São Paulo) faz varredura de ilustrações de pregação e
commit/push direto em `main` — só adiciona, nunca remove.

## Skills disponíveis

- `allan-acioly-homiletica` — perfil de voz pastoral completo (99 peças de
  corpus); usar para produção de sermões e esboços. O perfil da skill cita
  a Baixada Fluminense, mas o horizonte cultural vigente é o da Fase 4.0
  do workflow (humanidade comum + olhar carioca, sem recorte regional) —
  ele prevalece sobre o perfil
- `aula-indutiva-ipe` — formato indutivo/socrático para grupos; usar para
  transformar estudos em aulas de descoberta guiada
- `polir-sermao` — revisão homilético-retórica em 4 passes (diagnóstico,
  salvaguardas teológicas, revisão, coerência final); corta autoimplicações
  escritas + marcas de oralidade + gordura retórica; preserva telos, combate
  duplo, cristologia específica, implementação prática e notas de rodapé.
  Calibrada para o registro do Allan — **conversa que ensina e persuade**
  (Agostinho, Broadus, Perkins, Stott, Robinson, Lloyd-Jones; e, da oratória
  secular, Cícero, Quintiliano, Ong, Perelman, Polito, Heath, Anderson,
  Monroe — sob o filtro de 1Co 2.4 e 2Co 4.2): preserva
  perguntas do ouvinte, ensino de palavras-chave e sinalização; leva cada
  ponto da mente ao coração e à vontade. Ver
  `skills/polir-sermao/SKILL.md` (fonte no projeto, `.skill` empacotado
  disponível em `skills/polir-sermao.skill`)
- `homiletica-adams-keller` — base de conhecimento das fontes dos pilares
  Adams e Keller (gerada em 2026-10-28 com `book-to-skill`; fica em
  `~/.claude/skills/homiletica-adams-keller/`, fora do repositório): 84
  arquivos de capítulo de *A verdade aplicada*, *Preaching with Purpose*,
  *Preaching to the Heart*, *Preaching That Persuades* e *Preaching
  According to the Holy Spirit* (Adams), *Pregação* e *Pregando para o
  coração* (Keller) e da tese de Nilsson sobre as BCNs em Keller. O
  `SKILL.md` liga cada fase do workflow aos capítulos; a `cheatsheet.md`
  traz as regras de decisão e os conflitos Adams × Keller. Consultar nas
  Fases 2 a 6 e para notas de rodapé de Fonte. Cuidados: *Preaching with
  Purpose* é resumido e citado pela edição espanhola (*Predicando con
  propósito*), porque o PDF em inglês da pasta é tradução automática; e
  só há página de início de capítulo para *A verdade aplicada*, *Predicando
  con propósito* e a tese de Nilsson — nunca inventar página
- `tolkien-senhor-dos-aneis` — base de conhecimento de *O Senhor dos
  Anéis* (volume único, trad. Esteves/Pisetta, 2001), gerada em
  2026-10-30 com `book-to-skill`; fica em
  `~/.claude/skills/tolkien-senhor-dos-aneis/`, fora do repositório: 65
  arquivos (Prefácio/Prólogo, 62 capítulos, Apêndices) com enredo em
  paráfrase, temas, personagens e ilustrações no formato do banco
  (`patterns.md` por fim homilético; `cheatsheet.md` com "se o sermão
  precisa de X, use a cena Y" e leituras a evitar). Consultar na Fase 6a
  para ilustrações e para alimentar `ilustracoes/banco-ilustracoes.md`.
  Cuidados: ler por **aplicabilidade**, nunca alegoria (nada de "Gandalf
  é Cristo"); o texto-fonte não tem paginação — conferir editora e página
  no exemplar impresso antes de nota de Fonte; nunca inventar página
- `biblioteca-cosmovisao-e-cultura` — biblioteca cruzada de livros e
  artigos de cosmovisão, cultura, coração e missão (criada em 2026-11-13
  com `book-to-skill`; fica em
  `~/.claude/skills/biblioteca-cosmovisao-e-cultura/`, fora do
  repositório). Fichas por capítulo com seção "No sermão: onde isto
  serve" e etiquetas; índices gerados por `tools/montar_cruzamentos.py`
  em `cruzamentos/` (passagem, ídolo, BCN, tema, fase). Autores em dois
  níveis: **formador** (pressupostos reformados/evangélicos) e
  **interlocutor** (secular ou outra tradição: só diagnóstico, sempre com
  ressalvas). Convertidos: Keller (*Deuses falsos*), Lane e Tripp (*Como
  as pessoas mudam*), J. K. A. Smith (*Você é aquilo que ama*), Schaeffer
  (*A morte da razão*), Sandel (*A tirania do mérito*) e, desde
  2026-11-14, 40 artigos de Keller e da Redeemer City to City (RCC, em
  inglês, com página do artigo) e, desde 2026-11-16, o lote 2 (coração,
  pecado e mudança): Tripp (*Guerra de palavras*), Welch (*Quando as
  pessoas são grandes…*), Filipe Fontes (*Idolatria do coração*), Lewis
  (*Cristianismo puro e simples*; *Cartas de um diabo*), Challies,
  Keller (*Toda a vida é arrependimento*) e Driscoll (*Death by Love*;
  *Pecado sexual*, com ressalva sobre o autor) e, desde 2026-11-18, o
  lote 3 (cultura, secularismo e apologética): Keller (*A fé na era do
  ceticismo*; *Deus na era secular*), Trueman, Pearcey (*Verdade
  absoluta*; *A busca da verdade*; *Ama teu corpo*), Reinke, Jonas
  Madureira, Peter Jones e Chesterton (*Ortodoxia*; *Os hereges*, em
  tradução automática; *O que há de errado com o mundo*) e o lote 4
  (cosmovisão): Schaeffer (*O Deus que intervém*; *O Deus que se
  revela*; *Como viveremos?*), Smith (trilogia *Liturgias culturais*),
  Grudem (*Política segundo a Bíblia*, com paginação) e Heber Campos Jr.
  (*Amando a Deus no mundo*, só o cap. 1) e, desde 2026-11-24, o lote 5
  (igreja, missão e pregação): Keller (*Igreja centrada*, com paginação;
  *Como reconquistar o Ocidente*; *Por que Deus fez cidades*), Horton
  (*Cristianismo sem Cristo*; *Pragmatismo religioso*), Mohler (*Deus não
  está em silêncio*) e Köstenberger e Kruger (*A heresia da ortodoxia*)
  e, desde 2026-12-01, o lote 6 de interlocutores (só diagnóstico, ver
  `INTERLOCUTOR.md`): Sandel (*Justiça*; *O que o dinheiro não compra*),
  Twenge (*iGen*), Duckworth (*Garra*), Wallace (*Isto é água*), Olavo
  de Carvalho, Sanahuja e *Perseguidos* — 52 obras, 546 fichas; a fila
  original está toda convertida;
  as outras obras estão em `FILA.md`, e a regra de conversão em
  `MANUTENCAO.md`. Origem
  dos arquivos: `C:\Users\Allan\Documents\Book-to-skill (demo)`.
  Cuidados: sem paginação das edições impressas (nunca inventar página);
  *Deuses falsos* é tradução automática (só paráfrase)
- `book-to-skill` — converte livros e documentos (PDF, EPUB, DOCX, HTML,
  Markdown, TXT, RTF) em skills estruturadas (frameworks, princípios,
  técnicas, glossário, capítulos sob demanda). Instalada em
  `.claude/skills/book-to-skill/` a partir do repositório oficial
  `virgiliojr94/book-to-skill` (origem e commit em `UPSTREAM.md`).
  Requer Python; PDFs usam `pdftotext`, já presente. Observação: o Acesso
  controlado a pastas do Windows Defender bloqueia o PowerShell e o Git Bash
  de gravar em Documentos — gravar arquivos do projeto pela ferramenta de
  escrita do Claude ou via `git`

## Nota histórica

O projeto começou com foco exclusivo em parábolas e foi ampliado em 2026-09-16
para cobrir qualquer gênero literário bíblico. A metodologia e o fluxo de
estudo não mudaram — apenas o escopo do corpus de textos trabalhados.
