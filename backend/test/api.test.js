const assert = require('node:assert/strict');
const { afterEach, beforeEach, test } = require('node:test');
const { createApp } = require('../src/app');
const { createDatabase } = require('../src/db');

let db;
let server;
let baseUrl;

beforeEach(async () => {
  db = createDatabase(':memory:');
  server = createApp(db).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  db.close();
});

test('creates and lists a validated observation', async () => {
  const created = await fetch(`${baseUrl}/api/v1/observations`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      roadName: 'Aykel Main Road',
      location: 'Market junction',
      trafficLevel: 'heavy',
      latitude: 12.12,
      longitude: 37.79,
    }),
  });

  assert.equal(created.status, 201);
  const { data } = await created.json();
  assert.equal(data.trafficLevel, 'heavy');
  assert.equal(data.latitude, 12.12);
  assert.ok(data.id);

  const listed = await fetch(`${baseUrl}/api/v1/observations?page=1&pageSize=10`);
  const response = await listed.json();
  assert.equal(response.pagination.total, 1);
  assert.equal(response.data[0].roadName, 'Aykel Main Road');
});

test('rejects invalid coordinates and reports validation details', async () => {
  const response = await fetch(`${baseUrl}/api/v1/incidents`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      roadName: 'Aykel Main Road',
      location: 'Market junction',
      severity: 'high',
      description: 'Blocked lane',
      latitude: 12.12,
    }),
  });

  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.details.some((detail) => detail.field === 'latitude'));
});

test('tracks incident lifecycle and dashboard active count', async () => {
  const created = await fetch(`${baseUrl}/api/v1/incidents`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      roadName: 'Aykel Main Road',
      location: 'Market junction',
      severity: 'critical',
      description: 'Road blocked',
    }),
  });
  const { data: incident } = await created.json();

  const dashboardBefore = await (await fetch(`${baseUrl}/api/v1/dashboard`)).json();
  assert.equal(dashboardBefore.activeIncidentCount, 1);
  assert.equal(dashboardBefore.recentActivity[0].type, 'incident');

  const updated = await fetch(`${baseUrl}/api/v1/incidents/${incident.id}/status`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'resolved' }),
  });
  assert.equal(updated.status, 200);

  const dashboardAfter = await (await fetch(`${baseUrl}/api/v1/dashboard`)).json();
  assert.equal(dashboardAfter.activeIncidentCount, 0);
});

test('returns a consistent not-found error for missing incidents', async () => {
  const response = await fetch(`${baseUrl}/api/v1/incidents/999/status`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'resolved' }),
  });
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, 'NOT_FOUND');
});
