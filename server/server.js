import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import mealRoutes from './routes/mealRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration allowing frontend origins
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., curl, Postman, server-to-server) or listed origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

// Parse incoming JSON and URL-encoded payloads
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to MealMitra API',
    healthCheck: '/api/health',
  });
});

// Health check route
app.use('/api/health', healthRoutes);

// Authentication routes (register, login, profile, change-password, logout)
app.use('/api/auth', authRoutes);

// Meal routes (browse, search, filter, chef meal management)
app.use('/api/meals', mealRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Connect to MongoDB first, then start listening for HTTP requests
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`MealMitra server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start MealMitra server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
