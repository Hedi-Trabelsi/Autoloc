// Drives Swagger UI in headless Chrome via CDP and captures one
// "Try it out" + 200 response screenshot per tested method.
const fs = require('fs');
const path = require('path');
const { mk, sleep, evalJs } = require('./cdp.js');

const OUT = 'C:/Users/pc/IdeaProjects/autoloc/live/out/sw';
const BASE = 'http://localhost:8081/swagger-ui/index.html';

const tests = [
  { id: 'm01', op: 'operations-vehicule-controller-getVehiculesByMarque', params: { marque: 'Renault' } },
  { id: 'm02', op: 'operations-vehicule-controller-getVehiculesByCategorie', params: { categorie: 'SUV' } },
  { id: 'm03', op: 'operations-agence-controller-getAgencesByVille', params: { ville: 'Tunis' } },
  { id: 'm04', op: 'operations-vehicule-controller-getVehiculesByMarqueContaining', params: { marque: 'eu' } },
  { id: 'm05', op: 'operations-vehicule-controller-getVehiculesByModeleStartingWith', params: { modele: 'C' } },
  { id: 'm06', op: 'operations-agence-controller-getAgencesByNomEndingWith', params: { nom: 'e' } },
  { id: 'm07', op: 'operations-vehicule-controller-getVehiculesByTarifGreaterThan', params: { tarif: '100' } },
  { id: 'm08', op: 'operations-vehicule-controller-getVehiculesByTarifLessThan', params: { tarif: '50' } },
  { id: 'm09', op: 'operations-vehicule-controller-getVehiculesByTarifGreaterThanEqual', params: { tarif: '80' } },
  { id: 'm10', op: 'operations-vehicule-controller-getVehiculesByMarqueAndStatut', params: { marque: 'Renault', statut: 'DISPONIBLE' } },
  { id: 'm11', op: 'operations-vehicule-controller-getVehiculesByCategories', params: { categories: ['SUV', 'BERLINE'] } },
  { id: 'm12', op: 'operations-vehicule-controller-getVehiculesByMarqueAndTarifLessThan', params: { marque: 'Peugeot', tarif: '100' } },
  { id: 'm13', op: 'operations-reservation-controller-getReservationsByDateDebutAfter', params: { date: '2026-11-15' } },
  { id: 'm14', op: 'operations-reservation-controller-getReservationsByDateFinBefore', params: { date: '2026-11-20' } },
  { id: 'm15', op: 'operations-maintenance-controller-getMaintenancesByDateFinBetween', params: { dateDebut: '2026-11-15', dateFin: '2026-11-30' } },
  { id: 'm16', op: 'operations-vehicule-controller-getVehiculesDisponiblesTriesParTarifAsc', params: {} },
  { id: 'm17', op: 'operations-vehicule-controller-getVehiculesTriesParTarifDesc', params: {} },
];

async function connect() {
  const list = await (await fetch('http://127.0.0.1:9222/json')).json();
  const target = list.find(t => t.type === 'page' && t.url.includes('swagger'));
  if (!target) throw new Error('no swagger page');
  return new Promise((res, rej) => {
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    ws.onopen = () => res(ws);
    ws.onerror = rej;
  });
}

async function jsClick(send, sel) {
  const ok = await evalJs(send, `(() => { const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; e.click(); return true; })()`);
  if (!ok) throw new Error('missing element: ' + sel);
}

async function realClick(send, opSel) {
  const sel = opSel + ' .execute';
  for (let attempt = 0; attempt < 3; attempt++) {
    await evalJs(send, `(() => { const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return false; e.scrollIntoView({block:'center'}); return true; })()`);
    await sleep(450);
    const p = JSON.parse(await evalJs(send, `(() => { const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return JSON.stringify({err:'missing'}); const b=e.getBoundingClientRect(); const x=b.x+b.width/2, y=b.y+b.height/2; const at=document.elementFromPoint(x,y); return JSON.stringify({x,y,hit:!!at && (at===e || e.contains(at)), at: at?at.tagName+'.'+at.className:null}); })()`));
    if (p.err) throw new Error('missing element: ' + sel);
    if (!p.hit) { console.log('      click miss, retry:', p.at); continue; }
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await sleep(700);
    const started = await evalJs(send, `(() => { const b=document.querySelector(${JSON.stringify(opSel)}); return !!(b && b.querySelector('.live-responses-table')); })()`);
    if (started) return;
    console.log('      execute did not start, retry');
  }
  throw new Error('could not click/execute: ' + sel);
}

async function setParams(send, opSel, params) {
  for (const [name, v] of Object.entries(params)) {
    const expr = `(() => {
      const row = document.querySelector(${JSON.stringify(opSel)} + ' tr[data-param-name="' + ${JSON.stringify(name)} + '"]');
      if (!row) return 'no-row';
      const sel = row.querySelector('select');
      if (sel) {
        if (${Array.isArray(v)}) {
          for (const o of sel.options) o.selected = ${JSON.stringify(Array.isArray(v) ? v : [])}.includes(o.value);
        } else {
          const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
          set.call(sel, ${JSON.stringify(v)});
        }
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        return 'select:' + [...sel.selectedOptions].map(o => o.value).join(',');
      }
      const inp = row.querySelector('input, textarea');
      if (!inp) return 'no-input';
      const proto = inp.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const set = Object.getOwnPropertyDescriptor(proto, 'value').set;
      set.call(inp, ${JSON.stringify(v)});
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return 'input:' + inp.value;
    })()`;
    const res = await evalJs(send, expr);
    console.log(`      param ${name} -> ${res}`);
  }
}

async function wait200(send, opSel) {
  for (let i = 0; i < 150; i++) {
    const s = await evalJs(send, `(() => { const b=document.querySelector(${JSON.stringify(opSel)}); if(!b) return ''; const vals=[...b.querySelectorAll('.live-responses-table .response-col_status')].map(e=>e.innerText.trim()); return vals.includes('200') ? '200' : (vals.filter(v=>v && v!=='Code').join(',') || ''); })()`);
    if (s === '200') return true;
    await sleep(100);
  }
  return false;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ws = await connect();
  const { send } = mk(ws);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: BASE });
  for (let i = 0; i < 80; i++) {
    const n = await evalJs(send, `document.querySelectorAll('.opblock').length`).catch(() => 0);
    if (n > 60) break;
    await sleep(250);
  }
  await sleep(1200);
  console.log('swagger ready, opblocks =', await evalJs(send, `document.querySelectorAll('.opblock').length`));

  for (const t of tests) {
    const opSel = '#' + t.op;
    console.log(t.id, t.op);
    await jsClick(send, opSel + ' .opblock-summary-control');
    await sleep(600);
    const expanded = await evalJs(send, `document.querySelector(${JSON.stringify(opSel)} + ' .opblock-summary-control').getAttribute('aria-expanded')`);
    if (expanded !== 'true') { await jsClick(send, opSel + ' .opblock-summary-control'); await sleep(600); }

    await jsClick(send, opSel + ' .try-out__btn');
    await sleep(700);

    await setParams(send, opSel, t.params);
    await sleep(400);

    await realClick(send, opSel);
    const ok = await wait200(send, opSel);
    if (!ok) {
      const txt = await evalJs(send, `(() => document.querySelector(${JSON.stringify(opSel)}).innerText.slice(-400))()`);
      throw new Error(t.id + ' did not return 200. Tail: ' + txt);
    }
    console.log('      200 OK');
    await sleep(700);

    await evalJs(send, `(() => { const b=document.querySelector(${JSON.stringify(opSel)}); for (const e of b.querySelectorAll('.live-responses-table pre, .live-responses-table .highlight-code')) { e.style.maxHeight='none'; e.style.height='auto'; e.style.overflow='visible'; } return true; })()`);
    await sleep(250);
    await evalJs(send, `(() => { const b=document.querySelector(${JSON.stringify(opSel)}); for (const h of b.querySelectorAll('.responses-inner h4')) if (h.textContent.trim() === 'Responses') h.style.display='none'; for (const e of b.querySelectorAll('.responses-inner > .responses-table:not(.live-responses-table)')) e.style.display='none'; return true; })()`);
    await sleep(250);

    const rect = JSON.parse(await evalJs(send, `(() => { const o=document.querySelector(${JSON.stringify(opSel)}); const r=o.getBoundingClientRect(); return JSON.stringify({x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}); })()`));
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: rect.x, y: rect.y, width: rect.w, height: rect.h, scale: 1.5 } });
    const file = path.join(OUT, t.id + '.png');
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log('      saved', file, `${Math.round(rect.w)}x${Math.round(rect.h)}`);

    await jsClick(send, opSel + ' .try-out__btn.cancel');
    await sleep(350);
    await jsClick(send, opSel + ' .opblock-summary-control');
    await sleep(450);
  }
  console.log('ALL DONE');
  process.exit(0);
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
