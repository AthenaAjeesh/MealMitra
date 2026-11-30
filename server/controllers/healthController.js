import mongoose from 'mongoose';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * GET /api/health
 * Reports API server status and live MongoDB connection state.
 */
export const getHealthStatus = (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = DB_STATES[readyState] || 'unknown';
  const isHealthy = readyState === 1;

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    service: 'MealMitra API',
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus,
      name: mongoose.connection.name || null,
    },
    timestamp: new Date().toISOString(),
  });
};
