'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startReset } = require('./helpers');

const release = (svc, pkg, version, requires, day = 0, ecosystem = 'wren') => svc.post('/releases', T.feed, {
  ecosystem, package: pkg, version, day, ...(requires === undefined ? {} : { requires }),
});
const scan = (svc, dep, packages, day) => svc.post(`/deployments/${dep}/scans`, T.scanner, {
  day, packages: Object.entries(packages).map(([pkg, version]) => ({ ecosystem: 'wren', package: pkg, version })),
});
const need = (pkg, introduced, fixed) => ({ package: pkg, range: { introduced, fixed } });

test('a release shows what it requires, as given, and [] when nothing', async () => {
  const svc = await startReset();
  try {
    const plain = await release(svc, 'libz', '1.0.0');
    assert.equal(plain.status, 201);
    assert.deepEqual(plain.body.release.requires, []);
    const empty = await release(svc, 'libz', '1.1.0', []);
    assert.deepEqual(empty.body.release.requires, []);
    const app = await release(svc, 'app', '2.1.0', [need('libz', '1.2.0', '2.0.0'), need('other', null, null)], 3);
    assert.equal(app.status, 201);
    assert.deepEqual(app.body, {
      release: {
        ecosystem: 'wren', package: 'app', version: '2.1.0', day: 3,
        requires: [need('libz', '1.2.0', '2.0.0'), need('other', null, null)],
      },
    });
    // Versions keep the text the request wrote.
    const heron = await release(svc, 'h', '1.0', [need('base', '1.0.0', '2')], 3, 'heron');
    assert.deepEqual(heron.body.release.requires, [need('base', '1.0.0', '2')]);
  } finally { await svc.stop(); }
});

test('requirements are validated: own package, repeats, ranges, size, fields', async () => {
  const svc = await startReset();
  try {
    const eleven = Array.from({ length: 11 }, (_, i) => need(`p${i}`, null, null));
    const bad = [
      [need('app', null, null)],
      [need('libz', null, null), need('libz', '1.0.0', null)],
      [need('libz', '2.0.0', '1.0.0')],
      [need('libz', '1.0.0', '1.0.0')],
      [need('libz', '1.0', null)],
      [need('Bad_Name', null, null)],
      [{ package: 'libz' }],
      [{ package: 'libz', range: { introduced: null, fixed: null }, extra: 1 }],
      [{ package: 'libz', range: { introduced: null } }],
      [{ package: 'libz', range: null }],
      [null],
      'libz',
      null,
      eleven,
    ];
    for (const requires of bad) {
      const res = await svc.post('/releases', T.feed, { ecosystem: 'wren', package: 'app', version: '1.0.0', day: 0, requires });
      assert.equal(res.status, 422, JSON.stringify(requires));
      assert.equal(res.body.error.code, 'validation_failed');
    }
    const ten = await release(svc, 'app', '1.0.0', eleven.slice(0, 10));
    assert.equal(ten.status, 201);
    assert.equal(ten.body.release.requires.length, 10);
  } finally { await svc.stop(); }
});

test('via names the top-level packages that reach each exposed package', async () => {
  const svc = await startReset();
  try {
    await release(svc, 'libz', '1.0.0');
    await release(svc, 'mid', '1.0.0', [need('libz', null, null)]);
    await release(svc, 'api', '1.0.0', [need('mid', null, null)]);
    // The requirement does not hold, but worker still requires libz.
    await release(svc, 'worker', '1.0.0', [need('libz', '5.0.0', null), need('absent', null, null)]);
    await release(svc, 'solo', '1.0.0');
    await release(svc, 'ca', '1.0.0', [need('cb', null, null)]);
    await release(svc, 'cb', '1.0.0', [need('ca', null, null)]);
    await scan(svc, 'd1', {
      libz: '1.0.0', mid: '1.0.0', api: '1.0.0', worker: '1.0.0', solo: '1.0.0', ca: '1.0.0', cb: '1.0.0',
    }, 1);
    for (const pkg of ['libz', 'mid', 'api', 'worker', 'solo', 'ca']) {
      await svc.post('/advisories', T.feed, {
        advisory_id: `A-${pkg}`, ecosystem: 'wren', package: pkg, ranges: [{ introduced: null, fixed: null }],
        severity: 50, likelihood: 10, day: 1,
      });
    }
    const list = (await svc.get('/exposures?deployment_id=d1', T.ops)).body.exposures;
    const via = Object.fromEntries(list.map((e) => [e.package, e.via]));
    assert.deepEqual(via, {
      libz: ['api', 'worker'], mid: ['api'], api: ['api'], worker: ['worker'], solo: ['solo'], ca: [],
    });
    // A package of another ecosystem with the same name is a different package.
    await svc.post('/releases', T.feed, { package: 'libz', version: '1.0.0', day: 1 });
    await svc.post(`/deployments/d2/scans`, T.scanner, {
      day: 1,
      packages: [{ package: 'libz', version: '1.0.0' }, { ecosystem: 'wren', package: 'mid', version: '1.0.0' }],
    });
    await svc.post('/advisories', T.feed, {
      advisory_id: 'P-libz', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 50, likelihood: 10, day: 1,
    });
    const d2 = (await svc.get('/exposures?deployment_id=d2', T.ops)).body.exposures;
    assert.deepEqual(d2.map((e) => [e.advisory_id, e.via]), [['A-mid', ['mid']], ['P-libz', ['libz']]]);
  } finally { await svc.stop(); }
});
