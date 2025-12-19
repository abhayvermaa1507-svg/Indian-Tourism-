// Mock for @heyputer/puter.js
const puter = {
  fs: {
    write: jest.fn().mockResolvedValue(undefined),
    read: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined),
  },
  kv: {
    set: jest.fn().mockResolvedValue(undefined),
    get: jest.fn().mockResolvedValue(undefined),
    del: jest.fn().mockResolvedValue(undefined),
  },
};

module.exports = puter;