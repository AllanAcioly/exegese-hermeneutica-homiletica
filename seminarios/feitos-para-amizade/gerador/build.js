// Gera "Feitos para Amizade" (EBD, IP Esperança) a partir de slides-roteiro.md
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const gi = require("react-icons/gi");
const pi = require("react-icons/pi");
const md = require("react-icons/md");

const SKILL = process.env.PPTX_SKILL;
const { applyTheme } = require(path.join(SKILL, "scripts", "apply_theme.js"));
const { addAnimations } = require("./animate.js");

// PARTE=2 ou 3 gera só os slides daquela aula, com a numeração do roteiro original
const PARTE = Number(process.env.PARTE || 0);
const FAIXA = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// Modelo escolhido (Reino): sem os slides 22 e 24, cobertos pelo sermão de Jo 15
const SEM_SERMAO = process.env.ESTILO === "reino" ? [22, 24] : [];
const KEEP = { 2: new Set([1, 3, 4, 5, 12, ...FAIXA(13, 32).filter((n) => !SEM_SERMAO.includes(n))]), 3: new Set([1, 30, 32, ...FAIXA(33, 43)]) }[PARTE];
const RETOMADA = new Set(PARTE === 2 ? [3, 4, 5, 12] : []);
const NOOP = new Proxy(function () {}, { get: () => () => NOOP });
// ESTILO=feitos ou reino aplica a estética das artes de divulgação (ver prep_est.js)
const ESTILO = process.env.ESTILO || "";
const EST_DIR = path.join(__dirname, "est");
const est = (f) => path.join(EST_DIR, f);
const ESTILOS = {
  feitos: {
    arquivo: "modelo-feitos-para-amizade", nome: "Feitos para Amizade", fontes: ["Bodoni MT", "Segoe UI"],
    hex: { dourado: "E5AE70", marinho: "202441", branco: "202441" },
    cores: { dk1: "141830", lt1: "FFFFFF", dk2: "202441", lt2: "ECEBF2", accent1: "E5AE70", accent2: "D99755", accent3: "2C3158", accent4: "3A4070", accent5: "B6B8CF", accent6: "9498B8", hlink: "E5AE70", folHlink: "B6B8CF" },
    mapa: { CLARO: { text1: "background1", text2: "background1", background1: "accent3", accent2: "accent1" } },
    forte: "accent1", forteTx: "text1", forteTx2: "text1", anel3: "4C5388",
  },
  reino: {
    arquivo: "modelo-um-reino-de-amigos", nome: "Um Reino de Amigos", fontes: ["Candara", "Segoe UI"],
    hex: { dourado: "BF6A36", marinho: "4A443E", branco: "F6F4EE" },
    cores: { dk1: "3E3A35", lt1: "FBFAF6", dk2: "4A443E", lt2: "ECEBE5", accent1: "BF6A36", accent2: "A9592A", accent3: "3F6F74", accent4: "EFDCC4", accent5: "746D64", accent6: "B5ADA1", hlink: "A9592A", folHlink: "746D64" },
    mapa: { ESCURO: { accent1: "accent4" } },
    forte: "text2", forteTx: "accent4", forteTx2: "accent4", anel3: "E3C9A6",
  },
};
const EST = ESTILOS[ESTILO];
const OUT = path.join(__dirname, EST ? `Feitos-para-Amizade_slides_parte-${PARTE}_${EST.arquivo}.pptx` : PARTE ? `Feitos-para-Amizade_slides_parte-${PARTE}.pptx` : "Feitos-para-Amizade_slides.pptx");
const FAROL = "C:/Users/Allan/Documents/Claude_Code/assets/farol.png";

const HEX = {
  marinho: "252544", dourado: "C8955B", douradoEsc: "9C6F3D",
  pergaminho: "F4F1EA", douradoPal: "FBF4E9", tinta: "2B2B33", branco: "FFFFFF", cinza: "6B6B78",
};

const THEME = {
  name: "IPE Esperança",
  headFontFace: "Constantia",
  bodyFontFace: "Cambria",
  colors: {
    dk1: HEX.tinta, lt1: HEX.branco, dk2: HEX.marinho, lt2: HEX.pergaminho,
    accent1: HEX.dourado, accent2: HEX.douradoEsc, accent3: HEX.marinho,
    accent4: HEX.douradoPal, accent5: HEX.cinza, accent6: "8A8FA8",
    hlink: HEX.douradoEsc, folHlink: HEX.cinza,
  },
};

if (EST) {
  THEME.name = "IPE " + EST.nome;
  [THEME.headFontFace, THEME.bodyFontFace] = EST.fontes;
  Object.assign(THEME.colors, EST.cores);
  Object.assign(HEX, EST.hex);
}

const HEAD = "+mj-lt"; // fonte de títulos do tema (Constantia)

async function icon(Comp, hex, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

const shadow = () => ({ type: "outer", color: HEX.marinho, opacity: 0.13, blur: 10, offset: 2, angle: 90 });

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.title = "Feitos para Amizade: uma teologia esquecida";
  pres.author = "Rev. Allan Acioly";
  pres.company = "Igreja Presbiteriana Esperança";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  // Nos modelos, a cor depende do layout do slide em construção
  let master = "CLARO";
  const C = new Proxy(pres.SchemeColor, { get(t, k) {
    if (k === "forte") return t[EST ? EST.forte : "text2"];
    if (k === "forteTx") return t[EST ? EST.forteTx : "accent1"];
    if (k === "forteTx2") return t[EST ? EST.forteTx2 : "background1"];
    const m = EST && EST.mapa[master];
    return t[(m && m[k]) || k];
  } });

  const W = 13.333, M = 0.7, CW = W - 2 * M;

  // ---- Layouts ----
  const rotulo = (color) => ({ placeholder: { options: { name: "rotulo", type: "body", x: M, y: 0.4, w: CW, h: 0.4, fontSize: 14, bold: true, color, charSpacing: 3, margin: 0, valign: "top" }, text: "" } });
  const fonte = (color) => ({ placeholder: { options: { name: "fonte", type: "body", x: M, y: 6.85, w: CW, h: 0.4, fontSize: 13, italic: true, color, margin: 0, valign: "bottom" }, text: "" } });
  const fundo = (m, color) => (EST ? { path: est(`${ESTILO}-${m}.jpg`) } : { color });
  // Reino: três fotos pequenas no canto, eco das faixas da arte
  const selo = ESTILO === "reino" ? [1, 2, 3].map((n) => ({ image: { path: est(`reino-faixa${n}.jpg`), x: 8.21 + (n - 1) * 1.5, y: 0.27, w: 1.42, h: 0.42 } })) : [];
  master = "CLARO";
  pres.defineSlideMaster({ title: "CLARO", background: fundo("claro", C.background2), objects: [rotulo(C.accent2), fonte(C.accent5), ...selo] });
  if (EST) pres.defineSlideMaster({ title: "LIMPO", background: fundo("claro", C.background2), objects: [rotulo(C.accent2), fonte(C.accent5)] });
  master = "ESCURO";
  pres.defineSlideMaster({ title: "ESCURO", background: fundo("escuro", C.text2), objects: [rotulo(C.accent1), fonte(C.accent6)] });
  pres.defineSlideMaster({ title: "PRETO", background: { color: "000000" }, objects: [] });

  // ---- Ícones ----
  const I = {
    knot: await icon(gi.GiKnot, HEX.dourado), cross: await icon(fa.FaCross, HEX.dourado),
    book: await icon(fa.FaBookOpen, HEX.dourado), bookW: await icon(fa.FaBookOpen, HEX.dourado),
    quote: await icon(fa.FaQuoteLeft, HEX.dourado), rope: await icon(gi.GiRopeCoil, HEX.dourado),
    swim: await icon(fa.FaSwimmer, HEX.marinho), dive: await icon(md.MdScubaDiving, HEX.dourado),
    fire: await icon(pi.PiFireBold, HEX.dourado), anchor: await icon(pi.PiAnchorBold, HEX.branco),
    sun: await icon(pi.PiSunBold, HEX.branco), band: await icon(pi.PiBandaidsBold, HEX.branco),
    chats: await icon(pi.PiChatsCircleBold, HEX.branco), walk: await icon(fa.FaWalking, HEX.branco),
    meal: await icon(fa.FaUtensils, HEX.branco), heart: await icon(pi.PiHandHeartBold, HEX.branco),
    whisper: await icon(pi.PiChatTeardropDotsBold, HEX.branco), cut: await icon(pi.PiScissorsBold, HEX.branco),
  };

  let sec = "", secPendente = null, numero = 0;
  const section = (title) => { secPendente = title; };
  const masterName = (m) => (m === "LIMPO" ? "CLARO" : m);
  const slide = (master_, label, src, notes) => {
    numero++;
    if (KEEP && !KEEP.has(numero)) return NOOP;
    if (secPendente) { sec = secPendente; secPendente = null; pres.addSection({ title: sec }); }
    if (RETOMADA.has(numero)) label = "RETOMADA";
    master = masterName(master_);
    const s = pres.addSlide({ masterName: master_, sectionTitle: sec });
    if (label) s.addText(label, { placeholder: "rotulo" });
    if (src) s.addText(src, { placeholder: "fonte" });
    if (notes) s.addNotes(notes);
    return s;
  };
  const T = (s, text, o) => {
    const op = Object.assign({ isTextBox: true, margin: 0 }, o);
    if (EST && op.fontFace === HEAD) op.italic = true; // as duas artes usam títulos em itálico
    return s.addText(text, op);
  };
  const CITA = EST ? { fontFace: HEAD } : {};
  // Capa e fecho de cada modelo
  const capa = async (s) => {
    if (ESTILO === "feitos") {
      s.background = { path: est("feitos-capa.jpg") };
      const m = await sharp(est("feitos-titulo.png")).metadata(), tw = 11.2, th = tw * m.height / m.width;
      s.addImage({ path: est("feitos-titulo.png"), x: (W - tw) / 2, y: 3.15, w: tw, h: th, objectName: "titulo", altText: "Feitos para Amizade" });
      T(s, "Uma teologia esquecida", { x: M, y: 4.3, w: CW, h: 0.55, fontSize: 28, color: C.accent1, align: "center", fontFace: HEAD, objectName: "subtitulo" });
      T(s, [{ text: "SEMINÁRIO DA " }, { text: "IGREJA PRESBITERIANA ESPERANÇA", options: { bold: true } }], { x: M, y: 4.92, w: CW, h: 0.4, fontSize: 15, color: pres.SchemeColor.background1, align: "center", charSpacing: 3, objectName: "seminario" });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: W / 2 - 1.3, y: 5.42, w: 2.6, h: 0.56, rectRadius: 0.12, fill: { color: C.accent1 }, line: { color: C.accent1, width: 0 }, objectName: "selo_parte" });
      T(s, `PARTE ${PARTE}`, { x: W / 2 - 1.3, y: 5.42, w: 2.6, h: 0.56, fontSize: 20, bold: true, color: pres.SchemeColor.text1, align: "center", valign: "middle", charSpacing: 2, objectName: "parte" });
      const g = await sharp(est("feitos-logo.png")).metadata(), lh = 0.95, lw = lh * g.width / g.height;
      s.addImage({ path: est("feitos-logo.png"), x: (W - lw) / 2, y: 6.2, w: lw, h: lh, objectName: "logo", altText: "Igreja Presbiteriana Esperança" });
    } else {
      s.background = { path: est("reino-claro.jpg") };
      [1, 2, 3].forEach((n) => s.addImage({ path: est(`reino-faixa${n}.jpg`), x: M + (n - 1) * 4.025, y: 0.5, w: 3.85, h: 1.137, objectName: "foto" + n, altText: "Amigos" }));
      T(s, "Seminário", { x: M, y: 1.9, w: CW, h: 0.5, fontSize: 24, italic: true, color: C.text2, align: "center", charSpacing: 6, fontFace: "Candara", objectName: "seminario" });
      T(s, "FEITOS PARA", { x: M, y: 2.35, w: CW, h: 1.05, fontSize: 60, italic: true, color: C.text2, align: "center", valign: "middle", fontFace: "Candara Light", objectName: "titulo1" });
      T(s, "AMIZADE", { x: M, y: 3.2, w: CW, h: 1.55, fontSize: 104, bold: true, italic: true, color: C.text2, align: "center", valign: "middle", fontFace: "Candara", objectName: "titulo2" });
      T(s, `Parte ${PARTE}`, { x: M, y: 4.95, w: 5.75, h: 0.6, fontSize: 26, bold: true, color: C.text2, align: "right", valign: "middle", objectName: "parte" });
      s.addShape(pres.shapes.LINE, { x: W / 2 + 0.07, y: 5.0, w: 0, h: 0.5, line: { color: C.accent5, width: 1 }, objectName: "divisor" });
      T(s, "Uma teologia esquecida", { x: W / 2 + 0.3, y: 4.95, w: 5.6, h: 0.6, fontSize: 24, color: C.text2, valign: "middle", objectName: "subtitulo" });
      const g = await sharp(est("reino-logos.png")).metadata(), lh = 0.8, lw = lh * g.width / g.height;
      s.addImage({ path: est("reino-logos.png"), x: (W - lw) / 2, y: 6.05, w: lw, h: lh, objectName: "logos", altText: "Igreja Presbiteriana Esperança e Igreja Presbiteriana do Brasil" });
    }
  };
  const marca = async (s) => {
    if (ESTILO === "feitos") {
      const g = await sharp(est("feitos-logo.png")).metadata(), lh = 2.5, lw = lh * g.width / g.height;
      s.addImage({ path: est("feitos-logo.png"), x: 10.6 - lw / 2, y: 2.3, w: lw, h: lh, objectName: "logo", altText: "Igreja Presbiteriana Esperança" });
    } else {
      [1, 2, 3].forEach((n) => s.addImage({ path: est(`reino-faixa${n}.jpg`), x: 8.8, y: 1.45 + (n - 1) * 1.3, w: 3.83, h: 1.13, objectName: "foto" + n, altText: "Amigos" }));
    }
  };
  const card = (s, x, y, w, h, name, fill) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill || C.background1 }, line: { color: fill || C.background1, width: 0 }, shadow: shadow(), objectName: name });
  const circleIcon = (s, data, x, y, d, name, fill) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill || C.text2 }, line: { color: fill || C.text2, width: 0 }, objectName: name + "_circ" });
    s.addImage({ data, x: x + d * 0.22, y: y + d * 0.22, w: d * 0.56, h: d * 0.56, objectName: name + "_ico", altText: "" });
  };

  // ---- Modelos ----
  // O nó: fundo marinho, ícone e rótulo dourados, pergunta grande ao centro
  const no = (label, text, notes, answered) => {
    const s = slide("ESCURO", label, null, notes);
    // centraliza verticalmente o conjunto ícone + rótulo + pergunta
    const lines = text.split("\n").reduce((a, l) => a + Math.max(1, Math.ceil(l.length / 40)), 0);
    const textH = lines * 0.64;
    const top = (7.5 - (1.6 + textH)) / 2;
    s.addImage({ data: answered ? I.cross : I.knot, x: W / 2 - 0.4, y: top, w: 0.8, h: 0.8, objectName: "icone_no", altText: answered ? "Cruz" : "Nó" });
    T(s, answered ? "O NÓ, DESATADO" : "O NÓ", { x: M, y: top + 0.95, w: CW, h: 0.4, fontSize: 16, bold: true, color: C.accent1, charSpacing: 6, align: "center", fontFace: HEAD, objectName: "rotulo_no" });
    T(s, text, { x: 1.0, y: top + 1.6, w: W - 2.0, h: textH + 0.2, fontSize: 40, color: answered ? C.background1 : C.accent1, align: "center", valign: "top", fontFace: HEAD, lineSpacingMultiple: 1.05, objectName: "pergunta" });
    return s;
  };
  // Escritura: ícone do livro, texto grande, referência
  const scripture = (label, runs, ref, notes, opt = {}) => {
    const dark = !!opt.dark;
    const s = slide(dark ? "ESCURO" : "CLARO", label, "Nova Almeida Atualizada (NAA)", notes);
    if (opt.top) T(s, opt.top, { x: 1.55, y: 1.05, w: 10.4, h: 0.5, fontSize: 20, italic: true, color: dark ? C.accent1 : C.accent2, objectName: "contexto" });
    s.addImage({ data: I.book, x: M, y: 1.75, w: 0.6, h: 0.6, objectName: "icone_biblia", altText: "Bíblia" });
    T(s, runs, { x: 1.55, y: 1.6, w: 10.6, h: 4.1, fontSize: opt.size || 36, color: dark ? C.background1 : C.text1, valign: "middle", lineSpacingMultiple: 1.08, objectName: "texto_biblico" });
    T(s, ref, { x: 1.55, y: 5.85, w: 10.6, h: 0.55, fontSize: 24, bold: true, color: dark ? C.accent1 : C.accent2, fontFace: HEAD, objectName: "referencia" });
    return s;
  };
  // Citação humana: aspas grandes, texto, autor
  const quote = (label, text, author, src, notes, opt = {}) => {
    const s = slide("CLARO", label, src, notes);
    s.addImage({ data: I.quote, x: M, y: 1.45, w: 0.75, h: 0.65, objectName: "aspas", altText: "" });
    if (opt.pre) T(s, opt.pre, { x: 1.75, y: 1.35, w: 10.4, h: 0.6, fontSize: 22, italic: true, color: C.accent5, objectName: "step1_pre" });
    T(s, text, { ...CITA, x: 1.75, y: opt.pre ? 2.0 : 1.45, w: 10.4, h: opt.pre ? 3.4 : 3.9, fontSize: opt.size || 34, italic: true, color: C.text1, valign: "middle", lineSpacingMultiple: 1.1, objectName: opt.pre ? "step2_citacao" : "citacao" });
    T(s, author, { x: 1.75, y: 5.6, w: 10.4, h: 0.6, fontSize: 22, bold: true, color: C.accent2, fontFace: HEAD, objectName: opt.pre ? "step2_autor" : "autor" });
    return s;
  };

  // ================= ABERTURA =================
  section("Abertura");
  {
    const s = slide(EST ? "LIMPO" : "CLARO", null, null, "Deixa: início da aula.\nData da aula: acrescentar abaixo do subtítulo, se quiser.");
    if (EST) await capa(s);
    else {
      s.addImage({ path: FAROL, x: 9.0, y: 0.95, w: 5.6 * 720 / 996, h: 5.6, objectName: "farol", altText: "Farol da IP Esperança" });
      T(s, "EBD · IGREJA PRESBITERIANA ESPERANÇA", { x: M, y: 1.6, w: 7.8, h: 0.4, fontSize: 16, bold: true, color: C.accent2, charSpacing: 3, objectName: "igreja" });
      T(s, "Feitos para Amizade", { x: M, y: 2.2, w: 7.8, h: 1.6, fontSize: 54, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
      T(s, "Uma teologia esquecida", { x: M, y: 3.8, w: 7.8, h: 0.8, fontSize: 32, italic: true, color: C.accent2, fontFace: HEAD, objectName: "subtitulo" });
      if (PARTE) T(s, `PARTE ${PARTE}`, { x: M, y: 4.7, w: 7.8, h: 0.5, fontSize: 22, bold: true, color: C.text2, charSpacing: 4, fontFace: HEAD, objectName: "parte" });
      T(s, "Lâmpada para os meus pés é a tua palavra e luz para os meus caminhos. — Sl 119.105", { x: M, y: 6.3, w: 7.8, h: 0.5, fontSize: 14, italic: true, color: C.accent5, objectName: "versiculo_guia" });
    }
  }
  slide("PRETO", null, null, "Deixa: \"São três da manhã. O telefone toca...\"\nSlide preto até o fim da pausa de 10 segundos. Avance em \"Alguns aqui contaram três ou quatro\".");
  no("ABERTURA", "Deus não basta?", "Deixa: \"Pastor, eu tenho Jesus. Isso não basta?\"\nFamília do nó: este desenho volta nos slides 12, 20, 28 e 30.");
  {
    const s = slide("CLARO", "ABERTURA", null, "Deixa: \"existem duas maneiras erradas de respondê-la\".\nClique 1: a primeira resposta. Clique 2: a segunda. Os nomes (isolamento, idolatria) só aparecem no slide 19.");
    T(s, "Duas respostas erradas", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    [["“Basta. Não preciso de ninguém.”", 1], ["“Não basta. Preciso de alguém.”", 2]].forEach(([t, n], i) => {
      const x = M + i * 6.1;
      card(s, x, 2.3, 5.8, 3.6, `step${n}_card`);
      T(s, t, { x: x + 0.5, y: 2.6, w: 4.8, h: 3.0, fontSize: 34, italic: true, color: C.text2, valign: "middle", align: "center", fontFace: HEAD, objectName: `step${n}_texto` });
    });
  }
  {
    const s = slide("CLARO", "ABERTURA", null, "Deixa: \"Vamos fazer três perguntas\".\nCliques 1 a 4: uma pergunta por vez.");
    T(s, PARTE ? "O caminho do seminário" : "O caminho desta manhã", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    ["Por que a esquecemos?", "Por que precisamos dela?", "Quem pode nos curar?", "O que fazer amanhã?"].forEach((q, i) => {
      const y = 2.15 + i * 1.12, n = i + 1;
      s.addShape(pres.shapes.OVAL, { x: M, y, w: 0.8, h: 0.8, fill: { color: i < 3 ? C.text2 : C.accent1 }, line: { color: i < 3 ? C.text2 : C.accent1, width: 0 }, objectName: `step${n}_circ` });
      T(s, String(n), { x: M, y, w: 0.8, h: 0.8, fontSize: 26, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: HEAD, objectName: `step${n}_num` });
      T(s, q, { x: M + 1.15, y, w: 9, h: 0.8, fontSize: 30, color: C.text1, valign: "middle", objectName: `step${n}_pergunta` });
    });
  }

  // ================= BLOCO 1 =================
  section("1. Uma teologia esquecida");
  const L1 = "1 · UMA TEOLOGIA ESQUECIDA";
  {
    const s = slide("CLARO", L1, "Beeke e Haykin, Como cultivar a amizade bíblica (Éden, 2021)", "Deixa: \"E a igreja já soube.\"\nCliques 1 a 3: uma voz por vez (Gregório, Calvino, Esther Burr).");
    const vozes = [
      ["SÉCULO IV", "Gregório de Nazianzo", "“Qual é a melhor coisa na vida? Amigos.”"],
      ["SÉCULO XVI", "João Calvino, a Farel e Viret", "“Vocês dois e eu éramos como uma pessoa.”"],
      ["SÉCULO XVIII", "Esther Edwards Burr", "“A amizade é a vida da vida.”"],
    ];
    vozes.forEach(([sec_, nome, q], i) => {
      const x = M + i * 4.05, n = i + 1;
      card(s, x, 1.5, 3.75, 4.3, `step${n}_card`);
      T(s, sec_, { x: x + 0.35, y: 1.85, w: 3.05, h: 0.4, fontSize: 15, bold: true, color: C.accent2, charSpacing: 3, objectName: `step${n}_seculo` });
      T(s, nome, { x: x + 0.35, y: 2.3, w: 3.05, h: 0.9, fontSize: 22, bold: true, color: C.text2, fontFace: HEAD, valign: "top", objectName: `step${n}_nome` });
      T(s, q, { x: x + 0.35, y: 3.3, w: 3.05, h: 2.2, fontSize: 26, italic: true, color: C.text1, valign: "top", objectName: `step${n}_citacao` });
    });
  }
  {
    const s = slide("CLARO", L1, "Drew Hunter, Made for friendship (Crossway, 2018), cap. 1", "Deixa: \"esquecemos a amizade de três modos\".\nCliques 1 a 3.");
    const modos = [["Esvaziada", "“Amigo” ficou leve: um degrau abaixo de “irmão”"], ["Esticada", "Se amigo é todo mundo, amigo não é ninguém"], ["Sufocada", "Correria, tecnologia, mobilidade"]];
    modos.forEach(([w_, g], i) => {
      const x = M + i * 4.05, n = i + 1;
      s.addShape(pres.shapes.OVAL, { x: x + 1.475, y: 2.0, w: 0.8, h: 0.8, fill: { color: C.text2 }, line: { color: C.text2, width: 0 }, objectName: `step${n}_circ` });
      T(s, String(n), { x: x + 1.475, y: 2.0, w: 0.8, h: 0.8, fontSize: 26, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: HEAD, objectName: `step${n}_num` });
      T(s, w_, { x, y: 3.1, w: 3.75, h: 1.0, fontSize: 40, bold: true, color: C.text2, align: "center", fontFace: HEAD, objectName: `step${n}_palavra` });
      T(s, g, { x: x + 0.2, y: 4.2, w: 3.35, h: 1.6, fontSize: 22, color: C.text1, align: "center", valign: "top", objectName: `step${n}_glosa` });
    });
  }
  {
    const s = slide("CLARO", L1, "Hunter, cap. 1 · Ec 4.12 (NAA)", "Deixa: \"Terceiro, sufocamos a prática.\"\nO cordão de três dobras ao contrário. Cliques 1 a 3: um fio por vez.");
    T(s, "“O cordão de três dobras não se rompe com facilidade.” — Ec 4.12", { x: M, y: 1.0, w: CW, h: 0.6, fontSize: 22, italic: true, color: C.accent2, objectName: "eclesiastes" });
    s.addImage({ data: I.rope, x: 1.0, y: 2.1, w: 3.6, h: 3.6, objectName: "corda", altText: "Corda" });
    const fios = [["Correria", "ocupados demais para beber água"], ["Tecnologia", "conectados a todos, íntimos de ninguém"], ["Mobilidade", "raízes levam tempo"]];
    fios.forEach(([f, g], i) => {
      const y = 2.0 + i * 1.35, n = i + 1;
      T(s, f, { x: 5.4, y, w: 7.2, h: 0.65, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: `step${n}_fio` });
      T(s, g, { x: 5.4, y: y + 0.65, w: 7.2, h: 0.45, fontSize: 20, italic: true, color: C.accent5, objectName: `step${n}_glosa` });
    });
  }
  {
    const s = slide("CLARO", L1, "John Perkins, O poder da amizade (Mundo Cristão, 2022), Introdução · Holt-Lunstad et al. (2010)", "Deixa: \"Isso tem preço\".\nDois dados apenas.");
    T(s, "O preço do esquecimento", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    [["2018", "o Reino Unido nomeia uma ministra para cuidar da solidão"], ["15", "cigarros por dia: o dano do isolamento à saúde, segundo pesquisas"]].forEach(([big, t], i) => {
      const x = M + i * 6.1, n = i + 1;
      card(s, x, 2.2, 5.8, 3.9, `step${n}_card`);
      T(s, big, { x: x + 0.4, y: 2.5, w: 5.0, h: 1.5, fontSize: 80, bold: true, color: C.accent1, fontFace: HEAD, objectName: `step${n}_numero` });
      T(s, t, { x: x + 0.4, y: 4.1, w: 5.0, h: 1.7, fontSize: 24, color: C.text1, valign: "top", objectName: `step${n}_texto` });
    });
  }
  {
    const s = slide("CLARO", L1, "Hunter, cap. 1", "Deixa: \"a diferença entre o snorkel e o mergulho\".\nEm cima, a superfície; embaixo, a profundidade.");
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 3.55, w: W, h: 3.95, fill: { color: C.text2 }, line: { color: C.text2, width: 0 }, objectName: "agua_funda" });
    s.addImage({ data: I.swim, x: 1.3, y: 1.55, w: 1.6, h: 1.6, objectName: "snorkel_icone", altText: "Nadador na superfície" });
    T(s, "Snorkel", { x: 3.3, y: 1.55, w: 8, h: 0.8, fontSize: 40, bold: true, color: C.text2, fontFace: HEAD, objectName: "snorkel" });
    T(s, "na superfície: cordial, agradável, raso", { x: 3.3, y: 2.35, w: 8.5, h: 0.6, fontSize: 24, italic: true, color: C.text1, objectName: "snorkel_glosa" });
    s.addImage({ data: I.dive, x: 1.3, y: 4.4, w: 1.6, h: 1.6, objectName: "step1_mergulho_icone", altText: "Mergulhador" });
    T(s, "Mergulho", { x: 3.3, y: 4.4, w: 8, h: 0.8, fontSize: 40, bold: true, color: C.accent1, fontFace: HEAD, objectName: "step1_mergulho" });
    T(s, "no clima da alma: pecado, medo, dúvida", { x: 3.3, y: 5.2, w: 8.5, h: 0.6, fontSize: 24, italic: true, color: C.background1, objectName: "step1_mergulho_glosa" });
  }
  quote(L1, "Tenho estado fortemente envolvido em nossa classe de Comunhão Bíblica de Adultos na igreja por mais de cinco anos, e posso contar com uma mão as vezes em que fiz algo fora da igreja com qualquer um dos homens desse grupo.",
    "Shawn McEvoy", "McEvoy, Crosswalk.com (2008), citado por Beeke e Haykin", "Deixa: \"Shawn McEvoy escreveu\".\nDeixe na tela durante a pausa e \"Isto aqui é uma classe de adultos\".", { size: 30 });
  no(L1, "Se Deus basta, por que os santos\nque mais conheceram a Deus\nforam os que mais prezaram os amigos?", "Deixa: \"a pergunta continua de pé\".");

  // ================= BLOCO 2 =================
  section("2. Feitos para amizade");
  const L2 = "2 · FEITOS PARA AMIZADE";
  {
    const s = slide("CLARO", L2, "Nova Almeida Atualizada (NAA)", "Deixa: \"preste atenção no refrão\".\nNa tela, o refrão de Gn 1. Clique 1: Gn 2.18 entra grande.");
    T(s, "GÊNESIS 1", { x: M, y: 1.05, w: CW, h: 0.4, fontSize: 15, bold: true, color: C.accent5, charSpacing: 3, objectName: "gn1" });
    T(s, "bom  ·  bom  ·  bom  ·  bom  ·  bom  ·  muito bom", { x: M, y: 1.5, w: CW, h: 0.8, fontSize: 32, italic: true, color: C.accent1, objectName: "refrao" });
    T(s, "“Não é bom que o homem esteja só", { x: M, y: 2.85, w: CW, h: 1.6, fontSize: 52, bold: true, color: C.text2, fontFace: HEAD, valign: "top", objectName: "step1_nao_e_bom" });
    T(s, "farei para ele uma auxiliadora que seja semelhante a ele.”", { x: M, y: 4.5, w: CW, h: 1.0, fontSize: 30, color: C.text1, valign: "top", objectName: "step1_resto" });
    T(s, "Gênesis 2.18", { x: M, y: 5.7, w: CW, h: 0.55, fontSize: 24, bold: true, color: C.accent2, fontFace: HEAD, objectName: "step1_ref" });
  }
  {
    const s = slide("CLARO", L2, "Nova Almeida Atualizada (NAA)", "Deixa: \"Deus é amor\". OPCIONAL: pode ser pulado.");
    [["“Deus é amor.”", "1 João 4.8"], ["“...me amaste antes da fundação do mundo.”", "João 17.24"]].forEach(([t, r], i) => {
      const x = M + i * 6.1;
      card(s, x, 1.4, 5.8, 4.7, "card" + i);
      s.addImage({ data: I.book, x: x + 0.45, y: 1.8, w: 0.55, h: 0.55, objectName: "biblia" + i, altText: "Bíblia" });
      T(s, t, { x: x + 0.45, y: 2.6, w: 4.9, h: 2.4, fontSize: 34, color: C.text1, valign: "middle", objectName: "texto" + i });
      T(s, r, { x: x + 0.45, y: 5.2, w: 4.9, h: 0.55, fontSize: 22, bold: true, color: C.accent2, fontFace: HEAD, objectName: "ref" + i });
    });
  }
  quote(L2, "Quanto menos você quer amigos, menos parecido com Deus você é.", "Tim Keller", "Keller, apud Drew Hunter, Made for friendship, p. 48 (tradução livre)", "Deixa: \"Keller disse\".", { size: 40 });
  scripture(L2, "“A minha alma está profundamente triste até a morte; fiquem aqui e vigiem comigo.”", "Mateus 26.38", "Deixa: \"levou três amigos consigo e disse\".\nDeixe na tela durante Aslam e a pergunta retórica.", { size: 40 });
  scripture(L2, [
    { text: "“A mulher que me deste " },
    { text: "para estar comigo", options: { bold: true, color: C.accent2 } },
    { text: ", ela me deu da árvore, e eu comi.”" },
  ], "Gênesis 3.12", "Deixa: \"A mulher que me deste\".\nDestaque em \"para estar comigo\".", { size: 40 });
  {
    const s = slide("CLARO", L2, "Gênesis 3 · Hunter, cap. 6", "Deixa: \"nasceram aqui, da mesma mentira\".\nClique 1: esconder-se. Clique 2: agarrar-se.");
    card(s, 4.17, 1.2, 5.0, 1.3, "mentira_card", C.forte);
    T(s, "“Deus não é bom.”", { x: 4.17, y: 1.2, w: 5.0, h: 1.3, fontSize: 34, bold: true, color: C.forteTx, align: "center", valign: "middle", fontFace: HEAD, objectName: "mentira" });
    T(s, "A MENTIRA DA SERPENTE", { x: 4.17, y: 2.6, w: 5.0, h: 0.4, fontSize: 14, bold: true, color: C.accent5, align: "center", charSpacing: 3, objectName: "mentira_rotulo" });
    s.addShape(pres.shapes.LINE, { x: 3.0, y: 3.15, w: 2.6, h: 1.25, flipH: true, line: { color: C.accent1, width: 3, endArrowType: "triangle" }, objectName: "step1_seta" });
    s.addShape(pres.shapes.LINE, { x: 7.73, y: 3.15, w: 2.6, h: 1.25, line: { color: C.accent1, width: 3, endArrowType: "triangle" }, objectName: "step2_seta" });
    card(s, M, 4.55, 5.2, 1.75, "step1_card");
    T(s, "esconder-se", { x: M, y: 4.65, w: 5.2, h: 0.9, fontSize: 36, bold: true, color: C.text2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step1_palavra" });
    T(s, "“me escondi” (Gn 3.10)", { x: M, y: 5.5, w: 5.2, h: 0.6, fontSize: 20, italic: true, color: C.accent5, align: "center", objectName: "step1_ref" });
    card(s, 7.43, 4.55, 5.2, 1.75, "step2_card");
    T(s, "agarrar-se", { x: 7.43, y: 4.65, w: 5.2, h: 0.9, fontSize: 36, bold: true, color: C.text2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step2_palavra" });
    T(s, "procurar no outro o que só Deus dá", { x: 7.43, y: 5.5, w: 5.2, h: 0.6, fontSize: 20, italic: true, color: C.accent5, align: "center", objectName: "step2_glosa" });
  }
  {
    const s = slide("CLARO", L2, null, "Deixa: \"é o isolamento piedoso... é a idolatria relacional\".\nRetoma o slide 4, agora com os nomes. Clique 1: \"gêmeas da mesma desconfiança\".");
    T(s, "As duas respostas erradas", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    [["Isolamento piedoso", "“Basta. Não preciso de ninguém.”"], ["Idolatria relacional", "“Não basta. Preciso de alguém.”"]].forEach(([nome, t], i) => {
      const x = M + i * 6.1;
      card(s, x, 2.1, 5.8, 3.35, "card" + i);
      T(s, nome, { x: x + 0.4, y: 2.4, w: 5.0, h: 0.8, fontSize: 32, bold: true, color: C.accent2, align: "center", fontFace: HEAD, objectName: "nome" + i });
      T(s, t, { x: x + 0.4, y: 3.3, w: 5.0, h: 1.9, fontSize: 30, italic: true, color: C.text2, align: "center", valign: "middle", fontFace: HEAD, objectName: "texto" + i });
    });
    T(s, "Gêmeas da mesma desconfiança", { x: M, y: 5.75, w: CW, h: 0.7, fontSize: 30, italic: true, color: C.accent2, align: "center", fontFace: HEAD, objectName: "step1_gemeas" });
  }
  no(L2, "Se Deus não basta,\neu faço do outro um deus.\nSe Deus basta,\npara que o outro?", "Deixa: \"Se Deus não basta, eu faço do outro um deus\".", false);

  // ================= BLOCO 3 =================
  section("3. O Grande Amigo");
  const L3 = "3 · O GRANDE AMIGO";
  scripture(L3, "“Ninguém tem amor maior do que este: de alguém dar a própria vida pelos seus amigos. Vocês são meus amigos...”", "João 15.13-14",
    "Deixa: \"Para responder ao nó\".\nA ponte do sermão de Jo 15. No alto, Jo 13.30: Judas saiu, e era noite.", { top: "“E era noite.” — João 13.30" });
  {
    const s = slide("CLARO", L3, "2 Coríntios 5.19,21 (NAA) · Hunter, cap. 6", "Deixa: \"Reconciliar é refazer uma amizade rompida\".\nCliques 1 a 3: reconciliação, justificação, substituição. Clique 4: a frase final.");
    const etapas = [["Reconciliação", "refazer a amizade rompida", "2Co 5.19"], ["Justificação", "não contar os pecados contra nós", "2Co 5.19"], ["Substituição", "contá-los contra o Filho", "2Co 5.21"]];
    etapas.forEach(([t, g, r], i) => {
      const cw = 3.3, gap = (CW - 3 * cw) / 2, x = M + i * (cw + gap), n = i + 1;
      card(s, x, 1.4, cw, 3.0, `step${n}_card`);
      T(s, t, { x: x + 0.15, y: 1.7, w: cw - 0.3, h: 0.75, fontSize: 28, bold: true, color: C.text2, align: "center", fontFace: HEAD, objectName: `step${n}_termo` });
      T(s, g, { x: x + 0.2, y: 2.5, w: cw - 0.4, h: 1.2, fontSize: 22, color: C.text1, align: "center", valign: "top", objectName: `step${n}_glosa` });
      T(s, r, { x: x + 0.2, y: 3.75, w: cw - 0.4, h: 0.45, fontSize: 18, bold: true, color: C.accent2, align: "center", objectName: `step${n}_ref` });
      if (i < 2) T(s, "por meio da", { x: x + cw, y: 2.45, w: gap, h: 0.9, fontSize: 15, italic: true, color: C.accent2, align: "center", valign: "middle", objectName: `step${n + 1}_conector` });
    });
    T(s, "A substituição é o caminho; a amizade é o destino.", { x: M, y: 5.0, w: CW, h: 1.1, fontSize: 34, italic: true, color: C.accent2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step4_frase" });
  }
  scripture(L3, "“Deus meu, Deus meu, por que me desamparaste?”", "Mateus 27.46", "Deixa: \"Na cruz, Jesus gritou\".\nDeixe na tela durante a história de Edmundo.", { dark: true, size: 48 });
  {
    const s = slide("CLARO", L3, "João 15.15 (NAA) · Hunter, cap. 7", "Deixa: \"Já não chamo vocês de servos\".\nSe o bloco 3 estiver longo, deixe o slide falar e encurte 3c. Cliques 1 a 3: uma linha por vez.");
    T(s, "“Já não chamo vocês de servos... mas tenho chamado vocês de amigos.” — João 15.15", { x: M, y: 1.0, w: CW, h: 0.9, fontSize: 24, italic: true, color: C.accent2, objectName: "jo1515" });
    card(s, M, 2.15, 5.8, 0.85, "cab_servo", C.accent5);
    T(s, "Servo", { x: M, y: 2.15, w: 5.8, h: 0.85, fontSize: 30, bold: true, color: C.background1, align: "center", valign: "middle", fontFace: HEAD, objectName: "servo" });
    card(s, 6.83, 2.15, 5.8, 0.85, "cab_amigo", C.forte);
    T(s, "Amigo", { x: 6.83, y: 2.15, w: 5.8, h: 0.85, fontSize: 30, bold: true, color: C.forteTx, align: "center", valign: "middle", fontFace: HEAD, objectName: "amigo" });
    [["sabe o quê", "sabe também o porquê"], ["vem quando é chamado", "é bem-vindo a qualquer hora"], ["serve a mesa", "senta à mesa"]].forEach(([a, b], i) => {
      const y = 3.25 + i * 1.12, n = i + 1;
      card(s, M, y, 5.8, 0.95, `step${n}_ca`);
      T(s, a, { x: M, y, w: 5.8, h: 0.95, fontSize: 26, color: C.text1, align: "center", valign: "middle", objectName: `step${n}_a` });
      card(s, 6.83, y, 5.8, 0.95, `step${n}_cb`, C.accent4);
      T(s, b, { x: 6.83, y, w: 5.8, h: 0.95, fontSize: 26, bold: true, color: C.text2, align: "center", valign: "middle", objectName: `step${n}_b` });
    });
  }
  quote(L3, "“Vocês não escolheram uns aos outros, mas eu os escolhi uns para os outros.”", "C. S. Lewis", "Lewis, Os quatro amores (Martins Fontes, 2005), p. 125",
    "Deixa: \"Lewis tira daí uma conclusão linda\".\nClique 1: a frase de Cristo, segundo Lewis.", { pre: "“Há um Mestre de Cerimônias invisível em atividade.”", size: 36 });
  {
    const s = slide("CLARO", L3, "João 18.18; 21.9 (NAA traduz “fogueira” e “brasas”)", "Deixa: \"No grego, a palavra dessas brasas é a mesma\".\nClique 1: a palavra grega. Clique 2: a praia.");
    card(s, M, 1.4, 3.9, 3.3, "card_negacao");
    s.addImage({ data: I.fire, x: M + 1.55, y: 1.7, w: 0.8, h: 0.8, objectName: "fogo1", altText: "Fogo" });
    T(s, "João 18.18", { x: M, y: 2.65, w: 3.9, h: 0.6, fontSize: 26, bold: true, color: C.accent2, align: "center", fontFace: HEAD, objectName: "ref1" });
    T(s, "a fogueira da negação", { x: M + 0.3, y: 3.3, w: 3.3, h: 1.1, fontSize: 24, color: C.text1, align: "center", valign: "top", objectName: "glosa1" });
    T(s, "ἀνθρακιά", { x: 4.85, y: 1.7, w: 3.63, h: 1.3, fontSize: 54, bold: true, color: C.text2, align: "center", valign: "middle", objectName: "step1_grego" });
    T(s, "anthrakia: fogo de brasas", { x: 4.85, y: 3.05, w: 3.63, h: 0.6, fontSize: 20, italic: true, color: C.accent5, align: "center", objectName: "step1_translit" });
    card(s, 8.73, 1.4, 3.9, 3.3, "step2_card");
    s.addImage({ data: I.fire, x: 8.73 + 1.55, y: 1.7, w: 0.8, h: 0.8, objectName: "step2_fogo", altText: "Fogo" });
    T(s, "João 21.9", { x: 8.73, y: 2.65, w: 3.9, h: 0.6, fontSize: 26, bold: true, color: C.accent2, align: "center", fontFace: HEAD, objectName: "step2_ref" });
    T(s, "as brasas da praia", { x: 9.03, y: 3.3, w: 3.3, h: 1.1, fontSize: 24, color: C.text1, align: "center", valign: "top", objectName: "step2_glosa" });
    T(s, "A mesma palavra, só estas duas vezes em todo o Novo Testamento", { x: M, y: 5.15, w: CW, h: 0.9, fontSize: 28, italic: true, color: C.text2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step2_conclusao" });
  }
  {
    const s = slide("CLARO", L3, "João 13.37; 15.13 (NAA) · no grego, a mesma expressão: “pôr a vida em favor de”", "Deixa: \"Pedro prometeu morrer por Jesus e falhou.\"\nClique 1: a palavra de Jesus. Clique 2: a frase final.");
    [["“Darei a minha vida pelo senhor.”", "PEDRO · João 13.37", "c0", ""], ["“...dar a própria vida pelos seus amigos.”", "JESUS · João 15.13", "c1", "step1_"]].forEach(([t, r, nm, st], i) => {
      const x = M + i * 6.1;
      card(s, x, 1.3, 5.8, 3.4, st + nm, i ? C.forte : C.background1);
      T(s, t, { x: x + 0.45, y: 1.6, w: 4.9, h: 2.2, fontSize: 32, italic: true, color: i ? C.forteTx2 : C.text1, valign: "middle", objectName: st + "texto" + i });
      T(s, r, { x: x + 0.45, y: 3.9, w: 4.9, h: 0.5, fontSize: 18, bold: true, color: i ? C.forteTx : C.accent2, charSpacing: 2, objectName: st + "ref" + i });
    });
    T(s, "Pedro prometeu morrer por Jesus e falhou.\nJesus morreu por Pedro e não falhou.", { x: M, y: 5.0, w: CW, h: 1.5, fontSize: 30, bold: true, color: C.text2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step2_conclusao" });
  }
  no(L3, "Deus não basta?", "Deixa: \"podemos voltar à pergunta da abertura\".\nIdêntico ao slide 3. Deixe na tela durante Sam na Montanha da Perdição.");
  scripture(L3, "“...carregando ele mesmo, em seu corpo, sobre o madeiro, os nossos pecados.”", "1 Pedro 2.24", "Deixa: \"Só um carregou o peso que nenhum amigo aguenta\".", { size: 40 });
  no(L3, "Sim, Deus basta —\ne é por isso que você pode,\nenfim, ter amigos.", "Deixa: \"a resposta à pergunta é\".\nMesmo desenho do nó, agora com a cruz: a pergunta foi respondida.", true);
  {
    const s = slide("CLARO", L3, "Hunter, Made for friendship, cap. 2", "Deixa: \"Drew Hunter resume assim\".\nCliques 1 a 3.");
    [["Agradeça", "a Deus pela amizade"], ["Valorize", "Deus acima dela"], ["Desfrute", "Deus por meio dela"]].forEach(([v, r], i) => {
      const y = 1.4 + i * 1.55, n = i + 1;
      card(s, M, y, CW, 1.3, `step${n}_card`);
      T(s, v, { x: M + 0.5, y, w: 3.8, h: 1.3, fontSize: 44, bold: true, color: C.accent2, valign: "middle", fontFace: HEAD, objectName: `step${n}_verbo` });
      T(s, r, { x: M + 4.4, y, w: 7.0, h: 1.3, fontSize: 36, color: C.text2, valign: "middle", objectName: `step${n}_resto` });
    });
  }
  {
    const s = slide("CLARO", L3, "Lewis, Os quatro amores (Martins Fontes, 2005), p. 165", "Deixa: \"Emerson tinha escrito\".\nClique 1: a frase de Emerson é riscada. Clique 2: a correção de Lewis.");
    const em = { x: M, y: 1.35, w: CW, h: 1.0, fontSize: 32, italic: true, color: C.accent5, valign: "middle" };
    T(s, "“Quando os semideuses se retiram, vêm os deuses.”", Object.assign({}, em, { objectName: "emerson" }));
    T(s, "“Quando os semideuses se retiram, vêm os deuses.”", Object.assign({}, em, { strike: "sngStrike", objectName: "step1_emerson_riscado" }));
    T(s, "Ralph Waldo Emerson", { x: M, y: 2.35, w: CW, h: 0.5, fontSize: 20, bold: true, color: C.accent5, fontFace: HEAD, objectName: "emerson_autor" });
    card(s, M, 3.2, CW, 2.9, "step2_card");
    s.addImage({ data: I.quote, x: M + 0.45, y: 3.5, w: 0.65, h: 0.56, objectName: "step2_aspas", altText: "" });
    T(s, "“Quando Deus vem (e somente nesse caso), os semideuses podem ficar.”", { ...CITA, x: M + 1.4, y: 3.4, w: 10.2, h: 1.8, fontSize: 36, italic: true, color: C.text1, valign: "middle", objectName: "step2_lewis" });
    T(s, "C. S. Lewis", { x: M + 1.4, y: 5.3, w: 10.2, h: 0.55, fontSize: 22, bold: true, color: C.accent2, fontFace: HEAD, objectName: "step2_autor" });
  }

  // ================= BLOCO 4 =================
  section("4. Cultivar a amizade");
  const L4 = "4 · CULTIVAR A AMIZADE";
  quote(L4, "O maior poder para se tornar um amigo melhor é ter como amigo o melhor Amigo.", "Drew Hunter", "Hunter, Made for friendship, Introdução (paráfrase)", "Deixa: \"Drew Hunter diz que o maior poder\".", { size: 40 });
  {
    const s = slide("CLARO", L4, "Hunter, Made for friendship, cap. 4 (paráfrase)", "Deixa: \"Hunter define amizade assim\".");
    T(s, "Amizade é...", { x: M, y: 1.1, w: CW, h: 0.9, fontSize: 36, bold: true, color: C.accent2, fontFace: HEAD, objectName: "titulo" });
    card(s, M, 2.2, CW, 3.9, "card");
    T(s, [
      { text: "um vínculo afetuoso " , options: { bold: true, color: C.text2 } },
      { text: "que se aprofunda entre duas pessoas enquanto caminham juntas " },
      { text: "rumo ao dia de Cristo", options: { bold: true, color: C.text2 } },
      { text: ", com " },
      { text: "abertura e confiança", options: { bold: true, color: C.text2 } },
      { text: "." },
    ], { x: M + 0.6, y: 2.5, w: CW - 1.2, h: 3.3, fontSize: 36, color: C.text1, valign: "middle", lineSpacingMultiple: 1.1, objectName: "definicao" });
  }
  {
    const s = slide("CLARO", L4, "Beeke e Haykin, Como cultivar a amizade bíblica · Marcos 3.14 (NAA)", "Deixa: \"Olhe para Jesus\".\nCliques 1 a 4: de fora para dentro, cada círculo com o grupo de Jesus correspondente. Clique 5: \"três a cinco\".");
    const cx = 3.9, cy = 4.0;
    const rings = [
      [2.7, C.background1, C.text1, "Conhecidos", "as multidões"],
      [2.07, C.accent4, C.text1, "Aliados", "os discípulos"],
      [1.45, EST ? EST.anel3 : "E3C9A6", C.text2, "Companheiros", "os doze, “para estarem com ele”"],
      [0.82, C.forte, C.forteTx, "Confidentes", "os três: Pedro, Tiago e João"],
    ];
    rings.forEach(([r, fill, tc, nome, jesus], i) => {
      const n = i + 1;
      s.addShape(pres.shapes.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: fill }, line: { color: C.accent1, width: 1.5 }, objectName: `step${n}_anel` });
      // rótulo no meio da faixa entre este anel e o próximo
      const next = i < 3 ? rings[i + 1][0] : 0;
      const ly = i < 3 ? cy - (r + next) / 2 - 0.22 : cy - 0.22;
      T(s, nome, { x: cx - 1.6, y: ly, w: 3.2, h: 0.44, fontSize: i < 3 ? 18 : 17, bold: true, color: tc, align: "center", valign: "middle", fontFace: HEAD, objectName: `step${n}_nome` });
      const ry = 1.55 + i * 1.0;
      T(s, nome, { x: 7.4, y: ry, w: 2.3, h: 0.8, fontSize: 22, bold: true, color: C.accent2, valign: "middle", fontFace: HEAD, objectName: `step${n}_rotulo` });
      T(s, jesus, { x: 9.7, y: ry, w: 3.0, h: 0.8, fontSize: 20, color: C.text1, valign: "middle", objectName: `step${n}_jesus` });
    });
    T(s, "JESUS TAMBÉM TINHA CÍRCULOS", { x: 7.4, y: 1.05, w: 5.2, h: 0.4, fontSize: 14, bold: true, color: C.accent5, charSpacing: 2, objectName: "jesus_rotulo" });
    card(s, 7.4, 5.65, 5.23, 1.0, "step5_card", C.forte);
    T(s, "3 a 5 confidentes numa vida já é muita bênção", { x: 7.6, y: 5.65, w: 4.83, h: 1.0, fontSize: 20, bold: true, color: C.forteTx, valign: "middle", objectName: "step5_texto" });
  }
  {
    const s = slide("CLARO", L4, "Nova Almeida Atualizada (NAA)", "Deixa: \"Constância.\"\nCliques 1 a 3: uma marca por vez.");
    T(s, "Três marcas de um amigo", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    [[I.anchor, "Constância", "“O amigo ama em todo tempo.”", "Provérbios 17.17"],
     [I.sun, "Transparência", "“Se andarmos na luz... mantemos comunhão uns com os outros.”", "1 João 1.7"],
     [I.band, "Franqueza", "“Leais são as feridas feitas pelo que ama.”", "Provérbios 27.6"]].forEach(([ic, nome, v, r], i) => {
      const x = M + i * 4.05, n = i + 1;
      card(s, x, 2.0, 3.75, 4.5, `step${n}_card`);
      circleIcon(s, ic, x + 1.375, 2.3, 1.0, `step${n}`);
      T(s, nome, { x: x + 0.25, y: 3.45, w: 3.25, h: 0.7, fontSize: 28, bold: true, color: C.text2, align: "center", fontFace: HEAD, objectName: `step${n}_nome` });
      T(s, v, { x: x + 0.3, y: 4.15, w: 3.15, h: 1.6, fontSize: 20, italic: true, color: C.text1, align: "center", valign: "top", objectName: `step${n}_verso` });
      T(s, r, { x: x + 0.3, y: 5.8, w: 3.15, h: 0.45, fontSize: 17, bold: true, color: C.accent2, align: "center", objectName: `step${n}_ref` });
    });
  }
  {
    const s = slide("ESCURO", L4, "Tolkien, O Senhor dos Anéis, livro I, cap. 5, “Conspiração desmascarada”", "Deixa: \"Merry diz que podem confiar neles\".");
    s.addImage({ data: I.quote, x: W / 2 - 0.45, y: 1.5, w: 0.9, h: 0.78, objectName: "aspas", altText: "" });
    T(s, "“Somos seus amigos, Frodo.”", { x: M, y: 2.5, w: CW, h: 1.8, fontSize: 60, italic: true, color: C.background1, align: "center", valign: "middle", fontFace: HEAD, objectName: "citacao" });
    T(s, "Merry, em O Senhor dos Anéis", { x: M, y: 4.5, w: CW, h: 0.6, fontSize: 24, bold: true, color: C.accent1, align: "center", fontFace: HEAD, objectName: "autor" });
  }
  {
    const s = slide("CLARO", L4, "Hunter, Made for friendship, cap. 5 · Lewis, Os quatro amores, p. 86", "Deixa: \"Hunter propõe quatro práticas\".\nCliques 1 a 4: uma prática por vez. Clique 5: a pergunta. Na pausa de 10 s, tecla B.");
    T(s, [{ text: "Quatro práticas", options: { bold: true, color: C.text2 } }, { text: "   “assim como eu os amei” (Jo 15.12)", options: { italic: true, fontSize: 24, color: C.accent2 } }], { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, fontFace: HEAD, objectName: "titulo" });
    [[I.chats, "Face a face", "“o Verbo se fez carne”\nJoão 1.14"], [I.walk, "Lado a lado", "“ia com eles”\nLucas 24.15"], [I.meal, "À mesa", "“Venham comer”\nJoão 21.12"], [I.heart, "Encorajar", "“fortaleça os seus irmãos”\nLucas 22.32"]].forEach(([ic, nome, g], i) => {
      const x = M + i * 3.05, n = i + 1;
      card(s, x, 2.0, 2.8, 3.4, `step${n}_card`);
      circleIcon(s, ic, x + 0.9, 2.3, 1.0, `step${n}`);
      T(s, nome, { x: x + 0.15, y: 3.45, w: 2.5, h: 0.7, fontSize: 26, bold: true, color: C.text2, align: "center", fontFace: HEAD, objectName: `step${n}_nome` });
      T(s, g, { x: x + 0.2, y: 4.15, w: 2.4, h: 1.0, fontSize: 17, italic: true, color: C.accent5, align: "center", valign: "top", objectName: `step${n}_glosa` });
    });
    T(s, "Qual delas está faltando na sua semana?", { x: M, y: 5.7, w: CW, h: 0.8, fontSize: 32, italic: true, color: C.accent2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step5_pergunta" });
  }
  {
    const s = slide("CLARO", L4, "Nova Almeida Atualizada (NAA) · Hunter, cap. 5", "Deixa: \"Duas ervas destroem amizades.\"\nClique 1: fofoca. Clique 2: sarcasmo. Clique 3: o solo do eu.");
    T(s, "Duas ervas daninhas", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    [[I.whisper, "Fofoca", "“O difamador separa os maiores amigos.”", "Provérbios 16.28"], [I.cut, "Sarcasmo", "“Palavras precipitadas são como pontas de espada.”", "Provérbios 12.18"]].forEach(([ic, nome, v, r], i) => {
      const x = M + i * 6.1, n = i + 1;
      card(s, x, 2.0, 5.8, 3.0, `step${n}_card`);
      circleIcon(s, ic, x + 0.4, 2.35, 1.1, `step${n}`);
      T(s, nome, { x: x + 1.75, y: 2.35, w: 3.7, h: 1.1, fontSize: 34, bold: true, color: C.text2, valign: "middle", fontFace: HEAD, objectName: `step${n}_nome` });
      T(s, v, { x: x + 0.4, y: 3.6, w: 5.0, h: 0.9, fontSize: 22, italic: true, color: C.text1, valign: "top", objectName: `step${n}_verso` });
      T(s, r, { x: x + 0.4, y: 4.45, w: 5.0, h: 0.4, fontSize: 17, bold: true, color: C.accent2, objectName: `step${n}_ref` });
    });
    T(s, "Crescem no mesmo solo: o eu", { x: M, y: 5.4, w: CW, h: 0.9, fontSize: 32, italic: true, color: C.accent2, align: "center", valign: "middle", fontFace: HEAD, objectName: "step3_solo" });
  }

  // ================= ENVIO =================
  section("Envio");
  const LE = "ENVIO";
  master = "ESCURO";
  scripture(LE, [
    { text: "“...contemplarão a sua face, e na sua testa terão gravado o nome dele.", options: { breakLine: true } },
    { text: "Então já não haverá noite.", options: { bold: true, color: C.accent1 } },
    { text: "”" },
  ], "Apocalipse 22.4-5", "Deixa: \"O verdadeiro fim de todas as coisas é melhor.\"\nEco do slide 21 (\"E era noite\").", { dark: true, size: 38 });
  quote(LE, "Não existem pessoas comuns.", "C. S. Lewis", "Lewis, “O peso da glória” (sermão, 1941)", "Deixa: \"não existem pessoas comuns\".\nConferir a edição de O peso da glória antes de completar a fonte.", { size: 54 });
  {
    const s = slide("CLARO", LE, null, "Deixa: \"faça duas coisas\".\nFica na tela até a oração. Durante a oração, tecla B.");
    T(s, "Antes de sair", { x: M, y: 1.0, w: CW, h: 0.8, fontSize: 36, bold: true, color: C.text2, fontFace: HEAD, objectName: "titulo" });
    [["Um nome", "uma pessoa só"], ["Uma data", "esta semana, não “vamos marcar”"]].forEach(([a, b], i) => {
      const y = 2.2 + i * 1.95;
      card(s, M, y, CW, 1.6, "card" + i);
      T(s, a, { x: M + 0.5, y, w: 3.6, h: 1.0, fontSize: 40, bold: true, color: C.accent2, valign: "bottom", fontFace: HEAD, objectName: "item" + i });
      T(s, b, { x: M + 0.5, y: y + 1.0, w: 3.8, h: 0.5, fontSize: 18, italic: true, color: C.accent5, objectName: "glosa" + i });
      s.addShape(pres.shapes.LINE, { x: 5.0, y: y + 1.05, w: 7.1, h: 0, line: { color: C.accent1, width: 2 }, objectName: "linha" + i });
    });
  }
  {
    const s = slide(EST ? "LIMPO" : "CLARO", null, "Texto bíblico: Nova Almeida Atualizada © 2017 Sociedade Bíblica do Brasil. Todos os direitos reservados.", "Deixa: \"Amém\".\nFica na tela na saída.");
    if (EST) { if (KEEP.has(numero)) await marca(s); } else s.addImage({ path: FAROL, x: 9.0, y: 0.95, w: 5.6 * 720 / 996, h: 5.6, objectName: "farol", altText: "Farol da IP Esperança" });
    T(s, "Nesta semana, no grupo da igreja", { x: M, y: 1.6, w: 7.8, h: 0.5, fontSize: 18, bold: true, color: C.accent2, charSpacing: 2, objectName: "aviso_rotulo" });
    T(s, "Guia Feitos para Amizade,\npara usar em casa", { x: M, y: 2.15, w: 7.8, h: 1.6, fontSize: 38, bold: true, color: C.text2, fontFace: HEAD, valign: "top", objectName: "aviso" });
    T(s, "dez maneiras práticas de cultivar a amizade, perguntas e leituras", { x: M, y: 3.85, w: 7.8, h: 0.9, fontSize: 24, italic: true, color: C.text1, valign: "top", objectName: "aviso_glosa" });
    T(s, "Soli Deo Gloria", { x: M, y: 5.4, w: 7.8, h: 0.7, fontSize: 30, italic: true, color: C.accent2, fontFace: HEAD, objectName: "sdg" });
  }

  // Fecho da Parte 2: a pergunta que abre a Parte 3
  if (PARTE === 2) {
    master = "CLARO";
    const s = pres.addSlide({ masterName: EST ? "LIMPO" : "CLARO", sectionTitle: sec });
    s.addNotes("Deixa: \"E isso nos leva à última pergunta\".\nFica na tela até a oração; durante a oração, tecla B.");
    if (EST) await marca(s); else s.addImage({ path: FAROL, x: 9.0, y: 0.95, w: 5.6 * 720 / 996, h: 5.6, objectName: "farol", altText: "Farol da IP Esperança" });
    T(s, "NA PRÓXIMA AULA", { x: M, y: 2.0, w: 7.8, h: 0.5, fontSize: 18, bold: true, color: C.accent2, charSpacing: 3, objectName: "rotulo_proxima" });
    T(s, "O que fazer a partir de amanhã?", { x: M, y: 2.6, w: 7.8, h: 2.2, fontSize: 44, bold: true, color: C.text2, fontFace: HEAD, valign: "top", objectName: "proxima" });
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  const n = await addAnimations(OUT);
  console.log("ok", OUT, "slides com animação:", n);
}

main().catch((e) => { console.error(e); process.exit(1); });
