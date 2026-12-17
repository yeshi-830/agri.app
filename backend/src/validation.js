const { z } = require('zod');

const coordinates = {
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
};

function requireCoordinatePair(value, context) {
  if ((value.latitude === undefined) !== (value.longitude === undefined)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Latitude and longitude must be provided together',
      path: ['latitude'],
    });
  }
}

const observationInput = z.object({
  roadName: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(240),
  trafficLevel: z.enum(['light', 'moderate', 'heavy']),
  observedAt: z.string().datetime({ offset: true }).optional(),
  notes: z.string().trim().max(1000).optional(),
  ...coordinates,
}).strict().superRefine(requireCoordinatePair);

const incidentInput = z.object({
  roadName: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(240),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  description: z.string().trim().min(1).max(2000),
  occurredAt: z.string().datetime({ offset: true }).optional(),
  ...coordinates,
}).strict().superRefine(requireCoordinatePair);

const statusInput = z.object({
  status: z.enum(['open', 'investigating', 'resolved']),
}).strict();

const listQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

const incidentQuery = listQuery.extend({
  status: z.enum(['open', 'investigating', 'resolved']).optional(),
});

module.exports = {
  incidentInput,
  incidentQuery,
  listQuery,
  observationInput,
  statusInput,
};
