import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const getJwtSecrets = () => {
  const accessSecret = process.env.JWT_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

  if (!accessSecret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }

  return { accessSecret, refreshSecret };
};

export const generateAccessToken = (user) => {
  const { accessSecret } = getJwtSecrets();
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    accessSecret,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
};

export const generateRefreshToken = (user) => {
  const { refreshSecret } = getJwtSecrets();
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    refreshSecret,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );
};

export const verifyAccessToken = (token) => {
  const { accessSecret } = getJwtSecrets();
  return jwt.verify(token, accessSecret);
};

export const verifyRefreshToken = (token) => {
  const { refreshSecret } = getJwtSecrets();
  return jwt.verify(token, refreshSecret);
};

export const getRefreshCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    path: '/',
  };
};
