import { Router } from 'express';
import { ServiceOrderController } from '../controllers/service_order.controller.js';
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = Router();

router.post(
  '/',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ServiceOrderController.create(req, res)
);
router.post(
  '/full',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ServiceOrderController.createFull(req, res)
);
router.get(
  '/:id',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ServiceOrderController.get(req, res)
);
router.get(
  '/',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ServiceOrderController.list(req, res)
);
router.patch(
  '/:id',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ServiceOrderController.update(req, res)
);
router.delete(
  '/:id',
  authMiddleware,
  requireRole(['ADMIN']),
  (req, res) => ServiceOrderController.delete(req, res)
);
router.patch(
  '/:id/restore',
  authMiddleware,
  requireRole(['ADMIN']),
  (req, res) => ServiceOrderController.restore(req, res)
);
router.post(
  '/:id/setMechanic',
  authMiddleware,
  requireRole(['ADMIN']),
  (req, res) => ServiceOrderController.setMechanic(req, res)
);
router.put(
  '/:id/defineStatus',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC']),
  (req, res) => ServiceOrderController.defineStatus(req, res)
);
router.get(
  '/client/:clientId',
  authMiddleware,
  requireRole(['ADMIN', 'MECHANIC', 'CLIENT']),
  (req, res) => ServiceOrderController.listByClient(req, res)
)
router.get(
  '/details/average_execution',
  authMiddleware,
  requireRole(['ADMIN']),
  (req, res) => ServiceOrderController.averageExecution(req,res)
)

export default router;