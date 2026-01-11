import { Router } from 'express';
import { ProposalController } from '../controllers/proposal.controller.js'
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js'

const router = Router();

router.post(
  '/',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ProposalController.create(req, res)
)
router.get(
  '/:id',
  authMiddleware,
  (req, res) => ProposalController.get(req, res)
)
router.get(
  '/',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ProposalController.list(req, res)
)
router.patch(
  '/:id',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ProposalController.update(req, res)
)
router.patch(
  '/:id/updateStatus',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ProposalController.updateStatus(req, res)
);

export default router;