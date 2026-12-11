import { Router } from 'express';
import {
  createShareLink,
  listShareLinks,
  revokeShareLink,
} from '../controllers/approvalController.js';
import {
  createAuditProject,
  decideScopeChangeItem,
  deleteProject,
  getProject,
  listProjectBaselines,
  listProjects,
  manageRequirement,
  resolveQuestion,
  toggleScopeBaseline,
  trackScopeChange,
  updateProject,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/securityMiddleware.js';
import {
  createAuditSchema,
  resolveQuestionSchema,
  resolveRequirementSchema,
  scopeChangeActionSchema,
  scopeDiffSchema,
  updateProjectSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);

router.get('/', listProjects);
router.post('/audit', validateBody(createAuditSchema), createAuditProject);
router.get('/:id', getProject);
router.put('/:id', validateBody(updateProjectSchema), updateProject);
router.delete('/:id', deleteProject);
router.patch('/:id/requirements/:reqId', validateBody(resolveRequirementSchema), manageRequirement);
router.post('/:id/questions/:questionId/resolve', validateBody(resolveQuestionSchema), resolveQuestion);
router.get('/:id/baselines', listProjectBaselines);
router.post('/:id/baseline/lock', toggleScopeBaseline);
router.post('/:id/scope-diff', validateBody(scopeDiffSchema), trackScopeChange);
router.patch('/:id/scope-changes/:changeId', validateBody(scopeChangeActionSchema), decideScopeChangeItem);
router.get('/:id/share-links', listShareLinks);
router.post('/:id/share-links', createShareLink);
router.delete('/:id/share-links/:tokenId', revokeShareLink);

export default router;
