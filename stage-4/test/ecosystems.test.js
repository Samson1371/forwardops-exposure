'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { TOKENS: T, startReset } = require('./helpers');

function assertError(res, status, code) {
  assert.equal(res.status, status, JSON.stringify(res.body));
  assert.equal(res.body.error.code, code);
}

const release = (svc, ecosystem, pkg, version, day = 0) => svc.post('/releases', T.feed,
  ecosystem === null ? { package: pkg, version, day } : { ecosystem, package: pkg, version, day });

test('releases carry their ecosystem; plain is the default; versions follow the ecosystem', async () => {
  const svc = await startReset();
  try {
    const heron = await release(svc, 'heron', 'libz', '2.0');
    assert.equal(heron.status, 201);
    assert.deepEqual(heron.body, { release: { ecosystem: 'heron', package: 'libz', version: '2.0', day: 0, requires: [] } });
    const plain = await release(svc, null, 'libz', '2.0.0');
    assert.deepEqual(plain.body, { release: { ecosystem: 'plain', package: 'libz', version: '2.0.0', day: 0, requires: [] } });
    // The same name in another ecosystem is another package.
    assert.equal((await release(svc, 'crane', 'libz', '2.0.0')).status, 201);
    // The same version written another way is already released.
    assertError(await release(svc, 'heron', 'libz', '2.0.0'), 409, 'already_released');
    assertError(await release(svc, 'crane', 'libz', '0:2.0.0-0'), 409, 'already_released');
    for (const [ecosystem, version] of [['heron', '2.0-1'], ['plain', '2.0'], ['wren', '2.0'], ['crane', 'x1'],
      ['debian', '1.0.0'], ['', '1.0.0'], [null, '1.0.0-rc.1'], ['wren', `1.0.0-${'a'.repeat(59)}`]]) {
      assertError(await release(svc, ecosystem, 'libq', version), 422, 'validation_failed');
    }
    assertError(await svc.post('/releases', T.feed, { ecosystem: 5, package: 'p', version: '1.0.0', day: 0 }),
      422, 'validation_failed');
  } finally { await svc.stop(); }
});

test('advisories carry their ecosystem; ranges are checked in its order', async () => {
  const svc = await startReset();
  try {
    const body = {
      advisory_id: 'H1', ecosystem: 'heron', package: 'libz', ranges: [{ introduced: '1.0', fixed: '2.0rc1' }],
      severity: 75, likelihood: 120, day: 1,
    };
    const res = await svc.post('/advisories', T.feed, body);
    assert.equal(res.status, 201);
    assert.deepEqual(res.body.advisory, {
      advisory_id: 'H1', ecosystem: 'heron', package: 'libz', ranges: [{ introduced: '1.0', fixed: '2.0rc1' }],
      severity: 75, likelihood: 120, published_day: 1, exploited_day: null, amended_day: null, withdrawn_day: null,
    });
    assert.deepEqual((await svc.get('/advisories/H1', T.ops)).body.advisory, res.body.advisory);
    const bad = [
      { ...body, advisory_id: 'H2', ranges: [{ introduced: '2.0', fixed: '2.0.0' }] },
      { ...body, advisory_id: 'H3', ranges: [{ introduced: '2.0', fixed: '2.0rc1' }] },
      { ...body, advisory_id: 'H4', ranges: [{ introduced: '1.0.0-rc.1', fixed: null }] },
      { ...body, advisory_id: 'H5', ecosystem: 'pip' },
    ];
    for (const b of bad) assertError(await svc.post('/advisories', T.feed, b), 422, 'validation_failed');
    const crane = { ...body, advisory_id: 'C1', ecosystem: 'crane', ranges: [{ introduced: '1.0~rc1', fixed: '1.0' }] };
    assert.equal((await svc.post('/advisories', T.feed, crane)).status, 201);
  } finally { await svc.stop(); }
});

test('scans keep what they wrote; packages order by ecosystem then name; exposures follow the order', async () => {
  const svc = await startReset();
  try {
    await release(svc, 'heron', 'libz', '1.4');
    await release(svc, 'heron', 'libz', '2.0');
    await release(svc, 'wren', 'libz', '1.0.0-rc.1');
    await release(svc, null, 'abc', '1.0.0');
    await release(svc, 'crane', 'zed', '1.0~rc1-1');
    const scan = await svc.post('/deployments/d1/scans', T.scanner, {
      day: 1,
      packages: [
        { ecosystem: 'wren', package: 'libz', version: '1.0.0-rc.1+build.5' },
        { ecosystem: 'heron', package: 'libz', version: '1.4.0' },
        { package: 'abc', version: '1.0.0' },
        { ecosystem: 'crane', package: 'zed', version: '0:1.0~rc1-1' },
      ],
    });
    assert.equal(scan.status, 200, JSON.stringify(scan.body));
    assert.deepEqual(scan.body.deployment.packages, [
      { ecosystem: 'crane', package: 'zed', version: '0:1.0~rc1-1' },
      { ecosystem: 'heron', package: 'libz', version: '1.4.0' },
      { ecosystem: 'plain', package: 'abc', version: '1.0.0' },
      { ecosystem: 'wren', package: 'libz', version: '1.0.0-rc.1+build.5' },
    ]);
    assertError(await svc.post('/deployments/d2/scans', T.scanner, {
      day: 1, packages: [{ ecosystem: 'heron', package: 'libz', version: '1.4' }, { ecosystem: 'heron', package: 'libz', version: '2.0' }],
    }), 422, 'validation_failed');
    assertError(await svc.post('/deployments/d2/scans', T.scanner, {
      day: 1, packages: [{ ecosystem: 'heron', package: 'libz', version: '1.5' }],
    }), 409, 'unknown_release');
    assertError(await svc.post('/deployments/d2/scans', T.scanner, {
      day: 1, packages: [{ package: 'libz', version: '1.4.0' }],
    }), 409, 'unknown_release');

    // The crane range [1.0~rc1, 1.0) holds 0:1.0~rc1-1; the heron range holds 1.4.0.
    await svc.post('/advisories', T.feed, {
      advisory_id: 'C1', ecosystem: 'crane', package: 'zed', ranges: [{ introduced: '1.0~rc1', fixed: '1.0' }],
      severity: 50, likelihood: 1, day: 2,
    });
    await svc.post('/advisories', T.feed, {
      advisory_id: 'H1', ecosystem: 'heron', package: 'libz', ranges: [{ introduced: null, fixed: '2.0' }],
      severity: 95, likelihood: 1, day: 2,
    });
    await svc.post('/advisories', T.feed, {
      advisory_id: 'P1', package: 'libz', ranges: [{ introduced: null, fixed: null }], severity: 95, likelihood: 1, day: 2,
    });
    const all = (await svc.get('/exposures', T.ops)).body.exposures;
    assert.deepEqual(all.map((e) => [e.advisory_id, e.ecosystem, e.package, e.version]),
      [['C1', 'crane', 'zed', '0:1.0~rc1-1'], ['H1', 'heron', 'libz', '1.4.0']]);
    assert.deepEqual(Object.keys(all[0]), ['deployment_id', 'advisory_id', 'ecosystem', 'package', 'version',
      'via', 'opened_day', 'fix_by', 'exploited', 'overdue', 'accepted_until']);
    const heron = (await svc.get('/exposures?ecosystem=heron', T.ops)).body;
    assert.deepEqual(heron.exposures.map((e) => e.advisory_id), ['H1']);
    assert.deepEqual((await svc.get('/exposures?ecosystem=plain', T.ops)).body.exposures, []);
    assertError(await svc.get('/exposures?ecosystem=pypi', T.ops), 422, 'validation_failed');
    assertError(await svc.get('/exposures?ecosystem=', T.ops), 422, 'validation_failed');
    const page = (await svc.get('/exposures?ecosystem=crane&limit=1', T.t1)).body;
    assert.deepEqual(page.exposures.map((e) => e.advisory_id), ['C1']);
    assert.equal(page.has_more, false);
  } finally { await svc.stop(); }
});
