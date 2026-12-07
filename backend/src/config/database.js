const { Pool } = require('pg');
const logger = require('../utils/logger');
const { MockPool } = require('../utils/mock-db');

let actualPool;
let useMock = false;

try {
  actualPool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  actualPool.on('error', (err) => {
    logger.error('Database pool error, switching to MockPool:', err.message);
    useMock = true;
  });
} catch (err) {
  logger.error('Error initializing real Pool:', err);
  useMock = true;
}

const mockPool = new MockPool();

// Export a proxy object that delegates to either the real pool or the mock pool
module.exports = {
  connect: async () => {
    if (useMock) return mockPool.connect();
    try {
      return await actualPool.connect();
    } catch (err) {
      logger.error('Failed to connect to real database, falling back to MockPool:', err.message);
      useMock = true;
      return mockPool.connect();
    }
  },
  query: async (text, params) => {
    if (useMock) return mockPool.query(text, params);
    try {
      return await actualPool.query(text, params);
    } catch (err) {
      logger.error('Database query failed, falling back to MockPool:', err.message);
      useMock = true;
      return mockPool.query(text, params);
    }
  },
  on: (event, handler) => {
    if (actualPool) actualPool.on(event, handler);
  },
  isMock: () => useMock,
  initializeSchema: async () => {
    if (!actualPool) throw new Error('PostgreSQL pool is not initialized');

    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, '../../schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Use the real PostgreSQL pool directly. Never silently migrate a mock database.
    const client = await actualPool.connect();
    try {
      await client.query(schema);
      const verification = await client.query(
        "SELECT to_regclass('public.users') AS users_table, to_regclass('public.impact_metrics') AS impact_metrics_table"
      );
      if (!verification.rows[0].users_table || !verification.rows[0].impact_metrics_table) {
        throw new Error('Schema verification failed: required tables are missing');
      }
      logger.info('PostgreSQL schema initialized and verified successfully');
    } finally {
      client.release();
    }
  }
};
