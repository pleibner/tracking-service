import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import trackingRoutes from '../src/routes/tracking';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for API
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api', trackingRoutes);

// Connect to MongoDB (with connection reuse for serverless)
let cachedConnection: typeof mongoose | null = null;

const connectDB = async () => {
  if (cachedConnection) {
    return cachedConnection;
  }

  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tracking-service';
    cachedConnection = await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');
    return cachedConnection;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

// Vercel serverless function export
export default async function handler(req: any, res: any) {
  try {
    // Connect to database
    await connectDB();

    // Handle the request through Express
    return new Promise((resolve) => {
      app(req, res, () => {
        resolve(undefined);
      });
    });
  } catch (error) {
    console.error('Serverless function error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
