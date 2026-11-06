// Guia para casa "Feitos para Amizade" — layout IPE (base: aula-indutiva-ipe/build_template.js)
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, Header, Footer,
  AlignmentType, LevelFormat, BorderStyle, WidthType, ShadingType, PageNumber, TabStopType, LineRuleType,
} = require("docx");

// ---------- Paleta e fontes IPE ----------
const NAVY = "252544", GOLD = "C8955B", GOLDDK = "9C6F3D", PARCH = "F4F1EA", PALEGOLD = "FBF4E9", SUBT = "E6DFD2", INK = "2B2B33";
const DISPLAY = "Constantia", BODY = "Cambria";
const CW = 8666;
const FAROL = "C:/Users/Allan/Documents/Claude_Code/assets/farol.png";
const OUT = process.env.OUT || "./Feitos-para-Amizade_guia-para-casa.docx";

// ---------- Helpers ----------
const NONE = (c = "FFFFFF") => ({ style: BorderStyle.NONE, size: 0, color: c });
const gap = (size = 120) => new Paragraph({ spacing: { after: size }, children: [] });
const r = (text, o = {}) => new TextRun({ text, font: o.font ?? BODY, size: o.size ?? 22, color: o.color ?? INK, bold: !!o.bold, italics: !!o.italics });
const runs = (x, o) => (Array.isArray(x) ? x : [r(x, o)]);
const body = (x, o = {}) => new Paragraph({ spacing: { after: o.after ?? 120, line: 288, lineRule: LineRuleType.AUTO }, keepNext: !!o.keepNext, children: runs(x, o) });
const label = (text, color, o = {}) => new Paragraph({ spacing: { before: o.before ?? 0, after: 60 }, keepNext: o.keepNext ?? true, children: [new TextRun({ text: text.toUpperCase(), font: DISPLAY, size: 17, bold: true, color, characterSpacing: 40 })] });
const subhead = (text) => new Paragraph({ spacing: { before: 220, after: 110 }, keepNext: true, children: [new TextRun({ text, font: DISPLAY, size: 26, bold: true, color: NAVY })] });
const ornament = () => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 140, after: 140 }, children: [new TextRun({ text: "✦", font: BODY, size: 22, color: GOLD })] });
const bullet = (x, ref = "bul") => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 90, line: 288, lineRule: LineRuleType.AUTO }, children: runs(x) });
const b = (t) => r(t, { bold: true, color: NAVY });
const i = (t) => r(t, { italics: true });

function sectionHeader(kicker, title, pageBreak = true) {
  return [
    new Paragraph({ pageBreakBefore: pageBreak, spacing: { after: 0 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 14, color: GOLD, space: 6 } }, children: [new TextRun({ text: kicker, font: DISPLAY, size: 18, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { before: 120, after: 160 }, keepNext: true, children: [new TextRun({ text: title, font: DISPLAY, size: 34, bold: true, color: NAVY })] }),
  ];
}

function box(children, fill, barColor, barSize, frame, margins) {
  const f = frame ? { style: BorderStyle.SINGLE, size: 4, color: SUBT } : NONE(fill);
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      width: { size: CW, type: WidthType.DXA }, shading: { fill, type: ShadingType.CLEAR },
      margins: margins || { top: 140, bottom: 140, left: 230, right: 230 },
      borders: { top: f, bottom: f, right: f, left: { style: BorderStyle.SINGLE, size: barSize, color: barColor } },
      children,
    })] })],
  });
}
const para = (x, o = {}) => new Paragraph({ alignment: o.align, spacing: { after: o.after ?? 0, line: o.line ?? 288, lineRule: LineRuleType.AUTO }, children: runs(x, o) });

// Caixa do texto bíblico / "O Amigo primeiro" (barra dourada fina, itálico marinho)
// Rótulos dentro de caixas sem keepNext: senão o Word encadeia caixa → caixa → dia seguinte e entra em laço de paginação
const IN = { keepNext: false };
const amigo = (x) => box([label("O Amigo primeiro", GOLDDK, IN), para(x, { italics: true, color: NAVY, size: 21 })], "FFFFFF", GOLD, 12, false, { top: 30, bottom: 30, left: 230, right: 120 });
// "Fazer hoje" (dourado claro)
const fazer = (x) => box([label("Fazer hoje", NAVY, IN), para(x, { color: NAVY, size: 21 })], PALEGOLD, GOLD, 26, true, { top: 100, bottom: 100, left: 230, right: 230 });
// "Conversar" (barra dourada, Constantia)
const conversar = (qs) => box([label("Conversar", GOLDDK, IN), ...qs.map((q, k) => para(q, { font: DISPLAY, size: 22, color: NAVY, after: k === qs.length - 1 ? 0 : 80 }))], "FFFFFF", GOLD, 26, false, { top: 40, bottom: 40, left: 230, right: 120 });
// Nota (pergaminho, barra marinho)
const nota = (labelText, paras) => box([label(labelText, GOLDDK, IN), ...paras.map((p, k) => para(p, { color: NAVY, size: 22, after: k === paras.length - 1 ? 0 : 110 }))], PARCH, NAVY, 28, true);
// Destaque marinho
const marinho = (labelText, paras) => new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
  rows: [new TableRow({ cantSplit: true, children: [new TableCell({
    width: { size: CW, type: WidthType.DXA }, shading: { fill: NAVY, type: ShadingType.CLEAR },
    margins: { top: 170, bottom: 170, left: 230, right: 230 },
    borders: { top: NONE(NAVY), bottom: NONE(NAVY), right: NONE(NAVY), left: { style: BorderStyle.SINGLE, size: 28, color: GOLD } },
    children: [
      new Paragraph({ spacing: { after: 70 }, children: [new TextRun({ text: labelText, font: DISPLAY, size: 17, bold: true, color: GOLD, characterSpacing: 60 })] }),
      ...paras.map((p, k) => new Paragraph({ spacing: { after: k === paras.length - 1 ? 0 : 100, line: 300, lineRule: LineRuleType.AUTO }, children: runs(p, { font: DISPLAY, size: 24, color: "FFFFFF" }) })),
    ],
  })] })],
});

// Tabela simples com cabeçalho marinho
function table(widths, rows, opts = {}) {
  const cell = (t, w, head, k) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: { fill: head ? NAVY : (opts.zebra && k % 2 ? PARCH : "FFFFFF"), type: ShadingType.CLEAR },
    margins: { top: 90, bottom: 90, left: 140, right: 140 },
    borders: { top: { style: BorderStyle.SINGLE, size: 2, color: SUBT }, bottom: { style: BorderStyle.SINGLE, size: 2, color: SUBT }, left: { style: BorderStyle.SINGLE, size: 2, color: SUBT }, right: { style: BorderStyle.SINGLE, size: 2, color: SUBT } },
    children: [new Paragraph({ spacing: { after: 0, line: 264, lineRule: LineRuleType.AUTO }, children: head ? [new TextRun({ text: t, font: DISPLAY, size: 19, bold: true, color: "FFFFFF" })] : runs(t, { size: 21 }) })],
  });
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((row, k) => new TableRow({ cantSplit: true, height: opts.minH && k > 0 ? { value: opts.minH, rule: "atLeast" } : undefined, children: row.map((t, c) => cell(t, widths[c], k === 0, k)) })),
  });
}

// Cabeçalho de dia
function dia(n, titulo, ler) {
  return [
    new Paragraph({ spacing: { before: 200, after: 0 }, keepNext: true, keepLines: true, border: { top: { style: BorderStyle.SINGLE, size: 6, color: GOLD, space: 8 } }, children: [new TextRun({ text: `DIA ${n}`, font: DISPLAY, size: 18, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { before: 20, after: 40 }, keepNext: true, children: [new TextRun({ text: titulo, font: DISPLAY, size: 30, bold: true, color: NAVY })] }),
    new Paragraph({ spacing: { after: 100 }, keepNext: true, children: [r("Ler: ", { bold: true, color: GOLDDK, size: 21 }), r(ler, { size: 21, color: NAVY })] }),
  ];
}
const pensar = (x) => [label("Pensar", GOLDDK, { before: 100 }), body(x, { size: 21, after: 100 })];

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
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: "GUIA PARA CASA", font: DISPLAY, size: 20, bold: true, color: NAVY, characterSpacing: 80 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: "Dez fios para trançar a amizade, em duas semanas", font: BODY, size: 22, italics: true, color: INK })] }),
  gap(520),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [new TextRun({ text: "“O cordão de três dobras", font: BODY, size: 21, italics: true, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, children: [new TextRun({ text: "não se rompe com facilidade.”", font: BODY, size: 21, italics: true, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "ECLESIASTES 4.12", font: DISPLAY, size: 15, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
);

// ---------- COMO USAR ----------
C.push(
  ...sectionHeader("ORIENTAÇÃO", "Como usar este guia"),
  body("Na aula, vimos o cordão de três dobras que a nossa cultura trançou contra a amizade: correria, tecnologia e mobilidade. Este guia traz o outro cordão. Joel Beeke e Michael Haykin descrevem dez maneiras de cultivar a amizade cristã e as comparam aos fios de uma corda: quanto mais fios dois amigos compartilham, mais forte o vínculo."),
  bullet([b("Duas semanas, um fio por dia útil. "), r("Cada dia tem quatro partes: "), b("Ler"), r(" (uma passagem curta), "), b("Pensar"), r(" (uma reflexão breve), "), b("Fazer hoje"), r(" (um passo concreto) e "), b("Conversar"), r(" (uma ou duas perguntas).")]),
  bullet([b("De preferência, com a pessoa do seu “um nome”, "), r("aquela que você escolheu no fim da aula. Leiam separados e conversem juntos, ao vivo ou por telefone.")]),
  bullet([b("Casais e famílias "), r("podem fazer juntos, mas o “Fazer hoje” pede, de propósito, alguém de fora de casa.")]),
  bullet([b("Se você ainda não tem ninguém para isso, "), r("faça sozinho e use o “Fazer hoje” para dar o primeiro passo. E procure um dos pastores ou presbíteros: a igreja existe para que ninguém suba a montanha sozinho.")]),
  bullet([b("Antes do primeiro dia, "), r("leia João 15.9-17.")]),
  gap(100),
  nota("Uma advertência", ["Nada disto é lista de tarefas para merecer amigos. Por isso cada fio começa com o Amigo primeiro: o que Jesus já fez por nós. Quem tem o melhor Amigo pode, enfim, tornar-se um bom amigo."]),
);

// ---------- A AULA EM UMA PÁGINA ----------
C.push(
  ...sectionHeader("RECAPITULAÇÃO", "A aula em uma página"),
  marinho("A PERGUNTA", ["“Se eu tenho Jesus, preciso de amigos? Deus não basta?”"]),
  subhead("As duas respostas erradas"),
  body("São gêmeas da mesma desconfiança de Gênesis 3: a mentira de que Deus não é bom.", { size: 22 }),
  bullet([b("Isolamento piedoso: "), r("“Basta. Não preciso de ninguém.” Parece piedade, mas muitas vezes é autoproteção com versículo.")]),
  bullet([b("Idolatria relacional: "), r("“Não basta. Preciso de alguém.” E pomos sobre um amigo, um cônjuge ou um grupo um peso que só Deus aguenta.")]),
  subhead("O que a Bíblia diz"),
  bullet([b("Feitos. "), r("O primeiro “não é bom” da Bíblia é a solidão, antes da queda: “Não é bom que o homem esteja só” (Gn 2.18).")]),
  bullet([b("À imagem do Deus que é comunhão. "), r("O Pai amou o Filho “antes da fundação do mundo” (Jo 17.24). Por isso o seu desejo de ter amigos não é fraqueza: é dignidade.")]),
  bullet([b("Até Jesus quis amigos. "), r("No Getsêmani: “fiquem aqui e vigiem comigo” (Mt 26.38).")]),
  bullet([b("O Grande Amigo. "), r("Na noite em que seria negado, Jesus chamou os discípulos de amigos (Jo 15.13-15) e morreu no lugar deles para isso. “Deus estava em Cristo reconciliando consigo o mundo” (2Co 5.19). A substituição é o caminho; a amizade é o destino.")]),
  subhead("A resposta"),
  body("Sim, Deus basta — e é por isso que você pode, enfim, ter amigos. Um amigo pode carregar você, como Sam carregou Frodo montanha acima, mas não pode carregar o seu pecado. Só Cristo carregou esse peso (1Pe 2.24). Agora o seu amigo pode ser só o seu amigo.", { size: 22 }),
  gap(60),
  box([
    label("Para guardar", GOLDDK, IN),
    para([b("Agradeça "), r("a Deus pela amizade. ", { size: 22 }), b("Valorize "), r("Deus acima dela. ", { size: 22 }), b("Desfrute "), r("Deus por meio dela.", { size: 22 }), r("  — Drew Hunter", { size: 20, italics: true, color: GOLDDK })], { after: 100 }),
    para([r("“Quando Deus vem (e somente nesse caso), os semideuses podem ficar.”", { italics: true, color: NAVY, size: 22 }), r("  — C. S. Lewis", { size: 20, italics: true, color: GOLDDK })]),
  ], PALEGOLD, GOLD, 26, true),
);

// ---------- SEUS CÍRCULOS ----------
C.push(
  ...sectionHeader("DIAGNÓSTICO", "Seus círculos"),
  body("Jesus tinha círculos: as multidões que o ouviam, os discípulos que o seguiam, os doze que ele designou “para estarem com ele” (Mc 3.14) e, entre eles, três que levava aos lugares mais íntimos. Beeke e Haykin descrevem quatro círculos de amizade. Escreva alguns nomes em cada um.", { size: 22 }),
  table([1700, 3466, 3500], [
    ["Círculo", "Quem é", "Nomes"],
    [[b("Conhecidos")], "com quem você compartilha pouco", ""],
    [[b("Aliados")], "em quem você confia algumas coisas enquanto trabalham juntos", ""],
    [[b("Companheiros")], "com quem você divide partes importantes da vida", ""],
    [[b("Confidentes")], "poucos, “como uma só alma”, com quem você partilha os medos mais profundos", ""],
  ], { minH: 620 }),
  gap(120),
  body("Beeke e Haykin dizem que devemos nos considerar muito abençoados se tivermos de três a cinco confidentes ao longo da vida. E advertem: quem tenta pular de estranho para confidente de uma vez constrói relações instáveis e às vezes perigosas.", { size: 22 }),
  subhead("Qual é a sua tendência?"),
  table([4333, 4333], [
    ["Sinais de isolamento piedoso", "Sinais de idolatria relacional"],
    ["“Não quero pesar para ninguém”", "Espero que uma pessoa entenda tudo o que sinto"],
    ["Resolvo tudo sozinho e só conto depois", "Fico enciumado quando meu amigo tem outros amigos"],
    ["“Vamos marcar!” — e nunca marco", "Sinto-me traído com facilidade"],
    ["Na igreja, conheço todo mundo e não conto nada a ninguém", "Meu cônjuge é meu único amigo"],
  ], { zebra: true }),
  gap(120),
  nota("Para pensar", ["Qual círculo está vazio na sua vida? Em quem você está pondo um peso que só Deus aguenta? De quem você está fugindo?"]),
  subhead("Cada fase da vida tem o seu desafio"),
  bullet([b("Extrovertidos "), r("têm muitos companheiros e poucos íntimos: precisam ir fundo.")]),
  bullet([b("Introvertidos "), r("preferem profundidade, mas se recolhem demais: o tempo a sós existe para voltar aos outros.")]),
  bullet([b("Casados "), r("fazem bem em “liberar” um ao outro para ter amigos: o casamento sai fortalecido.")]),
  bullet([b("Solteiros "), r("têm mais tempo e menos acesso às famílias da igreja: os dois lados precisam abrir a porta.")]),
  bullet([b("Quem prefere fazer coisas junto "), r("(é o caso de muitos homens): depois da atividade, demore-se e pergunte o que encorajou ou desanimou o amigo.")]),
  bullet([b("Quem prefere conversar "), r("(é o caso de muitas mulheres): planeje também atividades juntos, que criam memória.")]),
  bullet([b("Na meia-idade e na aposentadoria, "), r("cuidado para não chegar à linha de chegada sem ninguém correndo ao lado.")]),
  body([r("Segundo Drew Hunter, ", { size: 19, italics: true, color: GOLDDK }), r("Made for friendship", { size: 19, italics: true, color: GOLDDK }), r(", cap. 2.", { size: 19, italics: true, color: GOLDDK })], { after: 0 }),
);

// ---------- OS DEZ FIOS ----------
C.push(...sectionHeader("DUAS SEMANAS", "Os dez fios"));
const FIOS = [
  [1, "Conversem juntos", "Malaquias 3.16-18",
    "“Tenho chamado vocês de amigos, porque tudo o que ouvi de meu Pai eu lhes dei a conhecer” (Jo 15.15). Jesus falou primeiro.",
    "Toda amizade começa com alguém que dá o primeiro passo e puxa conversa. Não espere ser procurado. E deixe a conversa ir além do tempo, do trânsito e do futebol: “os que temiam o Senhor falavam uns aos outros. O Senhor escutou com atenção o que diziam” (Ml 3.16). Deus presta atenção quando amigos falam dele. Desligue a tela de vez em quando: a mensagem mantém a amizade, mas o encontro aprofunda. João preferiu não escrever, “pois espero ir visitá-los, e conversaremos pessoalmente, para que a nossa alegria seja completa” (2Jo 12).",
    "Mande uma mensagem para a pessoa do seu “um nome” — não para conversar por mensagem, mas para marcar um café ou um almoço nesta semana.",
    ["O que Deus tem feito na sua vida que você ainda não contou a ninguém?"]],
  [2, "Escutem juntos", "Lucas 24.13-35",
    "Ressuscitado, Jesus se aproximou de dois discípulos tristes e começou com uma pergunta: “O que é que vocês estão discutindo pelo caminho?” (Lc 24.17). Ele já sabia. Quis ouvir.",
    "“Cada um esteja pronto para ouvir, mas seja tardio para falar” (Tg 1.19). Muitas conversas são dois monólogos: enquanto o outro fala, a gente prepara a resposta. Escutar é prestar atenção com os olhos, os ouvidos e a mente, aguentar alguns segundos de silêncio e fazer a segunda pergunta. Drew Hunter compara cada pessoa a um lago: as águas rasas estão abertas a todos, mas as profundezas só se abrem a quem recebeu “licença para pescar”.",
    "Numa conversa, faça três perguntas antes de falar de você.",
    ["Quando foi a última vez que você se sentiu realmente ouvido? O que a pessoa fez?"]],
  [3, "Sirvam juntos", "Filipenses 2.19-30",
    "“Se eu, sendo Senhor e Mestre, lavei os pés de vocês, também vocês devem lavar os pés uns dos outros” (Jo 13.14).",
    "Paulo descreve o amigo Timóteo assim: “serviu ao evangelho, junto comigo, como um filho trabalha ao lado do pai” (Fp 2.22). C. S. Lewis dizia que os namorados ficam frente a frente, e os amigos, lado a lado, olhando juntos para a mesma coisa. Servindo juntos, a gente conhece as forças e as fraquezas do outro. Por isso, uma das melhores coisas que um crente solitário pode fazer é servir num ministério da igreja.",
    "Convide alguém para servir com você em algo concreto: uma visita, um mutirão, um ministério da igreja.",
    ["Com quem você já serviu e acabou ficando amigo?"]],
  [4, "Aproveitem a vida juntos", "João 21.1-14",
    "Jesus ressuscitado esperou os discípulos cansados na praia, com brasas, peixe e pão, e disse: “Venham comer” (Jo 21.9,12).",
    "Amizade não é só apoio na crise. É alegria dividida. Há “tempo de chorar e tempo de rir” (Ec 3.4). Beeke e Haykin avisam: não superespiritualize a amizade cristã — dois dos seus instrumentos mais importantes são o garfo e a colher. Fazemos cerca de vinte e uma refeições por semana. Compartilhe algumas.",
    "Escolha uma refeição desta semana para dividir com alguém de fora da sua casa.",
    ["Qual é a lembrança mais divertida que você tem com um amigo?"]],
  [5, "Pensem juntos", "Colossenses 3.12-17",
    "No caminho de Emaús, Jesus “explicou-lhes o que constava a respeito dele em todas as Escrituras” (Lc 24.27). Depois, os dois disseram: “Não é verdade que o coração nos ardia no peito...?” (Lc 24.32).",
    "“Que a palavra de Cristo habite ricamente em vocês. Instruam e aconselhem-se mutuamente em toda a sabedoria” (Cl 3.16). Amigos cristãos conversam sobre Deus, discordam com respeito e aprendem um com o outro. Conversa rasa produz mente rasa. Tenha a humildade de admitir que você pode estar errado e a coragem de dizer o que crê.",
    "Envie ao seu amigo um versículo ou um trecho que mexeu com você nesta semana e pergunte o que ele acha.",
    ["Que verdade da Bíblia você gostaria de entender melhor junto com alguém?"]],
  [6, "Estejam juntos", "Rute 1.1-18",
    "“Eis que estou com vocês todos os dias até o fim dos tempos” (Mt 28.20).",
    "Rute diz a Noemi: “aonde quer que você for, irei eu” (Rt 1.16). Nada substitui a presença. No sofrimento, as pessoas precisam menos de explicações e mais de companhia. Os amigos de Jó começaram bem: “Sentaram-se com ele no chão durante sete dias e sete noites. E ninguém lhe disse uma só palavra, pois viam que a dor era muito grande” (Jó 2.13). Erraram depois, quando começaram a explicar a dor. No luto, chore com quem chora, ore e pergunte se alguém disse algo que machucou. As amizades nascem do tempo juntos — e morrem por falta dele.",
    "Lembre-se de alguém que está passando por uma perda ou uma doença. Vá vê-lo ou ligue — não para explicar, mas para estar.",
    ["Alguém já esteve com você numa hora difícil sem precisar dizer nada? Como foi?"]],
  [7, "Confiem juntos", "1 Samuel 18.1-4; 20.12-17",
    "“Tendo amado os seus que estavam no mundo, amou-os até o fim” (Jo 13.1).",
    "“Jônatas e Davi fizeram uma aliança” (1Sm 18.3). A amizade de aliança fica quando só há fardo; a amizade de consumidor some quando acaba o benefício. A confiança cresce aos poucos: não despeje a vida inteira num amigo novo. E aprenda a distinguir decepção de traição. Decepção é o amigo que tropeçou: machuca, mas pede graça. Traição revela um coração falso: pede misericórdia e reconciliação, mas a confiança leva tempo para voltar. Não alimente boatos: “Quem encobre a transgressão fortalece a amizade, mas o que insiste no assunto separa os maiores amigos” (Pv 17.9).",
    "Peça perdão a um amigo por uma inconstância sua — um sumiço, uma promessa não cumprida — e retome de onde parou.",
    ["Você já tratou uma decepção como se fosse traição? O que mudaria se visse aquilo como um tropeço?"],
    ["“Amar como à própria alma” (1Sm 18.1,3; 20.17) é linguagem de aliança e lealdade. A própria Lei usa a mesma imagem para o amigo íntimo — no hebraico, “o teu amigo, que é como a tua alma” (Dt 13.6, que a NAA traduz “amigo íntimo”). Jônatas, herdeiro do trono, põe a vida e a coroa a serviço do amigo que Deus escolheu, numa aliança feita “no Senhor” (1Sm 20.8). É o retrato bíblico da amizade mais profunda entre dois homens."]],
  [8, "Orem juntos", "Tiago 5.13-16",
    "Antes da negação, Jesus disse a Pedro: “Eu, porém, orei por você, para que a sua fé não desfaleça” (Lc 22.32). E hoje ele vive “sempre para interceder” por nós (Hb 7.25).",
    "“Confessem os seus pecados uns aos outros e orem uns pelos outros, para que vocês sejam curados” (Tg 5.16). Em vez de dizer “vou orar por você”, pergunte: “Vamos orar agora?” Não precisa ser uma oração longa nem bonita. Às vezes basta: “Pai, fica perto do meu amigo, porque ele está sofrendo.”",
    "Ore em voz alta com alguém hoje, pessoalmente ou por telefone — não por mensagem.",
    ["Pelo que você gostaria que um amigo orasse por você?"]],
  [9, "Arrependam-se juntos", "João 21.15-19",
    "Jesus restaurou Pedro com três perguntas, uma para cada negação, e terminou com: “Siga-me” (Jo 21.19). Não para humilhar, mas para curar.",
    "“Melhor é a repreensão franca do que o amor encoberto. Leais são as feridas feitas pelo que ama” (Pv 27.5-6). Fale quando for preciso, mas faça da afirmação a regra: Paulo abre e fecha as cartas agradecendo a Deus pelos amigos e põe a correção no meio. Vigie a língua: “Não saia da boca de vocês nenhuma palavra suja, mas unicamente a que for boa para edificação” (Ef 4.29) — e isso vale para o sarcasmo “de brincadeira”. Um corte de papel não mata ninguém; mil cortes de papel, sim. E seja rápido para pedir perdão.",
    "Diga a um amigo, por escrito ou pessoalmente, uma qualidade específica que Deus formou nele.",
    ["Para você, é mais difícil corrigir ou ser corrigido? Por quê?"]],
  [10, "Esperem juntos", "1 Tessalonicenses 4.13-18; Apocalipse 22.1-5",
    "“Voltarei e os receberei para mim mesmo, para que, onde eu estou, vocês estejam também” (Jo 14.3).",
    "Em O Peregrino, de John Bunyan, Cristão perde o amigo Fiel, martirizado na Feira das Vaidades. E Deus lhe dá outro companheiro, que o acompanha até o fim da jornada: Esperança. “Consolem uns aos outros com estas palavras” (1Ts 4.18). “Cuidemos também de nos animar uns aos outros no amor e na prática de boas obras... ainda mais agora que vocês veem que o Dia se aproxima” (Hb 10.24-25). As amizades cristãs não terminam no cemitério. A história termina onde “já não haverá noite” (Ap 22.5).",
    "Volte à pessoa do seu “um nome” e combine o próximo encontro — com data.",
    ["Você é um “Esperança” na vida de alguém? Quem é Esperança na sua?"]],
];
FIOS.forEach(([n, titulo, ler, am, pens, faz, conv, notaDJ]) => {
  const d = dia(n, titulo, ler);
  if (n === 1) d[0] = new Paragraph({ spacing: { before: 0, after: 0 }, keepNext: true, children: [new TextRun({ text: "DIA 1", font: DISPLAY, size: 18, bold: true, color: GOLDDK, characterSpacing: 60 })] });
  C.push(...d, amigo(am), ...pensar(pens));
  if (notaDJ) C.push(nota("Uma nota sobre Davi e Jônatas", notaDJ), gap(120));
  C.push(fazer(faz), gap(60), conversar(conv));
});

// ---------- PARA CONTINUAR ----------
C.push(
  ...sectionHeader("DEPOIS DAS DUAS SEMANAS", "Para continuar"),
  body([b("Ritmos. "), r("A amizade dura quando ganha lugar na agenda (Drew Hunter).")]),
  bullet([b("Toda semana: "), r("um café, uma ligação ou uma mensagem de encorajamento.")]),
  bullet([b("A cada quinze dias ou todo mês: "), r("uma refeição juntos.")]),
  bullet([b("Uma vez por ano: "), r("um passeio, uma viagem curta, um retiro.")]),
  bullet([b("Convide para o que você já faz: "), r("a feira, o jogo, a caminhada.")]),
  bullet([b("Afirme na hora: "), r("quando pensar algo bom de alguém, diga.")]),
  gap(80),
  conversar(["Como está a sua alma?", "O que tem tirado o seu sono?", "Em que você precisa de oração?", "O que Deus tem ensinado a você?"]),
  subhead("Para ler"),
  bullet([r("C. S. Lewis, "), i("Os quatro amores"), r(" (Martins Fontes), capítulo “Amizade”.")]),
  bullet([r("Joel Beeke e Michael Haykin, "), i("Como cultivar a amizade bíblica"), r(" (Éden) — um livreto curto, de onde vêm os dez fios.")]),
  bullet([r("John Perkins, "), i("O poder da amizade"), r(" (Mundo Cristão).")]),
  bullet([r("Aelred de Rievaulx, "), i("Amizade espiritual"), r(" (Cultor de Livros): a amizade deve “começar em Cristo, continuar em Cristo e ser aperfeiçoada em Cristo”.")]),
  bullet([r("John Bunyan, "), i("O Peregrino"), r(": Cristão, Fiel e Esperança.")]),
  subhead("Para assistir (ou ler) em família e conversar"),
  bullet([b("O Senhor dos Anéis: A Sociedade do Anel. "), r("Frodo tenta partir sozinho para não pôr os amigos em risco, e Sam se joga no rio atrás dele. "), i("Por que Frodo queria ir sozinho? Por que Sam não deixou? Quando você parece Frodo no barco?")]),
  bullet([b("O leão, a feiticeira e o guarda-roupa. "), r("O manjar turco da Feiticeira e a Mesa de Pedra. "), i("O que o manjar turco fez com Edmundo e os irmãos? O que Aslam fez para trazê-lo de volta?")]),
  bullet([b("Harry Potter e a Pedra Filosofal. "), r("Harry, Rony e Hermione só viram amigos depois de enfrentar juntos o trasgo. "), i("Que “trasgo” você já enfrentou ao lado de alguém?")]),
  subhead("Para ir mais fundo"),
  bullet([b("Cântico dos Cânticos 5.16. "), r("A esposa diz do marido, no hebraico, “este é o meu amigo” ("), i("rēʿî"), r("). A NAA traduz “assim é o meu esposo”; a ARA, “tal o meu amigo”. O casamento é, idealmente, a amizade mais profunda.")]),
  bullet([b("Provérbios 27.17, "), r("“O ferro se afia com ferro, e uma pessoa, pela presença do seu próximo”. Como ferro que afia ferro, um amigo torna o outro mais útil, e isso envolve atrito: pensar juntos, discordar com afeto, corrigir. Mas a mesma fricção que afia pode virar provocação. Releia o texto com o sermão “A arte da amizade leal” em mente: quem tem afiado você, e a quem você tem afiado?")]),
  bullet([b("Por que a Trindade importa para a amizade. "), r("Um deus solitário não poderia ser amor desde sempre, porque não teria a quem amar. O Deus da Bíblia é Pai, Filho e Espírito Santo: antes de criar qualquer coisa, já havia amor (Jo 17.24; 1Jo 4.8). Fomos feitos à imagem desse Deus.")]),
);

// ---------- ORAÇÃO E COLOFÃO ----------
C.push(
  gap(160),
  new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
    rows: [new TableRow({ cantSplit: true, children: [new TableCell({
      width: { size: CW, type: WidthType.DXA }, shading: { fill: PALEGOLD, type: ShadingType.CLEAR },
      margins: { top: 180, bottom: 180, left: 260, right: 260 },
      borders: { top: { style: BorderStyle.SINGLE, size: 4, color: SUBT }, bottom: { style: BorderStyle.SINGLE, size: 4, color: SUBT }, left: { style: BorderStyle.SINGLE, size: 4, color: SUBT }, right: { style: BorderStyle.SINGLE, size: 4, color: SUBT } },
      children: [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: "ORAÇÃO", font: DISPLAY, size: 16, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
        new Paragraph({ spacing: { after: 0, line: 312, lineRule: LineRuleType.AUTO }, children: [new TextRun({ text: "Pai, obrigado porque o teu Filho nos chamou de amigos quando ainda o negávamos, e foi desamparado para que nós nunca mais fôssemos. Livra-nos de fugir dos irmãos e de exigir deles o que só tu podes dar. Ensina-nos a conversar, escutar, servir, rir, pensar, estar, confiar, orar, arrepender-nos e esperar juntos, até o dia em que veremos a tua face, onde já não haverá noite. Em nome de Jesus, amém.", font: BODY, size: 22, italics: true, color: NAVY })] }),
      ],
    })] })],
  }),
  gap(240),
  new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "FONTES", font: DISPLAY, size: 16, bold: true, color: GOLDDK, characterSpacing: 60 })] }),
  new Paragraph({ spacing: { after: 50, line: 260, lineRule: LineRuleType.AUTO }, children: [r("BEEKE, Joel R.; HAYKIN, Michael A. G. ", { size: 18 }), r("Como cultivar a amizade bíblica", { size: 18, italics: true }), r(". Brasília: Éden, 2021 (os dez fios, os círculos, decepção e traição, Fiel e Esperança).", { size: 18 })] }),
  new Paragraph({ spacing: { after: 50, line: 260, lineRule: LineRuleType.AUTO }, children: [r("HUNTER, Drew. ", { size: 18 }), r("Made for friendship", { size: 18, italics: true }), r(". Wheaton: Crossway, 2018 (a fórmula, o lago, as fases da vida, os ritmos).", { size: 18 })] }),
  new Paragraph({ spacing: { after: 50, line: 260, lineRule: LineRuleType.AUTO }, children: [r("LEWIS, C. S. ", { size: 18 }), r("Os quatro amores", { size: 18, italics: true }), r(". São Paulo: Martins Fontes, 2005, p. 86 e 165.", { size: 18 })] }),
  new Paragraph({ spacing: { after: 0, line: 260, lineRule: LineRuleType.AUTO }, children: [r("Texto bíblico: Nova Almeida Atualizada © 2017 Sociedade Bíblica do Brasil. Todos os direitos reservados.", { size: 18 })] }),
  gap(240),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, border: { top: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 10 } }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 30 }, children: [new TextRun({ text: "IGREJA PRESBITERIANA ESPERANÇA", font: DISPLAY, size: 16, bold: true, color: NAVY, characterSpacing: 70 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: "Feitos para Amizade — Guia para casa", font: BODY, size: 18, color: INK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Soli Deo Gloria", font: DISPLAY, size: 18, italics: true, color: GOLDDK })] }),
);

// ================= DOCUMENTO =================
const doc = new Document({
  creator: "Igreja Presbiteriana Esperança",
  title: "Feitos para Amizade — Guia para casa",
  styles: { default: { document: { run: { font: BODY, size: 23, color: INK } } } },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "—", alignment: AlignmentType.LEFT, style: { run: { color: GOLD }, paragraph: { indent: { left: 460, hanging: 280 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1620, right: 1620, header: 720, footer: 600 } }, titlePage: true },
    headers: {
      first: new Header({ children: [new Paragraph({ children: [] })] }),
      default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 0 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: SUBT, space: 4 } }, children: [new TextRun({ text: "FEITOS PARA AMIZADE · GUIA PARA CASA", font: DISPLAY, size: 14, color: GOLDDK, characterSpacing: 30 })] })] }),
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

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("ok", OUT, buf.length); });
