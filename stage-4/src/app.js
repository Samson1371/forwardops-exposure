'use strict';

const { State, teamCaller, packageKey } = require('./state');
const { isEcosystem } = require('./versions');
const { DASHBOARD_HTML } = require('./dashboard');
const v = require('./validate');
const { ExportLedger, checksumOf } = require('./export-ledger');

const EXPORT_FORMAT = 'exposure-export';
// Mixed into the export checksum so that only documents this service wrote verify. Version N
// documents come from the stage-N service.
const EXPORT_DOMAINS = {
  1: 'exposure-service/export/v1\n',
  2: 'exposure-service/export/v2\n',
  3: 'exposure-service/export/v3\n',
  4: 'exposure-service/export/v4\n',
};
const EXPORT_VERSION = 4;
const CURRENT_STAGE = 4;
const MAX_KEY_LENGTH = 200;
const MAX_REQUIREMENTS = 10;
// How many days before the highest accepted day a scan may be dated (spec stage 4).
const LATE_SCAN_DAYS = 14;
// Fields each earlier stage's responses did not have; a repeat of a request that stage
// completed answers without them (spec stages 2 to 4, "Upgrades").
const ADVISORY_REVISIONS = ['amended_day', 'withdrawn_day'];
const ADDED_SINCE = {
  1: new Set(['ecosystem', 'requires', ...ADVISORY_REVISIONS]),
  2: new Set(['requires', ...ADVISORY_REVISIONS]),
  3: new Set(ADVISORY_REVISIONS),
};

function respond(status, body) {
  return { status, body };
}

function htmlResponse(html) {
  return { status: 200, body: html, contentType: 'text/html; charset=utf-8' };
}

function errorResponse(status, code, message) {
  return respond(status, { error: { code, message } });
}

const notFound = (what) => errorResponse(404, 'not_found', `${what} not found`);
const conflict = (code, message) => errorResponse(409, code, message);
const withdrawnConflict = () => conflict('withdrawn', 'the advisory is withdrawn');

function callerKind(callerKey) {
  return callerKey.startsWith('team:') ? 'team' : callerKey;
}


/**
 * A response as an earlier stage's service wrote it: the same record without the fields
 * later stages added. Every stage-1 package is in `plain` and no imported release requires
 * anything, so nothing else differs.
 */
function earlierStageView(value, removed) {
  if (Array.isArray(value)) return value.map((inner) => earlierStageView(inner, removed));
  if (value === null || typeof value !== 'object') return value;
  const out = {};
  for (const [name, inner] of Object.entries(value)) {
    if (!removed.has(name)) out[name] = earlierStageView(inner, removed);
  }
  return out;
}

/** The stage of the service that completed a journal entry's request. */
function entryStage(entry) {
  if (entry.s1 === true) return 1;
  if (entry.s2 === true) return 2;
  if (entry.s3 === true) return 3;
  return CURRENT_STAGE;
}

const describePackage = (ecosystem, name) => (ecosystem === 'plain' ? name : `${ecosystem} ${name}`);

// --- body validators: each returns the normalized body or throws ValidationError ---------

function validateReset(body) {
  v.expectObject(body, 'body', ['teams', 'deployments', 'feed_token', 'scanner_token', 'ops_token']);
  const tokens = new Set();
  const addToken = (token, name) => {
    v.expectString(token, name);
    if (tokens.has(token)) v.fail('tokens must be unique');
    tokens.add(token);
  };
  addToken(body.feed_token, 'feed_token');
  addToken(body.scanner_token, 'scanner_token');
  addToken(body.ops_token, 'ops_token');
  const teamIds = new Set();
  for (const team of v.expectArray(body.teams, 'teams')) {
    v.expectObject(team, 'team', ['team_id', 'token']);
    v.expectId(team.team_id, 'team_id');
    if (teamIds.has(team.team_id)) v.fail('team_id must be unique');
    teamIds.add(team.team_id);
    addToken(team.token, 'team token');
  }
  const deploymentIds = new Set();
  for (const dep of v.expectArray(body.deployments, 'deployments')) {
    v.expectObject(dep, 'deployment', ['deployment_id', 'team_id', 'criticality', 'windows']);
    v.expectId(dep.deployment_id, 'deployment_id');
    if (deploymentIds.has(dep.deployment_id)) v.fail('deployment_id must be unique');
    deploymentIds.add(dep.deployment_id);
    v.expectId(dep.team_id, 'team_id');
    if (!teamIds.has(dep.team_id)) v.fail(`deployment team ${dep.team_id} is not a listed team`);
    v.expectCriticality(dep.criticality);
    v.expectWindows(dep.windows);
  }
  return body;
}

/** A body naming one released version: a yank. */
function validatePackageVersion(body) {
  v.expectObject(body, 'body', ['package', 'version', 'day'], ['ecosystem']);
  return packageVersion(body);
}

function packageVersion(body) {
  const ecosystem = v.expectEcosystem(body.ecosystem);
  v.expectPackage(body.package);
  const parsed = v.expectVersion(body.version, ecosystem);
  v.expectDay(body.day);
  return { ...body, ecosystem, key: packageKey(ecosystem, body.package), parsed };
}

/** A release, with what it requires: other packages of its ecosystem, each at most once. */
function validateRelease(body) {
  v.expectObject(body, 'body', ['package', 'version', 'day'], ['ecosystem', 'requires']);
  const release = packageVersion(body);
  const named = new Set();
  const given = body.requires === undefined ? [] : v.expectArray(body.requires, 'requires', 0, MAX_REQUIREMENTS);
  const requires = given.map((requirement) => {
    v.expectObject(requirement, 'requirement', ['package', 'range']);
    v.expectPackage(requirement.package, 'requirement package');
    if (requirement.package === body.package) v.fail('a release cannot require its own package');
    if (named.has(requirement.package)) v.fail(`requirement on ${requirement.package} is listed twice`);
    named.add(requirement.package);
    const parsed = v.expectRange(requirement.range, release.ecosystem);
    return {
      package: requirement.package,
      key: packageKey(release.ecosystem, requirement.package),
      range: { introduced: requirement.range.introduced, fixed: requirement.range.fixed },
      parsed,
    };
  });
  return { ...release, requires };
}

function validateAdvisory(body) {
  v.expectObject(body, 'body', ['advisory_id', 'package', 'ranges', 'severity', 'likelihood', 'day'],
    ['ecosystem']);
  v.expectId(body.advisory_id, 'advisory_id');
  const ecosystem = v.expectEcosystem(body.ecosystem);
  v.expectPackage(body.package);
  const parsedRanges = v.expectArray(body.ranges, 'ranges', 1, 10).map((r) => v.expectRange(r, ecosystem));
  v.expectInt(body.severity, 'severity', 0, 100);
  v.expectInt(body.likelihood, 'likelihood', 0, 1000);
  v.expectDay(body.day);
  return { ...body, ecosystem, parsedRanges };
}

/** An amendment: new ranges (in the advisory's ecosystem) and/or a new severity (§7). */
function validateAmendment(body, state, params) {
  v.expectObject(body, 'body', ['day'], ['ranges', 'severity']);
  v.expectDay(body.day);
  if (body.ranges === undefined && body.severity === undefined) v.fail('an amendment needs ranges or severity');
  const changes = {};
  if (body.ranges !== undefined) {
    const { ecosystem } = state.advisories.get(params.id);
    changes.parsedRanges = v.expectArray(body.ranges, 'ranges', 1, 10).map((r) => v.expectRange(r, ecosystem));
    changes.ranges = body.ranges.map((r) => ({ introduced: r.introduced, fixed: r.fixed }));
  }
  if (body.severity !== undefined) changes.severity = v.expectInt(body.severity, 'severity', 0, 100);
  return { ...body, changes };
}

/** An exploit flag, with `since`: the day exploitation began, 0 to the flag's day. */
function validateExploited(body) {
  v.expectObject(body, 'body', ['day'], ['since']);
  v.expectDay(body.day);
  if (Object.prototype.hasOwnProperty.call(body, 'since')) v.expectInt(body.since, 'since', 0, body.day);
  return body;
}

function validateAcceptance(body) {
  v.expectObject(body, 'body', ['deployment_id', 'advisory_id', 'until', 'day']);
  v.expectId(body.deployment_id, 'deployment_id');
  v.expectId(body.advisory_id, 'advisory_id');
  v.expectDay(body.day);
  v.expectInt(body.until, 'until', body.day);
  return body;
}

function validateFreeze(body) {
  v.expectObject(body, 'body', ['deployment_id', 'from', 'until', 'day']);
  v.expectId(body.deployment_id, 'deployment_id');
  v.expectDay(body.day);
  v.expectInt(body.from, 'from', body.day);
  v.expectInt(body.until, 'until', body.from);
  return body;
}

function validateDayOnly(body) {
  v.expectObject(body, 'body', ['day']);
  v.expectDay(body.day);
  return body;
}

function validateScan(body) {
  v.expectObject(body, 'body', ['day', 'packages']);
  v.expectDay(body.day);
  const seen = new Set();
  const packages = v.expectArray(body.packages, 'packages').map((entry) => {
    v.expectObject(entry, 'package entry', ['package', 'version'], ['ecosystem']);
    const ecosystem = v.expectEcosystem(entry.ecosystem);
    v.expectPackage(entry.package);
    const parsed = v.expectVersion(entry.version, ecosystem);
    const key = packageKey(ecosystem, entry.package);
    if (seen.has(key)) v.fail(`package ${describePackage(ecosystem, entry.package)} is listed twice`);
    seen.add(key);
    return { ecosystem, package: entry.package, version: entry.version, key, parsed };
  });
  return { ...body, packages };
}

function validateChange(body) {
  v.expectObject(body, 'body', ['day'], ['criticality', 'windows']);
  v.expectDay(body.day);
  if (body.criticality === undefined && body.windows === undefined) {
    v.fail('a change needs criticality or windows');
  }
  if (body.criticality !== undefined) v.expectCriticality(body.criticality);
  if (body.windows !== undefined) v.expectWindows(body.windows);
  return body;
}

function validateToken(body) {
  v.expectObject(body, 'body', ['token', 'day'], ['team_id', 'role']);
  v.expectString(body.token, 'token');
  v.expectDay(body.day);
  const hasTeam = body.team_id !== undefined;
  const hasRole = body.role !== undefined;
  if (hasTeam === hasRole) v.fail('name exactly one of team_id and role');
  if (hasTeam) v.expectId(body.team_id, 'team_id');
  if (hasRole && body.role !== 'feed' && body.role !== 'scanner') {
    v.fail('role must be "feed" or "scanner"');
  }
  return body;
}

function validatePlan(body) {
  v.expectObject(body, 'body', ['day', 'slots']);
  v.expectDay(body.day);
  v.expectInt(body.slots, 'slots', 0, 1000);
  return body;
}

const UNAUTHENTICATED_ROOTS = new Set(['_test', 'health', 'dashboard']);

/** Marks a request of an imported earlier-stage document with the stage that completed it. */
function markStage(stage) {
  const flag = `s${stage}`;
  return (entry) => (entry !== null && typeof entry === 'object' && entry.t === 'm' ? { ...entry, [flag]: true } : entry);
}

/** A recorded upgrade in stage-2 form; a stage-1 upgrade's package is in `plain`. */
function withEcosystem(upgrade) {
  return {
    deployment_id: upgrade.deployment_id,
    ecosystem: upgrade.ecosystem === undefined ? 'plain' : upgrade.ecosystem,
    package: upgrade.package,
    version: upgrade.version,
  };
}

// --- routes -------------------------------------------------------------------------------

const deploymentInPath = (state, params) => (state.deployments.has(params.id) ? null : notFound('deployment'));
const advisoryInPath = (state, params) => (state.advisories.has(params.id) ? null : notFound('advisory'));

/** State-changing routes: checked and applied by App.runMutation. */
const MUTATIONS = [
  {
    path: ['releases'],
    roles: ['feed'],
    validate: validateRelease,
    apply(state, _params, body) {
      if (state.findRelease(body.key, body.parsed)) {
        return conflict('already_released', 'this package version is already released');
      }
      state.addRelease(body.key, body.version, body.parsed,
        body.requires.map((r) => ({ key: r.key, parsed: r.parsed })));
      return respond(201, {
        release: {
          ecosystem: body.ecosystem,
          package: body.package,
          version: body.version,
          day: body.day,
          requires: body.requires.map((r) => ({ package: r.package, range: r.range })),
        },
      });
    },
  },
  {
    path: ['yanks'],
    roles: ['feed'],
    validate: validatePackageVersion,
    apply(state, _params, body) {
      const release = state.findRelease(body.key, body.parsed);
      if (!release) {
        return conflict('unknown_release',
          `${describePackage(body.ecosystem, body.package)} ${body.version} has not been released`);
      }
      if (release.yanked) return conflict('already_yanked', 'this release is already yanked');
      state.yank(body.key, release);
      return respond(200, {
        yank: { ecosystem: body.ecosystem, package: body.package, version: release.text, day: body.day },
      });
    },
  },
  {
    path: ['freezes'],
    roles: ['team', 'ops'],
    validate: validateFreeze,
    apply(state, _params, body, context) {
      if (!visibleDeployment(state, context.callerKey, body.deployment_id)) return notFound('deployment');
      state.addFreeze(body.deployment_id, body.from, body.until);
      return respond(201, {
        freeze: { deployment_id: body.deployment_id, from: body.from, until: body.until, day: body.day },
      });
    },
  },
  {
    path: ['advisories'],
    roles: ['feed'],
    validate: validateAdvisory,
    apply(state, _params, body) {
      if (state.advisories.has(body.advisory_id)) {
        return conflict('already_exists', 'an advisory with this id already exists');
      }
      const record = state.publishAdvisory({
        advisory_id: body.advisory_id,
        ecosystem: body.ecosystem,
        package: body.package,
        ranges: body.ranges.map((r) => ({ introduced: r.introduced, fixed: r.fixed })),
        parsedRanges: body.parsedRanges,
        severity: body.severity,
        likelihood: body.likelihood,
      }, body.day);
      return respond(201, { advisory: state.advisoryView(record) });
    },
  },
  {
    path: ['advisories', ':id', 'exploited'],
    roles: ['feed'],
    pathCheck: advisoryInPath,
    validate: validateExploited,
    apply(state, params, body) {
      const advisory = state.advisories.get(params.id);
      if (advisory.withdrawn) return withdrawnConflict();
      if (advisory.exploited_day !== null) {
        return conflict('already_exploited', 'the advisory is already flagged exploited');
      }
      if (body.since !== undefined && body.since < advisory.published_day) {
        return conflict('before_publication', 'since is before the advisory was published');
      }
      return respond(200, { advisory: state.advisoryView(state.markExploited(params.id, body.day, body.since)) });
    },
  },
  {
    path: ['advisories', ':id', 'amendments'],
    roles: ['feed'],
    pathCheck: advisoryInPath,
    validate: validateAmendment,
    apply(state, params, body) {
      if (state.advisories.get(params.id).withdrawn) return withdrawnConflict();
      return respond(200, { advisory: state.advisoryView(state.amendAdvisory(params.id, body.changes, body.day)) });
    },
  },
  {
    path: ['advisories', ':id', 'withdrawal'],
    roles: ['feed'],
    pathCheck: advisoryInPath,
    validate: validateDayOnly,
    apply(state, params, body) {
      if (state.advisories.get(params.id).withdrawn) return withdrawnConflict();
      return respond(200, { advisory: state.advisoryView(state.withdrawAdvisory(params.id, body.day)) });
    },
  },
  {
    path: ['acceptances'],
    roles: ['team', 'ops'],
    validate: validateAcceptance,
    apply(state, _params, body, context) {
      const dep = visibleDeployment(state, context.callerKey, body.deployment_id);
      if (!dep) return notFound('deployment');
      if (!dep.exposures.has(body.advisory_id)) {
        return conflict('not_exposed', 'the deployment has no open exposure to this advisory');
      }
      state.addAcceptance(body.deployment_id, body.advisory_id, body.day, body.until);
      return respond(201, {
        acceptance: {
          deployment_id: body.deployment_id, advisory_id: body.advisory_id, from: body.day, until: body.until,
        },
      });
    },
  },
  {
    path: ['deployments', ':id', 'scans'],
    roles: ['scanner'],
    lateDays: LATE_SCAN_DAYS,
    pathCheck: deploymentInPath,
    validate: validateScan,
    apply(state, params, body) {
      for (const entry of body.packages) {
        if (!state.findRelease(entry.key, entry.parsed)) {
          return conflict('unknown_release',
            `${describePackage(entry.ecosystem, entry.package)} ${entry.version} has not been released`);
        }
      }
      const dep = state.applyScan(params.id, body.packages, body.day);
      return respond(200, { deployment: state.deploymentView(dep) });
    },
  },
  {
    path: ['deployments', ':id', 'changes'],
    roles: ['ops'],
    pathCheck: deploymentInPath,
    validate: validateChange,
    apply(state, params, body) {
      const dep = state.applyChange(params.id, body, body.day);
      return respond(200, { deployment: state.deploymentView(dep) });
    },
  },
  {
    path: ['tokens'],
    roles: ['ops'],
    validate: validateToken,
    apply(state, _params, body) {
      if (body.team_id !== undefined && !state.teams.has(body.team_id)) return notFound('team');
      if (state.isTokenTaken(body.token)) return conflict('token_taken', 'this token is or was already in use');
      const caller = body.team_id !== undefined ? teamCaller(body.team_id) : body.role;
      state.giveToken(caller, body.token);
      const target = body.team_id !== undefined ? { team_id: body.team_id } : { role: body.role };
      return respond(200, { token: { ...target, day: body.day } });
    },
  },
  {
    path: ['plans'],
    roles: ['ops'],
    validate: validatePlan,
    apply(state, _params, body, context) {
      if (state.plans.has(body.day)) return conflict('already_planned', 'this day already has a plan');
      const upgrades = context.recordedUpgrades
        ? context.recordedUpgrades.map(withEcosystem)
        : context.planner.plan(state, body.day, body.slots);
      const plan = { day: body.day, slots: body.slots, upgrades };
      state.plans.set(body.day, plan);
      context.upgrades = upgrades;
      return respond(201, { plan });
    },
  },
];

/**
 * The earliest `day` a request may carry (§3): the highest accepted day, or for a scan up to
 * LATE_SCAN_DAYS before it, though never before an imported earlier-stage document ends.
 */
function earliestDay(state, route, stage) {
  if (!route.lateDays || stage < CURRENT_STAGE) return state.highestDay;
  return Math.max(state.highestDay - route.lateDays, state.importFloor);
}

function visibleDeployment(state, callerKey, id) {
  const dep = state.deployments.get(id);
  if (!dep) return null;
  if (callerKind(callerKey) === 'team' && teamCaller(dep.team_id) !== callerKey) return null;
  return dep;
}

/**
 * The optional `as_of` day of a read (spec stage 3): an integer from the start of the
 * service's history (0, or the highest day of an imported earlier-stage document) to the
 * highest accepted day. Returns {asOf} with null when absent, or {error}.
 */
function parseAsOf(state, query) {
  if (!query.has('as_of')) return { asOf: null };
  const text = query.get('as_of');
  const day = /^[0-9]{1,15}$/.test(text) ? Number(text) : NaN;
  if (!(day >= state.historyFloor && day <= state.highestDay)) {
    return {
      error: errorResponse(422, 'validation_failed',
        `as_of must be a day from ${state.historyFloor} to ${state.highestDay}`),
    };
  }
  return { asOf: day };
}

/**
 * The optional `known` day of a read (spec stage 4): only with `as_of`, an integer from
 * `as_of` (and the end of an imported earlier-stage document) to the highest accepted day.
 * Returns {known} with null when absent, or {error}.
 */
function parseKnown(state, query, asOf) {
  if (!query.has('known')) return { known: null };
  const floor = asOf === null ? null : Math.max(asOf, state.importFloor);
  const text = query.get('known');
  const day = /^[0-9]{1,15}$/.test(text) ? Number(text) : NaN;
  if (floor === null || !(day >= floor && day <= state.highestDay)) {
    const message = floor === null ? 'known needs as_of' : `known must be a day from ${floor} to ${state.highestDay}`;
    return { error: errorResponse(422, 'validation_failed', message) };
  }
  return { known: day };
}

/** The view of a read from its `as_of` and `known` parameters, or {error}. */
function parseReadView(state, query) {
  const { asOf, error } = parseAsOf(state, query);
  if (error) return { error };
  const known = parseKnown(state, query, asOf);
  if (known.error) return { error: known.error };
  return { view: state.view(asOf, known.known) };
}

function parseExposureQuery(state, query) {
  let limit = 100;
  if (query.has('limit')) {
    const text = query.get('limit');
    if (!/^[0-9]{1,4}$/.test(text) || Number(text) < 1 || Number(text) > 500) {
      return { error: errorResponse(422, 'validation_failed', 'limit must be an integer from 1 to 500') };
    }
    limit = Number(text);
  }
  let after = null;
  if (query.has('after')) {
    const parts = query.get('after').split('/');
    if (parts.length !== 2 || !v.ID_RE.test(parts[0]) || !v.ID_RE.test(parts[1])) {
      return { error: errorResponse(422, 'validation_failed', 'after must be <deployment_id>/<advisory_id>') };
    }
    after = { deploymentId: parts[0], advisoryId: parts[1] };
  }
  const { view, error } = parseReadView(state, query);
  if (error) return { error };
  let ecosystem = null;
  if (query.has('ecosystem')) {
    ecosystem = query.get('ecosystem');
    if (!isEcosystem(ecosystem)) {
      return { error: errorResponse(422, 'validation_failed', 'ecosystem must be one of plain, wren, heron, crane') };
    }
  }
  return {
    limit, after, view, ecosystem,
  };
}

function listExposures(state, callerKey, query) {
  const parsed = parseExposureQuery(state, query);
  if (parsed.error) return parsed.error;
  let deploymentIds = state.sortedDeploymentIds;
  if (query.has('deployment_id')) {
    const dep = visibleDeployment(state, callerKey, query.get('deployment_id'));
    if (!dep) return notFound('deployment');
    deploymentIds = [dep.deployment_id];
  }
  const {
    limit, after, view, ecosystem,
  } = parsed;
  const page = [];
  let hasMore = false;
  for (const depId of deploymentIds) {
    if (after && depId < after.deploymentId) continue;
    const dep = state.deployments.get(depId);
    if (!visibleDeployment(state, callerKey, depId)) continue;
    if (!state.mayHaveExposures(dep, view)) continue;
    for (const exposure of state.sortedExposures(dep, view)) {
      if (after && depId === after.deploymentId && exposure.advisory_id <= after.advisoryId) continue;
      if (ecosystem !== null && exposure.ecosystem !== ecosystem) continue;
      if (page.length === limit) { hasMore = true; break; }
      page.push(state.exposureView(exposure, view));
    }
    if (hasMore) break;
  }
  return respond(200, { exposures: page, has_more: hasMore });
}

/** Read-only routes. */
const READS = [
  {
    path: ['deployments', ':id'],
    roles: ['team', 'ops'],
    run(state, callerKey, params, query) {
      const dep = visibleDeployment(state, callerKey, params.id);
      if (!dep) return notFound('deployment');
      const { asOf, error } = parseAsOf(state, query);
      if (error) return error;
      return respond(200, { deployment: state.deploymentView(dep, asOf) });
    },
  },
  {
    path: ['advisories', ':id'],
    roles: ['ops'],
    run(state, _callerKey, params) {
      const record = state.advisories.get(params.id);
      return record ? respond(200, { advisory: state.advisoryView(record) }) : notFound('advisory');
    },
  },
  {
    path: ['exposures'],
    roles: ['team', 'ops'],
    run: (state, callerKey, _params, query) => listExposures(state, callerKey, query),
  },
  {
    path: ['summary'],
    roles: ['ops'],
    run(state, _callerKey, _params, query) {
      const { view, error } = parseReadView(state, query);
      return error || respond(200, state.summary(view));
    },
  },
];

/** Whether `rawBody` is the same JSON as the remembered request's body (§4). */
function sameBody(earlier, rawBody) {
  if (earlier.canon === null) earlier.canon = v.canonical(earlier.rawBody);
  return earlier.canon === v.canonical(rawBody);
}

function matchPath(pattern, segments) {
  if (pattern.length !== segments.length) return null;
  const params = {};
  for (let i = 0; i < pattern.length; i += 1) {
    if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = segments[i];
    else if (pattern[i] !== segments[i]) return null;
  }
  return params;
}

function findRoute(routes, segments) {
  for (const route of routes) {
    const params = matchPath(route.path, segments);
    if (params) return { route, params };
  }
  return null;
}

function splitPath(pathname) {
  try {
    return pathname.split('/').filter((s) => s.length > 0).map(decodeURIComponent);
  } catch (_err) {
    return null;
  }
}

/**
 * The service: routes requests, applies them to the state and records every state change
 * as a journal entry. Replaying the entries in order rebuilds the same state.
 */
class App {
  /**
   * @param planner from makePlanner()
   * @param journal {append(entry), rewrite(entries)}; called before the response is released
   */
  constructor({ planner, journal }) {
    this.planner = planner;
    this.journal = journal;
    this.state = new State(null);
    this.entries = [];
    this.ledger = new ExportLedger(EXPORT_DOMAINS[EXPORT_VERSION]);
  }

  /** Rebuilds state from journal entries (startup). Throws when an entry cannot be applied. */
  load(entries) {
    this.state = App.replay(entries, this.planner);
    this.entries = entries.slice();
    this.ledger = new ExportLedger(EXPORT_DOMAINS[EXPORT_VERSION], entries);
  }

  static replay(entries, planner) {
    let state = new State(null);
    for (const entry of entries) {
      if (entry.t === 'reset') {
        state = new State(validateReset(entry.b));
      } else if (entry.t === 'm') {
        const segments = splitPath(entry.p);
        const found = segments && findRoute(MUTATIONS, segments);
        if (!found) throw new Error(`journal entry has unknown path ${entry.p}`);
        App.runMutation(state, planner, {
          callerKey: entry.c,
          ...found,
          path: entry.p,
          rawBody: entry.b,
          body: found.route.validate(entry.b, state, found.params),
          key: entry.k,
          recordedUpgrades: entry.u,
          stage: entryStage(entry),
        });
      } else {
        throw new Error('journal entry has unknown type');
      }
    }
    return state;
  }

  /**
   * Everything after the body check: repeated key, stale_time, then the state the request
   * needs (§4). Returns the response and, when the request leaves a record, its journal entry.
   * A request an earlier stage's service completed (`stage` 1 to 3) is held to that stage's
   * rules and keeps that stage's response for repeats.
   */
  static runMutation(state, planner, request) {
    const {
      callerKey, route, params, path, rawBody, body, key, recordedUpgrades, stage,
    } = request;
    state.changed();
    if (!state.idempotency.has(callerKey)) state.idempotency.set(callerKey, new Map());
    const keys = state.idempotency.get(callerKey);
    const earlier = keys.get(key);
    if (earlier) {
      if (earlier.path === path && sameBody(earlier, rawBody)) return { response: respond(earlier.status, earlier.body) };
      return { response: conflict('idempotency_key_reuse', 'this key was used for a different request') };
    }
    let response;
    const context = { planner, recordedUpgrades, callerKey };
    const earliest = earliestDay(state, route, stage);
    if (body.day < earliest) {
      // Earlier stages' services wrote this message, and their responses repeat byte for byte.
      const message = earliest === state.highestDay
        ? `day ${body.day} is before the latest accepted day ${state.highestDay}`
        : `day ${body.day} is before day ${earliest}, the earliest a scan may be dated now`;
      response = conflict('stale_time', message);
    } else {
      state.nextMoment();
      response = route.apply(state, params, body, context);
      if (response.status < 300) state.acceptDay(body.day);
    }
    const remembered = stage < CURRENT_STAGE ? earlierStageView(response.body, ADDED_SINCE[stage]) : response.body;
    // The body's canonical form is worked out only if the key comes again: most never do.
    keys.set(key, {
      path, rawBody, canon: null, status: response.status, body: remembered,
    });
    const entry = { t: 'm', c: callerKey, p: path, k: key, b: rawBody };
    if (context.upgrades) entry.u = context.upgrades;
    if (stage < CURRENT_STAGE) {
      entry[`s${stage}`] = true;
      // Late scans and reads of what was known start where the earlier stage's record ends;
      // reads of the past too when that stage kept no history (stages 1 and 2).
      state.importFloor = state.highestDay;
      if (stage < 3) state.historyFloor = state.highestDay;
    }
    return { response, entry };
  }

  /**
   * @param req {method, pathname, query: URLSearchParams, headers (lower-case names), rawBody}
   * @returns {status, body} where body null means no content
   */
  handle(req) {
    try {
      return this.route(req);
    } catch (err) {
      if (err instanceof v.ValidationError) return errorResponse(422, 'validation_failed', err.message);
      throw err;
    }
  }

  route(req) {
    const segments = splitPath(req.pathname);
    if (!segments) return notFound('path');
    if (UNAUTHENTICATED_ROOTS.has(segments[0])) return this.routeUnauthenticated(req, segments);
    const mutation = req.method === 'POST' ? findRoute(MUTATIONS, segments) : null;
    const read = req.method === 'GET' ? findRoute(READS, segments) : null;
    const found = mutation || read;
    if (!found) return notFound('path');

    const callerKey = this.authenticate(req.headers.authorization);
    if (!callerKey) return errorResponse(401, 'unauthenticated', 'missing or unknown token');
    if (!found.route.roles.includes(callerKind(callerKey))) {
      return errorResponse(403, 'forbidden', 'this caller may not make this request');
    }
    if (read) return read.route.run(this.state, callerKey, read.params, req.query);
    // Keys compare the normalized path, so "/releases/" or an encoded id is the same request.
    return this.mutate(req, callerKey, mutation, `/${segments.join('/')}`);
  }

  mutate(req, callerKey, found, path) {
    const { route, params } = found;
    if (route.pathCheck) {
      const missing = route.pathCheck(this.state, params);
      if (missing) return missing;
    }
    const rawBody = v.parseJson(req.rawBody);
    const body = route.validate(rawBody, this.state, params);
    const key = req.headers['idempotency-key'];
    if (typeof key !== 'string' || key.length < 1 || key.length > MAX_KEY_LENGTH) {
      v.fail('Idempotency-Key header must be 1 to 200 characters');
    }
    const { response, entry } = App.runMutation(this.state, this.planner, {
      callerKey, route, params, path, rawBody, body, key, recordedUpgrades: null, stage: CURRENT_STAGE,
    });
    if (entry) this.record(entry);
    return response;
  }

  authenticate(header) {
    // The auth scheme name is case-insensitive (RFC 7235); the token is matched exactly.
    if (typeof header !== 'string' || !/^bearer /i.test(header)) return null;
    const token = header.slice('Bearer '.length);
    if (token.length === 0) return null;
    return this.state.callerForToken(token) || null;
  }

  record(entry) {
    this.entries.push(entry);
    this.ledger.add(entry);
    this.journal.append(entry);
  }

  routeUnauthenticated(req, segments) {
    const path = segments.join('/');
    if (req.method === 'GET' && path === 'health') return respond(200, { status: 'ok' });
    if (req.method === 'GET' && path === 'dashboard') return htmlResponse(DASHBOARD_HTML);
    if (req.method === 'POST' && path === '_test/reset') return this.reset(req.rawBody);
    if (req.method === 'GET' && path === '_test/export') return this.exportDocument();
    if (req.method === 'POST' && path === '_test/import') return this.importDocument(req.rawBody);
    return notFound('path');
  }

  reset(rawText) {
    const body = validateReset(v.parseJson(rawText));
    this.replaceAll([{ t: 'reset', b: body }]);
    return respond(204, null);
  }

  /** The export document, written out as JSON.stringify would write it. */
  exportDocument() {
    const text = `{"format":${JSON.stringify(EXPORT_FORMAT)},"version":${EXPORT_VERSION},`
      + `"entries":${this.ledger.entriesText()},"checksum":${JSON.stringify(this.ledger.checksum())}}`;
    return { status: 200, body: text, contentType: 'application/json' };
  }

  importDocument(rawText) {
    let doc;
    try {
      doc = JSON.parse(rawText);
    } catch (_err) {
      v.fail('import document is not valid JSON');
    }
    v.expectObject(doc, 'document', ['format', 'version', 'entries', 'checksum']);
    if (doc.format !== EXPORT_FORMAT || !Object.prototype.hasOwnProperty.call(EXPORT_DOMAINS, doc.version)
        || !Array.isArray(doc.entries) || typeof doc.checksum !== 'string') {
      v.fail('document was not produced by this service');
    }
    // A current document's entries are kept as they are, so the ledger that checks its
    // checksum is the one the imported state exports from.
    const current = doc.version === EXPORT_VERSION;
    const ledger = current ? new ExportLedger(EXPORT_DOMAINS[EXPORT_VERSION], doc.entries) : null;
    const checksum = current ? ledger.checksum() : checksumOf(EXPORT_DOMAINS[doc.version], doc.entries);
    if (doc.checksum !== checksum) v.fail('document was not produced by this service');
    // An earlier stage's document holds requests its service completed: their repeats keep
    // its responses (spec stages 2 to 4, "Upgrades").
    const entries = doc.version < EXPORT_VERSION ? doc.entries.map(markStage(doc.version)) : doc.entries;
    let state;
    try {
      state = App.replay(entries, this.planner);
    } catch (_err) {
      v.fail('document does not describe a valid state');
    }
    this.install(entries, state, ledger);
    return respond(204, null);
  }

  replaceAll(entries) {
    this.install(entries, App.replay(entries, this.planner));
  }

  install(entries, state, ledger = null) {
    const kept = ledger || new ExportLedger(EXPORT_DOMAINS[EXPORT_VERSION], entries);
    this.journal.rewrite(entries, kept.texts);
    this.state = state;
    this.entries = entries.slice();
    this.ledger = kept;
  }
}

module.exports = { App };
