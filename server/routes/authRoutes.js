import { Router } from 'express';
import { login, logout, me, register, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { authLimiter, validateBody } from '../middleware/securityMiddleware.js';
import { loginSchema, profileUpdateSchema, registerSchema } from '../validators/schemas.js';

const router = Router();

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.put('/profile', requireAuth, validateBody(profileUpdateSchema), updateProfile);

export default router;
