import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './helpers/load-typescript.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function zString() { return { optional() { return this; } }; }
function zObject() { return { safeParse(value) { return value && typeof value.applicationId === 'string' && typeof value.environmentId === 'string' ? { success: true, data: value } : { success: false, error: { issues: ['required ids'] } }; } }; }
function fixture(environment) {
  const calls = { where: [], create: [], team: [], policy: [] };
  const prisma = { environment: { findUnique: async (args) => { calls.where.push(args); return environment && environment.id === args.where.id && (!args.where.applicationId || environment.applicationId === args.where.applicationId) ? environment : null; } } };
  const service = { createDeployment: async (args) => { calls.create.push(args); return { id: 'dep-1', status: 'BUILDING', ...args }; } };
  const next = { NextResponse: { json(body, init = {}) { return { body, status: init.status || 200 }; } } };
  return { calls, prisma, service, next };
}
async function routeWith(f) {
  return loadTypeScript('app/api/deployments/route.js', { root, aliasRoot: root, stubs: {
    'next/server': f.next,
    zod: { z: { string: zString, object: () => zObject() } },
    '@/lib/prisma': { prisma: f.prisma },
    '@/lib/session': { getActor: async () => ({ id: 'actor-1' }), getTeamRole: async args => { f.calls.team.push(args); return 'OWNER'; } },
    '@/lib/rbac': { canDeployToEnvironment: (...args) => { f.calls.policy.push(['environment',...args]); return true; }, canPerform: (...args) => { f.calls.policy.push(['action',...args]); return true; } },
    '@/lib/platform-service': f.service
  }});
}
function request(payload) { return { async json() { return payload; } }; }

test('mismatched application and environment is rejected before creation', async () => {
  const f = fixture({ id:'env-from-app-b', applicationId:'app-b' }); const route = await routeWith(f);
  const response = await route.POST(request({ applicationId: 'app-a', environmentId: 'env-from-app-b' }));
  assert.equal(response.status, 404);
  assert.equal(f.calls.where.length, 1);
  assert.equal(JSON.stringify(f.calls.where[0].where), JSON.stringify({ id: 'env-from-app-b', applicationId: 'app-a' }));
  assert.equal(f.calls.create.length, 0);
  assert.equal(f.calls.team.length, 0); assert.equal(f.calls.policy.length, 0);
});

test('matching application and environment preserves authorization and creates once', async () => {
  const f = fixture({ id: 'env-a', applicationId: 'app-a', slug: 'staging', deployLocked: false, application: { id: 'app-a', teamId: 'team-a', deployFrozen: false, team: {} } });
  const route = await routeWith(f);
  const response = await route.POST(request({ applicationId: 'app-a', environmentId: 'env-a', version: '1.2.3' }));
  assert.equal(response.status, 201);
  assert.equal(f.calls.create.length, 1);
  assert.equal(f.calls.create[0].applicationId, 'app-a');
  assert.equal(f.calls.create[0].environmentId, 'env-a');
  assert.equal(f.calls.create[0].actorUserId, 'actor-1');
  assert.equal(JSON.stringify(f.calls.team), JSON.stringify([{userId:'actor-1',teamId:'team-a'}]));
  assert.deepEqual(f.calls.policy, [['action','OWNER','deploy'],['environment','OWNER','staging']]);
  assert.equal(f.calls.create[0].version,'1.2.3');
});

test('environment lock still rejects before creation after ownership match', async () => {
  const f = fixture({ id: 'env-a', applicationId: 'app-a', slug: 'production', deployLocked: true, lockReason: 'freeze', application: { id: 'app-a', teamId: 'team-a', deployFrozen: false, team: {} } });
  const route = await routeWith(f);
  const response = await route.POST(request({ applicationId: 'app-a', environmentId: 'env-a' }));
  assert.equal(response.status, 423); assert.equal(f.calls.create.length, 0);
});


