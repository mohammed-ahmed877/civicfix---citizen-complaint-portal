import { Router } from 'express';
import {
  createComplaint,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  checkSimilarComplaints,
  upvoteComplaint,
  updateComplaintStatus,
  submitFeedback,
  exportComplaintsCSV,
  getStatsSummary,
} from '../controllers/complaintController.js';
import { authMiddleware, officerMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

// 1. Complaint Creation (Authenticated Citizens)
router.post('/', authMiddleware, createComplaint);

// 2. Public Complaint Feed (with filters and search)
router.get('/', getComplaints);

// 3. User's Own Complaints (Authenticated Citizens)
router.get('/mine', authMiddleware, getMyComplaints);

// 4. Duplicate / Similarity Check
router.get('/similar', checkSimilarComplaints);

// 5. System Stats Summary
router.get('/stats/summary', getStatsSummary);

// 6. CSV Export
router.get('/export', exportComplaintsCSV);

// 7. Complaint Details by ID
router.get('/:id', getComplaintById);

// 8. Toggle Upvote (Authenticated Citizens)
router.patch('/:id/upvote', authMiddleware, upvoteComplaint);

// 9. Update Status & Officer Remarks (Officers Only)
router.patch('/:id/status', authMiddleware, officerMiddleware, updateComplaintStatus);

// 10. Submit Feedback (Complaint Author Only)
router.patch('/:id/feedback', authMiddleware, submitFeedback);

export default router;
