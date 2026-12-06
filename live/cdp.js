// Minimal Chrome DevTools Protocol driver (Node 22, global WebSocket/fetch).
const fs = require('fs');

async function pageWs(url) {
  const list = await (await fetch('http://127.0.0.1:9222/json')).json();
  let target = list.find(t => t.type === 'page');
  if (url) {
    const r = await fetch('http://127.0.0.1:9222/json/new?' + encodeURIComponent(url), { method: 'PUT' });
    target = await r.json();
  }
  return new Promise((res, rej) => {
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    ws.onopen = () => res(ws);
    ws.onerror = rej;
  });
}

function mk(ws) {
  let id = 0;
  const pending = new Map();
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, { res, rej });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  return { send };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function evalJs(send, expression, awaitPromise = true) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
}

module.exports = { pageWs, mk, sleep, evalJs };
