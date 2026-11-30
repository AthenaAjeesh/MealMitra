import mongoose from 'mongoose';

/**
 * Establishes the MongoDB connection using MONGO_URI from environment variables.
 * Works identically for local MongoDB and cloud MongoDB Atlas URIs.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  return conn;
};

export default connectDB;
