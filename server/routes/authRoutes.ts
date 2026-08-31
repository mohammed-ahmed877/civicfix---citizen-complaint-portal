import { Router } from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/auth/signup - Register new citizen
router.post('/signup', signup);

// POST /api/auth/login - Citizen / Officer login
router.post('/login', login);

// GET /api/auth/me - Current user session check
router.get('/me', authMiddleware, getMe);

export default router;
