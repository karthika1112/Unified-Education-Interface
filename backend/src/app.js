import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from '../routes/authRoutes.js';
import userRoutes from '../routes/userRoutes.js';
import adminRoutes from '../routes/adminRoutes.js';
import adminReportsRoutes from '../routes/adminReportsRoutes.js';
import departmentRoutes from '../routes/departmentRoutes.js';
import subjectRoutes from '../routes/subjectRoutes.js';
import announcementRoutes from '../routes/announcementRoutes.js';
import profileRoutes from '../routes/profileRoutes.js';
import teacherRoutes from '../routes/teacherRoutes.js';
import courseworkRoutes from '../routes/courseworkRoutes.js';
import attendanceRoutes from '../routes/attendanceRoutes.js';
import marksRoutes from '../routes/marksRoutes.js';
import studentRoutes from '../routes/studentRoutes.js';
import materialRoutes from '../routes/materialRoutes.js';
import { errorHandler } from '../middleware/errorMiddleware.js';

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// NOTE: Public express.static('/uploads') is intentionally removed for security.
// All file downloads must pass through authenticated and authorized endpoints.

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mounted API routes
app.use('/api/auth', authRoutes);
app.use('/api/users/profile', profileRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/reports', adminReportsRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/teacher/coursework', courseworkRoutes);
app.use('/api/teacher/attendance', attendanceRoutes);
app.use('/api/teacher/marks', marksRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/materials', materialRoutes); // Authenticated material download & access

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
