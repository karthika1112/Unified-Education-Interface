
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import app from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local environment variables during development.
if (process.env.NODE_ENV !== 'production') {
    dotenv.config({
        path: path.resolve(__dirname, '../.env'),
    });
}

// Validate required production configuration.
if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
}

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
}

// Connect to MongoDB before serving requests.
await connectDB();

export default app;
