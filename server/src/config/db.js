import dns from 'dns';
import mongoose from 'mongoose';
import env from './env.js';

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Returns true if connected, or false when MONGO_URI is not configured yet.
 */
export const connectDB = async () => {
  if (!env.mongoUri || env.mongoUri.includes('<username>')) {
    console.warn(
      '[DB] MONGO_URI is not configured with a valid MongoDB Atlas connection string. ' +
        'Copy server/.env.example to server/.env and set MONGO_URI to enable database persistence.'
    );
    return false;
  }

  if (env.mongoUri.startsWith('mongodb+srv://')) {
    try {
      // Bypass flaky router/hotspot SRV DNS resolvers (prevents querySrv EBADRESP on Windows)
      dns.setServers(['1.1.1.1', '8.8.8.8']);
    } catch {
      // Ignore if environment forbids changing DNS resolvers
    }
  }

  try {
    mongoose.set('strictQuery', true);

    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected');
    });

    return true;
  } catch (error) {
    console.error('[DB] Failed to connect to MongoDB Atlas:', error.message);
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    return false;
  }
};

export const getDBStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
};
