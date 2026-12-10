const mongoose = require('mongoose');

let memoryServer = null;
let usingMemoryDb = false;

/**
 * Connect to MongoDB using MONGO_URI.
 * In development, if local MongoDB is unreachable and USE_MEMORY_DB_FALLBACK=true,
 * gracefully falls back to mongodb-memory-server so the app & demo work out of the box.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (mongoUri) {
    try {
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 4000,
      });
      usingMemoryDb = false;
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return { conn, usingMemoryDb };
    } catch (err) {
      const allowFallback =
        process.env.USE_MEMORY_DB_FALLBACK === 'true' &&
        process.env.NODE_ENV !== 'production';

      if (!allowFallback) {
        console.error('MongoDB connection error:', err.message);
        throw err;
      }

      console.warn(
        `Primary MONGO_URI unreachable (${err.message}). Starting in-memory MongoDB fallback for local dev/demo...`
      );
    }
  }

  // Fallback to mongodb-memory-server in non-production environments
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'rentindore',
      },
    });
    const uri = memoryServer.getUri();
    const conn = await mongoose.connect(uri);
    usingMemoryDb = true;
    console.log(`In-memory MongoDB started: ${uri}`);
    return { conn, usingMemoryDb };
  } catch (memErr) {
    console.error('Failed to start MongoDB or in-memory fallback:', memErr.message);
    throw memErr;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function isUsingMemoryDb() {
  return usingMemoryDb;
}

module.exports = {
  connectDB,
  disconnectDB,
  isUsingMemoryDb,
};
