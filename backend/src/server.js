import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import app from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const validateConfig = () => {
  if (!process.env.MONGODB_URI) {
    console.error('Configuration error: MONGODB_URI is not defined.');
    process.exit(1);
  }
  if (!process.env.JWT_SECRET) {
    console.error('Configuration error: JWT_SECRET is not defined.');
    process.exit(1);
  }
};

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  validateConfig();
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
};

startServer();
