'use strict';

const { App } = require('./app');
const { makePlanner } = require('./policy');

// Sizes of the practice world: big enough that every planner step (targets, requirement
// search, candidate sets, the chooser) runs many times, small enough to finish in well
// under a second on two CPUs.
const DEPLOYMENTS = 40;
const PACKAGES = 40;
const VERSIONS = 12;
const REQUIREMENTS = 4;
const RUNNING = 20;
const ADVISORIES = 80;
const ECOSYSTEMS = ['wren', 'heron', 'crane', 'plain'];
// The engine compiles a function fully only once it has run it many times: one round of
// plans leaves much of the planner half compiled, and a full-volume first plan then pays
// for the rest. Six rounds take a few hundred milliseconds more at startup.
const PRACTICE_ROUNDS = 6;

function versionText(ecosystem, i) {
  const major = 1 + Math.floor(i / 10);
  if (ecosystem === 'heron') return `${major}.${i % 10}`;
  if (ecosystem === 'crane') return `${major}.${i % 10}-1`;
  return `${major}.${i % 10}.0`;
}

/** The same practice world every start: a fixed linear congruential sequence. */
function sequence(seed) {
  let value = seed;
  const random = () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 2 ** 32;
  };
  return { random, pick: (list) => list[Math.floor(random() * list.length)] };
}

/**
 * Plans a small made-up world once, in a throwaway App, before the service listens.
 *
 * Why: the first plan of a process runs the planner's code cold, before the JavaScript
 * engine has compiled it, and takes about twice as long as the same plan run again. At the
 * full data volume that first plan is the slowest response of a run. Practising here moves
 * that cost to startup, where nobody waits on it. The practice App has its own state and a
 * journal that keeps nothing, so the real state and the data directory are never touched.
 */
function warmUp(policy) {
  const { random, pick } = sequence(7);
  const app = new App({ planner: makePlanner(policy), journal: { append() {}, rewrite() {} } });
  let requestNumber = 0;
  const post = (pathname, token, body) => app.handle({
    method: 'POST',
    pathname,
    query: new URLSearchParams(),
    headers: { authorization: `Bearer ${token}`, 'idempotency-key': `practice-${requestNumber += 1}` },
    rawBody: JSON.stringify(body),
  });

  const deployments = Array.from({ length: DEPLOYMENTS }, (_, i) => ({
    deployment_id: `practice-${i}`, team_id: 'practice', criticality: 1 + (i % 5), windows: [0, 1, 2, 3, 4, 5, 6],
  }));
  post('/_test/reset', '', {
    teams: [{ team_id: 'practice', token: 'team' }],
    deployments,
    feed_token: 'feed',
    scanner_token: 'scan',
    ops_token: 'ops',
  });

  const packages = Array.from({ length: PACKAGES }, (_, i) => ({ ecosystem: ECOSYSTEMS[i % ECOSYSTEMS.length], name: `practice-${i}` }));
  for (const p of packages) {
    const peers = packages.filter((q) => q.ecosystem === p.ecosystem && q !== p);
    for (let i = 0; i < VERSIONS; i += 1) {
      const needed = i === 0 ? [] : [...new Set(Array.from({ length: REQUIREMENTS }, () => pick(peers)))];
      const requires = needed.map((q) => {
        const low = Math.floor(random() * 6);
        return {
          package: q.name,
          range: { introduced: versionText(q.ecosystem, low), fixed: random() < 0.5 ? null : versionText(q.ecosystem, low + 4) },
        };
      });
      post('/releases', 'feed', { ecosystem: p.ecosystem, package: p.name, version: versionText(p.ecosystem, i), day: 0, requires });
    }
  }

  for (const d of deployments) {
    const running = new Set();
    while (running.size < RUNNING) running.add(pick(packages));
    post(`/deployments/${d.deployment_id}/scans`, 'scan', {
      day: 0,
      packages: [...running].map((p) => ({ ecosystem: p.ecosystem, package: p.name, version: versionText(p.ecosystem, Math.floor(random() * 6)) })),
    });
  }

  for (let a = 0; a < ADVISORIES; a += 1) {
    const p = pick(packages);
    post('/advisories', 'feed', {
      advisory_id: `PRACTICE-${a}`,
      ecosystem: p.ecosystem,
      package: p.name,
      ranges: [{ introduced: null, fixed: versionText(p.ecosystem, 1 + Math.floor(random() * 10)) }],
      severity: Math.floor(random() * 101),
      likelihood: Math.floor(random() * 1001),
      day: 0,
    });
  }

  // One plan per slot size the job uses, so both the roomy and the tight paths compile.
  const plans = [];
  for (let round = 0; round < PRACTICE_ROUNDS; round += 1) {
    [1000, 30, 5].forEach((slots, i) => plans.push(post('/plans', 'ops', { day: 3 * round + i, slots })));
  }
  return plans;
}

module.exports = { warmUp };
