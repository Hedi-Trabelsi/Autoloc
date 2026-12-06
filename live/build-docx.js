// Builds a new .docx = original doc + one Swagger test screenshot per method.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = 'C:/Users/pc/IdeaProjects/autoloc';
const SRC = path.join(ROOT, 'Atelier Keywords - Hedi Trabelsi.docx');
const OUT = path.join(ROOT, 'Atelier Keywords - Hedi Trabelsi (tests Swagger).docx');
const WORK = 'C:/Users/pc/IdeaProjects/autoloc/live/out/docx-build';
const SW = path.join(ROOT, 'live/out/sw');

const labels = {
  m01: 'GET /vehicules/recupererVehiculesParMarque/Renault',
  m02: 'GET /vehicules/recupererVehiculesParCategorie/SUV',
  m03: 'GET /agences/recupererAgencesParVille/Tunis',
  m04: 'GET /vehicules/recupererVehiculesParMarqueContenant/eu',
  m05: 'GET /vehicules/recupererVehiculesParModeleCommencantPar/C',
  m06: 'GET /agences/recupererAgencesParNomFinissantPar/e',
  m07: 'GET /vehicules/recupererVehiculesTarifSuperieurA/100',
  m08: 'GET /vehicules/recupererVehiculesTarifInferieurA/50',
  m09: 'GET /vehicules/recupererVehiculesTarifSuperieurOuEgalA/80',
  m10: 'GET /vehicules/recupererVehiculesParMarqueEtStatut/Renault/DISPONIBLE',
  m11: 'GET /vehicules/recupererVehiculesParCategories?categories=SUV&categories=BERLINE',
  m12: 'GET /vehicules/recupererVehiculesParMarqueEtTarifInferieurA/Peugeot/100',
  m13: 'GET /reservations/recupererReservationsDateDebutApres/2026-11-15',
  m14: 'GET /reservations/recupererReservationsDateFinAvant/2026-11-20',
  m15: 'GET /maintenances/recupererMaintenancesDateFinEntre/2026-11-15/2026-11-30',
  m16: 'GET /vehicules/recupererVehiculesDisponiblesTriesParTarifAsc',
  m17: 'GET /vehicules/recupererVehiculesTriesParTarifDesc',
};
const ids = Object.keys(labels);

// 1. fresh extraction of the original package
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(WORK, { recursive: true });
execFileSync('unzip', ['-q', SRC, '-d', WORK]);

const docPath = path.join(WORK, 'word/document.xml');
const relsPath = path.join(WORK, 'word/_rels/document.xml.rels');
let xml = fs.readFileSync(docPath, 'utf8');
let rels = fs.readFileSync(relsPath, 'utf8');

// 2. find each method's controller exposition paragraph (17 expected, in doc order)
const expos = [];
let p = 0;
while ((p = xml.indexOf('Exposition avec', p)) !== -1) { expos.push(p); p += 1; }
console.log('exposition paragraphs found:', expos.length);
if (expos.length !== ids.length) throw new Error('expected ' + ids.length + ' exposition paragraphs');

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

function captionPara(text) {
  return '<w:p><w:pPr><w:keepNext/><w:spacing w:after="120" w:before="240" w:line="276"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:cs="Calibri" w:eastAsia="Calibri" w:hAnsi="Calibri"/><w:b/><w:bCs/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr><w:t xml:space="preserve">' + esc(text) + '</w:t></w:r></w:p>';
}

function imagePara(rid, did, cx, cy) {
  return '<w:p><w:pPr><w:spacing w:after="220" w:before="100"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:effectExtent t="0" r="0" b="0" l="0"/><wp:docPr id="' + did + '" name=""/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="" descr=""/><pic:cNvPicPr><a:picLocks noChangeAspect="1" noChangeArrowheads="1"/></pic:cNvPicPr></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + rid + '" cstate="none"/><a:srcRect/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr bwMode="auto"><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
}

// 3. add media + relationships, remember new rIds
const usedRel = new Set([...rels.matchAll(/Id="rId(\d+)"/g)].map(m => +m[1]));
let nextRel = Math.max(...usedRel) + 1;
const usedDoc = new Set([...xml.matchAll(/wp:docPr id="(\d+)"/g)].map(m => +m[1]));
let nextDoc = Math.max(...usedDoc) + 1;
const MAX_CX = 5400675; // 5.9 in, same width as the existing captures
const MAX_CY = 7772400; // 8.5 in, keeps the capture on one page
const newImages = [];
for (let i = 0; i < ids.length; i++) {
  const id = ids[i];
  const src = path.join(SW, id + '.png');
  const name = 'image' + (52 + i) + '.png';
  fs.copyFileSync(src, path.join(WORK, 'word/media', name));
  const rid = 'rId' + (nextRel++);
  rels = rels.replace('</Relationships>', '<Relationship Id="' + rid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + name + '"/></Relationships>');
  const { w, h } = pngSize(src);
  let cx = MAX_CX;
  let cy = Math.round(cx * h / w);
  if (cy > MAX_CY) { cy = MAX_CY; cx = Math.round(cy * w / h); }
  newImages.push({ id, rid, did: nextDoc++, cx, cy });
}

// 4. insert caption + screenshot after each method's 3rd (controller) capture
//    do it from the end so earlier indices stay valid
for (let i = ids.length - 1; i >= 0; i--) {
  const start = expos[i];
  const embed = xml.indexOf('r:embed="', start);
  if (embed === -1) throw new Error('no image after exposition ' + i);
  const pEnd = xml.indexOf('</w:p>', embed) + '</w:p>'.length;
  if (pEnd < 6) throw new Error('bad paragraph end ' + i);
  const img = newImages[i];
  const block = captionPara("Test de l'API avec Swagger : " + labels[ids[i]] + ' — réponse HTTP 200.') +
    imagePara(img.rid, img.did, img.cx, img.cy);
  xml = xml.slice(0, pEnd) + block + xml.slice(pEnd);
}

fs.writeFileSync(docPath, xml, 'utf8');
fs.writeFileSync(relsPath, rels, 'utf8');

// 5. rezip, keeping [Content_Types].xml first
fs.rmSync(OUT, { force: true });
const entries = fs.readdirSync(WORK);
const ordered = ['[Content_Types].xml'].concat(entries.filter(e => e !== '[Content_Types].xml'));
execFileSync('zip', ['-q', '-X', '-r', OUT, ...ordered], { cwd: WORK });
console.log('written', OUT, (fs.statSync(OUT).size / 1024 / 1024).toFixed(1) + ' MB');
console.log('images added:', newImages.length, 'docPr ids', newImages[0].did, '..', newImages[newImages.length - 1].did);
