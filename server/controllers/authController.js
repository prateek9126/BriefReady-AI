import { getCookieOptions, SESSION_COOKIE_NAME } from '../middleware/authMiddleware.js';
import {
  getUserById,
  loginUser,
  registerUser,
  updateUserProfile,
} from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const { user, token } = await registerUser(req.validated);
    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { user, token } = await loginUser(req.validated);
    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true, message: 'Signed out cleanly.' });
}

export async function me(req, res, next) {
  try {
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserProfile(req.user.id, req.validated);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
