import { Router } from 'express';
import { getOfficerAiSummary } from '../controllers/aiController.js';
import { authMiddleware, officerMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/ai/officer-summary - Generates Gemini executive summary
router.post('/officer-summary', authMiddleware, officerMiddleware, getOfficerAiSummary);

export default router;
