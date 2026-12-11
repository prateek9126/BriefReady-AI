import { Router } from 'express';
import {
  listApprovedReviews,
  moderateReview,
  submitReview,
} from '../controllers/reviewController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/securityMiddleware.js';
import { createReviewSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', listApprovedReviews);
router.post('/', validateBody(createReviewSchema), submitReview);
router.patch('/:id/moderate', requireAuth, moderateReview);

export default router;
