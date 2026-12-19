'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { TOKENS: T, startReset } = require('./helpers');
const { warmUp } = require('../src/warmup');

function filesIn(dir) {
  return fs.readdirSync(dir).sort().map((name) => [name, fs.readFileSync(path.join(dir, name), 'utf8')]);
}

for (const policy of ['weighted', 'baseline']) {
  test(`the startup warm-up plans real upgrades quickly (${policy})`, () => {
    const started = Date.now();
    const plans = warmUp(policy);
    const elapsed = Date.now() - started;
    // A round of plans at each slot size the job uses, repeated so the planner compiles fully.
    assert.ok(plans.length >= 3 && plans.length % 3 === 0, `${plans.length} practice plans`);
    assert.ok(plans.every((p) => p.status === 201));
    for (const plan of plans) assert.ok(plan.body.plan.upgrades.length > 0, 'the practice plans have upgrades to choose from');
    assert.ok(elapsed < 2000, `warm-up took ${elapsed} ms`);
  });

  test(`the startup warm-up leaves the service's state and data directory alone (${policy})`, async () => {
    const svc = await startReset({ policy });
    try {
      await svc.post('/releases', T.feed, { package: 'p', version: '1.0.0', day: 0 });
      const before = { files: filesIn(svc.dir), summary: (await svc.get('/summary', T.ops)).body };
      warmUp(policy);
      assert.deepEqual(filesIn(svc.dir), before.files);
      assert.deepEqual((await svc.get('/summary', T.ops)).body, before.summary);
      assert.equal((await svc.get('/deployments/practice-0', T.ops)).status, 404);
      const plan = await svc.post('/plans', T.ops, { day: 0, slots: 5 });
      assert.equal(plan.status, 201);
    } finally {
      await svc.stop();
    }
  });
}
