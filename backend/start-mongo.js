const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const dataDir = path.join(__dirname, 'data', 'mongodb');
fs.mkdirSync(dataDir, { recursive: true });

(async () => {
  try {
    console.log('Starting local MongoDB on 127.0.0.1:27017...');
    const mongod = await MongoMemoryServer.create({
      instance: {
        ip: '127.0.0.1',
        port: 27017,
        dbPath: dataDir,
        storageEngine: 'wiredTiger',
      },
    });

    console.log(`MongoDB is running at ${mongod.getUri()}`);
    console.log(`Persistent data directory: ${dataDir}`);
    console.log('Press Ctrl+C to stop MongoDB.');

    const shutdown = async () => {
      console.log('\nStopping MongoDB...');
      await mongod.stop();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start MongoDB:', error.message);
    process.exit(1);
  }
})();
