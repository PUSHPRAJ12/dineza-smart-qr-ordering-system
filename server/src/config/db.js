import dns from 'dns';
import mongoose from 'mongoose';
import env from './env.js';

const fetchDnsJson = async (name, type) => {
  const endpoints = [
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: { accept: 'application/dns-json' },
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.Status === 0 && Array.isArray(json.Answer) && json.Answer.length > 0) {
          return json.Answer;
        }
      }
    } catch {
      // Try next DoH provider
    }
  }
  return null;
};

/**
 * Resolve mongodb+srv:// shards via DNS-over-HTTPS when local router/ISP DNS blocks SRV queries.
 */
const resolveSrvViaHttps = async (srvUri) => {
  const parsed = new URL(srvUri);
  const srvAnswers = await fetchDnsJson(`_mongodb._tcp.${parsed.hostname}`, 'SRV');
  if (!srvAnswers) return null;

  const hosts = srvAnswers
    .map((ans) => {
      const parts = String(ans.data || '').trim().split(/\s+/);
      if (parts.length < 4) return null;
      const port = parts[2];
      const host = parts[3].replace(/\.$/, '');
      return `${host}:${port}`;
    })
    .filter(Boolean);

  if (hosts.length === 0) return null;

  const params = new URLSearchParams(parsed.search);
  const txtAnswers = await fetchDnsJson(parsed.hostname, 'TXT');
  if (txtAnswers) {
    for (const ans of txtAnswers) {
      const cleaned = String(ans.data || '').replace(/^"|"$/g, '');
      const txtParams = new URLSearchParams(cleaned);
      txtParams.forEach((value, key) => {
        if (!params.has(key)) params.set(key, value);
      });
    }
  }
  if (!params.has('tls') && !params.has('ssl')) {
    params.set('tls', 'true');
  }

  const auth = parsed.username
    ? `${parsed.username}${parsed.password ? `:${parsed.password}` : ''}@`
    : '';
  const dbPath = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '/';
  return `mongodb://${auth}${hosts.join(',')}${dbPath}?${params.toString()}`;
};

let listenersAttached = false;
let retryTimer = null;

/**
 * Connect to MongoDB Atlas using Mongoose with automatic DoH SRV fallback and retry.
 * Returns true if connected, or false when MONGO_URI is missing or unreachable.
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
      dns.setServers(['1.1.1.1', '8.8.8.8']);
    } catch {
      // Ignore if environment forbids changing DNS resolvers
    }
  }

  const attachListeners = () => {
    if (listenersAttached) return;
    listenersAttached = true;
    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected');
    });
  };

  try {
    mongoose.set('strictQuery', true);

    let conn;
    try {
      conn = await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 10000,
      });
    } catch (primaryErr) {
      if (
        env.mongoUri.startsWith('mongodb+srv://') &&
        /querySrv|EBADRESP|ETIMEOUT|EREFUSED|ESERVFAIL|ENOTFOUND/i.test(primaryErr.message)
      ) {
        console.warn('[DB] Local SRV lookup failed; resolving Atlas shards via HTTPS DNS...');
        const directUri = await resolveSrvViaHttps(env.mongoUri);
        if (!directUri) throw primaryErr;
        conn = await mongoose.connect(directUri, {
          serverSelectionTimeoutMS: 10000,
        });
      } else {
        throw primaryErr;
      }
    }

    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }

    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
    attachListeners();
    return true;
  } catch (error) {
    console.error('[DB] Failed to connect to MongoDB Atlas:', error.message);
    if (!retryTimer && env.nodeEnv !== 'test') {
      retryTimer = setTimeout(() => {
        retryTimer = null;
        connectDB();
      }, 10000);
    }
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
