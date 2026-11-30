import User from '../models/User.js';
import { AppError } from '../middleware/errorMiddleware.js';
import mongoose from 'mongoose';

// Helper to strip sensitive fields – similar to authService.sanitizeUser
const sanitizeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * Create a new Teacher or Student account (admin only).
 */
export const createUser = async ({ fullName, email, password, role }) => {
  if (!fullName || !email || !password || !role) {
    throw new AppError('Full name, email, password and role are required.', 400);
  }

  const normalizedRole = String(role).trim().toLowerCase();
  if (normalizedRole === 'admin') {
    throw new AppError('Creating admin accounts via this endpoint is forbidden.', 403);
  }
  if (!['teacher', 'student'].includes(normalizedRole)) {
    throw new AppError('Role must be either teacher or student.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  if (String(password).length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    // Let the error middleware handle duplicate key error (code 11000)
    // but we can throw our own for clarity.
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

/**
 * Retrieve a paginated list of users with optional role filter and search.
 * `page` and `limit` are numbers (defaults 1 and 10).
 */
export const getUsers = async ({ page = 1, limit = 10, role, search }) => {
  const filter = {};

  if (role) {
    const normalizedRole = String(role).trim().toLowerCase();
    if (!['admin', 'teacher', 'student'].includes(normalizedRole)) {
      throw new AppError('Invalid role filter.', 400);
    }
    filter.role = normalizedRole;
  }

  if (search) {
    const regex = new RegExp(search, 'i'); // case‑insensitive
    filter.$or = [{ fullName: regex }, { email: regex }];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
  ]);

  const totalPages = Math.ceil(total / Number(limit));

  return {
    users: users.map(sanitizeUser),
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages,
  };
};

/** Get a single user by MongoDB ID */
export const getUserById = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID.', 400);
  }
  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return sanitizeUser(user);
};

/** Update mutable fields of a user (fullName, email, isActive). Role cannot be changed. */
export const updateUser = async (id, updates) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID.', 400);
  }

  // Disallow role changes via this endpoint
  if (updates.role) {
    throw new AppError('Changing user role via this endpoint is forbidden.', 403);
  }

  // If email is being updated, normalize and validate it
  if (updates.email) {
    const normalizedEmail = String(updates.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new AppError('Please provide a valid email address.', 400);
    }
    updates.email = normalizedEmail;
  }

  // If password is supplied (unlikely for admin edit) we allow it – it will be hashed by pre‑save hook.
  // Use findById to trigger pre‑save hooks if password changes.
  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  // Apply allowed updates
  const allowed = ['fullName', 'email', 'isActive'];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) {
      user[field] = updates[field];
    }
  });

  await user.save();
  return sanitizeUser(user);
};

/** Activate or deactivate a user account */
export const setUserActiveStatus = async (id, isActive, performingAdminId) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID.', 400);
  }
  // Prevent an admin from deactivating their own account
  if (String(id) === String(performingAdminId)) {
    throw new AppError('Admins cannot deactivate their own account.', 403);
  }
  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  user.isActive = Boolean(isActive);
  await user.save();
  return sanitizeUser(user);
};
