const mongoose = require('mongoose');

// A failed connection must never take the process down: Render marks the
// deployment as failed and the logs are lost when the container restarts.
const INITIAL_RETRY_MS = 5000;
const MAX_RETRY_MS = 60000;

let retryDelay = INITIAL_RETRY_MS;
let retryTimer = null;
let lastError = null;

const state = {
  get connected() {
    return mongoose.connection.readyState === 1;
  },
  get status() {
    return ['disconnected', 'connected', 'connecting', 'disconnecting'][
      mongoose.connection.readyState
    ] || 'unknown';
  },
  get lastError() {
    return lastError;
  },
};

function describeTarget(uri) {
  // Never log credentials: only the host and database name are useful for debugging.
  try {
    const parsed = new URL(uri);
    return `${parsed.hostname}${parsed.pathname}`;
  } catch {
    return 'invalid MONGO_URI';
  }
}

function scheduleRetry(reason) {
  if (retryTimer) return;

  retryTimer = setTimeout(() => {
    retryTimer = null;
    retryDelay = Math.min(retryDelay * 2, MAX_RETRY_MS);
    connect();
  }, retryDelay);

  // Do not keep the event loop alive just for the retry timer.
  retryTimer.unref?.();

  console.error(`[db] retrying in ${Math.round(retryDelay / 1000)}s (${reason})`);
}

async function connect() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    lastError = 'MONGO_URI is not set';
    console.error('[db] MONGO_URI is missing. Set it in the service environment variables.');
    scheduleRetry(lastError);
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
  } catch (error) {
    lastError = error.message;
    console.error(`[db] connection to ${describeTarget(uri)} failed: ${error.message}`);
    scheduleRetry('connection failed');
  }
}

mongoose.connection.on('connected', () => {
  retryDelay = INITIAL_RETRY_MS;
  lastError = null;
  console.log('[db] MongoDB connection established');
});

mongoose.connection.on('error', (error) => {
  lastError = error.message;
  console.error(`[db] connection error: ${error.message}`);
});

mongoose.connection.on('disconnected', () => {
  console.warn('[db] MongoDB disconnected');
  scheduleRetry('disconnected');
});

connect();

module.exports = { mongoose, state };
