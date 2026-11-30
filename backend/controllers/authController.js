import {
  registerUser,
  loginUser,
  refreshAccessToken,
} from '../services/authService.js';
import { getRefreshCookieOptions } from '../utils/jwt.js';

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    return res.status(201).json({
      message: 'Registration successful.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.body);
    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

    return res.status(200).json({
      message: 'Login successful.',
      user,
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    const { accessToken, user } = await refreshAccessToken(token);

    return res.status(200).json({
      message: 'Access token refreshed.',
      accessToken,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (_req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getRefreshCookieOptions();
  res.clearCookie('refreshToken', clearOptions);

  return res.status(200).json({
    message: 'Logged out successfully.',
  });
};

export const getMe = (req, res) => {
  return res.status(200).json({
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    },
  });
};
