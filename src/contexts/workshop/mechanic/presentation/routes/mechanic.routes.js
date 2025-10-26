import { Router } from 'express';
import { MechanicController } from '../controllers/mechanic.controller.js';
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = Router();

router.get('/', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => MechanicController.list(req, res));
router.get('/:id', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => MechanicController.get(req, res));
router.post('/', authMiddleware, requireRole(['ADMIN']), (req, res) => MechanicController.create(req, res));
router.patch('/:id', authMiddleware, requireRole(['ADMIN']), (req, res) => MechanicController.update(req, res));
router.delete('/:id', authMiddleware, requireRole(['ADMIN']), (req, res) => MechanicController.delete(req, res));
router.patch('/:id/restore', authMiddleware, requireRole(['ADMIN']), (req, res) => MechanicController.restore(req, res));

export default router;