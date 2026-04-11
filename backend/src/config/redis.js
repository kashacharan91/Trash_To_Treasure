const redis = require('redis');
const logger = require('../utils/logger');
const { MockRedis } = require('../utils/mock-redis');

let actualClient;
let mockClient = new MockRedis();
let useMock = false;

try {
  const url = `redis://${process.env.REDIS_PASSWORD ? `:${process.env.REDIS_PASSWORD}@` : ''}${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}/${process.env.REDIS_DB || 0}`;
  
  actualClient = redis.createClient({
    url: url,
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 3) {
          logger.warn('Redis reconnection failed, staying with MockRedis');
          useMock = true;
          return new Error('Max retries reached');
        }
        return Math.min(retries * 100, 3000);
      }
    }
  });

  actualClient.on('error', (err) => {
    if (!useMock) {
      logger.error('Redis connection failed, falling back to MockRedis:', err.message || 'Connection refused');
      useMock = true;
    }
  });

  if (process.env.NODE_ENV !== 'test') {
    actualClient.connect().catch(err => {
      if (!useMock) {
        logger.error('Redis failed to connect initially:', err.message || 'Connection refused');
        useMock = true;
      }
    });
  }
} catch (err) {
  logger.error('Failed to initialize Redis client:', err);
  useMock = true;
}

// Export a delegation object
module.exports = {
  get: async (key) => useMock ? mockClient.get(key) : actualClient.get(key),
  set: async (key, val) => useMock ? mockClient.set(key, val) : actualClient.set(key, val),
  setex: async (key, sec, val) => useMock ? mockClient.setex(key, sec, val) : actualClient.setex(key, sec, val),
  del: async (key) => useMock ? mockClient.del(key) : actualClient.del(key),
  on: (event, cb) => { if (!useMock && actualClient) actualClient.on(event, cb); }
};

