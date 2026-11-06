// Acrescenta entradas "Esmaecer" por clique aos objetos nomeados stepN_*
const fs = require("fs");
const JSZip = require("jszip");

function effect(ids, spid, nodeType) {
  const a = ids.next(), b = ids.next(), c = ids.next();
  return `<p:par><p:cTn id="${a}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${nodeType}">` +
    `<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +
    `<p:set><p:cBhvr><p:cTn id="${b}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>` +
    `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:to><p:strVal val="visible"/></p:to></p:set>` +
    `<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${c}" dur="400"/><p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect>` +
    `</p:childTnLst></p:cTn></p:par>`;
}

function timingXml(steps, shapeIds) {
  let n = 2;
  const ids = { next: () => ++n };
  let clicks = "";
  for (const spids of steps) {
    const outer = ids.next(), inner = ids.next();
    const effs = spids.map((id, i) => effect(ids, id, i === 0 ? "clickEffect" : "withEffect")).join("");
    clicks += `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>` +
      `<p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${effs}</p:childTnLst></p:cTn></p:par>` +
      `</p:childTnLst></p:cTn></p:par>`;
  }
  // bldP só para formas (p:sp); imagens não levam entrada no bldLst
  const bld = steps.flat().filter((id) => shapeIds.has(id)).map((id) => `<p:bldP spid="${id}" grpId="0" animBg="1"/>`).join("");
  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>` +
    `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${clicks}</p:childTnLst></p:cTn>` +
    `<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>` +
    `<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>` +
    `</p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>${bld}</p:bldLst></p:timing>`;
}

async function addAnimations(file) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  let count = 0;
  for (const name of Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))) {
    let xml = await zip.file(name).async("string");
    const byStep = new Map();
    const shapeIds = new Set();
    // cNvPr de formas (p:nvSpPr) e imagens (p:nvPicPr)
    const re = /<p:(nvSpPr|nvPicPr)>\s*<p:cNvPr\s+id="(\d+)"\s+name="step(\d+)_[^"]*"/g;
    let m;
    while ((m = re.exec(xml))) {
      const step = +m[3];
      if (!byStep.has(step)) byStep.set(step, []);
      byStep.get(step).push(m[2]);
      if (m[1] === "nvSpPr") shapeIds.add(m[2]);
    }
    if (!byStep.size) continue;
    const steps = [...byStep.keys()].sort((a, b) => a - b).map((k) => byStep.get(k));
    if (xml.includes("<p:timing")) throw new Error(name + " já tem timing");
    const t = timingXml(steps, shapeIds);
    if (xml.includes("</p:clrMapOvr>")) xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + t);
    else xml = xml.replace("</p:sld>", t + "</p:sld>");
    zip.file(name, xml);
    count++;
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  return count;
}

module.exports = { addAnimations };
