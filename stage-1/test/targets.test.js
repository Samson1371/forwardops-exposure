'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('net');
const { TOKENS: T, startReset } = require('./helpers');

/** Sends one raw HTTP/1.1 request and resolves with the status line and body. */
function rawRequest(base, target) {
  const { hostname, port } = new URL(base);
  return new Promise((resolve, reject) => {
    const socket = net.connect(Number(port), hostname, () => {
      socket.end(`GET ${target} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`);
    });
    let data = '';
    socket.setEncoding('utf8');
    socket.on('data', (chunk) => { data += chunk; });
    socket.on('end', () => {
      const [head, body] = data.split('\r\n\r\n');
      resolve({ statusLine: head.split('\r\n')[0], body });
    });
    socket.on('error', reject);
  });
}

test('malformed request targets get 404 and the service keeps serving (AC-1.17, AC-1.18)', async () => {
  const svc = await startReset();
  try {
    for (const target of ['//[', '//a:b@', '//:99999', '//[::1', '/%zz', '/deployments/%E0%A4%A']) {
      const res = await rawRequest(svc.base, target);
      assert.match(res.statusLine, /^HTTP\/1\.1 404 /, target);
      assert.equal(JSON.parse(res.body).error.code, 'not_found', target);
      assert.equal((await svc.get('/health')).status, 200, `health after ${target}`);
    }
  } finally { await svc.stop(); }
});

test('a leading // is a path, never a host (N1)', async () => {
  const svc = await startReset();
  try {
    const res = await rawRequest(svc.base, '//health');
    assert.match(res.statusLine, /^HTTP\/1\.1 200 /);
    assert.equal((await svc.get('/deployments/d1', T.ops)).status, 200);
  } finally { await svc.stop(); }
});

test('keys compare the normalized path: trailing slash and encoding replay (N2)', async () => {
  const svc = await startReset();
  try {
    const body = { package: 'p', version: '1.0.0', day: 0 };
    const first = await svc.request('POST', '/releases', { token: T.feed, key: 'n2', body });
    assert.equal(first.status, 201);
    assert.deepEqual(await svc.request('POST', '/releases/', { token: T.feed, key: 'n2', body }), first);
    assert.deepEqual(await svc.request('POST', '/%72eleases', { token: T.feed, key: 'n2', body }), first);
    const scan = { day: 0, packages: [] };
    const s1 = await svc.request('POST', '/deployments/d1/scans', { token: T.scanner, key: 'n2s', body: scan });
    assert.equal(s1.status, 200);
    assert.deepEqual(await svc.request('POST', '/deployments/%64%31/scans', { token: T.scanner, key: 'n2s', body: scan }), s1);
  } finally { await svc.stop(); }
});
