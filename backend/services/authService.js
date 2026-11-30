import User from '../models/User.js';
import { AppError } from '../middleware/errorMiddleware.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

const ALLOWED_PUBLIC_ROLES = ['student', 'teacher'];

const sanitizeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerUser = async ({ fullName, email, password, role }) => {
  if (!fullName || !email || !password || !role) {
    throw new AppError('Full name, email, password, and role are required.', 400);
  }

  const normalizedRole = String(role).trim().toLowerCase();
  if (normalizedRole === 'admin') {
    throw new AppError('Public registration as admin is not permitted.', 403);
  }
  if (!ALLOWED_PUBLIC_ROLES.includes(normalizedRole)) {
    throw new AppError('Role must be either student or teacher.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  if (String(password).length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    password: String(password),
    role: normalizedRole,
  });

  return sanitizeUser(user);
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is inactive. Please contact an administrator.', 403);
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token is missing.', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (_err) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError('User associated with this refresh token no longer exists.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is inactive. Please contact an administrator.', 403);
  }

  const accessToken = generateAccessToken(user);

  return {
    accessToken,
    user: sanitizeUser(user),
  };
};
