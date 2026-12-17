'use strict';

const crypto = require('crypto');
const { State, teamCaller } = require('./state');
const v = require('./validate');

const EXPORT_FORMAT = 'exposure-export';
const EXPORT_VERSION = 1;
// Mixed into the export checksum so that only documents this service wrote verify.
const EXPORT_DOMAIN = 'exposure-service/export/v1\n';
const MAX_KEY_LENGTH = 200;

function respond(status, body) {
  return { status, body };
}

function errorResponse(status, code, message) {
  return respond(status, { error: { code, message } });
}

const notFound = (what) => errorResponse(404, 'not_found', `${what} not found`);
const conflict = (code, message) => errorResponse(409, code, message);

function callerKind(callerKey) {
  return callerKey.startsWith('team:') ? 'team' : callerKey;
}

function exportChecksum(entries) {
  return crypto.createHash('sha256').update(EXPORT_DOMAIN + v.canonical(entries)).digest('hex');
}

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

function validateRelease(body) {
  v.expectObject(body, 'body', ['package', 'version', 'day']);
  v.expectPackage(body.package);
  v.expectVersion(body.version);
  v.expectDay(body.day);
  return body;
}

function validateAdvisory(body) {
  v.expectObject(body, 'body', ['advisory_id', 'package', 'ranges', 'severity', 'likelihood', 'day']);
  v.expectId(body.advisory_id, 'advisory_id');
  v.expectPackage(body.package);
  const parsedRanges = v.expectArray(body.ranges, 'ranges', 1, 10).map(v.expectRange);
  v.expectInt(body.severity, 'severity', 0, 100);
  v.expectInt(body.likelihood, 'likelihood', 0, 1000);
  v.expectDay(body.day);
  return { ...body, parsedRanges };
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
  for (const entry of v.expectArray(body.packages, 'packages')) {
    v.expectObject(entry, 'package entry', ['package', 'version']);
    v.expectPackage(entry.package);
    v.expectVersion(entry.version);
    if (seen.has(entry.package)) v.fail(`package ${entry.package} is listed twice`);
    seen.add(entry.package);
  }
  return body;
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
      if (state.isReleased(body.package, body.version)) {
        return conflict('already_released', 'this package version is already released');
      }
      state.addRelease(body.package, body.version);
      return respond(201, { release: { package: body.package, version: body.version, day: body.day } });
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
    validate: validateDayOnly,
    apply(state, params, body) {
      if (state.advisories.get(params.id).exploited_day !== null) {
        return conflict('already_exploited', 'the advisory is already flagged exploited');
      }
      return respond(200, { advisory: state.advisoryView(state.markExploited(params.id, body.day)) });
    },
  },
  {
    path: ['deployments', ':id', 'scans'],
    roles: ['scanner'],
    pathCheck: deploymentInPath,
    validate: validateScan,
    apply(state, params, body) {
      for (const entry of body.packages) {
        if (!state.isReleased(entry.package, entry.version)) {
          return conflict('unknown_release', `${entry.package} ${entry.version} has not been released`);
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
      const dep = state.applyChange(params.id, body);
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
      const upgrades = context.recordedUpgrades || context.planner.plan(state, body.day, body.slots);
      const plan = { day: body.day, slots: body.slots, upgrades };
      state.plans.set(body.day, plan);
      context.upgrades = upgrades;
      return respond(201, { plan });
    },
  },
];

function visibleDeployment(state, callerKey, id) {
  const dep = state.deployments.get(id);
  if (!dep) return null;
  if (callerKind(callerKey) === 'team' && teamCaller(dep.team_id) !== callerKey) return null;
  return dep;
}

function parseExposureQuery(query) {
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
  return { limit, after };
}

function listExposures(state, callerKey, query) {
  const parsed = parseExposureQuery(query);
  if (parsed.error) return parsed.error;
  let deploymentIds = state.sortedDeploymentIds;
  if (query.has('deployment_id')) {
    const dep = visibleDeployment(state, callerKey, query.get('deployment_id'));
    if (!dep) return notFound('deployment');
    deploymentIds = [dep.deployment_id];
  }
  const { limit, after } = parsed;
  const page = [];
  let hasMore = false;
  for (const depId of deploymentIds) {
    if (after && depId < after.deploymentId) continue;
    const dep = state.deployments.get(depId);
    if (!visibleDeployment(state, callerKey, depId) || dep.exposures.size === 0) continue;
    for (const exposure of state.sortedExposures(dep)) {
      if (after && depId === after.deploymentId && exposure.advisory_id <= after.advisoryId) continue;
      if (page.length === limit) { hasMore = true; break; }
      page.push(state.exposureView(exposure));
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
    run(state, callerKey, params) {
      const dep = visibleDeployment(state, callerKey, params.id);
      return dep ? respond(200, { deployment: state.deploymentView(dep) }) : notFound('deployment');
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
    run: (state) => respond(200, state.summary()),
  },
];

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
  }

  /** Rebuilds state from journal entries (startup). Throws when an entry cannot be applied. */
  load(entries) {
    this.state = App.replay(entries, this.planner);
    this.entries = entries.slice();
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
        const body = found.route.validate(entry.b);
        App.runMutation(state, planner, entry.c, found.route, found.params, entry.p, entry.b, body,
          entry.k, entry.u);
      } else {
        throw new Error('journal entry has unknown type');
      }
    }
    return state;
  }

  /**
   * Everything after the body check: repeated key, stale_time, then the state the request
   * needs (§4). Returns the response and, when the request leaves a record, its journal entry.
   */
  static runMutation(state, planner, callerKey, route, params, path, rawBody, body, key, recordedUpgrades) {
    if (!state.idempotency.has(callerKey)) state.idempotency.set(callerKey, new Map());
    const keys = state.idempotency.get(callerKey);
    const canon = v.canonical(rawBody);
    const earlier = keys.get(key);
    if (earlier) {
      if (earlier.path === path && earlier.canon === canon) return { response: respond(earlier.status, earlier.body) };
      return { response: conflict('idempotency_key_reuse', 'this key was used for a different request') };
    }
    let response;
    const context = { planner, recordedUpgrades };
    if (body.day < state.highestDay) {
      response = conflict('stale_time', `day ${body.day} is before the latest accepted day ${state.highestDay}`);
    } else {
      response = route.apply(state, params, body, context);
      if (response.status < 300) state.highestDay = Math.max(state.highestDay, body.day);
    }
    keys.set(key, { path, canon, status: response.status, body: response.body });
    const entry = { t: 'm', c: callerKey, p: path, k: key, b: rawBody };
    if (context.upgrades) entry.u = context.upgrades;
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
    if (segments[0] === '_test' || segments[0] === 'health') return this.routeUnauthenticated(req, segments);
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

  mutate(req, callerKey, { route, params }, path) {
    if (route.pathCheck) {
      const missing = route.pathCheck(this.state, params);
      if (missing) return missing;
    }
    const rawBody = v.parseJson(req.rawBody);
    const body = route.validate(rawBody);
    const key = req.headers['idempotency-key'];
    if (typeof key !== 'string' || key.length < 1 || key.length > MAX_KEY_LENGTH) {
      v.fail('Idempotency-Key header must be 1 to 200 characters');
    }
    const { response, entry } = App.runMutation(this.state, this.planner, callerKey, route, params,
      path, rawBody, body, key, null);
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
    this.journal.append(entry);
  }

  routeUnauthenticated(req, segments) {
    const path = segments.join('/');
    if (req.method === 'GET' && path === 'health') return respond(200, { status: 'ok' });
    if (req.method === 'POST' && path === '_test/reset') return this.reset(req.rawBody);
    if (req.method === 'GET' && path === '_test/export') return respond(200, this.exportDocument());
    if (req.method === 'POST' && path === '_test/import') return this.importDocument(req.rawBody);
    return notFound('path');
  }

  reset(rawText) {
    const body = validateReset(v.parseJson(rawText));
    this.replaceAll([{ t: 'reset', b: body }]);
    return respond(204, null);
  }

  exportDocument() {
    return {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      entries: this.entries,
      checksum: exportChecksum(this.entries),
    };
  }

  importDocument(rawText) {
    let doc;
    try {
      doc = JSON.parse(rawText);
    } catch (_err) {
      v.fail('import document is not valid JSON');
    }
    v.expectObject(doc, 'document', ['format', 'version', 'entries', 'checksum']);
    if (doc.format !== EXPORT_FORMAT || doc.version !== EXPORT_VERSION || !Array.isArray(doc.entries)
        || typeof doc.checksum !== 'string' || doc.checksum !== exportChecksum(doc.entries)) {
      v.fail('document was not produced by this service');
    }
    let state;
    try {
      state = App.replay(doc.entries, this.planner);
    } catch (_err) {
      v.fail('document does not describe a valid state');
    }
    this.install(doc.entries, state);
    return respond(204, null);
  }

  replaceAll(entries) {
    this.install(entries, App.replay(entries, this.planner));
  }

  install(entries, state) {
    this.journal.rewrite(entries);
    this.state = state;
    this.entries = entries.slice();
  }
}

module.exports = { App };
