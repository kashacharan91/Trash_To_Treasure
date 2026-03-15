const logger = require('./logger');

class MockRedis {
  constructor() {
    this.storage = new Map();
    logger.info('Initialized Mock Redis Client');
  }

  async connect() {
    return Promise.resolve();
  }

  async get(key) {
    return this.storage.get(key);
  }

  async set(key, value) {
    this.storage.set(key, value);
    return 'OK';
  }

  async setex(key, seconds, value) {
    this.storage.set(key, value);
    // Timeout logic could be added here if needed
    return 'OK';
  }

  async del(key) {
    this.storage.delete(key);
    return 1;
  }

  on(event, callback) {
    // No-op
  }
}

module.exports = { MockRedis };
