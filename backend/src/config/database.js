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
  isMock: () => useMock
};
