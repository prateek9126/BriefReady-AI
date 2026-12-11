import { Router } from 'express';
import {
  addHistoricalBrief,
  getProjectRecommendations,
  handleRecommendationAction,
  listHistoricalBriefs,
  updateClientDeadline,
} from '../controllers/mlController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/securityMiddleware.js';
import {
  createHistoricalBriefSchema,
  deadlineSchema,
  recommendationActionSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/historical-briefs', listHistoricalBriefs);
router.post('/historical-briefs', validateBody(createHistoricalBriefSchema), addHistoricalBrief);
router.get('/recommendations/:projectId', getProjectRecommendations);
router.patch(
  '/recommendations/:projectId/:recId',
  validateBody(recommendationActionSchema),
  handleRecommendationAction
);
router.patch('/deadline/:projectId', validateBody(deadlineSchema), updateClientDeadline);

export default router;
