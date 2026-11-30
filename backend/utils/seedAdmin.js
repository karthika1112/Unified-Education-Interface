import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || 'System Administrator';

  if (!adminEmail || !adminPassword) {
    console.error('Admin seed failed: ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env.');
    process.exit(1);
  }

  if (adminPassword.length < 6) {
    console.error('Admin seed failed: ADMIN_PASSWORD must be at least 6 characters.');
    process.exit(1);
  }

  await connectDB();

  try {
    const existingAdmin = await User.findOne({
      $or: [{ role: 'admin' }, { email: adminEmail }],
    });

    if (existingAdmin) {
        // Update password (pre‑save hook will hash) and name if needed
        existingAdmin.password = adminPassword;
        existingAdmin.fullName = adminName;
        await existingAdmin.save();
        console.log('Admin account password (or details) updated successfully.');
        return;
      }

    await User.create({
      fullName: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      isActive: true,
    });

    console.log('Initial admin account created successfully.');
  } catch (error) {
    console.error(`Admin seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
