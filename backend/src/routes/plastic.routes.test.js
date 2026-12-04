jest.mock('../config/database', () => ({
  connect: jest.fn(),
  isMock: jest.fn(() => false),
}));

jest.mock('../middleware/auth.middleware', () => ({
  authenticateToken: (req, res, next) => {
    req.user = { id: 'existing-session-user' };
    next();
  },
  adminOnly: (req, res, next) => next(),
}));

jest.mock('../services/collection-approval.service', () => ({
  awardCollectionPoints: jest.fn(),
}));

const express = require('express');
const request = require('supertest');
const pool = require('../config/database');
const { awardCollectionPoints } = require('../services/collection-approval.service');
const router = require('./plastic.routes');

describe('plastic collection submissions', () => {
  const client = {
    query: jest.fn(),
    release: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    client.query.mockReset();
    client.release.mockReset();
    pool.isMock.mockReturnValue(false);
    pool.connect.mockResolvedValue(client);
  });

  test('explains when the signed-in user is missing from PostgreSQL', async () => {
    const foreignKeyError = new Error('Foreign key violation');
    foreignKeyError.code = '23503';
    client.query.mockImplementation(async (query) => {
      if (query === 'BEGIN') return { rows: [] };
      if (query.includes('INSERT INTO collection_submissions')) throw foreignKeyError;
      return { rows: [] };
    });

    const app = express();
    app.use(express.json());
    app.use('/', router);

    const response = await request(app)
      .post('/submit')
      .send({ plastic_type: 'PET', weight: 5, location: 'Pune' });

    expect(response.status).toBe(401);
    expect(response.body.error).toMatch(/account is not registered in PostgreSQL/i);
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  test('auto-approves a new self-reported collection and returns awarded points', async () => {
    const submission = {
      id: 'submission-1',
      user_id: 'existing-session-user',
      plastic_type: 'PET',
      weight_kg: '5',
    };
    client.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [submission] })
      .mockResolvedValueOnce({ rows: [] });
    awardCollectionPoints.mockResolvedValue({ pointsAwarded: 50, unlockedBadges: [] });

    const app = express();
    app.use(express.json());
    app.use('/', router);

    const response = await request(app)
      .post('/submit')
      .send({ plastic_type: 'PET', weight: 5, location: 'Pune' });

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('verified');
    expect(response.body.pointsAwarded).toBe(50);
    expect(response.body.message).toMatch(/self-reported weight/i);
    expect(client.query.mock.calls[1][0]).toContain('review_notes');
    expect(client.query.mock.calls[1][0]).toContain("'verified'");
    expect(client.query.mock.calls[1][1][5]).toMatch(/self-reported/i);
    expect(awardCollectionPoints).toHaveBeenCalledWith(client, submission);
    expect(client.query).toHaveBeenLastCalledWith('COMMIT');
  });
});
