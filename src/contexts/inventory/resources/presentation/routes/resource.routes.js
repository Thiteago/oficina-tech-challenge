import { Router } from 'express';
import { ResourceController } from '../controllers/resource.controller.js';
import { authMiddleware, requireRole } from '../../../../../shared/infra/http/middlewares/auth.js';

const router = Router();

router.post('/', authMiddleware, requireRole(['ADMIN']), (req, res) => ResourceController.create(req, res));
router.get('/', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => ResourceController.list(req, res));
router.get('/:id', authMiddleware, requireRole(['ADMIN', 'MECHANIC']), (req, res) => ResourceController.get(req, res));
router.patch('/:id', authMiddleware, requireRole(['ADMIN']), (req, res) => ResourceController.update(req, res));
router.delete('/:id', authMiddleware, requireRole(['ADMIN']), (req, res) => ResourceController.delete(req, res));
router.patch('/:id/restore', authMiddleware, requireRole(['ADMIN']), (req, res) => ResourceController.restore(req, res));

export default router;