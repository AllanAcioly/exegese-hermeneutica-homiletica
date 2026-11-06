// Texto da aula "Feitos para Amizade" — layout IPE, notas de rodapé reais do Word
// Lê os rascunhos aprovados de plano.md (Bloco 0 → Envio) e ancora as notas por trecho do texto
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, Header, Footer, FootnoteReferenceRun,
  AlignmentType, LevelFormat, BorderStyle, WidthType, ShadingType, PageNumber, TabStopType, LineRuleType,
} = require("docx");

// ---------- Paleta e fontes IPE ----------
const NAVY = "252544", GOLD = "C8955B", GOLDDK = "9C6F3D", PARCH = "F4F1EA", PALEGOLD = "FBF4E9", SUBT = "E6DFD2", INK = "2B2B33", GRAY = "6B6B73";
const DISPLAY = "Constantia", BODY = "Cambria";
const CW = 8666;
const FAROL = "C:/Users/Allan/Documents/Claude_Code/assets/farol.png";
const PLANO = "C:/Users/Allan/Documents/Claude_Code/seminarios/feitos-para-amizade/plano.md";
const OUT = process.env.OUT || "./Feitos-para-Amizade_aula.docx";

// ---------- Notas de rodapé (âncora = trecho exato do plano, a nota entra logo depois) ----------
const NOTAS = [
  // Bloco 1
  ["'Amigos.'\"", "Fonte", "Gregório de Nazianzo, sobre o amigo Basílio, em WHITE, Carolinne. *Christian friendship in the fourth century*, p. 70, citado por BEEKE; HAYKIN, 2021, seção “A amizade na tradição cristã”."],
  ["trocadas entre os três.", "Fonte", "Calvino, prefácio do comentário a Tito, conforme STAUFFER, Richard. *The humanness of John Calvin*, p. 57, citado por BEEKE; HAYKIN, 2021, seção “As amizades de João Calvino”. A conta das cartas segue a mesma seção: 163 e 137 com Farel, 204 e 185 com Viret, 689 no total."],
  ["\"a amizade é a vida da vida\".", "Fonte", "Diário de Esther Edwards Burr, 23 jan. 1756, em *The journal of Esther Edwards Burr*, p. 185, citado por BEEKE; HAYKIN, 2021, seção “Uma amizade do século 18”."],
  ["esquecemos a amizade de três modos.", "Fonte", "HUNTER, 2018, p. 25–33 (paráfrase): a palavra esvaziada, esticada e sufocada; o cordão de correria, tecnologia e mobilidade; “ocupado demais para beber água”."],
  ["quinze cigarros por dia.", "Fonte", "PERKINS, 2022, Introdução. A comparação com os cigarros vem de uma coluna de George Will (2018), com base na meta-análise de Holt-Lunstad (2010). Perkins também registra que 1 em cada 3 adultos acima de 45 anos se sente só nos Estados Unidos (AARP, 2018)."],
  ["a diferença entre o *snorkel* e o mergulho.", "Fonte", "HUNTER, 2018, p. 28–29 (paráfrase)."],
  ["com qualquer um dos homens desse grupo.\"", "Fonte", "McEVOY, Shawn. Men and Christian friendship: it won't just happen on its own. *Crosswalk.com*, 15 abr. 2008, citado por BEEKE; HAYKIN, 2021, seção “A arte de construir amizades piedosas”."],
  // Bloco 2
  ["auxiliadora que seja semelhante a ele.\"", "Hebraico", "*‘ēzer kᵉnegdô*: “um auxílio que lhe corresponda”, literalmente “um socorro diante dele”. *‘Ēzer* não indica inferioridade: é a palavra que o Antigo Testamento usa para o próprio Deus como socorro do seu povo (Sl 121.1-2)."],
  ["não foi o pecado. Foi estar só.", "Aprofundamento", "Hunter formula assim: “o primeiro problema não foi o pecado” (HUNTER, 2018, p. 42). A aula evita a frase: a solidão de Gn 2 é incompletude, e não mal moral, e a comunhão com Deus continua sendo o bem supremo."],
  ["mas porque era perfeito.", "Fonte", "Timothy Keller, sermão “Spiritual Friendship”, Redeemer, 1º mar. 1998, *apud* HUNTER, 2018, p. 42–43 (paráfrase)."],
  ["Um mundo sem companhia não estava completo.", "Hebraico", "Em Ct 5.16, a esposa diz do esposo: *zeh rē‘î*, “este é o meu amigo, o meu companheiro”. A NAA traduz “assim é o meu esposo”; a ARA, “tal o meu amigo”. O versículo confirma que o casamento é também amizade."],
  ["a gente inventa um rosto.", "Fonte", "NÁUFRAGO (*Cast Away*). Direção: Robert Zemeckis. Estados Unidos, 2000. A ilustração é usada por HUNTER, 2018, cap. 2."],
  ["Antes de tudo, havia comunhão.", "Aprofundamento", "A aula não usa o plural de Gn 1.26 (“façamos”) como prova da Trindade. A comunhão eterna é afirmada pelo próprio Novo Testamento: o Pai amou o Filho “antes da fundação do mundo” (Jo 17.24), e “Deus é amor” (1Jo 4.8)."],
  ["a alegria da Trindade é tão grande que quis transbordar.", "Fonte", "HUNTER, 2018, p. 122–124 (paráfrase): a criação como bondade que transborda, e não como carência."],
  ["Mas você não é uma águia.", "Fonte", "PIERSON, A. T. The eagle. In: EXELL, Joseph S. *The Biblical illustrator*, citado por PERKINS, 2022, cap. 2, nota 6. Na fala, o autor não é nomeado: Perkins usa a imagem positivamente, e a aula a usa como contraponto."],
  ["\"quanto menos você quer amigos, menos parecido com Deus você é\".", "Fonte", "Timothy Keller, sermão “Spiritual Friendship”, Redeemer, 1º mar. 1998, *apud* HUNTER, 2018, p. 48. Tradução livre: o texto de Hunter disponível é tradução automática; conferir o original antes de manter as aspas."],
  ["e ele está feliz.", "Fonte", "TOLKIEN, 2001, livro II, cap. 10, “O Rompimento da Sociedade” (cena parafraseada; página a conferir no exemplar)."],
  ["O Leão quis amigos por perto.", "Fonte", "LEWIS, C. S. *O leão, a feiticeira e o guarda-roupa*, cap. 14 (cena parafraseada; conferir no exemplar). Lewis rejeitava o termo “alegoria” para Nárnia; por isso a aula diz “Lewis quis que lembrássemos”, e não “Aslam é Cristo”."],
  ["é quebrar uma confiança.", "Fonte", "HUNTER, 2018, p. 125 (paráfrase): a desconfiança vem antes do fruto; a serpente é o primeiro “sussurrador”."],
  ["longe de quem o amava.", "Fonte", "LEWIS, *O leão, a feiticeira e o guarda-roupa*, caps. 4 e 9 (cenas parafraseadas; conferir no exemplar)."],
  ["São gêmeas, filhas da mesma desconfiança.", "Aprofundamento", "A imagem é a de Sinclair Ferguson sobre legalismo e antinomismo, “gêmeos não idênticos do mesmo ventre”, retomada por Timothy Keller em *Pregação*: os dois nascem da mentira da serpente de que Deus não é bom, e um não se cura com uma dose do outro. Aqui, isolamento e idolatria relacional ocupam o lugar dos dois gêmeos."],
  // Bloco 3
  ["Jesus morreu por Pedro e não falhou.", "Grego", "Em Jo 13.37, Pedro promete: “Darei a minha vida pelo senhor”. Em Jo 15.13, Jesus define o maior amor como “dar a própria vida pelos seus amigos”. É a mesma expressão, *tēn psychēn tithēmi hyper*, “pôr a vida em favor de”. Pedro prometeu morrer por Jesus; foi Jesus quem morreu por Pedro. Em Jo 21.18-19, restaurado, Pedro recebe de volta a promessa que não conseguiu cumprir, agora como graça."],
  ["(2Co 5.19,21).", "Grego", "*Katallassō*, “reconciliar”, é o verbo das relações rompidas que voltam à paz; Paulo o usa também para a esposa que se reconcilia com o marido (1Co 7.11)."],
  ["a amizade é o destino.", "Fonte", "HUNTER, 2018, p. 132–133 (paráfrase): reconciliação por meio da justificação, justificação por meio da substituição (2Co 5.19,21); Deus nos salva para ser nosso amigo."],
  ["experimentou a solidão absoluta.", "Aprofundamento", "O desamparo de Mt 27.46 não rompe a Trindade: o Filho, como homem e em nosso lugar, suportou o juízo de Deus contra o pecado, e o Pai não deixou de amá-lo (Jo 10.17). A ideia da solidão na cruz vem de HUNTER, 2018, p. 132."],
  ["Faz de nós amigos.", "Fonte", "LEWIS, *O leão, a feiticeira e o guarda-roupa*, caps. 13–15 (cenas parafraseadas; conferir no exemplar)."],
  ["o amigo se senta à mesa.", "Fonte", "Abraão é chamado “meu amigo” por Deus (Is 41.8) e “amigo de Deus” (Tg 2.23); com Moisés, Deus falava “face a face, como quem fala com o seu amigo” (Êx 33.11). O contraste entre servo e amigo segue HUNTER, 2018, p. 148–149 (paráfrase)."],
  ["os escolhi uns para os outros.\"", "Fonte", "LEWIS, 2005, p. 125."],
  ["quem ainda não viu a noite cair.", "Fonte", "TOLKIEN, 2001, livro II, cap. 3, “O Anel vai para o Sul” (paráfrase; página a conferir). No contexto, Elrond só impõe obrigação ao Portador; os demais vão livres, sem juramento. Gimli tem razão sobre o amor; Elrond, sobre o coração: a constância não se garante pelo voto, mas pela graça."],
  ["e só aparece essas duas vezes no Novo Testamento.", "Grego", "*Anthrakia*, “fogo de brasas”: no Novo Testamento, só em Jo 18.18 e 21.9. A NAA traduz “fogueira” no primeiro texto e “brasas” no segundo; por isso a fala diz “no grego, a mesma palavra”."],
  ["\"Simão, filho de João, você me ama?\" (Jo 21.15-17).", "Aprofundamento", "Nas três perguntas, Jesus alterna os verbos *agapaō* e *phileō*. Muitos comentaristas leem a alternância como variação de estilo, e a aula não constrói o ponto sobre ela: o peso está nas três perguntas que respondem às três negações."],
  ["nem o próprio Frodo consegue largá-lo.", "Fonte", "TOLKIEN, 2001, livro VI, cap. 3, “A Montanha da Perdição” (paráfrase; página a conferir). Não suavizar a cena: Frodo não destrói o Anel; na beira do Fogo, escolhe ficar com ele, e o Anel cai por outro caminho. Tolkien recusava a alegoria (Prefácio): a cena se lê por aplicabilidade."],
  ["desfrute Deus por meio dela.**", "Fonte", "HUNTER, 2018, p. 46."],
  ["os semideuses podem ficar.\"", "Fonte", "LEWIS, 2005, p. 165. Lewis continua: quando estão sozinhos, os semideuses “desaparecem ou se tornam demônios”."],
  ["a crer definitivamente em Cristo.", "Fonte", "A conversa em Addison's Walk foi na noite de 19 para 20 de setembro de 1931; Lewis a relatou ao amigo Arthur Greeves em carta de 1º de outubro de 1931. Data e carta a conferir numa biografia (McGRATH, Alister. *A vida de C. S. Lewis*; CARPENTER, Humphrey. *The Inklings*)."],
  // Bloco 4
  ["ter como amigo o melhor Amigo.", "Fonte", "HUNTER, 2018, Introdução (paráfrase)."],
  ["rumo ao dia de Cristo, com abertura e confiança.", "Fonte", "HUNTER, 2018, p. 94 (paráfrase)."],
  ["de três a cinco desses ao longo da vida.", "Fonte", "BEEKE; HAYKIN, 2021, seção “A arte de construir amizades piedosas”: os quatro círculos, o perigo de pular de estranho para confidente e os círculos de Jesus (multidões, discípulos, os doze e os três)."],
  ["O sofrimento é o grande revelador.", "Fonte", "HUNTER, 2018, p. 83–84 (paráfrase)."],
  ["ri de alívio.", "Fonte", "TOLKIEN, 2001, livro I, cap. 5, “Uma Conspiração Desmascarada” (paráfrase; página a conferir)."],
  ["(Pv 27.5-6).", "Aprofundamento", "A aula fica com Pv 27.5-6 e deixa Pv 27.17 (“O ferro se afia com ferro”) para o sermão da série. A leitura adotada é a positiva, com Meadows e com Beeke e Haykin, que a aplicam a Calvino e Farel. A de Hunter e Giese, como imagem de conflito (HUNTER, 2018, p. 113–114), fica só como alerta: a fricção que afia pode virar provocação."],
  ["prometido corrigir.", "Fonte", "Carta de Calvino a Farel, 27 jan. 1552, em CALVINO, João. *Tracts and letters*, v. 5, p. 337, citado por BEEKE; HAYKIN, 2021, seção “As amizades de João Calvino”."],
  ["sobre um colchão de encorajamentos.", "Fonte", "HUNTER, 2018, p. 87–89 (paráfrase)."],
  ["Hunter propõe quatro práticas.", "Fonte", "HUNTER, 2018, p. 97–111 (paráfrase): a horta, as quatro práticas, as vinte e uma refeições e o encorajamento como oxigênio."],
  ["\"que vocês amem uns aos outros, assim como eu os amei\" (Jo 15.12).", "Aprofundamento", "A moldura das quatro práticas é o “assim como” do próprio texto do clímax. Cristo não é apresentado só como exemplo a imitar, o que seria lei sem evangelho, mas como o Amigo que fez primeiro conosco o que agora fazemos uns com os outros."],
  ["\"o Verbo se fez carne e habitou entre nós\" (Jo 1.14).", "Grego", "*Eskēnōsen*, de *skēnoō*, “armar tenda”: o Verbo veio morar junto, como Deus no tabernáculo, no meio do acampamento do seu povo."],
  ["olhando juntos para a mesma coisa.", "Fonte", "LEWIS, 2005, p. 86."],
  ["pergunte mais do que fala.", "Aprofundamento", "Emaús (Lc 24.13-35) é também a leitura do Dia 2 do guia para casa (“Escutem”). Jesus pergunta duas vezes (vv. 17 e 19) e ouve a história inteira dos discípulos antes de explicar as Escrituras (vv. 25-27)."],
  ["fortaleça os seus irmãos\" (Lc 22.32).", "Grego", "Em Lc 22.31, Satanás pediu para peneirar “vocês” (plural, *hymas*); no v. 32, Jesus diz “orei por você” (singular, *sou*): a oração é pessoal, por Pedro. “Quando voltar” traduz *epistrepsas*, de *epistrephō*, o verbo do arrependimento, “voltar-se”."],
  ["não houvesse *O Senhor dos Anéis*.", "Fonte", "Tolkien registrou numa carta que devia a Lewis não influência, mas puro encorajamento, em *The letters of J. R. R. Tolkien*. Houghton Mifflin Harcourt, 2000, p. 362, *apud* HUNTER, 2018, p. 71 (conferir o número da carta e a redação antes de citar)."],
  ["E as duas crescem no mesmo solo: o eu.", "Fonte", "HUNTER, 2018, p. 112–115 (paráfrase): a fofoca como “pedido de oração”, o sarcasmo como cortes de papel e o solo do eu."],
  // Envio
  ["no fim de todas as coisas.", "Fonte", "TOLKIEN, 2001, livro VI, cap. 3, “A Montanha da Perdição” (paráfrase; página a conferir)."],
  ["Então já não haverá noite\" (Ap 22.4-5).", "Aprofundamento", "O v. 3 chama esse povo de “seus servos”. Não contradiz Jo 15.15: Jesus é Rei e Amigo (Jo 15.14; HUNTER, 2018, p. 140–141). A amizade não abole o serviço; muda o modo de servir."],
  ["mas não podia ver o rosto dele.", "Aprofundamento", "Êx 33.11 diz que Deus falava com Moisés “face a face”; Êx 33.20, que nenhum homem pode ver o rosto de Deus e viver. Ap 22.4 promete a todo o povo de Deus o que nem Moisés viu. O contraste segue HUNTER, 2018, p. 136–137."],
  ["\"e era noite\", quando Judas saiu.", "Aprofundamento", "Inclusão da aula: em Jo 13.30, quando Judas sai da ceia, João anota “E era noite”, e é nessa noite que Jesus chama os discípulos de amigos; em Ap 22.5, “Então já não haverá noite”. A aula começa às três da manhã e termina onde não há mais noite."],
  ["com o riso de amigos.", "Fonte", "HUNTER, 2018, p. 137 (paráfrase). A frase ecoa o fim de “The hollow men”, de T. S. Eliot: “não com um estrondo, mas com um gemido”."],
  ["A data pode vir depois.", "Aprofundamento", "A escada não baixa o alvo; aplica o “como fazer” (Adams) a quem está mais ferido. É a pedagogia de Jo 21: antes das três perguntas, uma fogueira e “Venham comer” (Jo 21.9,12)."],
  ["quem escolhe os convidados é o Mestre de Cerimônias.", "Fonte", "HUNTER, 2018, p. 91: os ingredientes da amizade não são garantias. A imagem do Mestre de Cerimônias é de LEWIS, 2005, p. 125–126."],
  ["daí para a panelinha o passo é curto.", "Fonte", "LEWIS, 2005, p. 121 (paráfrase)."],
  ["você nunca conversou com um mero mortal.", "Fonte", "LEWIS, C. S. O peso da glória (sermão de 1941). In: LEWIS, C. S. *O peso da glória* (edição e página a conferir)."],
];

// ---------- Helpers ----------
const NONE = (c = "FFFFFF") => ({ style: BorderStyle.NONE, size: 0, color: c });
const gap = (size = 120) => new Paragraph({ spacing: { after: size }, children: [] });
const r = (text, o = {}) => new TextRun({ text, font: o.font ?? BODY, size: o.size ?? 24, color: o.color ?? INK, bold: !!o.bold, italics: !!o.italics });
const b = (t, o = {}) => r(t, { bold: true, color: NAVY, ...o });
const q = (s) => s
  .replace(/(^|[\s(\[—“‘*])"/g, "$1“").replace(/"/g, "”")
  .replace(/(^|[\s(\[—“*])'/g, "$1‘").replace(/'/g, "’");
const cue = (t, size = 17) => new TextRun({ text: `▸ ${t.toUpperCase()}`, font: DISPLAY, size, bold: true, color: GOLDDK, characterSpacing: 30 });

// Markdown leve → runs: ⟦n⟧ nota, **[deixa]**, **negrito**, *itálico*, *(pausa)*
function md(text, o = {}) {
  const size = o.size ?? 24;
  return q(text).split(/(⟦\d+⟧|\*\*\[[^\]]+\]\*\*|\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map((t) => {
    let m;
    if ((m = t.match(/^⟦(\d+)⟧$/))) return new FootnoteReferenceRun(Number(m[1]));
    if ((m = t.match(/^\*\*\[(.+)\]\*\*$/))) return cue(m[1]);
    if ((m = t.match(/^\*\*(.+)\*\*$/))) return b(m[1], { size, color: o.boldColor ?? NAVY });
    if ((m = t.match(/^\*\((.+)\)\*$/))) return r(`(${m[1]})`, { italics: true, color: GRAY, size });
    if ((m = t.match(/^\*(.+)\*$/))) return r(m[1], { italics: true, size, color: o.color });
    return r(t, { size, color: o.color });
  });
}
const body = (text) => new Paragraph({ spacing: { after: 170, line: 312, lineRule: LineRuleType.AUTO }, children: md(text) });
const bullet = (text, ref = "bul") => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 110, line: 312, lineRule: LineRuleType.AUTO }, children: md(text) });
const label = (text, color) => new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: text.toUpperCase(), font: DISPLAY, size: 17, bold: true, color, characterSpacing: 40 })] });
const subhead = (title, time) => new Paragraph({ spacing: { before: 300, after: 120 }, keepNext: true, children: [
  new TextRun({ text: q(title), font: DISPLAY, size: 27, bold: true, color: NAVY }),
  ...(time ? [new TextRun({ text: `   ${time}`, font: DISPLAY, size: 18, color: GOLDDK })] : []),
] });
function sectionHeader(kicker, title, pageBreak = true) {
  return [
    new Paragraph({ pageBreakBefore: pageBreak, spacing: { after: 0 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 14, color: GOLD, space: 6 } }, children: [new TextRun({ text: kicker, font: DISPLAY, size: 18, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { before: 120, after: 200 }, keepNext: true, children: [new TextRun({ text: title, font: DISPLAY, size: 36, bold: true, color: NAVY })] }),
  ];
}
// Caixas: rótulos sem keepNext (keepNext em célula encadeia tabelas e trava a paginação do Word)
function box(children, fill, barColor, frame) {
  const f = frame ? { style: BorderStyle.SINGLE, size: 4, color: SUBT } : NONE(fill);
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      width: { size: CW, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR },
      margins: { top: 140, bottom: 140, left: 230, right: 230 },
      borders: { top: f, bottom: f, right: f, left: { style: BorderStyle.SINGLE, size: 26, color: barColor } },
      children,
    })] })],
  });
}
const para = (x, o = {}) => new Paragraph({ alignment: o.align, spacing: { after: o.after ?? 0, line: 288, lineRule: LineRuleType.AUTO }, children: Array.isArray(x) ? x : md(x, o) });
const marinho = (labelText, text) => new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
  rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    width: { size: CW, type: WidthType.DXA }, shading: { fill: NAVY, type: ShadingType.CLEAR },
    margins: { top: 170, bottom: 170, left: 230, right: 230 },
    borders: { top: NONE(NAVY), bottom: NONE(NAVY), right: NONE(NAVY), left: { style: BorderStyle.SINGLE, size: 28, color: GOLD } },
    children: [
      new Paragraph({ spacing: { after: 70 }, children: [new TextRun({ text: labelText, font: DISPLAY, size: 17, bold: true, color: GOLD, characterSpacing: 60 })] }),
      new Paragraph({ spacing: { after: 0, line: 300, lineRule: LineRuleType.AUTO }, children: [new TextRun({ text: q(text), font: DISPLAY, size: 25, color: "FFFFFF" })] }),
    ],
  })] })],
});
function table(widths, rows) {
  const cell = (t, w, head, k) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: { fill: head ? NAVY : (k % 2 ? PARCH : "FFFFFF"), type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 130, right: 130 },
    borders: { top: { style: BorderStyle.SINGLE, size: 2, color: SUBT }, bottom: { style: BorderStyle.SINGLE, size: 2, color: SUBT }, left: { style: BorderStyle.SINGLE, size: 2, color: SUBT }, right: { style: BorderStyle.SINGLE, size: 2, color: SUBT } },
    children: [new Paragraph({ spacing: { after: 0, line: 264, lineRule: LineRuleType.AUTO }, children: head ? [new TextRun({ text: t, font: DISPLAY, size: 19, bold: true, color: "FFFFFF" })] : md(t, { size: 20 }) })],
  });
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((row, k) => new TableRow({ cantSplit: true, children: row.map((t, c) => cell(t, widths[c], k === 0, k)) })),
  });
}

// ---------- Leitura do plano ----------
const lines = fs.readFileSync(PLANO, "utf8").replace(/<!--[\s\S]*?-->\r?\n?/g, "").split(/\r?\n/);
const start = lines.findIndex((l) => l.startsWith("## Bloco 0"));
const groups = [];
let cur = [];
for (const l of lines.slice(start)) {
  if (l.trim() === "") { if (cur.length) groups.push(cur), (cur = []); continue; }
  if (/^#{2,3} /.test(l)) { if (cur.length) groups.push(cur); groups.push([l]); cur = []; continue; }
  cur.push(l);
}
if (cur.length) groups.push(cur);

const HEADERS = {
  "Bloco 0": ["PARTE 1 · ABERTURA · JÁ DADA", "Deus não basta?"],
  "Bloco 1": ["PARTE 1 · BLOCO 1 · JÁ DADO", "Uma teologia esquecida"],
  "Retomada — Parte 2": ["PARTE 2 · RETOMADA · ~3 MIN", "O nó de volta"],
  "Bloco 2": ["PARTE 2 · BLOCO 2 · ~11 MIN", "Feitos para amizade"],
  "Bloco 3": ["PARTE 2 · BLOCO 3 · CLÍMAX · ~12 MIN", "O Grande Amigo"],
  "Retomada — Parte 3": ["PARTE 3 · RETOMADA · ~2 MIN", "O nó desatado"],
  "Bloco 4": ["PARTE 3 · BLOCO 4 · ~11 MIN", "Cultivar a amizade"],
  "Envio": ["PARTE 3 · ENVIO · ~6 MIN", "Um nome e uma data"],
};
const META = /^\*\*(Movimento|Ajuste|Achado|Aplicação)|^\*[^(*]/;

const footnotes = {};
const used = new Set();
let nextId = 1;
const notePara = (kind, note) => new Paragraph({ spacing: { after: 60, line: 252, lineRule: LineRuleType.AUTO }, children: [
  new TextRun({ text: `${kind}. `, font: DISPLAY, size: 17, bold: true, color: GOLDDK }),
  ...md(note, { size: 17 }),
] });
// notas cujas âncoras caem no texto dado (marca como usadas)
function notasEm(text) {
  return NOTAS.map((n, idx) => [n, idx]).filter(([[a], idx]) => {
    if (!text.includes(a)) return false;
    if (used.has(idx)) throw new Error("âncora repetida: " + a);
    return used.add(idx);
  }).map(([n]) => n);
}
function anchor(text) {
  for (const [a, kind, note] of notasEm(text)) {
    const at = text.indexOf(a);
    const id = nextId++;
    footnotes[id] = { children: [notePara(kind, note)] };
    text = text.slice(0, at + a.length) + `⟦${id}⟧` + text.slice(at + a.length);
  }
  // o Word numera as notas pela posição no documento, então a ordem dos ids não importa
  return text;
}

const AULA = [];
let skip = false;
for (const g of groups) {
  const h = g[0];
  if (h.startsWith("## ")) {
    const key = Object.keys(HEADERS).find((k) => h.startsWith("## " + k));
    skip = !key;
    if (key) AULA.push(...sectionHeader(...HEADERS[key]));
    continue;
  }
  if (h.startsWith("### ")) {
    skip = /^### (Fontes|Decisões)/.test(h);
    if (!skip) {
      const m = h.slice(4).match(/^(.+?)\s*\((~[^)]+)\)\s*$/);
      AULA.push(m ? subhead(m[1], m[2]) : subhead(h.slice(4)));
    }
    continue;
  }
  if (skip || META.test(g[0])) continue;

  // "> **Título.** texto" = trecho opcional: indicação no corpo, trecho inteiro no rodapé
  if (g.every((l) => l.startsWith(">"))) {
    const text = g.map((l) => l.replace(/^>\s?/, "")).join(" ").trim();
    const m = text.match(/^\*\*(.+?)\.?\*\*\s*(.*)$/);
    const id = nextId++;
    footnotes[id] = { children: [
      notePara("Trecho opcional (se houver tempo)", m[2]),
      ...notasEm(m[2]).map(([, kind, note]) => notePara(kind, note)),
    ] };
    AULA.push(new Paragraph({ spacing: { after: 170 }, shading: { fill: PALEGOLD, type: ShadingType.CLEAR }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: GOLD, space: 8 } }, children: [
      cue(`Opcional, se houver tempo: ${m[1]}`),
      new FootnoteReferenceRun(id),
      r("  — texto na nota de rodapé.", { italics: true, color: GRAY, size: 20 }),
    ] }));
    continue;
  }

  // separa texto corrido e itens de lista (- ou 1.)
  const pieces = [];
  for (const l of g) {
    const m = l.match(/^(- |\d+\. )(.*)$/);
    if (m) pieces.push({ list: m[1].startsWith("-") ? "bul" : "num", text: m[2] });
    else if (pieces.length && (pieces[pieces.length - 1].list ? /^\s+/.test(l) : true)) pieces[pieces.length - 1].text += " " + l.trim();
    else pieces.push({ list: null, text: l.trim() });
  }
  for (const p of pieces) {
    const t = anchor(p.text);
    if (/^\*\(.+\)\*$/.test(t)) AULA.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 170 }, children: [r(q(t.slice(1, -1)), { italics: true, color: GRAY, size: 22 })] }));
    else if (/^\*\*\[[^\]]+\]\*\*$/.test(t)) AULA.push(new Paragraph({ spacing: { after: 120 }, keepNext: true, children: md(t) }));
    else if (p.list) AULA.push(bullet(t, p.list));
    else AULA.push(body(t));
  }
}
const faltando = NOTAS.filter((_, k) => !used.has(k)).map(([a]) => a);
if (faltando.length) throw new Error("âncoras não encontradas:\n" + faltando.join("\n"));

// ================= CONTEÚDO =================
const C = [];

// ---------- CAPA ----------
C.push(
  gap(300),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "IGREJA PRESBITERIANA ESPERANÇA", font: DISPLAY, size: 19, bold: true, color: GOLDDK, characterSpacing: 90 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Escola Bíblica Dominical", font: BODY, size: 18, italics: true, color: INK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(FAROL), transformation: { width: 132, height: 182 }, altText: { title: "Farol", description: "Símbolo da Igreja Presbiteriana Esperança", name: "Farol IPE" } })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 30 }, children: [new TextRun({ text: "Feitos para Amizade", font: DISPLAY, size: 56, bold: true, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: GOLD, space: 10 } }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 40 }, children: [new TextRun({ text: "Uma teologia esquecida", font: DISPLAY, size: 30, italics: true, color: GOLDDK })] }),
  gap(220),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: "TEXTO DA AULA", font: DISPLAY, size: 20, bold: true, color: NAVY, characterSpacing: 80 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: "Seminário para a igreja toda · em três aulas", font: BODY, size: 22, italics: true, color: INK })] }),
  gap(480),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [new TextRun({ text: "“Já não chamo vocês de servos [...],", font: BODY, size: 21, italics: true, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, children: [new TextRun({ text: "mas tenho chamado vocês de amigos.”", font: BODY, size: 21, italics: true, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "JOÃO 15.15", font: DISPLAY, size: 15, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
);

// ---------- MAPA DA AULA ----------
C.push(
  ...sectionHeader("ANTES DE SUBIR AO PÚLPITO", "Mapa da aula"),
  marinho("IDEIA CENTRAL", "Fomos feitos pelo Deus-comunhão para a amizade; o pecado e a nossa cultura a sufocaram; mas Cristo, o Grande Amigo, nos fez seus amigos — e quem tem o melhor Amigo pode, enfim, tornar-se um bom amigo."),
  gap(140),
  subhead("O nó"),
  body("**\"Se temos Cristo, precisamos de amigos? Deus não basta?\"** Entra na abertura como pergunta, volta ao fim de cada bloco e só é desatado no clímax (bloco 3). As duas respostas erradas são gêmeas:"),
  bullet("**Isolamento piedoso:** \"basta, não preciso de ninguém\"."),
  bullet("**Idolatria relacional:** \"não basta, preciso de alguém\" que carregue o peso que só Deus aguenta."),
  subhead("Alvos"),
  bullet("**Informar:** amizade é teologia, não lazer."),
  bullet("**Convencer:** isolamento e idolatria relacional são pecados que Cristo cura."),
  bullet("**Motivar:** sair com um nome e uma data."),
  subhead("Roteiro"),
  table([1500, 2300, 4866], [
    ["Aula", "Bloco", "Movimento"],
    ["Parte 1 (dada)", "Abertura", "A ligação das três da manhã; \"Deus não basta?\"; as duas respostas erradas"],
    ["Parte 1 (dada)", "1. Uma teologia esquecida", "Três vozes; a palavra esvaziada, esticada e sufocada; o preço; até na igreja"],
    ["Parte 2 (~29 min)", "Retomada", "Os dedos; o nó; as duas respostas; a pergunta que ficou de pé"],
    ["Parte 2", "2. Feitos para amizade", "Gn 2.18; o Deus que é comunhão; Frodo no barco; o Getsêmani e Aslam; Gn 3 e o manjar turco"],
    ["Parte 2", "3. O Grande Amigo", "A ponte do sermão de Jo 15; o preço e Edmundo; o Mestre de Cerimônias; Pedro; a Montanha da Perdição; os semideuses; Addison's Walk; fecho e oração"],
    ["Parte 3 (~22 min)", "Retomada", "O nó desatado; os semideuses; a última pergunta"],
    ["Parte 3", "4. Cultivar a amizade", "Definição e círculos; constância, transparência, franqueza; quatro práticas; duas ervas daninhas"],
    ["Parte 3", "Envio", "Os dedos de novo; Ap 22; um nome e uma data; oração"],
  ]),
  gap(160),
  box([
    label("Antes de pregar, conferir", GOLDDK),
    para("— **Nárnia:** as cenas dos caps. 4, 9 e 13 a 15 estão parafraseadas de memória.", { size: 21, after: 50 }),
    para("— **O Senhor dos Anéis:** editora e páginas no exemplar impresso.", { size: 21, after: 50 }),
    para("— **Tolkien sobre o \"puro encorajamento\" de Lewis:** número da carta e redação.", { size: 21, after: 50 }),
    para("— **Addison's Walk:** a data (19–20 set. 1931) e a carta a Arthur Greeves.", { size: 21, after: 50 }),
    para("— **O peso da glória:** edição e página.", { size: 21, after: 50 }),
    para("— **Na hora:** confirmar se haverá convivência depois do culto e quem estará por ali (envio).", { size: 21 }),
  ], PALEGOLD, GOLD, true),
  gap(120),
  para([cue("Slide", 16), r("  marca a troca de slide. As notas de rodapé são de três tipos: ", { size: 19, color: GRAY }), r("Grego/Hebraico", { size: 19, bold: true, color: GRAY }), r(", ", { size: 19, color: GRAY }), r("Aprofundamento", { size: 19, bold: true, color: GRAY }), r(" e ", { size: 19, color: GRAY }), r("Fonte", { size: 19, bold: true, color: GRAY }), r(". Textos bíblicos na NAA, conferidos em 30 out. 2026.", { size: 19, color: GRAY })]),
);

// ---------- A AULA ----------
C.push(...AULA);

// ---------- REFERÊNCIAS ----------
const ref = (x) => new Paragraph({ spacing: { after: 140, line: 276, lineRule: LineRuleType.AUTO }, indent: { left: 360, hanging: 360 }, children: md(x, { size: 21 }) });
C.push(
  ...sectionHeader("FONTES", "Referências"),
  ref("BEEKE, Joel R.; HAYKIN, Michael A. G. *Como cultivar a amizade bíblica*. Tradução de Rafael B. Salazar. Brasília: Éden Publicações, 2021. E-book (sem paginação; citado por seção)."),
  ref("BÍBLIA. *Nova Almeida Atualizada*. Barueri: Sociedade Bíblica do Brasil, 2017."),
  ref("HUNTER, Drew. *Made for friendship*: the relationship that halves our sorrows and doubles our joys. Wheaton: Crossway, 2018. (Citado por capítulo, em paráfrase.)"),
  ref("LEWIS, C. S. *Os quatro amores*. Tradução de Paulo Salles. São Paulo: Martins Fontes, 2005."),
  ref("LEWIS, C. S. O leão, a feiticeira e o guarda-roupa. Tradução de Paulo Mendes Campos. In: LEWIS, C. S. *As crônicas de Nárnia*: volume único. (Edição e páginas a conferir.)"),
  ref("LEWIS, C. S. O peso da glória. In: LEWIS, C. S. *O peso da glória*. (Edição e página a conferir.)"),
  ref("McEVOY, Shawn. Men and Christian friendship: it won't just happen on its own. *Crosswalk.com*, 15 abr. 2008."),
  ref("NÁUFRAGO (*Cast Away*). Direção: Robert Zemeckis. Estados Unidos, 2000."),
  ref("PERKINS, John. *O poder da amizade*. São Paulo: Mundo Cristão, 2022."),
  ref("TOLKIEN, J. R. R. *O Senhor dos Anéis*: volume único. Tradução de Lenita Maria Rimoli Esteves e Almiro Pisetta. Revisão de Ronald Eduard Kyrmse. 2001. (Local, editora e páginas a conferir no exemplar.)"),
  gap(240),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, border: { top: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 10 } }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 30 }, children: [new TextRun({ text: "IGREJA PRESBITERIANA ESPERANÇA", font: DISPLAY, size: 16, bold: true, color: NAVY, characterSpacing: 70 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "Feitos para Amizade — Texto da aula", font: BODY, size: 18, color: INK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Soli Deo Gloria", font: DISPLAY, size: 18, italics: true, color: GOLDDK })] }),
);

// ================= DOCUMENTO =================
const doc = new Document({
  creator: "Igreja Presbiteriana Esperança",
  title: "Feitos para Amizade — Texto da aula",
  styles: { default: { document: { run: { font: BODY, size: 24, color: INK } } } },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "—", alignment: AlignmentType.LEFT, style: { run: { color: GOLD }, paragraph: { indent: { left: 460, hanging: 280 } } } }] },
    { reference: "num", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { run: { color: GOLDDK, bold: true }, paragraph: { indent: { left: 460, hanging: 340 } } } }] },
  ] },
  footnotes,
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1620, right: 1620, header: 720, footer: 600 } }, titlePage: true },
    headers: {
      first: new Header({ children: [new Paragraph({ children: [] })] }),
      default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 0 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: SUBT, space: 4 } }, children: [new TextRun({ text: "FEITOS PARA AMIZADE · TEXTO DA AULA", font: DISPLAY, size: 14, color: GOLDDK, characterSpacing: 30 })] })] }),
    },
    footers: {
      first: new Footer({ children: [new Paragraph({ children: [] })] }),
      default: new Footer({ children: [new Paragraph({
        spacing: { before: 0 }, border: { top: { style: BorderStyle.SINGLE, size: 4, color: SUBT, space: 4 } },
        tabStops: [{ type: TabStopType.CENTER, position: CW / 2 }, { type: TabStopType.RIGHT, position: CW }],
        children: [
          new TextRun({ text: "Igreja Presbiteriana Esperança", font: BODY, size: 16, color: INK }),
          new TextRun({ text: "\tSoli Deo Gloria\t", font: DISPLAY, size: 15, italics: true, color: GOLDDK }),
          new TextRun({ children: [PageNumber.CURRENT], font: BODY, size: 16, color: INK }),
        ],
      })] }),
    },
    children: C,
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("ok", OUT, buf.length, "notas:", nextId - 1); });
