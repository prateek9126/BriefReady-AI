import { Router } from 'express';
import {
  getPublicClientReview,
  submitPublicClientResponse,
} from '../controllers/approvalController.js';

const router = Router();

router.get('/:token', getPublicClientReview);
router.post('/:token/respond', submitPublicClientResponse);

export default router;
