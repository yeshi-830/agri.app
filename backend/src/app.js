const express = require('express');
const { z } = require('zod');
const {
  incidentInput,
  incidentQuery,
  listQuery,
  observationInput,
  statusInput,
} = require('./validation');

function toObservation(row) {
  return {
    id: row.id,
    roadName: row.road_name,
    location: row.location,
    trafficLevel: row.traffic_level,
    observedAt: row.observed_at,
    notes: row.notes,
    latitude: row.latitude,
    longitude: row.longitude,
    createdAt: row.created_at,
  };
}

function toIncident(row) {
  return {
    id: row.id,
    roadName: row.road_name,
    location: row.location,
    severity: row.severity,
    description: row.description,
    status: row.status,
    occurredAt: row.occurred_at,
    latitude: row.latitude,
    longitude: row.longitude,
    createdAt: row.created_at,
  };
}

function parseOrThrow(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const error = new Error('Request validation failed');
    error.status = 400;
    error.code = 'VALIDATION_ERROR';
    error.details = result.error.issues.map(({ path, message }) => ({
      field: path.join('.'),
      message,
    }));
    throw error;
  }
  return result.data;
}

function pagination(query) {
  return {
    limit: query.pageSize,
    offset: (query.page - 1) * query.pageSize,
  };
}

function pagedResponse(items, total, query) {
  return {
    data: items,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize),
    },
  };
}

function createApp(db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/health', (_req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok' });
  });

  app.get('/api/v1/dashboard', (_req, res) => {
    const observationCount = db.prepare('SELECT COUNT(*) AS count FROM observations').get().count;
    const activeIncidentCount = db.prepare(
      "SELECT COUNT(*) AS count FROM incidents WHERE status != 'resolved'",
    ).get().count;
    const recentActivity = db.prepare(`
      SELECT id, 'observation' AS type, road_name, location, observed_at AS happened_at,
             traffic_level AS summary
      FROM observations
      UNION ALL
      SELECT id, 'incident' AS type, road_name, location, occurred_at AS happened_at,
             severity || ' severity · ' || status AS summary
      FROM incidents
      ORDER BY happened_at DESC
      LIMIT 10
    `).all().map((row) => ({
      id: row.id,
      type: row.type,
      roadName: row.road_name,
      location: row.location,
      happenedAt: row.happened_at,
      summary: row.summary,
    }));

    res.json({ observationCount, activeIncidentCount, recentActivity });
  });

  app.get('/api/v1/observations', (req, res) => {
    const query = parseOrThrow(listQuery, req.query);
    const { limit, offset } = pagination(query);
    const items = db.prepare(`
      SELECT * FROM observations
      ORDER BY observed_at DESC, id DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset).map(toObservation);
    const total = db.prepare('SELECT COUNT(*) AS count FROM observations').get().count;
    res.json(pagedResponse(items, total, query));
  });

  app.post('/api/v1/observations', (req, res) => {
    const input = parseOrThrow(observationInput, req.body);
    const result = db.prepare(`
      INSERT INTO observations
        (road_name, location, traffic_level, observed_at, notes, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      input.roadName,
      input.location,
      input.trafficLevel,
      input.observedAt ? new Date(input.observedAt).toISOString() : new Date().toISOString(),
      input.notes || null,
      input.latitude ?? null,
      input.longitude ?? null,
    );
    const record = db.prepare('SELECT * FROM observations WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ data: toObservation(record) });
  });

  app.get('/api/v1/incidents', (req, res) => {
    const query = parseOrThrow(incidentQuery, req.query);
    const { limit, offset } = pagination(query);
    const filter = query.status ? 'WHERE status = ?' : '';
    const parameters = query.status
      ? [query.status, limit, offset]
      : [limit, offset];
    const items = db.prepare(`
      SELECT * FROM incidents
      ${filter}
      ORDER BY occurred_at DESC, id DESC
      LIMIT ? OFFSET ?
    `).all(...parameters).map(toIncident);
    const total = query.status
      ? db.prepare('SELECT COUNT(*) AS count FROM incidents WHERE status = ?').get(query.status).count
      : db.prepare('SELECT COUNT(*) AS count FROM incidents').get().count;
    res.json(pagedResponse(items, total, query));
  });

  app.post('/api/v1/incidents', (req, res) => {
    const input = parseOrThrow(incidentInput, req.body);
    const result = db.prepare(`
      INSERT INTO incidents
        (road_name, location, severity, description, occurred_at, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      input.roadName,
      input.location,
      input.severity,
      input.description,
      input.occurredAt ? new Date(input.occurredAt).toISOString() : new Date().toISOString(),
      input.latitude ?? null,
      input.longitude ?? null,
    );
    const record = db.prepare('SELECT * FROM incidents WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ data: toIncident(record) });
  });

  app.patch('/api/v1/incidents/:id/status', (req, res) => {
    const id = parseOrThrow(
      z.object({ id: z.coerce.number().int().positive() }),
      req.params,
    ).id;
    const { status } = parseOrThrow(statusInput, req.body);
    const result = db.prepare('UPDATE incidents SET status = ? WHERE id = ?').run(status, id);
    if (result.changes === 0) {
      const error = new Error('Incident not found');
      error.status = 404;
      error.code = 'NOT_FOUND';
      throw error;
    }

    const record = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
    res.json({ data: toIncident(record) });
  });

  app.use((_req, _res, next) => {
    const error = new Error('Route not found');
    error.status = 404;
    error.code = 'NOT_FOUND';
    next(error);
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return res.status(400).json({
        error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' },
      });
    }
    if (error.status) {
      return res.status(error.status).json({
        error: {
          code: error.code || 'REQUEST_ERROR',
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      });
    }
    console.error('Unhandled API error:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
    });
  });

  return app;
}

module.exports = { createApp };
