// Extrai das artes de divulgação as fotos, logos e fundos dos dois modelos de slides
// Uso: node prep_est.js <pasta com 3.webp, 5.webp e 6.webp>
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const SRC = process.argv[2];
const OUT = path.join(__dirname, "est");
fs.mkdirSync(OUT, { recursive: true });
const src = (n) => path.join(SRC, `${n}.webp`);
const out = (f) => path.join(OUT, f);
const W = 1920, H = 1080;

// Grão de filme, como nas artes
function grao(alpha) {
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const v = Math.random() < 0.5 ? 0 : 255;
    buf[i * 4] = buf[i * 4 + 1] = buf[i * 4 + 2] = v;
    buf[i * 4 + 3] = Math.floor(Math.random() * alpha);
  }
  return sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}
// Manchas suaves do papel
async function manchas(cor, alpha) {
  const w = 48, h = 27, buf = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    buf[i * 4] = cor[0]; buf[i * 4 + 1] = cor[1]; buf[i * 4 + 2] = cor[2];
    buf[i * 4 + 3] = Math.floor(Math.random() * alpha);
  }
  return sharp(buf, { raw: { width: w, height: h, channels: 4 } }).resize(W, H, { kernel: "cubic" }).blur(30).png().toBuffer();
}
const svg = (s) => Buffer.from(s);
const plano = (hex) => sharp({ create: { width: W, height: H, channels: 3, background: hex } });
// Logo: a luminância vira transparência, com cor sólida por cima
async function logo(arq, caixa, cor, claroSobreEscuro, baixo, alto, destino) {
  const { data, info } = await sharp(arq).extract(caixa).resize(caixa.width * 3, caixa.height * 3, { kernel: "lanczos3" }).greyscale().raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const l = data[i * info.channels];
    const a = claroSobreEscuro ? (l - baixo) / (alto - baixo) : (alto - l) / (alto - baixo);
    px[i * 4] = cor[0]; px[i * 4 + 1] = cor[1]; px[i * 4 + 2] = cor[2];
    px[i * 4 + 3] = Math.round(255 * Math.max(0, Math.min(1, a)));
  }
  await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ threshold: 5 }).png().toFile(out(destino));
}

(async () => {
  // ---------- Feitos para Amizade ----------
  const NAVY = "#202441";
  const foto = await sharp(src(3)).extract({ left: 0, top: 40, width: 1080, height: 608 }).resize(W, H, { kernel: "lanczos3" }).toBuffer();
  const degrade = svg(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset=".12" stop-color="${NAVY}" stop-opacity="0"/><stop offset=".46" stop-color="${NAVY}" stop-opacity=".78"/><stop offset=".68" stop-color="${NAVY}" stop-opacity="1"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
  await sharp(foto).composite([{ input: degrade }, { input: await grao(26) }]).jpeg({ quality: 82 }).toFile(out("feitos-capa.jpg"));
  const veu = svg(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${NAVY}" fill-opacity=".84"/></svg>`);
  await sharp(foto).blur(2).composite([{ input: veu }, { input: await grao(26) }]).jpeg({ quality: 82 }).toFile(out("feitos-escuro.jpg"));
  const fantasma = svg(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><text x="${W + 40}" y="${H - 60}" text-anchor="end" font-family="Bodoni MT" font-weight="bold" font-style="italic" font-size="430" fill="none" stroke="#ffffff" stroke-opacity=".07" stroke-width="2">Amizade</text></svg>`);
  await plano(NAVY).composite([{ input: fantasma }, { input: await grao(26) }]).jpeg({ quality: 82 }).toFile(out("feitos-claro.jpg"));
  const titulo = svg(`<svg width="2200" height="300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2=".35"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3c3cb"/><stop offset=".55" stop-color="#f6f6f8"/><stop offset=".8" stop-color="#b6b6c0"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><text x="1100" y="215" text-anchor="middle" font-family="Bodoni MT" font-weight="bold" font-style="italic" font-size="215" fill="url(#g)">Feitos para Amizade</text></svg>`);
  await sharp(titulo).trim({ threshold: 5 }).png().toFile(out("feitos-titulo.png"));
  await logo(src(3), { left: 440, top: 1485, width: 200, height: 145 }, [255, 255, 255], true, 70, 200, "feitos-logo.png");

  // ---------- Um Reino de Amigos ----------
  const faixas = [199, 476, 757];
  for (let i = 0; i < 3; i++) {
    await sharp(src(5)).extract({ left: 111, top: faixas[i] + 2, width: 857, height: 253 }).resize(1714, 506, { kernel: "lanczos3" }).jpeg({ quality: 86 }).toFile(out(`reino-faixa${i + 1}.jpg`));
  }
  await plano("#ECEBE5").composite([{ input: await manchas([255, 255, 252], 60) }, { input: await manchas([205, 200, 188], 26) }, { input: await grao(22) }]).jpeg({ quality: 82 }).toFile(out("reino-claro.jpg"));
  await plano("#3A3631").composite([{ input: await manchas([92, 84, 74], 50) }, { input: await grao(24) }]).jpeg({ quality: 82 }).toFile(out("reino-escuro.jpg"));
  await logo(src(6), { left: 815, top: 940, width: 290, height: 95 }, [74, 68, 62], false, 90, 205, "reino-logos.png");

  for (const f of fs.readdirSync(OUT)) {
    const m = await sharp(out(f)).metadata();
    console.log(f, m.width, m.height, Math.round(fs.statSync(out(f)).size / 1024) + " KB");
  }
})();
