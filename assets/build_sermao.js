/* Gera o DOCX do sermão (layout IPE) a partir do markdown do projeto.
 * Uso: node build_sermao.js <entrada.md> <saida.docx> "<TÍTULO CABEÇALHO>"
 * Variáveis: BODY_SIZE (meios-pontos, padrão 23); MODE=esboco (capa de
 * "Esboço em tópicos").
 * Marcações extras (esboço em tópicos, como em Um Reino de Amigos):
 *   :::coord ... :::            quadro COORDENADAS
 *   ## Título {8 min}           minutagem à direita do título
 *   1. item  /  "   - subitem"  lista numerada e subitens
 *   > **→ O nó volta:** ...     caixa do nó
 */
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, LevelFormat, BorderStyle, WidthType, ShadingType,
  PageNumber, TabStopType, LineRuleType, Header, Footer, FootnoteReferenceRun
} = require('docx');

const NAVY = "252544", GOLD = "C8955B", GOLDDK = "9C6F3D", PARCH = "F4F1EA",
      PALEGOLD = "FBF4E9", SUBT = "E6DFD2", INK = "2B2B33";
const DISPLAY = "Constantia", BODY = "Cambria", HEB = "Times New Roman";
const CW = 8666;

const [,, IN, OUT, HEADER_TXT] = process.argv;
const md = fs.readFileSync(IN, 'utf8');
const [mainPart, notesPart] = md.split(/\n## Notas\n/);

// ---------- notas ----------
const notes = {};
(notesPart || '').split(/\n(?=\[\^\d+\]:)/).forEach(chunk => {
  const m = chunk.match(/^\[\^(\d+)\]:\s*([\s\S]*)$/);
  if (m) notes[m[1]] = m[2].replace(/\s+/g, ' ').trim();
});

// ---------- runs inline ----------
const HEBRE = /[֐-׿][֐-׿\s]*[֐-׿]|[֐-׿]/g;
function textRuns(text, base) {
  // separa trechos hebraicos
  const out = []; let last = 0; let m;
  HEBRE.lastIndex = 0;
  while ((m = HEBRE.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ ...base, text: text.slice(last, m.index) }));
    out.push(new TextRun({ ...base, text: m[0], font: HEB, rightToLeft: true }));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(new TextRun({ ...base, text: text.slice(last) }));
  return out;
}
function inline(text, base, ctx = {}) {
  // tokens: ***x***, **x**, *x*, [^n]
  const runs = [];
  const re = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[\^\d+\])/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) runs.push(...textRuns(text.slice(last, m.index), base));
    const t = m[0];
    if (t.startsWith('[^')) {
      const n = parseInt(t.slice(2, -1), 10);
      if (ctx.noFoot) { /* ignora */ } else { runs.push(new FootnoteReferenceRun(n)); ctx.used && ctx.used.add(n); }
    } else if (t.startsWith('***')) runs.push(...textRuns(t.slice(3, -3), { ...base, bold: true, italics: true }));
    else if (t.startsWith('**')) runs.push(...textRuns(t.slice(2, -2), { ...base, bold: true, ...(ctx.boldColor ? { color: ctx.boldColor } : {}) }));
    else runs.push(...textRuns(t.slice(1, -1), { ...base, italics: !base.italics }));
    last = m.index + t.length;
  }
  if (last < text.length) runs.push(...textRuns(text.slice(last), base));
  return runs;
}

const used = new Set();
const B = { font: BODY, size: Number(process.env.BODY_SIZE || 23), color: INK };
function para(text, opts = {}) {
  return new Paragraph({
    spacing: { after: opts.after ?? 150, line: 300, lineRule: LineRuleType.AUTO },
    indent: opts.indent,
    numbering: opts.numbering,
    alignment: opts.align ?? AlignmentType.LEFT,
    children: inline(text, { ...B, ...(opts.base || {}) }, { used })
  });
}
function gap(size = 120) { return new Paragraph({ spacing: { after: size }, children: [] }); }

function box(children, fill, leftColor, leftSize) {
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
    rows: [new TableRow({ children: [new TableCell({
      width: { size: CW, type: WidthType.DXA },
      shading: { fill, type: ShadingType.CLEAR },
      margins: { top: 110, bottom: 110, left: 260, right: 200 },
      borders: {
        top: { style: BorderStyle.NONE, size: 0, color: fill }, bottom: { style: BorderStyle.NONE, size: 0, color: fill },
        right: { style: BorderStyle.NONE, size: 0, color: fill },
        left: { style: BorderStyle.SINGLE, size: leftSize, color: leftColor }
      },
      children
    })] })]
  });
}
// bloco bíblico: referência (dourado, caixa alta) + texto itálico marinho
function biblia(ref, textParas) {
  const kids = [];
  if (ref) kids.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: ref.toUpperCase(), font: DISPLAY, size: 17, bold: true, color: GOLDDK, characterSpacing: 30 })] }));
  textParas.forEach((t, i) => kids.push(new Paragraph({
    spacing: { after: i === textParas.length - 1 ? 0 : 70, line: 288, lineRule: LineRuleType.AUTO },
    children: inline(t, { font: BODY, size: 23, italics: true, color: NAVY }, { used })
  })));
  return [box(kids, "FFFFFF", GOLD, 14), gap(150)];
}
function citacao(textParas) {
  const kids = textParas.map((t, i) => new Paragraph({
    spacing: { after: i === textParas.length - 1 ? 0 : 60, line: 288, lineRule: LineRuleType.AUTO },
    children: inline(t, { font: BODY, size: 22, italics: false, color: INK }, { used })
  }));
  return [box(kids, PARCH, GOLDDK, 8), gap(150)];
}
function destaque(text) {
  const kids = [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0, line: 300, lineRule: LineRuleType.AUTO },
    children: inline(text.replace(/^\*\*|\*\*$/g, ''), { font: DISPLAY, size: 28, bold: true, color: NAVY }, { used }) })];
  return [box(kids, PALEGOLD, GOLD, 18), gap(160)];
}
function h2(text) {
  const mm = text.match(/^(.*?)\s*\{([^}]+)\}\s*$/);
  const kids = inline(mm ? mm[1] : text, { font: DISPLAY, size: 30, bold: true, color: NAVY }, { used });
  if (mm) kids.push(new TextRun({ text: "  " + mm[2], font: DISPLAY, size: 20, bold: false, color: GOLDDK }));
  return new Paragraph({ keepNext: true, spacing: { before: 320, after: 140 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 4 } },
    children: kids });
}
function coord(textParas) {
  const kids = [new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: "COORDENADAS", font: DISPLAY, size: 18, bold: true, color: GOLDDK, characterSpacing: 40 })] })];
  textParas.forEach((t, i) => kids.push(new Paragraph({ spacing: { after: i === textParas.length - 1 ? 0 : 100, line: 276, lineRule: LineRuleType.AUTO },
    children: inline(t, { font: BODY, size: 21, color: INK }, { used, boldColor: NAVY }) })));
  return [box(kids, PARCH, NAVY, 18), gap(200)];
}
function no(text) {
  const kids = [new Paragraph({ spacing: { after: 0, line: 288, lineRule: LineRuleType.AUTO },
    children: inline(text, { font: BODY, size: 22, color: NAVY }, { used, boldColor: NAVY }) })];
  return [gap(60), box(kids, PALEGOLD, NAVY, 14), gap(180)];
}
function h3(text) {
  return new Paragraph({ keepNext: true, spacing: { before: 220, after: 100 },
    children: inline(text, { font: DISPLAY, size: 25, bold: true, color: NAVY }, { used }) });
}
function ornament() {
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 200 },
    children: [new TextRun({ text: "✦", font: DISPLAY, size: 20, color: GOLD })] });
}

// ---------- capa ----------
const lines = mainPart.split('\n');
let title = '', subtitle = '', meta = [];
let i = 0;
for (; i < lines.length; i++) {
  const l = lines[i];
  if (l.startsWith('# ')) title = l.slice(2).trim();
  else if (/^\*[^*].*\*$/.test(l.trim()) && !subtitle) subtitle = l.trim().slice(1, -1);
  else if (l.startsWith('**Texto**') || l.startsWith('**Ocasião**') || l.startsWith('**Ideia central**')) {
    let s = l; while (lines[i + 1] && lines[i + 1].trim() !== '' && !lines[i + 1].startsWith('**')) { s += ' ' + lines[++i].trim(); } meta.push(s);
  }
  else if (l.trim() === '---') { i++; break; }
}
const cover = [
  gap(2600),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: "IGREJA PRESBITERIANA ESPERANÇA", font: DISPLAY, size: 18, color: GOLDDK, characterSpacing: 60 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: title, font: DISPLAY, size: 56, bold: true, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: GOLD, space: 1 } }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 120 }, children: [new TextRun({ text: "Isaías 64.1-9", font: DISPLAY, size: 30, color: NAVY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: subtitle, font: BODY, size: 22, italics: true, color: GOLDDK })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: process.env.MODE === 'esboco' ? 120 : 600 }, children: [new TextRun({ text: "29 de novembro de 2026", font: BODY, size: 22, color: INK })] }),
  ...(process.env.MODE === 'esboco' ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 }, children: [new TextRun({ text: "Esboço em tópicos, com notas de rodapé", font: BODY, size: 20, italics: true, color: GOLDDK })] })] : []),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: "IDEIA CENTRAL", font: DISPLAY, size: 16, bold: true, color: GOLDDK, characterSpacing: 50 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Você precisa que Deus rasgue os céus, e deveria tremer com isso.", font: DISPLAY, size: 26, italics: true, color: NAVY })] }),
];

// ---------- corpo ----------
const children = [];
// metadados (página 2)
meta.forEach(m => children.push(para(m, { after: 80, base: { size: 21 } })));
children.push(gap(120));

function flushQuote(qlines) {
  const raw = qlines.map(x => x.replace(/^>\s?/, ''));
  let ref = null;
  if (raw.length && /^—\s/.test(raw[raw.length - 1].trim())) { ref = raw.pop().trim().replace(/^—\s*/, ''); }
  const nonEmpty = raw.filter(x => x.trim() !== '');
  if (!ref && /^\*\*→/.test((nonEmpty[0] || '').trim())) return no(nonEmpty.map(x => x.trim()).join(' '));
  if (!ref && nonEmpty.length === 1 && /^\*\*.*\*\*$/.test(nonEmpty[0].trim())) return destaque(nonEmpty[0].trim());
  const poem = nonEmpty.length >= 3 && nonEmpty.every(x => x.length < 60);
  // agrupa parágrafos (linha vazia separa)
  let paras = [];
  if (poem) paras = nonEmpty;
  else { let cur = ''; raw.forEach(x => { if (x.trim() === '') { if (cur) paras.push(cur); cur = ''; } else cur += (cur ? ' ' : '') + x.trim(); }); if (cur) paras.push(cur); }
  if (ref || /^[¹²³⁴⁵⁶⁷⁸⁹⁰]/.test(paras[0] || '')) return biblia(ref || '', paras);
  return citacoes(paras);
}
function citacoes(p) { return citacao(p); }

let bufPara = [], bufQuote = [], firstLeitura = true, numInst = 0, numOpen = false;
function flushPara() {
  if (!bufPara.length) return;
  const t = bufPara.join(' ').trim(); bufPara = [];
  if (!t) return;
  const lm = t.match(/^\*\*Leitura\*\*:\s*(.*)$/);
  if (lm) { children.push(new Paragraph({ spacing: { before: 120, after: 80 }, children: [new TextRun({ text: "LEITURA · " + lm[1].toUpperCase(), font: DISPLAY, size: 18, bold: true, color: GOLDDK, characterSpacing: 30 })] })); return; }
  if (/^\*Rascunho/.test(t)) return; // nota de trabalho não vai ao documento final
  children.push(para(t));
}
for (; i < lines.length; i++) {
  const l = lines[i];
  if (l.startsWith('>')) { flushPara(); bufQuote.push(l); continue; }
  if (bufQuote.length) { children.push(...flushQuote(bufQuote)); bufQuote = []; }
  if (l.trim() === '') { flushPara(); continue; }
  if (l.trim() === '---') { flushPara(); children.push(ornament()); continue; }
  if (l.trim() === ':::coord') {
    flushPara(); const cl = [];
    while (i + 1 < lines.length && lines[i + 1].trim() !== ':::') cl.push(lines[++i]);
    i++;
    const cp = []; let cur = '';
    cl.forEach(x => { if (x.trim() === '') { if (cur) cp.push(cur); cur = ''; } else cur += (cur ? ' ' : '') + x.trim(); });
    if (cur) cp.push(cur);
    children.push(...coord(cp)); continue;
  }
  if (l.startsWith('## ')) { flushPara(); numOpen = false; children.push(h2(l.slice(3).trim())); continue; }
  if (l.startsWith('### ')) { flushPara(); numOpen = false; children.push(h3(l.slice(4).trim())); continue; }
  const nl = l.match(/^(\d+)\.\s+(.*)$/);
  if (nl) {
    flushPara();
    if (!numOpen) { numInst++; numOpen = true; }
    let t = nl[2]; while (lines[i + 1] && /^\s{2,}\S/.test(lines[i + 1]) && !/^\s*- /.test(lines[i + 1])) t += ' ' + lines[++i].trim();
    children.push(para(t, { after: 90, numbering: { reference: "num", level: 0, instance: numInst } }));
    continue;
  }
  const bl = l.match(/^(\s*)- (.*)$/);
  if (bl) {
    flushPara();
    const lvl = bl[1].length >= 3 ? 1 : 0;
    let t = bl[2]; while (lines[i + 1] && /^\s{2,}\S/.test(lines[i + 1]) && !/^\s*- /.test(lines[i + 1])) t += ' ' + lines[++i].trim();
    children.push(para(t, { after: 90, numbering: { reference: "bul", level: lvl } }));
    continue;
  }
  bufPara.push(l.trim());
}
flushPara(); if (bufQuote.length) children.push(...flushQuote(bufQuote));
children.push(ornament());
children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200 }, children: [new TextRun({ text: "Soli Deo Gloria", font: DISPLAY, size: 26, italics: true, color: GOLDDK })] }));

// ---------- notas de rodapé ----------
const footnotes = {};
Object.keys(notes).forEach(k => {
  const t = notes[k];
  const lm = t.match(/^\*\*([^*]+)\*\*\s*([\s\S]*)$/);
  const runs = [];
  const fb = { font: BODY, size: 18, color: INK };
  // múltiplos rótulos em negrito dentro da nota ficam marinho
  runs.push(...inline(t, fb, { noFoot: true, boldColor: NAVY }));
  footnotes[k] = { children: [new Paragraph({ spacing: { after: 40, line: 240, lineRule: LineRuleType.AUTO }, children: runs })] };
});

const doc = new Document({
  creator: "Rev. Allan Acioly — Igreja Presbiteriana Esperança",
  title: title + " — Isaías 64.1-9",
  styles: { default: { document: { run: { font: BODY, size: 23, color: INK } } } },
  footnotes,
  numbering: { config: [
    { reference: "bul", levels: [
      { level: 0, format: LevelFormat.BULLET, text: "—", alignment: AlignmentType.LEFT, style: { run: { color: GOLD }, paragraph: { indent: { left: 460, hanging: 280 } } } },
      { level: 1, format: LevelFormat.BULLET, text: "·", alignment: AlignmentType.LEFT, style: { run: { color: GOLDDK, bold: true }, paragraph: { indent: { left: 920, hanging: 260 } } } }] },
    { reference: "num", levels: [
      { level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { run: { color: GOLDDK, bold: true, font: DISPLAY }, paragraph: { indent: { left: 460, hanging: 340 } } } }] }] },
  sections: [
    { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1620, right: 1620 } } },
      children: cover },
    { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1620, right: 1620, header: 720, footer: 600 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: SUBT, space: 4 } },
        children: [new TextRun({ text: HEADER_TXT, font: DISPLAY, size: 14, color: GOLDDK, characterSpacing: 30 })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 4, color: SUBT, space: 4 } },
        tabStops: [{ type: TabStopType.CENTER, position: CW / 2 }, { type: TabStopType.RIGHT, position: CW }],
        children: [ new TextRun({ text: "Igreja Presbiteriana Esperança", font: BODY, size: 16, color: INK }),
          new TextRun({ text: "\tSoli Deo Gloria\t", font: DISPLAY, size: 15, italics: true, color: GOLDDK }),
          new TextRun({ children: [PageNumber.CURRENT], font: BODY, size: 16, color: INK }) ] })] }) },
      children }
  ]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(OUT, buf);
  const defined = Object.keys(notes).map(Number).sort((a, b) => a - b);
  const missing = defined.filter(n => !used.has(n));
  const undefinedRefs = [...used].filter(n => !notes[n]);
  console.log("OK", OUT, buf.length, "bytes; notas definidas:", defined.length, "usadas:", used.size, "órfãs:", missing, "sem definição:", undefinedRefs);
});
